import { existsSync, readFileSync, readdirSync } from "node:fs";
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

function constDeclarations(node) {
  return node.statements.filter(ts.isVariableStatement)
    .filter(s => s.declarationList.flags & ts.NodeFlags.Const)
    .flatMap(s => [...s.declarationList.declarations]);
}

function imports(file, from, name, local = name) {
  return file.statements.some(statement => {
    if (!ts.isImportDeclaration(statement) || statement.moduleSpecifier.text !== from) return false;
    const clause = statement.importClause;
    const bindings = clause?.namedBindings;
    return clause && !clause.isTypeOnly && bindings && ts.isNamedImports(bindings) &&
      bindings.elements.some(el => !el.isTypeOnly && el.name.text === local &&
        (el.propertyName ?? el.name).text === name);
  });
}

function shopPaths(files) {
  const path = "src/lib/shop-paths.ts";
  const file = files[path] && parse(path, files[path]);
  return file ? constDeclarations(file).filter(decl =>
    decl.parent.parent.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) : [];
}

function pathLiteral(value, file, paths) {
  if (!value) return;
  if (ts.isStringLiteralLike(value)) return value.text;
  if (!ts.isIdentifier(value)) return;
  const local = constDeclarations(file).find(decl => decl.name.text === value.text);
  const exported = paths.find(decl => decl.name.text && imports(file, "@/lib/shop-paths", decl.name.text, value.text));
  const literal = unwrap((local ?? exported)?.initializer);
  if (literal && ts.isStringLiteralLike(literal) && literal.text.startsWith("/")) return literal.text;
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

function mappedArray(map) {
  if (map && ts.isCallExpression(map) && ts.isPropertyAccessExpression(map.expression) &&
      map.expression.name.text === "map") return unwrap(map.expression.expression);
}

function serviceRecord(files) {
  const path = "src/lib/services-content.ts";
  const file = files[path] && parse(path, files[path]);
  return file ? constDeclarations(file).filter(d =>
    d.parent.parent.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) : [];
}

function serviceEntries(map, file, paths, declarations, records) {
  const array = mappedArray(map);
  if (map && ts.isArrayLiteralExpression(map) && !map.elements.length) return [];
  if (!array || !ts.isIdentifier(array)) throw new Error("cannot read serviceRoutes");
  const fromPaths = imports(file, "@/lib/shop-paths", "paths", array.text);
  const fromServiceSlugs = imports(file, "@/lib/services-content", "serviceSlugs", array.text);
  if (!fromPaths && !fromServiceSlugs) {
    throw new Error("cannot read serviceRoutes");
  }
  const callback = map.arguments[0];
  const parameter = callback && ts.isArrowFunction(callback) && callback.parameters[0]?.name;
  const binding = parameter && ts.isObjectBindingPattern(parameter) &&
    parameter.elements.find(el => (el.propertyName ?? el.name).text === "slug");
  const slugName = fromPaths && binding && !binding.initializer ? binding.name :
    fromServiceSlugs ? parameter : undefined;
  const url = callback && ts.isArrowFunction(callback) && field(unwrap(callback.body), "url");
  if (!slugName || !ts.isIdentifier(slugName) ||
      !url || !ts.isTemplateExpression(url) || url.head.text !== "" || url.templateSpans.length !== 2) {
    throw new Error("cannot resolve serviceRoutes URLs");
  }
  const [base, slug] = url.templateSpans;
  const declaration = declarations.find(decl => decl.name.text === base.expression.getText(file));
  if (!declaration || declaration.initializer?.getText(file) !== "site.url" ||
      !imports(file, "@/lib/site", "site") || base.literal.text !== "/services/" ||
      slug.literal.text !== "" || !ts.isIdentifier(slug.expression) || slug.expression.text !== slugName.text) {
    throw new Error("cannot resolve serviceRoutes URLs");
  }
  if (fromServiceSlugs) {
    const slugs = records.find(decl => decl.name.text === "serviceSlugs");
    const record = unwrap(records.find(decl => decl.name.text === "servicesContent")?.initializer);
    if (slugs?.initializer?.getText().replace(/\s/g, "") !== "Object.keys(servicesContent)" ||
        !record || !ts.isObjectLiteralExpression(record)) throw new Error("cannot read exported service slugs");
    return record.properties.map(entry => {
      if (!ts.isPropertyAssignment(entry) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name.text ?? "")) {
        throw new Error("cannot read service record key");
      }
      return "/services/" + entry.name.text;
    });
  }
  const list = unwrap(paths.find(decl => decl.name.text === "paths")?.initializer);
  if (!list || !ts.isArrayLiteralExpression(list)) throw new Error("cannot read exported shop paths");
  return list.elements.map(entry => {
    const slug = field(unwrap(entry), "slug");
    if (!slug || !ts.isStringLiteralLike(slug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.text)) {
      throw new Error("cannot read shop path slug");
    }
    return "/services/" + slug.text;
  });
}

function sitemapRoutes(file, paths, records, errors) {
  const fn = file.statements.find(s => ts.isFunctionDeclaration(s) &&
    s.modifiers?.some(m => m.kind === ts.SyntaxKind.DefaultKeyword));
  if (!fn?.body) throw new Error("missing default sitemap function");
  const declarations = fn.body.statements.filter(ts.isVariableStatement)
    .flatMap(s => [...s.declarationList.declarations]);
  const outputs = returns(fn.body);
  for (const name of ["staticRoutes", "serviceRoutes", "postRoutes"]) {
    const spread = el => ts.isSpreadElement(el) && ts.isIdentifier(el.expression) && el.expression.text === name;
    if (!declarations.some(d => d.name.text === name) || !outputs.length ||
        !outputs.every(out => out && ts.isArrayLiteralExpression(out) && out.elements.some(spread))) {
      errors.push(`sitemap must include ...${name}`);
    }
  }
  const array = mappedArray(declarations.find(d => d.name.text === "staticRoutes")?.initializer);
  if (!array || !ts.isArrayLiteralExpression(array)) throw new Error("cannot read staticRoutes");
  const staticRoutes = new Set(array.elements.map(el => {
    const value = pathLiteral(unwrap(el), file, paths);
    if (value === undefined || (value && !value.startsWith("/"))) throw new Error("cannot resolve staticRoutes path");
    return value || "/";
  }));
  const serviceRoutes = new Set(serviceEntries(
    declarations.find(d => d.name.text === "serviceRoutes")?.initializer, file, paths, declarations, records));
  return { staticRoutes, serviceRoutes };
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
function missingRecordFallback(object, route, file) {
  if (!object || !ts.isObjectLiteralExpression(object) || object.properties.length) return false;
  const branch = object.parent.parent;
  if (!ts.isIfStatement(branch) || branch.thenStatement !== object.parent ||
      !ts.isPrefixUnaryExpression(branch.expression) ||
      branch.expression.operator !== ts.SyntaxKind.ExclamationToken) return false;
  const guard = branch.expression.operand;
  if (route === "/services/[slug]") {
    if (!imports(file, "@/lib/services-content", "servicesContent")) return false;
    if (ts.isIdentifier(guard) && ts.isBlock(branch.parent)) {
      const record = constDeclarations(branch.parent).find(decl => decl.name.text === guard.text);
      return record && record.pos < branch.pos &&
        record.initializer?.getText(file).replace(/\s/g, "") === "servicesContent[slug]";
    }
    return ts.isCallExpression(guard) && guard.expression.getText(file) === "Object.hasOwn" &&
      guard.arguments.length === 2 && guard.arguments[0].getText(file) === "servicesContent" &&
      guard.arguments[1].getText(file) === "slug";
  }
  if (route !== "/blog/[slug]" || !ts.isIdentifier(guard) || !ts.isBlock(branch.parent)) return false;
  const record = constDeclarations(branch.parent).find(decl => decl.name.text === guard.text);
  const call = record?.initializer;
  return call && record.pos < branch.pos && ts.isAwaitExpression(call) &&
    ts.isCallExpression(call.expression) && call.expression.expression.getText(file) === "getArticle" &&
    call.expression.arguments.length === 1 && call.expression.arguments[0].getText(file) === "slug" &&
    imports(file, "@/lib/blog-source", "getArticle");
}

function checkObject(object, route, listed, errors, resolveCanonical = canonicalRoute) {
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
  else if (resolveCanonical(canonical) !== route ||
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

function checkVisibilityMetadata(call, file, files, paths, route, listed, errors) {
  if (!call || !ts.isCallExpression(call) || !ts.isIdentifier(call.expression) ||
      !imports(file, "@/components/VisibilityGuide", "visibilityMetadata", call.expression.text)) return false;
  const slug = call.arguments[0];
  const path = "src/components/VisibilityGuide.tsx";
  if (!slug || call.arguments.length !== 1 || !ts.isStringLiteralLike(slug) ||
      route !== "/services/" + slug.text || !files[path]) {
    errors.push(`${route}: cannot resolve visibilityMetadata`);
    return true;
  }
  const helper = parse(path, files[path]);
  const fn = helper.statements.find(s => ts.isFunctionDeclaration(s) && s.name?.text === "visibilityMetadata" &&
    s.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword));
  const param = fn?.parameters[0]?.name;
  const outputs = returns(fn?.body);
  if (!param || !ts.isIdentifier(param) || !outputs.length) {
    errors.push(`${route}: cannot read visibilityMetadata results`);
    return true;
  }
  const locals = constDeclarations(fn.body);
  const channel = helper.statements.find(s => ts.isFunctionDeclaration(s) && s.name?.text === "channel");
  const source = unwrap(paths.find(decl => decl.name.text === "paths")?.initializer);
  const entry = source && ts.isArrayLiteralExpression(source) &&
    source.elements.find(el => field(el, "slug")?.text === slug.text);
  const channelParam = channel?.parameters[0]?.name;
  const channelLookup = channel?.body && constDeclarations(channel.body).find(d => d.name.text === "item");
  const lookup = channelLookup?.initializer;
  const callback = lookup && ts.isCallExpression(lookup) && lookup.arguments[0];
  const itemParam = callback && ts.isArrowFunction(callback) && callback.parameters[0]?.name;
  const hasChannel = channelParam && itemParam && ts.isIdentifier(itemParam) &&
    imports(helper, "@/lib/shop-paths", "paths") && lookup.expression.getText(helper) === "paths.find" &&
    callback.body.getText(helper).replace(/\s/g, "") === `${itemParam.text}.slug===${channelParam.text}` &&
    returns(channel.body).length === 1 && returns(channel.body)[0]?.getText(helper) === "item";
  const binding = locals.find(d => ts.isObjectBindingPattern(d.name) &&
    d.initializer?.getText(helper).replace(/\s/g, "") === `channel(${param.text})`);
  function checkBoundText(result, key, sourceKey) {
    const value = field(result, key);
    if (!value || !ts.isIdentifier(value)) return;
    const suppliesValue = binding?.name.elements.some(el => el.name.text === value.text &&
      (el.propertyName ?? el.name).text === sourceKey);
    const text = field(entry, sourceKey);
    if (!hasChannel || !suppliesValue || !text || !ts.isStringLiteralLike(text) || !text.text.trim()) {
      errors.push(`${route}: cannot resolve visibilityMetadata ${key}`);
    }
  }
  function resolveCanonical(value) {
    if (ts.isIdentifier(value)) value = unwrap(locals.find(d => d.name.text === value.text)?.initializer);
    if (value && ts.isBinaryExpression(value) && value.operatorToken.kind === ts.SyntaxKind.PlusToken &&
        ts.isStringLiteralLike(value.left) && ts.isIdentifier(value.right) && value.right.text === param.text) {
      return value.left.text + slug.text;
    }
    return canonicalRoute(value);
  }
  for (const result of outputs) {
    checkObject(result, route, listed, errors, resolveCanonical);
    checkBoundText(result, "title", "title");
    checkBoundText(result, "description", "intro");
  }
  return true;
}

function hasDynamicService(records, route) {
  const record = records.find(d => d.name.text === "servicesContent");
  return Boolean(field(unwrap(record?.initializer), route.slice("/services/".length)));
}

export function checkPageMetadata(files) {
  const errors = [];
  const sitemap = "src/app/sitemap.ts";
  let routes;
  let paths = [];
  let records = [];
  try {
    paths = shopPaths(files);
    records = serviceRecord(files);
    if (!files[sitemap]) throw new Error("missing sitemap");
    routes = sitemapRoutes(parse(sitemap, files[sitemap]), paths, records, errors);
  } catch (error) {
    errors.push(`${sitemap}: ${error.message}`);
  }
  const pages = new Set();
  for (const path of Object.keys(files).sort()) {
    if (!path.startsWith("src/app/") || !path.endsWith("/page.tsx")) continue;
    const route = routeFromPage(path);
    pages.add(route);
    try {
      const file = parse(path, files[path]);
      const objects = metadataObjects(file);
      if (!objects.length) errors.push(`${route}: missing metadata export`);
      for (const object of objects) {
        if (object !== objects.at(-1) && missingRecordFallback(object, route, file)) continue;
        const listed = route.includes("[") || !routes ? undefined :
          routes.staticRoutes.has(route) || routes.serviceRoutes.has(route);
        if (checkVisibilityMetadata(object, file, files, paths, route, listed, errors)) continue;
        checkObject(object, route, listed, errors, value => route.includes("[") ? canonicalRoute(value) :
          pathLiteral(value, file, paths));
      }
    } catch (error) {
      errors.push(`${route}: ${error.message}`);
    }
  }
  if (!pages.size) errors.push("No App Router pages found");
  for (const route of routes?.staticRoutes ?? []) {
    if (!pages.has(route)) errors.push(`${route}: sitemap entry has no page`);
  }
  for (const route of routes?.serviceRoutes ?? []) {
    if (!pages.has(route) && (!pages.has("/services/[slug]") || !hasDynamicService(records, route))) {
      errors.push(`${route}: service sitemap entry has no page`);
    }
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
  for (const path of ["src/lib/shop-paths.ts", "src/components/VisibilityGuide.tsx", "src/lib/services-content.ts"]) {
    const input = join(root, path);
    if (existsSync(input)) files[path] = readFileSync(input, "utf8");
  }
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
