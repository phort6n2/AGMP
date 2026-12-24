// Run after the production build with Node 24.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { site } from "../src/lib/site.ts";

function readBuild(path) {
  return readFileSync(new URL("../.next/" + path, import.meta.url), "utf8");
}

function markup(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}

function links(html) {
  return [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
    .map(([, href]) => href.replaceAll("&amp;", "&"));
}

const contactPath = "/contact-us";
const contactUrl = site.url + contactPath;
const contact = readBuild("server/app/contact-us.html");
const contactMarkup = markup(contact);
const main = contactMarkup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
assert.ok(main, "contact page has a main region");
assert.equal([...main.matchAll(/<h1\b/gi)].length, 1);
assert.ok(contactMarkup.includes('<link rel="canonical" href="' + contactUrl + '"'));
assert.ok(contactMarkup.includes("<title>Contact | " + site.name + "</title>"));

const destinations = links(main);
assert.ok(destinations.includes("/audit"), "contact page links to the audit");
assert.ok(destinations.includes(site.smsHref), "text opens the agency SMS destination");
assert.ok(destinations.includes("mailto:" + site.email), "email opens the agency inbox");
assert.ok(!destinations.some(href => href.startsWith("tel:")), "contact page offers no call CTA");
assert.doesNotMatch(main, /<form\b/i);

const graphs = [...contact.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
  .flatMap(([, value]) => JSON.parse(value)["@graph"] ?? []);
assert.ok(graphs.some(node => node["@type"] === "ContactPage" && node.url === contactUrl));
assert.ok(graphs.some(node => node["@type"] === "BreadcrumbList" && node.itemListElement.at(-1)?.item === contactUrl));

const home = markup(readBuild("server/app/index.html"));
const footer = home.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i)?.[1];
assert.ok(footer && links(footer).includes(contactPath), "home footer links to contact");
assert.ok(readBuild("server/app/sitemap.xml.body").includes("<loc>" + contactUrl + "</loc>"), "sitemap lists /contact-us");

const redirects = JSON.parse(readBuild("routes-manifest.json")).redirects;
assert.ok(redirects.some(rule => rule.source === "/contact" && rule.destination === "/audit" && rule.statusCode === 308));
assert.ok(!redirects.some(rule => new RegExp(rule.regex).test(contactPath)), "no redirect shadows the contact page");

console.log("Built contact page, footer discovery, sitemap and redirect checks passed");
