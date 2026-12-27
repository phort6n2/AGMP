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
