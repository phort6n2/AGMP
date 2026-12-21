// Offline regression check for homepage marketing channel destinations.
// Run with Node 24: node --test scripts/check-home-service-links.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { homeDirectoryLink } from "../src/lib/home-directory-links.ts";
import { site } from "../src/lib/site.ts";
import { servicesContent } from "../src/lib/services-content.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const home = read("src/app/page.tsx");
const detail = read("src/app/services/[slug]/page.tsx");
const sections = read("src/components/ServiceSections.tsx");
const ai = read("src/components/AiVisibility.tsx");
const channelList = home.match(/const channels = \[([\s\S]*?)\] as const;/)?.[1] ?? "";
const links = [...channelList.matchAll(/\["([^"]+)", "([^"]+)",/g)].map(([, label, href]) => [label, href]);

test("six recognizable channels point to valid, distinct destinations", () => {
  assert.deepEqual(links, [
    ["Google Ads", "google-ads"],
    ["Google Maps", "local-seo#google-maps"],
    ["Google Search", "local-seo#google-search"],
    ["AI Search", "local-seo#ai-search"],
    ["Websites", "web-design"],
    ["Online Directories", "directory"],
  ]);
  assert.equal(new Set(links.map(([, href]) => href)).size, 6);
  for (const [, href] of links) assert.ok(servicesContent[href.split("#")[0]]);
  assert.ok(home.includes('href={"/services/" + slug}'));
});

test("Maps and Search target relevant content on local SEO only", () => {
  const localSEO = servicesContent["local-seo"];
  assert.equal(localSEO.topFeatures.find(f => f.anchor === "google-maps")?.title, "A rank map, every week");
  assert.equal(localSEO.included.find(f => f.anchor === "google-search")?.title, "Articles on your site");
  for (const [slug, service] of Object.entries(servicesContent)) {
    const ids = [...service.topFeatures, ...service.included].map(f => f.anchor).filter(Boolean);
    assert.deepEqual(ids, slug === "local-seo" ? ["google-maps", "google-search"] : []);
  }
  assert.match(detail, /features=\{s\.topFeatures\}/);
  assert.match(detail, /items=\{s\.included\}/);
  assert.equal((sections.match(/id=\{f\.anchor\}/g) ?? []).length, 2);
});

test("AI Search targets the existing AI visibility section on local SEO", () => {
  assert.ok(servicesContent["local-seo"].aiVisibility);
  assert.match(detail, /<AiVisibility copy=\{s\.aiVisibility\} anchor=\{slug === "local-seo" \? "ai-search" : undefined\}/);
  assert.match(ai, /<section id=\{anchor\} className="[^"]*scroll-mt-28/);
});

test("all three anchored sections allow clearance for the fixed header", () => {
  assert.equal((sections.match(/id=\{f\.anchor\} className="[^"]*scroll-mt-28/g) ?? []).length, 2);
  assert.match(ai, /id=\{anchor\} className="[^"]*scroll-mt-28/);
});

test("directory referrals retain campaign tags, and claims have an explicit WRHQ entry source", () => {
  const paths = ["/directory", "/directory/search", "/directory/claim"];
  assert.deepEqual([...home.matchAll(/homeDirectoryLink\("([^"]+)", site\.directory\.url\)/g)].map(m => m[1]), paths);
  for (const path of paths) {
    const url = new URL(homeDirectoryLink(path, site.directory.url));
    assert.equal(url.origin, "https://windshieldrepairhq.com");
    assert.equal(url.pathname, path);
    assert.equal(url.searchParams.get("utm_source"), "agmp");
    assert.equal(url.searchParams.get("utm_medium"), "referral");
    assert.equal(url.searchParams.get("utm_campaign"), "shop-home");
    assert.equal(url.searchParams.get("source"), path === "/directory/claim" ? "agmp-shop-home" : null);
    assert.equal(url.searchParams.has("intent"), false);
    assert.equal(url.searchParams.has("shop"), false);
  }
});
