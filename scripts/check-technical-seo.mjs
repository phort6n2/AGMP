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

function functionBody(statements, name) {
  const declaration = statements.find(
    (statement) => ts.isFunctionDeclaration(statement) && statement.name?.text === name,
  );
  assert.ok(declaration?.body, `Expected the ${name} function`);
  return declaration.body;
}

function returnedValue(body) {
  if (!ts.isBlock(body)) {
    return ts.isParenthesizedExpression(body) ? body.expression : body;
  }
  const returns = body.statements.filter(ts.isReturnStatement);
  assert.equal(returns.length, 1, "Expected one return value");
  return returns[0].expression;
}

function mappedObject(initializer, name) {
  assert.ok(initializer && ts.isCallExpression(initializer) &&
    ts.isPropertyAccessExpression(initializer.expression) &&
    initializer.expression.name.text === "map", `${name} must map to sitemap entries`);
  const callback = initializer.arguments[0];
  assert.ok(callback && ts.isArrowFunction(callback), `${name} must have a map callback`);
  return returnedValue(callback.body);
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

  const config = variableInitializer(parseSource("site.ts", site).statements, "site");
  const url = objectProperty(config, "url");
  const domain = objectProperty(config, "domain");
  assert.ok(url && ts.isStringLiteral(url), "site.url must be a string literal");
  assert.ok(domain && ts.isStringLiteral(domain), "site.domain must be a string literal");

  const canonical = new URL(url.text);
  assert.equal(canonical.protocol, "https:", "site.url must use HTTPS");
  assert.equal(canonical.hostname, domain.text, "site.url host must match site.domain");
  assert.equal(url.text, canonical.origin, "site.url must be a bare canonical origin");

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

  const schemaSource = parseSource("schema.ts", schema);
  for (const [id, fragment] of Object.entries({
    ORG_ID: "organization",
    WEBSITE_ID: "website",
    FOUNDER_ID: "founder",
  })) {
    assert.equal(variableInitializer(schemaSource.statements, id)?.getText(),
      '`${site.url}/#' + fragment + '`', `${id} must be derived from site.url`);
  }

  const robotsSource = parseSource("robots.ts", robots);
  const robotsOutput = returnedValue(functionBody(robotsSource.statements, "robots"));
  const rules = objectProperty(robotsOutput, "rules");
  assert.equal(objectProperty(rules, "userAgent")?.getText(), '"*"', "robots must cover all agents");
  assert.equal(objectProperty(rules, "allow")?.getText(), '"/"', "robots must allow crawling");
  assert.equal(objectProperty(rules, "disallow"), undefined, "public robots rules must not block crawling");
  assert.equal(objectProperty(robotsOutput, "sitemap")?.getText(),
    '`${site.url}/sitemap.xml`', "robots sitemap must be derived from site.url");

  const sitemapSource = parseSource("sitemap.ts", sitemap);
  const sitemapBody = functionBody(sitemapSource.statements, "sitemap");
  assert.ok(isSiteUrl(variableInitializer(sitemapBody.statements, "base")),
    "Sitemap base must be site.url");
  for (const [name, expected] of Object.entries({
    staticRoutes: '`${base}${path}`',
    serviceRoutes: '`${base}/services/${slug}`',
    postRoutes: '`${base}/blog/${post.slug}`',
  })) {
    const entries = mappedObject(variableInitializer(sitemapBody.statements, name), name);
    assert.equal(objectProperty(entries, "url")?.getText(), expected,
      `${name} sitemap entries must use the canonical base`);
  }

  return { canonical: canonical.origin, files: requiredFiles.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = checkTechnicalSeo();
  console.log(
    `Technical SEO checks passed for ${result.canonical} across ${result.files} source files.`,
  );
}
