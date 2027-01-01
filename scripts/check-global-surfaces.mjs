import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const readSource = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const notFound = readSource("src/app/not-found.tsx");
for (const destination of ["/audit", "/", "/services", "/framework", "/platform"]) {
  assert.ok(
    notFound.includes(`href: "${destination}"`) || notFound.includes(`href="${destination}"`),
    `404 page is missing ${destination}`,
  );
}
assert.match(notFound, /<nav\s+aria-label="Helpful pages"/);
assert.equal(notFound.match(/<h1\b/g)?.length, 1, "404 page needs a single main heading");
assert.match(notFound, /<h1 className="brand-title [^"]*\btext-shop\b/);
assert.match(notFound, /\bshop-label text-rust!">404/);
assert.match(notFound, /<p className="[^"]*\btext-copy\b/);
assert.match(notFound, /\bfont-display [^"]*\btext-shop\b[^"]*">\{title\}/);
assert.match(notFound, /\btext-copy\b[^"]*"\s*>\s*\{description\}/);
assert.doesNotMatch(
  notFound,
  /\b(?:bg-grid|bg-radial-glow|glass-card|text-white|text-(?:glass|ink)-\d+|hover:(?:-?translate|scale))\b/,
  "404 recovery needs the light brand palette and stationary links",
);
assert.doesNotMatch(notFound, /your next batch/i, "404 page must not promise future jobs");
for (const utility of ["solid", "2", "offset-4", "rust"]) {
  assert.ok(
    notFound.includes(`focus-visible:outline-${utility}!`),
    `404 keyboard outline is missing ${utility}`,
  );
}
for (const href of ["/audit", "/"]) {
  assert.ok(
    notFound.match(/<Button\b[^>]+>/g)?.some(
      (button) => button.includes(`href="${href}"`) && button.includes("className={recoveryFocus}"),
    ),
    `404 link to ${href} must use the keyboard outline`,
  );
}
assert.match(notFound, /<Link\s+key=\{href\}\s+href=\{href\}\s+className=\{[^>]*\$\{recoveryFocus\}/);

const brand = readSource("src/lib/brand.ts");
assert.match(brand, /url:\s*"\/agmp-share\.png"/);
assert.match(brand, /width:\s*1200\b/);
assert.match(brand, /height:\s*630\b/);
assert.match(brand, /alt:\s*"Auto Glass Marketing Pros[^"]*Auto glass marketing for the jobs you want\./);

const shareImage = readSource("src/app/opengraph-image.tsx");
assert.match(shareImage, /import\s+\{\s*brandImage\s*\}\s+from\s+"@\/lib\/brand"/);
assert.match(shareImage, /export const alt = brandImage\.alt/);
assert.match(
  shareImage,
  /export const size = \{\s*width:\s*brandImage\.width,\s*height:\s*brandImage\.height\s*\}/,
);
assert.match(shareImage, /export const contentType = "image\/png"/);
assert.match(shareImage, /readFile\(join\(process\.cwd\(\), "public", "agmp-share\.png"\)\)/);
assert.match(shareImage, /new Response\(new Uint8Array\(file\), \{ headers: \{ "Content-Type": contentType \} \}\)/);

const layout = readSource("src/app/layout.tsx");
for (const section of ["openGraph", "twitter"]) {
  assert.match(layout, new RegExp(`${section}:\\s*\\{\\s*images:\\s*\\[brandImage\\]`));
}

if (process.argv.includes("--source-only")) {
  console.log("Global 404 and social-sharing source checks passed. PNG file check skipped.");
} else {
  const png = readFileSync(new URL("../public/agmp-share.png", import.meta.url));
  assert.deepEqual(png.subarray(0, 8), Buffer.from("89504e470d0a1a0a", "hex"));
  assert.equal(png.readUInt32BE(8), 13, "PNG must start with a standard IHDR chunk");
  assert.equal(png.toString("ascii", 12, 16), "IHDR");
  assert.equal(png.readUInt32BE(16), 1200, "PNG must be 1200px wide");
  assert.equal(png.readUInt32BE(20), 630, "PNG must be 630px tall");
  console.log("Global 404 and social-sharing checks passed.");
}
