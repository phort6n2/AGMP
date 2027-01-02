// Run after next build. Reads generated HTML only. No browser or server required.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { posts } from "../src/lib/posts.ts";
import { site } from "../src/lib/site.ts";

const build = new URL("../.next/server/app/", import.meta.url);
const read = (file) => readFileSync(new URL(file, build), "utf8");
const pages = [
  "/services",
  "/services/google-ads",
  "/services/local-seo",
  "/services/web-design",
  "/services/directory",
  "/services/google-maps",
  "/services/ai-search",
  "/auto-glass-leads-engine",
  "/case-studies/windshield-repair-hq",
  "/blog",
  "/blog/measure-auto-glass-marketing",
  "/blog/windshield-replacement-leads",
  "/blog/mobile-auto-glass-marketing",
  "/blog/auto-glass-ad-budget",
  "/tools/shop-checkup",
  "/tools/auto-glass-lead-calculator",
];
const urls = [...read("sitemap.xml.body").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const html = (path) => read(path.slice(1) + ".html");
const links = (page) =>
  [...page.matchAll(/<a\b[^>]*?href="([^"]+)"/g)].map((m) => m[1].replaceAll("&amp;", "&"));

for (const path of pages) {
  test(path + " is crawlable, canonical and linked", () => {
    const doc = html(path);
    assert.equal(urls.filter((u) => u === site.url + path).length, 1);
    assert.ok(doc.includes('<link rel="canonical" href="' + site.url + path + '"'));
    assert.equal([...doc.matchAll(/<h1\b/g)].length, 1);
    const blocks = [...doc.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].map(
      (m) => JSON.parse(m[1]),
    );
    assert.ok(blocks.length >= 2);
    assert.ok(links(doc).includes("/audit"));
    for (const href of links(doc).filter((link) => link.startsWith("/"))) {
      const { pathname } = new URL(href, site.url);
      if (pathname === "/ai-answer-check.txt") {
        assert.match(readFileSync(new URL("../public/ai-answer-check.txt", import.meta.url), "utf8"), /Source URLs cited/);
      } else {
        assert.ok(pathname === "/" || urls.includes(site.url + pathname), href);
      }
    }
  });
}

test("services and resources expose the options without JavaScript", () => {
  const mainLinks = (path) => links(html(path).split("<main")[1].split("</main>")[0]);
  for (const path of pages.filter((p) => p.startsWith("/services/")))
    assert.ok(mainLinks("/services").includes(path));
  for (const path of pages.filter((p) => /^\/(tools|case-studies|blog)\//.test(p)))
    assert.ok(mainLinks("/blog").includes(path));
  assert.ok(html("/tools/shop-checkup").includes("How to check"));
});

test("directory referrals retain the entry source and campaign", () => {
  for (const path of ["/services/directory", "/case-studies/windshield-repair-hq"]) {
    const outbound = links(html(path))
      .filter((link) => link.startsWith(site.directory.url + "/directory"))
      .map((link) => new URL(link));
    for (const suffix of ["", "/claim", "/search"]) {
      const url = outbound.find((u) => u.pathname === "/directory" + suffix);
      assert.ok(url);
      assert.equal(url.searchParams.get("utm_source"), "agmp");
      assert.equal(url.searchParams.get("utm_medium"), "referral");
      assert.equal(url.searchParams.get("utm_campaign"), "shop-directory");
      if (suffix === "/claim") assert.equal(url.searchParams.get("source"), "agmp-shop-directory");
    }
  }
});

test("all six service details share the hero, highlights and cross-navigation", () => {
  for (const path of pages.filter((p) => p.startsWith("/services/"))) {
    const doc = html(path);
    assert.match(doc, /class="[^"]*sg-service-hero/);
    assert.match(doc, /class="sg-outcomes"/);
    assert.equal((doc.match(/class="service-scene"/g) ?? []).length, 1, path);
    assert.ok(doc.includes('src="/story-' + path.split("/").at(-1) + '.webp"'), path);
    assert.ok(doc.includes('id="example"') && links(doc).includes("#example"), path);
    if (path !== "/services/google-maps") {
      assert.equal((doc.match(/class="driver-result"/g) ?? []).length, 2, path);
      assert.equal((doc.match(/name="scenario"/g) ?? []).length, 2, path);
    }
    const flow = ["sg-service-hero", "service-problem", 'id="scope"', "service-offer", "service-road", 'id="service-faq"', "brand-close", "sg-service-strip"];
    const offsets = flow.map(marker => doc.indexOf(marker));
    assert.ok(offsets.every((offset, i) => offset >= 0 && (!i || offset > offsets[i-1])), path);
    if (path === "/services/google-maps") assert.match(doc, /class="mapQueries"/);
    const hero = doc.match(/<section class="[^"]*sg-service-hero[^"]*">[\s\S]*?<\/section>/)?.[0];
    const goal = path === "/services/ai-search" ? "#ai-audit"
      : ["/services/local-seo", "/services/google-maps"].includes(path) ? "/audit" : "/contact-us?topic=" + path.slice(10) + "#request-call";
    assert.equal(links(hero)[0], goal, path);
    assert.equal(links(doc.slice(doc.indexOf("data-mobile-actions")))[1], goal, path);
    const section = doc.match(/<section class="shop-guide sg-related">([\s\S]*?)<\/section>/);
    assert.ok(section, path);
    const peers = pages.filter(p => p.startsWith("/services/") && p !== path);
    assert.deepEqual(links(section[1]).sort(), ["/services", ...peers].sort(), path);
  }
});

test("AI visibility has exactly one inline audit in its hero and no competing modal", () => {
  const doc = html("/services/ai-search");
  const hero = doc.match(/<section class="[^"]*sg-form-hero[^"]*">[\s\S]*?<\/section>/)?.[0];
  assert.ok(hero, "AI service hero");
  assert.ok(hero.includes('id="ai-audit"'));
  assert.ok(hero.includes('id="mwa-key-9ac9e4"'));
  assert.equal((doc.match(/id="mwa-key-9ac9e4"/g) ?? []).length, 1);
  assert.ok(!doc.includes('id="mwa-key-f20501"'));
  assert.ok(!doc.includes('id="mwa-key-925479"'));
  assert.ok(links(doc).includes("#ai-audit"));
  const seo = html("/services/local-seo");
  assert.ok(seo.includes('id="ai-search"') && seo.includes('id="mwa-key-9ac9e4"'));
  assert.ok(!seo.includes('id="mwa-key-f20501"'));
  assert.ok(html("/audit").includes('id="mwa-key-925479"'));
});

test("service texts identify the topic without forwarding user inputs", () => {
  const topics = ["Google Ads", "Local SEO", "Web design", "a directory listing", "Google Maps", "AI search", "my Google Ads budget", "setting up my shop portal", "tracking inquiries through to booked jobs"];
  const destinations = [...pages.filter(path => path.startsWith("/services/")), "/tools/auto-glass-lead-calculator", "/platform", "/auto-glass-leads-engine"];
  assert.equal(destinations.length, topics.length);
  for (const [index, path] of destinations.entries()) {
    const drafts = links(html(path)).filter(href => href.startsWith("sms:")).map(href => new URL(href));
    const draft = drafts.find(url => url.searchParams.get("body")?.includes(topics[index]));
    assert.ok(draft, path);
    assert.ok(drafts.length >= (path.startsWith("/services/") ? 5 : 4) && drafts.every(link => link.href === draft.href), path);
    if (path.startsWith("/services/")) {
      const subject = "Shop question about " + topics[index];
      assert.ok(links(html(path)).includes("mailto:" + site.email + "?subject=" + encodeURIComponent(subject)), path);
    }
    assert.equal(draft.pathname, new URL(site.smsHref).pathname);
    assert.equal(draft.searchParams.get("body"), "Hi Matt, I’d like help with " + topics[index] + ". My shop and city are ");
  }
});

test("guide artwork, sources and complete reading links survive rendering", () => {
  for (const post of posts) {
    const doc = html("/blog/" + post.slug);
    const main = doc.split("<main")[1].split("</main>")[0];
    assert.ok(post.image && main.includes('src="' + post.image + '"'), post.slug);
    const graph = [...doc.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)]
      .flatMap(([, value]) => JSON.parse(value)["@graph"] ?? []);
    assert.equal(graph.find(n => n["@type"] === "BlogPosting")?.image, site.url + post.image);
    for (const item of [post.relatedGuide, post.relatedService].filter(Boolean)) {
      assert.ok(main.includes(">" + item.anchor + "</a>"), post.slug + " / " + item.anchor);
    }
    for (const block of post.body.filter(b => b.type === "source")) {
      assert.ok(block.href.startsWith("https://") && links(main).includes(block.href), block.href);
    }
  }
});

test("illustrated shop journeys keep their example, section links and next step", () => {
  for (const [path, scene, action] of [
    ["/auto-glass-leads-engine", "engine", "/audit"],
    ["/platform", "portal", "/contact-us?topic=portal#request-call"],
  ]) {
    const page = html(path);
    const hero = page.match(/<section class="shop-guide sg-hero sg-service-hero">[\s\S]*?<\/section>/)?.[0];
    assert.ok(hero?.includes(`src="/story-${scene}.webp"`), path);
    assert.equal(page.match(/<h1\b/g)?.length, 1);
    const targets = links(hero);
    assert.ok(targets.includes(action) && targets.includes("#example"), path);
    for (const target of targets.filter(t => t.startsWith("#"))) {
      assert.equal(page.split(`id="${target.slice(1)}"`).length, 2, path + target);
    }
  }
});

test("call requests offer editable drafts and no booking promise", () => {
  for (const path of ["/about", "/audit", "/platform"]) {
    const topic = path === "/audit" ? "?topic=audit" : path === "/platform" ? "?topic=portal" : "";
    assert.ok(links(html(path)).includes("/contact-us" + topic + "#request-call"));
  }
  const section = html("/contact-us").split('id="request-call"')[1].split("</section>")[0];
  const drafts = links(section).map(href => new URL(href));
  assert.deepEqual(drafts.map(d => d.protocol), ["mailto:", "sms:"]);
  assert.ok(drafts.every(d => d.searchParams.get("body")?.includes("Preferred time and time zone")));
  assert.ok(section.includes("once you and Matt agree on a time"));
});
