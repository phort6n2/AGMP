import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const requiredFiles = [
  "src/lib/site.ts",
  "src/lib/schema.ts",
  "src/app/layout.tsx",
  "src/app/robots.ts",
  "src/app/sitemap.ts",
];

export function checkTechnicalSeo(read = (path) => readFileSync(path, "utf8")) {
  const files = Object.fromEntries(requiredFiles.map((path) => [path, read(path)]));
  const site = files["src/lib/site.ts"];
  const schema = files["src/lib/schema.ts"];
  const layout = files["src/app/layout.tsx"];
  const robots = files["src/app/robots.ts"];
  const sitemap = files["src/app/sitemap.ts"];

  const urlMatch = site.match(/\burl:\s*"([^"]+)"/);
  const domainMatch = site.match(/\bdomain:\s*"([^"]+)"/);
  assert.ok(urlMatch, "site.ts must define site.url");
  assert.ok(domainMatch, "site.ts must define site.domain");

  const canonical = new URL(urlMatch[1]);
  assert.equal(canonical.protocol, "https:", "site.url must use HTTPS");
  assert.equal(canonical.hostname, domainMatch[1], "site.url host must match site.domain");
  assert.equal(canonical.pathname, "/", "site.url must not include a path");
  assert.equal(canonical.search, "", "site.url must not include a query");
  assert.equal(canonical.hash, "", "site.url must not include a fragment");
  assert.ok(!urlMatch[1].endsWith("/"), "site.url must not end in a slash");

  for (const [path, source] of Object.entries({
    "src/lib/schema.ts": schema,
    "src/app/layout.tsx": layout,
    "src/app/robots.ts": robots,
    "src/app/sitemap.ts": sitemap,
  })) {
    const literalHosts = [...source.matchAll(/https:\/\/autoglassmarketingpros\.com/g)];
    assert.equal(
      literalHosts.length,
      0,
      `${path} must derive the canonical host from site.url`,
    );
  }

  assert.match(layout, /metadataBase:\s*new URL\(site\.url\)/);
  assert.match(layout, /robots:\s*{\s*index:\s*true,\s*follow:\s*true\s*}/);
  assert.match(layout, /"@type":\s*"Organization"[\s\S]*?url:\s*site\.url/);
  assert.match(layout, /"@type":\s*"WebSite"[\s\S]*?url:\s*site\.url/);

  for (const id of ["ORG_ID", "WEBSITE_ID", "FOUNDER_ID"]) {
    assert.match(
      schema,
      new RegExp(`export const ${id} = \\\`\\\${site\\.url}\\/#`),
      `${id} must be derived from site.url`,
    );
  }

  assert.match(robots, /rules:\s*{\s*userAgent:\s*"\*",\s*allow:\s*"\/"\s*}/);
  assert.ok(!/disallow\s*:/i.test(robots), "public robots rules must not block crawling");
  assert.ok(
    robots.includes("sitemap: `${site.url}/sitemap.xml`"),
    "robots sitemap must be derived from site.url",
  );

  assert.match(sitemap, /const base = site\.url/);
  assert.ok(
    sitemap.includes('url: `${base}${path}`'),
    "static sitemap entries must use the canonical base",
  );
  assert.ok(
    sitemap.includes('url: `${base}/services/${slug}`'),
    "service sitemap entries must use the canonical base",
  );
  assert.ok(
    sitemap.includes('url: `${base}/blog/${post.slug}`'),
    "article sitemap entries must use the canonical base",
  );

  return { canonical: canonical.origin, files: requiredFiles.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = checkTechnicalSeo();
  console.log(
    `Technical SEO checks passed for ${result.canonical} across ${result.files} source files.`,
  );
}
