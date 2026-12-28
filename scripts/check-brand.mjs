// Inspect the prerendered pages, including newly added routes. No requests.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = ".next/server/app";
const files = readdirSync(root, { recursive: true }).filter(f => f.endsWith(".html"));
assert(files.includes("index.html"), "Run next build before checking the brand");
const png = readFileSync("public/agmp-share.png");
assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
const css = readFileSync("src/app/globals.css", "utf8");
for (const token of ["navy: #0b182c", "action: #ff783b", "paper: #fcfaf5", "shop: #101f36", "rust: #a44012"]) {
  assert(css.includes("--color-" + token), "Review palette change against docs/brand • " + token);
}
for (const file of files) {
  const html = readFileSync(join(root, file), "utf8");
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";
  assert.equal((main.match(/<h1\b/g) || []).length, 1, file + " needs one headline");
  const intro = main.split("</h1>")[0];
  assert.match(intro, /class="[^"]*\b(shopFloor|sg-hero|shop-intro|brand-title|jobTool)\b/, file + " needs a brand header");
  for (const tag of ["og:image", "twitter:image"]) {
    assert(html.includes('"' + tag + '" content="https://'), file + " missing " + tag);
  }
}
console.log("AGMP • checked " + files.length + " static pages, palette and preview dimensions.");
