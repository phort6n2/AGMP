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
  const widget = audit.indexOf('id="mwa-key-925479"');
  const earlyEmail = audit.indexOf("Email Matt for a free audit");
  assert.ok(earlyEmail >= 0 && earlyEmail < widget, "the email fallback precedes the widget");
  assert.doesNotMatch(audit, /<form\b[^>]*\baction="\/api\/lead"/);
  assert.match(audit, /class="audit-stage [^"]*" style="min-height:552px"/);
  assert.match(audit, /class="audit-wait /);
  assert.match(audit, /If the form doesn’t appear,[^<]*send your name and website to Matt directly/);
  assert.match(audit, /Share your name, email and website/);
  assert.match(audit, /What happens after your audit/);
  const hrefs = [...audit.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
    .map(([, href]) => href.replaceAll("&amp;", "&"));
  const actions = [...audit.matchAll(/<a\b[^>]*\bclass="audit-contact"[^>]*\bhref="([^"]+)"/g)]
    .map(([, href]) => href.replaceAll("&amp;", "&"));
  assert.ok(actions.includes(site.smsHref));
  assert.ok(actions.some(href => href.split("?")[0] === `mailto:${site.email}`));
  assert.ok(hrefs.some(href => href.split("?")[0] === `mailto:${site.email}`));
  assert.ok(hrefs.includes("/privacy"));
  assert.ok(hrefs.includes("/terms"));
});

test("mobile shortcuts stay on the home page and out of the audit form", () => {
  assert.match(html("index"), /data-mobile-actions/);
  assert.doesNotMatch(html("audit"), /data-mobile-actions/);
});
