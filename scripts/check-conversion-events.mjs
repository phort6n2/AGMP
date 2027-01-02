import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";
import { STORAGE_KEY, tapKind } from "../src/lib/lead-attribution.ts";

// Run the real effect with no external script, browsing or lead requests.
const source = readFileSync(new URL("../src/components/ClarityAnalytics.tsx", import.meta.url), "utf8")
  .replace(/^import .*;\r?$/gm, "")
  .replace("export function ClarityAnalytics", "function ClarityAnalytics");
const mount = new Function("document", "sessionStorage", "Element", "site", "Clarity", "useEffect",
  "STORAGE_KEY", "tapKind", stripTypeScriptTypes(source) + "\nClarityAnalytics()");

class Element {
  constructor(id, href) { this.id = id; this.href = href; }
  get value() { throw Error("must not inspect form values"); }
  getAttribute(name) { assert.equal(name, "href"); return this.href; }
  closest(selector) {
    if (selector === "a[href]") return this.href ? this : null;
    return selector.split(", ").includes("#" + this.id) ? this : null;
  }
}

function fixture(blocked = false) {
  const listeners = new Map(), events = [], tags = {};
  const document = {
    addEventListener(name, fn, capture) { listeners.set(name, [fn, capture]); },
    removeEventListener(name, fn, capture) {
      assert.deepEqual(listeners.get(name), [fn, capture]);
      listeners.delete(name);
    },
  };
  const storage = { getItem(key) {
    if (blocked) throw Error("blocked");
    assert.equal(key, STORAGE_KEY);
    return JSON.stringify({ utm_source: "agmp_qa", utm_medium: "test" });
  } };
  const clarity = { init() {}, setTag(k,v) { tags[k] = v; }, event(name) {
    if (blocked) throw Error("blocked");
    events.push(name);
  } };
  let cleanup;
  mount(document, storage, Element, { phone: "8555550100" }, clarity, fn => { cleanup = fn(); }, STORAGE_KEY, tapKind);
  return { events, tags, listeners, cleanup, fire: (key, target, extra) =>
    listeners.get(key)[0]({ target, button: 0, ...extra }) };
}

test("one start per widget mount, no field data, unrelated inputs ignored", () => {
  const f = fixture();
  const ai = new Element("mwa-key-9ac9e4");
  for (const target of [new Element("other"), ai, ai, new Element("mwa-key-925479")]) f.fire("input", target);
  assert.deepEqual(f.events, ["audit_started", "ai_audit_started", "audit_started", "maps_audit_started"]);
  assert.equal(f.tags.traffic_type, "owner_test");
  f.cleanup();
  assert.equal(f.listeners.size, 0);
});

test("count draft opens and agency taps, never draft text or completed bookings", () => {
  const f = fixture();
  assert.equal(f.listeners.get("click")[1], true, "observe before Next Link prevents the default action");
  for (const href of ["/contact-us#request-call", "mailto:example@example.test?body=private",
    "sms:+18555550100?&body=private", "tel:8555550100", "tel:8555550199"]) {
    f.fire("click", new Element("request-call", href));
  }
  const email = new Element("", "mailto:example@example.test");
  f.fire("click", email, { defaultPrevented: true });
  f.fire("click", email, { button: 2 });
  f.fire("click", email);
  assert.deepEqual(f.events, ["consultation_link", "consultation_email_draft", "text_tap",
    "consultation_text_draft", "call_tap", "email_tap"]);
  fixture(true).fire("click", email);
});

test("topic links record a generic consultation event only", () => {
  const f = fixture();
  f.fire("click", new Element("", "/contact-us?topic=web-design#request-call"));
  assert.deepEqual(f.events, ["consultation_link"]);
});
