import { NextResponse } from "next/server";
import { agencyLeadEvent, forwardAgencyLead, type AgencyLeadEvent } from "@/lib/agency-lead-forward";

/**
 * Audit conversion events from <AuditConversion/>.
 *
 * Forwards the lead — enriched with attribution MyWebAudit doesn't capture
 * (utm_source, rank, city, which widget converted) — to whatever automation
 * runs the post-audit nurture sequence: LEAD_WEBHOOK_URL, typically a Zapier or
 * Make inbound hook, or a CRM endpoint.
 *
 * It ALSO forwards a signed copy to GlassLeads (AGENCY_LEAD_SECRET), which
 * keeps the agency's own record of its leads: see lib/agency-lead-forward.ts.
 * The two forwards are independent; neither one failing affects the other or
 * what this route answers. Only an audit goes to LEAD_WEBHOOK_URL (see POST).
 *
 * The webhook URL lives server-side so it isn't exposed to the browser, where
 * anyone could POST junk into the sequence. Without the env var set, events are
 * logged and nothing breaks — the endpoint stays safe to deploy unconfigured.
 *
 * See docs/post-audit-nurture.md.
 */
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const event = agencyLeadEvent(data as Record<string, unknown>, new Date());
  // ONLY AN AUDIT STARTS THE NURTURE SEQUENCE, exactly as before: until now
  // nothing but `audit_submitted` was ever posted here. The call/text taps and
  // the fallback form the browser will send (A3) are recorded in GlassLeads but
  // must not enrol anybody in an email sequence: a tap carries no contact, and
  // whether a form should is a separate decision.
  const nurture = event?.kind === "audit" || (data as Record<string, unknown>).event === "audit_submitted";
  const [forwarded] = await Promise.all([
    nurture ? forwardToWebhook(data) : Promise.resolve(false),
    forwardToGlassLeads(event),
  ]);
  return NextResponse.json({ ok: true, forwarded });
}

async function forwardToWebhook(data: object): Promise<boolean> {
  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (!webhook) {
    console.log("[lead] audit conversion (no LEAD_WEBHOOK_URL set):", data);
    return false;
  }
  try {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return true;
  } catch (error) {
    // Swallow: a broken automation must never surface to the visitor, who has
    // already converted successfully inside the MyWebAudit widget.
    console.error("[lead] webhook forward failed:", error);
    return false;
  }
}

async function forwardToGlassLeads(event: AgencyLeadEvent | null): Promise<void> {
  if (!event) {
    console.log("[lead] not forwarded to GlassLeads: not a known event kind");
    return;
  }
  const result = await forwardAgencyLead(event);
  if (result.forwarded) console.log(`[lead] GlassLeads ${result.status} for ${event.kind} ${event.eventId}`);
  else console.error(`[lead] GlassLeads forward failed for ${event.kind} ${event.eventId}: ${result.reason}`);
}
