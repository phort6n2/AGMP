import { callHref } from "@/lib/call-topics";
import { contactSms } from "@/lib/shop-paths";
import { brandImage } from "@/lib/brand";
import { orgRef, websiteRef } from "@/lib/schema";
import Link from "next/link";
import type { Metadata } from "next";
import { Container, Eyebrow } from "@/components/ui";
import { CtaBand } from "@/components/CtaBand";
import { IconArrow, IconMessage, iconMap } from "@/components/Icons";
import { ShopJourneyHero } from "@/components/ShopJourneyHero";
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

      <ShopJourneyHero
        kind="portal"
        label="Your shop portal · Included with every service"
        headline="See who needs"
        accent="a callback."
        intro={p.heroSub}
        href={callHref("portal")}
        action="Request a 30-minute call"
        example="See the inbox"
        outcomes={p.outcomes}
        jumps={[["#scope", "Portal features"], ["#details", "What you get"], ["#service-faq", "Questions"]]}
      />

      <section id="example" className="shop-guide service-problem scroll-mt-24">
        <div className="sg-wrap sg-split">
          <div>
            <div className="sg-label">A missed call during an install</div>
            <h2>{p.problem.title}</h2>
            <p>{p.problem.body}</p>
            <a href={contactSms("/platform")} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-rust">
              <IconMessage className="h-5 w-5" /> Text us about your setup
            </a>
          </div>
          <div className="min-w-0">
            <Mockup kind="portal" caption="Illustrative: the Leads tab with demo leads." />
            <div className="sg-note mt-5">
              <h3>What happens after a missed call?</h3>
              <details>
                <summary>The driver answers your callback</summary>
                <p>Check which glass broke, confirm the vehicle and offer a time. Mark the job booked once the driver accepts.</p>
              </details>
              <details>
                <summary>You get voicemail</summary>
                <p>Leave your shop name and a callback number. Keep the inquiry open so the next shift knows to try again.</p>
              </details>
            </div>
          </div>
        </div>
      </section>

      <StepsSection service="portal" steps={p.steps} title="How a lead reaches you" />

      <TopFeatures
        eyebrow="What matters most"
        title="Four ways your team can use the portal"
        features={p.topFeatures}
      />

      <RhythmSection rhythm={p.rhythm} mockups={["alert", "coaching", "report"]} />

      <IncludedGrid title="Everything in your shop portal" items={p.included} />

      <FaqSection title="Shop portal FAQ" faqs={p.faqs} />

      <section className="py-12">
        <Container>
          <div className="text-center">
            <Eyebrow>Comes with</Eyebrow>
            <h2 className="mt-3 font-display text-2xl font-bold text-shop">
              Every service feeds the same portal
            </h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

      <CtaBand
        servicePath="/platform"
        title="How visible is your shop on Google Maps?"
        cta="Get my free Maps audit"
        subtitle="Check your local visibility for free. For questions about connecting your shop’s calls and forms, text us."
      />
    </>
  );
}
