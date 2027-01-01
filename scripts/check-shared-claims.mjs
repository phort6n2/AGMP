import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function readSource(path) {
  return readFileSync(new URL(path, import.meta.url), "utf8").replace(/\s+/g, " ");
}

const home = readSource("../src/app/page.tsx");
const guarantee = readSource("../src/components/Guarantee.tsx");
const flow = readSource("../src/components/MarketingJobFlow.tsx");

const strip = home.match(/<div className="strip"> <div className="wrap">(.*?)<\/div>/)?.[1] ?? "";
assert.match(
  strip,
  /^ <span>Exclusively auto glass<\/span> <span>Service terms in your signed agreement<\/span> <span>Inquiries and bookings tracked separately<\/span> $/,
  "homepage strip should qualify service terms and distinguish inquiries from bookings",
);

const faqs = home.match(/const faqs = \[(.*?)\];/)?.[1] ?? "";
for (const [question, expected] of [
  [
    "How much does auto glass marketing cost?",
    /Your signed service agreement sets the scope, price, duration, cancellation terms and how ad spend is handled\./,
  ],
  [
    "What stays with me if I leave?",
    /Your signed service agreement spells out who can access your accounts, who owns the work we deliver, and what hosting and transfer options apply to your website and landing pages\./,
  ],
  [
    "How do you track whether marketing creates real jobs?",
    /Your team marks an inquiry as booked when a driver schedules the work\. The monthly report counts those bookings separately from Google Ads conversions\. A call or quote request can count as a conversion even when the driver never books\./,
  ],
]) {
  const answer = /answer: "([^"]+)"/.exec(faqs.split(`question: "${question}",`)[1]?.split("question:")[0] ?? "")?.[1] ?? "";
  assert.match(answer, expected, `homepage FAQ needs a qualified answer: ${question}`);
  assert.doesNotMatch(
    answer,
    /month-to-month|no long-term contract|stays with you|small monthly fee|ad spend stays in your own account/i,
    `homepage FAQ contains an unsupported claim: ${question}`,
  );
}

const visibleFaq = home.match(/<section className="wrap faqs">(.*?)<\/section>/)?.[1] ?? "";
assert.match(
  visibleFaq,
  /^ <small>Before we talk<\/small> <h2>Questions shop owners ask<\/h2> <p><Link href="\/terms" className="text-rust">Read the website terms<\/Link><\/p> \{faqs\.map/,
  "website terms link must be visible above the collapsed homepage FAQs",
);
assert.match(
  visibleFaq,
  /faqs\.map\(\(\{ question, answer \}\) => \( <details key=\{question\}> <summary>\{question\}<\/summary> <p>\{answer\}<\/p> <\/details> \)\)/,
  "visible questions and answers must come from the homepage FAQ data",
);
assert.match(
  home,
  /const faqSchema = \{ "@context": "https:\/\/schema.org", "@type": "FAQPage", mainEntity: faqs\.map\(\(faq\) => \(\{ "@type": "Question", name: faq\.question, acceptedAnswer: \{ "@type": "Answer", text: faq\.answer \}/,
  "FAQ schema must use the same homepage questions and answers",
);
assert.match(
  home,
  /<script type="application\/ld\+json" dangerouslySetInnerHTML=\{\{ __html: JSON\.stringify\(faqSchema\) \}\} \/>/,
  "homepage must render the FAQ schema",
);

for (const required of [
  "Your signed agreement controls the scope, pricing, access, duration, cancellation, hosting and ownership terms for your shop.",
  "The signed agreement controls the paid service",
  'href="/terms"',
  "No promise of a particular ranking, lead volume, revenue or return",
  "Calls and forms stay separate from shop-recorded bookings in reporting",
]) {
  assert.ok(guarantee.includes(required), `terms card is missing: ${required}`);
}

for (const unsupported of [
  "No-Hostages Terms",
  "If we&apos;re not driving jobs, you walk",
  "We earn your business every single month",
  "We report on booked jobs, not vanity metrics",
]) {
  assert.ok(
    !guarantee.includes(unsupported),
    `terms card still contains an unsupported claim: ${unsupported}`,
  );
}

for (const required of [
  "Qualified call or form",
  "Attributed to the marketing source that created the opportunity.",
  "Shop-recorded bookings and revenue are added only when the shop&apos;s records support them.",
]) {
  assert.ok(flow.includes(required), `tracking flow is missing: ${required}`);
}

for (const unsupported of [
  "Qualified call → booked job",
  "Calls, forms, and booked jobs tracked back to marketing.",
]) {
  assert.ok(
    !flow.includes(unsupported),
    `tracking flow still contains an unsupported claim: ${unsupported}`,
  );
}

for (const [name, source] of [["terms card", guarantee], ["tracking flow", flow]]) {
  for (const token of ["text-shop", "text-copy", "bg-wash", "border-rule", "text-emerald-800"]) {
    assert.match(source, new RegExp(`\\b${token}\\b`), `${name} needs the light theme token ${token}`);
  }
  assert.doesNotMatch(
    source,
    /text-(?:white|signal|glass-\d+|ink-\d+)|bg-(?:ink-\d+|radial-glow)|border-white\//,
    `${name} contains dark-theme styling`,
  );
}
assert.match(guarantee, /text-rust underline .*focus-visible:outline-rust/, "terms link needs visible rust styling and focus");
assert.match(
  flow,
  /<p className="[^"]*text-sm leading-relaxed text-copy"> Shop-recorded bookings/,
  "tracking caveat needs readable type on a light surface",
);

console.log("Homepage and shared terms, tracking, and contrast checks passed.");
