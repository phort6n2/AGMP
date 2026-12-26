import assert from "node:assert/strict";
import { checkStructuredData } from "./check-structured-data.mjs";

const routeParameter = "{ params }: { params: Promise<{ slug: string }> }";
const routeBinding = "const { slug } = await params;";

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
    import { ORG_ID, WEBSITE_ID, FOUNDER_ID } from "@/lib/schema";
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
    import { site } from "@/lib/site";
    import { orgRef } from "@/lib/schema";
    export default async function ServicePage(${routeParameter}) {
      ${routeBinding}
      const schema = { "@graph": [
        { "@type": "Service", provider: orgRef, url: \`\${site.url}/services/\${slug}\` },
        { "@type": "FAQPage", mainEntity: [] },
        { "@type": "BreadcrumbList", itemListElement: [] },
      ] };
      return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
    }
  `,
  "src/app/blog/[slug]/page.tsx": `
    import { site } from "@/lib/site";
    import { orgRef, websiteRef } from "@/lib/schema";
    export default async function BlogPage(${routeParameter}) {
      ${routeBinding}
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
    withChange(
      path,
      `function ${component}(${variable === "schema" ? routeParameter : ""})`,
      `function ${component}({ ${variable} })`,
    ),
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

  let local;
  if (variable === "schema") {
    local = files[path].replace(routeBinding, routeBinding + "\nif (!entry) notFound();");
  } else {
    const declarationStart = files[path].indexOf(`const ${variable} =`);
    const componentStart = files[path].indexOf("export default function");
    const declaration = files[path].slice(declarationStart, componentStart);
    local = files[path]
      .replace(declaration, "")
      .replace(
        `export default function ${component}() {`,
        `export default async function ${component}() {\nif (!entry) notFound();\n${declaration}`,
      );
  }
  local = local.replace(script, `<><div>${script}</div>{items.map(() => { return null; })}</>`);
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

const articlePath = "src/app/blog/[slug]/page.tsx";
const servicePath = "src/app/services/[slug]/page.tsx";
const layoutPath = "src/app/layout.tsx";
const schemaPath = "src/lib/schema.ts";
const publisher = "publisher: orgRef,";
for (const laterWrite of [
  "publisher: websiteRef,",
  '["publisher"]: websiteRef,',
  "get publisher() { return websiteRef; },",
  "publisher() { return websiteRef; },",
  "[dynamicKey]: websiteRef,",
  "...attributes,",
  "...(post ? { publisher: websiteRef } : {}),",
  "...(post ? {} : { publisher: websiteRef }),",
  '...{ ...{ ["publisher"]: websiteRef } },',
  "...(post && { publisher: websiteRef }),",
]) {
  expectError(
    withChange(
      articlePath,
      '"@type": "BlogPosting",\n          author: orgRef,\n          ' + publisher,
      publisher + laterWrite + '"@type": "BlogPosting", author: orgRef,',
    ),
    "BlogPosting publisher must use orgRef",
  );
}
for (const replacement of [
  publisher + "...(post ? { label: post.title } : { description: '' }),",
  publisher + "...{ ...{ label: post.title } },",
  "...{ publisher: orgRef },",
]) {
  assert.deepEqual(checkStructuredData(withChange(articlePath, publisher, replacement)), []);
}
for (const earlyWrite of ["...attributes,", "[dynamicKey]: websiteRef,"]) {
  assert.deepEqual(checkStructuredData(withChange(
    articlePath, '"@type": "BlogPosting",', earlyWrite + '"@type": "BlogPosting",',
  )), []);
}
expectError(
  withChange(articlePath, '] };', '], ...{ ["@graph"]: [] } };'),
  "missing BlogPosting node",
);
expectError(
  withChange(servicePath, '"@type": "Service",', '"@type": "Service", ...{ ["@type"]: "Thing" },'),
  "missing Service node",
);
expectError(
  withChange(layoutPath, 'founder: { "@id": FOUNDER_ID }', 'founder: { "@id": FOUNDER_ID, ...{ ["@id"]: ORG_ID } }'),
  "Organization founder must reference FOUNDER_ID",
);
expectError(
  withChange(servicePath, '/services/${slug}`', '/services/${slug}`, ...{ ["url"]: "wrong" }'),
  "Service URL must use the current slug",
);
assert.deepEqual(checkStructuredData(withChange(
  layoutPath,
  '"@id": ORG_ID, founder:',
  '"@id": ORG_ID, ...(socialProfiles.length > 0 && { sameAs: socialProfiles }), founder:',
)), []);

for (const replacement of [
  'import { websiteRef as orgRef } from "@/lib/schema";',
  'import type { orgRef } from "@/lib/schema";',
  'import { type orgRef } from "@/lib/schema";',
  'import orgRef from "@/lib/schema";',
  'import * as orgRef from "@/lib/schema";',
  'import { orgRef } from "@/lib/other";',
  'import { orgRef, websiteRef as orgRef } from "@/lib/schema";',
  'import { orgRef } from "@/lib/schema"; const orgRef = websiteRef;',
  'const orgRef = websiteRef;',
]) {
  expectError(
    withChange(servicePath, 'import { orgRef } from "@/lib/schema";', replacement),
    "Service provider must use orgRef",
  );
}

for (const [path, module, errors] of [
  ["src/lib/schema.ts", "./site", [
    "ORG_ID must use", "WEBSITE_ID must use", "FOUNDER_ID must use",
  ]],
  [servicePath, "@/lib/site", ["Service URL must use"]],
  [articlePath, "@/lib/site", [
    "BlogPosting mainEntityOfPage must use", "BlogPosting url must use",
  ]],
]) {
  const siteImport = `import { site } from "${module}";`;
  for (const replacement of [
    `import { site as config } from "${module}"; const site = config.directory;`,
    `import { directory as site } from "${module}";`,
    'import { site } from "@/lib/other";',
    `import type { site } from "${module}";`,
    `import { type site } from "${module}";`,
  ]) {
    const changed = withChange(path, siteImport, replacement);
    for (const error of errors) expectError(changed, error);
  }
  assert.deepEqual(checkStructuredData(withChange(
    path, siteImport, `import { site as site } from "${module}";`,
  )), []);
}

const dynamicRoutes = [
  [servicePath, "ServicePage", ["service page: Service URL must use the current slug"]],
  [articlePath, "BlogPage", [
    "article page: BlogPosting mainEntityOfPage must use the current slug",
    "article page: BlogPosting url must use the current slug",
  ]],
];

function routeSchemaAtModuleScope(path, component) {
  const declarationStart = files[path].indexOf("      const schema =");
  const returnStart = files[path].indexOf("      return ", declarationStart);
  const schema = files[path].slice(declarationStart, returnStart);
  const bodyStart = `export default async function ${component}`;
  return files[path].replace(schema, "").replace(bodyStart, `${schema}${bodyStart}`);
}

for (const [path, component, errors] of dynamicRoutes) {
  const shadow = 'const site = { url: "https://alternate.example" };';
  const local = withChange(path, routeBinding, `${routeBinding}\n${shadow}`);
  for (const error of errors) expectError(local, error);

  for (const replacement of [
    "",
    'const slug = "fixed";',
    'const { slug } = await { slug: "fixed" };',
    "const { slug } = await other;",
    "const { id: slug } = await params;",
    "const { slug: slug } = await params;",
    'const { slug = "fixed" } = await params;',
    "const { ...slug } = await params;",
    "const { slug, other } = await params;",
    "const { slug } = params;",
    "let { slug } = await params;",
    "if (post) { var { slug } = await params; }",
    `${routeBinding} if (post) { var slug = "fixed"; }`,
    `${routeBinding} if (post) { var params = other; }`,
    `params = Promise.resolve({ slug: "fixed" }); ${routeBinding}`,
    "const { slug } = await params, other = null;",
  ]) {
    assert.deepEqual(checkStructuredData(withChange(path, routeBinding, replacement)), errors);
  }

  for (const replacement of [
    "{ route }: { route: Promise<{ slug: string }> }",
    "{ route: params }: { route: Promise<{ slug: string }> }",
    "{ params = fallback }: Props",
    "{ ...params }: Props",
    "{ params }: Props = fallback",
    "{ params }: Props, extra: unknown",
    "params: Promise<{ slug: string }>",
  ]) {
    assert.deepEqual(checkStructuredData(withChange(path, routeParameter, replacement)), errors);
  }

  const late = files[path].replace(routeBinding, "").replace("return <script", `${routeBinding}\nreturn <script`);
  assert.deepEqual(checkStructuredData({ ...files, [path]: late }), errors);
  assert.deepEqual(checkStructuredData(withChange(
    path, `async function ${component}`, `function ${component}`,
  )), errors);
  assert.deepEqual(checkStructuredData(withChange(
    path, routeBinding, ";; /* route params */ const { /* key */ slug } = (await (params));",
  )), []);

  const moduleSchema = routeSchemaAtModuleScope(path, component);
  assert.deepEqual(checkStructuredData({ ...files, [path]: moduleSchema }), errors);
  assert.deepEqual(checkStructuredData({
    ...files, [path]: moduleSchema.replace(routeBinding, `${routeBinding}\n${shadow}`),
  }), errors);
}

for (const localArticle of [
  withChange(articlePath, "return <script", "const orgRef = websiteRef; return <script"),
  withChange(articlePath, routeParameter, "{ params, origin: orgRef }: Props"),
  withChange(articlePath, "return <script", "if (post) { var orgRef = websiteRef; } return <script"),
]) {
  expectError(localArticle, "BlogPosting publisher must use orgRef");
}
assert.deepEqual(checkStructuredData({
  ...files,
  [articlePath]: routeSchemaAtModuleScope(articlePath, "BlogPage")
    .replace(routeBinding, routeBinding + "\nconst orgRef = websiteRef;"),
}), dynamicRoutes[1][2]);

for (const [name, error] of [
  ["ORG_ID", "ORG_ID must use"],
  ["WEBSITE_ID", "WEBSITE_ID must use"],
  ["FOUNDER_ID", "FOUNDER_ID must use"],
  ["orgRef", "orgRef must reference"],
  ["websiteRef", "websiteRef must reference"],
]) {
  expectError(withChange(schemaPath, `export const ${name}`, `const ${name}`), error);
  expectError(withChange(schemaPath, `export const ${name}`, `const ${name} = {}; export const ${name}`), error);
}

console.log("structured-data guard tests passed");
