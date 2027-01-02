import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const privacy = readFileSync("src/app/privacy/page.tsx", "utf8");
const terms = readFileSync("src/app/terms/page.tsx", "utf8");
const audit = readFileSync("src/app/audit/page.tsx", "utf8");
const shopSearch = readFileSync("src/components/ShopAuditWidget.tsx", "utf8");
const leadRoute = readFileSync("src/app/api/lead/route.ts", "utf8");
const both = `${privacy}\n${terms}`;
const privacyText = privacy.replace(/\s+/g, " ");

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
  assert.match(source, /import \{ brandImage \} from "@\/lib\/brand"/, `${name}: shared image import`);
  assert.match(source, /openGraph:\s*\{[\s\S]*?\bimages:\s*\[brandImage\][\s\S]*?\n\s*\},/, `${name}: branded Open Graph image`);
  assert.match(source, /const headingClass = "[^"]*\btext-shop\b/, `${name}: heading contrast`);
  assert.match(source, /className="mx-auto max-w-3xl space-y-6 text-copy"/, `${name}: body contrast`);
  assert.match(source, /<p className="text-sm text-copy">\s*Last updated:/, `${name}: date contrast`);
  const linkClass = source.match(/const linkClass\s*=\s*"([^"]+)"/)?.[1]?.split(" ");
  for (const token of [
    "text-rust",
    "underline",
    "focus-visible:outline-2",
    "focus-visible:outline-offset-2",
    "focus-visible:outline-rust",
  ]) {
    assert.ok(linkClass?.includes(token), `${name}: links need ${token}`);
  }
  for (const anchor of source.matchAll(/<a\s+[^>]+>/g)) {
    assert.match(anchor[0], /className=\{linkClass\}/, `${name}: use shared link styling`);
  }
  assert.doesNotMatch(source, /\btext-(?:white|ink-\d+|glass-\d+)\b/, `${name}: use light-surface tokens`);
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
  "Call-tap",
  "text-tap",
]) {
  assert.ok(privacy.includes(term), `privacy: missing ${term}`);
}

assert.match(audit, /href=\{site\.smsHref\}[^>]*>\s*Text Matt\s*<\/a>/, "audit: text link");
const priority = readFileSync("src/components/AuditPriority.tsx", "utf8");
assert.ok(audit.includes("<AuditPriority email />") && audit.includes("fallback={<AuditEmail />}"), "audit: priority and fallback email links");
assert.ok(priority.includes('href={"mailto:" + site.email + "?subject=" + encodeURIComponent(subject)}'), "audit: email uses the agency address and an encoded subject");
assert.match(priority, /Email Matt for a free audit\s*<\/a>/, "audit: email label");
assert.match(audit, /<ShopAuditWidget\s*\/>/, "audit: shop search mounted");
assert.match(shopSearch, /mwa-widget-container/, "audit: MyWebAudit widget host");
assert.doesNotMatch(`${audit}\n${shopSearch}`, /<form\b|audit-fallback/, "audit: no native fallback form");
assert.match(privacy, /href="\/audit"/, "privacy: links to audit page");
assert.match(privacyText, /Text Matt or Email Matt link to request a free audit/, "privacy: describes the visible contact options");
assert.doesNotMatch(privacy, /fallback[-\s]+form|form (?:inquiries|submissions) may enter/i, "privacy: no native form or form nurture claim");
for (const strong of privacy.matchAll(/<strong\b[^>]*>/g)) {
  assert.match(strong[0], /className="text-shop"/, "privacy: provider name contrast");
}

assert.match(leadRoute, /if \(!event \|\| event\.kind === "audit"\) \{\s*const forwarded = event && !event\.isTest && glass\?\.forwarded && glass\.duplicate === false\s*\? await forwardToWebhook\(data, event\)\s*: false;/, "only a fresh non-test audit receipt permits follow-up");
assert.equal(leadRoute.match(/await forwardToWebhook\(/g)?.length, 1, "one guarded follow-up call");
assert.match(leadRoute, /forwardToGlassLeads\(event\)/, "lead route: separate GlassLeads delivery");
assert.match(privacyText, /When automated email follow-up is configured, only non-test audit submissions may be sent to it/, "privacy: limited audit follow-up");
assert.match(privacyText, /Call-tap, text-tap, and form submission events can be used for measurement and routing as configured\. These events and test audits are excluded from that automated follow-up/, "privacy: distinguishes routing from nurture");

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
