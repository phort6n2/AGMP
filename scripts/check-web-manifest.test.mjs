import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { checkManifestSource, checkRepository, pngDimensions } from "./check-web-manifest.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const manifestSource = readFileSync(`${ROOT}/src/app/manifest.ts`, "utf8");
const icon = readFileSync(`${ROOT}/src/app/icon.png`);
function errorsFor(source) {
  return checkManifestSource(source, pngDimensions(icon));
}

function mutate(original, replacement) {
  const source = manifestSource.replace(original, replacement);
  assert.notEqual(source, manifestSource);
  return errorsFor(source);
}

test("current repository manifest satisfies the contract", () => {
  assert.deepEqual(checkRepository(ROOT), []);
});

test("rejects a duplicated display name that can drift from site identity", () => {
  const errors = errorsFor(manifestSource.replace("name: site.name", 'name: "Auto Glass Marketing Pros"'));
  assert.ok(errors.includes("name must come from site.name"));
});

test("rejects a non-root launch URL", () => {
  const errors = errorsFor(manifestSource.replace('start_url: "/"', 'start_url: "/audit"'));
  assert.ok(errors.includes("start_url must be the site root"));
});

test("rejects an invalid display mode", () => {
  const errors = errorsFor(manifestSource.replace('display: "standalone"', 'display: "fullscreen"'));
  assert.ok(errors.includes("display must be standalone"));
});

test("rejects theme drift from the launch background", () => {
  const errors = errorsFor(manifestSource.replace('theme_color: "#0b182c"', 'theme_color: "#ffffff"'));
  assert.ok(errors.includes("theme_color must use AGMP navy"));
});

test("rejects a missing generated icon", () => {
  const errors = errorsFor(manifestSource.replace('/icon.png', '/missing.png'));
  assert.ok(errors.includes("Manifest must use the generated AGMP icon"));
});

test("rejects a compound launch URL even when the first literal is root", () => {
  assert.ok(mutate('start_url: "/"', 'start_url: "/" + "audit"')
    .includes("start_url must be the site root"));
});

test("rejects duplicate launch URL properties", () => {
  assert.ok(mutate('start_url: "/"', 'start_url: "/", start_url: "/audit"')
    .includes("Manifest must directly return a static object with unique properties"));
});

test("requires the declared size to match the repository PNG", () => {
  assert.equal(pngDimensions(icon), "512x512");
  const resized = Buffer.from(icon);
  resized.writeUInt32BE(128, 16);
  assert.ok(checkManifestSource(manifestSource, pngDimensions(resized))
    .includes("Generated icon sizes must match the PNG dimensions"));
  assert.ok(mutate('sizes: "512x512"', 'sizes: "any"')
    .includes("Generated icon sizes must match the PNG dimensions"));
  assert.equal(pngDimensions(Buffer.alloc(33)), null);
});

test("rejects two matching colors when they drift from AGMP navy", () => {
  const source = manifestSource.replaceAll("#0b182c", "#abcdef");
  assert.notEqual(source, manifestSource);
  const errors = errorsFor(source);
  assert.ok(errors.includes("background_color must use AGMP navy"));
  assert.ok(errors.includes("theme_color must use AGMP navy"));
});
