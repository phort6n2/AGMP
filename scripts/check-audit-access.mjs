// Run after next build. Check the initial response without hydration or a vendor request.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { site } from "../src/lib/site.ts";

const html = (route) => readFileSync(
  new URL(`../.next/server/app/${route}.html`, import.meta.url), "utf8"
).split("<script>self.__next_f")[0];

test("an empty audit widget still offers direct contact and legal links", () => {
  const audit = html("audit");
  assert.match(audit, /id="mwa-key-925479"/);
  assert.match(audit, /class="audit-wait /);
  const hrefs = [...audit.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
    .map(([, href]) => href.replaceAll("&amp;", "&"));
  assert.ok(hrefs.includes(site.smsHref));
  assert.ok(hrefs.some(href => href.split("?")[0] === `mailto:${site.email}`));
  assert.ok(hrefs.includes("/privacy"));
  assert.ok(hrefs.includes("/terms"));
});

test("mobile shortcuts stay on the home page and out of the audit form", () => {
  assert.match(html("index"), /data-mobile-actions/);
  assert.doesNotMatch(html("audit"), /data-mobile-actions/);
});
