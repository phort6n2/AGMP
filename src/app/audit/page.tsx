import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { MyWebAuditWidget } from "@/components/MyWebAuditWidget";
import { ShopAuditForm } from "@/components/ShopAuditForm";
import { auditConfig } from "@/lib/shop-audit";
import { AuditHeader } from "@/components/AuditHeader";
import { AuditFooter } from "@/components/AuditFooter";
import { IconCheck, IconChart, IconShield } from "@/components/Icons";
import { LEAD_INTAKE_READY, formFields } from "@/lib/lead-attribution";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free Auto Glass Marketing Audit",
  description:
    "Request a free Google Business Profile audit for your auto glass shop. See how your shop appears in local searches and where you could win more calls.",
  alternates: { canonical: "/audit" },
  openGraph: {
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
    body: "A focused 30-minute phone call, not a video meeting, to walk through the findings and what they mean for your shop. No jargon, no pressure.",
  },
  {
    n: "03",
    title: "Receive your custom growth plan",
    body: "A clear plan for Local SEO, Google Ads, or both, built around your market, your margins, and your calendar.",
  },
  {
    n: "04",
    title: "Launch and keep score",
    body: "We put it to work and keep score on the only number that matters: paying jobs on your calendar.",
  },
];

type AuditProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Direct email until the owner can see and handle native requests in GlassLeads.
const OWNER_INBOX_READY: boolean = false;

async function AuditFallback({ searchParams }: AuditProps) {
  if (!OWNER_INBOX_READY) {
    return (
      <p className="relative z-10 mb-4 rounded-md border border-[#d6d9df] bg-white px-4 py-2 text-center text-sm text-[#435166]">
        Audit tool not loading?{" "}
        <a className="inline-block py-2 font-semibold text-[#a44012] underline underline-offset-4 focus-visible:outline-2"
          href={`mailto:${site.email}?subject=Free%20shop%20audit%20request`}>
          Email Matt for a free audit
        </a>
      </p>
    );
  }
  // A page-scoped ID can silently discard a second submission after Back.
  // Without JS, let /api/lead assign a fresh ID per native POST.
  const fields = formFields(await searchParams);
  const input = "mt-1 block w-full rounded-[7px] border border-[#cfd6de] bg-white px-3 py-3 text-base text-[#101f36] focus:outline-2 focus:outline-[#b04417]";
  return (
    <details className="relative z-10 mb-4 rounded-[7px] border border-[#d6d9df] bg-white p-4 text-[#101f36]">
      <summary className="cursor-pointer font-semibold text-[#a44012]">
        Audit tool not loading? Request an audit by email
      </summary>
      <form id="audit-fallback" action="/api/lead" method="post" className="mt-4 grid gap-4" data-clarity-mask="true">
        {Object.entries(fields).map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
        <label>
          Shop name
          <input className={input} name="company" autoComplete="organization" maxLength={200} required />
        </label>
        <label>
          Email address
          <input className={input} name="email" autoComplete="email" type="email" maxLength={200} pattern={String.raw`[^\s@]+@[^\s@]+\.[^\s@]+`} required />
        </label>
        <button type="submit" className="rounded-[7px] bg-[#ff783b] px-4 py-3 font-bold text-[#101f36] hover:bg-[#ff955d]">
          Request my free audit
        </button>
      </form>
    </details>
  );
}

export default function AuditPage({ searchParams }: AuditProps) {
  const custom = !!auditConfig();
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
      <section className="relative bg-[#fcfaf5] pb-16 pt-28 text-[#101f36] sm:pb-20 sm:pt-36">
        <Container className="relative">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16">
            <div>
              <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.13em] text-[#101f36]">
                <span aria-hidden="true" className="h-1 w-8 -skew-x-12 bg-[#ff783b]" />
                Free marketing audit
              </p>
              <h1 className="mt-4 max-w-xl font-display text-[clamp(2rem,5vw,4.25rem)] font-bold leading-[1.08] tracking-[-0.052em] text-[#101f36]">
                Can local drivers{" "}
                <span className="text-[#a44012]">find your shop?</span>
              </h1>
              {custom ? <p className="mt-4 hidden max-w-md text-xl leading-relaxed text-[#435166] sm:block">See where your shop ranks when drivers search Google Maps for auto glass repair in your service area.</p> : <>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#435166]">
                In 60 seconds, get a free audit of your shop&apos;s online
                presence: Map Pack position, reviews, website, and whether
                ChatGPT and Google&apos;s AI even know you exist. Built only for
                auto glass shops.
              </p>
              <ul className="mt-7 space-y-3">
                {[
                  "No cost, no obligation, no contract",
                  "Built for auto glass: we know insurance, steering & calibration",
                  "A real person reviews it, not just a robot",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#14705e]/10 text-[#14705e]">
                      <IconCheck className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-medium text-[#101f36]">{point}</span>
                  </li>
                ))}
              </ul>
              </>}
            </div>

            {/* MyWebAudit lead widget (key 925479) — the real audit tool. */}
            <div className="min-w-0">
              {custom ? <ShopAuditForm email={site.email} /> : <>
                {LEAD_INTAKE_READY && <AuditFallback searchParams={searchParams} />}
                <MyWebAuditWidget />
              </>}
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
