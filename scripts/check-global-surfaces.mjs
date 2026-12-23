import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const notFound = readFileSync(new URL("../src/app/not-found.tsx", import.meta.url), "utf8");
const shareImage = readFileSync(
  new URL("../src/app/opengraph-image.tsx", import.meta.url),
  "utf8",
);

for (const destination of ["/audit", "/services", "/framework", "/platform", "/"]) {
  const objectLink = `href: \"${destination}\"`;
  const directLink = `href=\"${destination}\"`;
  assert.ok(
    notFound.includes(objectLink) || notFound.includes(directLink),
    `404 page is missing ${destination}`,
  );
}

assert.ok(
  notFound.includes('aria-label="Helpful pages"'),
  "404 recovery links need a navigation label",
);
assert.ok(
  notFound.includes("focus-visible:outline"),
  "404 recovery cards need a visible keyboard focus state",
);
assert.ok(!notFound.includes("your next batch"), "404 page must not promise future jobs");

assert.ok(shareImage.includes("width: 1200"), "social image must stay 1200px wide");
assert.ok(shareImage.includes("height: 630"), "social image must stay 630px tall");
assert.ok(
  shareImage.includes("Marketing measured in jobs."),
  "social image needs current positioning",
);
assert.ok(
  shareImage.includes("Built for independent auto glass shops"),
  "social image needs its audience",
);
assert.ok(
  shareImage.includes("local SEO, Google Ads and websites for auto glass shops"),
  "social image needs descriptive alt text",
);

console.log("Global 404 and social-sharing checks passed.");
