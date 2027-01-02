import { brandImage } from "@/lib/brand";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import Link from "next/link";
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
      <section className="bg-[#101f36] py-12 text-white sm:py-16" aria-labelledby="service-scope">
        <div className="mx-auto grid w-[89%] max-w-[1100px] items-center gap-8 lg:grid-cols-[2fr_3fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#ff965e]">What comes together</p>
            <h2 id="service-scope" className="mt-3 font-display text-4xl font-bold">What does the shop get?</h2>
            <svg aria-hidden="true" viewBox="0 0 360 168" className="mt-5 w-full max-w-sm" fill="none" strokeLinejoin="round" strokeLinecap="round" strokeWidth="3" stroke="#fcfaf5">
              <path stroke="#7da0bd" d="M12 149h332M30 159h82m17 0h9M26 149V65l110-44 111 44v84M19 60l117-49 118 49"/>
              <path fill="#fcfaf5" d="M45 149V78h121v71zM181 149V78h47v71z"/>
              <path fill="#101f36" d="M51 149V98h109v51zM188 149V86h33v63z"/>
              <path stroke="#101f36" d="M51 86h109m-109 6h109"/>
              <path stroke="#ff783b" d="M100 58l12-14h45l14 14zM188 115h6"/>
              <path fill="#ff783b" stroke="#101f36" d="M113 143v-29l14-5 12-25h102v59z"/>
              <path fill="#101f36" d="M135 109l9-19h22v19z"/>
              <path stroke="#101f36" d="M180 92v43m16-20 9-12h20l8 12z"/>
              <circle fill="#101f36" cx="140" cy="140" r="11"/><circle fill="#101f36" cx="217" cy="140" r="11"/>
              <path stroke="#ff965e" strokeDasharray="4 7" d="M254 139q96-10 40-52"/>
              <path fill="#ff783b" stroke="#101f36" d="M293 86q-53-59 0-66 53 7 0 66Z"/>
              <circle cx="293" cy="45" r="9" fill="#101f36" stroke="#101f36"/>
            </svg>
          </div>
          <dl className="divide-y divide-white/25">
            {[
              ["local-seo", "Local SEO", "Includes Google Maps visibility checks, monthly AI reporting and a Partner listing on Windshield Repair HQ. You can claim a basic directory listing for free."],
              ["google-ads", "Google Ads", "We manage campaigns in your account and build and host the landing page. Budget for clicks separately from the management fee."],
              ["web-design", "Web design", "Get service pages and a quote form that takes photos. You can also ask about adding the form to your existing site. Ongoing SEO is a separate service."],
            ].map(([slug, name, detail]) => (
              <div key={slug} className="py-5">
                <dt><Link className="inline-flex min-h-11 items-center text-xl font-bold text-[#ff965e] underline underline-offset-4" href={"/services/" + slug}>{name} →</Link></dt>
                <dd className="leading-relaxed">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
