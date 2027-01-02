import { brandImage } from "@/lib/brand";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef, FOUNDER_ID } from "@/lib/schema";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Container, SectionHeading, Button, Eyebrow } from "@/components/ui";
import { PageHeader } from "@/components/PageHeader";
import {
  IconCheck,
  IconShield,
  IconChart,
  IconClock,
  IconBolt,
  IconMessage,
  IconArrow,
} from "@/components/Icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Meet the founder-led marketing agency focused on helping independent auto glass shops get found, earn inquiries and understand what produced them.",
  alternates: { canonical: "/about" },
  openGraph: {
    images: [brandImage],
    title: "About Auto Glass Marketing Pros",
    description:
      "A founder-led marketing agency focused on independent auto glass shops.",
    url: `${site.url}/about`,
    type: "website",
  },
};

const principles = [
  {
    icon: IconShield,
    title: "Built around auto glass",
    body: "The work starts with the jobs a glass shop wants, the areas it can serve and the questions drivers ask before they choose a shop.",
  },
  {
    icon: IconChart,
    title: "Trace the inquiry",
    body: "Calls and forms are tracked where the system supports it. Shop-recorded bookings and revenue stay clearly labeled as the shop's figures.",
  },
  {
    icon: IconClock,
    title: "Work in a useful order",
    body: "We fix broken paths and missed inquiries first, then build the search, Maps, advertising and follow-up work that compounds over time.",
  },
  {
    icon: IconBolt,
    title: "Say what the evidence says",
    body: "Reports separate verified activity from assumptions. When data is missing, we name the gap instead of turning it into a marketing claim.",
  },
];

const approach = [
  {
    label: "Start with the shop",
    title: "Choose the jobs and service area that matter",
    body: "A mobile repair route, insurance replacement work and in-shop calibration need different pages, messages and follow-up. The plan begins with the work the shop can actually fulfill.",
  },
  {
    label: "Inspect the path",
    title: "Find where an inquiry is being lost",
    body: "We look at how a driver finds the business, what the page asks them to do, whether the call or form reaches the shop and what can be measured afterward.",
  },
  {
    label: "Build the system",
    title: "Connect visibility, conversion and reporting",
    body: "The Auto Glass Marketing Framework organizes the work across the website, Maps, search, advertising and lead handling without pretending every channel is the same.",
    href: "/framework",
    linkLabel: "See the Auto Glass Marketing Framework",
  },
];

export default function AboutPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        url: `${site.url}/about`,
        name: "About Auto Glass Marketing Pros",
        description:
          "A founder-led marketing agency focused on independent auto glass shops.",
        isPartOf: websiteRef,
        about: orgRef,
        mainEntity: { "@id": FOUNDER_ID },
      },
      breadcrumbs([{ name: "About", path: "/about" }]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(schema)}
      />
      <PageHeader
        eyebrow="About AGMP"
        title={
          <>
            Marketing built around how an independent{" "}
            <span className="text-gradient">auto glass shop works.</span>
          </>
        }
        subtitle="Auto Glass Marketing Pros is a founder-led agency for independent glass shops. We help owners get found, earn more qualified inquiries and see which parts of the path are producing them."
      >
        <Button href="/audit" size="lg" withArrow>
          Start with a free shop audit
        </Button>
        <Link className="mx-auto mt-3 block w-fit py-2 font-semibold text-rust underline" href="/reviews#sample">See a sample Maps audit</Link>
      </PageHeader>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="glass-card grid gap-8 rounded-xl p-8 sm:p-10 lg:grid-cols-[300px_1fr] lg:items-center">
            <Image
              src="/founder.webp"
              alt={`${site.owner}, founder of ${site.name}`}
              width={860}
              height={860}
              className="mx-auto aspect-square w-56 rounded-xl border border-rule object-cover shadow-card lg:w-full"
            />

            <div>
              <Eyebrow>Founder-led</Eyebrow>
              <h2 className="mt-3 font-display text-2xl font-bold text-shop sm:text-3xl">
                Talk directly with the person responsible for the plan.
              </h2>
              <div className="mt-4 space-y-4 text-lg leading-relaxed text-copy">
                <p>
                  {site.owner} built AGMP around one market so each conversation
                  can start with the shop&apos;s jobs, service area and current lead
                  path. The free audit checks your Google Business Profile and
                  local map rankings to see where nearby drivers can find your shop.
                </p>
                <p>
                  After the audit, we can walk through the findings on a strategy
                  call. If you share details or give us access where needed, we
                  can also review your website, ads and follow-up.
                </p>
                <Link href="/contact-us#request-call" className="mt-3 inline-flex min-h-11 items-center font-semibold text-rust underline underline-offset-4">Request a 30-minute call →</Link>
                <p>
                  You will see what is working, what is unverified and which next
                  step would remove the most friction. If you prefer text, your
                  message goes directly to {site.owner.split(" ")[0]}.
                </p>
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={site.smsHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-rule px-6 py-3 text-sm font-semibold text-shop transition-colors hover:border-rust"
                >
                  <IconMessage className="h-4 w-4 text-rust" />
                  Text {site.owner.split(" ")[0]} at {site.phone}
                </a>
                <Link
                  href="/audit"
                  className="inline-flex min-h-12 items-center justify-center gap-1.5 px-4 text-sm font-semibold text-rust hover:text-shop"
                >
                  See what the free audit covers
                  <IconArrow className="h-3.5 w-3.5" />
                </Link>
              </div>
              <p className="mt-3 text-sm text-copy">
                {site.owner} · Founder, {site.name}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <Eyebrow>Why the agency exists</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-shop sm:text-4xl">
                Good shops should be easier to find and{" "}
                <span className="text-gradient">easier to choose.</span>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-copy">
                Independent shops compete with larger brands for the same local
                searches. A strong technician and a fair quote only help when a
                driver can find the shop, understand the service and reach a real
                person without friction.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-copy">
                AGMP connects those steps. The goal is a clear path from search
                to inquiry, with reporting that shows what we can verify and what
                still needs to be measured.
              </p>
            </div>

            <div className="glass-card rounded-xl p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rust">
                What the work stays tied to
              </p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {[
                  ["The right jobs", "Services the shop wants and can fulfill"],
                  ["The right market", "Real cities, routes and service limits"],
                  ["Real inquiries", "Calls and forms, kept distinct"],
                  ["Named evidence", "Source, window and owner-marked outcomes"],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-xl border border-rule bg-wash p-5">
                    <h3 className="font-display text-lg font-bold text-shop">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-copy">{body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>



      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            center
            eyebrow="How we think about the work"
            title="A practical path from visibility to inquiry"
          />
          <div className="mx-auto mt-14 max-w-3xl">
            <div className="relative space-y-8 border-l border-rule pl-8">
              {approach.map((item) => (
                <div key={item.title} className="relative">
                  <span className="absolute -left-[41px] flex h-6 w-6 items-center justify-center rounded-full border border-rule bg-white">
                    <span className="h-2 w-2 rounded-full bg-action" />
                  </span>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rust">
                    {item.label}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-shop">
                    {item.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-copy">{item.body}</p>
                  {item.href && (
                    <Link
                      href={item.href}
                      className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-rust hover:text-shop"
                    >
                      {item.linkLabel}
                      <IconArrow className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            center
            eyebrow="Working principles"
            title="Clear scope, clear evidence, clear next steps"
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((item) => (
              <div key={item.title} className="glass-card rounded-xl p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffebdc] text-rust">
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-shop">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-copy">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-10">
        <Container>
          <div className="glass-card flex flex-col items-center gap-4 rounded-xl p-8 text-center sm:flex-row sm:text-left">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-signal/15 text-emerald-800">
              <IconCheck className="h-7 w-7" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-shop">
                Your accounts and data stay understandable.
              </h2>
              <p className="mt-1 text-copy">
                The shop&apos;s Google Ads account remains the shop&apos;s account.
                Reports identify the source and time window behind each figure,
                and work on the site, listings and profiles stays visible to the owner.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="about-audit-heading" className="relative overflow-hidden py-20">
        <Container>
          <div className="relative overflow-hidden rounded-xl border border-glass-300/20 bg-navy px-6 py-14 text-center sm:px-14">
            <div className="bg-radial-glow pointer-events-none absolute inset-0" />
            <div className="relative">
              <h2 id="about-audit-heading" className="mx-auto max-w-2xl font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                Get your free audit
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-ink-300">
                Start with a free audit to see where your shop stands.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button href="/audit" size="lg" withArrow>
                  Get Your Free Audit
                </Button>
                <a
                  href={site.smsHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 px-4 text-base font-medium text-ink-100 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glass-300"
                >
                  <IconMessage aria-hidden="true" className="h-5 w-5 text-glass-300" />
                  Text {site.owner.split(" ")[0]}
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
