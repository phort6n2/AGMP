import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = readFileSync("src/app/about/page.tsx", "utf8");

test("about page keeps its owner paths and structured identity", () => {
  for (const expected of [
    '"@type": "AboutPage"',
    "breadcrumbs([{ name: \"About\", path: \"/about\" }])",
    '<Button href="/audit"',
    "href={site.smsHref}",
    'href: "/framework"',
    "FOUNDER_ID",
  ]) {
    assert.ok(source.includes(expected), `missing ${expected}`);
  }
});

test("about page avoids unsupported absolutes and contract promises", () => {
  for (const unsupported of [
    "100%",
    "Month-to-month",
    "No hostages",
    "No pitch",
    "no contract",
    "answer the insurance claim line",
    "steer your customer",
  ]) {
    assert.equal(source.includes(unsupported), false, `found ${unsupported}`);
  }
});

test("about page labels measurement limits", () => {
  assert.match(source, /shop-recorded bookings and revenue/i);
  assert.match(source, /what is working, what is unverified/i);
  assert.match(source, /source and time window/i);
  assert.match(source, /Calls and forms are tracked where the system supports it/i);
});
