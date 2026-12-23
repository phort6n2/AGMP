import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const content = readFileSync(new URL("../src/lib/platform-content.ts", import.meta.url), "utf8");
const page = readFileSync(new URL("../src/app/platform/page.tsx", import.meta.url), "utf8");

const required = [
  "connected lead sources",
  "when tracking is enabled",
  "reviewed before any advertising action",
  "CRM forwarding when configured",
  "depend on the tracking and account connections",
];

for (const phrase of required) {
  assert.ok(content.includes(phrase), `missing platform qualification: ${phrase}`);
}

const overclaims = [
  "An alert for every new lead",
  "Every new client gets a tracking number",
  "each lead goes into your CRM",
  "The link works for 24 hours",
  "in the portal on the 1st",
  "stop your ads showing for that search",
];

for (const phrase of overclaims) {
  assert.ok(!content.includes(phrase), `unqualified platform promise remains: ${phrase}`);
}

assert.ok(page.includes('alternates: { canonical: "/platform" }'), "platform canonical missing");
assert.ok(page.includes('"@type": "FAQPage"'), "platform FAQ schema missing");
assert.ok(page.includes('"@type": "BreadcrumbList"'), "platform breadcrumb schema missing");
assert.ok(page.includes('caption="Illustrative: the Leads tab with demo leads."'), "portal mockup must remain labeled illustrative");

console.log("Platform page claims and search metadata checks passed.");
