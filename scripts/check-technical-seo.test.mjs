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
  (error) => error.message.includes("const base = site\\.url"),
);

console.log("Technical SEO guard passed 8 positive and negative cases.");
