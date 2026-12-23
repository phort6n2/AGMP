import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const SOURCE_ROOTS = ["src/app", "src/components", "src/lib"];

function normalizePath(path) {
  return path.split(sep).join("/");
}

function collectFiles(root) {
  const files = {};
  function walk(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const fullPath = join(directory, entry.name);
      if (entry.isDirectory()) walk(fullPath);
      else if (/\.(?:ts|tsx)$/.test(entry.name)) {
        files[normalizePath(relative(root, fullPath))] = readFileSync(fullPath, "utf8");
      }
    }
  }
  for (const path of SOURCE_ROOTS) walk(join(root, path));
  return files;
}

function routeSegments(path) {
  const clean = path === "/" ? "" : path.replace(/^\/+|\/+$/g, "");
  return clean ? clean.split("/") : [];
}

function dynamicSegment(segment) {
  return /^\[(?:\[)?(?:\.\.\.)?[^\]]+\](?:\])?$/.test(segment);
}

function pageRoute(path) {
  if (!path.startsWith("src/app/") || !path.endsWith("/page.tsx")) return;
  const parts = path.slice("src/app/".length, -"/page.tsx".length).split("/");
  const visible = parts.filter((part) => !/^\(.+\)$/.test(part) && !part.startsWith("@"));
  return visible.length ? `/${visible.join("/")}` : "/";
}

function routesAreCompatible(href, route) {
  const hrefParts = routeSegments(href);
  const routeParts = routeSegments(route);
  if (hrefParts.length !== routeParts.length) return false;
  return hrefParts.every((part, index) => {
    const target = routeParts[index];
    if (part === "*") return dynamicSegment(target);
    return dynamicSegment(target) || part === target;
  });
}

function staticValue(node) {
  if (!node) return;
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isJsxExpression(node)) return staticValue(node.expression);
  if (ts.isTemplateExpression(node)) {
    let value = node.head.text;
    for (const span of node.templateSpans) value += `*${span.literal.text}`;
    return value;
  }
}

function lineNumber(file, node) {
  return file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
}

function hrefTarget(value) {
  if (!value || value === "#" || value.startsWith("#")) return { ignore: true };
  if (/^(?:https?:|mailto:|tel:)/i.test(value)) return { ignore: true };
  if (/^javascript:/i.test(value)) return { error: "javascript URLs are not allowed" };
  if (!value.startsWith("/")) return { error: `relative internal href ${JSON.stringify(value)}` };
  const pathname = value.split(/[?#]/, 1)[0] || "/";
  if (pathname.startsWith("/api/") || /\.[a-z0-9]+$/i.test(pathname)) return { ignore: true };
  return { pathname: pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname };
}

export function checkInternalLinks(files) {
  const errors = [];
  const routes = Object.keys(files).map(pageRoute).filter(Boolean);
  if (!routes.includes("/")) errors.push("missing src/app/page.tsx route");

  for (const [path, source] of Object.entries(files)) {
    if (!/\.(?:ts|tsx)$/.test(path)) continue;
    const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
    if (file.parseDiagnostics.length) {
      errors.push(`${path}: invalid TypeScript syntax`);
      continue;
    }

    function inspect(node) {
      let initializer;
      if (ts.isJsxAttribute(node) && node.name.text === "href") initializer = node.initializer;
      if (
        ts.isPropertyAssignment(node) &&
        (node.name.text === "href" || node.name.getText(file) === '"href"')
      ) {
        initializer = node.initializer;
      }
      const value = staticValue(initializer);
      if (value !== undefined) {
        const target = hrefTarget(value);
        const location = `${path}:${lineNumber(file, node)}`;
        if (target.error) errors.push(`${location}: ${target.error}`);
        else if (
          target.pathname &&
          !routes.some((route) => routesAreCompatible(target.pathname, route))
        ) {
          errors.push(`${location}: href ${JSON.stringify(value)} has no page route`);
        }
      }
      ts.forEachChild(node, inspect);
    }
    inspect(file);
  }
  return [...new Set(errors)];
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const input = Buffer.concat(chunks).toString("utf8");
  return JSON.parse(
    process.argv.includes("--stdin-base64")
      ? Buffer.from(input.replace(/\s/g, ""), "base64").toString("utf8")
      : input,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files =
    process.argv.includes("--stdin") || process.argv.includes("--stdin-base64")
      ? await readStdin()
      : collectFiles(ROOT);
  const errors = checkInternalLinks(files);
  if (errors.length) {
    console.error(errors.map((error) => `- ${error}`).join("\n"));
    process.exitCode = 1;
  } else {
    console.log(`AGMP internal-link contracts passed (${Object.keys(files).length} files)`);
  }
}
