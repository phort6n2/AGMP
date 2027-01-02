import { NextResponse } from "next/server";
import {
  agencyLeadEvent,
  forwardAgencyLead,
  type AgencyLeadEvent,
  type ForwardResult,
} from "@/lib/agency-lead-forward";
import { formPage } from "@/lib/lead-form-page";

/**
 * Lead events from the AGMP site: the audit conversion from <AuditConversion/>
 * today, and the call/text taps and no-script fallback form next (A3).
 *
 * TWO DESTINATIONS, decided per event:
 *  - GlassLeads gets a signed copy of every known event, so the agency keeps
 *    its own record of its leads (lib/agency-lead-forward.ts).
 *  - LEAD_WEBHOOK_URL, the post-audit nurture sequence (a Zapier/Make hook or a
 *    CRM), gets only newly recorded non-test audits. A tap carries no contact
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
 * A NATIVE FORM POST (urlencoded, the no-script fallback form) is the same
 * event with flat fields, and gets the same decision as a page instead of
 * JSON (lib/lead-form-page.ts): accepted only when GlassLeads accepted it,
 * otherwise a page that says so and keeps the visitor's way back.
 *
 * LOGS carry the kind, the event id and the outcome, never the payload: it
 * holds the visitor's contact details.
 *
 * See docs/post-audit-nurture.md.
 */
/** GlassLeads refuses a body over 20,000 characters; refuse it here first. */
const MAX_BODY = 20_000;

/** The audit form's own email pattern (src/app/audit/page.tsx). */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * A native (no-script) form post: urlencoded, flat fields. Only a `form` is
 * accepted this way; an audit or a tap is sent by script, as JSON, and one
 * arriving as a form post is not one of ours. The flat contact fields are
 * gathered into `contact`, the shape the JSON path and GlassLeads use. One
 * value per key: a repeated key keeps its first, so a query string cannot
 * append a second email.
 */
function nativeForm(raw: string): Record<string, unknown> | null {
  const params = new URLSearchParams(raw);
  const flat: Record<string, string> = {};
  for (const [k, v] of params) if (!(k in flat)) flat[k] = v;
  if (flat.kind !== "form") return null;
  const contact: Record<string, string> = {};
  for (const k of ["name", "email", "phone", "company", "website"]) {
    if (flat[k] !== undefined) contact[k] = flat[k];
    delete flat[k];
  }
  delete flat.isTest; // a test flag is never set from a public form
  return { ...flat, contact };
}

export async function POST(request: Request) {
  const type = (request.headers.get("content-type") ?? "").toLowerCase();
  const native = type.startsWith("application/x-www-form-urlencoded");
  const raw = await request.text().catch(() => null);

  if (raw !== null && raw.length > MAX_BODY) {
    return native ? formPage("too_large") : NextResponse.json({ ok: false }, { status: 413 });
  }

  let data: unknown = null;
  if (raw !== null) {
    if (native) data = nativeForm(raw);
    else {
      try {
        data = JSON.parse(raw);
      } catch {
        data = null;
      }
    }
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    if (native) {
      console.log("[lead] native post refused: not a form");
      return formPage("bad_request");
    }
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const event = agencyLeadEvent(data as Record<string, unknown>, new Date());
  // The no-script form is the AUDIT form: its confirmation says we have the
  // shop name and the email and will send the audit there, so both must be
  // here and the email must look like one. A phone alone is fine for the JSON
  // contact contract, never for this page (Codex's review of 702779b).
  if (
    native &&
    event?.kind === "form" &&
    (!event.contact?.company || !EMAIL.test(event.contact.email ?? ""))
  ) {
    console.log(`[lead] native form ${event.eventId} refused: no shop name or valid email`);
    return formPage("refused", event.job);
  }

  if (event && event.kind === "form" && !event.contact?.email && !event.contact?.phone) {
    console.log(`[lead] form ${event.eventId} refused: no email or phone`);
    if (native) return formPage("refused", event.job);
    return NextResponse.json({ ok: false, error: "An email or phone number is needed." }, { status: 422 });
  }

  // The unique event ID in GlassLeads arbitrates retries across server instances.
  // A timeout may mean the write succeeded. Never guess or re-enrol a duplicate.
  const glass = await forwardToGlassLeads(event);
  if (!event || event.kind === "audit") {
    const forwarded = event && !event.isTest && glass?.forwarded && glass.duplicate === false
      ? await forwardToWebhook(data, event)
      : false;
    return NextResponse.json({ ok: true, forwarded });
  }

  const outcome = glass?.forwarded
    ? "accepted"
    : glass && glass.status === 422
      ? "refused"
      : "unavailable";
  if (native) return formPage(outcome, event.job);
  if (outcome === "accepted") return NextResponse.json({ ok: true, recorded: true });
  if (outcome === "refused") {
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
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) console.log("[lead] nurture webhook accepted new audit");
    else console.error(`[lead] nurture webhook answered HTTP ${res.status} for ${event.eventId}`);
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
  const result = await forwardAgencyLead(event, undefined, undefined, event.kind === "audit");
  // Reserve the monitored audit success line for a new non-test storage receipt.
  if (event.kind === "audit" && event.isTest) {
    console.log(`[lead] GlassLeads test audit ${result.forwarded ? "accepted" : "failed"}`);
  } else if (result.forwarded && result.duplicate) {
    console.log("[lead] GlassLeads duplicate audit suppressed");
  } else if (result.forwarded) console.log(`[lead] GlassLeads ${result.status} for ${event.kind} ${event.eventId}`);
  else console.error(`[lead] GlassLeads forward failed for ${event.kind} ${event.eventId}: ${result.reason}`);
  return result;
}
