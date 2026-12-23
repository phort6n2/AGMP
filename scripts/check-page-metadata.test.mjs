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
      const staticRoutes = ["", "/about"].map(path => ({ url: path }));
      const serviceRoutes = [];
      const postRoutes = [];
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
  assert.ok(checkPageMetadata(files).includes("/blog/[slug]: canonical must include dynamic slug"));
});

test("reports a dynamic canonical with the wrong route prefix", () => {
  const files = fixture();
  files["src/app/services/[slug]/page.tsx"] = files["src/app/services/[slug]/page.tsx"].replace("`/services/${slug}`", "`/blog/${slug}`");
  assert.ok(checkPageMetadata(files).includes("/services/[slug]: canonical must keep route prefix /services/"));
});
