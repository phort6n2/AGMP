import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getRelatedArticles } from "../src/lib/related-articles.ts";

const source = readFileSync(
  new URL("../src/app/blog/[slug]/page.tsx", import.meta.url),
  "utf8",
);

for (const required of [
  'authors: [{ name: site.name, url: site.url }]',
  'category: post.category',
  'twitter: {',
  'images: [{ url: image, alt: post.title }]',
  'aria-label="Breadcrumb"',
  '<time dateTime={post.date}',
  'Published by {site.name} for independent auto glass shops.',
  'href="/about"',
  'Related resources',
]) {
  assert.ok(source.includes(required), `article route is missing: ${required}`);
}

assert.ok(
  source.includes("getRelatedArticles(post, await getArticles())"),
  "article route must use relevance-ranked related reading",
);
assert.ok(
  !source.includes("We do this every day for auto glass shops"),
  "article route must not make an unsupported frequency claim",
);

const current = {
  slug: "current",
  title: "Current",
  category: "Local SEO",
  date: "2026-01-01",
  relatedService: { slug: "local-seo" },
  relatedGuide: { href: "/framework" },
};
const candidates = [
  {
    slug: "new-unrelated",
    title: "New unrelated",
    category: "Web Design",
    date: "2026-12-01",
  },
  {
    slug: "same-category",
    title: "Same category",
    category: "Local SEO",
    date: "2026-02-01",
  },
  {
    slug: "same-service",
    title: "Same service",
    category: "Strategy",
    date: "2026-03-01",
    relatedService: { slug: "local-seo" },
  },
  {
    slug: "best-match",
    title: "Best match",
    category: "Local SEO",
    date: "2025-01-01",
    relatedService: { slug: "local-seo" },
    relatedGuide: { href: "/framework" },
  },
  current,
];

const ranked = getRelatedArticles(current, candidates, 3);
assert.deepEqual(
  ranked.map((article) => article.slug),
  ["best-match", "same-category", "same-service"],
  "related reading should prefer topic and service relevance over recency",
);

console.log("Article metadata, trust, navigation and related-reading checks passed.");
