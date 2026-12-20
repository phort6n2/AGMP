// Run offline with Node 24: node --test scripts/check-lead-attribution.mjs
import assert from "node:assert/strict";
import test from "node:test";
import {
  auditGuard, eventContext, firstTouch, formFields, legacyAttribution, makeEvent, tapKind,
} from "../src/lib/lead-attribution.ts";

const url = path => new URL(path, "https://example.test");
const landing = url("/rank?rank=7&city=Denver&utm_source=wrhq&utm_medium=referral&utm_campaign=rank-reveal&utm_term=7&utm_content=Denver&gclid=one&gbraid=two&wbraid=three&other=omit");
const first = firstTouch(landing, "https://ref.test/path?private=omit#more", null);
const audit = url("/audit?job=windshield-adas&utm_source=other");

test("collect the landing path, five tags and three click IDs only", () => {
  assert.deepEqual(first, {
    landing: "/rank", rank: "7", city: "Denver", utm_source: "wrhq",
    utm_medium: "referral", utm_campaign: "rank-reveal", utm_term: "7",
    utm_content: "Denver", gclid: "one", gbraid: "two", wbraid: "three",
    referrer: "https://ref.test",
  });
});

test("navigation changes the selected job without losing first touch", () => {
  const saved = firstTouch(audit, "", JSON.stringify(first));
  for (const job of ["windshield-adas", "insurance-replacement", "mobile-repair", "door-back-glass", "job-mix"]) {
    assert.deepEqual(eventContext(saved, url("/audit?job=" + job)), { ...first, page: "/audit", job });
  }
  assert.equal(eventContext(saved, url("/audit?job=unknown")).job, undefined);
  assert.deepEqual(saved, first);
});

test("drop foreign keys, invalid clicks and secrets from older session URLs", () => {
  const saved = JSON.stringify({
    landing: "/audit?x=omit", referrer: "https://other.test/#omit",
    job: "unlisted", contact: {}, kind: "audit", event: "audit_submitted",
    gclid: "a".repeat(201), gbraid: "has spaces", wbraid: "ok_1-2",
  });
  assert.deepEqual(firstTouch(audit, "", saved), {
    landing: "/audit", referrer: "https://other.test", wbraid: "ok_1-2",
  });
});

test("missing or broken storage and same-origin referrers are safe", () => {
  for (const ref of ["", "not a URL", "https://example.test/path", "data:text/plain,x"]) {
    assert.deepEqual(firstTouch(url("/"), ref, "{"), { landing: "/" });
  }
  assert.equal(firstTouch(url("/"), "https://example.test.other.test/", null).referrer, "https://example.test.other.test");
});

test("only agency call and text links count", () => {
  const phone = "(855) 555-0100";
  assert.equal(tapKind("tel:+18555550100", phone), "call_tap");
  assert.equal(tapKind("sms:+18555550100?&body=omit", phone), "text_tap");
  for (const href of ["tel:+18555550101", "sms:8555550100,123", "/audit", "mailto:contact@example.test"]) {
    assert.equal(tapKind(href, phone), null);
  }
});

test("separate intent events carry no legacy audit flag or contact", () => {
  const ids = new Set();
  for (const kind of ["call_tap", "text_tap", "call_tap"]) {
    const e = makeEvent(kind, first, audit, null);
    assert.equal(e.kind, kind);
    assert.equal(e.job, "windshield-adas");
    assert.equal("event" in e || "contact" in e, false);
    assert.match(e.eventId, /^[A-Za-z0-9_-]{8,100}$/);
    ids.add(e.eventId);
  }
  assert.equal(ids.size, 3);
});

test("retain widget compatibility and suppress burst callbacks only", () => {
  const accept = auditGuard();
  assert.equal(accept("/audit:1", 0), true);
  assert.equal(accept("/audit:1", 50), false);
  assert.equal(accept("/audit:1", 2001), true);
  assert.equal(accept("/audit:2", 2002), true);
  const e = makeEvent("audit", first, audit, "925479");
  assert.equal(e.event, "audit_submitted");
  assert.equal(e.submittedAt, e.occurredAt);
  assert.equal(e.widgetKey, "925479");
});

test("native form fields cannot be overridden by query values", () => {
  assert.deepEqual(formFields({
    kind: "audit", event: "audit_submitted", eventId: "override", email: "omit",
    city: ["Denver", "other"], job: "mobile-repair", utm_term: "7", gclid: "a_12",
  }, "test-id-123"), {
    landing: "/audit", page: "/audit", kind: "form", eventId: "test-id-123",
    job: "mobile-repair", city: "Denver", utm_term: "7", gclid: "a_12",
  });
});

test("disabled intake preserves the legacy attribution shape without new identifiers", () => {
  assert.deepEqual(legacyAttribution(first), {
    landing: "/rank", rank: "7", city: "Denver", utm_source: "wrhq",
    utm_medium: "referral", utm_campaign: "rank-reveal", referrer: "https://ref.test",
  });
  const taggedJob = firstTouch(url("/audit?job=mobile-repair&utm_campaign=legacy&gclid=sample"), "", null);
  assert.deepEqual(legacyAttribution(taggedJob), { utm_campaign: "legacy", landing: "/audit" });
});

test("disabled intake does not lock first touch on an untagged or new-fields-only arrival", () => {
  for (const entry of ["/", "/audit?job=mobile-repair", "/?gclid=sample&utm_term=keyword"]) {
    const legacy = legacyAttribution(firstTouch(url(entry), "", null));
    assert.deepEqual(legacy, {});
    const stored = Object.keys(legacy).length ? JSON.stringify(legacy) : null;
    assert.deepEqual(legacyAttribution(firstTouch(url("/rank?rank=7&utm_source=wrhq"), "", stored)), {
      rank: "7", utm_source: "wrhq", landing: "/rank",
    });
  }
});
