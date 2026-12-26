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

// Inspect source only. Never load page modules or run sitemap data fetches.
function parse(path, source) {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  if (file.parseDiagnostics.length) throw new Error("invalid TypeScript syntax");
  return file;
}

// Bind names within this source file without resolving imports or reading other files.
function localBindings(file) {
  const host = {
    getSourceFile: name => name === file.fileName ? file : undefined,
    getDefaultLibFileName: () => "",
    getCurrentDirectory: () => "",
    getCanonicalFileName: name => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: name => name === file.fileName,
    readFile: name => name === file.fileName ? file.text : undefined,
  };
  const checker = ts.createProgram([file.fileName], { noLib: true, noResolve: true }, host).getTypeChecker();
  return node => ts.isShorthandPropertyAssignment(node.parent)
    ? checker.getShorthandAssignmentValueSymbol(node.parent)
    : checker.getSymbolAtLocation(node);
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

const ambiguousMetadataField = Symbol("ambiguous metadata field");

function metadataField(object, key) {
  if (!object || !ts.isObjectLiteralExpression(object)) return;
  // Later assignments replace earlier values, including values from spreads.
  for (let i = object.properties.length - 1; i >= 0; i--) {
    const property = object.properties[i];
    if (ts.isSpreadAssignment(property)) {
      const value = spreadMetadataField(unwrap(property.expression), key);
      if (value !== undefined) return value;
      continue;
    }
    const name = property.name;
    const keyNode = ts.isComputedPropertyName(name) ? unwrap(name.expression) : name;
    if (!(ts.isStringLiteralLike(keyNode) || ts.isNumericLiteral(keyNode) ||
          (!ts.isComputedPropertyName(name) && ts.isIdentifier(keyNode)))) {
      return ambiguousMetadataField;
    }
    if (keyNode.text !== key) continue;
    if (ts.isShorthandPropertyAssignment(property)) return property.name;
    if (ts.isPropertyAssignment(property)) return unwrap(property.initializer);
    return ambiguousMetadataField;
  }
}

function spreadMetadataField(spread, key) {
  if (ts.isObjectLiteralExpression(spread)) return metadataField(spread, key);
  if (ts.isConditionalExpression(spread)) {
    const whenTrue = spreadMetadataField(unwrap(spread.whenTrue), key);
    const whenFalse = spreadMetadataField(unwrap(spread.whenFalse), key);
    if (whenTrue === whenFalse) return whenTrue;
  }
  return ambiguousMetadataField;
}

function constDeclarations(node) {
  return node.statements.filter(ts.isVariableStatement)
    .filter(s => s.declarationList.flags & ts.NodeFlags.Const)
    .flatMap(s => [...s.declarationList.declarations]);
}

function isValueImport(specifier, from, name) {
  if (!ts.isImportSpecifier(specifier) || specifier.isTypeOnly) return false;
  const clause = specifier.parent.parent;
  return !clause.isTypeOnly && clause.parent.moduleSpecifier.text === from &&
    (specifier.propertyName ?? specifier.name).text === name;
}

function imports(file, from, name, local = name) {
  return file.statements.some(statement => {
    if (!ts.isImportDeclaration(statement)) return false;
    const bindings = statement.importClause?.namedBindings;
    return bindings && ts.isNamedImports(bindings) &&
      bindings.elements.some(el => el.name.text === local && isValueImport(el, from, name));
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

function metadataExport(file) {
  for (const statement of file.statements) {
    if (!statement.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === "generateMetadata") {
      return { generator: statement, objects: returns(statement.body) };
    }
    if (!ts.isVariableStatement(statement)) continue;
    for (const decl of statement.declarationList.declarations) {
      const value = unwrap(decl.initializer);
      if (decl.name.text === "metadata") return { objects: [value] };
      if (decl.name.text === "generateMetadata" && value && ts.isFunctionLike(value)) {
        return { generator: value, objects: returns(value.body) };
      }
    }
  }
  return { objects: [] };
}

function mappedArray(map) {
  if (map && ts.isCallExpression(map) && ts.isPropertyAccessExpression(map.expression) &&
      map.expression.name.text === "map" && !map.questionDotToken && !map.expression.questionDotToken) {
    return unwrap(map.expression.expression);
  }
}

function mapCallback(map) {
  const callback = map.arguments[0];
  if (map.arguments.length !== 1 || !ts.isArrowFunction(callback) || callback.modifiers?.length ||
      callback.parameters.length !== 1 || callback.parameters[0].initializer ||
      callback.parameters[0].dotDotDotToken) return;
  return callback;
}

function mapEntryUrl(callback, allowLastModified) {
  let entry = unwrap(callback.body);
  if (ts.isBlock(entry)) {
    const last = entry.statements.at(-1);
    if (!last || !ts.isReturnStatement(last)) return;
    const preceding = entry.statements.slice(0, -1);
    if (!preceding.every(s => ts.isVariableStatement(s) &&
        s.declarationList.flags & ts.NodeFlags.Const)) return;
    entry = unwrap(last.expression);
  }
  if (!entry || !ts.isObjectLiteralExpression(entry)) return;
  let url;
  function safeLastModified(branch) {
    const literal = unwrap(branch);
    return ts.isObjectLiteralExpression(literal) && literal.properties.every(p =>
      ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) &&
      p.name.text === "lastModified");
  }
  for (const property of entry.properties) {
    if (ts.isSpreadAssignment(property)) {
      const spread = unwrap(property.expression);
      if (!allowLastModified || !ts.isConditionalExpression(spread) ||
          !safeLastModified(spread.whenTrue) || !safeLastModified(spread.whenFalse)) return;
      continue;
    }
    if (!ts.isPropertyAssignment(property) ||
        (!ts.isIdentifier(property.name) && !ts.isStringLiteral(property.name))) return;
    if (property.name.text === "url") {
      if (url) return;
      url = unwrap(property.initializer);
    }
  }
  return url;
}

function matchesMapUrl(map, callback, file, declarations, infix, segment, allowLastModified = false) {
  const url = mapEntryUrl(callback, allowLastModified);
  if (!url || !ts.isTemplateExpression(url) || url.head.text !== "" ||
      url.templateSpans.length !== 2) return false;
  const [base, path] = url.templateSpans;
  const name = base.expression;
  if (!ts.isIdentifier(name)) return false;
  const declaration = declarations.find(d => d.name.text === name.text);
  const callbackLocals = ts.isBlock(callback.body) ? constDeclarations(callback.body) : [];
  return declaration && declaration.pos < map.pos && declaration.initializer?.getText(file) === "site.url" &&
    imports(file, "@/lib/site", "site") && !declarations.some(d => d.name.text === "site") &&
    !callbackLocals.some(d => !ts.isIdentifier(d.name) ||
      d.name.text === name.text || d.name.text === segment.split(".")[0]) &&
    name.text !== segment.split(".")[0] && base.literal.text === infix &&
    path.literal.text === "" && path.expression.getText(file) === segment;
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
  if (!array || !ts.isIdentifier(array) || declarations.some(d => d.name.text === array.text)) {
    throw new Error("cannot read serviceRoutes");
  }
  const fromPaths = imports(file, "@/lib/shop-paths", "paths", array.text);
  const fromServiceSlugs = imports(file, "@/lib/services-content", "serviceSlugs", array.text);
  if (!fromPaths && !fromServiceSlugs) {
    throw new Error("cannot read serviceRoutes");
  }
  const callback = mapCallback(map);
  const parameter = callback?.parameters[0].name;
  const binding = parameter && ts.isObjectBindingPattern(parameter) &&
    parameter.elements.length === 1 && parameter.elements.find(el => (el.propertyName ?? el.name).text === "slug");
  const slugName = fromPaths && binding && !binding.initializer && !binding.dotDotDotToken ? binding.name :
    fromServiceSlugs ? parameter : undefined;
  if (!slugName || !ts.isIdentifier(slugName) ||
      !matchesMapUrl(map, callback, file, declarations, "/services/", slugName.text)) {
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
    const slug = shopPathSlug(entry);
    if (slug === undefined || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error("cannot read shop path slug");
    }
    return "/services/" + slug;
  });
}

function sitemapRoutes(file, paths, records, errors) {
  const fn = file.statements.find(s => ts.isFunctionDeclaration(s) &&
    s.modifiers?.some(m => m.kind === ts.SyntaxKind.DefaultKeyword));
  if (!fn?.body) throw new Error("missing default sitemap function");
  const outputStatement = fn.body.statements.at(-1);
  if (!outputStatement || !ts.isReturnStatement(outputStatement) ||
      !fn.body.statements.slice(0, -1).every(s => ts.isVariableStatement(s) &&
        s.declarationList.flags & ts.NodeFlags.Const)) throw new Error("sitemap must end with a single return after const declarations");
  const declarations = constDeclarations(fn.body);
  if (declarations.some(d => !ts.isIdentifier(d.name)) ||
      new Set(declarations.map(d => d.name.text)).size !== declarations.length) {
    throw new Error("sitemap declarations must have distinct identifier names");
  }
  const names = ["staticRoutes", "serviceRoutes", "postRoutes"];
  const output = unwrap(outputStatement.expression);
  if (!output || !ts.isArrayLiteralExpression(output)) throw new Error("sitemap must return an array literal");
  const spreads = output.elements.map(el =>
    ts.isSpreadElement(el) && ts.isIdentifier(el.expression) ? el.expression.text : undefined);
  for (const name of names) {
    if (!declarations.some(d => d.name.text === name) || !spreads.includes(name)) {
      errors.push(`sitemap must include ...${name}`);
    }
  }
  if (spreads.some(name => !names.includes(name)) || new Set(spreads).size !== spreads.length) {
    errors.push("sitemap must return only one spread of each known route collection");
  }
  const staticMap = declarations.find(d => d.name.text === "staticRoutes")?.initializer;
  const array = mappedArray(staticMap);
  if (!array || !ts.isArrayLiteralExpression(array)) throw new Error("cannot read staticRoutes");
  const staticCallback = mapCallback(staticMap);
  const pathParameter = staticCallback?.parameters[0].name;
  if (!pathParameter || !ts.isIdentifier(pathParameter) ||
      !matchesMapUrl(staticMap, staticCallback, file, declarations, "", pathParameter.text)) {
    throw new Error("cannot resolve staticRoutes URLs from the map path parameter");
  }
  const staticRoutes = new Set(array.elements.map(el => {
    const expression = unwrap(el);
    if (ts.isIdentifier(expression) && declarations.some(d => d.name.text === expression.text)) {
      throw new Error("cannot resolve staticRoutes path");
    }
    const value = pathLiteral(expression, file, paths);
    if (value === undefined || (value && !value.startsWith("/"))) throw new Error("cannot resolve staticRoutes path");
    return value || "/";
  }));
  const serviceRoutes = new Set(serviceEntries(
    declarations.find(d => d.name.text === "serviceRoutes")?.initializer, file, paths, declarations, records));
  const postMap = declarations.find(d => d.name.text === "postRoutes")?.initializer;
  const articles = mappedArray(postMap);
  const postCallback = articles && mapCallback(postMap);
  const post = postCallback?.parameters[0].name;
  const articleSource = articles && ts.isIdentifier(articles) &&
    declarations.find(d => d.name.text === articles.text);
  const loader = articleSource && articleSource.pos < postMap.pos && articleSource.initializer;
  const call = loader && ts.isAwaitExpression(loader) && loader.expression;
  if (!post || !ts.isIdentifier(post) || !call || !ts.isCallExpression(call) ||
      !ts.isIdentifier(call.expression) || call.arguments.length ||
      declarations.some(d => d.name.text === call.expression.text) ||
      !imports(file, "@/lib/blog-source", "getArticles", call.expression.text) ||
      !matchesMapUrl(postMap, postCallback, file, declarations, "/blog/", post.text + ".slug", true)) {
    throw new Error("cannot resolve postRoutes URLs from the article slug");
  }
  const postTemplate = spreads.includes("postRoutes") ? "/blog/[slug]" : undefined;
  return { staticRoutes, serviceRoutes, postTemplate };
}

function canonicalRoute(value) {
  if (value && ts.isStringLiteralLike(value)) return value.text;
}

function singleBinding(pattern, name) {
  if (!pattern || !ts.isObjectBindingPattern(pattern) || pattern.elements.length !== 1) return;
  const [binding] = pattern.elements;
  if (!binding.initializer && !binding.dotDotDotToken && !binding.propertyName &&
      ts.isIdentifier(binding.name) && binding.name.text === name) return binding;
}

function requestSlug(generator, symbolAt) {
  if (!generator?.body || !ts.isBlock(generator.body) || generator.asteriskToken ||
      !generator.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.AsyncKeyword) ||
      generator.parameters.length !== 1) return;
  const [parameter] = generator.parameters;
  const params = singleBinding(parameter.name, "params");
  if (!params || parameter.initializer || parameter.dotDotDotToken) return;

  const first = generator.body.statements.find(statement => !ts.isEmptyStatement(statement));
  if (!first || !ts.isVariableStatement(first) || (first.declarationList.flags & ts.NodeFlags.BlockScoped) !== ts.NodeFlags.Const ||
      first.declarationList.declarations.length !== 1) return;
  const [declaration] = first.declarationList.declarations;
  const slug = singleBinding(declaration.name, "slug");
  const initializer = unwrap(declaration.initializer);
  if (!slug || !initializer || !ts.isAwaitExpression(initializer)) return;
  const input = unwrap(initializer.expression);
  const paramsSymbol = symbolAt(params.name);
  const slugSymbol = symbolAt(slug.name);
  if (!slugSymbol || !paramsSymbol || !ts.isIdentifier(input) || symbolAt(input) !== paramsSymbol) return;

  if (hasConflictingUse(generator.body, ["slug", "params"], [slug.name, params.name])) return;
  return node => Boolean(node && ts.isIdentifier(node) && symbolAt(node) === slugSymbol);
}

function hasConflictingUse(body, names, allowedBindings = []) {
  function visit(node) {
    if (ts.isIdentifier(node) && names.includes(node.text)) {
      const parent = node.parent;
      const bindsName = parent.name === node &&
        (ts.isBindingElement(parent) || ts.isVariableDeclaration(parent) || ts.isParameter(parent) ||
         ts.isFunctionDeclaration(parent) || ts.isFunctionExpression(parent) ||
         ts.isClassDeclaration(parent) || ts.isClassExpression(parent) ||
         ts.isEnumDeclaration(parent) || ts.isModuleDeclaration(parent));
      if ((bindsName && !allowedBindings.includes(node)) || ts.isAssignmentTarget(node)) return true;
    }
    return ts.forEachChild(node, visit);
  }
  return visit(body);
}

function singleIdentifierParameter(fn) {
  if (fn?.parameters.length !== 1 || fn.asteriskToken ||
      fn.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.AsyncKeyword)) return;
  const [parameter] = fn.parameters;
  if (ts.isIdentifier(parameter.name) && !parameter.initializer && !parameter.dotDotDotToken &&
      !parameter.questionToken && parameter.name.text !== "this") return parameter.name;
}

function references(node, symbol, symbolAt) {
  return Boolean(node && symbol && ts.isIdentifier(node) && symbolAt(node) === symbol);
}

function dynamicCanonical(value, isRequestSlug) {
  if (!isRequestSlug || !ts.isTemplateExpression(value) || value.templateSpans.length !== 1) return;
  const [span] = value.templateSpans;
  if (isRequestSlug(unwrap(span.expression))) return value.head.text + "[slug]" + span.literal.text;
}

function referencedConst(node, symbolAt) {
  if (!ts.isIdentifier(node)) return;
  const declarations = symbolAt(node)?.declarations;
  if (declarations?.length !== 1) return;
  const [declaration] = declarations;
  if (!ts.isVariableDeclaration(declaration) || !ts.isIdentifier(declaration.name) ||
      !ts.isVariableStatement(declaration.parent.parent) ||
      (declaration.parent.flags & ts.NodeFlags.BlockScoped) !== ts.NodeFlags.Const ||
      declaration.end > node.getStart()) return;
  // The binder may choose one declaration's symbol even for a duplicate name.
  const start = declaration.name.getStart();
  if (node.getSourceFile().bindDiagnostics.some(diagnostic =>
    diagnostic.start === start && (diagnostic.code === 2300 || diagnostic.code === 2451))) return;
  return declaration;
}

// Both slug pages use an early "if (!record) return {}" for unknown slugs.
function missingRecordFallback(object, route, file, isRequestSlug, symbolAt) {
  if (!isRequestSlug || !object || !ts.isObjectLiteralExpression(object) || object.properties.length) return false;
  const branch = object.parent.parent;
  if (!ts.isIfStatement(branch) || branch.thenStatement !== object.parent ||
      !ts.isPrefixUnaryExpression(branch.expression) ||
      branch.expression.operator !== ts.SyntaxKind.ExclamationToken) return false;
  const guard = branch.expression.operand;
  const record = unwrap(referencedConst(guard, symbolAt)?.initializer);
  if (route === "/services/[slug]") {
    if (!imports(file, "@/lib/services-content", "servicesContent")) return false;
    if (record && ts.isElementAccessExpression(record) &&
        record.expression.getText(file) === "servicesContent" && isRequestSlug(unwrap(record.argumentExpression))) return true;
    return ts.isCallExpression(guard) && guard.expression.getText(file) === "Object.hasOwn" &&
      guard.arguments.length === 2 && guard.arguments[0].getText(file) === "servicesContent" &&
      isRequestSlug(unwrap(guard.arguments[1]));
  }
  return route === "/blog/[slug]" && record && ts.isAwaitExpression(record) &&
    ts.isCallExpression(record.expression) && record.expression.expression.getText(file) === "getArticle" &&
    record.expression.arguments.length === 1 && isRequestSlug(unwrap(record.expression.arguments[0])) &&
    imports(file, "@/lib/blog-source", "getArticle");
}

function readMetadataField(object, key, label, route, errors) {
  const value = metadataField(object, key);
  if (value === ambiguousMetadataField) errors.push(`${route}: cannot resolve metadata ${label}`);
  return value;
}

function isNoindex(directive, label, route, errors) {
  if (!directive || directive === ambiguousMetadataField ||
      directive.kind === ts.SyntaxKind.NullKeyword ||
      (ts.isIdentifier(directive) && directive.text === "undefined")) return false;
  if (ts.isStringLiteralLike(directive)) {
    return /(?:^|[\s,])(?:noindex|none)(?:[\s,]|$)/i.test(directive.text);
  }
  if (ts.isObjectLiteralExpression(directive)) {
    const index = readMetadataField(directive, "index", label + ".index", route, errors);
    if (index === undefined || index === ambiguousMetadataField || index.kind === ts.SyntaxKind.TrueKeyword) {
      return false;
    }
    if (index.kind === ts.SyntaxKind.FalseKeyword) return true;
  }
  errors.push(`${route}: cannot resolve metadata ${label}`);
  return false;
}

function checkText(value, label, route, errors, symbolAt, allowBoundText, seen = new Set()) {
  if (value === ambiguousMetadataField) return;
  if (value && ts.isIdentifier(value) && value.text !== "undefined") {
    if (allowBoundText?.(value, label)) return;
    const declaration = referencedConst(value, symbolAt);
    if (declaration && !seen.has(declaration)) {
      seen.add(declaration);
      checkText(unwrap(declaration.initializer), label, route, errors, symbolAt, allowBoundText, seen);
      return;
    }
  } else if (value && label === "title" && ts.isObjectLiteralExpression(value)) {
    const absolute = readMetadataField(value, "absolute", "title.absolute", route, errors);
    checkText(absolute, "title.absolute", route, errors, symbolAt, allowBoundText, seen);
    return;
  } else if (value && (ts.isStringLiteralLike(value) ? value.text.trim() :
      ts.isTemplateExpression(value) || ts.isPropertyAccessExpression(value) ||
      (ts.isBinaryExpression(value) && value.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken))) {
    return;
  }
  errors.push(`${route}: missing metadata ${label}`);
}

function checkObject(object, route, listed, errors, { resolveCanonical, symbolAt, allowBoundText }) {
  for (const key of ["title", "description"]) {
    const value = readMetadataField(object, key, key, route, errors);
    checkText(value, key, route, errors, symbolAt, allowBoundText);
  }
  const alternates = readMetadataField(object, "alternates", "alternates", route, errors);
  if (alternates !== ambiguousMetadataField) {
    const canonical = readMetadataField(alternates, "canonical", "alternates.canonical", route, errors);
    if (!canonical) errors.push(`${route}: missing canonical metadata`);
    else if (canonical !== ambiguousMetadataField && (resolveCanonical(canonical) !== route ||
             (route.includes("[") && !ts.isTemplateExpression(canonical)))) {
      errors.push(`${route}: canonical must equal ${route}`);
    }
  }
  const robots = readMetadataField(object, "robots", "robots", route, errors);
  const noindex = isNoindex(robots, "robots", route, errors);
  const googleBot = robots && robots !== ambiguousMetadataField
    ? readMetadataField(robots, "googleBot", "robots.googleBot", route, errors)
    : undefined;
  const googleBotNoindex = isNoindex(googleBot, "robots.googleBot", route, errors);
  if ((noindex || googleBotNoindex) && listed) errors.push(`${route}: noindex route must stay out of sitemap`);
  if (!noindex && listed === false) errors.push(`${route}: indexed route missing from sitemap`);
}

function verifiedChannel(channel, symbolAt) {
  const param = singleIdentifierParameter(channel);
  if (!param || !channel.body) return false;
  const results = returns(channel.body);
  const local = results.length === 1 && results[0] && referencedConst(results[0], symbolAt);
  if (!local || !constDeclarations(channel.body).includes(local)) return false;
  const lookup = unwrap(local.initializer);
  if (!lookup || !ts.isCallExpression(lookup) || lookup.questionDotToken ||
      lookup.arguments.length !== 1 || !ts.isPropertyAccessExpression(lookup.expression) ||
      lookup.expression.questionDotToken || lookup.expression.name.text !== "find") return false;

  const receiver = unwrap(lookup.expression.expression);
  if (!ts.isIdentifier(receiver)) return false;
  const declarations = symbolAt(receiver)?.declarations;
  if (declarations?.length !== 1 || !isValueImport(declarations[0], "@/lib/shop-paths", "paths")) return false;

  const [callback] = lookup.arguments;
  const item = ts.isArrowFunction(callback) && singleIdentifierParameter(callback);
  const comparison = item && unwrap(callback.body);
  if (!comparison || !ts.isBinaryExpression(comparison) ||
      comparison.operatorToken.kind !== ts.SyntaxKind.EqualsEqualsEqualsToken) return false;
  const property = unwrap(comparison.left);
  return ts.isPropertyAccessExpression(property) && !property.questionDotToken && property.name.text === "slug" &&
    references(unwrap(property.expression), symbolAt(item), symbolAt) &&
    references(unwrap(comparison.right), symbolAt(param), symbolAt) &&
    !hasConflictingUse(channel.body, [param.text, receiver.text, local.name.text, channel.name.text],
      [local.name, item]);
}

function shopPathSlug(entry) {
  const slug = metadataField(unwrap(entry), "slug");
  if (slug && slug !== ambiguousMetadataField && ts.isStringLiteralLike(slug)) return slug.text;
}

function visibilityEntry(source, requestedSlug) {
  if (!source || !ts.isArrayLiteralExpression(source)) return;
  for (const entry of source.elements) {
    const slug = shopPathSlug(entry);
    // An unresolved earlier slug could match before a later known entry.
    if (slug === undefined) return;
    if (slug === requestedSlug) return unwrap(entry);
  }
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
  const symbolAt = localBindings(helper);
  const param = singleIdentifierParameter(fn);
  const outputs = returns(fn?.body);
  if (!param || !outputs.length || symbolAt(fn.name)?.declarations?.length !== 1) {
    errors.push(`${route}: cannot read visibilityMetadata results`);
    return true;
  }
  const locals = constDeclarations(fn.body);
  const channel = helper.statements.find(s => ts.isFunctionDeclaration(s) && s.name?.text === "channel");
  const source = unwrap(paths.find(decl => decl.name.text === "paths")?.initializer);
  const entry = visibilityEntry(source, slug.text);
  const paramSymbol = symbolAt(param);
  const paramIsStable = paramSymbol?.declarations?.length === 1 && !hasConflictingUse(fn.body, [param.text]);
  const channelSymbol = channel && symbolAt(channel.name);
  const hasChannel = channelSymbol?.declarations?.length === 1 && verifiedChannel(channel, symbolAt) &&
    !hasConflictingUse(fn.body, [channel.name.text]);
  const bindings = locals.filter(declaration => {
    if (!ts.isObjectBindingPattern(declaration.name) ||
        (declaration.parent.flags & ts.NodeFlags.BlockScoped) !== ts.NodeFlags.Const) return false;
    const initializer = unwrap(declaration.initializer);
    return paramIsStable && initializer && ts.isCallExpression(initializer) && !initializer.questionDotToken &&
      references(unwrap(initializer.expression), channelSymbol, symbolAt) && initializer.arguments.length === 1 &&
      references(unwrap(initializer.arguments[0]), paramSymbol, symbolAt);
  });
  const binding = bindings.length === 1 ? bindings[0] : undefined;
  function allowBoundText(value, key) {
    const sourceKey = { title: "title", description: "intro" }[key];
    if (!sourceKey) return false;
    const valueSymbol = symbolAt(value);
    const suppliesValue = valueSymbol?.declarations?.length === 1 && binding?.end <= value.getStart() &&
      binding.name.elements.some(el =>
        ts.isIdentifier(el.name) && !el.initializer && !el.dotDotDotToken && symbolAt(el.name) === valueSymbol &&
        (el.propertyName ?? el.name).text === sourceKey &&
        !hasConflictingUse(fn.body, [el.name.text], [el.name]));
    const text = metadataField(entry, sourceKey);
    if (!hasChannel || !suppliesValue || !text || text === ambiguousMetadataField ||
        !ts.isStringLiteralLike(text) || !text.text.trim()) {
      errors.push(`${route}: cannot resolve visibilityMetadata ${key}`);
    }
    return true;
  }
  function resolveCanonical(value) {
    if (ts.isIdentifier(value)) {
      const declaration = referencedConst(value, symbolAt);
      if (!locals.includes(declaration) || hasConflictingUse(fn.body, [value.text], [declaration.name])) return;
      value = unwrap(declaration.initializer);
    }
    if (paramIsStable && value && ts.isBinaryExpression(value) && value.operatorToken.kind === ts.SyntaxKind.PlusToken &&
        ts.isStringLiteralLike(value.left) && references(unwrap(value.right), paramSymbol, symbolAt)) {
      return value.left.text + slug.text;
    }
    return canonicalRoute(value);
  }
  for (const result of outputs) {
    checkObject(result, route, listed, errors, { resolveCanonical, symbolAt, allowBoundText });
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
  const pagePaths = Object.keys(files).sort()
    .filter(path => path.startsWith("src/app/") && path.endsWith("/page.tsx"));
  const pages = new Set(pagePaths.map(routeFromPage));
  const listedDynamicService = [...(routes?.serviceRoutes ?? [])]
    .some(route => !pages.has(route) && hasDynamicService(records, route));
  for (const path of pagePaths) {
    const route = routeFromPage(path);
    try {
      const file = parse(path, files[path]);
      const { generator, objects } = metadataExport(file);
      const symbolAt = localBindings(file);
      const dynamic = route.includes("[");
      const isRequestSlug = dynamic ? requestSlug(generator, symbolAt) : undefined;
      const resolveCanonical = value => dynamic ? dynamicCanonical(value, isRequestSlug) : pathLiteral(value, file, paths);
      if (!objects.length) errors.push(`${route}: missing metadata export`);
      for (const object of objects) {
        if (object !== objects.at(-1) && missingRecordFallback(object, route, file, isRequestSlug, symbolAt)) continue;
        let listed;
        if (route === routes?.postTemplate || (route === "/services/[slug]" && listedDynamicService)) listed = true;
        else if (routes && !route.includes("[")) listed = routes.staticRoutes.has(route) || routes.serviceRoutes.has(route);
        if (checkVisibilityMetadata(object, file, files, paths, route, listed, errors)) continue;
        checkObject(object, route, listed, errors, { resolveCanonical, symbolAt });
      }
    } catch (error) {
      errors.push(`${route}: ${error.message}`);
    }
  }
  if (!pages.size) errors.push("No App Router pages found");
  if (routes?.postTemplate && !pages.has(routes.postTemplate)) {
    errors.push(`${routes.postTemplate}: post sitemap entries have no page`);
  }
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
