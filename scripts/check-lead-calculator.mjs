import test from "node:test";
import assert from "node:assert/strict";
import { calculate, example, budgetExample } from "../src/lib/lead-calculator.ts";

test("the budget guide opens with its published inputs and costs", () => {
  assert.deepEqual(budgetExample, { spend: "360", leads: "20", booked: "8" });
  const result = calculate(budgetExample);
  assert.equal(result.perLead, 18);
  assert.equal(result.perJob, 45);
  assert.equal(result.rate, 0.4);
});

test("the worked example includes one more booking at the same spend", () => {
  assert.deepEqual(calculate(example), {
    perLead: 40,
    rate: 0.4,
    perJob: 100,
    next: 96,
    booked: 24,
  });
});

test("zero leads leave all undefined ratios blank", () => {
  assert.deepEqual(calculate({ spend: "45", leads: "0", booked: "0" }), {
    perLead: null,
    perJob: null,
    rate: null,
    next: null,
    booked: 0,
  });
});

test("first booking, full capacity and zero spend", () => {
  const first = calculate({ ...example, booked: "0" });
  assert.equal(first.perJob, null);
  assert.equal(first.next, 2400);
  assert.equal(first.rate, 0);
  assert.equal(calculate({ ...example, booked: "60" }).next, null);
  assert.equal(calculate({ ...example, spend: "0" }).perJob, 0);
});

test("well formatted USD and grouped leads work", () => {
  const r = calculate({ spend: "$1,200.50", leads: "1,000", booked: "2" });
  assert.equal(r.perJob, 600.25);
  assert.equal(r.rate, 0.002);
});

test("missing, negative, over-limit and malformed inputs fail closed", () => {
  for (const value of ["", "  ", "NaN", "1e5", "-1", "0x10", "1,5", "99.123", "10000000"]) {
    for (const key of Object.keys(example)) {
      assert.equal(calculate({ ...example, [key]: value }).field, key);
    }
  }
  assert.equal(calculate({ ...example, booked: "61" }).field, "booked");
  assert.equal(calculate({ ...example, leads: "60.1" }).field, "leads");
});

test("all valid small funnels preserve the number of leads and spend", () => {
  for (let l = 1; l <= 50; l++) {
    for (let b = 0; b <= l; b++) {
      const result = calculate({ spend: "73.13", leads: String(l), booked: String(b) });
      assert.equal(result.rate, b / l);
      assert.ok(Math.abs(result.perLead * l - 73.13) < 1e-8);
      if (b) assert.ok(Math.abs(result.perJob * b - 73.13) < 1e-8);
      if (b < l) assert.ok(Math.abs(result.next * (b + 1) - 73.13) < 1e-8);
      else assert.equal(result.next, null);
    }
  }
});
