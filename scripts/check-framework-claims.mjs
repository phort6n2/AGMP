import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const page = readFileSync("src/app/framework/page.tsx", "utf8");
const model = readFileSync("src/lib/framework.ts", "utf8");
const journey = readFileSync("src/components/framework/StageJourney.tsx", "utf8");
const source = page + "\n" + model + "\n" + journey;

test("framework preserves the four stage contract and owner paths", () => {
  const stageDefinitions = model.match(/export const frameworkStages\b[\s\S]*?^\];/m);
  assert.ok(stageDefinitions, "missing framework stages");
  const anchors = Array.from(
    stageDefinitions[0].matchAll(/^\s*name:\s*"([^"]+)"/gm),
    ([, name]) => name.toLowerCase(),
  );
  assert.equal(new Set(anchors).size, anchors.length, "stage anchors must be unique");
  assert.deepEqual(anchors, ["invisible", "visible", "growing", "dominant"]);
  assert.match(page, /frameworkStages\.map\(\(stage, index\) => \(\s*<article\b[^>]*?\bid=\{stage\.name\.toLowerCase\(\)\}/);

  for (const expected of [
    'href="/audit"',
    '"@type": "Article"',
    '"@type": "FAQPage"',
    '"@type": "BreadcrumbList"',
  ]) {
    assert.ok(source.includes(expected), `missing ${expected}`);
  }
});

test("framework avoids unsupported universal and timing claims", () => {
  const copy = source.toLowerCase().replaceAll("&apos;", "'").replace(/\s+/g, " ");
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
    "One constraint governs each stage",
    "This is the sequence regardless of which stage",
    "tells you exactly where you sit",
  ]) {
    assert.ok(!copy.includes(unsupported.toLowerCase()), `found ${unsupported}`);
  }
});

test("framework labels diagnosis and measurement boundaries", () => {
  assert.match(page, /A shop can resemble more than one stage/);
  assert.match(page, /Calls and forms measure opportunities/);
  assert.match(model, /shop-recorded repair, replacement, calibration, and fleet outcomes/);
  assert.match(model, /Opportunities separated from shop-marked outcomes/);
  assert.match(journey, /Broader, measured demand/);
});

test("framework limits the free audit to Google Business Profile and local map rankings", () => {
  assert.match(
    page,
    /<PageHeader\b[\s\S]*?subtitle="[^"]*The free audit checks your Google Business Profile and local map rankings and can point to where to start\."/,
  );
  assert.match(page, /<Button href="\/audit"[^>]*>\s*Get a free audit\s*<\/Button>/);
  assert.match(
    page,
    /<CtaBand\s+title="[^"]+"\s+subtitle="Start with a free check of your Google Business Profile and local map rankings\. Use what you learn to decide where to look next\."/,
  );
  assert.match(
    model,
    /q: "How do I know which stage my shop is in\?",\s*a: "The free audit checks your Google Business Profile and local map rankings and can suggest where to look first\. To confirm which stage fits and what to fix first, review the shop's calls, texts, form submissions, and recorded job outcomes alongside the visibility findings\."/,
  );
});

test("visible FAQs and FAQ schema use the same questions and answers", () => {
  assert.match(
    page,
    /"@type": "FAQPage",\s*mainEntity: frameworkFaqs\.map\(\((\w+)\) => \(\{\s*"@type": "Question",\s*name: \1\.q,\s*acceptedAnswer: \{ "@type": "Answer", text: \1\.a \}/,
  );
  assert.match(
    page,
    /frameworkFaqs\.map\(\((\w+)\) => \(\s*<details\b[\s\S]*?<summary\b[^>]*>\s*\{\1\.q\}[\s\S]*?<p\b[^>]*>\{\1\.a\}<\/p>/,
  );
  assert.match(page, /type="application\/ld\+json"\s+dangerouslySetInnerHTML=\{\{ __html: JSON\.stringify\(jsonLd\) \}\}/);
});

test("the diagnosis relies on shop evidence to confirm inquiry losses", () => {
  assert.match(
    page,
    /eyebrow="The diagnosis"[\s\S]*?subtitle="[^"]*The audit can point to visibility issues\. To confirm where inquiries are lost, review the shop's calls, texts, form submissions, and recorded job outcomes\."/,
  );
  assert.doesNotMatch(page, /(?:the )?audit (?:confirms the fit|verifies which ones apply)/i);
});

test("framework retains the shared social preview and readable stage styling", () => {
  assert.match(page, /import \{ brandImage \} from "@\/lib\/brand"/);
  assert.match(page, /openGraph:\s*\{[^}]*?images:\s*\[brandImage\]/);
  assert.match(page, /<h2\b[^>]*\btext-shop\b[^>]*>\s*Different constraints[\s\S]*?<span className="text-gradient-amber">order of work<\/span>/);
  assert.match(page, /<span className="text-shop">next<\/span>/);
  assert.match(page, /\bid=\{stage\.name\.toLowerCase\(\)\}\s*className=\{`[^"]*?\bglass-card\b/);
  for (const label of [/This stage may fit if…/, /Questions to investigate/]) {
    assert.match(page, new RegExp(`<h4\\b[^>]*\\btext-copy\\b[^>]*>\\s*${label.source}`));
  }
  assert.match(page, /stage\.symptoms\.map\([\s\S]*?<li\b[^>]*>\s*<span\b[^>]*\bbg-rust\b/);
});

test("framework cards and FAQs use readable text colors on light surfaces", () => {
  for (const [tag, color, binding] of [
    ["h3", "text-shop", "p.title"],
    ["p", "text-copy", "p.body"],
    ["h3", "text-shop", "stage.name"],
    ["p", "text-copy", "stage.headline"],
    ["h3", "text-shop", "t.title"],
    ["p", "text-copy", "t.body"],
    ["summary", "text-shop", "faq.q"],
    ["p", "text-copy", "faq.a"],
  ]) {
    const expression = binding.replace(".", "\\.");
    assert.match(page, new RegExp(`<${tag}\\b[^>]*\\b${color}\\b[^>]*>\\s*\\{${expression}\\}`));
  }
});

test("the illustrated journey links every stage on one responsive route", () => {
  const css = readFileSync("src/components/framework/StageJourney.module.css", "utf8");
  assert.match(journey, /<nav\b[^>]*aria-label="Framework stages">[\s\S]*?<ol className=\{styles.route\}>/);
  assert.match(journey, /frameworkStages\.map\(\(stage\) => \(\s*<li key=\{stage.n\}>\s*<a href=\{"#" \+ stage.name.toLowerCase\(\)\}/);
  assert.match(journey, /<svg\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?scenes\[stage.name/);
  for (const name of ["Invisible", "Visible", "Growing", "Dominant"]) {
    assert.ok(journey.includes(name + ": ("), "missing scene for " + name);
  }
  assert.match(journey, /<span className=\{styles.number\}>\{stage.n\}<\/span>/);
  assert.match(journey, /<h3>\{stage.name\} <span aria-hidden="true">→<\/span><\/h3>/);
  assert.match(journey, /<p>\{stage.headline\}<\/p>/);
  assert.match(journey, /<span>Referral-dependent<\/span>\s*<span>Broader, measured demand<\/span>/);
  assert.match(css, /\.journey\s*\{[^}]*background: var\(--color-navy\);\s*color: white;/);
  assert.match(css, /\.copy p\s*\{[^}]*color: var\(--color-rule\)/);
  assert.match(css, /\.stop:focus-visible\s*\{[^}]*outline: 3px solid var\(--color-glass-300\)/);
  assert.match(css, /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(max-width: 63.999rem\)[\s\S]*?grid-template-columns: minmax\(0, 1fr\);[\s\S]*?\.stop::before\s*\{[^}]*width: 3px;\s*height: 100%;/);
});
