import assert from "node:assert/strict";
import { checkStructuredData } from "./check-structured-data.mjs";

const files = {
  "src/lib/schema.ts": `
    import { site } from "./site";
    export const ORG_ID = \`\${site.url}/#organization\`;
    export const WEBSITE_ID = \`\${site.url}/#website\`;
    export const FOUNDER_ID = \`\${site.url}/#founder\`;
    export const orgRef = { "@id": ORG_ID };
    export const websiteRef = { "@id": WEBSITE_ID };
  `,
  "src/app/layout.tsx": `
    const jsonLd = { "@graph": [
      { "@type": "Organization", "@id": ORG_ID, founder: { "@id": FOUNDER_ID } },
      { "@type": "WebSite", "@id": WEBSITE_ID, publisher: { "@id": ORG_ID } },
      { "@type": "Person", "@id": FOUNDER_ID, worksFor: { "@id": ORG_ID } },
    ] };
    export default function Layout() {
      return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />;
    }
  `,
  "src/app/page.tsx": `
    const faqSchema = { "@type": "FAQPage", mainEntity: [] };
    export default function Home() {
      return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />;
    }
  `,
  "src/app/services/[slug]/page.tsx": `
    const schema = { "@graph": [
      { "@type": "Service", provider: orgRef, url: \`\${site.url}/services/\${slug}\` },
      { "@type": "FAQPage", mainEntity: [] },
      { "@type": "BreadcrumbList", itemListElement: [] },
    ] };
    export default function ServicePage() {
      return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
    }
  `,
  "src/app/blog/[slug]/page.tsx": `
    const schema = { "@graph": [
      {
        "@type": "BlogPosting",
        author: orgRef,
        publisher: orgRef,
        isPartOf: websiteRef,
        mainEntityOfPage: \`\${site.url}/blog/\${slug}\`,
        url: \`\${site.url}/blog/\${slug}\`,
      },
      { "@type": "BreadcrumbList", itemListElement: [] },
    ] };
    export default function BlogPage() {
      return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
    }
  `,
};

function withChange(path, from, to) {
  const changed = { ...files, [path]: files[path].replace(from, to) };
  assert.notEqual(changed[path], files[path], `fixture mutation did not apply: ${path}`);
  return changed;
}

function expectError(changed, fragment) {
  const errors = checkStructuredData(changed);
  assert.ok(errors.some((error) => error.includes(fragment)), `${fragment}\n${errors.join("\n")}`);
}

assert.deepEqual(checkStructuredData(files), []);

for (const [name, replacement] of [
  ["ORG_ID", "const ORG_ID = site.url;"],
  ["WEBSITE_ID", "const WEBSITE_ID = site.url;"],
  ["FOUNDER_ID", "const FOUNDER_ID = site.url;"],
]) {
  const declaration = files["src/lib/schema.ts"]
    .split("\n")
    .find((line) => line.includes(`const ${name} =`))
    .trim();
  expectError(withChange("src/lib/schema.ts", declaration, replacement), `${name} must use`);
}

expectError(
  withChange("src/lib/schema.ts", '{ "@id": ORG_ID }', '{ "@id": WEBSITE_ID }'),
  "orgRef must reference ORG_ID",
);
expectError(
  withChange("src/app/layout.tsx", 'publisher: { "@id": ORG_ID }', 'publisher: { "@id": WEBSITE_ID }'),
  "WebSite publisher must reference ORG_ID",
);
expectError(
  withChange("src/app/layout.tsx", 'worksFor: { "@id": ORG_ID }', 'worksFor: { "@id": WEBSITE_ID }'),
  "Person worksFor must reference ORG_ID",
);
expectError(
  withChange("src/app/layout.tsx", 'JSON.stringify(jsonLd)', 'JSON.stringify({})'),
  "jsonLd must render",
);
expectError(
  withChange("src/app/page.tsx", "mainEntity: []", "questions: []"),
  "FAQPage must include mainEntity",
);
expectError(
  withChange("src/app/page.tsx", 'type="application/ld+json"', 'type="application/json"'),
  "faqSchema must render",
);
expectError(
  withChange("src/app/services/[slug]/page.tsx", "provider: orgRef", "provider: websiteRef"),
  "Service provider must use orgRef",
);
expectError(
  withChange("src/app/services/[slug]/page.tsx", '/services/${slug}', "/services/static"),
  "Service URL must use the current slug",
);
expectError(
  withChange("src/app/services/[slug]/page.tsx", '{ "@type": "FAQPage", mainEntity: [] },', ""),
  "missing FAQPage node",
);
expectError(
  withChange("src/app/blog/[slug]/page.tsx", "author: orgRef", "author: websiteRef"),
  "BlogPosting author must use orgRef",
);
expectError(
  withChange("src/app/blog/[slug]/page.tsx", "isPartOf: websiteRef", "isPartOf: orgRef"),
  "BlogPosting isPartOf must use websiteRef",
);
expectError(
  withChange("src/app/blog/[slug]/page.tsx", 'mainEntityOfPage: `${site.url}/blog/${slug}`', 'mainEntityOfPage: site.url'),
  "BlogPosting mainEntityOfPage must use the current slug",
);

const commentedOnly = withChange(
  "src/app/page.tsx",
  'JSON.stringify(faqSchema)',
  'JSON.stringify({}) /* JSON.stringify(faqSchema) */',
);
expectError(commentedOnly, "faqSchema must render");

const pages = [
  ["src/app/layout.tsx", "jsonLd", "Layout"],
  ["src/app/page.tsx", "faqSchema", "Home"],
  ["src/app/services/[slug]/page.tsx", "schema", "ServicePage"],
  ["src/app/blog/[slug]/page.tsx", "schema", "BlogPage"],
];

for (const [path, variable, component] of pages) {
  const stringify = `JSON.stringify(${variable})`;
  const type = 'type="application/ld+json"';
  const content = `dangerouslySetInnerHTML={{ __html: ${stringify} }}`;
  const script = `<script ${type} ${content} />`;
  const wrongContent = 'dangerouslySetInnerHTML={{ __html: JSON.stringify({}) }}';
  const error = `${variable} must render`;

  for (const replacement of [
    `<script ${type} data-debug={${stringify}} />`,
    `<script ${type} data-debug={${stringify}} ${wrongContent} />`,
    `<script ${type} ${content} ${wrongContent} />`,
    `<script ${type} ${content} type="text/plain" />`,
    `<script ${type} ${content} {...attributes} />`,
    `<script ${type} dangerouslySetInnerHTML={{ __html: ${stringify}, ...attributes }} />`,
    `<script ${type} dangerouslySetInnerHTML={{ __html: ${stringify}, __html: "" }} />`,
    `<script ${type} dangerouslySetInnerHTML={{ ["__html"]: ${stringify} }} />`,
    `<script ${type} dangerouslySetInnerHTML={{ __html: JSON?.stringify(${variable}) }} />`,
    `<script ${type} dangerouslySetInnerHTML={{ __html: JSON.stringify?.(${variable}) }} />`,
    `<script ${type} dangerouslySetInnerHTML={{ __html: JSON.stringify(${variable}, () => null) }} />`,
    `<script ${type} dangerouslySetInnerHTML={{ __html: !${stringify} }} />`,
    `<template>${script}</template>`,
    `<noscript>${script}</noscript>`,
    `<textarea>${script}</textarea>`,
    `<div dangerouslySetInnerHTML={{ __html: "" }}>${script}</div>`,
    `<Wrapper>{${script}}</Wrapper>`,
    `<Wrapper content={${script}} />`,
    `<Wrapper>${script}</Wrapper>`,
    `<div>{() => ${script}}</div>`,
  ]) {
    expectError(withChange(path, script, replacement), error);
  }

  expectError(
    withChange(path, `return ${script};`, `function Unused() { return ${script}; } return null;`),
    error,
  );
  expectError(
    withChange(path, `return ${script};`, `const unused = ${script}; return <script ${type} ${wrongContent} />;`),
    error,
  );
  expectError(
    withChange(path, `return ${script};`, `if (enabled) return null; return ${script};`),
    error,
  );
  expectError(
    withChange(path, `function ${component}()`, `function ${component}({ ${variable} })`),
    error,
  );
  expectError(
    withChange(path, `return ${script};`, `const { value: ${variable} } = data; return ${script};`),
    error,
  );
  expectError(
    withChange(path, `return ${script};`, `if (enabled) { var ${variable} = {}; } return ${script};`),
    error,
  );
  expectError(
    withChange(path, `return ${script};`, `const JSON = custom; return ${script};`),
    error,
  );

  const nested = withChange(
    path,
    script,
    `(<><main><section>${script}</section></main></> satisfies React.ReactNode)`,
  );
  assert.deepEqual(checkStructuredData(nested), []);

  const declarationStart = files[path].indexOf(`const ${variable} =`);
  const componentStart = files[path].indexOf("export default function");
  const declaration = files[path].slice(declarationStart, componentStart);
  const local = files[path]
    .replace(declaration, "")
    .replace(
      `export default function ${component}() {`,
      `export default async function ${component}() {
if (!entry) notFound();
${declaration}`,
    )
    .replace(script, `<><div>${script}</div>{items.map(() => { return null; })}</>`);
  assert.deepEqual(checkStructuredData({ ...files, [path]: local }), []);
}

const templates = [
  ...[
    ["organization", "ORG_ID"],
    ["website", "WEBSITE_ID"],
    ["founder", "FOUNDER_ID"],
  ].map(([fragment, name]) => [
    "src/lib/schema.ts", `/#${fragment}`, `${name} must use`, false,
  ]),
  ["src/app/services/[slug]/page.tsx", "/services/", "Service URL must use", true],
  ["src/app/blog/[slug]/page.tsx", "/blog/", "BlogPosting mainEntityOfPage must use", true],
  ["src/app/blog/[slug]/page.tsx", "/blog/", "BlogPosting url must use", true, "url"],
];

for (const [path, suffix, error, slug, field] of templates) {
  const prefix = field ? `${field}: ` : "";
  const ending = slug ? "${slug}" : "";
  const original = prefix + "`${site.url}" + suffix + ending + "`";
  for (const replacement of [
    "` ${site.url}" + suffix + ending + "`",
    "`${site.url}" + suffix + " " + ending + "`",
    "`${site.url}" + suffix + ending + "\n`",
    "`${site?.url}" + suffix + ending + "`",
    "`${site['url']}" + suffix + ending + "`",
    "`${other.url}" + suffix + ending + "`",
    ...(slug ? ["`${site.url}" + suffix + "${entry.slug}`"] : []),
  ]) {
    expectError(withChange(path, original, prefix + replacement), error);
  }
  const formatted = prefix + "`${ site /* origin */ .\nurl }" + suffix +
    (slug ? "${ /* current route */ (slug) }" : "") + "`";
  assert.deepEqual(checkStructuredData(withChange(path, original, formatted)), []);
}

const missing = { ...files };
delete missing["src/app/page.tsx"];
expectError(missing, "missing src/app/page.tsx");
expectError(
  { ...files, "src/app/layout.tsx": "const broken = {" },
  "invalid TypeScript syntax",
);

console.log("structured-data guard tests passed");
