import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const requiredFiles = [
  "src/lib/site.ts",
  "src/lib/schema.ts",
  "src/app/layout.tsx",
  "src/app/robots.ts",
  "src/app/sitemap.ts",
];

function parseSource(path, text) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  assert.equal(source.parseDiagnostics.length, 0, `${path} must parse`);
  return source;
}

function variableInitializer(statements, name) {
  const declarations = statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => [...statement.declarationList.declarations])
    .filter((declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === name);
  assert.equal(declarations.length, 1, `Expected one declaration of ${name}`);
  return declarations[0].initializer;
}

function objectProperty(object, name) {
  assert.ok(object && ts.isObjectLiteralExpression(object), `Expected an object containing ${name}`);
  const properties = object.properties.filter(
    (property) => property.name &&
      (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) &&
      property.name.text === name,
  );
  if (properties.length === 0) return undefined;
  assert.equal(properties.length, 1, `Expected one property named ${name}`);
  assert.ok(ts.isPropertyAssignment(properties[0]), `Expected a value for ${name}`);
  return properties[0].initializer;
}

function isSiteUrl(node) {
  return node && ts.isPropertyAccessExpression(node) &&
    ts.isIdentifier(node.expression) && node.expression.text === "site" &&
    node.name.text === "url" && !node.questionDotToken;
}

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

  const layoutSource = parseSource("layout.tsx", layout);
  const metadata = variableInitializer(layoutSource.statements, "metadata");
  const metadataBase = objectProperty(metadata, "metadataBase");
  assert.ok(metadataBase && ts.isNewExpression(metadataBase) &&
    ts.isIdentifier(metadataBase.expression) && metadataBase.expression.text === "URL" &&
    metadataBase.arguments?.length === 1 && isSiteUrl(metadataBase.arguments[0]),
  "metadataBase must be new URL(site.url)");

  const robotsMetadata = objectProperty(metadata, "robots");
  for (const directive of ["index", "follow"]) {
    assert.equal(objectProperty(robotsMetadata, directive)?.kind, ts.SyntaxKind.TrueKeyword,
      `metadata robots.${directive} must be true`);
  }

  const graph = objectProperty(variableInitializer(layoutSource.statements, "jsonLd"), "@graph");
  assert.ok(graph && ts.isArrayLiteralExpression(graph), "jsonLd must define an @graph array");
  for (const kind of ["Organization", "WebSite"]) {
    const nodes = graph.elements.filter((element) => {
      if (!ts.isObjectLiteralExpression(element)) return false;
      const type = objectProperty(element, "@type");
      return type && ts.isStringLiteral(type) && type.text === kind;
    });
    assert.equal(nodes.length, 1, `Expected one ${kind} schema node`);
    assert.ok(isSiteUrl(objectProperty(nodes[0], "url")), `${kind} url must be site.url`);
  }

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

  const sitemapSource = parseSource("sitemap.ts", sitemap);
  const sitemapFunction = sitemapSource.statements.find(
    (statement) => ts.isFunctionDeclaration(statement) && statement.name?.text === "sitemap",
  );
  assert.ok(sitemapFunction?.body, "Expected the sitemap function");
  assert.ok(isSiteUrl(variableInitializer(sitemapFunction.body.statements, "base")),
    "Sitemap base must be site.url");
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
