// Offline regression check for homepage marketing channel destinations.
// Run with Node 24: node --test scripts/check-home-service-links.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { agencyLeadEvent } from "../src/lib/agency-lead-forward.ts";
import { homeDirectoryLink } from "../src/lib/home-directory-links.ts";
import { getPost } from "../src/lib/posts.ts";
import { nav, site } from "../src/lib/site.ts";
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
    ["Google Maps", "google-maps"],
    ["Local SEO", "local-seo"],
    ["AI Search", "ai-search"],
    ["Web Design", "web-design"],
    ["Shop Directory", "directory"],
  ]);
  assert.equal(new Set(links.map(([, href]) => href)).size, 6);
  const services = nav.find(item => item.href === "/services").children;
  for (const [label, slug] of links) {
    assert.equal(services.find(item => item.href === "/services/" + slug)?.label, label);
  }
  assert.match(home, /<Link key=\{slug\} href=\{"\/services\/" \+ slug\} aria-label=\{name\}>/);
  assert.match(home, /<h3>\{name\} <span aria-hidden="true">→<\/span><\/h3>/);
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

test("homepage keyboard focus has at least 3:1 contrast on light and dark sections", () => {
  const tokens = read("src/app/globals.css");
  const css = read("src/app/shop-home.css").replace(/var\((--color-[\w-]+)\)/g,
    (raw, name) => tokens.match(new RegExp(name + ":\\s*(#[a-f0-9]{6})", "i"))?.[1] ?? raw);
  const general = css.match(/\.shopHome a:focus-visible,\.shopHome summary:focus-visible\{outline:3px solid (#[0-9a-f]{6});outline-offset:4px\}/i)?.[1];
  const deep = css.match(/\.shopHome \.deep a:focus-visible\{outline-color:(#[0-9a-f]{6})\}/i)?.[1];
  const base = css.match(/\.shopHome\{background:(#[0-9a-f]{6})/i)?.[1];
  const pale = css.match(/\.shopHome \.pale\{background:(#[0-9a-f]{6})/i)?.[1];
  const dark = css.match(/\.shopHome \.deep\{background:(#[0-9a-f]{6})/i)?.[1];
  const luminance = hex => {
    const channels = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16) / 255);
    const [r, g, b] = channels.map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  assert.ok(general && base && pale && dark, "focus and section colors must be defined");
  for (const [ring, background] of [[general, base], [general, pale], [general, "#ffffff"], [deep ?? general, dark]]) {
    const [low, high] = [luminance(ring), luminance(background)].sort((a, b) => a - b);
    const ratio = (high + 0.05) / (low + 0.05);
    assert.ok(ratio >= 3, `focus ${ring} on ${background}: ${ratio.toFixed(2)}:1`);
  }
});

const plans = home.match(/const jobs = \[([\s\S]*?)\] as const;/)?.[1] ?? "";
const keys = [...plans.matchAll(/key: "([^"]+)"/g)].map(m => m[1]);

test("homepage declares five job plans and builds /audit?job= links from their keys", () => {
  assert.deepEqual(keys, [
    "windshield-adas", "insurance-replacement", "mobile-repair", "door-back-glass", "job-mix",
  ]);
  assert.equal((plans.match(/plan: "[^"]+"/g) ?? []).length, keys.length);
  const hero = read("src/components/ShopFloor.tsx");
  assert.ok(home.includes("<ShopFloor") && hero.includes('href="#jobs"') && home.includes('id="jobs"'));
  assert.ok(home.includes('href={"/audit?job=" + key}'));
});

// This covers the receiver only. The browser must still supply job at submission.
test("the lead mapper accepts each supplied homepage job separately from attribution", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  const touch = { utm_source: "directory", city: "Test City", rank: "2" };
  const map = fields => agencyLeadEvent(
    { event: "audit_submitted", ...touch, ...fields }, now, () => "synthetic-audit",
  );
  const baseline = map({});
  assert.deepEqual(baseline, {
    eventId: "synthetic-audit", kind: "audit", occurredAt: now.toISOString(), ...touch,
  });
  for (const job of keys) {
    assert.deepEqual(map({ job }), { ...baseline, job });
  }
  assert.deepEqual(map({ job: "unsupported" }), baseline);
});

test("five distinct guides and the passenger window walkthrough are published", () => {
  const targets = [...home.matchAll(/href="\/blog\/([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(targets.filter(t => t.includes("#")), ["auto-glass-website-that-books-jobs#quote-test"]);
  const slugs = targets.filter(t => !t.includes("#"));
  assert.equal(slugs.length, 5);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const target of targets) assert.ok(getPost(target.split("#")[0]), target);
});
