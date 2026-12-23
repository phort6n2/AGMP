import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/rank/page.tsx", "utf8");
const visual = readFileSync("src/components/RankVisual.tsx", "utf8");
const combined = `${page}\n${visual}`;

for (const required of [
  'robots: { index: false, follow: true }',
  'alternates: { canonical: "/rank" }',
  'utm_source: "windshieldrepairhq"',
  'utm_medium: "referral"',
  'utm_campaign: "rank-reveal"',
  'auditParams.set("utm_term", String(rank))',
  'auditParams.set("utm_content", city)',
  'auditParams.set("rank", String(rank))',
  'auditParams.set("city", city)',
  't.slice(0, 60)',
  'n > 0 && n < 1000',
  '"@type": "WebPage"',
  '"@type": "BreadcrumbList"',
  'type="application/ld+json"',
  'One listing and your wider',
  'Evidence sets priorities',
  'There is no obligation',
  'This is the listing position supplied by',
]) {
  assert.ok(combined.includes(required), `missing rank-page contract: ${required}`);
}

for (const unsupported of [
  "what that position actually costs in booked jobs",
  "most valuable spot in local search",
  "where most of the searching happens",
  "whoever shows up there gets the call",
  "The first shop that shows up and answers usually books the job",
  "The chains outspend you",
  "Ranking isn't luck",
  "Takes about a minute",
  "reads these personally",
  "Where the calls go",
  "In the money",
  "almost never scroll past the top three",
  "competing for the leftovers",
]) {
  assert.ok(!combined.includes(unsupported), `unsupported claim remains: ${unsupported}`);
}

console.log("rank page contract: pass");
