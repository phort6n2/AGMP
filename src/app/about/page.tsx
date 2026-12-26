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
      </PageHeader>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <Eyebrow>Why the agency exists</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                Good shops should be easier to find and{" "}
                <span className="text-gradient">easier to choose.</span>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-300">
                Independent shops compete with larger brands for the same local
                searches. A strong technician and a fair quote only help when a
                driver can find the shop, understand the service and reach a real
                person without friction.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-ink-300">
                AGMP connects those steps. The goal is a clear path from search
                to inquiry, with reporting that shows what we can verify and what
                still needs to be measured.
              </p>
            </div>

            <div className="glass-card rounded-3xl p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-glass-300">
                What the work stays tied to
              </p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {[
                  ["The right jobs", "Services the shop wants and can fulfill"],
                  ["The right market", "Real cities, routes and service limits"],
                  ["Real inquiries", "Calls and forms, kept distinct"],
                  ["Named evidence", "Source, window and owner-marked outcomes"],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <h3 className="font-display text-lg font-bold text-white">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-300">{body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="glass-card grid gap-8 rounded-3xl p-8 sm:p-10 lg:grid-cols-[300px_1fr] lg:items-center">
            <Image
              src="/founder.webp"
              alt={`${site.owner}, founder of ${site.name}`}
              width={860}
              height={860}
              className="mx-auto aspect-square w-56 rounded-2xl border border-white/10 object-cover shadow-card lg:w-full"
            />

            <div>
              <Eyebrow>Founder-led</Eyebrow>
              <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                Talk directly with the person responsible for the plan.
              </h2>
              <div className="mt-4 space-y-4 text-lg leading-relaxed text-ink-300">
                <p>
                  {site.owner} built AGMP around one market so each conversation
                  can start with the shop&apos;s jobs, service area and current lead
                  path. The first review covers the website, Maps presence,
                  advertising path and follow-up experience that can be inspected.
                </p>
                <p className="text-ink-200">
                  You will see what is working, what is unverified and which next
                  step would remove the most friction. If you prefer text, your
                  message goes directly to {site.owner.split(" ")[0]}.
                </p>
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={site.smsHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-glass-300"
                >
                  <IconMessage className="h-4 w-4 text-glass-300" />
                  Text {site.owner.split(" ")[0]}
                </a>
                <Link
                  href="/audit"
                  className="inline-flex min-h-12 items-center justify-center gap-1.5 px-4 text-sm font-semibold text-glass-300 hover:text-white"
                >
                  See what the free audit covers
                  <IconArrow className="h-3.5 w-3.5" />
                </Link>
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
            <div className="relative space-y-8 border-l border-white/10 pl-8">
              {approach.map((item) => (
                <div key={item.title} className="relative">
                  <span className="absolute -left-[41px] flex h-6 w-6 items-center justify-center rounded-full border border-glass-300/40 bg-ink-900">
                    <span className="h-2 w-2 rounded-full bg-glass-300" />
                  </span>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-glass-300">
                    {item.label}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-ink-300">{item.body}</p>
                  {item.href && (
                    <Link
                      href={item.href}
                      className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-glass-300 hover:text-white"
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
              <div key={item.title} className="glass-card rounded-2xl p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-glass-500/15 text-glass-300">
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-300">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-10">
        <Container>
          <div className="glass-card flex flex-col items-center gap-4 rounded-2xl p-8 text-center sm:flex-row sm:text-left">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-signal/15 text-signal">
              <IconCheck className="h-7 w-7" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Your accounts and data stay understandable.
              </h2>
              <p className="mt-1 text-ink-300">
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
          <div className="relative overflow-hidden rounded-3xl border border-glass-300/20 bg-gradient-to-br from-ink-800 to-ink-900 px-6 py-14 text-center sm:px-14">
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
                  className="inline-flex items-center gap-2 text-base font-medium text-ink-100 hover:text-white"
                >
                  <IconMessage className="h-5 w-5 text-glass-300" />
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
