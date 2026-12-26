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

test("about page lets the root layout add the brand to its title", () => {
  assert.match(source, /export const metadata: Metadata = \{\s*title: "About",/);
});

test("about page renders both closing actions without the shared CTA", () => {
  assert.doesNotMatch(source, /\bCtaBand\b/);

  const closingSection = source.match(
    /<section aria-labelledby="about-audit-heading"[\s\S]*?<\/section>/,
  )?.[0];
  assert.ok(closingSection, "missing closing audit section");
  assert.match(closingSection, /<h2 id="about-audit-heading"/);
  assert.match(closingSection, /<Button href="\/audit"[^>]*>\s*Get Your Free Audit/);
  assert.match(closingSection, /<a\s+href=\{site\.smsHref\}[^>]*>[\s\S]*?Text \{site\.owner\.split/);
});

test("about page avoids unsupported absolutes and contract promises", () => {
  for (const unsupported of [
    /100%/,
    /\bmonth[\s\p{Pd}]+to[\s\p{Pd}]+month\b/iu,
    /\b(?:no|without)[\s\p{Pd}]+(?:long[\s\p{Pd}]+term[\s\p{Pd}]+)?contracts?\b/iu,
    /no hostages/i,
    /no pitch/i,
    /answer the insurance claim line/i,
    /steer your customer/i,
  ]) {
    assert.doesNotMatch(source, unsupported);
  }
});

test("about page labels measurement limits", () => {
  assert.match(source, /shop-recorded bookings and revenue/i);
  assert.match(source, /what is working, what is unverified/i);
  assert.match(source, /source and time window/i);
  assert.match(source, /Calls and forms are tracked where the system supports it/i);
});
