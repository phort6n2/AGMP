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
  const anchors = /<a(?=[\s>])((?:"[^"]*"|'[^']*'|[^"'<>])*)>([\s\S]*?)<\/a\s*>/gi;
  const attributes = /([^\s=<>/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  return [...html.matchAll(anchors)].map(([, openingTag, contents]) => {
    const hrefs = [...openingTag.matchAll(attributes)]
      .filter(([, name]) => name.toLowerCase() === "href");
    assert.ok(hrefs.length <= 1, "anchor must not repeat href");
    const [, , doubleQuoted, singleQuoted, unquoted] = hrefs[0] ?? [];
    const href = (doubleQuoted ?? singleQuoted ?? unquoted)?.replaceAll("&amp;", "&");
    const label = contents.replace(/<svg\b[\s\S]*?<\/svg>/gi, "")
      .replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    return { href, label };
  });
}

function assertLink(anchors, label, href) {
  const matches = anchors.filter((anchor) => anchor.label === label);
  assert.equal(matches.length, 1, "expected one link labelled " + label);
  assert.equal(matches[0].href, href, label + " must point to " + href);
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

const contactLinks = links(main);
assertLink(contactLinks, "Text Matt at " + site.phone, site.smsHref);
assertLink(contactLinks, site.email, "mailto:" + site.email);
assert.equal(contactLinks.filter(({ href }) => href === "/audit").length, 1);
assert.ok(contactLinks.findIndex(({ href }) => href === site.smsHref) < contactLinks.findIndex(({ href }) => href === "/audit"));
assertLink(contactLinks, "Auto Glass Marketing Framework", "/framework");
assertLink(contactLinks, "Start your free audit", "/audit");
assertLink(contactLinks, site.phone, site.smsHref);
assertLink(contactLinks, "Email " + site.owner.split(" ")[0], "mailto:" + site.email);
assert.ok(!contactLinks.some(({ href }) => href?.startsWith("tel:")), "contact page offers no call CTA");
assert.doesNotMatch(main, /<form\b/i);

const graphs = [...contact.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
  .flatMap(([, value]) => JSON.parse(value)["@graph"] ?? []);
assert.ok(graphs.some(node => node["@type"] === "ContactPage" && node.url === contactUrl));
assert.ok(graphs.some(node => node["@type"] === "BreadcrumbList" && node.itemListElement.at(-1)?.item === contactUrl));

const home = markup(readBuild("server/app/index.html"));
const footer = home.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i)?.[1];
assert.ok(footer && links(footer).some(({ href }) => href === contactPath), "home footer links to contact");
assert.ok(readBuild("server/app/sitemap.xml.body").includes("<loc>" + contactUrl + "</loc>"), "sitemap lists /contact-us");

const redirects = JSON.parse(readBuild("routes-manifest.json")).redirects;
assert.ok(redirects.some(rule => rule.source === "/contact" && rule.destination === "/audit" && rule.statusCode === 308));
assert.ok(!redirects.some(rule => new RegExp(rule.regex).test(contactPath)), "no redirect shadows the contact page");

console.log("Built contact page, footer discovery, sitemap and redirect checks passed");
