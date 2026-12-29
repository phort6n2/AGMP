// Offline source-level theme regressions; no browser, credentials or fetch.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const css = readFileSync(new URL("../src/components/AgencyProofStats.module.css", import.meta.url), "utf8");
const component = readFileSync(new URL("../src/components/AgencyProofStats.tsx", import.meta.url), "utf8");
const scope = ":global(.shopHome) .root";
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]+)\}/g)].flatMap(
  ([, selectors, declarations]) => selectors.split(",").map(selector => [
    selector.trim(),
    Object.fromEntries([...declarations.matchAll(/([\w-]+):\s*([^;]+);/g)].map(([, key, value]) => [key, value.trim()])),
  ]),
);
const rule = (suffix = "") => {
  const match = rules.find(([selector]) => selector === scope + suffix);
  assert.ok(match, "missing scoped rule: " + suffix);
  return match[1];
};
const luminance = hex => {
  const h = hex.slice(1);
  const normalized = h.length === 3 ? h.split("").map(c => c.repeat(2)).join("") : h;
  assert.match(normalized, /^[0-9a-f]{6}$/i);
  const [r, g, b] = normalized.match(/../g).map(c => {
    const v = parseInt(c, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

test("light theme hooks are scoped to this component inside the redesigned homepage", () => {
  assert.ok(rules.length > 0);
  for (const [selector] of rules) assert.ok(selector.startsWith(scope), selector);
  for (const key of ["root", "container", "panel", "card", "cta", "metricLabel", "metricValue", "metricText"]) {
    assert.ok(component.includes("styles." + key), key);
    if (key !== "root") rule(" ." + key);
  }
  assert.match(component, /bg-ink-850/);
  assert.match(component, /bg-ink-900/);
  assert.match(component, /aria-labelledby="agency-proof-heading"/);
  assert.equal(rule(" .cta")["min-height"], "44px");
  assert.match(rule(" .cta:focus-visible").outline, /^3px solid /);
});

test("the current ShopFloor homepage places the stats once between tracking and directory proof", () => {
  const page = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  const homeCss = readFileSync(new URL("../src/app/shop-home.css", import.meta.url), "utf8");
  assert.match(page, /import \{ AgencyProofStats \} from "@\/components\/AgencyProofStats";/);
  assert.match(page, /<div className="shopHome">\s*<ShopFloor\s*\/>/);
  assert.equal([...page.matchAll(/<AgencyProofStats\s*\/>/g)].length, 1);
  assert.match(page, /<section className="deep trackingStory">(?:(?!<\/section>)[\s\S])*<\/section>\s*<AgencyProofStats\s*\/>\s*<section className="wrap split">\s*<div>\s*<small>Windshield Repair HQ<\/small>/);
  assert.match(homeCss, /\.shopHome\s*\{[^}]*color-scheme:\s*light/);
  assert.equal(rule()["padding-block"], "clamp(40px, 6vw, 84px) 0");
});

test("eligible-stat text colors meet 4.5:1 on the light surfaces", () => {
  const panel = rule(" .panel").background;
  const card = rule(" .card").background;
  for (const selector of [" h2", " p"]) {
    for (const bg of [panel, card]) assert.ok(contrast(rule(selector).color, bg) >= 4.5, selector);
  }
  for (const selector of [" .metricLabel", " .metricValue", " .metricText"]) {
    assert.ok(contrast(rule(selector).color, card) >= 4.5, selector);
  }
  for (const suffix of [" .cta", " .cta:hover"]) {
    const { color, background } = rule(suffix);
    assert.ok(contrast(color, background) >= 4.5, suffix);
  }
  // The redesign's paragraph color must not be applied on the dark card.
  assert.ok(contrast(rule(" p").color, "#0f1424") < 4.5);
});

test("disabled stats return before reading the snapshot", () => {
  assert.match(component, /async function AgencyProofStats\(\)\s*\{\s*(?:\/\/[^\n]*\s*)?if \(!AGENCY_STATS_READY\) return null;\s*const snapshot = await readAgencyStats\(/);
});

test("dark homepage text meets 4.5:1 against the panel and metric cards", () => {
  const globals = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const colors = new Map([...globals.matchAll(/--color-([\w-]+):\s*(#[\da-f]+);/gi)]
    .map(([, name, hex]) => [name, hex]));
  colors.set("white", "#fff");
  const backgrounds = new Set([...component.matchAll(/\bbg-([\w-]+)/g)].map(m => m[1]));
  const foregrounds = new Set([...component.matchAll(/\btext-([\w-]+)/g)]
    .map(m => m[1]).filter(name => colors.has(name)));
  assert.deepEqual(backgrounds, new Set(["ink-850", "ink-900"]));
  assert.deepEqual(foregrounds, new Set(["white", "ink-100", "ink-200", "glass-200"]));
  for (const bg of backgrounds) {
    for (const fg of foregrounds) {
      assert.ok(contrast(colors.get(fg), colors.get(bg)) >= 4.5, fg + " on " + bg);
    }
  }
});

test("an unavailable snapshot hides the whole section, including its audit link", () => {
  assert.match(component, /const snapshot = await readAgencyStats\([^\n]+\);\s*if \(!snapshot\) return null;\s*return \(\s*<section/);
  assert.doesNotMatch(component, /figures are currently unavailable/i);
});
