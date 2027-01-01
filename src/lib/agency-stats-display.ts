/**
 * Public snapshot model. Never expose a raw API response, per-shop values,
 * contributor counts, historic series, or arbitrary API copy in the UI.
 */
export type PublicAgencySnapshot = {
  month: string;
  asOf: string;
  leadsDelivered?: number;
  callsTracked?: number;
};

export const STATS_MAX_AGE_MS = 48 * 60 * 60 * 1000;
const MIN_SHOPS = 5;

function object(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function monthParts(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Denver",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  return {
    year: Number(parts.find(p => p.type === "year")?.value),
    month: Number(parts.find(p => p.type === "month")?.value),
  };
}

function figure(raw: unknown, minimum: number): number | undefined {
  const f = object(raw);
  if (!f) return undefined;
  const { shops, value, withheld } = f;
  if (typeof shops !== "number" || !Number.isSafeInteger(shops) || shops < minimum ||
      typeof value !== "number" || !Number.isSafeInteger(value) || value < shops ||
      withheld !== undefined) return undefined;
  return value;
}

/**
 * Only the most recent complete month is eligible. Recheck each metric's
 * threshold independently, honor backend suppression and refuse stale or
 * ambiguous snapshots. Do not replace missing figures with zero or older totals.
 */
export function publicAgencySnapshot(raw: unknown, now: Date): PublicAgencySnapshot | null {
  const snapshot = object(raw);
  if (!snapshot || !Number.isFinite(now.getTime())) return null;
  const { asOf, minShops, months } = snapshot;
  if (typeof asOf !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(asOf) ||
      typeof minShops !== "number" || !Number.isSafeInteger(minShops) || minShops < MIN_SHOPS ||
      !Array.isArray(months)) return null;
  const captured = new Date(asOf);
  const age = now.getTime() - captured.getTime();
  if (!Number.isFinite(age) || captured.toISOString() !== asOf || age < 0 || age > STATS_MAX_AGE_MS) return null;

  const current = monthParts(now);
  const previous = new Date(Date.UTC(current.year, current.month - 2, 1));
  const month = previous.toISOString().slice(0, 7);
  // Shops use local months. UTC-12 is the last possible offset to finish the
  // previous month, so never publish a snapshot taken before that boundary.
  if (captured.getTime() < Date.UTC(current.year, current.month - 1, 1, 12)) return null;

  const matches = months.map(object).filter(m => m?.month === month);
  const row = matches[0];
  if (matches.length !== 1 || !row || row.partial !== false) return null;
  const leads = figure(row.leadsDelivered, minShops);
  const calls = figure(row.callsTracked, minShops);
  if (leads === undefined && calls === undefined) return null;
  return {
    month, asOf,
    ...(leads !== undefined ? { leadsDelivered: leads } : {}),
    ...(calls !== undefined ? { callsTracked: calls } : {}),
  };
}

export function snapshotMonth(month: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", month: "long", year: "numeric",
  }).format(new Date(month + "-01T00:00:00Z"));
}

export function snapshotDate(asOf: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Denver", month: "long", day: "numeric", year: "numeric",
  }).format(new Date(asOf));
}

// Await release/runtime verification and independent review before changing
// this source-level gate. Draft previews and builds make no snapshot requests.
export const AGENCY_STATS_READY: boolean = false;
const SNAPSHOT_URL = "https://glassleads.app/api/agency/stats";

type SnapshotFetch = (url: string, options: RequestInit & {
  next?: { revalidate: number };
}) => Promise<Response>;

/**
 * Called by a server component only. The caller supplies the server-side
 * credential lazily, after the gate. No custom destination, redirects, or
 * client-side fetch. Only the validated public subset leaves this reader.
 */
export async function readAgencyStats(
  enabled: boolean,
  getSecret: () => string | undefined,
  request: SnapshotFetch = fetch,
  clock: () => Date = () => new Date(),
): Promise<PublicAgencySnapshot | null> {
  if (!enabled) return null;
  try {
    const secret = getSecret()?.trim();
    if (!secret) return null;
    const response = await request(SNAPSHOT_URL, {
      headers: { Authorization: `Bearer ${secret}`, Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 3600 },
    });
    if (response.status !== 200) return null;
    return publicAgencySnapshot(await response.json(), clock());
  } catch {
    // Suppress all figures on request/validation failure. No payload or
    // authorization details in browser output or logs.
    return null;
  }
}
