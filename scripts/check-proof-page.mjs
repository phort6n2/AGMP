import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(new URL("../src/app/reviews/page.tsx", import.meta.url), "utf8");

const evidence = [
  "Market and service",
  "Time window",
  "Starting point",
  "Work completed",
  "Measured change",
  "Limits and permission",
];

function validateProofPage(candidate) {
  for (const label of evidence) {
    assert.equal(
      candidate.split(JSON.stringify(label)).length,
      2,
      `expected exactly one ${label} evidence field`,
    );
  }
  assert.match(candidate, /href=\{caseStudy\}/);
  assert.match(candidate, /Windshield Repair HQ is AGMP&apos;s directory, not a client result/);
  assert.match(candidate, /Shop-recorded bookings stay separate from the marketing opportunities/);
}

test("the proof page labels its inspectable example accurately", () => {
  assert.match(source, /Case study \/ Our own directory/);
  assert.match(source, /Windshield Repair HQ is AGMP&apos;s directory, not a client result/);
  assert.match(source, /href=\{caseStudy\}/);
  assert.match(source, /without sending a quote request/);
});

test("the publication standard names every required evidence field", () => {
  validateProofPage(source);
  assert.match(source, /metric, its source and what it does and does not count/);
  assert.match(source, /shop's approval to publish/);
});

test("marketing opportunities and shop-recorded bookings stay separate", () => {
  assert.match(source, /Shop-recorded bookings stay separate from the marketing opportunities/);
  assert.match(source, /Opportunities and shop-recorded bookings shown separately/);
  assert.doesNotMatch(source, /Focused on booked jobs, not clicks/);
  assert.doesNotMatch(source, /reasons owners.*stick with us/is);
});

test("the page carries canonical structured context and an audit path", () => {
  assert.match(source, /breadcrumbs\(\[\{ name: "Results & proof", path: "\/reviews" \}\]\)/);
  assert.match(source, /"@type": "WebPage"/);
  assert.match(source, /isPartOf: websiteRef/);
  assert.match(source, /about: orgRef/);
  assert.match(source, /href="\/audit"/);
});

test("synthetic omissions are caught by the contract", () => {
  for (const label of evidence) {
    const changed = source.replace(JSON.stringify(label), JSON.stringify("Missing field"));
    assert.throws(() => validateProofPage(changed), { name: "AssertionError" }, label);
  }
  assert.throws(
    () => validateProofPage(source.replace(/href=\{caseStudy\}/, 'href="/reviews"')),
    { name: "AssertionError" },
  );
  assert.throws(
    () => validateProofPage(source.replace("Shop-recorded bookings stay separate", "Bookings are guaranteed")),
    { name: "AssertionError" },
  );
});
