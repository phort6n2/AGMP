import { callHref } from "@/lib/call-topics";
import Link from "next/link";
import { Suspense } from "react";
import { AuditEmail, AuditPriority } from "@/components/AuditPriority";
import { brandImage } from "@/lib/brand";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { ShopAuditWidget } from "@/components/ShopAuditWidget";
import { AuditHeader } from "@/components/AuditHeader";
import { AuditFooter } from "@/components/AuditFooter";
import { IconCheck, IconChart, IconShield } from "@/components/Icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free Auto Glass Marketing Audit",
  description:
    "Request a free Google Business Profile audit for your auto glass shop. See how your shop appears in local searches and where you could win more calls.",
  alternates: { canonical: "/audit" },
  openGraph: {
    images: [brandImage],
    title: "Free Auto Glass Marketing Audit",
    description:
      "Find out how your auto glass shop appears in local searches with a free Google Business Profile audit.",
    url: `${site.url}/audit`,
    type: "website",
  },
};

const steps = [
  {
    n: "01",
    title: "Get your free marketing audit",
    body: "We check your Google Business Profile and local map rankings to see where nearby drivers can find your shop.",
  },
  {
    n: "02",
    title: "Talk it through on a strategy call",
    body: "If you want to talk it through, spend 30 minutes with Matt on the phone. Bring questions about the jobs you want to book.",
  },
  {
    n: "03",
    title: "Discuss a plan for your shop",
    body: "A clear plan for Local SEO, Google Ads, or both, built around your market, your margins, and your calendar.",
  },
  {
    n: "04",
    title: "If you hire us, track booked work",
    body: "We put it to work and keep score on the only number that matters: paying jobs on your calendar.",
  },
];

export default function AuditPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        url: `${site.url}/audit`,
        name: "Free auto glass marketing audit",
        isPartOf: websiteRef,
        about: orgRef,
        potentialAction: {
          "@type": "AssessAction",
          name: "Free marketing audit for an auto glass shop",
          target: `${site.url}/audit`,
          agent: orgRef,
        },
      },
      breadcrumbs([{ name: "Free audit", path: "/audit" }]),
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(schema)}
      />
      {/* Minimal header — logo only, returns to the home page */}
      <AuditHeader />

      {/* Hero + tool */}
      <section className="relative bg-[#fcfaf5] pb-12 pt-24 text-[#101f36] sm:pb-20 sm:pt-36">
        <Container className="relative">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16">
            <div>
              <p className="shop-label">
                Free marketing audit
              </p>
              <h1 className="brand-title mt-4 max-w-xl">
                Can local drivers{" "}
                <span className="text-[#a44012]">find your shop?</span>
              </h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-[#435166] sm:text-xl">We’ll check your Google Business Profile and show where you appear on Google Maps for nearby auto glass searches.</p>
              <Suspense fallback={null}><AuditPriority /></Suspense>
              <details className="mt-4 max-w-md rounded-lg border border-rule bg-white text-sm">
                <summary className="cursor-pointer px-4 py-3 font-bold text-rust">See a sample Maps audit</summary>
                <figure className="bg-[#101f36] p-4 text-white">
                  <figcaption>Mobile chip repair · Fictional example</figcaption>
                  <svg aria-hidden="true" className="mt-3 w-full" viewBox="0 0 300 58" fill="none">
                    <path stroke="#65748b" strokeWidth="2" d="M0 42L80 15H213L300 38M30 0L60 58M106 58L135 0M223 0L259 58M105 38H299"/>
                    <path stroke="#ff965e" strokeWidth="3" strokeDasharray="5 4" d="M50 29Q105 2 150 29T250 29"/>
                    {[2,5,11].map((rank,i) => (
                      <g key={rank} transform={`translate(${50+i*100} 29)`}>
                        <circle r="20" fill="#fcfaf5" stroke="#ff783b" strokeWidth="3"/>
                        <text textAnchor="middle" y="5" fill="#101f36" fontSize="15" fontWeight="bold">#{rank}</text>
                      </g>
                    ))}
                  </svg>
                  <div className="grid grid-cols-3 text-center text-xs">
                    <span>Near shop<span className="sr-only">, rank 2</span></span>
                    <span>Across river<span className="sr-only">, rank 5</span></span>
                    <span>Industrial park<span className="sr-only">, rank 11</span></span>
                  </div>
                  <p className="mt-4">Drivers near the industrial park may miss this shop. First check whether the listing mentions mobile repair and the website explains where the van travels.</p>
                </figure>
              </details>
              <p className="mt-3 text-sm text-copy">Keep the free audit. A 30-minute call with Matt is optional.</p>
            </div>

            <div className="min-w-0">
              <div className="mb-4 text-sm text-copy">
                <p>Prefer to ask Matt directly?</p>
                <div className="mt-1 flex flex-wrap gap-x-5">
                  <Suspense fallback={<a className="inline-flex min-h-11 items-center font-semibold text-rust underline" href={site.smsHref}>Text Matt</a>}>
                    <AuditPriority message />
                  </Suspense>
                  <Suspense fallback={<AuditEmail />}>
                    <AuditPriority email />
                  </Suspense>
                </div>
              </div>
              <ShopAuditWidget />
            </div>
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section className="border-y border-[#d6d9df] bg-white py-16 text-[#101f36] sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.13em] text-[#101f36]">
              <span aria-hidden="true" className="h-1 w-8 -skew-x-12 bg-[#ff783b]" />
              What happens next
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-[-0.04em] text-[#101f36] sm:text-5xl">
              From audit to booked jobs
            </h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="rounded-[7px] border border-[#d6d9df] bg-[#fcfaf5] p-6">
                <span className="font-display text-sm font-bold tracking-[0.1em] text-[#a44012]">
                  {s.n}
                </span>
                <h3 className="mt-4 font-display text-lg font-bold leading-tight text-[#101f36]">
                  {s.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#435166]">
                  {s.body}
                </p>
                {s.n === "02" && <Link href={callHref("audit")} className="mt-3 inline-flex min-h-11 items-center font-semibold text-rust underline underline-offset-4">Request a 30-minute call →</Link>}
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Trust strip */}
      <section className="bg-[#eaf1f4] py-14 text-[#101f36] sm:py-20">
        <Container>
          <div className="grid gap-8 sm:grid-cols-3 sm:gap-12">
            {[
              {
                icon: IconShield,
                title: "Auto glass only",
                body: "We don't touch other industries. The audit is judged by what wins glass jobs.",
              },
              {
                icon: IconChart,
                title: "Measured in jobs",
                body: "We look at what turns into booked installs, not vanity metrics.",
              },
              {
                icon: IconCheck,
                title: "Zero pressure",
                body: "It's genuinely free. If we're not a fit, you still keep the audit.",
              },
            ].map((t) => (
              <div key={t.title}>
                <span className="flex h-11 w-11 items-center justify-center rounded-[7px] border border-[#cfd6de] bg-white text-[#a44012]">
                  <t.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-[#101f36]">
                  {t.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#435166]">
                  {t.body}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Minimal footer — no navigation, keeps the page focused */}
      <AuditFooter />
    </>
  );
}
