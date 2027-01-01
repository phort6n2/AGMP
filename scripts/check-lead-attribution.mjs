// Run offline with Node 24: node --test scripts/check-lead-attribution.mjs
import assert from "node:assert/strict";
import test from "node:test";
import {
  auditGuard, eventContext, firstTouch, rankAuditHref, rankPageInput, formFields, legacyAttribution, makeEvent, prepareForm, tapKind,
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
  const saved = firstTouch(audit, "", JSON.stringify(first), false);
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
  assert.deepEqual(firstTouch(audit, "", saved, false), {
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
  }), {
    landing: "/audit", page: "/audit", kind: "form",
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

test("direct sessions yield to a valid campaign but subsequent tags don't overwrite it", () => {
  const direct = JSON.stringify({ landing: "/", job: "mobile-repair" });
  for (const tag of ["gclid", "gbraid", "wbraid", "utm_source", "utm_campaign"]) {
    const paid = firstTouch(url("/offer?" + tag + "=new"), "https://ad.test/path", direct, false);
    assert.deepEqual(paid, { landing: "/offer", [tag]: "new", referrer: "https://ad.test" });
    assert.deepEqual(firstTouch(landing, "", JSON.stringify(paid)), paid);
  }
  for (const path of ["/audit", "/?gclid=bad%20id", "/?utm_source=%20"]) {
    assert.deepEqual(firstTouch(url(path), "", direct), JSON.parse(direct));
  }
});

test("restoring a form for another shop produces a distinct ID and preserves contact fields", () => {
  const data = new FormData();
  data.set("kind", "form");
  data.set("eventId", "old-render-id");
  data.set("company", "Shop A");
  data.set("email", "a@example.test");
  prepareForm(data, first, audit);
  const original = new URLSearchParams(data).toString();
  const id = data.get("eventId");
  assert.match(id, /^[A-Za-z0-9_-]{8,100}$/);
  assert.notEqual(id, "old-render-id");
  data.set("company", "Shop B");
  data.set("email", "b@example.test");
  prepareForm(data, first, audit);
  assert.match(data.get("eventId"), /^[A-Za-z0-9_-]{8,100}$/);
  assert.notEqual(data.get("eventId"), id);
  assert.equal(new URLSearchParams(original).get("eventId"), id);
  assert.equal(data.get("company"), "Shop B");
  assert.equal(data.get("email"), "b@example.test");
  assert.equal(data.get("kind"), "form");
  assert.equal(data.get("gclid"), "one");
  assert.equal(data.get("job"), "windshield-adas");
});

test("missing or restricted crypto leaves IDs to intake and retains conversions", () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  try {
    for (const value of [undefined, {}, { randomUUID() { throw new Error("blocked"); } }]) {
      Object.defineProperty(globalThis, "crypto", { configurable: true, value });
      const payload = makeEvent("audit", first, audit, "demo");
      assert.equal("eventId" in payload, false);
      assert.equal(payload.event, "audit_submitted");
      assert.equal(payload.gclid, "one");
      const data = new FormData();
      data.set("eventId", "stale-id");
      data.set("email", "a@example.test");
      prepareForm(data, first, audit);
      assert.equal(data.has("eventId"), false);
      assert.equal(data.get("email"), "a@example.test");
    }
    const value = { getRandomValues: bytes => bytes.fill(15) };
    Object.defineProperty(globalThis, "crypto", { configurable: true, value });
    assert.equal(makeEvent("text_tap", first, audit, null).eventId, "0f".repeat(16));
  } finally {
    Object.defineProperty(globalThis, "crypto", descriptor);
  }
});

test("only a valid ad click can displace a bare referral and explicit campaigns stay first", () => {
  const prior = { landing: "/start", referrer: "https://search.test" };
  const saved = JSON.stringify(prior);
  for (const key of ["gclid", "gbraid", "wbraid"]) {
    const arrival = url("/services?" + key + "=test_id&utm_medium=cpc");
    const paid = firstTouch(arrival, "", saved, true);
    assert.deepEqual(paid, { landing: "/services", [key]: "test_id", utm_medium: "cpc" });
    assert.deepEqual(firstTouch(arrival, "", saved, false), prior);
    for (const tagged of [paid, { ...prior, utm_source: "partner" }, { ...prior, rank: "7", city: "Denver" }]) {
      assert.deepEqual(firstTouch(landing, "", JSON.stringify(tagged), true), tagged);
    }
  }
  for (const query of ["gclid=bad%20id", "utm_source=other"]) {
    assert.deepEqual(firstTouch(url("/?" + query), "", saved, true), prior);
  }
});


test("enabled intake keeps the most recent allowed job independently of campaign credit", () => {
  for (const prior of [
    { landing: "/" },
    { landing: "/", referrer: "https://search.test" },
    { landing: "/", utm_source: "wrhq", rank: "7" },
    { landing: "/", gclid: "first" },
  ]) {
    const selected = firstTouch(url("/audit?job=windshield-adas"), "", JSON.stringify(prior), true);
    assert.deepEqual(selected, { ...prior, job: "windshield-adas" });
    const changed = firstTouch(url("/audit?job=mobile-repair"), "", JSON.stringify(selected), true);
    assert.deepEqual(changed, { ...prior, job: "mobile-repair" });
    const revisited = firstTouch(url("/audit?job=unlisted"), "", JSON.stringify(changed), true);
    assert.deepEqual(revisited, changed);
    assert.equal(makeEvent("audit", revisited, url("/audit"), null).job, "mobile-repair");
    const form = new FormData();
    form.set("kind", "form");
    prepareForm(form, revisited, url("/audit"));
    assert.equal(form.get("job"), "mobile-repair");
  }
});

test("a later first paid click keeps the job without overwriting earlier campaign rules", () => {
  const prior = { landing: "/", referrer: "https://search.test", job: "mobile-repair" };
  const paid = firstTouch(url("/services?gclid=first"), "", JSON.stringify(prior), true);
  assert.deepEqual(paid, { landing: "/services", gclid: "first", job: "mobile-repair" });
  const updated = firstTouch(url("/audit?job=job-mix&gclid=second"), "", JSON.stringify(paid), true);
  assert.deepEqual(updated, { ...paid, job: "job-mix" });
});


test("enabled intake retains valid job when a malformed link follows", () => {
  const saved = firstTouch(audit, "", JSON.stringify(first));
  assert.deepEqual(saved, { ...first, job: "windshield-adas" });
  assert.equal(eventContext(saved, url("/audit?job=unknown")).job, "windshield-adas");
  assert.deepEqual(firstTouch(url("/offer?gclid=new"), "", JSON.stringify({ landing: "/", job: "mobile-repair" })), { landing: "/offer", gclid: "new", job: "mobile-repair" });
});

const directoryCampaign = "utm_source=windshieldrepairhq&utm_medium=referral&utm_campaign=rank-reveal";

test("a matching directory handoff adds only campaign tags and retains the first touch", () => {
  const prior = firstTouch(url("/rank/?rank=7&city=Denver&job=job-mix"), "https://directory.test/ignored", null);
  const handoff = url("/audit/?" + directoryCampaign + "&rank=7&city=Denver&utm_term=7&utm_content=Denver&job=mobile-repair");
  assert.deepEqual(firstTouch(handoff, "", JSON.stringify(prior), true), {
    ...prior, utm_source: "windshieldrepairhq", utm_medium: "referral",
    utm_campaign: "rank-reveal", utm_term: "7", utm_content: "Denver", job: "mobile-repair",
  });
  assert.deepEqual(firstTouch(handoff, "", JSON.stringify(prior), false), prior);
});

test("a one-field directory handoff accepts just the rank or just the city", () => {
  for (const [key, field, value] of [["rank", "utm_term", "7"], ["city", "utm_content", "Denver"]]) {
    const prior = { landing: "/rank", [key]: value };
    const handoff = url(`/audit?${directoryCampaign}&${key}=${value}&${field}=${value}`);
    assert.equal(firstTouch(handoff, "", JSON.stringify(prior)).utm_source, "windshieldrepairhq");
  }
});

test("directory enrichment preserves paid and established campaigns and rejects mismatched links", () => {
  const prior = { landing: "/rank", rank: "7", city: "Denver" };
  const handoff = "/audit?" + directoryCampaign + "&rank=7&city=Denver&utm_term=7&utm_content=Denver";
  for (const locked of [
    { ...prior, gclid: "first" }, { ...prior, gbraid: "first" }, { ...prior, wbraid: "first" },
    { ...prior, utm_source: "partner" }, { ...prior, utm_term: "previous" },
    { ...prior, landing: "/rankings" },
  ]) {
    assert.deepEqual(firstTouch(url(handoff), "", JSON.stringify(locked)), locked);
  }
  for (const path of [
    handoff + "&gclid=new", handoff.replace("city=Denver", "city=Boston"),
    handoff.replace("utm_term=7", "utm_term=8"),
    handoff.replace("utm_content=Denver", "utm_content=Boston"),
    handoff.replace("rank=7", "rank=8"), handoff.replace("rank=7&", ""),
    handoff.replace("utm_campaign=rank-reveal", "utm_campaign=other"),
    handoff.replace("utm_medium=referral", "utm_medium=cpc"),
    handoff.replace("utm_source=windshieldrepairhq", "utm_source=other"),
    handoff.replace("/audit?", "/other?"),
  ]) {
    assert.deepEqual(firstTouch(url(path), "", JSON.stringify(prior)), prior);
  }
});


test("rank page, sticky action and first touch agree on directory input", () => {
  for (const query of ["rank=7", "rank=007", "rank=7x", "rank=7&rank=8", "rank=%207", "rank=7%20", "rank=0", "rank=1000", "rank=999", "rank="]) {
    const entry = url("/rank?" + query + "&city=Denver&shop=Private");
    const values = entry.searchParams.getAll("rank");
    const page = rankPageInput({ rank: values.length === 1 ? values[0] : values, city: "Denver", shop: "Private" });
    const sticky = rankAuditHref(entry.searchParams);
    assert.equal(sticky, page.auditHref);
    assert.equal(sticky.includes("Private"), false);
    const prior = firstTouch(entry, "https://directory.test/path", null);
    const handoff = firstTouch(url(sticky), "", JSON.stringify(prior));
    assert.equal(handoff.landing, "/rank");
    assert.equal(handoff.referrer, "https://directory.test");
    assert.equal(handoff.utm_campaign, "rank-reveal");
    assert.equal(handoff.utm_content, "Denver");
    const expected = query === "rank=7" ? "7" : query === "rank=999" ? "999" : undefined;
    assert.equal(handoff.rank, expected);
    assert.equal(handoff.utm_term, expected);
  }
});
