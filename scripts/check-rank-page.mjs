import { rankPageInput } from "../src/lib/lead-attribution.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const page = readFileSync(new URL("../src/app/rank/page.tsx", import.meta.url), "utf8");
const visual = readFileSync(new URL("../src/components/RankVisual.tsx", import.meta.url), "utf8");

for (const required of [
  'robots: { index: false, follow: true }',
  'alternates: { canonical: "/rank" }',
  'import { breadcrumbs, jsonLdScript, websiteRef } from "@/lib/schema";',
  '"@type": "WebPage"',
  'isPartOf: websiteRef',
  'breadcrumbs([{ name: "Local search position", path: "/rank" }])',
  'type="application/ld+json"',
  'dangerouslySetInnerHTML={jsonLdScript(schema)}',
  'className="brand-title mt-4"',
  "One listing and your wider",
  "Evidence sets priorities",
  "The free audit checks your Google Business Profile and local",
  "Google Maps rankings",
  "no obligation to purchase a service",
]) {
  assert.ok(page.includes(required), `missing rank-page contract: ${required}`);
}

for (const unsupported of [
  "what that position actually costs in booked jobs",
  "most valuable spot in local search",
  "where most of the searching happens",
  "whoever shows up there gets the call",
  "The first shop that shows up and answers usually books the job",
  "The chains outspend you",
  "Ranking isn't luck",
  "Takes about a minute",
  "reads these personally",
  "Where the calls go",
  "In the money",
  "A competitor",
  "almost never scroll past the top three",
  "competing for the leftovers",
]) {
  assert.ok(!page.includes(unsupported) && !visual.includes(unsupported), `unsupported claim: ${unsupported}`);
}

assert.ok(page.indexOf("const schema =") < page.indexOf("export default async function RankPage"));
assert.match(page, /RankVisual rank=\{rank\} total=\{total\} city=\{city\} shop=\{shop\}/);
assert.match(page, /rankPageInput\(await searchParams\)/);
assert.equal([...page.matchAll(/<Button href=\{auditHref\}/g)].length, 2);
for (const variable of ["heading", "position", "count", "caption", "shop"]) {
  assert.equal(visual.split(`{${variable}}`).length - 1, 1, `visual renders ${variable} once`);
}
for (const variable of ["count", "caption", "shop"]) {
  assert.match(visual, new RegExp(`\\{${variable} &&`));
}
assert.equal([...visual.matchAll(/\[overflow-wrap:anywhere\]/g)].length, 2);

assert.match(page, /import \{ rankPageInput, type RankSearchParams \} from "@\/lib\/lead-attribution"/);
const mobile = readFileSync(new URL("../src/components/MobileCtaBar.tsx", import.meta.url), "utf8");
assert.match(mobile, /pathname === "\/rank" \|\| pathname === "\/rank\/"/);
assert.match(mobile, /href=\{rankAuditHref\(query\)\}/);

const shared = readFileSync(new URL("../src/components/AuditLink.tsx", import.meta.url), "utf8");
assert.match(shared, /rankAuditHref\(query\)/);
assert.match(shared, /pathname === "\/rank" \|\| pathname === "\/rank\/"/);
for (const [name, count] of [["Navbar", 2], ["Footer", 1]]) {
  const source = readFileSync(new URL(`../src/components/${name}.tsx`, import.meta.url), "utf8");
  assert.equal(source.match(/<AuditLink\b/g)?.length, count);
  assert.doesNotMatch(source, /href="\/audit"/);
}
const prelude = visual.replaceAll("\r\n", "\n").match(/^}\) \{\n([^]*?)\n  return \(/m)?.[1];
assert.ok(prelude, "missing visual fixture source");

const fixture = `
  const { rank, total, city, shop } = input;
  ${prelude}
  JSON.stringify({ input, visual: { heading, position, count, caption, shop } });
`;

function check(params, expectedInput, expectedVisual) {
  const result = JSON.parse(runInNewContext(fixture, { input: rankPageInput(params) }, {
    timeout: 100,
    codeGeneration: { strings: false, wasm: false },
  }));
  const { auditHref, ...fields } = result.input;
  assert.deepEqual(fields, expectedInput, "normalized route input");
  assert.deepEqual(result.visual, expectedVisual, "directory position display");

  const url = new URL(auditHref, "https://fixture.example");
  assert.equal(url.origin, "https://fixture.example");
  assert.equal(url.pathname, "/audit");
  assert.equal(url.hash, "");
  const expected = {
    utm_source: "windshieldrepairhq",
    utm_medium: "referral",
    utm_campaign: "rank-reveal",
  };
  if (fields.rank !== undefined) {
    expected.utm_term = expected.rank = String(fields.rank);
  }
  if (fields.city !== undefined) {
    expected.utm_content = expected.city = fields.city;
  }
  assert.deepEqual([...url.searchParams].sort(), Object.entries(expected).sort());
}

const unavailable = {
  heading: "Directory position",
  position: "Position unavailable",
};
const supplied = "This directory position was supplied by Windshield Repair HQ.";

check({}, {}, unavailable);
check({ of: "14" }, {}, unavailable);
check({ rank: "7", of: "6" }, { rank: 7 }, {
  heading: "Directory position", position: "#7", caption: supplied,
});
for (const value of [undefined, "", "0", "-1", "+1", "01", "1000", " 7", "7 ", "7\n",
  "7x", "1.8", "1e2", "0x7", "７", ["7"], ["7", "8"]]) {
  check({ rank: value, of: "30" }, {}, unavailable);
  check({ rank: "7", of: value }, { rank: 7 }, {
    heading: "Directory position", position: "#7", caption: supplied,
  });
}

check({ rank: "1", of: "1" }, { rank: 1, total: 1 }, {
  heading: "Directory position",
  position: "#1",
  count: "of 1 listing",
  caption: supplied,
});

for (const [rank, total] of [[1, 2], [3, 12], [4, 8], [999, 999]]) {
  check({ rank: String(rank), of: String(total) }, { rank, total }, {
    heading: "Directory position",
    position: `#${rank}`,
    count: `of ${total} listings`,
    caption: supplied,
  });
}

const city = "A&B + Montréal #1?utm_source=other " + "c".repeat(60);
const shop = "s".repeat(80);
check({
  rank: "7", of: "32", city: [`  ${city}  `, "Second"], shop: `  ${shop}  `,
  utm_source: "replacement", utm_campaign: "replacement",
}, { rank: 7, total: 32, city: city.slice(0, 60), shop: shop.slice(0, 60) }, {
  heading: `Directory position in ${city.slice(0, 60)}`,
  position: "#7",
  count: "of 32 listings",
  caption: supplied,
  shop: shop.slice(0, 60),
});
check({ rank: ["7", "8"], city: "  Denver  ", shop: " " }, { city: "Denver" }, {
  ...unavailable,
  heading: "Directory position in Denver",
});

console.log("rank page contract: pass");
