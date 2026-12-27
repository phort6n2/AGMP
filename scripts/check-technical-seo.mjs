import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const requiredFiles = [
  "src/lib/site.ts",
  "src/lib/schema.ts",
  "src/lib/shop-paths.ts",
  "src/app/layout.tsx",
  "src/app/robots.ts",
  "src/app/sitemap.ts",
];

const crawlerNames = new Set(["robots", "googlebot", "googlebot-news", "bingbot"]);

function parseSource(path, text) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  assert.equal(source.parseDiagnostics.length, 0, `${path} must parse`);
  return source;
}

function sourceProgram(files) {
  const sources = new Map(Object.entries(files).map(([path, text]) =>
    [path, parseSource(path, text)]));
  // Bind the supplied source text without resolving or loading dependencies.
  return ts.createProgram([...sources.keys()], { noResolve: true, noLib: true, types: [] }, {
    getSourceFile: (path) => sources.get(path),
    fileExists: (path) => sources.has(path),
    readFile: (path) => files[path],
    getDefaultLibFileName: () => "lib.d.ts",
    getCurrentDirectory: () => "",
    getCanonicalFileName: (path) => path,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    writeFile: () => { throw new Error("SEO source checks must not emit files"); },
  });
}

function variableInitializer(statements, name) {
  const declarations = statements
    .filter(ts.isVariableStatement)
    .flatMap((statement) => [...statement.declarationList.declarations])
    .filter((declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === name);
  assert.equal(declarations.length, 1, `Expected one declaration of ${name}`);
  return declarations[0].initializer;
}

function exportedConstInitializer(checker, source, name) {
  const module = checker.getSymbolAtLocation(source);
  const exported = module && checker.getExportsOfModule(module).find((symbol) => symbol.name === name);
  const declaration = exported?.valueDeclaration;
  const list = declaration?.parent;
  assert.ok(declaration && ts.isVariableDeclaration(declaration) &&
    list && ts.isVariableDeclarationList(list) && (list.flags & ts.NodeFlags.Const) !== 0 &&
    ts.isVariableStatement(list.parent) && list.parent.parent === source &&
    list.parent.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) &&
    isIdentifier(declaration.name, name) && declaration.initializer,
  `${name} must be a directly exported const with an initializer`);
  return declaration.initializer;
}

function unwrap(expression) {
  while (expression && (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isTypeAssertionExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  )) {
    expression = expression.expression;
  }
  return expression;
}

function isLiteralSpreadBranch(expression, allowedKey) {
  const object = unwrap(expression);
  return ts.isObjectLiteralExpression(object) && object.properties.every(
    (property) => ts.isPropertyAssignment(property) &&
      (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) &&
      property.name.text === allowedKey,
  );
}

function isAllowedSpread(spread, allowedKey) {
  const expression = unwrap(spread.expression);
  if (ts.isConditionalExpression(expression)) {
    return isLiteralSpreadBranch(expression.whenTrue, allowedKey) &&
      isLiteralSpreadBranch(expression.whenFalse, allowedKey);
  }
  return ts.isBinaryExpression(expression) &&
    expression.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken &&
    isLiteralSpreadBranch(expression.right, allowedKey);
}

// Protect the declared literal shape. This AST check does not execute application
// modules or follow mutations and side effects through arbitrary expressions.
function objectProperties(object, context, allowedSpreadKey) {
  assert.ok(object && ts.isObjectLiteralExpression(object), `${context} must be an object literal`);
  const properties = new Map();
  for (const property of object.properties) {
    if (ts.isSpreadAssignment(property)) {
      assert.ok(allowedSpreadKey && isAllowedSpread(property, allowedSpreadKey),
        `${context} has an unsupported spread property`);
      continue;
    }
    assert.ok(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name) ||
      ts.isNumericLiteral(property.name), `${context} must use static property names`);
    const name = property.name.text;
    assert.ok(!properties.has(name), `${context} has duplicate property ${name}`);
    assert.ok(ts.isPropertyAssignment(property), `${context}.${name} must have an explicit value`);
    properties.set(name, property.initializer);
  }
  return properties;
}

function jsonLdProperties(object, context, allowedSpreadKey) {
  const properties = objectProperties(object, context, allowedSpreadKey);
  // A literal prototype can supply an inherited toJSON method.
  assert.ok(!properties.has("toJSON") && !properties.has("__proto__"),
    context + " must not override JSON serialization");
  return properties;
}

function assertNoCrawlerMetadata(properties, context) {
  if (!properties.has("other")) return;
  const other = objectProperties(unwrap(properties.get("other")), context);
  for (const name of other.keys()) {
    assert.ok(!crawlerNames.has(name.trim().toLowerCase()),
      `${context} must not declare a second crawler directive (${name})`);
  }
}

function assertNonCanonicalRel(rel, context) {
  assert.ok(rel && ts.isStringLiteralLike(rel), `${context} rel must use a string literal`);
  assert.ok(!rel.text.toLowerCase().split(/[\t\n\f\r ]+/).includes("canonical"),
    `${context} must leave canonical URLs to individual pages`);
}

function assertNoCanonicalIcons(icons) {
  function checkDescriptors(value) {
    const expression = unwrap(value);
    const descriptors = ts.isArrayLiteralExpression(expression) ? expression.elements : [expression];
    for (const item of descriptors) {
      const descriptor = unwrap(item);
      if (ts.isStringLiteralLike(descriptor)) continue;
      const props = objectProperties(descriptor, "metadata.icons descriptor");
      if (props.has("rel")) assertNonCanonicalRel(unwrap(props.get("rel")), "metadata.icons descriptor");
    }
  }

  const expression = unwrap(icons);
  if (ts.isObjectLiteralExpression(expression)) {
    const props = objectProperties(expression, "metadata.icons");
    if (!props.has("url") && !props.has("rel")) {
      for (const [group, value] of props) {
        assert.ok(["icon", "shortcut", "apple", "other"].includes(group),
          `metadata.icons has an unsupported group (${group})`);
        checkDescriptors(value);
      }
      return;
    }
  }
  checkDescriptors(expression);
}

function isHtmlJsxAttribute(attribute, name) {
  return ts.isJsxAttribute(attribute) && ts.isIdentifier(attribute.name) &&
    attribute.name.text.toLowerCase() === name;
}

function jsxAttributeValue(attribute, context) {
  const initializer = attribute.initializer;
  // JSX quoted attributes decode character references. JS string expressions do not.
  if (initializer && ts.isStringLiteral(initializer)) {
    assert.ok(!/&(?:#(?:\d+|[xX][0-9a-fA-F]+)|\w+);/.test(initializer.text),
      context + " must use plain text without character references");
  }
  return initializer && ts.isJsxExpression(initializer)
    ? unwrap(initializer.expression)
    : initializer;
}

function assertNoCanonicalJsxLink(node) {
  if (!(ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) ||
    !isIdentifier(node.tagName, "link")) return;

  for (const attribute of node.attributes.properties) {
    assert.ok(!ts.isJsxSpreadAttribute(attribute),
      "layout JSX link must declare attributes explicitly (unsupported spread)");
    if (!isHtmlJsxAttribute(attribute, "rel")) continue;
    const rel = jsxAttributeValue(attribute, "layout JSX link rel");
    assertNonCanonicalRel(rel, "layout JSX link");
  }
}

function assertNoCrawlerOrCanonicalJsx(node) {
  assertNoCanonicalJsxLink(node);
  assertStaticHeadJsx(node);
  if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
    isIdentifier(node.tagName, "meta")) {
    for (const attribute of node.attributes.properties) {
      // A spread can supply or override the crawler name at runtime.
      assert.ok(!ts.isJsxSpreadAttribute(attribute),
        "layout JSX meta must declare attributes explicitly (unsupported spread)");
      if (!isHtmlJsxAttribute(attribute, "name")) continue;
      const name = jsxAttributeValue(attribute, "layout JSX meta name");
      assert.ok(name && ts.isStringLiteralLike(name),
        "layout JSX meta name must use a string literal");
      assert.ok(!crawlerNames.has(name.text.trim().toLowerCase()),
        `layout JSX must not declare a second crawler directive (${name.text})`);
    }
  }
  ts.forEachChild(node, assertNoCrawlerOrCanonicalJsx);
}

function assertReactMetadataProps(tag, props) {
  if (!props || props.kind === ts.SyntaxKind.NullKeyword) return;
  const context = `layout React createElement ${tag}`;
  const checkedName = tag === "meta" ? "name" : "rel";
  assert.ok(ts.isObjectLiteralExpression(props), `${context} props must be an object literal`);
  for (const property of props.properties) {
    assert.ok(!ts.isSpreadAssignment(property), `${context} has an unsupported spread property`);
    const name = property.name;
    const key = ts.isComputedPropertyName(name) ? unwrap(name.expression) : name;
    assert.ok(ts.isStringLiteralLike(key) || ts.isNumericLiteral(key) ||
      (!ts.isComputedPropertyName(name) && ts.isIdentifier(key)),
    `${context} must use static property names`);
    assert.notEqual(key.text, "__proto__", `${context} must not override the props prototype`);
    // HTML attribute names are case-insensitive even when React emits the original spelling.
    if (key.text.toLowerCase() !== checkedName) continue;

    const value = ts.isPropertyAssignment(property) && unwrap(property.initializer);
    if (tag === "link") {
      assertNonCanonicalRel(value, context);
    } else {
      assert.ok(value && ts.isStringLiteralLike(value), `${context} name must use a string literal`);
      assert.ok(!crawlerNames.has(value.text.trim().toLowerCase()),
        `${context} must not declare a second crawler directive (${value.text})`);
    }
  }
}

function assertNoCrawlerOrCanonicalReactCalls(checker, source) {
  const factories = new Set();
  const modules = new Set();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) ||
      statement.moduleSpecifier.text !== "react") continue;
    const clause = statement.importClause;
    if (!clause || clause.isTypeOnly) continue;
    if (clause.name) modules.add(clause);
    const bindings = clause.namedBindings;
    if (bindings && ts.isNamespaceImport(bindings)) modules.add(bindings);
    if (bindings && ts.isNamedImports(bindings)) {
      for (const specifier of bindings.elements) {
        if (specifier.isTypeOnly) continue;
        const imported = (specifier.propertyName ?? specifier.name).text;
        if (imported === "createElement") factories.add(specifier);
        if (imported === "default") modules.add(specifier);
      }
    }
  }
  if (!factories.size && !modules.size) return;

  // Match direct React imports without resolving React or following indirect aliases.
  function hasBinding(reference, bindings) {
    if (!ts.isIdentifier(reference)) return false;
    const declarations = checker.getSymbolAtLocation(reference)?.declarations;
    return declarations?.length === 1 && bindings.has(declarations[0]);
  }
  function isReactFactory(callee) {
    if (ts.isPropertyAccessExpression(callee)) {
      return callee.name.text === "createElement" && hasBinding(unwrap(callee.expression), modules);
    }
    if (ts.isElementAccessExpression(callee)) {
      const key = unwrap(callee.argumentExpression);
      return ts.isStringLiteralLike(key) && key.text === "createElement" &&
        hasBinding(unwrap(callee.expression), modules);
    }
    return hasBinding(callee, factories);
  }
  function visit(node) {
    if (ts.isCallExpression(node) && isReactFactory(unwrap(node.expression))) {
      const tag = unwrap(node.arguments[0]);
      if (tag && ts.isStringLiteralLike(tag) && (tag.text === "meta" || tag.text === "link")) {
        assertReactMetadataProps(tag.text, unwrap(node.arguments[1]));
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

function assertStaticHeadJsx(node) {
  if (!ts.isJsxElement(node) && !ts.isJsxSelfClosingElement(node)) return;
  const opening = ts.isJsxElement(node) ? node.openingElement : node;
  if (isIdentifier(opening.tagName, "head")) {
    assert.equal(opening.attributes.properties.length, 0,
      "layout JSX head must not set attributes");
    for (const child of ts.isJsxElement(node) ? node.children : []) {
      if ((ts.isJsxText(child) && !child.text.trim()) ||
        (ts.isJsxExpression(child) && !child.expression)) continue;
      const tag = ts.isJsxElement(child) ? child.openingElement : child;
      assert.ok((ts.isJsxOpeningElement(tag) || ts.isJsxSelfClosingElement(tag)) &&
        (isIdentifier(tag.tagName, "meta") || isIdentifier(tag.tagName, "link")) &&
        (!ts.isJsxElement(child) || child.children.every((part) => ts.isJsxText(part) && !part.text.trim())),
      "layout JSX head must use direct meta or link children with no nested content");
      for (const attribute of tag.attributes.properties) {
        if (!ts.isJsxAttribute(attribute)) continue; // The crawler and canonical checks reject spreads.
        assert.ok(!isIdentifier(attribute.name, "children") &&
          !isIdentifier(attribute.name, "dangerouslySetInnerHTML"),
        "layout JSX head meta and link must not use children or raw HTML attributes");
      }
    }
  }
}

function defaultRouteBody(source, name) {
  const declarations = source.statements.filter((statement) =>
    ts.isFunctionDeclaration(statement) && statement.body && statement.name?.text === name &&
    statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) &&
    statement.modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword));
  assert.equal(declarations.length, 1, `Expected ${name} to be a directly default-exported function`);
  return declarations[0].body;
}

function returnedValue(body, context) {
  if (!ts.isBlock(body)) return unwrap(body);
  const last = body.statements.at(-1);
  assert.ok(last && ts.isReturnStatement(last) &&
    body.statements.slice(0, -1).every((statement) =>
      ts.isVariableStatement(statement) && statement.declarationList.flags & ts.NodeFlags.Const),
  `${context} must have one final return preceded only by const declarations`);
  return unwrap(last.expression);
}

function mapCallback(initializer, name) {
  assert.ok(initializer && ts.isCallExpression(initializer) &&
    ts.isPropertyAccessExpression(initializer.expression) &&
    initializer.expression.name.text === "map", `${name} must map to sitemap entries`);
  const callback = initializer.arguments[0];
  assert.ok(callback && ts.isArrowFunction(callback), `${name} must have a map callback`);
  return callback;
}

function isIdentifier(node, name) {
  return node && ts.isIdentifier(node) && node.text === name;
}

function assertNamedImports(source, moduleName, names) {
  const declarations = source.statements.filter((statement) =>
    ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier) &&
    statement.moduleSpecifier.text === moduleName && statement.importClause &&
    !statement.importClause.isTypeOnly);
  const imports = declarations.flatMap(({ importClause: { namedBindings } }) =>
    namedBindings && ts.isNamedImports(namedBindings) ? [...namedBindings.elements] : []);
  return names.map((name) => {
    const matches = imports.filter((specifier) => !specifier.isTypeOnly &&
      specifier.name.text === name && (!specifier.propertyName || specifier.propertyName.text === name));
    assert.equal(matches.length, 1, `${name} must be imported from ${moduleName}`);
    return matches[0];
  });
}

function isSiteUrl(node) {
  return node && ts.isPropertyAccessExpression(node) &&
    isIdentifier(node.expression, "site") &&
    node.name.text === "url" && !node.questionDotToken;
}

function assertBinding(checker, reference, declaration, message) {
  const declarations = checker.getSymbolAtLocation(reference)?.declarations;
  assert.ok(declarations?.length === 1 && declarations[0] === declaration, message);
}

function assertSharedSiteUrl(checker, expression, siteImport) {
  assertBinding(checker, expression.expression, siteImport,
    "site.url must use the shared site import without shadowing");
}

function assertRenderedJsonLd(checker, source, declaration) {
  const tag = (node) => ts.isJsxElement(node) ? node.openingElement : node;
  const hasTag = (node, name) =>
    (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) && isIdentifier(tag(node).tagName, name);
  const attribute = (node, name) => tag(node).attributes.properties.find(
    (prop) => ts.isJsxAttribute(prop) && isIdentifier(prop.name, name));
  const type = (node) => {
    const initializer = attribute(node, "type")?.initializer;
    return initializer && ts.isJsxExpression(initializer) ? unwrap(initializer.expression) : initializer;
  };

  const root = returnedValue(defaultRouteBody(source, "RootLayout"), "RootLayout");
  assert.ok(root && ts.isJsxElement(root) && hasTag(root, "html"),
    "RootLayout must return an html element directly");
  const children = root.children.filter((node) =>
    !(ts.isJsxText(node) && !node.text.trim()) && !(ts.isJsxExpression(node) && !node.expression));
  const body = children.at(-1);
  // React can hoist metadata produced by expressions alongside the body.
  assert.ok(body && ts.isJsxElement(body) && hasTag(body, "body") &&
    (children.length === 1 || (children.length === 2 && hasTag(children[0], "head"))),
  "layout JSX html must contain an optional head followed by one body");
  const scripts = body.children.filter((node) => {
    if (!hasTag(node, "script")) return false;
    const value = type(node);
    return value && ts.isStringLiteralLike(value) && value.text === "application/ld+json";
  });
  assert.equal(scripts.length, 1, "layout must render one JSON-LD script in its returned body");
  const script = scripts[0];
  const names = new Set();
  for (const prop of tag(script).attributes.properties) {
    assert.ok(ts.isJsxAttribute(prop) && ts.isIdentifier(prop.name) &&
      prop.name.text !== "src" && !names.has(prop.name.text),
    "layout JSON-LD script must use unique inline attributes without spreads");
    names.add(prop.name.text);
  }
  assert.ok(ts.isJsxSelfClosingElement(script) || script.children.every(
    (child) => ts.isJsxText(child) && !child.text.trim()),
  "layout JSON-LD script must use dangerouslySetInnerHTML without children");
  const html = attribute(script, "dangerouslySetInnerHTML")?.initializer;
  const props = objectProperties(
    html && ts.isJsxExpression(html) && unwrap(html.expression), "layout JSON-LD script HTML");
  const call = unwrap(props.get("__html"));
  assert.ok(call && ts.isCallExpression(call) && !call.questionDotToken &&
    ts.isPropertyAccessExpression(call.expression) && !call.expression.questionDotToken &&
    isIdentifier(call.expression.expression, "JSON") && call.expression.name.text === "stringify" &&
    call.arguments.length === 1 && isIdentifier(unwrap(call.arguments[0]), "jsonLd"),
  "layout JSON-LD script must serialize jsonLd directly with JSON.stringify");
  assert.ok(!checker.getSymbolAtLocation(call.expression.expression)?.declarations?.length,
    "layout JSON-LD script must use the global JSON binding");
  assertBinding(checker, unwrap(call.arguments[0]), declaration,
    "layout JSON-LD script must use the checked jsonLd binding");
}

export function checkTechnicalSeo(read = (path) => readFileSync(path, "utf8")) {
  const files = Object.fromEntries(requiredFiles.map((path) => [path, read(path)]));
  const schema = files["src/lib/schema.ts"];
  const layout = files["src/app/layout.tsx"];
  const robots = files["src/app/robots.ts"];
  const sitemap = files["src/app/sitemap.ts"];
  const program = sourceProgram(files);
  const checker = program.getTypeChecker();

  const config = objectProperties(
    exportedConstInitializer(checker, program.getSourceFile("src/lib/site.ts"), "site"), "site",
  );
  const url = config.get("url");
  const domain = config.get("domain");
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

  const layoutSource = program.getSourceFile("src/app/layout.tsx");
  const [layoutSite] = assertNamedImports(layoutSource, "@/lib/site", ["site"]);
  const layoutExports = checker.getExportsOfModule(checker.getSymbolAtLocation(layoutSource));
  assert.ok(!layoutExports.some((symbol) => symbol.name === "generateMetadata"),
    "layout generateMetadata is unsupported by the static SEO guard");
  const metadata = objectProperties(variableInitializer(
    layoutSource.statements.filter((statement) => ts.isVariableStatement(statement) &&
      statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) &&
      (statement.declarationList.flags & ts.NodeFlags.Const) !== 0),
    "metadata",
  ), "exported layout metadata");
  const metadataBase = metadata.get("metadataBase");
  assert.ok(metadataBase && ts.isNewExpression(metadataBase) &&
    ts.isIdentifier(metadataBase.expression) && metadataBase.expression.text === "URL" &&
    metadataBase.arguments?.length === 1 && isSiteUrl(metadataBase.arguments[0]),
  "metadataBase must be new URL(site.url)");
  assert.ok(!checker.getSymbolAtLocation(metadataBase.expression)?.declarations?.length,
    "metadataBase must use the global URL binding");
  assertSharedSiteUrl(checker, metadataBase.arguments[0], layoutSite);

  const openGraph = objectProperties(metadata.get("openGraph"), "metadata.openGraph");
  assert.ok(isSiteUrl(openGraph.get("url")), "metadata.openGraph.url must be site.url");
  assertSharedSiteUrl(checker, openGraph.get("url"), layoutSite);

  const robotsMetadata = objectProperties(metadata.get("robots"), "metadata.robots");
  for (const directive of ["index", "follow"]) {
    assert.equal(robotsMetadata.get(directive)?.kind, ts.SyntaxKind.TrueKeyword,
      `metadata robots.${directive} must be true`);
  }
  assert.equal(robotsMetadata.size, 2, "metadata robots must contain only index and follow directives");

  assertNoCrawlerMetadata(metadata, "metadata.other");
  if (metadata.has("verification")) {
    const verification = objectProperties(unwrap(metadata.get("verification")), "metadata.verification");
    assertNoCrawlerMetadata(verification, "metadata.verification.other");
  }
  if (metadata.has("alternates")) {
    const alternates = objectProperties(unwrap(metadata.get("alternates")), "metadata.alternates");
    assert.ok(!alternates.has("canonical"),
      "metadata.alternates must leave canonical URLs to individual pages");
  }
  if (metadata.has("icons")) assertNoCanonicalIcons(metadata.get("icons"));
  assertNoCrawlerOrCanonicalJsx(layoutSource);

  const jsonLdInitializer = variableInitializer(layoutSource.statements, "jsonLd");
  const jsonLd = jsonLdProperties(jsonLdInitializer, "jsonLd");
  assert.ok(jsonLdInitializer.parent.parent.flags & ts.NodeFlags.Const, "jsonLd must be a const");
  assertRenderedJsonLd(checker, layoutSource, jsonLdInitializer.parent);
  assertNoCrawlerOrCanonicalReactCalls(checker, layoutSource);
  const graph = jsonLd.get("@graph");
  assert.ok(graph && ts.isArrayLiteralExpression(graph), "jsonLd must define an @graph array");
  const schemaIds = { Organization: "ORG_ID", WebSite: "WEBSITE_ID", Person: "FOUNDER_ID" };
  const imports = assertNamedImports(layoutSource, "@/lib/schema", Object.values(schemaIds));
  const schemaIdImports = new Map(imports.map((specifier) => [specifier.name.text, specifier]));
  const schemaLinks = {
    Organization: ["founder", "FOUNDER_ID"],
    WebSite: ["publisher", "ORG_ID"],
    Person: ["worksFor", "ORG_ID"],
  };
  const graphNodes = graph.elements.map((element) =>
    jsonLdProperties(element, "jsonLd @graph node", "sameAs"));
  for (const [kind, id] of Object.entries(schemaIds)) {
    const nodes = graphNodes.filter((node) => {
      const type = node.get("@type");
      return type && ts.isStringLiteral(type) && type.text === kind;
    });
    assert.equal(nodes.length, 1, `Expected one ${kind} schema node`);
    const node = nodes[0];
    const nodeId = node.get("@id");
    assert.ok(isIdentifier(nodeId, id), `${kind} @id must reference ${id}`);
    assertBinding(checker, nodeId, schemaIdImports.get(id), `${kind} @id must use the schema import`);

    const [property, targetId] = schemaLinks[kind];
    const link = jsonLdProperties(unwrap(node.get(property)), `${kind}.${property}`);
    const reference = unwrap(link.get("@id"));
    assert.ok(isIdentifier(reference, targetId), `${kind}.${property} @id must reference ${targetId}`);
    assertBinding(checker, reference, schemaIdImports.get(targetId),
      `${kind}.${property} @id must use the schema import`);

    const nodeUrl = unwrap(node.get("url"));
    if (kind === "Person") {
      assert.ok(nodeUrl && ts.isTemplateExpression(nodeUrl) &&
        nodeUrl.head.text === "" && nodeUrl.templateSpans.length === 1 &&
        nodeUrl.templateSpans[0].literal.text === "/about" &&
        isSiteUrl(nodeUrl.templateSpans[0].expression),
      "Person url must be the /about page derived from site.url");
      assertSharedSiteUrl(checker, nodeUrl.templateSpans[0].expression, layoutSite);
    } else {
      assert.ok(isSiteUrl(nodeUrl), `${kind} url must be site.url`);
      assertSharedSiteUrl(checker, nodeUrl, layoutSite);
    }
  }

  const schemaSource = program.getSourceFile("src/lib/schema.ts");
  const [schemaSite] = assertNamedImports(schemaSource, "./site", ["site"]);
  const schemaIdDeclarations = new Map();
  for (const [id, fragment] of Object.entries({
    ORG_ID: "organization",
    WEBSITE_ID: "website",
    FOUNDER_ID: "founder",
  })) {
    const initializer = exportedConstInitializer(checker, schemaSource, id);
    assert.equal(initializer?.getText(),
      '`${site.url}/#' + fragment + '`', `${id} must be derived from site.url`);
    assertSharedSiteUrl(checker, initializer.templateSpans[0].expression, schemaSite);
    schemaIdDeclarations.set(id, initializer.parent);
  }
  for (const [name, id] of Object.entries({ orgRef: "ORG_ID", websiteRef: "WEBSITE_ID" })) {
    const initializer = exportedConstInitializer(checker, schemaSource, name);
    const properties = jsonLdProperties(unwrap(initializer), name);
    const reference = unwrap(properties.get("@id"));
    assert.ok(isIdentifier(reference, id), `${name} @id must reference ${id}`);
    assertBinding(checker, reference, schemaIdDeclarations.get(id),
      `${name} @id must use the exported ${id} binding`);
  }

  const robotsSource = program.getSourceFile("src/app/robots.ts");
  const [robotsSite] = assertNamedImports(robotsSource, "@/lib/site", ["site"]);
  const robotsOutput = objectProperties(
    returnedValue(defaultRouteBody(robotsSource, "robots"), "robots"), "robots output",
  );
  const rules = objectProperties(robotsOutput.get("rules"), "robots rules");
  assert.equal(rules.get("userAgent")?.getText(), '"*"', "robots must cover all agents");
  assert.equal(rules.get("allow")?.getText(), '"/"', "robots must allow crawling");
  assert.ok(!rules.has("disallow"), "public robots rules must not block crawling");
  const sitemapLocation = robotsOutput.get("sitemap");
  assert.equal(sitemapLocation?.getText(),
    '`${site.url}/sitemap.xml`', "robots sitemap must be derived from site.url");
  assertSharedSiteUrl(checker, sitemapLocation.templateSpans[0].expression, robotsSite);
  if (robotsOutput.has("host")) {
    const host = unwrap(robotsOutput.get("host"));
    assert.ok(isSiteUrl(host), "robots host must be derived from site.url");
    assertSharedSiteUrl(checker, host, robotsSite);
  }

  const sitemapSource = program.getSourceFile("src/app/sitemap.ts");
  const [sitemapSite] = assertNamedImports(sitemapSource, "@/lib/site", ["site"]);
  const shopPathImports = assertNamedImports(sitemapSource, "@/lib/shop-paths", [
    "engine", "checkup", "calculator", "caseStudy",
  ]);
  const shopPathsByName = new Map(shopPathImports.map((specifier) => [specifier.name.text, specifier]));
  const shopPathsSource = program.getSourceFile("src/lib/shop-paths.ts");
  for (const name of shopPathsByName.keys()) {
    const path = unwrap(exportedConstInitializer(checker, shopPathsSource, name));
    assert.ok(ts.isStringLiteralLike(path) && path.text.startsWith("/"),
      `Exported sitemap path ${name} must be a literal starting with /`);
  }
  const sitemapBody = defaultRouteBody(sitemapSource, "sitemap");
  const base = variableInitializer(sitemapBody.statements, "base");
  assert.ok(isSiteUrl(base), "Sitemap base must be site.url");
  assertSharedSiteUrl(checker, base, sitemapSite);
  const routeUrls = {
    staticRoutes: '`${base}${path}`',
    serviceRoutes: '`${base}/services/${slug}`',
    postRoutes: '`${base}/blog/${post.slug}`',
  };
  for (const [name, expected] of Object.entries(routeUrls)) {
    const initializer = variableInitializer(sitemapBody.statements, name);
    const callback = mapCallback(initializer, name);
    const entry = returnedValue(callback.body, name);
    if (name === "staticRoutes") {
      const paths = unwrap(initializer.expression.expression);
      assert.ok(ts.isArrayLiteralExpression(paths), "staticRoutes must map a literal path array");
      for (const element of paths.elements) {
        const path = unwrap(element);
        if (ts.isStringLiteralLike(path)) {
          assert.ok(path.text === "" || path.text.startsWith("/"),
            "nonempty static sitemap paths must start with /");
          continue;
        }
        const importedPath = ts.isIdentifier(path) && shopPathsByName.get(path.text);
        assert.ok(importedPath, "static sitemap paths must be literals or known shop-path imports");
        assertBinding(checker, path, importedPath,
          "static sitemap shop paths must use their imports without shadowing");
      }
    }
    const properties = objectProperties(entry, `${name} sitemap entry`,
      name === "postRoutes" ? "lastModified" : undefined);
    const entryUrl = properties.get("url");
    assert.equal(entryUrl?.getText(), expected,
      `${name} sitemap entries must use the canonical base`);
    assertBinding(checker, entryUrl.templateSpans[0].expression, base.parent,
      `${name} sitemap entries must use the canonical base without shadowing`);
    if (name === "staticRoutes") {
      assertBinding(checker, entryUrl.templateSpans[1].expression, callback.parameters[0],
        "Static sitemap URLs must use the first map parameter as their path");
    }
  }
  const sitemapOutput = returnedValue(sitemapBody, "sitemap");
  const routeNames = Object.keys(routeUrls);
  assert.ok(sitemapOutput && ts.isArrayLiteralExpression(sitemapOutput) &&
    sitemapOutput.elements.length === routeNames.length &&
    sitemapOutput.elements.every((element, index) =>
      ts.isSpreadElement(element) && isIdentifier(element.expression, routeNames[index])),
  "sitemap must return the staticRoutes, serviceRoutes, and postRoutes arrays directly");

  return { canonical: canonical.origin, files: requiredFiles.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = checkTechnicalSeo();
  console.log(
    `Technical SEO checks passed for ${result.canonical} across ${result.files} source files.`,
  );
}
