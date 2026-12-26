// After a fresh Next production build, run from the repo root with
// node scripts/check-redirect-destinations.mjs
// This checks AGMP's unconditional, permanent, literal page redirects offline.
// It cannot verify HTTP responses, middleware or production deployment.
// Runtime CMS article slugs are visible only when the build's manifests include
// them, so this check cannot protect or validate CMS paths absent at build time.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

function builtPaths(appPaths, prerender) {
  const templates = new Set(
    Object.entries(appPaths)
      .filter(([key, route]) => key.endsWith("/page") && !route.startsWith("/_"))
      .map(([, route]) => route),
  );
  // Include fixed paths even if rendered on demand. For dynamic pages,
  // only a concrete generated URL counts, never the slug template alone.
  const pages = new Set([...templates].filter(path => !path.includes("[")));
  // Redirects must not hide a page or a route handler. Route handlers still
  // are not valid page destinations, so keep this set separate from pages.
  const applicationPaths = new Set(
    Object.values(appPaths).filter(path => !path.startsWith("/_") && !path.includes("[")),
  );
  for (const [path, entry] of Object.entries(prerender.routes)) {
    if (templates.has(entry.srcRoute)) {
      pages.add(path);
      applicationPaths.add(path);
    }
  }
  for (const path of prerender.notFoundRoutes ?? []) {
    pages.delete(path);
    applicationPaths.delete(path);
  }
  return { pages, applicationPaths };
}

const literal = path => typeof path === "string" && /^\/(?:[\w-]+(?:\/[\w-]+)*)?$/.test(path);

export function checkRedirects(redirects, appPaths, prerender) {
  const { pages, applicationPaths } = builtPaths(appPaths, prerender);
  const rules = redirects.filter(rule => !rule.internal);
  const sources = new Set();
  const errors = [];
  if (!rules.length) errors.push("No site redirects found");

  for (const { source, statusCode, has, missing } of rules) {
    if (!literal(source) || has?.length || missing?.length) {
      errors.push(`Unsupported source or condition: ${source}`);
      continue;
    }
    if (![301, 308].includes(statusCode)) errors.push(`${source} is not permanent`);
    // Next matches custom redirects case-insensitively by default.
    const key = source.toLowerCase();
    if (sources.has(key)) errors.push(`Duplicate source: ${source}`);
    sources.add(key);
  }
  for (const path of applicationPaths) {
    if (sources.has(path.toLowerCase())) errors.push(`Redirect masks application path: ${path}`);
  }
  for (const { source, destination } of rules) {
    if (!literal(destination)) {
      errors.push(`${source} has an unsupported destination: ${destination}`);
    } else if (sources.has(destination.toLowerCase())) {
      errors.push(`Chain or loop: ${source} -> ${destination}`);
    } else if (!pages.has(destination)) {
      errors.push(`${source} has no built page at ${destination}`);
    }
  }
  return { count: rules.length, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const manifest = name => JSON.parse(readFileSync(`.next/${name}-manifest.json`, "utf8"));
  const { count, errors } = checkRedirects(
    manifest("routes").redirects,
    manifest("app-path-routes"),
    manifest("prerender"),
  );
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else {
    console.log(`Checked ${count} permanent redirects to built pages.`);
  }
}
