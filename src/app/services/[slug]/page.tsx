import { brandImage } from "@/lib/brand";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@/components/ui";
import { CtaBand } from "@/components/CtaBand";
import { ChannelIntro, RelatedServices } from "@/components/ShopGuide";
import { paths } from "@/lib/shop-paths";
import { AiVisibility } from "@/components/AiVisibility";
import { AdsLandingPage } from "@/components/AdsLandingPage";
import { AlwaysOn } from "@/components/AlwaysOn";
import { DirectoryProof } from "@/components/DirectoryProof";
import {
  TopFeatures,
  RhythmSection,
  IncludedGrid,
  StepsSection,
  FaqSection,
  PlatformBand,
} from "@/components/ServiceSections";
import { servicesContent, serviceSlugs } from "@/lib/services-content";
import { platformTeaser } from "@/lib/platform-content";
import { orgRef } from "@/lib/schema";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return serviceSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = servicesContent[slug];
  if (!Object.hasOwn(servicesContent, slug)) return {};
  const title = paths.find((entry) => entry.slug === slug)?.title ?? s.name;
  return {
    title,
    description: s.metaDescription,
    alternates: { canonical: `/services/${slug}` },
    twitter: { images: [brandImage], title, description: s.metaDescription, card: "summary_large_image" },
    openGraph: {
      images: [brandImage],
      title: `${title} | ${site.name}`,
      description: s.metaDescription,
      url: `${site.url}/services/${slug}`,
      type: "website",
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = servicesContent[slug];
  if (!Object.hasOwn(servicesContent, slug)) notFound();

  const item = paths.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        serviceType: s.name,
        name: `${s.name} for Auto Glass Shops`,
        description: s.metaDescription,
        areaServed: "United States",
        provider: orgRef,
        audience: { "@type": "BusinessAudience", name: "Auto glass repair and replacement shops" },
        url: `${site.url}/services/${slug}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: s.faqs.map((f) => ({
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
            name: "Services",
            item: `${site.url}/services`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: s.name,
            item: `${site.url}/services/${slug}`,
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
      <ChannelIntro item={item} outcomes={s.outcomes} />

      <TopFeatures
        eyebrow="What matters most"
        title={`What’s included in ${s.name}`}
        features={s.topFeatures}
      />

      {/* Problem */}
      <section className="border-y border-[#101f36]/10 bg-[#fcfaf5] py-14 sm:py-20">
        <Container>
          <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
            <div>
              <Eyebrow>The problem</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-balance text-[#101f36] sm:text-4xl">
                {s.problem.title}
              </h2>
            </div>
            <p className="border-l-2 border-[#ff783b] pl-5 text-lg leading-relaxed text-ink-500 sm:pl-7">
              {s.problem.body}
            </p>
          </div>
        </Container>
      </section>

      {s.aiVisibility && <AiVisibility copy={s.aiVisibility} anchor={slug === "local-seo" ? "ai-search" : undefined} />}
      {s.alwaysOn && <AlwaysOn copy={s.alwaysOn} />}
      {slug === "google-ads" && <AdsLandingPage />}
      {s.proof && <DirectoryProof placement="directory-proof" copy={s.proof} />}

      <RhythmSection rhythm={s.rhythm} mockups={s.mockups} />

      <IncludedGrid
        title={`Everything in your ${s.name} service`}
        items={s.included}
      />

      <StepsSection steps={s.steps} />

      <FaqSection title={`${s.name} FAQ`} faqs={s.faqs} />

      <PlatformBand
        title={platformTeaser.title}
        body={platformTeaser.body}
        cta={platformTeaser.cta}
      />

      <RelatedServices current={item.slug} />
      <CtaBand servicePath={"/services/" + slug} />
    </>
  );
}
