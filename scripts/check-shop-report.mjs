import { test } from "node:test";
import assert from "node:assert/strict";
import { compare } from "./shop-report.mjs";

const month = { impressions: 100, clicks: 5, position: 18, visits: 4, leads: null };
test("missing lead counts and undefined rates stay missing", () => {
  const rows = compare([month, { ...month, impressions: 0, clicks: 0, leads: 0 }]);
  assert.deepEqual(rows.at(-1), { metric: "ctr", previous: 5, current: null, delta: null });
  assert.equal(rows.find(r => r.metric === "leads").delta, null);
});
test("raw deltas and percentage points stay separate", () => {
  const rows = compare([month, { ...month, position: 14.5, clicks: 8 }]);
  assert.equal(rows.find(r => r.metric === "position").delta, -3.5);
  assert.equal(rows.at(-1).delta, 3);
});
test("unexpected fields, missing keys and invalid totals are refused", () => {
  for (const row of [{}, { ...month, name: "example" }, { ...month, clicks: 101 },
    { ...month, leads: -1 }, { ...month, visits: 1.5 }, { ...month, position: 0 }]) {
    assert.throws(() => compare([month, row]));
  }
});
