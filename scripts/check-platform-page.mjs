import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { platformContent } from "../src/lib/platform-content.ts";

const content = readFileSync(new URL("../src/lib/platform-content.ts", import.meta.url), "utf8");
const page = readFileSync(new URL("../src/app/platform/page.tsx", import.meta.url), "utf8");

const required = [
  "connected lead sources",
  "CRM forwarding when configured",
  "depend on the tracking and account connections",
];

for (const phrase of required) {
  assert.ok(content.includes(phrase), `missing platform qualification: ${phrase}`);
}

const overclaims = [
  "An alert for every new lead",
  "You get an alert",
  "Your configured alert channels notify the right people",
  "Every new client gets a tracking number",
  "each lead goes into your CRM",
  "The link works for 24 hours",
  "in the portal on the 1st",
  "stop your ads showing for that search",
];

for (const phrase of overclaims) {
  assert.ok(!content.includes(phrase), `unqualified platform promise remains: ${phrase}`);
}

const alertStep = platformContent.steps[1];
assert.match(alertStep.title, /eligible leads can trigger an alert/i, "alert step title must qualify alert eligibility");
assert.match(alertStep.body, /leads from connected sources can trigger alerts through the channels configured for your account/i, "alert step must qualify sources and configured channels");
assert.match(alertStep.body, /for answered tracking calls, email is the only alert channel and call email alerts must be enabled/i, "alert step must explain the email-only rule for answered calls and its setting");
assert.match(alertStep.body, /repeat calls on the same day may skip alerts/i, "alert step must explain the same-day repeat exception");

const outcomes = platformContent.topFeatures.find(({ title }) => title === "Record what happened");
const reportFaq = platformContent.faqs.find(({ q }) => q === "What if a lead isn't auto glass?");
assert.ok(outcomes, "lead outcome feature missing");
assert.ok(reportFaq, "lead reporting FAQ missing");

for (const [label, copy] of [["lead outcome feature", outcomes.why], ["lead reporting FAQ", reportFaq.a]]) {
  assert.match(copy, /some eligible reports pass automated checks, while others need further review/i, `${label} must explain both review paths`);
  assert.doesNotMatch(copy, /reviewed before any advertising action|kept separate from booked outcomes/i, `${label} overstates what happens to reported leads`);
}

assert.match(reportFaq.a, /out of area does not remove it from booking figures/i, "out-of-area reporting must explain the effect on booking figures");
assert.match(reportFaq.a, /reporting a sold lead does not remove the recorded sale/i, "reporting a sold lead must preserve the recorded sale");
assert.match(reportFaq.a, /a report does not guarantee a change to your ads/i, "a report must not promise ad changes");

const callFeature = platformContent.topFeatures.find(({ title }) => title === "Call recordings and optional coaching");
const callFaq = platformContent.faqs.find(({ q }) => q === "Do you listen to my calls?");
assert.ok(callFeature, "call recordings feature missing");
assert.ok(callFaq, "call recordings FAQ missing");

for (const [label, copy] of [["call recordings feature", callFeature.what], ["call recordings FAQ", callFaq.a]]) {
  assert.doesNotMatch(copy, /only eligible calls to an enabled tracking number|shops using an enabled tracking number/i, `${label} must not restrict recordings and analysis to tracked calls`);
  assert.match(copy, /recordings can come from connected tracking numbers or other connected call-recording sources/i, `${label} must include both connected source types`);
  assert.match(copy, /play a recording when it is available on the lead/i, `${label} must qualify playback by lead recording availability`);
  assert.match(copy, /if call coaching is enabled, eligible (?:sales )?calls (?:can|may) also/i, `${label} must qualify new analysis separately from playback`);
}

assert.match(callFaq.a, /previous analysis may still be available if coaching is turned off/i, "the call recordings FAQ must account for existing analysis");
assert.match(callFaq.a, /account setup and applicable recording and consent requirements/i, "the call recordings FAQ must qualify recording availability");
assert.match(callFaq.a, /calls on unconnected shop lines are outside the portal/i, "the call recordings FAQ must limit coverage to connected lines");

const weeklyReporting = platformContent.rhythm.weekly.find((item) => /rankings|traffic/i.test(item));
const reportsTab = platformContent.included.find(({ title }) => title === "Reports tab");
assert.ok(weeklyReporting, "weekly rankings and traffic description missing");
assert.ok(reportsTab, "Reports tab description missing");
assert.match(weeklyReporting, /traffic figures when data is available/i, "weekly traffic figures must depend on data availability");
assert.match(weeklyReporting, /rankings after the first scan/i, "weekly rankings must depend on the first scan");
assert.doesNotMatch(weeklyReporting, /rankings and traffic appear when/i, "weekly reporting must describe when shop results are available");
assert.match(reportsTab.body, /traffic may show setup instructions or sample data/i, "Traffic can show setup or sample data");
assert.match(reportsTab.body, /rankings view may be visible before your first scan/i, "Rankings can be visible before the first scan");
assert.match(reportsTab.body, /your shop’s results depend on the required tracking, connected Google profiles or properties, and available data/i, "Reports must qualify when shop results are available");
assert.doesNotMatch(reportsTab.body, /each view appears when/i, "Reports must distinguish when a view appears from when it has shop results");

assert.ok(page.includes('alternates: { canonical: "/platform" }'), "platform canonical missing");
assert.match(page, /import\s*\{\s*platformContent\s+as\s+p\s*\}\s*from\s*"@\/lib\/platform-content"/, "platform page must use the shared copy");
assert.match(page, /<FaqSection\b[^>]*\bfaqs=\{p\.faqs\}/, "visible platform FAQ must use the shared questions and answers");
assert.match(
  page,
  /"@type":\s*"FAQPage",\s*mainEntity:\s*p\.faqs\.map\(\(f\)\s*=>\s*\(\{\s*"@type":\s*"Question",\s*name:\s*f\.q,\s*acceptedAnswer:\s*\{\s*"@type":\s*"Answer",\s*text:\s*f\.a\s*\}/,
  "platform FAQ schema must use the same questions and answers as the visible FAQ",
);
assert.ok(page.includes('"@type": "BreadcrumbList"'), "platform breadcrumb schema missing");
assert.ok(page.includes('caption="Illustrative: the Leads tab with demo leads."'), "portal mockup must remain labeled illustrative");

console.log("Platform page claims and search metadata checks passed.");
