import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Container } from "@/components/ui";
import { brandImage } from "@/lib/brand";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.name} collects, uses, and protects information submitted through this website.`,
  alternates: { canonical: "/privacy" },
  openGraph: {
    images: [brandImage],
    title: `Privacy Policy | ${site.name}`,
    description: `How ${site.name} handles information submitted through this website.`,
    url: `${site.url}/privacy`,
    type: "website",
  },
};

const policySchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${site.url}/privacy#webpage`,
      url: `${site.url}/privacy`,
      name: `Privacy Policy | ${site.name}`,
      description: metadata.description,
      dateModified: "2026-12-22",
      isPartOf: websiteRef,
      about: orgRef,
    },
    breadcrumbs([{ name: "Privacy Policy", path: "/privacy" }]),
  ],
};

const headingClass = "font-display text-xl font-bold text-shop";
const linkClass =
  "rounded-sm text-rust underline underline-offset-4 hover:text-shop focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust";

export default function PrivacyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(policySchema)}
      />
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        subtitle="What this website collects, why we use it, and the choices available to you."
      />
      <section className="pb-20">
        <Container>
          <div className="mx-auto max-w-3xl space-y-6 text-copy">
            <p className="text-sm text-copy">
              Last updated: December 22, 2026
            </p>
            <p>
              {site.name} (&quot;AGMP,&quot; &quot;we,&quot; or &quot;us&quot;)
              operates this website. This policy describes the information we
              collect through the site and how we use it.
            </p>

            <h2 className={headingClass}>Information you provide</h2>
            <p>
              When you request an audit, ask about services, book a growth call,
              or use a contact form, you may provide your name, shop or company
              name, email address, phone number, website, job choice, and a
              message. Please do not submit sensitive personal information.
            </p>

            <h2 className={headingClass}>Information collected automatically</h2>
            <p>
              The site may collect the page and landing page you visited,
              referring page, browser and device details, approximate location,
              interaction and performance data, and campaign details such as
              UTM parameters (including utm_source) or advertising click IDs
              (including gclid). We use browser session storage to keep
              attribution details during your current visit; session storage is
              normally cleared when that browser session ends.
            </p>

            <h2 className={headingClass}>Tools used on this website</h2>
            <p>The site currently uses or can use these service providers:</p>
            <ul className="list-disc space-y-3 pl-6">
              <li>
                <strong className="text-shop">MyWebAudit</strong> provides the
                shop search and audit widget on the audit page and can also
                show an AI visibility audit on other pages. See the{" "}
                <a
                  className={linkClass}
                  href="https://www.mywebaudit.com/privacy-policy"
                  rel="noreferrer"
                  target="_blank"
                >
                  MyWebAudit privacy policy
                </a>
                .
              </li>
              <li>
                <strong className="text-shop">Microsoft Clarity</strong> helps
                us understand how visitors use the site through interaction and
                session data, including session recordings. We use attribution
                details to group sessions. See the{" "}
                <a
                  className={linkClass}
                  href="https://clarity.microsoft.com/privacy"
                  rel="noreferrer"
                  target="_blank"
                >
                  Microsoft Clarity privacy statement
                </a>
                .
              </li>
              <li>
                <strong className="text-shop">
                  Vercel Web Analytics and Speed Insights
                </strong>{" "}
                help us measure visits, performance, and reliability when
                enabled. See Vercel&apos;s{" "}
                <a
                  className={linkClass}
                  href="https://vercel.com/docs/analytics/privacy-policy"
                  rel="noreferrer"
                  target="_blank"
                >
                  Web Analytics privacy information
                </a>{" "}
                and{" "}
                <a
                  className={linkClass}
                  href="https://vercel.com/docs/speed-insights/privacy-policy"
                  rel="noreferrer"
                  target="_blank"
                >
                  Speed Insights privacy information
                </a>
                .
              </li>
              <li>
                <strong className="text-shop">GlassLeads</strong> receives
                permitted lead and conversion events so we can deliver
                inquiries, preserve attribution, and measure the site.
              </li>
            </ul>

            <p>
              Use the{" "}
              <a className={linkClass} href="/audit">
                free audit page
              </a>{" "}
              to search for your shop through MyWebAudit. If you can&apos;t
              find your shop or load the search, use the Text Matt or Email Matt
              link to request a free audit directly.
            </p>

            <h2 className={headingClass}>How we use information</h2>
            <p>
              We use information to respond to requests, provide audits and
              requested resources, schedule calls, deliver and improve the site,
              measure marketing, maintain security, and operate our business.
              When automated email follow-up is configured, only non-test audit
              submissions may be sent to it. Call-tap, text-tap, and form submission
              events can be used for measurement and routing as configured.
              These events and test audits are excluded from that automated
              follow-up.
            </p>
            <p>
              We do not sell personal information. We may share information with
              service providers that help us operate the site and respond to
              your request, or when required by law or necessary to protect
              rights and safety.
            </p>

            <h2 className={headingClass}>Retention and your choices</h2>
            <p>
              We retain information only as long as reasonably needed for the
              purposes above, our records, security, and legal obligations. You
              can limit cookies in your browser, although parts of the site may
              work differently. To ask about, correct, or request deletion of
              information you submitted directly to AGMP, contact us below. We
              may need to verify your request and may retain records when the law
              permits or requires it.
            </p>

            <h2 className={headingClass}>Children</h2>
            <p>
              This business website is not directed to children under 13, and we
              do not knowingly collect their personal information.
            </p>

            <h2 className={headingClass}>Policy changes</h2>
            <p>
              We may update this policy as the site or our practices change. The
              date above identifies the latest revision.
            </p>

            <h2 className={headingClass}>Contact</h2>
            <p>
              Questions or privacy requests can be sent to{" "}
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
