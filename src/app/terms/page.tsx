import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui";
import { brandImage } from "@/lib/brand";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms governing use of the ${site.name} website, audits, and resources.`,
  alternates: { canonical: "/terms" },
  openGraph: {
    images: [brandImage],
    title: `Terms of Service | ${site.name}`,
    description: `Terms governing use of the ${site.name} website, audits, and resources.`,
    url: `${site.url}/terms`,
    type: "website",
  },
};

const termsSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${site.url}/terms#webpage`,
      url: `${site.url}/terms`,
      name: `Terms of Service | ${site.name}`,
      description: metadata.description,
      dateModified: "2026-12-22",
      isPartOf: websiteRef,
      about: orgRef,
    },
    breadcrumbs([{ name: "Terms of Service", path: "/terms" }]),
  ],
};

const headingClass = "font-display text-xl font-bold text-shop";
const linkClass =
  "rounded-sm text-rust underline underline-offset-4 hover:text-shop focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust";

export default function TermsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(termsSchema)}
      />
      <PageHeader
        eyebrow="Legal"
        title="Terms of Service"
        subtitle="The rules for using this website, its audits, and its resources."
      />
      <section className="pb-20">
        <Container>
          <div className="mx-auto max-w-3xl space-y-6 text-copy">
            <p className="text-sm text-copy">
              Last updated: December 22, 2026
            </p>
            <p>
              These terms govern your use of the {site.name} website. By using
              the site, you agree to these terms. If you do not agree, do not use
              the site.
            </p>

            <h2 className={headingClass}>Acceptable use</h2>
            <p>
              You may use this site for lawful business and informational
              purposes. You may not interfere with the site, attempt unauthorized
              access, submit malicious code, misuse forms, scrape the site in a
              way that burdens its systems, or use its content to violate another
              person&apos;s rights.
            </p>

            <h2 className={headingClass}>Audits and free resources</h2>
            <p>
              Website audits, calculators, articles, reports, and other free
              resources are general educational information based on the inputs
              and data available at the time. They are not legal, tax, or
              financial advice and may not identify every issue affecting your
              business.
            </p>

            <h2 className={headingClass}>Marketing results</h2>
            <p>
              Examples, projections, rankings, traffic, lead counts, and case
              studies are not promises of future performance. Search engines,
              advertising platforms, competitors, markets, budgets, websites,
              and your shop&apos;s response to leads all affect results. We do not
              guarantee a particular ranking, lead volume, cost per lead,
              revenue, or return on investment from use of this site or its free
              resources.
            </p>

            <h2 className={headingClass}>Paid services</h2>
            <p>
              These website terms do not purchase or define paid marketing
              services. Scope, deliverables, pricing, billing, duration,
              cancellation, account access, and other service terms are governed
              by the signed agreement or order that applies to that engagement.
              If that agreement conflicts with these website terms, the signed
              agreement controls for the paid service.
            </p>

            <h2 className={headingClass}>Third-party services and links</h2>
            <p>
              The site may embed or link to services and websites operated by
              others. Their terms, privacy practices, content, and availability
              are their responsibility. A link does not imply that AGMP controls
              or endorses everything on the third-party site.
            </p>

            <h2 className={headingClass}>Ownership</h2>
            <p>
              Unless stated otherwise, AGMP owns or licenses the site design,
              text, graphics, branding, and original resources. You may view and
              use them for your internal evaluation of AGMP, but you may not
              republish, sell, or create derivative commercial materials from
              them without written permission. Third-party names and marks
              belong to their respective owners.
            </p>

            <h2 className={headingClass}>Availability and changes</h2>
            <p>
              We may change, suspend, or discontinue site features and may update
              these terms. We work to keep information useful and the site
              available, but provide the website and free resources on an
              &quot;as available&quot; basis to the extent permitted by law.
            </p>

            <h2 className={headingClass}>Privacy</h2>
            <p>
              Our{" "}
              <a className={linkClass} href="/privacy">
                Privacy Policy
              </a>{" "}
              explains how this site handles information.
            </p>

            <h2 className={headingClass}>Contact</h2>
            <p>
              Questions about these terms can be sent to{" "}
              <a href={`mailto:${site.email}`} className={linkClass}>
                {site.email}
              </a>
              .
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
