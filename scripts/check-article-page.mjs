import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { summaryToArticle } from "../src/lib/article-summary.ts";
import { getRelatedArticles, newestFirst } from "../src/lib/related-articles.ts";

const source = readFileSync(
  new URL("../src/app/blog/[slug]/page.tsx", import.meta.url),
  "utf8",
);

for (const required of [
  'authors: [{ name: site.name, url: site.url }]',
  'category: post.category',
  'twitter: {',
  'url: post.image, alt: post.title',
  '/opengraph-image`, alt: site.name',
  'publishedTime: post.date || undefined',
  'datePublished: post.date || undefined',
  'dateModified: post.date || undefined',
  'aria-label="Breadcrumb"',
  '{date && <time dateTime={date}>{formatDate(date)}</time>}',
  'Map Pack position, reviews, website',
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
assert.doesNotMatch(source, /lead path|text-ink-400/);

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

// Feed articles have keyword phrases instead of hand-curated service links.
const feed = (slug, keywords, created_at) =>
  summaryToArticle({ id: 1, title: slug, slug, keywords, created_at });
const ads = feed("ads", ["auto glass Google Ads"], "2026-08-01");
const map = feed("map", ["auto glass Google Map Pack"], "2026-12-01");
const advice = feed("advice", ["auto glass google ads tips"], "2026-10-01");
const mistakes = feed("mistakes", ["PPC", "Google Ads mistakes"], "2026-09-01");
const general = feed("general", ["Auto glass shops"], "2026-12-02");
const undated = feed("undated", ["auto glass Google Ads"]);
const impossible = feed("impossible", ["auto glass Google Ads"], "2026-02-30");
assert.equal(undated.date, "");
assert.equal(impossible.date, "", "impossible dates must be omitted from article metadata and display");
assert.equal(feed("bad-leap-day", [], "2026-02-29T00:30:00+01:00").date, "");
assert.equal(feed("valid-leap-day", [], " \t2024-02-29 ").date, "2024-02-29");
const offsetTimestamp = "2024-02-29T00:30:00.123456+01:00";
assert.equal(feed("valid-offset", [], offsetTimestamp).date, offsetTimestamp);
assert.equal(feed("local-time", [], "2026-01-01T12:30:00").date, "");
assert.equal(feed("bad", [], "invalid").date, "");
assert.deepEqual(
  getRelatedArticles(ads, [general, map, undated, mistakes, ads, advice, impossible], 6)
    .map((post) => post.slug),
  ["advice", "mistakes", "map", "general", "impossible", "undated"],
);
assert.deepEqual(
  [undated, ads, impossible, map].sort(newestFirst).map((post) => post.slug),
  ["map", "ads", "undated", "impossible"],
);
const seed = summaryToArticle({ id: 2, title: "Seed", slug: "seed", seedKeyword: "Google Ads" });
assert.equal(getRelatedArticles(seed, [map, advice], 1)[0].slug, "advice");

console.log("Article metadata, trust, navigation and related-reading checks passed.");
