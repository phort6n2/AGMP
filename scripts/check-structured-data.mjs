import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
// The guard follows only the HTML containers used to render these scripts.
const SCRIPT_CONTAINERS = new Set(["html", "head", "body", "main", "div", "section", "article"]);
const REQUIRED_FILES = [
  "src/lib/schema.ts",
  "src/app/layout.tsx",
  "src/app/page.tsx",
  "src/app/services/[slug]/page.tsx",
  "src/app/blog/[slug]/page.tsx",
];

function parse(path, source) {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  if (file.parseDiagnostics.length) throw new Error("invalid TypeScript syntax");
  return file;
}

function unwrap(node) {
  while (
    node &&
    (ts.isParenthesizedExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node))
  ) {
    node = node.expression;
  }
  return node;
}

function field(object, key) {
  object = unwrap(object);
  if (!object || !ts.isObjectLiteralExpression(object)) return;
  const property = object.properties.find((candidate) => candidate.name?.text === key);
  if (property && ts.isPropertyAssignment(property)) return unwrap(property.initializer);
  if (property && ts.isShorthandPropertyAssignment(property)) return property.name;
}

function stringValue(node) {
  node = unwrap(node);
  return node && ts.isStringLiteralLike(node) ? node.text : undefined;
}

function bindsName(binding, name) {
  if (!binding) return false;
  if (ts.isIdentifier(binding)) return binding.text === name;
  return binding.elements.some((element) =>
    ts.isBindingElement(element) && bindsName(element.name, name)
  );
}

function scopeBindings(scope, name) {
  const bindings = [];
  if (ts.isBlock(scope)) {
    for (const parameter of scope.parent.parameters) {
      if (bindsName(parameter.name, name)) bindings.push(parameter);
    }
    if (scope.parent.name?.text === name) bindings.push(scope.parent);
  }

  for (const statement of scope.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (bindsName(declaration.name, name)) bindings.push(declaration);
      }
    } else if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause;
      const named = clause?.namedBindings;
      if (clause?.name?.text === name ||
          (named && (ts.isNamespaceImport(named)
            ? named.name.text === name
            : named.elements.some((element) => element.name.text === name)))) {
        bindings.push(statement);
      }
    } else if (statement.name?.text === name) {
      bindings.push(statement);
    }
  }

  function nestedVar(node) {
    if (ts.isFunctionLike(node) || ts.isClassLike(node) || ts.isModuleDeclaration(node)) return;
    if (ts.isVariableDeclarationList(node) && !(node.flags & ts.NodeFlags.BlockScoped)) {
      for (const declaration of node.declarations) {
        if (bindsName(declaration.name, name)) bindings.push(declaration);
      }
    }
    ts.forEachChild(node, nestedVar);
  }
  for (const statement of scope.statements) {
    if (!ts.isVariableStatement(statement)) nestedVar(statement);
  }
  return bindings;
}

function constInitializer(scope, bindings, before) {
  if (bindings.length !== 1) return;
  const [declaration] = bindings;
  if (
    ts.isVariableDeclaration(declaration) &&
    ts.isIdentifier(declaration.name) &&
    (declaration.parent.flags & ts.NodeFlags.Const) &&
    ts.isVariableStatement(declaration.parent.parent) &&
    declaration.parent.parent.parent === scope &&
    (!before || declaration.end < before.getStart())
  ) {
    return unwrap(declaration.initializer);
  }
}

function findModuleConst(file, name) {
  return constInitializer(file, scopeBindings(file, name));
}

function graphNode(root, type) {
  const graph = field(root, "@graph");
  if (!graph || !ts.isArrayLiteralExpression(graph)) return;
  return graph.elements
    .map(unwrap)
    .find((node) => stringValue(field(node, "@type")) === type);
}

function expectsIdentifier(node, expected) {
  node = unwrap(node);
  return Boolean(node && ts.isIdentifier(node) && node.text === expected);
}

function expectsIdReference(node, expected) {
  return expectsIdentifier(field(node, "@id"), expected);
}

function expectsProperty(node, object, property) {
  node = unwrap(node);
  return Boolean(
    node &&
    ts.isPropertyAccessExpression(node) &&
    !(node.flags & ts.NodeFlags.OptionalChain) &&
    expectsIdentifier(node.expression, object) &&
    node.name.text === property,
  );
}

function expectsTemplate(node, path, slug = false) {
  node = unwrap(node);
  if (
    !node ||
    !ts.isTemplateExpression(node) ||
    node.head.text !== "" ||
    node.templateSpans.length !== (slug ? 2 : 1)
  ) return false;

  const [base, segment] = node.templateSpans;
  return expectsProperty(base.expression, "site", "url") &&
    base.literal.text === path &&
    (!slug || (expectsIdentifier(segment.expression, "slug") && segment.literal.text === ""));
}

function defaultComponentReturn(file) {
  const defaults = file.statements.filter((statement) =>
    ts.canHaveModifiers(statement) &&
    ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword)
  );
  const [component] = defaults;
  if (
    defaults.length !== 1 ||
    !ts.isFunctionDeclaration(component) ||
    !component.body ||
    component.asteriskToken
  ) return;

  const final = component.body.statements.at(-1);
  if (!final || !ts.isReturnStatement(final)) return;

  function hasOtherReturn(node) {
    if (ts.isFunctionLike(node)) return false;
    if (ts.isReturnStatement(node)) return node !== final;
    return ts.forEachChild(node, hasOtherReturn);
  }

  if (!hasOtherReturn(component.body)) return final;
}

function matchesJsonLdScript(node, variable) {
  let type;
  let html;
  for (const attribute of node.attributes.properties) {
    if (!ts.isJsxAttribute(attribute)) return false;
    if (attribute.name.text === "type") {
      if (type) return false;
      type = attribute;
    }
    if (attribute.name.text === "dangerouslySetInnerHTML") {
      if (html) return false;
      html = attribute;
    }
    if (attribute.name.text === "children") return false;
  }
  if (
    !type?.initializer ||
    !ts.isStringLiteral(type.initializer) ||
    type.initializer.text !== "application/ld+json" ||
    !html?.initializer ||
    !ts.isJsxExpression(html.initializer)
  ) return false;

  const payload = unwrap(html.initializer.expression);
  if (!payload || !ts.isObjectLiteralExpression(payload) || payload.properties.length !== 1) {
    return false;
  }

  const [field] = payload.properties;
  if (
    !ts.isPropertyAssignment(field) ||
    !(ts.isIdentifier(field.name) || ts.isStringLiteral(field.name)) ||
    field.name.text !== "__html"
  ) return false;

  const call = unwrap(field.initializer);
  return Boolean(
    call &&
    ts.isCallExpression(call) &&
    !(call.flags & ts.NodeFlags.OptionalChain) &&
    expectsProperty(call.expression, "JSON", "stringify") &&
    call.arguments.length === 1 &&
    expectsIdentifier(call.arguments[0], variable),
  );
}

function hasJsonLdScript(node, variable) {
  node = unwrap(node);
  if (!node) return false;
  if (ts.isJsxSelfClosingElement(node)) {
    return expectsIdentifier(node.tagName, "script") && matchesJsonLdScript(node, variable);
  }
  if (ts.isJsxFragment(node)) {
    return node.children.some((child) => hasJsonLdScript(child, variable));
  }
  if (ts.isJsxElement(node)) {
    const tag = node.openingElement.tagName;
    if (
      ts.isIdentifier(tag) &&
      SCRIPT_CONTAINERS.has(tag.text) &&
      node.openingElement.attributes.properties.every((attribute) =>
        ts.isJsxAttribute(attribute) && attribute.name.text !== "dangerouslySetInnerHTML"
      )
    ) {
      return node.children.some((child) => hasJsonLdScript(child, variable));
    }
  }
  return false;
}

function renderedSchema(file, variable, label, errors) {
  const returned = defaultComponentReturn(file);
  if (returned) {
    const scope = returned.parent;
    const local = scopeBindings(scope, variable);
    const schema = local.length
      ? constInitializer(scope, local, returned)
      : findModuleConst(file, variable);
    if (
      schema &&
      !scopeBindings(scope, "JSON").length &&
      !scopeBindings(file, "JSON").length &&
      hasJsonLdScript(returned.expression, variable)
    ) return schema;
  }
  errors.push(`${label}: ${variable} must render in an application/ld+json script`);
}

function checkStableIds(file, errors) {
  const suffixes = {
    ORG_ID: "/#organization",
    WEBSITE_ID: "/#website",
    FOUNDER_ID: "/#founder",
  };
  for (const [name, suffix] of Object.entries(suffixes)) {
    if (!expectsTemplate(findModuleConst(file, name), suffix)) {
      errors.push(`schema.ts: ${name} must use site.url${suffix}`);
    }
  }
  const refs = { orgRef: "ORG_ID", websiteRef: "WEBSITE_ID" };
  for (const [name, id] of Object.entries(refs)) {
    if (!expectsIdReference(findModuleConst(file, name), id)) {
      errors.push(`schema.ts: ${name} must reference ${id}`);
    }
  }
}

function checkLayout(file, errors) {
  const root = renderedSchema(file, "jsonLd", "layout", errors);
  if (!root) return;
  const organization = graphNode(root, "Organization");
  const website = graphNode(root, "WebSite");
  const founder = graphNode(root, "Person");
  if (!organization) errors.push("layout: missing Organization node");
  if (!website) errors.push("layout: missing WebSite node");
  if (!founder) errors.push("layout: missing Person node");
  if (organization && !expectsIdentifier(field(organization, "@id"), "ORG_ID")) {
    errors.push("layout: Organization must use ORG_ID");
  }
  if (organization && !expectsIdReference(field(organization, "founder"), "FOUNDER_ID")) {
    errors.push("layout: Organization founder must reference FOUNDER_ID");
  }
  if (website && !expectsIdentifier(field(website, "@id"), "WEBSITE_ID")) {
    errors.push("layout: WebSite must use WEBSITE_ID");
  }
  if (website && !expectsIdReference(field(website, "publisher"), "ORG_ID")) {
    errors.push("layout: WebSite publisher must reference ORG_ID");
  }
  if (founder && !expectsIdentifier(field(founder, "@id"), "FOUNDER_ID")) {
    errors.push("layout: Person must use FOUNDER_ID");
  }
  if (founder && !expectsIdReference(field(founder, "worksFor"), "ORG_ID")) {
    errors.push("layout: Person worksFor must reference ORG_ID");
  }
}

function requireGraphTypes(root, path, types, errors) {
  for (const type of types) {
    if (!graphNode(root, type)) errors.push(`${path}: missing ${type} node`);
  }
}

function checkService(file, errors) {
  const root = renderedSchema(file, "schema", "service page", errors);
  if (!root) return;
  requireGraphTypes(root, "service page", ["Service", "FAQPage", "BreadcrumbList"], errors);
  const service = graphNode(root, "Service");
  if (service && !expectsIdentifier(field(service, "provider"), "orgRef")) {
    errors.push("service page: Service provider must use orgRef");
  }
  if (
    service &&
    !expectsTemplate(field(service, "url"), "/services/", true)
  ) {
    errors.push("service page: Service URL must use the current slug");
  }
}

function checkArticle(file, errors) {
  const root = renderedSchema(file, "schema", "article page", errors);
  if (!root) return;
  requireGraphTypes(root, "article page", ["BlogPosting", "BreadcrumbList"], errors);
  const article = graphNode(root, "BlogPosting");
  const refs = {
    author: "orgRef",
    publisher: "orgRef",
    isPartOf: "websiteRef",
  };
  for (const [key, expected] of Object.entries(refs)) {
    if (article && !expectsIdentifier(field(article, key), expected)) {
      errors.push(`article page: BlogPosting ${key} must use ${expected}`);
    }
  }
  for (const key of ["mainEntityOfPage", "url"]) {
    if (
      article &&
      !expectsTemplate(field(article, key), "/blog/", true)
    ) {
      errors.push(`article page: BlogPosting ${key} must use the current slug`);
    }
  }
}

function checkHome(file, errors) {
  const faq = renderedSchema(file, "faqSchema", "home page", errors);
  if (!faq) return;
  if (stringValue(field(faq, "@type")) !== "FAQPage") {
    errors.push("home page: faqSchema must be an FAQPage");
  }
  if (!field(faq, "mainEntity")) {
    errors.push("home page: FAQPage must include mainEntity");
  }
}

export function checkStructuredData(files) {
  const errors = [];
  const parsed = {};
  for (const path of REQUIRED_FILES) {
    if (!files[path]) {
      errors.push(`missing ${path}`);
      continue;
    }
    try {
      parsed[path] = parse(path, files[path]);
    } catch (error) {
      errors.push(`${path}: ${error.message}`);
    }
  }
  if (parsed["src/lib/schema.ts"]) checkStableIds(parsed["src/lib/schema.ts"], errors);
  if (parsed["src/app/layout.tsx"]) checkLayout(parsed["src/app/layout.tsx"], errors);
  if (parsed["src/app/page.tsx"]) checkHome(parsed["src/app/page.tsx"], errors);
  if (parsed["src/app/services/[slug]/page.tsx"]) {
    checkService(parsed["src/app/services/[slug]/page.tsx"], errors);
  }
  if (parsed["src/app/blog/[slug]/page.tsx"]) {
    checkArticle(parsed["src/app/blog/[slug]/page.tsx"], errors);
  }
  return errors;
}

function collectFiles(root) {
  return Object.fromEntries(
    REQUIRED_FILES.map((path) => [path, readFileSync(join(root, path), "utf8")]),
  );
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const input = Buffer.concat(chunks).toString("utf8");
  const json = process.argv.includes("--stdin-base64")
    ? Buffer.from(input.replace(/\s/g, ""), "base64").toString("utf8")
    : input;
  return JSON.parse(json);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files =
    process.argv.includes("--stdin") || process.argv.includes("--stdin-base64")
      ? await readStdin()
      : collectFiles(ROOT);
  const errors = checkStructuredData(files);
  if (errors.length) {
    console.error(errors.map((error) => `- ${error}`).join("\n"));
    process.exitCode = 1;
  } else {
    console.log("AGMP structured-data contracts passed");
  }
}
