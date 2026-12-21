import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { test } from "node:test";
import * as attribution from "../src/lib/lead-attribution.ts";

// Exercise the actual component's event handlers in a small synthetic DOM.
// Replace only framework imports and provide no network-capable fetch.
const source = readFileSync(new URL("../src/components/AuditConversion.tsx", import.meta.url), "utf8")
  .replace(/^import \{ useEffect \} from "react";\n/m, "")
  .replace(/^import Clarity from "@microsoft\/clarity";\n/m, "")
  .replace(/^import \{ site \} from "@\/lib\/site";\n/m, "")
  .replace(/import \{[\s\S]*?\} from "@\/lib\/lead-attribution";\n/, "")
  .replace("export function AuditConversion()", "function AuditConversion()");
const code = stripTypeScriptTypes(source, { mode: "strip" });

function setup(ready, blockedStorage = false) {
  const listeners = new Map();
  const sent = [];
  let saved = null;
  const location = { href: "https://example.test/", get pathname() { return new URL(this.href).pathname; } };
  class Element {
    closest() { return { getAttribute: () => "tel:+18555550100" }; }
  }
  class HTMLFormElement { id = "audit-fallback"; }
  const document = {
    referrer: "",
    querySelector: () => ({ dataset: { key: "synthetic-widget" } }),
    addEventListener: (key, fn) => listeners.set(key, fn),
    removeEventListener: key => listeners.delete(key),
  };
  const sessionStorage = {
    getItem() { if (blockedStorage) throw Error("storage blocked"); return saved; },
    setItem(key, value) { if (blockedStorage) throw Error("storage blocked"); saved = value; },
  };
  const effects = [];
  const deps = {
    ...attribution, LEAD_INTAKE_READY: ready,
    useEffect: fn => effects.push(fn()),
    Clarity: { event() {}, setTag() {}, upgrade() {} },
    site: { phone: "(855) 555-0100" },
    window: { location }, document, sessionStorage, Element, HTMLFormElement,
    fetch: (url, init) => {
      assert.equal(url, "/api/lead");
      sent.push(JSON.parse(init.body));
      return Promise.resolve({ ok: true });
    },
    performance: { now: () => 3000 },
  };
  new Function(...Object.keys(deps), code + "\nAuditConversion();")(...Object.values(deps));
  return {
    location, sent, saved: () => saved && JSON.parse(saved),
    submit: () => listeners.get("mwaWidgetAfterSubmit")(),
    tap: () => listeners.get("click")({ button: 0, defaultPrevented: false, target: new Element() }),
    form: data => listeners.get("formdata")({ target: new HTMLFormElement(), formData: data }),
    listeners, cleanup: () => effects.forEach(fn => fn()),
  };
}

test("an untagged mount followed by tagged client navigation preserves conversion attribution", () => {
  const app = setup(true);
  app.location.href = "https://example.test/audit?utm_source=google&gclid=synthetic_click&job=mobile-repair";
  app.submit();
  assert.equal(app.sent[0].gclid, "synthetic_click");
  assert.equal(app.sent[0].utm_source, "google");
  assert.equal(app.sent[0].job, "mobile-repair");
  assert.equal(app.sent[0].landing, "/audit");
  assert.equal(app.saved().gclid, "synthetic_click");
  // A later tagged visit must not overwrite the first attributable touch.
  app.location.href = "https://example.test/audit?gclid=later&job=job-mix";
  app.tap();
  assert.equal(app.sent[1].gclid, "synthetic_click");
  assert.equal(app.sent[1].kind, "call_tap");
  assert.equal(app.sent[1].job, "job-mix");
  app.cleanup();
  assert.equal(app.listeners.size, 0);
});

test("a first tap picks up current campaign tags without a widget submit", () => {
  const app = setup(true);
  app.location.href = "https://example.test/contact?gbraid=synthetic_braid&utm_medium=cpc";
  app.tap();
  assert.equal(app.sent[0].kind, "call_tap");
  assert.equal(app.sent[0].gbraid, "synthetic_braid");
  assert.equal(app.sent[0].utm_medium, "cpc");
  assert.equal("contact" in app.sent[0] || "event" in app.sent[0], false);
});

test("form serialization picks up a direct-to-tagged navigation with blocked storage", () => {
  const app = setup(true, true);
  app.location.href = "https://example.test/audit?gclid=first_click&job=insurance-replacement";
  const form = new FormData();
  form.set("kind", "form");
  form.set("company", "Synthetic shop");
  form.set("email", "fixture@example.test");
  app.form(form);
  assert.equal(form.get("gclid"), "first_click");
  assert.equal(form.get("job"), "insurance-replacement");
  assert.match(form.get("eventId"), /^[A-Za-z0-9_-]{8,100}$/);
  const firstId = form.get("eventId");
  app.location.href = "https://example.test/audit?gclid=later&job=door-back-glass";
  app.form(form);
  assert.equal(form.get("gclid"), "first_click");
  assert.equal(form.get("job"), "door-back-glass");
  assert.notEqual(form.get("eventId"), firstId);
  assert.equal(app.sent.length, 0);
});

test("off leaves the mount-only legacy contract and enables no form or tap listeners", () => {
  const app = setup(false);
  app.location.href = "https://example.test/audit?gclid=synthetic_click&job=mobile-repair&utm_source=google";
  app.submit();
  assert.equal(app.listeners.has("click"), false);
  assert.equal(app.listeners.has("formdata"), false);
  assert.equal("gclid" in app.sent[0] || "job" in app.sent[0] || "eventId" in app.sent[0], false);
  assert.equal(app.sent[0].event, "audit_submitted");
});
