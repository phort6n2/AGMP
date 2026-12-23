import assert from "node:assert/strict";
import test from "node:test";
import { checkPageMetadata } from "./check-page-metadata.mjs";

const page = (route, extra = "") => `
  import type { Metadata } from "next";
  const description = "Useful page";
  export const metadata: Metadata = {
    title: "Page",
    description,
    alternates: { canonical: "${route}" },
    ${extra}
  };
  export default function Page() { return null; }
`;

function fixture() {
  return {
    "src/app/page.tsx": page("/"),
    "src/app/about/page.tsx": page("/about"),
    "src/app/rank/page.tsx": page("/rank", "robots: { index: false, follow: true },"),
    "src/app/blog/[slug]/page.tsx": `
      import type { Metadata } from "next";
      export async function generateMetadata({ params }): Promise<Metadata> {
        const { slug } = await params;
        return { title: "Post", description: "Post", alternates: { canonical: \`/blog/\${slug}\` } };
      }
      export default function Page() { return null; }
    `,
    "src/app/services/[slug]/page.tsx": `
      import type { Metadata } from "next";
      export async function generateMetadata({ params }): Promise<Metadata> {
        const { slug } = await params;
        return { title: "Service", description: "Service", alternates: { canonical: \`/services/\${slug}\` } };
      }
      export default function Page() { return null; }
    `,
    "src/app/sitemap.ts": `
      export default function sitemap() {
        const staticRoutes = ["", "/about"].map(path => ({ url: path }));
        const serviceRoutes = [];
        const postRoutes = [];
        return [...staticRoutes, ...serviceRoutes, ...postRoutes];
      }
    `,
  };
}

test("the complete fixture passes", () => {
  assert.deepEqual(checkPageMetadata(fixture()), []);
});

test("reports a page without a metadata export", () => {
  const files = fixture();
  files["src/app/about/page.tsx"] = "export default function Page() { return null; }";
  assert.ok(checkPageMetadata(files).includes("/about: missing metadata export"));
});

test("reports missing title, description and canonical metadata", () => {
  const files = fixture();
  files["src/app/about/page.tsx"] = "export const metadata = {}; export default function Page() { return null; }";
  const errors = checkPageMetadata(files);
  assert.ok(errors.includes("/about: missing metadata title"));
  assert.ok(errors.includes("/about: missing metadata description"));
  assert.ok(errors.includes("/about: missing canonical metadata"));
});

test("reports canonical drift on a static route", () => {
  const files = fixture();
  files["src/app/about/page.tsx"] = page("/services");
  assert.ok(checkPageMetadata(files).includes("/about: canonical must equal /about"));
});

test("reports an indexed static route missing from the sitemap", () => {
  const files = fixture();
  files["src/app/contact/page.tsx"] = page("/contact");
  assert.ok(checkPageMetadata(files).includes("/contact: indexed route missing from sitemap"));
});

test("reports a noindex route included in the sitemap", () => {
  const files = fixture();
  files["src/app/sitemap.ts"] = files["src/app/sitemap.ts"].replace('"/about"', '"/about", "/rank"');
  assert.ok(checkPageMetadata(files).includes("/rank: noindex route must stay out of sitemap"));
});

test("reports a dynamic canonical that drops its slug", () => {
  const files = fixture();
  files["src/app/blog/[slug]/page.tsx"] = files["src/app/blog/[slug]/page.tsx"].replace("`/blog/${slug}`", '"/blog"');
  assert.ok(checkPageMetadata(files).includes("/blog/[slug]: canonical must equal /blog/[slug]"));
});

test("reports a dynamic canonical with the wrong route prefix", () => {
  const files = fixture();
  files["src/app/services/[slug]/page.tsx"] = files["src/app/services/[slug]/page.tsx"].replace("`/services/${slug}`", "`/blog/${slug}`");
  assert.ok(checkPageMetadata(files).includes("/services/[slug]: canonical must equal /services/[slug]"));
});

test("JSX, openGraph, comments and unrelated objects cannot supply page fields", () => {
  const files = fixture();
  files["src/app/about/page.tsx"] = `
    const content = { title: "Heading", description: "Body" };
    export const metadata = {
      openGraph: { title: "Share", description: "Social", canonical: "/about" },
      // alternates: { canonical: "/about" },
    };
    export default function Page() { return <PageHeader title="About" />; }
  `;
  assert.deepEqual(checkPageMetadata(files), [
    "/about: missing metadata title",
    "/about: missing metadata description",
    "/about: missing canonical metadata",
  ]);
});

test("each generated result is checked separately, excluding nested functions", () => {
  const files = fixture();
  const path = "src/app/blog/[slug]/page.tsx";
  files[path] = files[path].replace("const { slug }", `
    const nested = () => { return { title: "Unrelated" }; };
    if (!params) return {};
    if (preview) return { description: "Preview", alternates: { canonical: \`/blog/\${slug}\` } };
    const { slug }`);
  assert.deepEqual(checkPageMetadata(files), ["/blog/[slug]: missing metadata title"]);
});

test("an empty generator result alone cannot bypass validation", () => {
  const files = fixture();
  files["src/app/blog/[slug]/page.tsx"] = "export const generateMetadata = async () => ({});";
  assert.ok(checkPageMetadata(files).includes("/blog/[slug]: missing canonical metadata"));
});

test("a dynamic canonical must match the full template", () => {
  const path = "src/app/blog/[slug]/page.tsx";
  for (const value of ['`/x/blog/${slug}`', '`/blog/${slug}/amp`', '"/blog/[slug]"']) {
    const files = fixture();
    files[path] = files[path].replace('`/blog/${slug}`', value);
    assert.deepEqual(checkPageMetadata(files), ["/blog/[slug]: canonical must equal /blog/[slug]"]);
  }
});

test("ignores commented robots and catches string noindex", () => {
  const files = fixture();
  files["src/app/about/page.tsx"] = page("/about", "// robots: { index: false },");
  assert.deepEqual(checkPageMetadata(files), []);
  files["src/app/about/page.tsx"] = page("/about", 'robots: "follow, NOINDEX",');
  assert.deepEqual(checkPageMetadata(files), ["/about: noindex route must stay out of sitemap"]);
});

test("ignores commented sitemap paths and flags stale entries", () => {
  const files = fixture();
  const path = "src/app/sitemap.ts";
  files[path] = files[path].replace('"/about"', '"/removed", // "/about"\n');
  assert.deepEqual(checkPageMetadata(files), [
    "/about: indexed route missing from sitemap",
    "/removed: sitemap entry has no page",
  ]);
});

test("the sitemap must return each route collection", () => {
  const path = "src/app/sitemap.ts";
  for (const name of ["staticRoutes", "serviceRoutes", "postRoutes"]) {
    const files = fixture();
    files[path] = files[path].replace("..." + name, "/* ..." + name + " */");
    assert.deepEqual(checkPageMetadata(files), ["sitemap must include ..." + name]);
  }
});
