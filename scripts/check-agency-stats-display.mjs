import test from "node:test";
import assert from "node:assert/strict";
import {
  AGENCY_STATS_READY, publicAgencySnapshot, readAgencyStats, snapshotMonth, snapshotDate,
} from "../src/lib/agency-stats-display.ts";

const now = new Date("2026-12-20T16:00:00.000Z");
const clock = () => now;
const asOf = "2026-12-20T15:00:00.000Z";
const fixture = () => ({
  asOf, minShops: 5,
  months: [
    { month: "2026-10", partial: false, leadsDelivered: { shops: 6, value: 666 }, callsTracked: { shops: 6, value: 555 } },
    { month: "2026-11", partial: false, leadsDelivered: { shops: 5, value: 123 }, callsTracked: { shops: 8, value: 456 }, extra: "PRIVATE_FIXTURE" },
    { month: "2026-12", partial: true, leadsDelivered: { shops: 6, value: 777 }, callsTracked: { shops: 6, value: 888 } },
  ],
  total: { leadsDelivered: { shops: 8, value: 9999 } },
  definitions: { leadsDelivered: "PRIVATE_FIXTURE" },
});
const expected = { month: "2026-11", asOf, leadsDelivered: 123, callsTracked: 456 };

test("snapshot returns only the most recent complete month's two allowed figures and date", () => {
  const dto = publicAgencySnapshot(fixture(), now);
  assert.deepEqual(dto, expected);
  assert.equal(snapshotMonth(dto.month), "November 2026");
  assert.equal(snapshotDate(dto.asOf), "December 20, 2026");
});

test("suppress below-threshold figures independently, regardless of reported value", () => {
  const f = fixture();
  f.months[1].leadsDelivered.shops = 4;
  assert.deepEqual(publicAgencySnapshot(f, now), { month: "2026-11", asOf, callsTracked: 456 });
  f.months[1].callsTracked.shops = 4;
  assert.equal(publicAgencySnapshot(f, now), null);
});

test("null or explicitly withheld figures never become a count", () => {
  const f = fixture();
  f.months[1].callsTracked.value = null;
  assert.deepEqual(publicAgencySnapshot(f, now), { month: "2026-11", asOf, leadsDelivered: 123 });
  f.months[1].leadsDelivered.withheld = "reason";
  assert.equal(publicAgencySnapshot(f, now), null);
});

test("require backend minimum of at least five, honor stricter minimum", () => {
  for (const minimum of [4, "5", null, 5.5, undefined]) {
    assert.equal(publicAgencySnapshot({ ...fixture(), minShops: minimum }, now), null);
  }
  assert.deepEqual(publicAgencySnapshot({ ...fixture(), minShops: 6 }, now), { month: "2026-11", asOf, callsTracked: 456 });
});

test("reject malformed counts, contributor counts and impossible values", () => {
  for (const value of [0, -1, 4, 4.5, Infinity, NaN, "123", Number.MAX_SAFE_INTEGER + 1, null]) {
    const f = fixture();
    f.months[1].leadsDelivered.value = value;
    assert.deepEqual(publicAgencySnapshot(f, now), { month: "2026-11", asOf, callsTracked: 456 });
  }
  for (const shops of ["8", Infinity, 4.9, null, undefined]) {
    const f = fixture();
    f.months[1].callsTracked.shops = shops;
    assert.deepEqual(publicAgencySnapshot(f, now), { month: "2026-11", asOf, leadsDelivered: 123 });
  }
});

test("no backfill from older totals, partial months or duplicate rows", () => {
  const f = fixture();
  f.months[1].partial = true;
  assert.equal(publicAgencySnapshot(f, now), null);
  f.months[1].partial = false;
  f.months.push({ ...f.months[1] });
  assert.equal(publicAgencySnapshot(f, now), null);
  f.months = f.months.filter(row => row.month !== "2026-11");
  assert.equal(publicAgencySnapshot(f, now), null);
});

test("reject stale or malformed snapshots and future clocks", () => {
  for (const asOf of ["2026-12-17T16:00:00.000Z", "2026-12-20T17:00:00.000Z", "2026-11-31T00:00:00.000Z", "not a date", undefined]) {
    assert.equal(publicAgencySnapshot({ ...fixture(), asOf }, now), null);
  }
  for (const raw of [undefined, null, [], {}, { ...fixture(), months: null }]) {
    assert.equal(publicAgencySnapshot(raw, now), null);
  }
});

test("Denver month boundary and all local timezones must have completed", () => {
  const f = fixture();
  f.asOf = "2026-12-01T10:00:00.000Z";
  assert.equal(publicAgencySnapshot(f, new Date("2026-12-01T11:00:00.000Z")), null);
  f.asOf = "2026-12-01T12:00:00.000Z";
  assert.equal(publicAgencySnapshot(f, new Date("2026-12-01T13:00:00.000Z")).month, "2026-11");
  f.asOf = "2027-01-02T00:00:00.000Z";
  f.months[2].partial = false;
  assert.equal(publicAgencySnapshot(f, new Date("2027-01-02T01:00:00.000Z")).month, "2026-12");
});

test("disabled gate never reads any credential or performs fetch", async () => {
  let reads = 0, calls = 0;
  assert.equal(AGENCY_STATS_READY, false);
  assert.equal(await readAgencyStats(AGENCY_STATS_READY, () => { reads++; return "synthetic"; }, async () => { calls++; return Response.json(fixture()); }, clock), null);
  assert.equal(reads, 0);
  assert.equal(calls, 0);
});

test("mocked fetch uses fixed destination, no redirects, bounded revalidation; returns sanitized subset", async () => {
  let calls = 0;
  const result = await readAgencyStats(true, () => "fixture-only", async (url, opts) => {
    calls++;
    assert.equal(url, "https://glassleads.app/api/agency/stats");
    assert.equal(opts.headers.Authorization, "Bearer fixture-only");
    assert.equal(opts.redirect, "error");
    assert.equal(opts.next.revalidate, 3600);
    assert.ok(opts.signal instanceof AbortSignal);
    return Response.json(fixture());
  }, clock);
  assert.deepEqual(result, expected);
  assert.equal(calls, 1);
  assert.equal(JSON.stringify(result).includes("fixture-only"), false);
});

test("missing config does not fetch; HTTP errors, malformed JSON and exceptions withhold every figure", async () => {
  let calls = 0;
  assert.equal(await readAgencyStats(true, () => " ", async () => { calls++; return Response.json(fixture()); }, clock), null);
  assert.equal(calls, 0);
  for (const status of [301, 401, 403, 429, 500, 503]) {
    assert.equal(await readAgencyStats(true, () => "fixture-only", async () => Response.json(fixture(), { status }), clock), null);
  }
  assert.equal(await readAgencyStats(true, () => "fixture-only", async () => new Response("{", { status: 200 }), clock), null);
  assert.equal(await readAgencyStats(true, () => "fixture-only", async () => { throw Error("fixture failure"); }, clock), null);
});
