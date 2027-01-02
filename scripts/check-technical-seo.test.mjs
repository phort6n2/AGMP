import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkTechnicalSeo } from "./check-technical-seo.mjs";

const paths = [
  "src/lib/site.ts",
  "src/lib/schema.ts",
  "src/lib/shop-paths.ts",
  "src/app/layout.tsx",
  "src/app/robots.ts",
  "src/app/sitemap.ts",
];
const real = Object.fromEntries(paths.map((path) => [path, readFileSync(path, "utf8").replaceAll("\r\n", "\n")]));

const run = (changes = {}) =>
  checkTechnicalSeo((path) => changes[path] ?? real[path]);

assert.deepEqual(run(), {
  canonical: "https://autoglassmarketingpros.com",
  files: 6,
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

const robotsHostPath = "src/app/robots.ts";
const withRobotsHost = (host) => {
  const anchor = '    sitemap: ';
  const changed = real[robotsHostPath].replace(anchor, `    host: ${host},\n${anchor}`);
  assert.notEqual(changed, real[robotsHostPath], "Test must insert the robots host");
  return changed;
};
assert.deepEqual(run({ [robotsHostPath]: withRobotsHost("site.url") }), run());
for (const host of ['"https://preview.example.invalid"', 'site.domain']) {
  assert.throws(() => run({ [robotsHostPath]: withRobotsHost(host) }), /robots host/);
}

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
const withLayoutMetadata = (field) => {
  const anchor = "  robots: { index: true, follow: true },";
  const changed = real[layoutPath].replace(anchor, `${anchor}\n  ${field},`);
  assert.notEqual(changed, real[layoutPath], "Test must change layout metadata");
  return { [layoutPath]: changed };
};
assert.throws(() => run(withLayoutMetadata(
  'alternates: { canonical: "https://preview.example.invalid/" }',
)), /metadata\.alternates must leave canonical/);
assert.deepEqual(run(withLayoutMetadata('alternates: { languages: { "en-US": "/" } }')), run());

for (const icons of [
  '{ other: [{ rel: "canonical", url: "https://preview.example.invalid/" }] }',
  '[{ rel: "alternate CANONICAL", url: "https://preview.example.invalid/" }]',
  '{ icon: { rel: "canonical", url: "https://preview.example.invalid/" } }',
  '{ rel: "canonical", url: "https://preview.example.invalid/" }',
]) {
  assert.throws(() => run(withLayoutMetadata(`icons: ${icons}`)), /metadata\.icons.*leave canonical/);
}
assert.throws(() => run(withLayoutMetadata(
  'icons: { other: [{ rel: site.domain, url: "/mask.svg" }] }',
)), /metadata\.icons.*rel must use a string literal/);
assert.deepEqual(run(withLayoutMetadata(
  'icons: { icon: "/icon.png", other: [{ rel: "mask-icon", url: "/mask.svg" }] }',
)), run());

function withLayoutSource(anchor, replacement) {
  const changed = real[layoutPath].replace(anchor, replacement);
  assert.notEqual(changed, real[layoutPath], "Test must change the layout source");
  return { [layoutPath]: changed };
}

for (const argument of [
  '{ ...jsonLd, "@graph": [{ "@type": "Organization", "@id": "https://preview.example.invalid/#organization" }] }',
  'jsonLd, () => ({})',
]) {
  assert.throws(() => run(withLayoutSource("JSON.stringify(jsonLd)", `JSON.stringify(${argument})`)),
    /layout JSON-LD script must serialize/);
}
assert.throws(() => run(withLayoutSource(
  "  return (\n    <html", "  const jsonLd = {};\n  return (\n    <html",
)), /layout JSON-LD script must use the checked jsonLd binding/);
assert.throws(() => run(withLayoutSource(
  "  return (\n    <html", "  const JSON = { stringify: () => '{}' };\n  return (\n    <html",
)), /layout JSON-LD script must use the global JSON/);
assert.throws(() => run(withLayoutSource(
  'type="application/ld+json"', 'type="application/json"',
)), /layout must render one JSON-LD script/);
assert.deepEqual(run(withLayoutSource("JSON.stringify(jsonLd)", "JSON.stringify((jsonLd))")), run());

for (const [anchor, replacement, context] of [
  ["const jsonLd = {", "const jsonLd = {\n  toJSON: () => ({}),", "jsonLd"],
  ['"@type": "Organization",', '"toJSON": () => ({}),\n      "@type": "Organization",', "jsonLd @graph node"],
  ['founder: { "@id":', 'founder: { __proto__: { toJSON: () => ({}) }, "@id":', "Organization.founder"],
]) {
  assert.throws(() => run(withLayoutSource(anchor, replacement)),
    (error) => error.message.startsWith(context + " must not override JSON serialization"));
}
for (const [name, id] of [["orgRef", "ORG_ID"], ["websiteRef", "WEBSITE_ID"]]) {
  const schemaPath = "src/lib/schema.ts";
  const anchor = 'export const ' + name + ' = { "@id": ' + id + ' };';
  const changed = real[schemaPath].replace(anchor,
    'export const ' + name + ' = { "@id": ' + id + ', toJSON: () => ({}) };');
  assert.notEqual(changed, real[schemaPath], "Test must change the exported JSON-LD reference");
  assert.throws(() => run({ [schemaPath]: changed }),
    (error) => error.message.startsWith(name + " must not override JSON serialization"));
}

assert.throws(() => run(withLayoutSource(
  "export const metadata", 'class URL extends globalThis.URL {\n' +
    '  constructor(_url: string) { super("https://preview.example.invalid"); }\n' +
    '}\nexport const metadata',
)), /metadataBase must use the global URL binding/);

const withLayoutLink = (attributes) => {
  const anchor = '      <body className="min-h-screen antialiased">';
  const changed = real[layoutPath].replace(anchor, `      <head><link ${attributes} /></head>\n${anchor}`);
  assert.notEqual(changed, real[layoutPath], "Test must insert the root link");
  return { [layoutPath]: changed };
};
for (const rel of [
  'rel="canonical"',
  'rel={"alternate CANONICAL"}',
  'REL="canonical"',
  'ReL={"alternate CANONICAL"}',
]) {
  assert.throws(
    () => run(withLayoutLink(`${rel} href="https://preview.example.invalid/"`)),
    /JSX link must leave canonical/,
  );
}
assert.throws(() => run(withLayoutLink('rel="alternate&#x20;canonical" href="/"')),
  /layout JSX link rel must use plain text/);
assert.deepEqual(run(withLayoutLink('rel={"alternate&#x20;canonical"} href="/"')), run());
assert.throws(() => run(withLayoutLink('rel={site.domain}')), /JSX link rel must use a string literal/);
assert.throws(() => run(withLayoutLink('{...site}')), /JSX link.*unsupported spread/);
assert.deepEqual(run(withLayoutLink('rel="preconnect" href="https://example.invalid/"')), run());
assert.deepEqual(run(withLayoutLink('ReL="preconnect" href="https://example.invalid/"')), run());

const localMetadata = real[layoutPath].replace("export const metadata", "const metadata");
assert.notEqual(localMetadata, real[layoutPath]);
assert.throws(() => run({ [layoutPath]: localMetadata }), /declaration of metadata/);
assert.throws(() => run({
  [layoutPath]: localMetadata + '\nexport function generateMetadata() { return { ...metadata, robots: { index: false, follow: false } }; }\n',
}), /generateMetadata is unsupported/);
assert.throws(() => run({
  [layoutPath]: real[layoutPath] + '\nfunction dynamicMetadata() { return {}; }\nexport { dynamicMetadata as generateMetadata };\n',
}), /generateMetadata is unsupported/);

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
for (const badPath of [
  '"audit",',
  '("audit"),',
  '("audit" as const),',
  '<string>"audit",',
  '("audit" satisfies string)!,',
]) {
  const relativeAuditPath = real[sitemapPath].replace('"/audit",', badPath);
  assert.notEqual(relativeAuditPath, real[sitemapPath]);
  assert.throws(() => run({ [sitemapPath]: relativeAuditPath }), /static sitemap paths must start with/);
}

const typedSitemap = real[sitemapPath].replace('"/audit",', '("/audit" as const),');
assert.notEqual(typedSitemap, real[sitemapPath]);
assert.deepEqual(run({ [sitemapPath]: typedSitemap }), run());

for (const badPath of ['"au" + "dit",', 'otherPath,', '...otherPaths,', ',']) {
  const unsupportedPath = real[sitemapPath].replace('"/audit",', badPath);
  assert.notEqual(unsupportedPath, real[sitemapPath]);
  assert.throws(() => run({ [sitemapPath]: unsupportedPath }), /literals or known shop-path imports/);
}

const shadowedShopPath = real[sitemapPath].replace(
  "  const base = site.url;",
  '  const engine = "wrong-host";\n  const base = site.url;',
);
assert.notEqual(shadowedShopPath, real[sitemapPath]);
assert.throws(() => run({ [sitemapPath]: shadowedShopPath }), /without shadowing/);

const sitePath = "src/lib/site.ts";
const localSite = real[sitePath].replace("export const site", "const site");
assert.notEqual(localSite, real[sitePath]);
assert.throws(() => run({
  [sitePath]: localSite + '\nconst deployedSite = { ...site, url: "https://preview.example.invalid" };\nexport { deployedSite as site };\n',
}), /site must be a directly exported const/);

const schemaPath = "src/lib/schema.ts";
for (const id of ["ORG_ID", "WEBSITE_ID", "FOUNDER_ID"]) {
  const localId = real[schemaPath].replace(`export const ${id}`, `const ${id}`);
  assert.notEqual(localId, real[schemaPath]);
  assert.throws(() => run({
    [schemaPath]: localId + `\nconst previewId = "https://preview.example.invalid/#preview";\nexport { previewId as ${id} };\n`,
  }), new RegExp(`${id} must be a directly exported const`));
}

const shopPathsPath = "src/lib/shop-paths.ts";
for (const name of ["engine", "checkup", "calculator", "caseStudy"]) {
  const relativeShopPath = real[shopPathsPath].replace(`export const ${name} = "/`, `export const ${name} = "`);
  assert.notEqual(relativeShopPath, real[shopPathsPath]);
  assert.throws(() => run({ [shopPathsPath]: relativeShopPath }),
    new RegExp(`Exported sitemap path ${name} must be a literal starting with /`));
}

const transformedSitemap = real[sitemapPath]
  .replace('].map((path) => ({', '].map((route) => {\n    const path = route.slice(1);\n    return {')
  .replace('  }));\n\n  const serviceRoutes', '    };\n  });\n\n  const serviceRoutes');
assert.notEqual(transformedSitemap, real[sitemapPath]);
assert.throws(() => run({ [sitemapPath]: transformedSitemap }), /first map parameter/);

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

const robotsPath = "src/app/robots.ts";
for (const [path, original, replacement, message] of [
  [
    layoutPath,
    "robots: { index: true, follow: true },",
    "robots: { index: true, follow: true, googleBot: { index: false, follow: false } },",
    /metadata robots must contain only index and follow/,
  ],
  [
    robotsPath,
    "export default function robots",
    'export default function wrappedRobots() {\n' +
      '  return { ...robots(), rules: { userAgent: "*", disallow: "/" } };\n' +
      '}\n\nfunction robots',
    /robots to be a directly default-exported function/,
  ],
  [
    sitemapPath,
    "export default async function sitemap",
    'export default async function wrappedSitemap() {\n' +
      '  return (await sitemap()).map((entry) => ({ ...entry, url: "http://preview.example.invalid" }));\n' +
      '}\n\nasync function sitemap',
    /sitemap to be a directly default-exported function/,
  ],
  [
    layoutPath,
    'import { site, socialProfiles } from "@/lib/site";',
    'import { socialProfiles } from "@/lib/site";\nconst site = { url: "http://preview.example.invalid" };',
    /site must be imported from @\/lib\/site/,
  ],
  [
    "src/lib/schema.ts",
    'import { site } from "./site";',
    'import { site } from "./preview-site";',
    /site must be imported from \.\/site/,
  ],
  [
    robotsPath,
    'import { site } from "@/lib/site";',
    'const site = { url: "http://preview.example.invalid" };',
    /site must be imported from @\/lib\/site/,
  ],
  [
    sitemapPath,
    'import { site } from "@/lib/site";',
    'import { site } from "@/lib/preview-site";',
    /site must be imported from @\/lib\/site/,
  ],
  [
    robotsPath,
    "  return {",
    '  const { site } = { site: { url: "http://preview.example.invalid" } };\n  return {',
    /site\.url must use the shared site import without shadowing/,
  ],
  [
    sitemapPath,
    "  const base = site.url;",
    '  const site = { url: "http://preview.example.invalid" };\n  const base = site.url;',
    /site\.url must use the shared site import without shadowing/,
  ],
  [
    sitemapPath,
    "articles.map((post) => {",
    'articles.map((post) => {\n    const base = "http://preview.example.invalid";',
    /postRoutes sitemap entries must use the canonical base without shadowing/,
  ],
  [
    robotsPath,
    "  return {",
    '  if (process.env.NODE_ENV === "production") return { rules: { userAgent: "*", disallow: "/" } };\n  return {',
    /robots must have one final return/,
  ],
  [
    layoutPath,
    "robots: { index: true, follow: true },",
    'robots: { index: true, follow: true },\n  ...(process.env.NODE_ENV === "production" && { robots: { index: false, follow: false } }),',
    /metadata has an unsupported spread property/,
  ],
  [
    layoutPath,
    "url: site.url,\n    title:",
    'url: "https://preview.example.invalid",\n    title:',
    /metadata\.openGraph\.url must be site\.url/,
  ],
  [
    layoutPath,
    '"@id": ORG_ID,',
    '"@id": "https://preview.example.invalid/#organization",',
    /Organization @id must reference ORG_ID/,
  ],
  [
    sitemapPath,
    "return [...staticRoutes, ...serviceRoutes, ...postRoutes];",
    'return [...staticRoutes, ...serviceRoutes, ...postRoutes].map((entry) => ({ ...entry, url: entry.url.replace("https://", "http://") }));',
    /sitemap must return the staticRoutes, serviceRoutes, and postRoutes arrays directly/,
  ],
  [
    sitemapPath,
    "  const base = site.url;",
    "  if (process.env.PREVIEW) return [];\n  const base = site.url;",
    /sitemap must have one final return/,
  ],
  [
    sitemapPath,
    "return [...staticRoutes, ...serviceRoutes, ...postRoutes];",
    "return [...staticRoutes, ...serviceRoutes];",
    /sitemap must return the staticRoutes, serviceRoutes, and postRoutes arrays directly/,
  ],
  [
    sitemapPath,
    "{ lastModified: d }",
    '{ lastModified: d, url: "http://preview.example.invalid" }',
    /postRoutes sitemap entry has an unsupported spread property/,
  ],
  [
    robotsPath,
    'allow: "/"',
    'allow: "/", ["dis" + "allow"]: "/"',
    /robots rules must use static property names/,
  ],
  [
    layoutPath,
    'import { ORG_ID, WEBSITE_ID, FOUNDER_ID } from "@/lib/schema";',
    'import { WEBSITE_ID as ORG_ID, FOUNDER_ID, ORG_ID as WEBSITE_ID } from "@/lib/schema";',
    /ORG_ID must be imported from @\/lib\/schema/,
  ],
]) {
  const changed = real[path].replace(original, replacement);
  assert.notEqual(changed, real[path], `Test must change ${original}`);
  assert.throws(() => run({ [path]: changed }), message);
}

const regularRobots = "robots: { index: true, follow: true },";
const regularVerification = "verification: {";
const withOtherMetadata = (properties, anchor = regularRobots) => {
  const changed = real[layoutPath].replace(anchor,
    anchor + "\n    other: { " + properties + " },");
  assert.notEqual(changed, real[layoutPath]);
  return changed;
};

for (const [anchor, message] of [
  [regularRobots, /metadata\.other must not declare a second crawler directive/],
  [regularVerification, /metadata\.verification\.other must not declare a second crawler directive/],
]) {
  assert.deepEqual(run({
    [layoutPath]: withOtherMetadata('"example-verification": "synthetic"', anchor),
  }), run());
  for (const name of ["robots", "googlebot", "GoogleBot-News", "BingBot"]) {
    assert.throws(() => run({
      [layoutPath]: withOtherMetadata(`"${name}": "noindex, nofollow"`, anchor),
    }), message);
  }
}

const withLayoutHeadElement = (jsx) => {
  const body = '      <body className="min-h-screen antialiased">';
  const changed = real[layoutPath].replace(body, `      ${jsx}\n${body}`);
  assert.notEqual(changed, real[layoutPath], "Test must insert JSX before the layout body");
  return changed;
};
const withLayoutHead = (jsx) => withLayoutHeadElement(`<head>${jsx}</head>`);

const rootChildrenMessage = /layout JSX html must contain an optional head followed by one body/;
assert.deepEqual(run({
  [layoutPath]: withLayoutHeadElement('{/* Before head */} <head /> {/* Before body */}'),
}), run());
for (const jsx of [
  '{createElement("meta", { name: "robots", content: "noindex" })}',
  '{createElement("head", null, createElement("meta", { name: "robots", content: "noindex" }))}',
  '<head /> <head />',
  '<body />',
  '<><meta charSet="utf-8" /></>',
  '<HeadMarkup />',
  '<meta charSet="utf-8" />',
  'unexpected text',
]) {
  const changed = `import { createElement } from "react";\n${withLayoutHeadElement(jsx)}`;
  assert.throws(() => run({ [layoutPath]: changed }), rootChildrenMessage);
}
assert.throws(() => run(withLayoutSource(
  '</body>', '</body>\n      {headChildren}',
)), rootChildrenMessage);

assert.deepEqual(run({ [layoutPath]: withLayoutHeadElement('<head />') }), run());
assert.deepEqual(run({
  [layoutPath]: withLayoutHead(`
    {/* Verification and a resource hint */}
    <meta name="google-site-verification" content="synthetic" />
    <link rel="dns-prefetch" href="//example.invalid" />
  `),
}), run());
for (const jsx of [
  `<head dangerouslySetInnerHTML={{ __html: '<meta name="robots" content="noindex" />' }} />`,
  `<head dangerouslySetInnerHTML={{ __html: '<link rel="canonical" href="/other" />' }}></head>`,
  '<head {...headProps} />',
  '<head children={headChildren} />',
  '<head><meta charSet="utf-8" children={headChildren} /></head>',
  '<head><link rel="dns-prefetch" dangerouslySetInnerHTML={rawMarkup} /></head>',
]) {
  assert.throws(() => run({ [layoutPath]: withLayoutHeadElement(jsx) }), /layout JSX head.*attributes/);
}
for (const jsx of [
  '{createElement("meta", { name: "robots", content: "noindex" })}',
  '{createElement("link", { rel: "canonical", href: "/other" })}',
  '{headChildren}',
  '{flag && <meta charSet="utf-8" />}',
  '<HeadMarkup />',
  '<><meta charSet="utf-8" /></>',
  '<meta charSet="utf-8">{headChildren}</meta>',
]) {
  const changed = `import { createElement } from "react";\n${withLayoutHead(jsx)}`;
  assert.throws(() => run({ [layoutPath]: changed }), /layout JSX head.*children/);
}

assert.deepEqual(run({
  [layoutPath]: withLayoutHead('<meta name="google-site-verification" content="synthetic" />'),
}), run());
assert.deepEqual(run({
  [layoutPath]: withLayoutHead('<meta NaMe="google-site-verification" content="synthetic" />'),
}), run());
assert.deepEqual(run({
  [layoutPath]: withLayoutHead('<meta charSet="utf-8" />'),
}), run());
for (const jsx of [
  '<meta name="robots" content="noindex, nofollow" />',
  '<meta NAME="robots" content="noindex" />',
  '<meta NaMe={"BingBot"} content="noindex" />',
  '<meta content="noindex" name={"GoogleBot"} />',
  '<meta name={`googlebot-news`} content="noindex"></meta>',
  '<meta name="bingbot" content="noindex" />',
]) {
  assert.throws(() => run({ [layoutPath]: withLayoutHead(jsx) }),
    /layout JSX must not declare a second crawler directive/);
}
assert.throws(() => run({
  [layoutPath]: withLayoutHead('<meta name="robo&#116;s" content="noindex" />'),
}), /layout JSX meta name must use plain text/);
assert.deepEqual(run({
  [layoutPath]: withLayoutHead('<meta name={"robo&#116;s"} content="synthetic" />'),
}), run());
for (const jsx of [
  '<meta {...{ name: "robots" }} content="noindex" />',
  '<meta name="example" {...extra} content="noindex" />',
  '<meta {...extra} name="example" content="noindex"></meta>',
]) {
  assert.throws(() => run({ [layoutPath]: withLayoutHead(jsx) }),
    /layout JSX meta must declare attributes explicitly/);
}
assert.throws(() => run({
  [layoutPath]: withLayoutHead('<meta name={directiveName} content="noindex" />'),
}), /layout JSX meta name must use a string literal/);

const reactFactoryImport = 'import { createElement } from "react";';
const withLayoutBodyCall = (expression, imports = reactFactoryImport) => {
  const body = withLayoutSource('</body>', `{${expression}}\n      </body>`);
  return { [layoutPath]: `${imports}\n${body[layoutPath]}` };
};
const reactCrawlerMessage = /React createElement meta must not declare a second crawler directive/;
const reactCanonicalMessage = /React createElement link must leave canonical/;
for (const [expression, imports, message] of [
  ['createElement("meta", { name: "robots", content: "noindex" })', reactFactoryImport, reactCrawlerMessage],
  ['createElement("link", { rel: "canonical", href: "https://example.invalid/" })', reactFactoryImport,
    reactCanonicalMessage],
  ['createElement("meta", { NAME: "robots", content: "noindex" })', reactFactoryImport, reactCrawlerMessage],
  ['createElement("meta", { ["NaMe"]: "BingBot", content: "noindex" })', reactFactoryImport, reactCrawlerMessage],
  ['createElement("link", { REL: "canonical", href: "/other" })', reactFactoryImport, reactCanonicalMessage],
  ['createElement("link", { "ReL": "alternate CANONICAL", href: "/other" })', reactFactoryImport,
    reactCanonicalMessage],
  ['(h)(("meta"), ({ ["name"]: "  GoOgLeBoT-News " } as const))',
    'import { createElement as h } from "react";', reactCrawlerMessage],
  ['React.createElement("link", { rel: "alternate\\tCANONICAL", href: "/other" })',
    'import React from "react";', reactCanonicalMessage],
  ['React["createElement"]("meta", { name: "BingBot" })',
    'import * as React from "react";', reactCrawlerMessage],
  ['React.createElement("meta", { name: "robots" })',
    'import { default as React } from "react";', reactCrawlerMessage],
  ['createElement("div", null, createElement("link", { rel: "canonical" }))',
    reactFactoryImport, reactCanonicalMessage],
  ['createElement("meta", { ...extra, name: "verification" })', reactFactoryImport, /unsupported spread/],
  ['createElement("link", { ...extra, rel: "preconnect" })', reactFactoryImport, /unsupported spread/],
  ['createElement("meta", { name })', reactFactoryImport, /meta name must use a string literal/],
  ['createElement("link", { rel: site.domain })', reactFactoryImport, /link rel must use a string literal/],
  ['createElement("meta", { [key]: "robots" })', reactFactoryImport, /must use static property names/],
  ['createElement("meta", { ["__proto__"]: { name: "robots" } })',
    reactFactoryImport, /must not override the props prototype/],
  ['createElement("link", props)', reactFactoryImport, /props must be an object literal/],
]) {
  assert.throws(() => run(withLayoutBodyCall(expression, imports)), message);
}

for (const [expression, imports] of [
  ['createElement("meta", { name: "google-site-verification", content })'],
  ['createElement("meta", { NaMe: "google-site-verification", content })'],
  ['createElement("meta", { charSet: "utf-8" })'],
  ['createElement("link", { rel: "dns-prefetch", href: site.url })'],
  ['createElement("link", { ReL: "preconnect", href: site.url })'],
  ['createElement("meta", null)'],
  ['createElement("link")'],
  ['createElement("div", { ...props })'],
  ['createElement("meta", { name: "robots" })', 'import { createElement } from "./other";'],
  ['createElement("meta", { name: "robots" })', 'import { type createElement } from "react";'],
  ['React.createElement("meta", { name: "robots" })', 'import type * as React from "react";'],
  ['((createElement) => createElement("meta", { name: "robots" }))(otherFactory)'],
  ['((React) => React.createElement("link", { rel: "canonical" }))(otherFactory)',
    'import * as React from "react";'],
]) {
  assert.deepEqual(run(withLayoutBodyCall(expression, imports)), run());
}

for (const [name, id, swappedId, fragment, message] of [
  ["orgRef", "ORG_ID", "WEBSITE_ID", "organization", /orgRef @id must reference ORG_ID/],
  ["websiteRef", "WEBSITE_ID", "ORG_ID", "website", /websiteRef @id must reference WEBSITE_ID/],
]) {
  for (const replacement of [`"https://preview.example.invalid/#${fragment}"`, swappedId]) {
    const original = `export const ${name} = { "@id": ${id} };`;
    const changed = real[schemaPath].replace(original, `export const ${name} = { "@id": ${replacement} };`);
    assert.notEqual(changed, real[schemaPath], `Test must change ${original}`);
    assert.throws(() => run({ [schemaPath]: changed }), message);
  }
}

for (const [original, replacement, message] of [
  ['founder: { "@id": FOUNDER_ID }',
    'founder: { "@id": "https://preview.example.invalid/#founder" }', /Organization\.founder @id/],
  ['publisher: { "@id": ORG_ID }',
    'publisher: { "@id": "https://preview.example.invalid/#organization" }', /WebSite\.publisher @id/],
  ['worksFor: { "@id": ORG_ID }', 'worksFor: { "@id": WEBSITE_ID }', /Person\.worksFor @id/],
  ['url: `${site.url}/about`',
    'url: "https://preview.example.invalid/about"', /Person url must be the \/about page/],
  ['url: `${site.url}/about`',
    'url: `${site.url}/contact`', /Person url must be the \/about page/],
]) {
  const changed = real[layoutPath].replace(original, replacement);
  assert.notEqual(changed, real[layoutPath], `Test must change ${original}`);
  assert.throws(() => run({ [layoutPath]: changed }), message);
}

console.log("Technical SEO guard passed all positive and negative cases.");
