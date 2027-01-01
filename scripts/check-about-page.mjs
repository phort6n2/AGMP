import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = readFileSync("src/app/about/page.tsx", "utf8");

test("about page keeps its owner paths and structured identity", () => {
  for (const expected of [
    '"@type": "AboutPage"',
    "breadcrumbs([{ name: \"About\", path: \"/about\" }])",
    '<Button href="/audit"',
    'mainEntity: { "@id": FOUNDER_ID }',
  ]) {
    assert.ok(source.includes(expected), `missing ${expected}`);
  }
});

test("about page lets the root layout add the brand to its title", () => {
  assert.match(source, /export const metadata: Metadata = \{\s*title: "About",/);
});

test("about page keeps its branded Open Graph image and title", () => {
  assert.match(source, /import \{ brandImage \} from "@\/lib\/brand";/);
  const openGraph = source.match(/\bopenGraph: \{([\s\S]*?)^  \},/m)?.[1];
  assert.ok(openGraph, "missing Open Graph metadata");
  assert.match(openGraph, /images: \[brandImage\]/);
  assert.match(openGraph, /title: "About Auto Glass Marketing Pros"/);
});

test("founder contact shows the callout phone number and links to the audit", () => {
  const founder = source.match(/<Eyebrow>Founder-led<\/Eyebrow>[\s\S]*?<\/section>/)?.[0];
  assert.ok(founder, "missing founder section");
  assert.match(founder, /<a\s+href=\{site\.smsHref\}[^>]*\bmin-h-12\b[^>]*>[\s\S]*?Text \{site\.owner\.split\(" "\)\[0\]\} at \{site\.phone\}\s*<\/a>/);
  assert.match(founder, /<Link\s+href="\/audit"[^>]*\bmin-h-12\b[^>]*>\s*See what the free audit covers/);
  assert.match(founder, /\{site\.owner\} · Founder, \{site\.name\}/);
});

test("the founder describes the same first step as the audit page", () => {
  const auditSource = readFileSync("src/app/audit/page.tsx", "utf8");
  const auditSteps = auditSource.match(/const steps = \[([\s\S]*?)^\];/m)?.[1];
  assert.ok(auditSteps, "missing audit steps");
  assert.match(auditSteps, /^\s*\{\s*n: "01",\s*title: "Get your free marketing audit",\s*body: "We check your Google Business Profile and local map rankings to see where nearby drivers can find your shop\.",\s*\},\s*\{\s*n: "02",\s*title: "Talk it through on a strategy call"/);
  assert.match(auditSteps, /n: "03",\s*title: "Receive your custom growth plan"/);

  const founder = source.match(/<Eyebrow>Founder-led<\/Eyebrow>[\s\S]*?<\/section>/)?.[0];
  assert.ok(founder, "missing founder section");
  const [intro, review] = [...founder.matchAll(/<p>([\s\S]*?)<\/p>/g)]
    .map(([, copy]) => copy.replace(/\s+/g, " ").trim());
  assert.match(intro, /The free audit checks your Google Business Profile and local map rankings to see where nearby drivers can find your shop\.$/);
  assert.doesNotMatch(intro, /\b(?:website|ads|advertising|follow-up)\b/i);
  assert.match(review, /^After the audit, we can walk through the findings on a strategy call\. If you share details or give us access where needed, we can also review your website, ads and follow-up\./);
});

test("the approach renders its labels and framework link", () => {
  assert.match(source, /href: "\/framework",\s*linkLabel: "See the Auto Glass Marketing Framework"/);
  assert.match(source, /\{approach\.map\(\(item\) =>/);
  assert.match(source, /\{item\.label\}/);
  assert.match(source, /<Link\s+href=\{item\.href\}[^>]*\bmin-h-11\b[^>]*>\s*\{item\.linkLabel\}/);
  assert.match(source, /\{principles\.map\(\(item\) =>/);
  assert.doesNotMatch(source, /\b(?:timeline|values)\.map\b|\{[tv]\.(?:year|title|body|href|icon)\b/);
});

test("headings and cards use the light palette in the body sections", () => {
  const body = source.slice(source.indexOf("</PageHeader>"), source.indexOf('<section aria-labelledby="about-audit-heading"'));
  assert.ok(body.length, "missing light body sections");
  assert.doesNotMatch(body, /className="[^"]*\b(?:text-white|text-(?:ink|glass)-\d+|bg-ink-\d+|border-white\/\d+)\b/);
  for (const [heading] of body.matchAll(/<h[23]\b[^>]*>/g)) {
    assert.match(heading, /\btext-shop\b/);
  }
  assert.match(body, /<h2[^>]*>\s*Your accounts and data stay understandable\./);
  assert.match(body, /className="rounded-xl border border-rule bg-wash p-5"/);
  for (const [card] of body.matchAll(/className="glass-card[^"]*"/g)) {
    assert.match(card, /\brounded-xl\b/);
  }
});

test("about page renders both closing actions without the shared CTA", () => {
  assert.doesNotMatch(source, /\bCtaBand\b/);

  const closingSection = source.match(
    /<section aria-labelledby="about-audit-heading"[\s\S]*?<\/section>/,
  )?.[0];
  assert.ok(closingSection, "missing closing audit section");
  assert.match(closingSection, /className="[^"]*\bbg-navy\b/);
  assert.match(closingSection, /<h2 id="about-audit-heading"[^>]*\btext-white\b/);
  const [closingParagraph] = closingSection.match(/<p\b[^>]*>/) ?? [];
  assert.ok(closingParagraph, "missing closing audit paragraph");
  const closingClasses = closingParagraph.match(/className="([^"]+)"/)?.[1].split(/\s+/) ?? [];
  assert.deepEqual(
    closingClasses.filter((className) => className.split(":").at(-1).startsWith("text-")).sort(),
    ["text-ink-300", "text-lg"],
    "closing audit copy needs light text on navy",
  );
  assert.match(closingSection, /<Button href="\/audit"[^>]*>\s*Get Your Free Audit/);
  assert.match(closingSection, /<a\s+href=\{site\.smsHref\}[^>]*\bmin-h-12\b[^>]*>[\s\S]*?Text \{site\.owner\.split/);
});

test("about page avoids unsupported absolutes and contract promises", () => {
  for (const unsupported of [
    /100%/,
    /\bmonth[\s\p{Pd}]+to[\s\p{Pd}]+month\b/iu,
    /\b(?:no|without)[\s\p{Pd}]+(?:long[\s\p{Pd}]+term[\s\p{Pd}]+)?contracts?\b/iu,
    /no hostages/i,
    /no lock-in/i,
    /no pitch/i,
    /answer the insurance claim line/i,
    /steer your customer/i,
  ]) {
    assert.doesNotMatch(source, unsupported);
  }
});

test("about page labels measurement limits", () => {
  assert.match(source, /shop-recorded bookings and revenue/i);
  assert.match(source, /what is working, what is unverified/i);
  assert.match(source, /source and time window/i);
  assert.match(source, /Calls and forms are tracked where the system supports it/i);
});
