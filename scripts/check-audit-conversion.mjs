import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { test } from "node:test";
import * as attribution from "../src/lib/lead-attribution.ts";

// Exercise the actual component's event handlers in a small synthetic DOM.
// Replace only framework imports and provide no network-capable fetch.
const source = readFileSync(new URL("../src/components/AuditConversion.tsx", import.meta.url), "utf8")
  .replaceAll("\r\n", "\n")
  .replace(/^import \{[^\n]+\} from "react";\n/m, "")
  .replace(/^import \{[^\n]+\} from "next\/navigation";\n/m, "")
  .replace(/^import Clarity from "@microsoft\/clarity";\n/m, "")
  .replace(/^import \{ site \} from "@\/lib\/site";\n/m, "")
  .replace(/import \{[\s\S]*?\} from "@\/lib\/lead-attribution";\n/, "")
  .replace("export function AuditConversion()", "function AuditConversion()");
const code = stripTypeScriptTypes(source, { mode: "strip" });

function setup(ready, blockedStorage = false, initial = {}) {
  const listeners = new Map();
  const sent = [];
  let saved = initial.saved ?? null;
  const location = { href: initial.href ?? "https://example.test/", get pathname() { return new URL(this.href).pathname; } };
  class Element {
    constructor(href) { this.href = href; }
    closest() { return { getAttribute: () => this.href }; }
  }
  class HTMLFormElement { id = "audit-fallback"; }
  const document = {
    referrer: initial.referrer ?? "",
    querySelector: () => ({ dataset: { key: "synthetic-widget" } }),
    addEventListener: (key, fn) => listeners.set(key, fn),
    removeEventListener: key => listeners.delete(key),
  };
  const sessionStorage = {
    getItem() { if (blockedStorage) throw Error("storage blocked"); return saved; },
    setItem(key, value) { if (blockedStorage) throw Error("storage blocked"); saved = value; },
  };
  const effects = [];
  const Suspense = Symbol("Suspense");
  const deps = {
    ...attribution, LEAD_INTAKE_READY: ready,
    useEffect: fn => { const dispose = fn(); if (typeof dispose === "function") effects.push(dispose); },
    useRef: value => ({ current: value }),
    usePathname: () => location.pathname,
    useSearchParams: () => new URL(location.href).searchParams,
    Suspense,
    createElement: (type, props, ...children) => ({ type, props, children }),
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
  const root = new Function(...Object.keys(deps), code + "\nreturn AuditConversion();")(...Object.values(deps));
  // Model rerenders of only the navigation observer; the parent listener
  // remains mounted, just as it does in the Next App Router root layout.
  function renderObserver(node) {
    if (!node) return;
    if (node.type === Suspense) node.children.forEach(renderObserver);
    else if (typeof node.type === "function") renderObserver(node.type(node.props));
  }
  renderObserver(root);
  return {
    navigate: href => { location.href = href; renderObserver(root); },
    location, sent, saved: () => saved && JSON.parse(saved),
    submit: () => listeners.get("mwaWidgetAfterSubmit")(),
    tap: (href = "tel:+18555550100") => listeners.get("click")({ button: 0, defaultPrevented: false, target: new Element(href) }),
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

test("a tagged intermediate navigation is recorded before an untagged conversion", () => {
  for (const blockedStorage of [false, true]) {
    const app = setup(true, blockedStorage);
    app.navigate("https://example.test/services?utm_source=google&gclid=intermediate");
    if (!blockedStorage) assert.equal(app.saved().gclid, "intermediate");
    app.navigate("https://example.test/audit");
    app.submit();
    assert.equal(app.sent[0].gclid, "intermediate");
    assert.equal(app.sent[0].landing, "/services");
    assert.equal(app.sent[0].page, "/audit");
    app.cleanup();
  }
});

test("query-only navigation captures a tagged arrival and later tags cannot replace it", () => {
  const app = setup(true);
  app.navigate("https://example.test/?wbraid=query_only");
  app.navigate("https://example.test/?gclid=later");
  app.navigate("https://example.test/contact");
  app.tap();
  assert.equal(app.sent[0].wbraid, "query_only");
  assert.equal("gclid" in app.sent[0], false);
  assert.equal(app.sent[0].landing, "/");
  app.cleanup();
});

test("disabled intake never mounts the route observer or writes new identifiers", () => {
  const app = setup(false);
  app.navigate("https://example.test/?gclid=ignored");
  app.navigate("https://example.test/audit");
  app.submit();
  assert.equal(app.saved(), null);
  assert.equal("gclid" in app.sent[0], false);
});

test("a paid reload after a referral keeps the click through to conversion only with intake on", () => {
  const organic = setup(true, false, { referrer: "https://search.test/results?q=ignored" });
  const initial = { saved: JSON.stringify(organic.saved()), href: "https://example.test/services?gclid=Glater3" };
  organic.cleanup();

  const paid = setup(true, false, initial);
  paid.navigate("https://example.test/audit?job=mobile-repair");
  paid.tap();
  assert.deepEqual(paid.saved(), { landing: "/services", gclid: "Glater3", job: "mobile-repair" });
  assert.equal(paid.sent[0].gclid, "Glater3");
  assert.equal(paid.sent[0].job, "mobile-repair");
  assert.equal("referrer" in paid.sent[0], false);
  paid.cleanup();

  const legacy = setup(false, false, initial);
  legacy.submit();
  assert.deepEqual(legacy.saved(), { landing: "/", referrer: "https://search.test" });
  assert.equal(legacy.sent[0].referrer, "https://search.test");
  assert.equal("gclid" in legacy.sent[0], false);
  legacy.cleanup();
});


test("the latest explicit job survives a query-free audit after a tagged landing", () => {
  for (const blockedStorage of [false, true]) {
    const app = setup(true, blockedStorage, { href: "https://example.test/?gclid=first_click&utm_source=google" });
    app.navigate("https://example.test/audit?job=windshield-adas");
    app.navigate("https://example.test/audit?job=door-back-glass");
    app.navigate("https://example.test/audit");
    app.submit();
    assert.equal(app.sent[0].job, "door-back-glass");
    assert.equal(app.sent[0].gclid, "first_click");
    assert.equal(app.sent[0].landing, "/");
    if (!blockedStorage) {
      assert.equal(app.saved().job, "door-back-glass");
      const reloaded = setup(true, false, { saved: JSON.stringify(app.saved()), href: "https://example.test/audit" });
      reloaded.tap();
      assert.equal(reloaded.sent[0].job, "door-back-glass");
      reloaded.cleanup();
    }
    app.cleanup();
  }
});

test("rank-to-audit attribution reaches both audit and SMS events with or without storage", () => {
  const campaign = {
    utm_source: "windshieldrepairhq", utm_medium: "referral",
    utm_campaign: "rank-reveal", utm_term: "7", utm_content: "Denver",
  };
  for (const blockedStorage of [false, true]) {
    const app = setup(true, blockedStorage, { href: "https://example.test/rank?rank=7&city=Denver" });
    const tags = new URLSearchParams({ ...campaign, rank: "7", city: "Denver", job: "mobile-repair" });
    app.navigate(`https://example.test/audit?${tags}`);
    app.submit();
    app.tap("sms:+18555550100?body=omit-this-text");
    assert.deepEqual(app.sent.map(event => event.kind), ["audit", "text_tap"]);
    for (const event of app.sent) {
      for (const [key, value] of Object.entries(campaign)) assert.equal(event[key], value);
      assert.equal(event.landing, "/rank");
      assert.equal(event.job, "mobile-repair");
      assert.equal(JSON.stringify(event).includes("omit-this-text"), false);
    }
    app.cleanup();
  }
});
