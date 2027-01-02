import { callHref } from "@/lib/call-topics";
import { brandImage } from "@/lib/brand";
import { orgRef, websiteRef } from "@/lib/schema";
import Link from "next/link";
import type { Metadata } from "next";
import { Container, Button, Badge, Eyebrow } from "@/components/ui";
import { CtaBand } from "@/components/CtaBand";
import { IconArrow, IconCheck, IconMessage, iconMap } from "@/components/Icons";
import { Mockup } from "@/components/Mockups";
import {
  TopFeatures,
  RhythmSection,
  IncludedGrid,
  StepsSection,
  FaqSection,
} from "@/components/ServiceSections";
import { platformContent as p } from "@/lib/platform-content";
import { services, site } from "@/lib/site";

export const metadata: Metadata = {
  title: p.metaTitle,
  description: p.metaDescription,
  alternates: { canonical: "/platform" },
  openGraph: {
    images: [brandImage],
    title: `${p.metaTitle} | ${site.name}`,
    description: p.metaDescription,
    url: `${site.url}/platform`,
    type: "website",
  },
};

export default function PlatformPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: p.metaTitle,
        description: p.metaDescription,
        url: `${site.url}/platform`,
        isPartOf: websiteRef,
        about: orgRef,
      },
      {
        "@type": "FAQPage",
        mainEntity: p.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.url },
          {
            "@type": "ListItem",
            position: 2,
            name: "Your Shop Portal",
            item: `${site.url}/platform`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40">
        <Container className="relative">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <Badge>Comes with every service</Badge>
              <h1 className="brand-title mt-6">
                {p.hero}
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-copy">
                {p.heroSub}
              </p>
              <ul className="mt-6 space-y-2.5">
                {p.outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal/15 text-emerald-800">
                      <IconCheck className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-copy">{o}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Button href="/audit" size="lg" withArrow>
                  {site.ctaText}
                </Button>
                <a
                  href={site.smsHref}
                  className="inline-flex items-center justify-center gap-2 rounded-[7px] border border-shop px-6 py-3.5 text-base font-medium text-copy transition-colors hover:border-rust hover:text-rust"
                >
                  <IconMessage className="h-5 w-5 text-rust" />
                  Text us
                </a>
              </div>
              <Link href={callHref("portal")} className="mt-3 inline-flex min-h-11 items-center font-semibold text-rust underline underline-offset-4">Request a 30-minute call →</Link>
            </div>
            <div className="min-w-0">
              <Mockup kind="portal" caption="Illustrative: the Leads tab with demo leads." />
              <p className="mx-auto mt-2 max-w-sm text-center text-sm text-copy">A missed call stays an inquiry until your team calls back, confirms a time and marks the job booked.</p>
            </div>
          </div>
        </Container>
      </section>

      <TopFeatures
        eyebrow="What matters most"
        title="The four things your shop portal does for you"
        features={p.topFeatures}
      />

      <section className="py-16">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>The problem</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-shop sm:text-4xl">
              {p.problem.title}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-copy">
              {p.problem.body}
            </p>
          </div>
        </Container>
      </section>

      <RhythmSection rhythm={p.rhythm} mockups={["alert", "coaching", "report"]} />

      <IncludedGrid title="Everything in your shop portal" items={p.included} />

      <StepsSection steps={p.steps} title="How a lead reaches you" />

      <FaqSection title="Shop portal FAQ" faqs={p.faqs} />

      <section className="py-12">
        <Container>
          <div className="text-center">
            <Eyebrow>Comes with</Eyebrow>
            <h2 className="mt-3 font-display text-2xl font-bold text-shop">
              Every service feeds the same portal
            </h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((o) => {
              const OIcon = iconMap[o.icon as keyof typeof iconMap];
              return (
                <Link
                  key={o.slug}
                  href={`/services/${o.slug}`}
                  className="glass-card group flex items-center gap-4 rounded-xl p-5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffebdc] text-rust">
                    <OIcon className="h-5 w-5" />
                  </span>
                  <div className="flex-1">
                    <div className="font-semibold text-shop">{o.name}</div>
                    <div className="text-xs text-copy">{o.short}</div>
                  </div>
                  <IconArrow className="h-4 w-4 text-copy transition-transform group-hover:translate-x-1 group-hover:text-rust" />
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
