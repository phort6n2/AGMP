import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkTechnicalSeo } from "./check-technical-seo.mjs";

const paths = [
  "src/lib/site.ts",
  "src/lib/schema.ts",
  "src/app/layout.tsx",
  "src/app/robots.ts",
  "src/app/sitemap.ts",
];
const real = Object.fromEntries(paths.map((path) => [path, readFileSync(path, "utf8")]));

const run = (changes = {}) =>
  checkTechnicalSeo((path) => changes[path] ?? real[path]);

assert.deepEqual(run(), {
  canonical: "https://autoglassmarketingpros.com",
  files: 5,
});

assert.throws(
  () =>
    run({
      "src/lib/site.ts": real["src/lib/site.ts"].replace(
        'domain: "autoglassmarketingpros.com"',
        'domain: "www.autoglassmarketingpros.com"',
      ),
    }),
  /site\.url host must match site\.domain/,
);

assert.throws(
  () =>
    run({
      "src/app/layout.tsx": real["src/app/layout.tsx"].replace(
        "metadataBase: new URL(site.url)",
        'metadataBase: new URL("https://example.com")',
      ),
    }),
  /metadataBase/,
);

assert.throws(
  () =>
    run({
      "src/app/layout.tsx": real["src/app/layout.tsx"].replace(
        "robots: { index: true, follow: true }",
        "robots: { index: false, follow: false }",
      ),
    }),
  /robots/,
);

assert.throws(
  () =>
    run({
      "src/app/robots.ts": real["src/app/robots.ts"].replace(
        'allow: "/"',
        'disallow: "/"',
      ),
    }),
  /allow|block crawling/,
);

assert.throws(
  () =>
    run({
      "src/app/robots.ts": real["src/app/robots.ts"].replace(
        "sitemap: `${site.url}/sitemap.xml`",
        'sitemap: "https://example.com/sitemap.xml"',
      ),
    }),
  /robots sitemap/,
);

assert.throws(
  () =>
    run({
      "src/lib/schema.ts": real["src/lib/schema.ts"].replace(
        "export const ORG_ID = `${site.url}/#organization`",
        'export const ORG_ID = "https://example.com/#organization"',
      ),
    }),
  /canonical host|ORG_ID/,
);

assert.throws(
  () =>
    run({
      "src/app/sitemap.ts": real["src/app/sitemap.ts"].replace(
        "const base = site.url",
        'const base = "https://example.com"',
      ),
    }),
  /Sitemap base/,
);

const layoutPath = "src/app/layout.tsx";
for (const type of ["Organization", "WebSite"]) {
  const original = real[layoutPath];
  const changed = original.replace(
    new RegExp(`("@type": "${type}",[^]*?\\burl: )site\\.url`),
    '$1"https://example.invalid"',
  );
  assert.notEqual(changed, original, `Test must change the ${type} URL`);
  assert.throws(() => run({ [layoutPath]: changed }), new RegExp(`${type} url`));
}

const commentedRobots = real[layoutPath].replace(
  "robots: { index: true, follow: true }",
  "// robots: { index: true, follow: true },\n  robots: { index: false, follow: false }",
);
assert.throws(() => run({ [layoutPath]: commentedRobots }), /robots/);

const sitemapPath = "src/app/sitemap.ts";
const httpSitemap = real[sitemapPath].replace(
  "const base = site.url;",
  'const base = site.url.replace("https://", "http://");',
);
assert.throws(() => run({ [sitemapPath]: httpSitemap }), /Sitemap base/);

const downgrade = '.replace("https://", "http://")';
for (const [path, original, message] of [
  ["src/lib/site.ts", 'url: "https://autoglassmarketingpros.com"', /site\.url must be a string literal/],
  ["src/app/robots.ts", 'sitemap: `${site.url}/sitemap.xml`', /robots sitemap/],
  ["src/lib/schema.ts", 'const ORG_ID = `${site.url}/#organization`', /ORG_ID/],
  [sitemapPath, 'url: `${base}${path}`', /staticRoutes sitemap entries/],
  [sitemapPath, 'url: `${base}/services/${slug}`', /serviceRoutes sitemap entries/],
  [sitemapPath, 'url: `${base}/blog/${post.slug}`', /postRoutes sitemap entries/],
]) {
  const changed = real[path].replace(original, original + downgrade);
  assert.notEqual(changed, real[path], `Test must change ${original}`);
  assert.throws(() => run({ [path]: changed }), message);
}

console.log("Technical SEO guard passed 18 positive and negative cases.");
