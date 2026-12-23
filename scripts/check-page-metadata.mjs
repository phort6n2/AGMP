import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import ts from "typescript";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

function routeFromPage(path) {
  const relativePath = path
    .replace(/^src\/app\/?/, "")
    .replace(/\/page\.tsx$/, "")
    .replace(/^page\.tsx$/, "");
  const segments = relativePath
    .split("/")
    .filter(Boolean)
    .filter(segment => !(segment.startsWith("(") && segment.endsWith(")")));
  return segments.length ? `/${segments.join("/")}` : "/";
}

// Inspect syntax only. Never load page modules or run sitemap data fetches.
function parse(path, source) {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  if (file.parseDiagnostics.length) throw new Error("invalid TypeScript syntax");
  return file;
}

function unwrap(node) {
  while (node && (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node))) node = node.expression;
  return node;
}

function field(object, key) {
  if (!object || !ts.isObjectLiteralExpression(object)) return;
  const prop = object.properties.find(p => p.name?.text === key);
  if (prop && ts.isShorthandPropertyAssignment(prop)) return prop.name;
  if (prop && ts.isPropertyAssignment(prop)) return unwrap(prop.initializer);
}

function returns(body) {
  if (!body) return [];
  const results = [];
  function visit(node) {
    if (ts.isFunctionLike(node)) return;
    if (ts.isReturnStatement(node)) {
      results.push(unwrap(node.expression));
    } else {
      ts.forEachChild(node, visit);
    }
  }
  if (ts.isBlock(body)) visit(body);
  else results.push(unwrap(body));
  return results;
}

function metadataObjects(file) {
  for (const statement of file.statements) {
    if (!statement.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === "generateMetadata") {
      return returns(statement.body);
    }
    if (!ts.isVariableStatement(statement)) continue;
    for (const decl of statement.declarationList.declarations) {
      const value = unwrap(decl.initializer);
      if (decl.name.text === "metadata") return [value];
      if (decl.name.text === "generateMetadata" && value && ts.isFunctionLike(value)) {
        return returns(value.body);
      }
    }
  }
  return [];
}

function sitemapRoutes(file, errors) {
  const fn = file.statements.find(s => ts.isFunctionDeclaration(s) &&
    s.modifiers?.some(m => m.kind === ts.SyntaxKind.DefaultKeyword));
  if (!fn?.body) throw new Error("missing default sitemap function");
  const declarations = fn.body.statements.filter(ts.isVariableStatement)
    .flatMap(s => [...s.declarationList.declarations]);
  const map = declarations.find(d => d.name.text === "staticRoutes")?.initializer;
  const array = map && ts.isCallExpression(map) && ts.isPropertyAccessExpression(map.expression)
    && map.expression.name.text === "map" && map.expression.expression;
  if (!array || !ts.isArrayLiteralExpression(array) || !array.elements.every(ts.isStringLiteralLike)) {
    throw new Error("cannot read staticRoutes");
  }
  const outputs = returns(fn.body);
  for (const name of ["staticRoutes", "serviceRoutes", "postRoutes"]) {
    const spread = el => ts.isSpreadElement(el) && ts.isIdentifier(el.expression) && el.expression.text === name;
    if (!declarations.some(d => d.name.text === name) || !outputs.length ||
        !outputs.every(out => out && ts.isArrayLiteralExpression(out) && out.elements.some(spread))) {
      errors.push(`sitemap must include ...${name}`);
    }
  }
  return new Set(array.elements.map(el => el.text || "/"));
}

function canonicalRoute(value) {
  if (!value) return;
  if (ts.isStringLiteralLike(value)) return value.text;
  if (!ts.isTemplateExpression(value)) return;
  let route = value.head.text;
  for (const span of value.templateSpans) {
    if (!ts.isIdentifier(span.expression)) return;
    route += "[" + span.expression.text + "]" + span.literal.text;
  }
  return route;
}

// Both slug pages use an early "if (!record) return {}" for unknown slugs.
function missingRecordFallback(object) {
  if (!object || !ts.isObjectLiteralExpression(object) || object.properties.length) return false;
  const branch = object.parent.parent;
  return ts.isIfStatement(branch) && branch.thenStatement === object.parent &&
    ts.isPrefixUnaryExpression(branch.expression) &&
    branch.expression.operator === ts.SyntaxKind.ExclamationToken &&
    ts.isIdentifier(branch.expression.operand);
}

function checkObject(object, route, listed, errors) {
  for (const key of ["title", "description"]) {
    const value = field(object, key);
    if (!value || value.kind === ts.SyntaxKind.NullKeyword ||
        (ts.isStringLiteralLike(value) && !value.text.trim()) ||
        (ts.isIdentifier(value) && value.text === "undefined")) {
      errors.push(`${route}: missing metadata ${key}`);
    }
  }
  const canonical = field(field(object, "alternates"), "canonical");
  if (!canonical) errors.push(`${route}: missing canonical metadata`);
  else if (canonicalRoute(canonical) !== route ||
           (route.includes("[") && !ts.isTemplateExpression(canonical))) {
    errors.push(`${route}: canonical must equal ${route}`);
  }
  const robots = field(object, "robots");
  const noindex = robots && ts.isStringLiteralLike(robots)
    ? /(?:^|[\s,])(?:noindex|none)(?:[\s,]|$)/i.test(robots.text)
    : field(robots, "index")?.kind === ts.SyntaxKind.FalseKeyword;
  if (noindex && listed) errors.push(`${route}: noindex route must stay out of sitemap`);
  if (!noindex && listed === false) errors.push(`${route}: indexed route missing from sitemap`);
}

export function checkPageMetadata(files) {
  const errors = [];
  const sitemap = "src/app/sitemap.ts";
  let routes;
  try {
    if (!files[sitemap]) throw new Error("missing sitemap");
    routes = sitemapRoutes(parse(sitemap, files[sitemap]), errors);
  } catch (error) {
    errors.push(`${sitemap}: ${error.message}`);
  }
  const pages = new Set();
  for (const path of Object.keys(files).sort()) {
    if (!path.startsWith("src/app/") || !path.endsWith("/page.tsx")) continue;
    const route = routeFromPage(path);
    pages.add(route);
    try {
      const objects = metadataObjects(parse(path, files[path]));
      if (!objects.length) errors.push(`${route}: missing metadata export`);
      for (const object of objects) {
        if (route.includes("[") && object !== objects.at(-1) && missingRecordFallback(object)) continue;
        const listed = route.includes("[") ? undefined : routes?.has(route);
        checkObject(object, route, listed, errors);
      }
    } catch (error) {
      errors.push(`${route}: ${error.message}`);
    }
  }
  if (!pages.size) errors.push("No App Router pages found");
  for (const route of routes ?? []) {
    if (!pages.has(route)) errors.push(`${route}: sitemap entry has no page`);
  }
  return errors;
}

function collectFiles(root) {
  const files = {};
  const appRoot = join(root, "src/app");
  const visit = directory => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.name === "page.tsx" || path === join(appRoot, "sitemap.ts")) {
        files[relative(root, path).split(sep).join("/")] = readFileSync(path, "utf8");
      }
    }
  };
  visit(appRoot);
  return files;
}

export function checkRepository(root = ROOT) {
  return checkPageMetadata(collectFiles(root));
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
  const errors = process.argv.includes("--stdin") || process.argv.includes("--stdin-base64")
    ? checkPageMetadata(await readStdin())
    : checkRepository();
  if (errors.length) {
    console.error(errors.map(error => `- ${error}`).join("\n"));
    process.exitCode = 1;
  } else {
    console.log("AGMP page metadata and sitemap contracts passed");
  }
}
