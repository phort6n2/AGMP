import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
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

function findVariable(file, name) {
  let result;
  function visit(node) {
    if (result) return;
    if (ts.isVariableDeclaration(node) && node.name.text === name) {
      result = unwrap(node.initializer);
      return;
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return result;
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

function expectsTemplate(node, expected) {
  node = unwrap(node);
  return Boolean(
    node &&
      ts.isTemplateExpression(node) &&
      node.getText().replace(/\s/g, "") === expected,
  );
}

function hasJsonLdScript(file, variable) {
  let found = false;
  function visit(node) {
    if (found) return;
    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText() === "script") {
      const type = node.attributes.properties.find(
        (property) => ts.isJsxAttribute(property) && property.name.text === "type",
      );
      const jsonLd =
        type &&
        ts.isStringLiteral(type.initializer) &&
        type.initializer.text === "application/ld+json";
      let rendersVariable = false;
      function inspect(candidate) {
        if (
          ts.isCallExpression(candidate) &&
          ts.isPropertyAccessExpression(candidate.expression) &&
          candidate.expression.expression.getText() === "JSON" &&
          candidate.expression.name.text === "stringify" &&
          expectsIdentifier(candidate.arguments[0], variable)
        ) {
          rendersVariable = true;
        }
        ts.forEachChild(candidate, inspect);
      }
      if (jsonLd) inspect(node);
      if (jsonLd && rendersVariable) found = true;
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return found;
}

function checkStableIds(file, errors) {
  const suffixes = {
    ORG_ID: "/#organization",
    WEBSITE_ID: "/#website",
    FOUNDER_ID: "/#founder",
  };
  for (const [name, suffix] of Object.entries(suffixes)) {
    const value = findVariable(file, name);
    const text = value?.getText().replace(/\s/g, "");
    const expected = "`" + "${site.url}" + suffix + "`";
    if (!value || !ts.isTemplateExpression(value) || text !== expected) {
      errors.push(`schema.ts: ${name} must use site.url${suffix}`);
    }
  }
  const refs = { orgRef: "ORG_ID", websiteRef: "WEBSITE_ID" };
  for (const [name, id] of Object.entries(refs)) {
    if (!expectsIdReference(findVariable(file, name), id)) {
      errors.push(`schema.ts: ${name} must reference ${id}`);
    }
  }
}

function checkLayout(file, errors) {
  const root = findVariable(file, "jsonLd");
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
  if (!hasJsonLdScript(file, "jsonLd")) {
    errors.push("layout: jsonLd must render in an application/ld+json script");
  }
}

function requireGraphTypes(root, path, types, errors) {
  for (const type of types) {
    if (!graphNode(root, type)) errors.push(`${path}: missing ${type} node`);
  }
}

function checkService(file, errors) {
  const root = findVariable(file, "schema");
  requireGraphTypes(root, "service page", ["Service", "FAQPage", "BreadcrumbList"], errors);
  const service = graphNode(root, "Service");
  if (service && !expectsIdentifier(field(service, "provider"), "orgRef")) {
    errors.push("service page: Service provider must use orgRef");
  }
  if (
    service &&
    !expectsTemplate(field(service, "url"), "`${site.url}/services/${slug}`")
  ) {
    errors.push("service page: Service URL must use the current slug");
  }
  if (!hasJsonLdScript(file, "schema")) {
    errors.push("service page: schema must render in an application/ld+json script");
  }
}

function checkArticle(file, errors) {
  const root = findVariable(file, "schema");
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
      !expectsTemplate(field(article, key), "`${site.url}/blog/${slug}`")
    ) {
      errors.push(`article page: BlogPosting ${key} must use the current slug`);
    }
  }
  if (!hasJsonLdScript(file, "schema")) {
    errors.push("article page: schema must render in an application/ld+json script");
  }
}

function checkHome(file, errors) {
  const faq = findVariable(file, "faqSchema");
  if (stringValue(field(faq, "@type")) !== "FAQPage") {
    errors.push("home page: faqSchema must be an FAQPage");
  }
  if (!field(faq, "mainEntity")) {
    errors.push("home page: FAQPage must include mainEntity");
  }
  if (!hasJsonLdScript(file, "faqSchema")) {
    errors.push("home page: faqSchema must render in an application/ld+json script");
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
