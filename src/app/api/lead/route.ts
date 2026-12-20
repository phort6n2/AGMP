import { NextResponse } from "next/server";
import {
  agencyLeadEvent,
  forwardAgencyLead,
  type AgencyLeadEvent,
  type ForwardResult,
} from "@/lib/agency-lead-forward";

/**
 * Lead events from the AGMP site: the audit conversion from <AuditConversion/>
 * today, and the call/text taps and no-script fallback form next (A3).
 *
 * TWO DESTINATIONS, decided per event:
 *  - GlassLeads gets a signed copy of every known event, so the agency keeps
 *    its own record of its leads (lib/agency-lead-forward.ts).
 *  - LEAD_WEBHOOK_URL, the post-audit nurture sequence (a Zapier/Make hook or a
 *    CRM), gets REAL AUDITS ONLY, exactly as before. A tap carries no contact
 *    and must never enrol anybody; a test audit must not either; whether a
 *    fallback-form lead should is a separate decision. The kind is the
 *    normalised one, so a tap that also carries the legacy
 *    `event: "audit_submitted"` is still a tap.
 *
 * WHAT THE ROUTE ANSWERS:
 *  - An audit answers `{ ok: true, forwarded }` whatever happens downstream,
 *    as it always has: the visitor already converted inside the MyWebAudit
 *    widget, and its fire-and-forget post has nothing to show.
 *  - Anything else has GlassLeads as its ONLY destination, so the answer is
 *    GlassLeads' outcome: 200 when it was accepted, 422 when it was refused
 *    (a form with no email or phone; not worth retrying), 503 when it could
 *    not be delivered (no secret here, GlassLeads down or unconfigured; worth
 *    retrying). A fallback form that silently lost a lead would be the worst
 *    outcome on the page.
 *
 * LOGS carry the kind, the event id and the outcome, never the payload: it
 * holds the visitor's contact details.
 *
 * See docs/post-audit-nurture.md.
 */
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const event = agencyLeadEvent(data as Record<string, unknown>, new Date());
  const nurture = event?.kind === "audit" && event.isTest !== true;

  if (event && event.kind === "form" && !event.contact?.email && !event.contact?.phone) {
    console.log(`[lead] form ${event.eventId} refused: no email or phone`);
    return NextResponse.json({ ok: false, error: "An email or phone number is needed." }, { status: 422 });
  }

  const [forwarded, glass] = await Promise.all([
    nurture ? forwardToWebhook(data, event!) : Promise.resolve(false),
    forwardToGlassLeads(event),
  ]);

  if (!event || event.kind === "audit") return NextResponse.json({ ok: true, forwarded });

  if (glass?.forwarded) return NextResponse.json({ ok: true, recorded: true });
  if (glass && !glass.forwarded && glass.status === 422) {
    return NextResponse.json({ ok: false, error: "The lead was refused." }, { status: 422 });
  }
  return NextResponse.json({ ok: false, error: "Could not be recorded; try again." }, { status: 503 });
}

async function forwardToWebhook(data: object, event: AgencyLeadEvent): Promise<boolean> {
  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (!webhook) {
    console.log(`[lead] ${event.kind} ${event.eventId}: no LEAD_WEBHOOK_URL set, not sent to nurture`);
    return false;
  }
  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) console.error(`[lead] nurture webhook answered HTTP ${res.status} for ${event.eventId}`);
    return res.ok;
  } catch (error) {
    // Swallow: a broken automation must never surface to the visitor, who has
    // already converted successfully inside the MyWebAudit widget.
    console.error(`[lead] nurture webhook failed for ${event.eventId}: ${error instanceof Error ? error.name : "error"}`);
    return false;
  }
}

async function forwardToGlassLeads(event: AgencyLeadEvent | null): Promise<ForwardResult | null> {
  if (!event) {
    console.log("[lead] not forwarded to GlassLeads: not a known event kind");
    return null;
  }
  const result = await forwardAgencyLead(event);
  if (result.forwarded) console.log(`[lead] GlassLeads ${result.status} for ${event.kind} ${event.eventId}`);
  else console.error(`[lead] GlassLeads forward failed for ${event.kind} ${event.eventId}: ${result.reason}`);
  return result;
}
