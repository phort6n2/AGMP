/**
 * The /api/lead route, end to end with a mocked fetch:
 *   npx tsx scripts/check-lead-route.ts
 * Only an audit reaches the nurture webhook; every known kind reaches
 * GlassLeads; the response is unchanged whatever the forwards do.
 */
import assert from "node:assert/strict";

process.env.LEAD_WEBHOOK_URL = "https://nurture.example.test/hook";
process.env.AGENCY_LEAD_SECRET = "test-secret";
process.env.AGENCY_LEAD_URL = "https://glassleads.example.test/api/agency/lead";

const calls: string[] = [];
globalThis.fetch = (async (url: string) => {
  calls.push(new URL(url).host);
  return new Response("{}", { status: 200 });
}) as unknown as typeof fetch;

let failures = 0;
async function check(name: string, fn: () => Promise<void>) {
  calls.length = 0;
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (e) {
    failures++;
    console.log(`FAIL ${name}\n     ${e instanceof Error ? e.message : String(e)}`);
  }
}

async function main() {
  const { POST } = await import("../src/app/api/lead/route");
  const post = (body: unknown) =>
    POST(new Request("https://autoglassmarketingpros.com/api/lead", { method: "POST", body: JSON.stringify(body) }));
  console.log = ((orig) => (...a: unknown[]) => {
    if (typeof a[0] === "string" && a[0].startsWith("[lead]")) return;
    orig(...a);
  })(console.log);
  console.error = () => {};

  await check("today's audit payload: nurture AND GlassLeads, response unchanged", async () => {
    const res = await post({ event: "audit_submitted", widgetKey: "home", page: "/" });
    assert.deepEqual(await res.json(), { ok: true, forwarded: true });
    assert.deepEqual(calls.sort(), ["glassleads.example.test", "nurture.example.test"]);
  });

  for (const kind of ["call_tap", "text_tap", "form"]) {
    await check(`${kind}: GlassLeads only, never the nurture webhook`, async () => {
      const res = await post({ kind, eventId: "brw_12345678", contact: { email: "a@b.co" } });
      assert.deepEqual(await res.json(), { ok: true, forwarded: false });
      assert.deepEqual(calls, ["glassleads.example.test"]);
    });
  }

  await check("an unknown kind: neither", async () => {
    const res = await post({ kind: "purchase" });
    assert.deepEqual(await res.json(), { ok: true, forwarded: false });
    assert.deepEqual(calls, []);
  });

  await check("not an object: 400, nothing sent", async () => {
    const res = await post([1, 2]);
    assert.equal(res.status, 400);
    assert.deepEqual(calls, []);
  });

  if (failures) {
    process.stdout.write(`\n${failures} failed\n`);
    process.exit(1);
  }
  process.stdout.write("\nall passed\n");
}

main();
