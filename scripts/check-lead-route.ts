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
let status: Record<string, number | "throw"> = {};
globalThis.fetch = (async (url: string) => {
  const host = new URL(url).host;
  calls.push(host);
  const s = status[host] ?? 200;
  if (s === "throw") throw new TypeError("network down");
  return new Response("{}", { status: s });
}) as unknown as typeof fetch;

const logs: string[] = [];
console.log = (...a: unknown[]) => void logs.push(a.map(String).join(" "));
console.error = console.log;
const out = (s: string) => process.stdout.write(s + "\n");

let failures = 0;
async function check(name: string, fn: () => Promise<void>, env: { webhook?: boolean } = {}) {
  calls = [];
  status = {};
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

  await check("a test audit never reaches nurture (GlassLeads still records it)", async () => {
    await post({ kind: "audit", eventId: "brw_test_123", isTest: true });
    await post({ event: "audit_submitted", isTest: true });
    assert.deepEqual(calls, [GLASS, GLASS]);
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

  if (failures) {
    out(`\n${failures} failed`);
    process.exit(1);
  }
  out("\nall passed");
}

main();
