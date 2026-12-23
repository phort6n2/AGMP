import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const page = readFileSync("src/app/framework/page.tsx", "utf8");
const model = readFileSync("src/lib/framework.ts", "utf8");
const journey = readFileSync("src/components/framework/StageJourney.tsx", "utf8");
const source = page + "\n" + model + "\n" + journey;

test("framework preserves the four stage contract and owner paths", () => {
  for (const expected of [
    'name: "Invisible"',
    'name: "Visible"',
    'name: "Growing"',
    'name: "Dominant"',
    'href="/audit"',
    '"@type": "FAQPage"',
    '"@type": "BreadcrumbList"',
  ]) {
    assert.ok(source.includes(expected), `missing ${expected}`);
  }
});

test("framework avoids unsupported universal and timing claims", () => {
  for (const unsupported of [
    "Every auto glass shop sits at one of four stages",
    "most shop marketing fails",
    "overwhelming majority",
    "about ninety seconds",
    "4:47pm",
    "4:52",
    "Most shops are losing jobs to at least three",
    "Predictable booked jobs",
    "A shop at the Invisible stage usually shouldn't be running ads",
  ]) {
    assert.equal(source.includes(unsupported), false, `found ${unsupported}`);
  }
});

test("framework labels diagnosis and measurement boundaries", () => {
  assert.match(page, /A shop can resemble more than one stage/);
  assert.match(page, /Calls and forms measure opportunities/);
  assert.match(model, /shop-recorded repair, replacement, calibration, and fleet outcomes/);
  assert.match(model, /Opportunities separated from shop-marked outcomes/);
  assert.match(journey, /Broader, measured demand/);
});
