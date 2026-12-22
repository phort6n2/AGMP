import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/app/contact/page.tsx", import.meta.url), "utf8");

assert.match(source, /alternates:\s*\{ canonical: "\/contact" \}/);
assert.match(source, /"@type": "ContactPage"/);
assert.match(source, /breadcrumbs\(\[\{ name: "Contact", path: "\/contact" \}\]\)/);
assert.match(source, /href: site\.smsHref/);
assert.match(source, /href: `mailto:\$\{site\.email\}`/);
assert.match(source, /href: "\/audit"/);
assert.doesNotMatch(source, /tel:/, "the site promises text and email, not phone support");
assert.doesNotMatch(source, /within \d+|same day|24 hours/i, "do not invent a response-time promise");

console.log("Contact page source checks passed");
