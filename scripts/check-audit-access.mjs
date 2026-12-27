// Run after next build with Node 24.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { site } from "../src/lib/site.ts";

function html(route) {
  return readFileSync(new URL(`../.next/server/app/${route}.html`, import.meta.url), "utf8")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}

function links(markup) {
  return [...markup.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
    .map(([, href]) => href.replaceAll("&amp;", "&"));
}

test("the initial audit page offers both contact links before the Google picker", () => {
  const audit = html("audit");
  const mounts = [...audit.matchAll(/\bid="mwa-key-925479"/g)];
  assert.equal(mounts.length, 1);
  const earlyLinks = links(audit.slice(0, mounts[0].index));
  assert.ok(earlyLinks.includes(site.smsHref), "Text Matt precedes the picker");
  assert.ok(earlyLinks.includes(`mailto:${site.email}?subject=Free%20shop%20audit%20request`), "Email Matt precedes the picker");
  assert.doesNotMatch(audit, /<form\b[^>]*\baction="\/api\/lead"/);
  assert.doesNotMatch(audit, /\bid="mwa-key-f20501"/);
  assert.ok(links(audit).includes("/privacy"));
  assert.ok(links(audit).includes("/terms"));
});

test("mobile shortcuts remain on the home page and stay off the audit page", () => {
  assert.match(html("index"), /\bdata-mobile-actions\b/);
  assert.doesNotMatch(html("audit"), /\bdata-mobile-actions\b/);
});
