import { brandImage } from "@/lib/brand";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import type { Metadata } from "next";
import { GuideHero, ServiceMenu } from "@/components/ShopGuide";
import { CtaBand } from "@/components/CtaBand";
import { site } from "@/lib/site";
import { checkup, engine, paths } from "@/lib/shop-paths";

export const metadata: Metadata = {
  title: "Services: SEO, Google Ads, Web Design & Directory",
  description:
    "Auto glass marketing services: Local SEO, Google Ads, web design and a Windshield Repair HQ listing, with a shop portal for connected leads.",
  alternates: { canonical: "/services" },
  openGraph: {
    images: [brandImage],
    title: "Services | Auto Glass Marketing Pros",
    description:
      "Local SEO, Google Ads, web design and a Windshield Repair HQ listing, with a shop portal for connected leads.",
    url: `${site.url}/services`,
    type: "website",
  },
};

export default function ServicesPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url: `${site.url}/services`,
        name: "Auto glass marketing services",
        isPartOf: websiteRef,
        about: orgRef,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: paths.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${site.url}/services/${s.slug}`,
            name: s.name,
          })),
        },
      },
      breadcrumbs([{ name: "Services", path: "/services" }]),
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
      <GuideHero
        label="Auto glass marketing services"
        title="Which jobs do you want more of?"
        copy="A mobile repair route and a replacement bay need different calls. Choose the part of your marketing that needs work or take the quick self-check below."
        query="mobile repair or in-shop replacement?"
        primary={checkup}
        cta="Take the self-check"
        href={engine}
        secondary="Explore the Leads Engine"
      />
      <ServiceMenu />
      <CtaBand />
    </>
  );
}
