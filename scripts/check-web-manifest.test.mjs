import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { checkManifestSource, checkRepository } from "./check-web-manifest.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const manifestSource = readFileSync(`${ROOT}/src/app/manifest.ts`, "utf8");
function errorsFor(source) {
  return checkManifestSource(source);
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
  const errors = errorsFor(manifestSource.replace('theme_color: "#0a0e1a"', 'theme_color: "#ffffff"'));
  assert.ok(errors.includes("theme_color must match background_color"));
});

test("rejects a missing generated icon", () => {
  const errors = errorsFor(manifestSource.replace('/icon.png', '/missing.png'));
  assert.ok(errors.includes("Manifest must use the generated AGMP icon"));
});
