import { brandImage } from "@/lib/brand";
import Link from "next/link";
import type { Metadata } from "next";
import { Container, SectionHeading, Button } from "@/components/ui";
import { PageHeader } from "@/components/PageHeader";
import { CtaBand } from "@/components/CtaBand";
import { DirectoryProof } from "@/components/DirectoryProof";
import { IconChart, IconCheck, IconMap, IconShield } from "@/components/Icons";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import { caseStudy } from "@/lib/shop-paths";
import { shopTypes, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Results & Verifiable Proof",
  description:
    "See the proof behind Auto Glass Marketing Pros: an inspectable national shop directory, transparent measurement, and month-to-month accountability.",
  alternates: { canonical: "/reviews" },
  openGraph: {
    images: [brandImage],
    title: "Results & Verifiable Proof | Auto Glass Marketing Pros",
    description:
      "Why auto glass shops trust AGMP: honest communication, deep industry focus, and month-to-month accountability.",
    url: `${site.url}/reviews`,
    type: "website",
  },
};

const proofPoints = [
  {
    icon: IconMap,
    title: "A live national directory",
    body: "Windshield Repair HQ covers auto glass shops in all 50 states. It is a public, inspectable example of the auto glass search work we build and operate.",
  },
  {
    icon: IconChart,
    title: "Measurement tied to opportunities",
    body: "We connect qualified calls and forms to the channel that created them. Shop-recorded bookings stay separate from the marketing opportunities we can verify.",
  },
  {
    icon: IconShield,
    title: "Accountability in writing",
    body: "Managed Google Ads runs in the shop's own account. The scope, reporting and terms for every engagement are stated before work begins.",
  },
];

const evidenceStandard = [
  ["Market and service", "The place, job type and audience included in the result."],
  ["Time window", "The exact start and end dates, including any comparison period."],
  ["Starting point", "The baseline before the documented work began."],
  ["Work completed", "The pages, campaigns or tracking changes included in the period."],
  ["Measured change", "The metric, its source and what it does and does not count."],
  ["Limits and permission", "Known gaps, outside factors and the shop's approval to publish."],
] as const;

const reasons = [
  "Plain-language updates",
  "Auto glass industry focus",
  "Clear scope, terms and reporting",
  "Measurements with a source and timeframe",
  "One dedicated point of contact",
  "Opportunities and shop-recorded bookings shown separately",
];

export default function ReviewsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript({
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbs([{ name: "Results & proof", path: "/reviews" }]),
            {
              "@type": "WebPage",
              "@id": `${site.url}/reviews#webpage`,
              url: `${site.url}/reviews`,
              name: "Results & Verifiable Proof",
              description: metadata.description,
              isPartOf: websiteRef,
              about: orgRef,
            },
          ],
        })}
      />
      <PageHeader
        eyebrow="Results & proof"
        title={
          <>
            How we measure{" "}
            <span className="text-gradient">booked work.</span>
          </>
        }
        subtitle="We're building our client-results library the honest way. Until a shop gives us permission to publish its name and numbers, we will show what is verifiable and be precise about what is not."
      >
        <Button href="/audit" size="lg" withArrow>
          Audit my shop
        </Button>
      </PageHeader>

      <section className="pb-6">
        <Container>
          <div className="mx-auto max-w-3xl rounded-xl border border-rule bg-[#ffebdc] px-6 py-5 text-center">
            <p className="text-sm leading-relaxed text-copy">
              <span className="font-semibold text-shop">No borrowed stars. No anonymous success quotes.</span>{" "}
              A published client result must meet the evidence standard below and have the shop&apos;s permission.
            </p>
          </div>
        </Container>
      </section>

      <section className="py-12">
        <Container>
          <div className="grid gap-5 md:grid-cols-3">
            {proofPoints.map((point) => (
              <article key={point.title} className="glass-card rounded-xl p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffebdc] text-rust">
                  <point.icon className="h-5 w-5" />
                </span>
                <h2 className="mt-5 font-display text-xl font-bold text-shop">
                  {point.title}
                </h2>
                <p className="mt-3 leading-relaxed text-copy">{point.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12">
        <Container>
          <div className="grid gap-8 rounded-xl border border-rule bg-white p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.13em] text-rust">
                Case study / Our own directory
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-shop">
                Trace the work yourself.
              </h2>
              <p className="mt-4 leading-relaxed text-copy">
                Windshield Repair HQ is AGMP&apos;s directory, not a client result. Follow a local search to a city page, inspect a listing and see what a shop owner can verify without sending a quote request.
              </p>
              <Link
                href={caseStudy}
                className="mt-6 inline-flex min-h-12 items-center rounded-[7px] border border-shop px-6 py-3 font-semibold text-rust transition-colors hover:border-rust hover:text-rust"
              >
                Read the Windshield Repair HQ case study
              </Link>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-shop">
                What every client result must show
              </h3>
              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                {evidenceStandard.map(([term, detail]) => (
                  <div key={term} className="rounded-xl border border-rule bg-white p-4">
                    <dt className="font-semibold text-shop">{term}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-copy">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Container>
      </section>

      <DirectoryProof />

      <section className="py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <SectionHeading
              eyebrow="How AGMP works"
              title={
                <>
                  What a shop owner can{" "}
                  <span className="text-gradient">expect from us</span>
                </>
              }
              subtitle="We state the scope, show the source behind each measurement and separate marketing opportunities from the bookings a shop records."
            />
            <div className="grid gap-3 sm:grid-cols-2">
              {reasons.map((reason) => (
                <div
                  key={reason}
                  className="flex items-center gap-3 rounded-xl border border-rule bg-wash px-4 py-3.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal/15 text-emerald-800">
                    <IconCheck className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-sm text-copy">{reason}</span>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="py-12">
        <Container>
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-copy">
            The kinds of auto glass shops we&apos;re built for
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {shopTypes.map((name) => (
              <div
                key={name}
                className="flex items-center justify-center rounded-xl border border-rule bg-white px-4 py-6 text-center text-sm font-semibold text-copy"
              >
                {name}
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button href="/audit" size="lg" withArrow>
              {site.ctaText}
            </Button>
          </div>
        </Container>
      </section>

      <CtaBand
        title="Want a baseline you can measure?"
        subtitle="Start with a free shop audit. We'll show you the search, conversion, and tracking gaps before we ask you to buy anything."
      />
    </>
  );
}
