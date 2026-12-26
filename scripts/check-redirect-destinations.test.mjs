// node --test scripts/check-redirect-destinations.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { checkRedirects } from "./check-redirect-destinations.mjs";

const pages = {
  "/page": "/",
  "/(marketing)/audit/page": "/audit",
  "/blog/[slug]/page": "/blog/[slug]",
  "/api/lead/route": "/api/lead",
  "/_not-found/page": "/_not-found",
};
const prerender = {
  routes: {
    "/blog/seo": { srcRoute: "/blog/[slug]" },
    "/blog/removed": { srcRoute: "/blog/[slug]" },
    "/api/lead": { srcRoute: "/api/lead" },
  },
  notFoundRoutes: ["/blog/removed"],
};
const rule = (source, destination, statusCode = 308) => ({ source, destination, statusCode });
const contact = rule("/contact", "/audit");
const check = (...rules) => checkRedirects(rules, pages, prerender);

test("accepts fixed, root and generated pages, excluding Next's slash rule", () => {
  assert.deepEqual(check(
    { ...rule("/:path+/", "/:path+"), internal: true },
    contact, rule("/old", "/"), rule("/article", "/blog/seo", 301),
  ), { count: 3, errors: [] });
});

test("a new contact page must not disappear behind the legacy redirect", () => {
  const result = checkRedirects([contact], { ...pages, "/contact/page": "/contact" }, prerender);
  assert.deepEqual(result.errors, ["Redirect masks application path: /contact"]);
  assert.deepEqual(checkRedirects([contact], { ...pages, "/contact-us/page": "/contact-us" }, prerender).errors, []);
});

test("a route handler must not disappear behind a redirect", () => {
  assert.deepEqual(check(rule("/api/lead", "/audit")).errors, [
    "Redirect masks application path: /api/lead",
  ]);
});

test("protects generated articles from case-insensitive redirects", () => {
  assert.deepEqual(check(rule("/BLOG/seo", "/")).errors, [
    "Redirect masks application path: /blog/seo",
  ]);
});

test("rejects duplicate sources, chains and loops", () => {
  assert.match(check(contact, rule("/CONTACT", "/")).errors[0], /Duplicate/);
  assert.match(check(contact, rule("/old", "/Contact")).errors[0], /Chain/);
  assert.match(check(rule("/old", "/old")).errors[0], /loop/);
  assert.equal(check(rule("/a", "/b"), rule("/b", "/a")).errors.length, 2);
});

test("rejects missing or removed slugs, route handlers and error pages as destinations", () => {
  for (const path of ["/blog/unknown", "/blog/removed", "/api/lead", "/_not-found"]) {
    assert.match(check(rule("/old", path)).errors[0], /no built page/);
  }
});

test("rejects empty, temporary and unsupported rules", () => {
  assert.match(check().errors[0], /No site redirects/);
  assert.match(check(rule("/old", "/", 307)).errors[0], /not permanent/);
  for (const entry of [
    rule("/:slug", "/"), { ...contact, has: [{ type: "header", key: "x" }] },
    rule("/old", "//example.invalid"), rule("/old", "/audit/"), rule("/old", "/contact?x=1"),
  ]) assert.match(check(entry).errors[0], /unsupported/i);
});
