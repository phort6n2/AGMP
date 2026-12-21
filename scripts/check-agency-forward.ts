/**
 * Checks the GlassLeads forward (src/lib/agency-lead-forward.ts) without a
 * network: run with `npx tsx scripts/check-agency-forward.ts`.
 *
 * The signature check recomputes the digest the way GlassLeads does
 * (HMAC-SHA256 over the raw body it receives), so a change to how the body is
 * serialised or signed fails here rather than as a 401 in production.
 */
import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import {
  agencyLeadEvent,
  forwardAgencyLead,
  DEFAULT_AGENCY_LEAD_URL,
} from "../src/lib/agency-lead-forward";

const now = new Date("2026-12-20T12:00:00.000Z");
const fixedId = () => "srv-fixed-id";
let failures = 0;

async function check(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (e) {
    failures++;
    console.log(`FAIL ${name}\n     ${e instanceof Error ? e.message : String(e)}`);
  }
}

async function main() {
  await check("today's AuditConversion payload becomes an audit with a server id", () => {
    const e = agencyLeadEvent(
      {
        event: "audit_submitted",
        widgetKey: "home",
        page: "/",
        submittedAt: "2026-12-19T08:30:00.000Z",
        utm_source: "wrhq",
        rank: "3",
        city: "Austin",
        landing: "/?utm_source=wrhq",
        referrer: "https://www.windshieldrepairhq.com/",
      },
      now,
      fixedId,
    );
    assert.deepEqual(e, {
      eventId: "srv-fixed-id",
      kind: "audit",
      occurredAt: "2026-12-19T08:30:00.000Z",
      page: "/",
      landing: "/?utm_source=wrhq",
      referrer: "https://www.windshieldrepairhq.com/",
      utm_source: "wrhq",
      widgetKey: "home",
      rank: "3",
      city: "Austin",
    });
  });

  await check("a valid browser eventId wins over a server one", () => {
    const e = agencyLeadEvent({ kind: "form", eventId: "brw_ABC-12345", contact: { email: "a@b.co" } }, now, fixedId);
    assert.equal(e?.eventId, "brw_ABC-12345");
  });

  await check("an invalid browser eventId is replaced, never truncated", () => {
    for (const id of ["short", "has space 12345", "x".repeat(101), 12345678]) {
      assert.equal(agencyLeadEvent({ kind: "call_tap", eventId: id }, now, fixedId)?.eventId, "srv-fixed-id");
    }
  });

  await check("unknown fields and unknown contact keys are dropped", () => {
    const e = agencyLeadEvent(
      { kind: "form", injected: "x", formData: { a: 1 }, contact: { email: "a@b.co", ssn: "1" } },
      now,
      fixedId,
    ) as Record<string, unknown>;
    assert.equal("injected" in e, false);
    assert.equal("formData" in e, false);
    assert.deepEqual(e.contact, { email: "a@b.co" });
  });

  await check("an unknown kind is not forwarded", () => {
    assert.equal(agencyLeadEvent({ kind: "purchase" }, now, fixedId), null);
    assert.equal(agencyLeadEvent({ event: "page_view" }, now, fixedId), null);
    assert.equal(agencyLeadEvent({}, now, fixedId), null);
  });

  await check("a present but malformed kind is invalid, not absent: never read as a legacy audit", () => {
    for (const kind of [null, "", "   ", ["audit"], { a: 1 }, 7, true]) {
      assert.equal(agencyLeadEvent({ kind, event: "audit_submitted" }, now, fixedId), null, JSON.stringify(kind));
    }
    assert.equal(agencyLeadEvent({ event: "audit_submitted" }, now, fixedId)?.kind, "audit");
    assert.equal(agencyLeadEvent({ kind: " audit " }, now, fixedId)?.kind, "audit");
  });
  await check("a present kind decides alone: the legacy event field never rescues or overrides it", () => {
    assert.equal(agencyLeadEvent({ kind: "purchase", event: "audit_submitted" }, now, fixedId), null);
    assert.equal(agencyLeadEvent({ kind: "call_tap", event: "audit_submitted" }, now, fixedId)?.kind, "call_tap");
  });

  await check("a bad or missing time is the arrival time", () => {
    assert.equal(agencyLeadEvent({ kind: "audit", occurredAt: "nope" }, now, fixedId)?.occurredAt, now.toISOString());
    assert.equal(agencyLeadEvent({ kind: "audit" }, now, fixedId)?.occurredAt, now.toISOString());
  });

  await check("isTest only when it is literally true", () => {
    assert.equal(agencyLeadEvent({ kind: "audit", isTest: "true" }, now, fixedId)?.isTest, undefined);
    assert.equal(agencyLeadEvent({ kind: "audit", isTest: true }, now, fixedId)?.isTest, true);
  });

  const event = agencyLeadEvent({ kind: "audit", eventId: "evt_12345678" }, now, fixedId)!;

  await check("no secret: nothing is sent", async () => {
    let called = false;
    const r = await forwardAgencyLead(event, { secret: " " }, (async () => {
      called = true;
      return new Response(null);
    }) as typeof fetch);
    assert.equal(called, false);
    assert.equal(r.forwarded, false);
  });

  await check("the signature verifies the way GlassLeads checks it, over the exact bytes", async () => {
    let seen: { url: string; body: string; sig: string } | undefined;
    const r = await forwardAgencyLead(event, { secret: "test-secret" }, (async (url: string, init: RequestInit) => {
      seen = {
        url,
        body: String(init.body),
        sig: (init.headers as Record<string, string>)["x-agmp-signature"],
      };
      return new Response('{"ok":true}', { status: 200 });
    }) as unknown as typeof fetch);
    assert.deepEqual(r, { forwarded: true, status: 200 });
    assert.equal(seen!.url, DEFAULT_AGENCY_LEAD_URL);
    assert.equal(seen!.sig, createHmac("sha256", "test-secret").update(seen!.body).digest("hex"));
    assert.deepEqual(JSON.parse(seen!.body), event);
  });

  await check("AGENCY_LEAD_URL overrides the address", async () => {
    let url = "";
    await forwardAgencyLead(event, { secret: "s", url: "https://example.test/x" }, (async (u: string) => {
      url = u;
      return new Response(null, { status: 200 });
    }) as unknown as typeof fetch);
    assert.equal(url, "https://example.test/x");
  });

  await check("a refusal is reported with its status", async () => {
    const r = await forwardAgencyLead(event, { secret: "s" }, (async () => new Response(null, { status: 401 })) as typeof fetch);
    assert.deepEqual(r, { forwarded: false, reason: "HTTP 401", status: 401 });
  });

  await check("a fetch that throws is reported, never thrown", async () => {
    const r = await forwardAgencyLead(event, { secret: "s" }, (async () => {
      throw new TypeError("network down");
    }) as typeof fetch);
    assert.deepEqual(r, { forwarded: false, reason: "TypeError" });
  });

  if (failures) {
    console.log(`\n${failures} failed`);
    process.exit(1);
  }
  console.log("\nall passed");
}

main();
