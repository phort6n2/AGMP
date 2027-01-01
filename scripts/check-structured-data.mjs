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

function stringValue(node) {
  node = unwrap(node);
  return node && ts.isStringLiteralLike(node) ? node.text : undefined;
}

const ABSENT = Symbol("absent field");
const UNCERTAIN = Symbol("uncertain field");

function spreadField(expression, key) {
  expression = unwrap(expression);
  if (ts.isObjectLiteralExpression(expression)) return objectField(expression, key);
  if (ts.isConditionalExpression(expression)) {
    const whenTrue = spreadField(expression.whenTrue, key);
    const whenFalse = spreadField(expression.whenFalse, key);
    return whenTrue === ABSENT && whenFalse === ABSENT ? ABSENT : UNCERTAIN;
  }
  if (ts.isBinaryExpression(expression) &&
      expression.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) {
    // A falsy left operand contributes no named fields.
    return spreadField(expression.right, key) === ABSENT ? ABSENT : UNCERTAIN;
  }
  return UNCERTAIN;
}

function objectField(object, key) {
  for (let index = object.properties.length - 1; index >= 0; index--) {
    const property = object.properties[index];
    if (ts.isSpreadAssignment(property)) {
      const result = spreadField(property.expression, key);
      if (result !== ABSENT) return result;
      continue;
    }
    const name = property.name;
    if (!name) return UNCERTAIN;
    const propertyKey = ts.isComputedPropertyName(name)
      ? stringValue(name.expression)
      : name.text;
    if (propertyKey === undefined) return UNCERTAIN;
    if (propertyKey !== key) continue;
    if (ts.isPropertyAssignment(property)) return unwrap(property.initializer);
    if (ts.isShorthandPropertyAssignment(property) && !property.objectAssignmentInitializer) {
      return property.name;
    }
    return UNCERTAIN;
  }
  return ABSENT;
}

function field(object, key) {
  object = unwrap(object);
  if (!object || !ts.isObjectLiteralExpression(object)) return;
  const result = objectField(object, key);
  if (result !== ABSENT && result !== UNCERTAIN) return result;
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
      if (clause?.name?.text === name) bindings.push(clause);
      if (named && ts.isNamespaceImport(named) && named.name.text === name) {
        bindings.push(named);
      } else if (named && ts.isNamedImports(named)) {
        bindings.push(...named.elements.filter((element) => element.name.text === name));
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

function findExportedModuleConst(file, name) {
  const bindings = scopeBindings(file, name);
  const initializer = constInitializer(file, bindings);
  if (initializer && ts.getModifiers(bindings[0].parent.parent)?.some(
    (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword
  )) return initializer;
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

function usesNamedImport(node, expected, scope, module) {
  if (!expectsIdentifier(node, expected)) return false;
  const file = scope.getSourceFile();
  if (scope !== file && scopeBindings(scope, expected).length) return false;
  const bindings = scopeBindings(file, expected);
  const [binding] = bindings;
  if (bindings.length !== 1 || !ts.isImportSpecifier(binding)) return false;
  const clause = binding.parent.parent;
  return !binding.isTypeOnly &&
    !clause.isTypeOnly &&
    (binding.propertyName ?? binding.name).text === expected &&
    stringValue(clause.parent.moduleSpecifier) === module;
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

function expectsTemplate(node, path, scope, siteModule, slug = false) {
  node = unwrap(node);
  if (
    !node ||
    !ts.isTemplateExpression(node) ||
    node.head.text !== "" ||
    node.templateSpans.length !== (slug ? 2 : 1)
  ) return false;

  const [base, segment] = node.templateSpans;
  const url = unwrap(base.expression);
  return expectsProperty(url, "site", "url") &&
    usesNamedImport(url.expression, "site", scope, siteModule) &&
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
    ) return { root: schema, scope: local.length ? scope : file };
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
    if (!expectsTemplate(findExportedModuleConst(file, name), suffix, file, "./site")) {
      errors.push(`schema.ts: ${name} must use site.url${suffix}`);
    }
  }
  const refs = { orgRef: "ORG_ID", websiteRef: "WEBSITE_ID" };
  for (const [name, id] of Object.entries(refs)) {
    if (!expectsIdentifier(field(findExportedModuleConst(file, name), "@id"), id)) {
      errors.push(`schema.ts: ${name} must reference ${id}`);
    }
  }
}

function checkLayout(file, errors) {
  const rendered = renderedSchema(file, "jsonLd", "layout", errors);
  if (!rendered) return;
  const { root, scope } = rendered;
  const organization = graphNode(root, "Organization");
  const website = graphNode(root, "WebSite");
  const founder = graphNode(root, "Person");
  if (!organization) errors.push("layout: missing Organization node");
  if (!website) errors.push("layout: missing WebSite node");
  if (!founder) errors.push("layout: missing Person node");
  if (organization && !usesNamedImport(field(organization, "@id"), "ORG_ID", scope, "@/lib/schema")) {
    errors.push("layout: Organization must use ORG_ID");
  }
  if (organization && !usesNamedImport(field(field(organization, "founder"), "@id"), "FOUNDER_ID", scope, "@/lib/schema")) {
    errors.push("layout: Organization founder must reference FOUNDER_ID");
  }
  if (website && !usesNamedImport(field(website, "@id"), "WEBSITE_ID", scope, "@/lib/schema")) {
    errors.push("layout: WebSite must use WEBSITE_ID");
  }
  if (website && !usesNamedImport(field(field(website, "publisher"), "@id"), "ORG_ID", scope, "@/lib/schema")) {
    errors.push("layout: WebSite publisher must reference ORG_ID");
  }
  if (founder && !usesNamedImport(field(founder, "@id"), "FOUNDER_ID", scope, "@/lib/schema")) {
    errors.push("layout: Person must use FOUNDER_ID");
  }
  if (founder && !usesNamedImport(field(field(founder, "worksFor"), "@id"), "ORG_ID", scope, "@/lib/schema")) {
    errors.push("layout: Person worksFor must reference ORG_ID");
  }
}

function requireGraphTypes(root, path, types, errors) {
  for (const type of types) {
    if (!graphNode(root, type)) errors.push(`${path}: missing ${type} node`);
  }
}

function isPlainObjectBinding(binding, name) {
  if (!ts.isObjectBindingPattern(binding) || binding.elements.length !== 1) return false;
  const [element] = binding.elements;
  return !element.propertyName && !element.dotDotDotToken && !element.initializer &&
    ts.isIdentifier(element.name) && element.name.text === name;
}

function usesRouteSlug(scope, root) {
  if (!ts.isBlock(scope)) return false;
  const component = scope.parent;
  const [parameter] = component.parameters;
  if (
    !ts.getModifiers(component)?.some((modifier) => modifier.kind === ts.SyntaxKind.AsyncKeyword) ||
    component.parameters.length !== 1 ||
    parameter.dotDotDotToken || parameter.initializer ||
    !isPlainObjectBinding(parameter.name, "params")
  ) return false;

  const paramsBindings = scopeBindings(scope, "params");
  if (paramsBindings.length !== 1 || paramsBindings[0] !== parameter) return false;

  // Extract the route slug before any component statements can change params.
  const first = scope.statements.find((statement) => !ts.isEmptyStatement(statement));
  if (!first || !ts.isVariableStatement(first)) return false;
  const { declarations, flags } = first.declarationList;
  const [declaration] = declarations;
  if (declarations.length !== 1 || !(flags & ts.NodeFlags.Const)) return false;

  const slugBindings = scopeBindings(scope, "slug");
  if (
    slugBindings.length !== 1 || slugBindings[0] !== declaration ||
    !isPlainObjectBinding(declaration.name, "slug") ||
    declaration.end >= root.getStart()
  ) return false;
  const initializer = unwrap(declaration.initializer);
  return Boolean(initializer && ts.isAwaitExpression(initializer) &&
    expectsIdentifier(initializer.expression, "params"));
}

function checkService(file, errors) {
  const rendered = renderedSchema(file, "schema", "service page", errors);
  if (!rendered) return;
  const { root, scope } = rendered;
  requireGraphTypes(root, "service page", ["Service", "FAQPage", "BreadcrumbList"], errors);
  const service = graphNode(root, "Service");
  if (service && !usesNamedImport(field(service, "provider"), "orgRef", scope, "@/lib/schema")) {
    errors.push("service page: Service provider must use orgRef");
  }
  if (
    service &&
    (!usesRouteSlug(scope, root) ||
      !expectsTemplate(field(service, "url"), "/services/", scope, "@/lib/site", true))
  ) {
    errors.push("service page: Service URL must use the current slug");
  }
}

function checkArticle(file, errors) {
  const rendered = renderedSchema(file, "schema", "article page", errors);
  if (!rendered) return;
  const { root, scope } = rendered;
  requireGraphTypes(root, "article page", ["BlogPosting", "BreadcrumbList"], errors);
  const article = graphNode(root, "BlogPosting");
  const refs = {
    author: "orgRef",
    publisher: "orgRef",
    isPartOf: "websiteRef",
  };
  for (const [key, expected] of Object.entries(refs)) {
    if (article && !usesNamedImport(field(article, key), expected, scope, "@/lib/schema")) {
      errors.push(`article page: BlogPosting ${key} must use ${expected}`);
    }
  }
  const routeSlug = usesRouteSlug(scope, root);
  for (const key of ["mainEntityOfPage", "url"]) {
    if (
      article &&
      (!routeSlug || !expectsTemplate(field(article, key), "/blog/", scope, "@/lib/site", true))
    ) {
      errors.push(`article page: BlogPosting ${key} must use the current slug`);
    }
  }
}

function checkHome(file, errors) {
  const rendered = renderedSchema(file, "faqSchema", "home page", errors);
  if (!rendered) return;
  const { root: faq } = rendered;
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
