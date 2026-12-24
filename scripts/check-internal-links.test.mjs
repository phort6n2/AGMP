import assert from "node:assert/strict";
import { checkInternalLinks } from "./check-internal-links.mjs";

const files = {
  "src/app/page.tsx": `
    export default function Home() {
      return <><Link href="/services">Services</Link><a href="#proof">Proof</a></>;
    }
  `,
  "src/app/services/page.tsx": `
    export default function Services() {
      return <Link href={\`/services/\${slug}\`}>Service</Link>;
    }
  `,
  "src/app/services/[slug]/page.tsx": `export default function Service() { return null; }`,
  "src/app/blog/[slug]/page.tsx": `export default function Article() { return null; }`,
  "src/components/Nav.tsx": `
    const links = [
      { href: "/services/google-maps" },
      { href: "/blog/example?source=nav#intro" },
      { href: "https://example.com" },
      { href: "mailto:hello@example.com" },
      { href: "tel:+18557128500" },
      { href: "/logo.png" },
      { href: "/api/lead" },
    ];
  `,
};

function changed(path, from, to) {
  const next = { ...files, [path]: files[path].replace(from, to) };
  assert.notEqual(next[path], files[path], `fixture mutation did not apply: ${path}`);
  return next;
}

function expectError(next, fragment) {
  const errors = checkInternalLinks(next);
  assert.ok(errors.some((error) => error.includes(fragment)), `${fragment}\n${errors.join("\n")}`);
}

assert.deepEqual(checkInternalLinks(files), []);

expectError(
  changed("src/app/page.tsx", 'href="/services"', 'href="/missing"'),
  'href "/missing" has no page route',
);
expectError(
  changed("src/components/Nav.tsx", 'href: "/services/google-maps"', 'href: "services"'),
  'relative internal href "services"',
);
expectError(
  changed("src/components/Nav.tsx", 'href: "/services/google-maps"', 'href: "javascript:void(0)"'),
  "javascript URLs are not allowed",
);
expectError(
  changed("src/app/services/[slug]/page.tsx", "return null", 'return <Link href="/gone" />'),
  'href "/gone" has no page route',
);

const withoutHome = { ...files };
delete withoutHome["src/app/page.tsx"];
expectError(withoutHome, "missing src/app/page.tsx route");

expectError(
  { ...files, "src/components/Nav.tsx": "const broken = {" },
  "invalid TypeScript syntax",
);

assert.deepEqual(
  checkInternalLinks({
    ...files,
    "src/app/(marketing)/contact/page.tsx": `export default function Contact() { return null; }`,
    "src/components/ContactLink.tsx": `export const ContactLink = <a href="/contact">Contact</a>;`,
  }),
  [],
);

console.log("internal-link guard tests passed");
