/**
 * The /api/lead route, end to end with a mocked fetch:
 *   npx tsx scripts/check-lead-route.ts
 * Only a real audit reaches the nurture webhook, whatever else the payload
 * carries; a non-audit's answer is GlassLeads' outcome; no log line holds a
 * contact detail.
 */
import assert from "node:assert/strict";

process.env.AGENCY_LEAD_SECRET = "test-secret";
process.env.AGENCY_LEAD_URL = "https://glassleads.example.test/api/agency/lead";
const WEBHOOK = "https://nurture.example.test/hook";

let calls: string[] = [];
let sent: Record<string, unknown>[] = [];
let status: Record<string, number | "throw"> = {};
let receipt: () => unknown = () => ({ ok: true, id: "stored" });
globalThis.fetch = (async (url: string, init?: RequestInit) => {
  const host = new URL(url).host;
  calls.push(host);
  if (host === "glassleads.example.test") sent.push(JSON.parse(String(init?.body)));
  const s = status[host] ?? 200;
  if (s === "throw") throw new TypeError("network down");
  return Response.json(host === "glassleads.example.test" ? receipt() : {}, { status: s });
}) as unknown as typeof fetch;

const logs: string[] = [];
console.log = (...a: unknown[]) => void logs.push(a.map(String).join(" "));
console.error = console.log;
const out = (s: string) => process.stdout.write(s + "\n");

let failures = 0;
async function check(name: string, fn: () => Promise<void>, env: { webhook?: boolean } = {}) {
  calls = [];
  sent = [];
  status = {};
  receipt = () => ({ ok: true, id: "stored" });
  logs.length = 0;
  if (env.webhook === false) delete process.env.LEAD_WEBHOOK_URL;
  else process.env.LEAD_WEBHOOK_URL = WEBHOOK;
  try {
    await fn();
    out(`ok   ${name}`);
  } catch (e) {
    failures++;
    out(`FAIL ${name}\n     ${e instanceof Error ? e.message : String(e)}`);
  }
}

async function main() {
  const { POST } = await import("../src/app/api/lead/route");
  const post = async (body: unknown) => {
    const res = await POST(
      new Request("https://autoglassmarketingpros.com/api/lead", { method: "POST", body: JSON.stringify(body) }),
    );
    return { status: res.status, body: await res.json() };
  };
  const NURTURE = "nurture.example.test";
  const GLASS = "glassleads.example.test";
  const contact = { email: "synthetic-person@example.test", phone: "5550000000" };

  // ---- nurture: real audits only ----
  const audit = { kind: "audit", eventId: "browser_12345678" };
  await check("a timestamped retry without a browser ID stays stable across requests", async () => {
    const legacy = { event: "audit_submitted", submittedAt: "2027-01-01T00:00:00.001Z" };
    await post(legacy);
    await post(legacy);
    await post({ ...legacy, submittedAt: "2027-01-01T00:00:00.002Z" });
    assert.equal(sent[0].eventId, sent[1].eventId);
    assert.notEqual(sent[0].eventId, sent[2].eventId);
  });
  await check("concurrent and later replays produce one webhook and one new audit log", async () => {
    let first = true;
    receipt = () => {
      if (!first) return { ok: true, duplicate: true };
      first = false;
      return { ok: true, id: "new" };
    };
    const results = await Promise.all([post(audit), post(audit)]);
    results.push(await post(audit));
    assert.equal(results.filter(r => r.body.forwarded).length, 1);
    assert.equal(calls.filter(h => h === NURTURE).length, 1);
    assert.equal(logs.filter(l => l.includes("GlassLeads 200 for audit")).length, 1);
    assert.deepEqual(sent.map(e => e.eventId), Array(3).fill(audit.eventId));
  });
  await check("missing, malformed and unavailable storage never start follow-up", async () => {
    for (const value of [{}, { ok: true }, { ok: true, id: " " }, { ok: true, id: 7 },
      { ok: true, id: "row", duplicate: "true" }, { ok: false, id: "row" }]) {
      receipt = () => value;
      assert.equal((await post(audit)).body.forwarded, false);
    }
    status[GLASS] = "throw";
    assert.equal((await post(audit)).body.forwarded, false);
    assert.ok(!calls.includes(NURTURE));
    assert.ok(logs.every(l => l.includes("GlassLeads forward failed for audit")));
  });
  await check("a failed webhook is not repeated on a duplicate receipt", async () => {
    status[NURTURE] = "throw";
    assert.equal((await post(audit)).body.forwarded, false);
    receipt = () => ({ ok: true, duplicate: true });
    assert.equal((await post(audit)).body.forwarded, false);
    assert.deepEqual(calls, [GLASS, NURTURE, GLASS]);
  });
  await check("today's audit payload: nurture and GlassLeads, answer unchanged", async () => {
    const r = await post({ event: "audit_submitted", widgetKey: "home", page: "/" });
    assert.deepEqual(r, { status: 200, body: { ok: true, forwarded: true } });
    assert.deepEqual(calls.sort(), [GLASS, NURTURE]);
  });

  for (const kind of ["call_tap", "text_tap", "form"]) {
    await check(`${kind} carrying the legacy audit_submitted event: still not nurture`, async () => {
      await post({ kind, event: "audit_submitted", eventId: "brw_12345678", contact });
      assert.deepEqual(calls, [GLASS]);
    });
  }

  await check("an unknown kind is not rescued by the legacy event field", async () => {
    const r = await post({ kind: "purchase", event: "audit_submitted" });
    assert.deepEqual(calls, []);
    assert.equal(r.status, 200);
  });

  for (const [label, kind] of [
    ["null", null], ["empty", ""], ["whitespace", "   "], ["an array", ["audit"]],
    ["an object", { a: "audit" }], ["a number", 7],
  ] as const) {
    await check(`a present but ${label} kind beside the legacy audit event: no destination`, async () => {
      await post({ kind, event: "audit_submitted" });
      assert.deepEqual(calls, []);
    });
  }

  await check("a test audit never reaches nurture (GlassLeads still records it)", async () => {
    await post({ kind: "audit", eventId: "brw_test_123", isTest: true });
    await post({ event: "audit_submitted", isTest: true });
    assert.deepEqual(calls, [GLASS, GLASS]);
    assert.ok(!logs.some(l => l.includes("GlassLeads 200 for audit")));
  });

  await check("forwarded is the webhook's own answer, not merely that it was called", async () => {
    status[NURTURE] = 500;
    const r = await post({ event: "audit_submitted" });
    assert.deepEqual(r.body, { ok: true, forwarded: false });
  });

  await check("an audit still answers 200 when GlassLeads is down", async () => {
    status[GLASS] = 503;
    const r = await post({ event: "audit_submitted" });
    assert.equal(r.status, 200);
  });

  // ---- non-audits: GlassLeads is the only destination, so its outcome is the answer ----
  await check("form accepted by GlassLeads: 200 recorded", async () => {
    const r = await post({ kind: "form", eventId: "brw_12345678", contact });
    assert.deepEqual(r, { status: 200, body: { ok: true, recorded: true } });
  });

  await check("form with no email or phone: 422, nothing sent", async () => {
    const r = await post({ kind: "form", eventId: "brw_12345678", contact: { name: "Synthetic" } });
    assert.equal(r.status, 422);
    assert.deepEqual(calls, []);
  });

  await check("form refused by GlassLeads (422): 422", async () => {
    status[GLASS] = 422;
    const r = await post({ kind: "form", eventId: "brw_12345678", contact });
    assert.equal(r.status, 422);
    assert.equal(r.body.ok, false);
  });

  for (const s of [503, 500, 401, "throw"] as const) {
    await check(`form when GlassLeads answers ${s}: 503, retryable`, async () => {
      status[GLASS] = s;
      const r = await post({ kind: "form", eventId: "brw_12345678", contact });
      assert.equal(r.status, 503);
      assert.equal(r.body.ok, false);
    });
  }

  await check("form with no AGENCY_LEAD_SECRET here: 503", async () => {
    const saved = process.env.AGENCY_LEAD_SECRET;
    delete process.env.AGENCY_LEAD_SECRET;
    try {
      const r = await post({ kind: "form", eventId: "brw_12345678", contact });
      assert.equal(r.status, 503);
      assert.deepEqual(calls, []);
    } finally {
      process.env.AGENCY_LEAD_SECRET = saved;
    }
  });

  await check("a tap GlassLeads accepted: 200 recorded", async () => {
    const r = await post({ kind: "call_tap", eventId: "brw_22345678" });
    assert.deepEqual(r, { status: 200, body: { ok: true, recorded: true } });
  });

  await check("not an object: 400, nothing sent", async () => {
    const r = await post([1, 2]);
    assert.equal(r.status, 400);
    assert.deepEqual(calls, []);
  });

  // ---- logs ----
  await check(
    "no log line holds a contact detail, even with no nurture webhook set",
    async () => {
      await post({ event: "audit_submitted", contact, name: "Synthetic Person" });
      status[GLASS] = 503;
      await post({ kind: "form", eventId: "brw_12345678", contact });
      const all = logs.join("\n");
      assert.ok(logs.length > 0, "something is logged");
      for (const v of [contact.email, contact.phone, "Synthetic Person"]) assert.equal(all.includes(v), false, v);
    },
    { webhook: false },
  );

  // ---- job: the homepage's choice, allowlisted ----
  await check("an allowlisted job rides to GlassLeads", async () => {
    await post({ event: "audit_submitted", job: "windshield-adas", rank: "3", city: "Denver" });
    assert.equal(sent[0].job, "windshield-adas");
    assert.equal(sent[0].rank, "3");
    assert.equal(sent[0].city, "Denver");
  });
  await check("an unlisted job is not sent, and never refuses the lead", async () => {
    const r = await post({ event: "audit_submitted", job: "everything", utm_term: "mobile-repair" });
    assert.equal(r.status, 200);
    assert.equal("job" in sent[0], false);
    assert.equal(sent[0].utm_term, "mobile-repair");
  });

  // ---- the native (no-script) form: urlencoded in, a page out ----
  const native = async (fields: Record<string, string>, raw?: string, type = "application/x-www-form-urlencoded") => {
    const res = await POST(
      new Request("https://autoglassmarketingpros.com/api/lead", {
        method: "POST",
        headers: { "content-type": type },
        body: raw ?? new URLSearchParams(fields).toString(),
      }),
    );
    return { status: res.status, type: res.headers.get("content-type") ?? "", html: await res.text(), cache: res.headers.get("cache-control") };
  };
  // The exact fields A3's form posts (formFields + the two inputs).
  const a3 = {
    landing: "/audit", page: "/audit", kind: "form", eventId: "brw_native_0001",
    job: "mobile-repair", utm_source: "google", gclid: "Cj0_synthetic",
    company: "Synthetic Glass Co", email: "synthetic-person@example.test",
  };

  await check("native form accepted: a page, contact gathered, job kept, no nurture", async () => {
    const r = await native(a3);
    assert.equal(r.status, 200);
    assert.match(r.type, /^text\/html/);
    assert.equal(r.cache, "no-store");
    assert.match(r.html, /<html lang="en">/);
    assert.match(r.html, /role="status"[^>]*>Your audit request is in/);
    assert.deepEqual(calls, [GLASS]);
    assert.deepEqual(sent[0].contact, { email: a3.email, company: a3.company });
    assert.equal(sent[0].job, "mobile-repair");
    assert.equal(sent[0].gclid, "Cj0_synthetic");
    assert.equal(sent[0].eventId, "brw_native_0001");
    assert.equal("email" in sent[0], false, "no flat email beside contact");
  });
  await check("native form never echoes what was posted", async () => {
    const r = await native({ ...a3, company: "<script>alert(1)</script>", email: "x<b>@example.test" });
    assert.equal(r.html.includes("<script>alert"), false);
    assert.equal(r.html.includes("x<b>"), false);
    assert.equal(r.html.includes(a3.email), false);
  });
  await check("native form with no email: 422 page, nothing sent, back link keeps the job", async () => {
    const { email: _e, ...noEmail } = a3;
    const r = await native(noEmail);
    assert.equal(r.status, 422);
    assert.match(r.html, /role="alert"[^>]*>We need your shop name and email/);
    assert.match(r.html, /href="\/audit\?job=mobile-repair"/);
    assert.deepEqual(calls, []);
  });
  for (const [label, change] of [
    ["a phone but no email", { email: undefined, phone: "5550000000" }],
    ["a phone and an invalid email", { email: "not-an-email", phone: "5550000000" }],
    ["an email with a space", { email: "a b@example.test" }],
    ["no shop name", { company: undefined }],
    ["a blank shop name", { company: "   " }],
  ] as const) {
    await check(`native form with ${label}: 422 page, nothing sent, never "is in"`, async () => {
      const fields: Record<string, string> = { ...a3 };
      for (const [k, v] of Object.entries(change)) {
        if (v === undefined) delete fields[k];
        else fields[k] = v;
      }
      const r = await native(fields);
      assert.equal(r.status, 422);
      assert.match(r.html, /We need your shop name and email/);
      assert.equal(r.html.includes("is in"), false);
      assert.deepEqual(calls, []);
    });
  }
  await check("the JSON contact contract is unchanged: a phone-only form is still recorded", async () => {
    const r = await post({ kind: "form", eventId: "brw_phone_only1", contact: { phone: "5550000000" } });
    assert.equal(r.status, 200);
    assert.deepEqual(calls, [GLASS]);
  });
  for (const [label, s] of [["503", 503], ["500", 500], ["401", 401], ["a network failure", "throw"]] as const) {
    await check(`native form, GlassLeads ${label}: a recoverable 503 page, never "is in"`, async () => {
      status[GLASS] = s;
      const r = await native(a3);
      assert.equal(r.status, 503);
      assert.match(r.html, /did not go through/);
      assert.match(r.html, /Back button/);
      assert.match(r.html, /mailto:matt@autoglassmarketingpros\.com/);
      assert.equal(r.html.includes("is in"), false);
    });
  }
  await check("native form, GlassLeads refuses (422): the email page, not success", async () => {
    status[GLASS] = 422;
    const r = await native(a3);
    assert.equal(r.status, 422);
  });
  await check("native form with no secret here: 503 page", async () => {
    const saved = process.env.AGENCY_LEAD_SECRET;
    delete process.env.AGENCY_LEAD_SECRET;
    try {
      const r = await native(a3);
      assert.equal(r.status, 503);
      assert.deepEqual(calls, []);
    } finally {
      process.env.AGENCY_LEAD_SECRET = saved;
    }
  });
  await check("a repeated key keeps its FIRST value (a query cannot add a second email)", async () => {
    const raw = new URLSearchParams(a3).toString() + "&email=attacker%40example.test&job=job-mix";
    await native({}, raw);
    assert.equal((sent[0].contact as Record<string, string>).email, a3.email);
    assert.equal(sent[0].job, "mobile-repair");
  });
  await check("native post that is not a form (an audit, a tap): 400 page, nothing sent", async () => {
    for (const kind of ["audit", "call_tap", ""]) {
      const r = await native({ ...a3, kind });
      assert.equal(r.status, 400);
      assert.match(r.type, /^text\/html/);
    }
    assert.deepEqual(calls, []);
  });
  await check("native form cannot set isTest", async () => {
    await native({ ...a3, isTest: "true" });
    assert.equal("isTest" in sent[0], false);
  });
  await check("an unlisted job on a native form is dropped; the back link is plain /audit", async () => {
    const { email: _e, ...noEmail } = a3;
    const r = await native({ ...noEmail, job: '"><script>' });
    assert.match(r.html, /href="\/audit"/);
    assert.equal(r.html.includes("<script>"), false);
  });
  await check("an oversize native post: 413 page, nothing sent", async () => {
    const r = await native({ ...a3, company: "x".repeat(21_000) });
    assert.equal(r.status, 413);
    assert.match(r.type, /^text\/html/);
    assert.deepEqual(calls, []);
  });
  await check("an oversize JSON post: 413 JSON", async () => {
    const r = await POST(new Request("https://autoglassmarketingpros.com/api/lead", { method: "POST", body: JSON.stringify({ event: "audit_submitted", page: "x".repeat(21_000) }) }));
    assert.equal(r.status, 413);
    assert.deepEqual(calls, []);
  });
  await check("a JSON form still answers JSON (the script path is unchanged)", async () => {
    const r = await post({ kind: "form", eventId: "brw_json_00001", contact });
    assert.deepEqual(r, { status: 200, body: { ok: true, recorded: true } });
  });
  await check("native logs hold no contact detail", async () => {
    status[GLASS] = 503;
    await native(a3);
    const all = logs.join("\n");
    for (const v of [a3.email, a3.company]) assert.equal(all.includes(v), false, v);
  }, { webhook: false });

  if (failures) {
    out(`\n${failures} failed`);
    process.exit(1);
  }
  out("\nall passed");
}

main();
