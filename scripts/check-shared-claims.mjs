import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const normalize = (source) => source.replace(/\s+/g, " ");

const guarantee = normalize(readFileSync(
  new URL("../src/components/Guarantee.tsx", import.meta.url),
  "utf8",
));
const flow = normalize(readFileSync(
  new URL("../src/components/MarketingJobFlow.tsx", import.meta.url),
  "utf8",
));

for (const required of [
  "Your signed agreement controls",
  "The signed agreement controls the paid service",
  'href="/terms"',
  "No promise of a particular ranking, lead volume, revenue or return",
  "Calls and forms stay separate from shop-recorded bookings in reporting",
]) {
  assert.ok(guarantee.includes(required), `terms card is missing: ${required}`);
}

for (const unsupported of [
  "No-Hostages Terms",
  "If we&apos;re not driving jobs, you walk",
  "We earn your business every single month",
  "We report on booked jobs, not vanity metrics",
]) {
  assert.ok(
    !guarantee.includes(unsupported),
    `terms card still contains an unsupported claim: ${unsupported}`,
  );
}

for (const required of [
  "Qualified call or form",
  "Attributed to the marketing source that created the opportunity.",
  "Shop-recorded bookings and revenue are added only when the shop&apos;s records support them.",
]) {
  assert.ok(flow.includes(required), `tracking flow is missing: ${required}`);
}

for (const unsupported of [
  "Qualified call → booked job",
  "Calls, forms, and booked jobs tracked back to marketing.",
]) {
  assert.ok(
    !flow.includes(unsupported),
    `tracking flow still contains an unsupported claim: ${unsupported}`,
  );
}

console.log("Shared terms and tracking claims checks passed.");
