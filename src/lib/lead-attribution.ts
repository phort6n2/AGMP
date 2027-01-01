// Switch on together only after the server accepts native forms, isolates
// intent taps from nurture and confirms delivery. Never infer this from a preview.
export const LEAD_INTAKE_READY: boolean = true;

export const STORAGE_KEY = "agmp_attribution";
const tags = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "rank", "city"] as const;
const clicks = ["gclid", "gbraid", "wbraid"] as const;
const jobs = new Set(["windshield-adas", "insurance-replacement", "mobile-repair", "door-back-glass", "job-mix"]);

type Attribution = Partial<Record<(typeof tags)[number] | (typeof clicks)[number] | "referrer" | "job", string>> & {
  landing: string;
};

export type RankSearchParams = Record<string, string | string[] | undefined>;

function directoryNumber(value: RankSearchParams[string]): number | undefined {
  if (typeof value !== "string" || !/^[1-9][0-9]{0,2}$/.test(value)) {
    return undefined;
  }
  return Number(value);
}

function directoryText(value: RankSearchParams[string]): string | undefined {
  const trimmed = (Array.isArray(value) ? value[0] : value)?.trim();
  return trimmed ? trimmed.slice(0, 60) : undefined;
}

export function rankPageInput(params: RankSearchParams) {
  const rank = directoryNumber(params.rank);
  const suppliedTotal = directoryNumber(params.of);
  const total =
    rank !== undefined && suppliedTotal !== undefined && suppliedTotal >= rank
      ? suppliedTotal
      : undefined;
  const city = directoryText(params.city);
  const shop = directoryText(params.shop);

  // Keep both the standard marketing fields and the directory context used
  // by first-touch attribution.
  const auditParams = new URLSearchParams({
    utm_source: "windshieldrepairhq",
    utm_medium: "referral",
    utm_campaign: "rank-reveal",
  });
  if (rank !== undefined) {
    auditParams.set("utm_term", String(rank));
    auditParams.set("rank", String(rank));
  }
  if (city) {
    auditParams.set("utm_content", city);
    auditParams.set("city", city);
  }

  return { rank, total, city, shop, auditHref: `/audit?${auditParams.toString()}` };
}

function directoryPath(path: string) {
  return path === "/rank" || path === "/rank/";
}

export function rankAuditHref(query: Pick<URLSearchParams, "getAll">) {
  const ranks = query.getAll("rank");
  return rankPageInput({ rank: ranks.length === 1 ? ranks[0] : undefined, city: query.getAll("city")[0] }).auditHref;
}

function fields(get: (key: string) => unknown, path: string, origin: string, referrer: unknown) {
  const a: Attribution = { landing: path.split(/[?#]/)[0].slice(0, 300) };
  for (const key of tags) {
    const v = get(key);
    if (key === "rank" && directoryPath(a.landing) && directoryNumber(typeof v === "string" ? v : undefined) === undefined) continue;
    if (typeof v === "string" && v.trim()) a[key] = v.trim().slice(0, key === "rank" ? 20 : 100);
  }
  for (const key of clicks) {
    const v = get(key);
    if (typeof v === "string" && /^[A-Za-z0-9_-]{1,200}$/.test(v)) a[key] = v;
  }
  const job = get("job");
  if (typeof job === "string" && jobs.has(job)) a.job = job;
  if (typeof referrer === "string" && referrer) {
    try {
      const ref = new URL(referrer);
      if (/^https?:$/.test(ref.protocol) && ref.origin !== origin) a.referrer = ref.origin;
    } catch {
      // A malformed referrer should not discard valid attribution.
    }
  }
  return a;
}

function hasTags(a: Attribution) {
  return clicks.some(k => a[k]) || tags.some(k => a[k]);
}

const campaignTags = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

function completeDirectoryTouch(prior: Attribution, incoming: Attribution): Attribution {
  if (
    !directoryPath(prior.landing) ||
    !["/audit", "/audit/"].includes(incoming.landing) ||
    clicks.some(key => prior[key] || incoming[key]) ||
    campaignTags.some(key => prior[key] !== undefined) ||
    incoming.utm_source !== "windshieldrepairhq" ||
    incoming.utm_medium !== "referral" ||
    incoming.utm_campaign !== "rank-reveal"
  ) return prior;

  // Match the rank page's positive integer and 60-character city normalization.
  const rank = prior.rank;
  const city = prior.city?.slice(0, 60).trim();
  if ((!rank && !city) || incoming.rank !== rank || incoming.utm_term !== rank ||
    incoming.city !== city || incoming.utm_content !== city) return prior;

  const enriched = { ...prior };
  for (const key of campaignTags) {
    if (incoming[key]) enriched[key] = incoming[key];
  }
  return enriched;
}

export function firstTouch(url: URL, referrer: string, saved: string | null, intakeReady = LEAD_INTAKE_READY) {
  const incoming = fields(k => {
    // Next supplies duplicate values as an array. The rank page rejects them.
    if (k === "rank" && directoryPath(url.pathname) && url.searchParams.getAll(k).length !== 1) return undefined;
    return url.searchParams.get(k);
  }, url.pathname, url.origin, referrer);
  // Revalidate old sessions too. Never spread arbitrary storage into a POST.
  if (saved) {
    try {
      const a = JSON.parse(saved);
      if (typeof a?.landing === "string" && /^\/(?!\/)/.test(a.landing)) {
        const prior = fields(k => a[k], a.landing, url.origin, a.referrer);
        // Preserve the first tagged campaign, including directory referrals.
        // Only enabled intake can retain a click ID over a bare referrer.
        const replaceTouch = !hasTags(prior) && (
          (!prior.referrer && hasTags(incoming)) ||
          (intakeReady && clicks.some(k => incoming[k]))
        );
        const touch = replaceTouch ? incoming : intakeReady ? completeDirectoryTouch(prior, incoming) : prior;
        // Job preference is the latest explicit choice, independent of the
        // marketing touch. Keep it when the visitor returns without a query
        // or an initial untagged/referral touch yields to a paid arrival.
        // While intake is disabled, preserve the original legacy behavior.
        if (!intakeReady) return touch;
        const job = incoming.job ?? prior.job;
        return job ? { ...touch, job } : touch;
      }
    } catch {
      // Replace damaged session data.
    }
  }
  return incoming;
}

// While intake is disabled, keep the old webhook contract: only attributed
// sessions are stored, and no new click IDs, job choice or event fields leave
// the browser. Referrers remain reduced to an origin to avoid URL leakage.
export function legacyAttribution(first: Attribution) {
  const legacy: Partial<Attribution> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "rank", "city", "referrer"] as const) {
    const value = first[key];
    if (value) legacy[key] = value;
  }
  if (Object.keys(legacy).length) legacy.landing = first.landing;
  return legacy;
}

export function eventContext(first: Attribution, url: URL) {
  // Read the current choice on each conversion, even after client navigation.
  const job = url.searchParams.get("job");
  const context = { ...first, page: url.pathname.slice(0, 300) };
  if (job && jobs.has(job)) context.job = job;
  return context;
}

export function formFields(params: Record<string, string | string[] | undefined>) {
  const a = fields(k => Array.isArray(params[k]) ? params[k][0] : params[k], "/audit", "", "");
  return { ...a, page: "/audit", kind: "form" };
}

function newEventId() {
  try {
    const api = globalThis.crypto;
    if (typeof api?.randomUUID === "function") return api.randomUUID();
    if (typeof api?.getRandomValues === "function") {
      return Array.from(api.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join("");
    }
  } catch {
    // Restricted webviews may expose a crypto API that throws.
  }
  // A2 assigns an ID on receipt. Never drop a conversion over a missing ID.
  return undefined;
}

export function prepareForm(data: FormData, first: Attribution, url: URL) {
  // Back can restore the same form for another shop. Generate the ID on
  // serialization so a browser replay of the same POST still has the same ID.
  for (const k of Array.from(data.keys())) {
    if (!["kind", "company", "email"].includes(k)) data.delete(k);
  }
  const id = newEventId();
  if (id) data.set("eventId", id);
  for (const [k, v] of Object.entries(eventContext(first, url))) data.set(k, v);
}

// Count only links to the agency. Never send the link, phone or SMS body.
export function tapKind(href: string, phone: string) {
  const match = /^(tel|sms):([+0-9(). -]+)(?:[?#]|$)/i.exec(href.trim());
  const digits = (v: string) => v.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (!match || !digits(phone) || digits(match[2]) !== digits(phone)) return null;
  return match[1].toLowerCase() === "tel" ? "call_tap" : "text_tap";
}

export function makeEvent(kind: "audit" | "call_tap" | "text_tap", first: Attribution, url: URL, widgetKey: string | null) {
  const occurredAt = new Date().toISOString();
  const eventId = newEventId();
  const common = { ...eventContext(first, url), ...(eventId ? { eventId } : {}), kind, occurredAt, widgetKey };
  return kind === "audit" ? { ...common, event: "audit_submitted", submittedAt: occurredAt } : common;
}

export function auditGuard() {
  let last: { key: string; at: number } | undefined;
  return (key: string, at: number) => {
    // The widget may fire the same completion callback twice in a burst.
    if (last?.key === key && at - last.at < 2000) return false;
    last = { key, at };
    return true;
  };
}
