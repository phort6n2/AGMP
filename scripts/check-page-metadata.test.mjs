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

const postRoutes = `
  const articles = await getArticles();
  const postRoutes = articles.map(post => ({ url: \`\${base}/blog/\${post.slug}\` }));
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
      import { site } from "@/lib/site";
      import { getArticles } from "@/lib/blog-source";
      export default async function sitemap() {
        const base = site.url;
        const staticRoutes = ["", "/about"].map(path => ({ url: \`\${base}\${path}\` }));
        const serviceRoutes = [];
        ${postRoutes}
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
  files[path] = files[path].replace("const { slug } = await params;", `
    const { slug } = await params;
    const nested = () => { return { title: "Unrelated" }; };
    if (preview) return { description: "Preview", alternates: { canonical: \`/blog/\${slug}\` } };
  `);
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

test("checks general and Googlebot robots independently for listed pages", () => {
  for (const robots of [
    '{ index: true, googleBot: { index: false } }',
    '{ index: true, googleBot: "follow, NOINDEX" }',
    '{ googleBot: "NoNe" }',
    '{ index: false, googleBot: { index: true } }',
  ]) {
    const files = fixture();
    files["src/app/about/page.tsx"] = page("/about", `robots: ${robots},`);
    assert.deepEqual(checkPageMetadata(files), ["/about: noindex route must stay out of sitemap"]);
  }
});

test("only general noindex exempts an unlisted static page", () => {
  const files = fixture();
  files["src/app/rank/page.tsx"] = page("/rank", 'robots: { googleBot: "noindex" },');
  assert.deepEqual(checkPageMetadata(files), ["/rank: indexed route missing from sitemap"]);
  files["src/app/rank/page.tsx"] = page("/rank", 'robots: { index: false, googleBot: { index: true } },');
  assert.deepEqual(checkPageMetadata(files), []);
});

test("rejects unresolved overrides of metadata, canonical and indexing fields", () => {
  for (const [extra, label] of [
    ['...(preview ? { robots: { index: false } } : {}),', "robots"],
    ['...overrides,', "robots"],
    ['[metadataKey]: metadataValue,', "robots"],
    ['alternates: { canonical: "/about", ...overrides },', "alternates.canonical"],
    ['robots: { index: true, ...overrides },', "robots.index"],
    ['robots: { index: true, googleBot: { index: true, ...overrides } },', "robots.googleBot.index"],
  ]) {
    const files = fixture();
    files["src/app/about/page.tsx"] = page("/about", extra);
    assert.ok(checkPageMetadata(files).includes(`/about: cannot resolve metadata ${label}`));
  }
});

test("checks known spreads and respects the last assignment", () => {
  const files = fixture();
  files["src/app/about/page.tsx"] = page("/about", '...({ robots: { ...{ googleBot: { ...{ index: false } } } } }),');
  assert.deepEqual(checkPageMetadata(files), ["/about: noindex route must stay out of sitemap"]);
  files["src/app/about/page.tsx"] = page("/about", `
    ...overrides,
    title: "Page",
    description,
    alternates: { ...overrides, canonical: "/about" },
    robots: { ...overrides, index: true, googleBot: { ...overrides, index: true } },
    ...(preview ? { openGraph: { ...socialOverrides } } : {}),
  `);
  assert.deepEqual(checkPageMetadata(files), []);
  files["src/app/about/page.tsx"] = page("/about", `
    robots: { index: false, ["index"]: true, googleBot: "index, follow" },
    openGraph: { ...overrides },
  `);
  assert.deepEqual(checkPageMetadata(files), []);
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
    const spread = name === "postRoutes" ? ", ...postRoutes" : `...${name}, `;
    files[path] = files[path].replace(spread, "");
    assert.deepEqual(checkPageMetadata(files), ["sitemap must include ..." + name]);
  }
});

const sitemapPath = "src/app/sitemap.ts";
const shopPathsPath = "src/lib/shop-paths.ts";
const helperPath = "src/components/VisibilityGuide.tsx";
const guidePage = "src/app/services/google-maps/page.tsx";
const dynamicService = "src/app/services/[slug]/page.tsx";
const blogPage = "src/app/blog/[slug]/page.tsx";

function shopFixture() {
  const files = fixture();
  files[shopPathsPath] = `
    export const engine = "/engine";
    export const paths = [
      { slug: "google-maps", title: "Maps", intro: "Map coverage" },
      { slug: "google-ads", title: "Ads", intro: "Ad management" },
    ] as const;
  `;
  files["src/lib/services-content.ts"] = "export const servicesContent = { 'google-ads': {} };";
  files[sitemapPath] = `
    import { paths, engine } from "@/lib/shop-paths";
    import { site } from "@/lib/site";
    import { getArticles } from "@/lib/blog-source";
    export default async function sitemap() {
      const base = site.url;
      const staticRoutes = ["", "/about", engine].map(path => ({ url: \`\${base}\${path}\` }));
      const serviceRoutes = paths.map(({ slug }) => ({ url: \`\${base}/services/\${slug}\` }));
      ${postRoutes}
      return [...staticRoutes, ...serviceRoutes, ...postRoutes];
    }
  `;
  files["src/app/engine/page.tsx"] = 'import { engine } from "@/lib/shop-paths";\n' +
    page("/engine").replace('canonical: "/engine"', "canonical: engine");
  files["src/app/about/page.tsx"] = 'const route = "/about";\n' +
    page("/about").replace('canonical: "/about"', "canonical: route");
  files[guidePage] = `
    import { visibilityMetadata } from "@/components/VisibilityGuide";
    export const metadata = visibilityMetadata("google-maps");
  `;
  files[helperPath] = `
    import { paths } from "@/lib/shop-paths";
    function channel(slug) {
      const item = paths.find(item => item.slug === slug);
      if (!item) throw new Error("Unknown channel");
      return item;
    }
    export function visibilityMetadata(slug) {
      const { title, intro: description } = channel(slug);
      const canonical = "/services/" + slug;
      return { title, description, alternates: { canonical }, openGraph: { title, description } };
    }
  `;
  files[dynamicService] = 'import { servicesContent } from "@/lib/services-content";\n' +
    files[dynamicService].replace("return { title", "if (!Object.hasOwn(servicesContent, slug)) return {};\nreturn { title");
  files[blogPage] = 'import { getArticle } from "@/lib/blog-source";\n' +
    files[blogPage].replace("return { title", "const post = await getArticle(slug);\nif (!post) return {};\nreturn { title");
  return files;
}

test("supports imported and local paths, mapped services and known metadata fallbacks", () => {
  assert.deepEqual(checkPageMetadata(shopFixture()), []);
});

test("requires the blog page template backing the sitemap post map", () => {
  const files = shopFixture();
  delete files[blogPage];
  assert.deepEqual(checkPageMetadata(files), ["/blog/[slug]: post sitemap entries have no page"]);
});

test("requires indexable metadata for successful blog posts with a missing-record fallback", () => {
  for (const robots of ['{ index: false }', '{ index: true, googleBot: "noindex" }']) {
    const files = shopFixture();
    files[blogPage] = files[blogPage].replace('title: "Post",', `title: "Post", robots: ${robots},`);
    assert.deepEqual(checkPageMetadata(files), ["/blog/[slug]: noindex route must stay out of sitemap"]);
  }
});

test("requires concrete services to appear in the sitemap", () => {
  const files = shopFixture();
  files[shopPathsPath] = files[shopPathsPath].replace('{ slug: "google-maps", title: "Maps", intro: "Map coverage" },', "");
  assert.ok(checkPageMetadata(files).includes("/services/google-maps: indexed route missing from sitemap"));
});

test("requires actual metadata helper fields and matching canonical", () => {
  const cases = [
    ["return { title, description,", "return { title,", "missing metadata description"],
    ['"/services/" + slug', '"/wrong/" + slug', "canonical must equal /services/google-maps"],
    ["intro: description", "title: description", "cannot resolve visibilityMetadata description"],
  ];
  for (const [from, to, expected] of cases) {
    const files = shopFixture();
    files[helperPath] = files[helperPath].replace(from, to);
    assert.ok(checkPageMetadata(files).includes("/services/google-maps: " + expected));
  }
});

test("ignores unrelated helpers and rejects mismatched helper arguments", () => {
  const files = shopFixture();
  files[guidePage] = files[guidePage].replace("VisibilityGuide", "Unrelated");
  assert.ok(checkPageMetadata(files).includes("/services/google-maps: missing metadata title"));
  files[guidePage] = shopFixture()[guidePage].replace('"google-maps"', '"google-ads"');
  assert.ok(checkPageMetadata(files).includes("/services/google-maps: cannot resolve visibilityMetadata"));
});

test("rejects arbitrary empty metadata branches", () => {
  for (const [path, from, to, route] of [
    [dynamicService, "servicesContent, slug", 'servicesContent, "wrong"', "/services/[slug]"],
    [blogPage, "!post", "!params", "/blog/[slug]"],
  ]) {
    const files = shopFixture();
    files[path] = files[path].replace(from, to);
    assert.ok(checkPageMetadata(files).includes(route + ": missing canonical metadata"));
  }
});

test("reports missing sitemap spreads even when a path is unresolvable", () => {
  const files = shopFixture();
  files[sitemapPath] = files[sitemapPath].replace("...serviceRoutes, ", "");
  files[shopPathsPath] = files[shopPathsPath].replace('"/engine"', '"engine"');
  const errors = checkPageMetadata(files);
  assert.ok(errors.includes("sitemap must include ...serviceRoutes"));
  assert.ok(errors.includes("src/app/sitemap.ts: cannot resolve staticRoutes path"));
});

test("rejects service URL drift and stale dynamic service entries", () => {
  const files = shopFixture();
  files[sitemapPath] = files[sitemapPath].replace("/services/", "/other/");
  assert.ok(checkPageMetadata(files).includes("src/app/sitemap.ts: cannot resolve serviceRoutes URLs"));
  files[sitemapPath] = shopFixture()[sitemapPath].replace("({ slug })", "({ ...slug })");
  assert.ok(checkPageMetadata(files).includes("src/app/sitemap.ts: cannot resolve serviceRoutes URLs"));
  files[sitemapPath] = shopFixture()[sitemapPath];
  files["src/lib/services-content.ts"] = "export const servicesContent = {};";
  assert.ok(checkPageMetadata(files).includes("/services/google-ads: service sitemap entry has no page"));
});

test("rejects static and post maps that discard or replace their URL segment", () => {
  for (const [from, to, expected] of [
    ['${base}${path}', '${base}', "staticRoutes URLs"],
    ['path => ({ url:', 'ignored => ({ url:', "staticRoutes URLs"],
    ['${base}/blog/${post.slug}', '${base}/blog/', "postRoutes URLs"],
    ['${base}/blog/${post.slug}', '${base}/blog/${other.slug}', "postRoutes URLs"],
    ['url: \`${base}${path}\`', 'url: \`${base}${path}\`, ...overrides', "staticRoutes URLs"],
    ['url: \`${base}${path}\`', 'url: \`${base}${path}\`, url: base', "staticRoutes URLs"],
  ]) {
    const files = shopFixture();
    const original = files[sitemapPath];
    files[sitemapPath] = original.replace(from, to);
    assert.notEqual(files[sitemapPath], original);
    assert.ok(checkPageMetadata(files).some(error => error.includes(expected)));
  }
});

test("rejects extra literal, unknown and duplicate sitemap entries", () => {
  for (const extra of ['{ url: base + "/rank" }', "...supplementalRoutes", "...staticRoutes"]) {
    const files = shopFixture();
    files[sitemapPath] = files[sitemapPath].replace("...postRoutes]", `...postRoutes, ${extra}]`);
    assert.ok(checkPageMetadata(files).includes("sitemap must return only one spread of each known route collection"));
  }
});

test("checks noindex on listed dynamic services and excludes concrete overrides", () => {
  for (const robots of ['{ index: false }', '"noindex, follow"']) {
    const files = shopFixture();
    files[dynamicService] = files[dynamicService].replace('title: "Service",', `title: "Service", robots: ${robots},`);
    assert.deepEqual(checkPageMetadata(files), ["/services/[slug]: noindex route must stay out of sitemap"]);
    files["src/app/services/google-ads/page.tsx"] = page("/services/google-ads");
    assert.deepEqual(checkPageMetadata(files), []);
  }
});

test("both slug canonicals require the slug from their request params", () => {
  const declaration = "const { slug } = await params;";
  for (const [path, route] of [[blogPage, "/blog/[slug]"], [dynamicService, "/services/[slug]"]]) {
    const cases = [
      [declaration, 'const slug = "fixed";'],
      [declaration, 'const { slug } = await Promise.resolve({ slug: "fixed" });'],
      [declaration, 'const { slug = "fixed" } = await params;'],
      [declaration, 'const { ...slug } = await params;'],
      [declaration, 'const { ["slug"]: slug } = await params;'],
      ["{ params }", '{ params = Promise.resolve({ slug: "fixed" }) }'],
      ["{ params }", '{ params: request }, params = Promise.resolve({ slug: "fixed" })'],
      ["async function", "function"],
      [declaration, declaration + ' { const slug = "fixed";', true],
      [declaration, declaration + ' try { throw "fixed"; } catch (slug) {', true],
      [declaration, declaration + ' for (const { slug } of previews) {', true],
      [declaration, declaration + ' (() => { slug = "fixed"; })();'],
      [declaration, declaration + ' ({ slug } = preview);'],
      [declaration, declaration + ' for (slug of previews) {}'],
      [declaration, declaration + ' params = Promise.resolve(preview);'],
    ];
    for (const [from, to, nestedBlock] of cases) {
      const files = fixture();
      const source = files[path].replace(from, to);
      files[path] = nestedBlock ? source.replace("\n      }", "\n        }\n      }") : source;
      assert.notEqual(files[path], fixture()[path], to);
      assert.deepEqual(checkPageMetadata(files), [`${route}: canonical must equal ${route}`], to);
    }
  }
});

test("a return before request slug initialization cannot pass", () => {
  for (const [path, route] of [[blogPage, "/blog/[slug]"], [dynamicService, "/services/[slug]"]]) {
    const files = fixture();
    const declaration = "const { slug } = await params;";
    const canonical = '`' + route.replace("[slug]", "${slug}") + '`';
    files[path] = files[path].replace(declaration, `
      if (preview) return { title: "Preview", description: "Preview", alternates: { canonical: ${canonical} } };
      ${declaration}
    `);
    const error = `${route}: canonical must equal ${route}`;
    assert.deepEqual(checkPageMetadata(files), [error, error]);
  }
});

test("fixed slugs cannot qualify an empty result as an unknown-record fallback", () => {
  for (const [path, route] of [[blogPage, "/blog/[slug]"], [dynamicService, "/services/[slug]"]]) {
    const files = shopFixture();
    files[path] = files[path].replace("const { slug } = await params;", 'const slug = "fixed";');
    assert.ok(checkPageMetadata(files).includes(`${route}: missing canonical metadata`));
  }
});

test("validates blank local metadata aliases and shorthand in static pages and generators", () => {
  const files = fixture();
  files["src/app/about/page.tsx"] = page("/about")
    .replace('const description = "Useful page";', 'const description = ` \t`; const blank = " "; const title = blank;')
    .replace('title: "Page",', "title,");
  files[blogPage] = files[blogPage].replace('return { title: "Post", description: "Post",',
    'const title = " "; const description = ``; return { title: title, description,');
  assert.deepEqual(checkPageMetadata(files), [
    "/about: missing metadata title",
    "/about: missing metadata description",
    "/blog/[slug]: missing metadata title",
    "/blog/[slug]: missing metadata description",
  ]);
});

test("validates title.absolute and respects nested property overrides", () => {
  for (const [title, label, failure] of [
    ['{}', "title.absolute", "missing"],
    ['{ default: "Fallback" }', "title.absolute", "missing"],
    ['{ absolute: null }', "title.absolute", "missing"],
    ['{ absolute: undefined }', "title.absolute", "missing"],
    ['{ absolute: false }', "title.absolute", "missing"],
    ['{ absolute: { absolute: "Nested" } }', "title.absolute", "missing"],
    ['{ absolute: "Valid", ...overrides }', "title.absolute", "cannot resolve"],
    ['{ absolute: "Valid", ...{ absolute: blank } }', "title.absolute", "missing"],
    ['absoluteTitle', "title.absolute", "missing"],
    ['false', "title", "missing"],
  ]) {
    const files = fixture();
    files["src/app/about/page.tsx"] = 'const blank = " "; const absolute = blank; const absoluteTitle = { absolute };\n' +
      page("/about").replace('title: "Page",', `title: ${title},`);
    assert.deepEqual(checkPageMetadata(files), [`/about: ${failure} metadata ${label}`], title);
  }
  const files = fixture();
  files["src/app/about/page.tsx"] = 'const absolute = "Present";\n' +
    page("/about").replace('title: "Page",', "title: { ...overrides, absolute },");
  assert.deepEqual(checkPageMetadata(files), []);
});

test("checks the actual text binding and rejects forward or mutable definitions", () => {
  const files = fixture();
  files[blogPage] = files[blogPage].replace('return { title: "Post", description: "Post",',
    'const title = "Present"; { const title = " "; return { title, description,')
    .replace('\n      }', '\n        const description = "Too late";\n      }\n      }');
  assert.deepEqual(checkPageMetadata(files), [
    "/blog/[slug]: missing metadata title",
    "/blog/[slug]: missing metadata description",
  ]);
  files[blogPage] = fixture()[blogPage];
  for (const source of [
    page("/about").replace("const description", "let description"),
    page("/about").replace("export const metadata", 'const description = " "; export const metadata'),
  ]) {
    files["src/app/about/page.tsx"] = source;
    assert.deepEqual(checkPageMetadata(files), ["/about: missing metadata description"]);
  }
});

test("the slug check is scoped to generateMetadata", () => {
  const files = fixture();
  for (const path of [blogPage, dynamicService]) {
    files[path] = files[path].replace("function Page() { return null; }",
      "async function Page({ params }) { const { slug } = await params; return slug; }");
  }
  assert.deepEqual(checkPageMetadata(files), []);
});

function visibilityFixture() {
  const files = shopFixture();
  files[shopPathsPath] = files[shopPathsPath].replace('export const paths = [', `export const paths = [
    { slug: "ai-search", title: "AI Search", intro: "AI search visibility" },`);
  files["src/app/services/ai-search/page.tsx"] = files[guidePage].replace('"google-maps"', '"ai-search"');
  return files;
}

const visibilityRoutes = ["/services/ai-search", "/services/google-maps"];

test("rejects an unresolved shop slug before a later channel match", () => {
  const files = visibilityFixture();
  files[shopPathsPath] = files[shopPathsPath].replace(
    'intro: "AI search visibility"',
    'intro: "AI search visibility", ...(true ? { slug: "google-maps" as const } : {})',
  );
  assert.deepEqual(checkPageMetadata(files), [
    `${sitemapPath}: cannot read shop path slug`,
    ...visibilityRoutes.flatMap(route => [
      `${route}: cannot resolve visibilityMetadata title`,
      `${route}: cannot resolve visibilityMetadata description`,
    ]),
  ]);
});

test("uses effective shop slugs in sitemap routes and selects the first matching channel", () => {
  const files = visibilityFixture();
  files[shopPathsPath] = files[shopPathsPath]
    .replace('slug: "ai-search",', 'slug: "missing-page", ...{ ["slug"]: "ai-search" },')
    .replace('slug: "google-maps",', '"slug": "missing-page", ["slug"]: "google-maps",')
    .replace('] as const;', '{ slug: "google-maps", title: "", intro: "" },\n    ] as const;');
  assert.deepEqual(checkPageMetadata(files), []);
  delete files["src/app/services/ai-search/page.tsx"];
  assert.deepEqual(checkPageMetadata(files), ["/services/ai-search: service sitemap entry has no page"]);
});

test("rejects ambiguous or nonliteral effective shop slugs", () => {
  for (const override of ['[key]: "google-maps"', "slug", 'slug: chooseSlug()', '...{ ...extra }']) {
    const files = visibilityFixture();
    files[shopPathsPath] = files[shopPathsPath].replace(
      'intro: "AI search visibility"', `intro: "AI search visibility", ${override}`,
    );
    assert.deepEqual(checkPageMetadata(files), [
      `${sitemapPath}: cannot read shop path slug`,
      ...visibilityRoutes.flatMap(route => [
        `${route}: cannot resolve visibilityMetadata title`,
        `${route}: cannot resolve visibilityMetadata description`,
      ]),
    ], override);
  }
});

test("rejects effective shop text overrides for both visibility routes", () => {
  for (const [override, keys] of [
    ['...(true ? { title: "", intro: " " } : {})', ["title", "description"]],
    ['title: ""', ["title"]],
    ['"intro": " "', ["description"]],
    ['...{ ...{ ["title"]: "" } }', ["title"]],
    ['["intro"]: ""', ["description"]],
    ['[key]: "value"', ["title", "description"]],
    ['title, intro', ["title", "description"]],
  ]) {
    const files = visibilityFixture();
    files[shopPathsPath] = files[shopPathsPath].replace(
      /slug: "(ai-search|google-maps)", (title: "[^"]+", intro: "[^"]+")/g,
      `$2, ${override}, slug: "$1"`,
    );
    assert.deepEqual(checkPageMetadata(files),
      visibilityRoutes.flatMap(route => keys.map(key => `${route}: cannot resolve visibilityMetadata ${key}`)),
      override);
  }
});

test("accepts later definite shop fields and spreads of unrelated properties", () => {
  const files = visibilityFixture();
  files[shopPathsPath] = files[shopPathsPath]
    .replaceAll('{ slug:', '({ ...overrides, slug:')
    .replace(/(intro: "[^"]+") },/g, '$1, ...{ other: "literal" }, ...(flag ? { other: "conditional" } : {}) }),');
  assert.deepEqual(checkPageMetadata(files), []);
});

test("accepts renamed visibility parameters and an unrelated page slug binding", () => {
  const files = visibilityFixture();
  assert.deepEqual(checkPageMetadata(files), []);
  files[helperPath] = files[helperPath]
    .replace("channel(slug) {", "channel(lookupSlug) {")
    .replace("item.slug === slug", "item.slug === lookupSlug")
    .replace("visibilityMetadata(slug)", "visibilityMetadata(topic)")
    .replace("= channel(slug);", "= channel(topic);")
    .replace('"/services/" + slug', '"/services/" + topic') + `
      export default function VisibilityGuide({ slug }) {
        slug = "ai-search";
      }
    `;
  assert.deepEqual(checkPageMetadata(files), []);
});

test("rejects helper parameter overwrites and shadowing for both visibility routes", () => {
  const from = "export function visibilityMetadata(slug) {";
  for (const statement of [
    'slug = "google-maps";',
    '(() => { slug = "google-maps"; })();',
    '({ slug } = { slug: "google-maps" });',
    'for (slug of ["google-maps"]) {}',
    '{ const slug = "google-maps"; }',
    'try {} catch (slug) {}',
  ]) {
    const files = visibilityFixture();
    files[helperPath] = files[helperPath].replace(from, from + statement);
    const errors = checkPageMetadata(files);
    for (const route of visibilityRoutes) {
      assert.ok(errors.includes(`${route}: canonical must equal ${route}`), statement);
      assert.ok(errors.includes(`${route}: cannot resolve visibilityMetadata title`), statement);
    }
  }
});

test("requires an ordinary single parameter for the visibility helper", () => {
  for (const parameter of ['slug = "google-maps"', '...slug', 'slug, other', '{ slug }']) {
    const files = visibilityFixture();
    files[helperPath] = files[helperPath].replace("visibilityMetadata(slug)", `visibilityMetadata(${parameter})`);
    assert.deepEqual(checkPageMetadata(files), visibilityRoutes.map(route =>
      `${route}: cannot read visibilityMetadata results`), parameter);
  }
});

test("requires a unique earlier visibility canonical const belonging to the helper", () => {
  const declaration = 'const canonical = "/services/" + slug;';
  for (const [from, to] of [
    [declaration, declaration.replace("const", "let")],
    [declaration, declaration + ' canonical = "/services/google-maps";'],
    [declaration, declaration.repeat(2)],
    [declaration, '{ const canonical = "/services/ai-search"; return { title, description, alternates: { canonical } }; }' + declaration],
    [declaration, 'if (preview) return { title, description, alternates: { canonical } };' + declaration],
    [declaration, 'const canonical = "/services/" + otherSlug;'],
  ]) {
    const files = visibilityFixture();
    files[helperPath] = files[helperPath].replace(from, to);
    const errors = checkPageMetadata(files);
    for (const route of visibilityRoutes) {
      assert.ok(errors.includes(`${route}: canonical must equal ${route}`), to);
    }
  }
});

test("verifies visibility channel inputs, imported paths, and returned item bindings", () => {
  for (const [from, to] of [
    ["function channel(slug) {", 'function channel(slug) { slug = "google-maps";'],
    ["function channel(slug) {", 'function channel(slug) { (() => { ({ slug } = preview); })();'],
    ["function channel(slug) {", 'function channel(slug = "google-maps") {'],
    ["function channel(slug) {", 'function channel(slug, paths) {'],
    ["function channel(slug) {", 'function channel(slug) { const paths = [];'],
    ["item => item.slug === slug", "slug => slug.slug === slug"],
    ["item => item.slug === slug", "item => item.slug == slug"],
    ["item => item.slug === slug", "(item, slug) => item.slug === slug"],
    ["const item =", "let item ="],
    ["return item;", 'return paths[0];'],
    ["return item;", '{ const item = paths[0]; return item; }'],
    ["if (!item)", 'if (preview) return item; if (!item)'],
    ["export function visibilityMetadata(slug) {", 'export function visibilityMetadata(slug) { const channel = () => preview;'],
    ["= channel(slug);", '= channel("google-maps");'],
  ]) {
    const files = visibilityFixture();
    files[helperPath] = files[helperPath].replace(from, to);
    assert.deepEqual(checkPageMetadata(files), visibilityRoutes.flatMap(route => [
      `${route}: cannot resolve visibilityMetadata title`,
      `${route}: cannot resolve visibilityMetadata description`,
    ]), to);
  }
});
