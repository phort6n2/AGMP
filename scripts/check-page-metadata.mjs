import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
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

function canonicalValue(source) {
  return source.match(/\bcanonical\s*:\s*(`[^`]*`|"[^"]*"|'[^']*')/)?.[1] ?? null;
}

function sitemapRoutes(source) {
  const block = source.match(/const\s+staticRoutes\s*=\s*\[([\s\S]*?)\]\.map\s*\(/)?.[1];
  if (!block) return null;
  return [...block.matchAll(/["'](\/?[^"']*)["']/g)].map(match => match[1] || "/");
}

function metadataContract(source) {
  return {
    exported:
      /export\s+const\s+metadata\b/.test(source) ||
      /export\s+(?:async\s+)?function\s+generateMetadata\b/.test(source) ||
      /export\s+const\s+generateMetadata\b/.test(source),
    title: /\btitle\s*[:=,]/.test(source),
    description: /\bdescription\s*[:=,]/.test(source),
    canonical: canonicalValue(source),
    noindex: /\brobots\s*:\s*\{[\s\S]{0,240}?\bindex\s*:\s*false\b/.test(source),
  };
}

export function checkPageMetadata(files) {
  const errors = [];
  const sitemapSource = files["src/app/sitemap.ts"];
  const routes = sitemapSource ? sitemapRoutes(sitemapSource) : null;

  if (!sitemapSource) errors.push("Missing src/app/sitemap.ts");
  else if (!routes) errors.push("Could not read sitemap staticRoutes");

  const pages = Object.entries(files)
    .filter(([path]) => path === "src/app/page.tsx" || path.endsWith("/page.tsx"))
    .sort(([a], [b]) => a.localeCompare(b));

  if (!pages.length) errors.push("No App Router pages found");

  for (const [path, source] of pages) {
    const route = routeFromPage(path);
    const contract = metadataContract(source);

    if (!contract.exported) errors.push(`${route}: missing metadata export`);
    if (!contract.title) errors.push(`${route}: missing metadata title`);
    if (!contract.description) errors.push(`${route}: missing metadata description`);
    if (!contract.canonical) {
      errors.push(`${route}: missing canonical metadata`);
      continue;
    }

    const params = [...route.matchAll(/\[([^\]]+)\]/g)].map(match => match[1].replace(/^\.\.\./, ""));
    if (params.length) {
      for (const param of params) {
        if (!contract.canonical.includes(`\${${param}}`)) {
          errors.push(`${route}: canonical must include dynamic ${param}`);
        }
      }
      const prefix = route.slice(0, route.indexOf("["));
      if (!contract.canonical.includes(prefix)) {
        errors.push(`${route}: canonical must keep route prefix ${prefix}`);
      }
      continue;
    }

    const expectedCanonical = route === "/" ? "/" : route;
    if (!new RegExp(`^["']${expectedCanonical.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']$`).test(contract.canonical)) {
      errors.push(`${route}: canonical must equal ${expectedCanonical}`);
    }

    if (routes) {
      const listed = routes.includes(expectedCanonical);
      if (contract.noindex && listed) errors.push(`${route}: noindex route must stay out of sitemap`);
      if (!contract.noindex && !listed) errors.push(`${route}: indexed route missing from sitemap`);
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
  const errors = process.argv.includes("--stdin")
    ? checkPageMetadata(await readStdin())
    : checkRepository();
  if (errors.length) {
    console.error(errors.map(error => `- ${error}`).join("\n"));
    process.exitCode = 1;
  } else {
    console.log("AGMP page metadata and sitemap contracts passed");
  }
}
