import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const BRAND_NAVY = "#0b182c";

function properties(node) {
  if (!node || !ts.isObjectLiteralExpression(node)) return null;
  const result = new Map();
  for (const property of node.properties) {
    if (!ts.isPropertyAssignment(property) ||
      !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) ||
      result.has(property.name.text)) return null;
    result.set(property.name.text, property.initializer);
  }
  return result;
}

function literal(node) {
  return node && ts.isStringLiteralLike(node) ? node.text : null;
}

export function checkManifestSource(manifestSource, iconDimensions) {
  const source = ts.createSourceFile("manifest.ts", manifestSource, ts.ScriptTarget.Latest, true);
  const route = source.statements.find((statement) =>
    ts.isFunctionDeclaration(statement) && statement.name?.text === "manifest" &&
    statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) &&
    statement.modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword));
  const body = route?.body?.statements;
  const manifest = body?.length === 1 && ts.isReturnStatement(body[0]) &&
    properties(body[0].expression);
  if (source.parseDiagnostics.length || !manifest) {
    return ["Manifest must directly return a static object with unique properties"];
  }

  const errors = [];
  const hasSiteImport = source.statements.some((statement) => {
    if (!ts.isImportDeclaration(statement) || literal(statement.moduleSpecifier) !== "@/lib/site") {
      return false;
    }
    const clause = statement.importClause;
    const bindings = clause?.namedBindings;
    return !clause?.isTypeOnly && bindings && ts.isNamedImports(bindings) &&
      bindings.elements.some((specifier) =>
        !specifier.isTypeOnly && !specifier.propertyName && specifier.name.text === "site");
  });
  if (!hasSiteImport) errors.push("Manifest must import the shared site identity");

  for (const [key, field] of [
    ["name", "name"],
    ["short_name", "shortName"],
    ["description", "description"],
  ]) {
    const value = manifest.get(key);
    if (!value || !ts.isPropertyAccessExpression(value) || value.questionDotToken ||
      !ts.isIdentifier(value.expression) || value.expression.text !== "site" ||
      value.name.text !== field) {
      errors.push(`${key} must come from site.${field}`);
    }
  }

  for (const [key, expected, message] of [
    ["start_url", "/", "start_url must be the site root"],
    ["scope", "/", "scope must be the site root"],
    ["display", "standalone", "display must be standalone"],
    ["background_color", BRAND_NAVY, "background_color must use AGMP navy"],
    ["theme_color", BRAND_NAVY, "theme_color must use AGMP navy"],
  ]) {
    const value = literal(manifest.get(key));
    const actual = key.endsWith("_color") ? value?.toLowerCase() : value;
    if (actual !== expected) errors.push(message);
  }

  const icons = manifest.get("icons");
  const icon = icons && ts.isArrayLiteralExpression(icons) && icons.elements.length === 1 &&
    properties(icons.elements[0]);
  if (!icon || literal(icon.get("src")) !== "/icon.png") {
    errors.push("Manifest must use the generated AGMP icon");
    return errors;
  }
  if (literal(icon.get("type")) !== "image/png") errors.push("Generated icon must declare image/png");
  if (!iconDimensions || literal(icon.get("sizes")) !== iconDimensions) {
    errors.push("Generated icon sizes must match the PNG dimensions");
  }
  return errors;
}

export function pngDimensions(bytes) {
  const signature = Buffer.from("89504e470d0a1a0a", "hex");
  if (bytes.length < 33 || !bytes.subarray(0, 8).equals(signature) ||
    bytes.readUInt32BE(8) !== 13 || bytes.toString("ascii", 12, 16) !== "IHDR") return null;
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  return width && height ? `${width}x${height}` : null;
}

export function checkRepository(root = ROOT) {
  const manifest = readFileSync(`${root}/src/app/manifest.ts`, "utf8");
  const icon = readFileSync(`${root}/src/app/icon.png`);
  return checkManifestSource(manifest, pngDimensions(icon));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const errors = checkRepository();
  if (errors.length) {
    console.error(errors.map(error => `- ${error}`).join("\n"));
    process.exitCode = 1;
  } else {
    console.log("AGMP web manifest contracts passed");
  }
}
