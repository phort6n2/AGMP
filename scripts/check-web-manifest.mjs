import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

function property(source, name) {
  const match = source.match(new RegExp(`\\b${name}\\s*:\\s*(["'][^"']*["']|site\\.[A-Za-z]+)`));
  return match?.[1] ?? null;
}

function literal(value) {
  return value?.slice(1, -1) ?? null;
}

export function checkManifestSource(manifestSource) {
  const errors = [];

  if (!/import\s+\{\s*site\s*\}\s+from\s+["']@\/lib\/site["']/.test(manifestSource)) {
    errors.push("Manifest must import the shared site identity");
  }

  for (const [key, expected] of [
    ["name", "site.name"],
    ["short_name", "site.shortName"],
    ["description", "site.description"],
  ]) {
    if (property(manifestSource, key) !== expected) {
      errors.push(`${key} must come from ${expected}`);
    }
  }

  if (literal(property(manifestSource, "start_url")) !== "/") {
    errors.push("start_url must be the site root");
  }
  if (literal(property(manifestSource, "scope")) !== "/") {
    errors.push("scope must be the site root");
  }
  if (literal(property(manifestSource, "display")) !== "standalone") {
    errors.push("display must be standalone");
  }

  const background = literal(property(manifestSource, "background_color"));
  const theme = literal(property(manifestSource, "theme_color"));
  if (!/^#[0-9a-f]{6}$/i.test(background ?? "")) {
    errors.push("background_color must be a six-digit hex color");
  }
  if (theme !== background) {
    errors.push("theme_color must match background_color");
  }

  if (!/\bsrc\s*:\s*["']\/icon\.png["']/.test(manifestSource)) {
    errors.push("Manifest must use the generated AGMP icon");
  }
  if (!/\bsizes\s*:\s*["']any["']/.test(manifestSource)) {
    errors.push("Generated icon must declare sizes any");
  }
  if (!/\btype\s*:\s*["']image\/png["']/.test(manifestSource)) {
    errors.push("Generated icon must declare image/png");
  }

  return errors;
}

export function checkRepository(root = ROOT) {
  return checkManifestSource(readFileSync(`${root}/src/app/manifest.ts`, "utf8"));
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
