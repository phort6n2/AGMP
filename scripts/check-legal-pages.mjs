import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const privacy = readFileSync("src/app/privacy/page.tsx", "utf8");
const terms = readFileSync("src/app/terms/page.tsx", "utf8");
const both = `${privacy}\n${terms}`;

for (const [name, source, canonical] of [
  ["privacy", privacy, "/privacy"],
  ["terms", terms, "/terms"],
]) {
  assert.match(
    source,
    new RegExp(`canonical: "${canonical}"`),
    `${name}: canonical`,
  );
  assert.match(source, /"@type": "WebPage"/, `${name}: WebPage schema`);
  assert.match(source, /breadcrumbs\(/, `${name}: breadcrumb schema`);
  assert.match(source, /application\/ld\+json/, `${name}: JSON-LD output`);
  assert.match(source, /2026-12-22/, `${name}: current schema date`);
  assert.match(source, /December 22, 2026/, `${name}: visible update date`);
}

for (const term of [
  "MyWebAudit",
  "Microsoft Clarity",
  "Vercel Web Analytics",
  "Speed Insights",
  "GlassLeads",
  "session storage",
  "utm_source",
  "gclid",
  "We do not sell personal information",
  "fallback form",
  "Call-tap",
  "text-tap",
]) {
  assert.ok(privacy.includes(term), `privacy: missing ${term}`);
}

assert.match(
  terms,
  /not promises of future performance/i,
  "terms: no results promise",
);
assert.match(terms, /signed agreement/i, "terms: paid services use agreement");
assert.match(terms, /href="\/privacy"/, "terms: links privacy policy");

for (const forbidden of [
  "starting template",
  "month-to-month basis",
  '"@type": "PrivacyPolicy"',
  '"@type": "TermsOfService"',
]) {
  assert.ok(!both.includes(forbidden), `legal pages: forbidden ${forbidden}`);
}

console.log("Legal page contract checks passed.");
