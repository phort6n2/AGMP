import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/app/contact-us/page.tsx", import.meta.url), "utf8");

assert.match(source, /alternates:\s*\{ canonical: "\/contact-us" \}/);
assert.match(source, /"@type": "ContactPage"/);
assert.match(source, /breadcrumbs\(\[\{ name: "Contact", path: "\/contact-us" \}\]\)/);
assert.match(source, /href: site\.smsHref/);
assert.match(source, /href: `mailto:\$\{site\.email\}`/);
assert.match(source, /href: "\/audit"/);
assert.match(source, /title: "Contact"/);
assert.match(source, /option\.href\.startsWith\("\/"\)/);
assert.match(source, /label: `Email \$\{site\.owner\.split\(" "\)\[0\]\}`/);
assert.match(source, /border-white\/10 pt-6 text-sm text-ink-300/);
assert.doesNotMatch(source, /tel:/, "the site promises text and email, not phone support");
assert.doesNotMatch(source, /within \d+|same day|24 hours/i, "do not invent a response-time promise");

console.log("Contact page source checks passed");
