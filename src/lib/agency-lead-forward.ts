import { createHash, createHmac, randomUUID } from "node:crypto";

/**
 * Forwards every lead event this site receives to GlassLeads, which keeps the
 * agency's own record of its leads (the decline in audit leads could not be
 * measured because nothing kept one; phort6n2/claude#165 and #166).
 *
 * SERVER TO SERVER ONLY. The body is signed with AGENCY_LEAD_SECRET as
 * `x-agmp-signature: hex(HMAC-SHA256(secret, raw body))`, and the browser
 * never sees the secret. GlassLeads checks the signature over the exact bytes
 * sent, so the body is serialised ONCE and that string is both signed and
 * posted.
 *
 * ONLY THE FIELDS OF THE CONTRACT ARE SENT (`agencyLeadEvent`), never the
 * browser's payload as it arrived: this endpoint is public, and anything a
 * visitor can POST here would otherwise travel on with our signature on it.
 *
 * Never fatal. The visitor has already converted inside the audit widget; a
 * GlassLeads that is down, unconfigured or refusing must not change what this
 * route answers. The outcome is logged with the status, never the contents.
 */

export const DEFAULT_AGENCY_LEAD_URL = "https://glassleads.app/api/agency/lead";
const TIMEOUT_MS = 5000;

const KINDS = ["audit", "form", "call_tap", "text_tap"] as const;
type Kind = (typeof KINDS)[number];

/** The same shape GlassLeads accepts: 8 to 100 of [A-Za-z0-9_-]. */
const EVENT_ID = /^[A-Za-z0-9_-]{8,100}$/;

const PASSED = [
  "page",
  "landing",
  "referrer",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "gbraid",
  "wbraid",
  "widgetKey",
  "rank",
  "city",
] as const;

const CONTACT = ["name", "email", "phone", "company", "website"] as const;

/**
 * The homepage's "which jobs do you want more of?" choice, carried to /audit
 * as `?job=`. Its OWN field, never rank, city or a UTM (Codex's A3 claim on
 * phort6n2/claude#165). An allowlist: the value comes from a public URL, and
 * anything off the list is simply not sent. GlassLeads applies the same list.
 */
export const JOBS = [
  "windshield-adas",
  "insurance-replacement",
  "mobile-repair",
  "door-back-glass",
  "job-mix",
] as const;
export type Job = (typeof JOBS)[number];

export type AgencyLeadEvent = {
  eventId: string;
  kind: Kind;
  occurredAt: string;
  contact?: Partial<Record<(typeof CONTACT)[number], string>>;
  job?: Job;
  isTest?: boolean;
} & Partial<Record<(typeof PASSED)[number], string>>;

function text(v: unknown, max: number): string | undefined {
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  return t ? t.slice(0, max) : undefined;
}

/**
 * The browser's payload, as the GlassLeads contract. Today's AuditConversion
 * posts `event: "audit_submitted"` and `submittedAt` with no `kind` or
 * `eventId`; the browser half (an id per event, click ids, the taps and the
 * no-script form) is the AGMP site's next change. Until then:
 *   - `event: "audit_submitted"` is an `audit`;
 *   - an event with no valid `eventId` gets one made HERE (`srv-…`), so it is
 *     still recorded. Such an id cannot catch a browser that posts the same
 *     conversion twice; an id made in the browser can, which is why the
 *     browser's own id always wins when it is valid.
 * Anything that is not a known kind is not forwarded (null).
 */
export function agencyLeadEvent(
  data: Record<string, unknown>,
  now: Date,
  makeId?: () => string,
): AgencyLeadEvent | null {
  // A `kind` that is present decides on its own: an unknown one is refused,
  // never rescued by a legacy `event` field riding beside it. Only a payload
  // with NO kind PROPERTY is read the legacy way (Codex's reviews of a7faa28
  // and 702779b): a kind that is there but null, blank, a number, an array or
  // an object is an invalid kind, not an absent one, and goes nowhere.
  const hasKind = Object.prototype.hasOwnProperty.call(data, "kind");
  const claimedKind = typeof data.kind === "string" ? data.kind.trim() : undefined;
  const kind: Kind | undefined = hasKind
    ? claimedKind && (KINDS as readonly string[]).includes(claimedKind)
      ? (claimedKind as Kind)
      : undefined
    : data.event === "audit_submitted"
      ? "audit"
      : undefined;
  if (!kind) return null;

  const claimedId = typeof data.eventId === "string" ? data.eventId : "";
  const when = text(data.occurredAt, 40) ?? text(data.submittedAt, 40);
  const parsed = when ? new Date(when) : null;
  // Restricted webviews can send timestamped audits without a browser UUID.
  // Give identical retries the same ID. Never collapse undated conversions.
  function fallbackId() {
    if (kind === "audit" && parsed && Number.isFinite(parsed.getTime())) {
      return "srv-" + createHash("sha256").update(JSON.stringify(data)).digest("hex");
    }
    return `srv-${randomUUID()}`;
  }
  const eventId = EVENT_ID.test(claimedId) ? claimedId : (makeId ?? fallbackId)();
  const occurredAt =
    parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : now.toISOString();

  const event: AgencyLeadEvent = { eventId, kind, occurredAt };
  for (const k of PASSED) {
    const v = text(data[k], 500);
    if (v) event[k] = v;
  }
  if (data.contact && typeof data.contact === "object") {
    const c = data.contact as Record<string, unknown>;
    const contact: AgencyLeadEvent["contact"] = {};
    for (const k of CONTACT) {
      const v = text(c[k], 200);
      if (v) contact[k] = v;
    }
    if (Object.keys(contact).length) event.contact = contact;
  }
  const job = text(data.job, 40)?.toLowerCase();
  if (job && (JOBS as readonly string[]).includes(job)) event.job = job as Job;
  if (data.isTest === true) event.isTest = true;
  return event;
}

export function signAgencyBody(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body).digest("hex");
}

/**
 * `status` is GlassLeads' HTTP status when it answered; absent when nothing
 * was sent (no secret) or the request itself failed (timeout, network).
 */
export type ForwardResult =
  | { forwarded: true; status: number; duplicate?: boolean }
  | { forwarded: false; reason: string; status?: number };

/** Signs and posts one event. Reports; never throws. */
export async function forwardAgencyLead(
  event: AgencyLeadEvent,
  env: { secret?: string; url?: string } = {
    secret: process.env.AGENCY_LEAD_SECRET,
    url: process.env.AGENCY_LEAD_URL,
  },
  doFetch: typeof fetch = fetch,
  requireReceipt = false,
): Promise<ForwardResult> {
  const secret = env.secret?.trim();
  if (!secret) return { forwarded: false, reason: "AGENCY_LEAD_SECRET is not set" };
  const url = env.url?.trim() || DEFAULT_AGENCY_LEAD_URL;
  const body = JSON.stringify(event);
  try {
    const res = await doFetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-agmp-signature": signAgencyBody(secret, body),
      },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      redirect: "error",
    });
    if (requireReceipt && res.ok) {
      const receipt = await res.json();
      const stored = typeof receipt?.id === "string" && receipt.id.trim().length > 0;
      if (receipt?.ok !== true || (!stored && receipt.duplicate !== true) ||
          (receipt.duplicate !== undefined && typeof receipt.duplicate !== "boolean")) {
        return { forwarded: false, reason: "Missing storage receipt" };
      }
      return { forwarded: true, status: res.status, duplicate: receipt.duplicate === true };
    }
    // 200 is stored or a duplicate; 422 is a refused payload and must not be
    // retried; 401 is a secret that does not match GlassLeads'; 503 is
    // GlassLeads with no secret set. Each is named in the log.
    return res.ok
      ? { forwarded: true, status: res.status }
      : { forwarded: false, reason: `HTTP ${res.status}`, status: res.status };
  } catch (error) {
    return { forwarded: false, reason: error instanceof Error ? error.name : "fetch failed" };
  }
}
