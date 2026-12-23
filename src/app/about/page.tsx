import { brandImage } from "@/lib/brand";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef, FOUNDER_ID } from "@/lib/schema";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Container, SectionHeading, Button, Eyebrow } from "@/components/ui";
import { PageHeader } from "@/components/PageHeader";
import { CtaBand } from "@/components/CtaBand";
import { IconCheck, IconShield, IconChart, IconClock, IconBolt, IconMessage, IconArrow } from "@/components/Icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About the Agency",
  description:
    "Auto Glass Marketing Pros is a marketing agency built for auto glass repair & replacement shops. Meet the team behind it.",
  alternates: { canonical: "/about" },
  openGraph: {
    images: [brandImage],
    title: "About the Agency | Auto Glass Marketing Pros",
    description:
      "A marketing agency built for auto glass repair & replacement shops.",
    url: `${site.url}/about`,
    type: "website",
  },
};

const values = [
  {
    icon: IconShield,
    title: "One industry, done right",
    body: "We turned down the generalist path. By serving only auto glass shops, every insight we gain for one client makes every other client stronger.",
  },
  {
    icon: IconChart,
    title: "Accountable to jobs",
    body: "We report on booked calls and installs: the numbers that show up in your bank account, not only on your dashboard.",
  },
  {
    icon: IconClock,
    title: "Momentum first",
    body: "We start with the work that tends to move first, then build the long-term growth of your local presence.",
  },
  {
    icon: IconBolt,
    title: "Straight talk",
    body: "No jargon, no smoke. If something isn't working, we tell you and change course. Month-to-month keeps us honest.",
  },
];

const timeline = [
  {
    year: "The problem",
    title: "Shops kept getting burned",
    body: "Owner after owner told us the same story: agencies that promised the world, billed for busy work, and delivered empty calls. Nobody actually understood the auto glass business.",
  },
  {
    year: "The idea",
    title: "Specialize or go home",
    body: "We learned the business owners actually run: glass pricing and insurance direct-bill on one side, cash and fleet tickets on the other, OEM versus aftermarket glass, calibration liability, and safe drive-away time. Then we built a marketing framework around how drivers search for all of it, from a highway chip to a full replacement, and how shops win those jobs.",
  },
  {
    year: "Today",
    title: "The Auto Glass Marketing Framework™",
    body: "A repeatable four-stage system for building a shop's visibility across Maps, search, ads, and AI, measured by paying jobs, nothing else.",
    href: "/framework",
    linkLabel: "See how the framework works",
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
        eyebrow="About us"
        title={
          <>
            Marketing for independent{" "}
            <span className="text-gradient">auto glass shops.</span>
          </>
        }
        subtitle="A mobile repair crew and a shop with a calibration bay need different calls. We start by asking what you can book, where you’ll drive and which jobs pay for the trip."
      >
        <Button href="/audit" size="lg" withArrow>
          {site.ctaText}
        </Button>
      </PageHeader>

      {/* Mission */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <Eyebrow>Our mission</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-shop sm:text-4xl">
                Keep independent auto glass shops{" "}
                <span className="text-gradient">busy and profitable.</span>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-copy">
                The national chains outspend you on marketing. They also
                answer the insurance claim line, run the TPA network, and
                steer your customer into their own bay before you ever get a
                shot. You&apos;ve got a better tech and a fair price. Our job is
                to help the driver find and call you, and to know they have the
                right to choose your shop.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-copy">
                Our whole company is organized around one question:{" "}
                <span className="text-shop">
                  did we put more paying jobs on your calendar this month?
                </span>
              </p>
            </div>
            <div className="glass-card rounded-xl p-8">
              <div className="grid grid-cols-2 gap-6">
                {[
                  ["100%", "Auto glass focus"],
                  ["Calls + forms", "Opportunities tracked"],
                  ["4-stage", "Growth framework"],
                  ["Month-to-month", "No lock-in"],
                ].map(([v, l]) => (
                  <div key={l}>
                    <div className="font-display text-2xl font-bold text-shop sm:text-3xl">
                      <span className="text-gradient">{v}</span>
                    </div>
                    <div className="mt-1 text-sm text-copy">{l}</div>
                  </div>
                ))}
              </div>
              <div className="mt-8 rounded-xl border border-rule bg-[#ffebdc] p-5">
                <p className="text-sm italic leading-relaxed text-copy">
                  &quot;We&apos;re not here to bill you for busy work. We&apos;re
                  here to keep your shop busy with paying jobs.&quot;
                </p>
                <p className="mt-3 text-sm font-semibold text-shop">
                  {site.owner} · Founder, {site.name}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Meet the founder */}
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
              <Eyebrow>Meet the founder</Eyebrow>
              <h2 className="mt-3 font-display text-2xl font-bold text-shop sm:text-3xl">
                I only work with auto glass shops. Not restaurants, not dentists.
                Glass.
              </h2>
              <div className="mt-4 space-y-4 text-lg leading-relaxed text-copy">
                <p>
                  I got tired of watching good independent shops get steered out
                  of jobs by the TPAs and buried in the Map Pack by the national
                  chains. I know how glass is priced, I know what a calibration job is
                  worth, and I know the cash-vs-claim math you&apos;re running in
                  your head. So I built {site.directory.name} to prove I could
                  rank glass shops, and now I do it for shops one at a time.
                </p>
                <p className="text-copy">
                  Text me. I answer my own messages, and text is easier: you can
                  do it between jobs. We&apos;ll start with a free audit. No
                  pitch, no contract.
                </p>
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={site.smsHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-ink-500 px-6 py-3 text-sm font-semibold text-shop transition-colors hover:border-rust"
                >
                  <IconMessage className="h-4 w-4 text-rust" />
                  Text {site.owner.split(" ")[0]} at {site.phone}
                </a>
                <span className="text-sm text-copy">
                  {site.owner} · Founder, {site.name}
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Story timeline */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            center
            eyebrow="Our story"
            title="Why we built AGMP"
          />
          <div className="mx-auto mt-14 max-w-3xl">
            <div className="relative space-y-8 border-l border-rule pl-8">
              {timeline.map((t) => (
                <div key={t.title} className="relative">
                  <span className="absolute -left-[41px] flex h-6 w-6 items-center justify-center rounded-full border border-rule bg-white">
                    <span className="h-2 w-2 rounded-full bg-action" />
                  </span>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rust">
                    {t.year}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-shop">
                    {t.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-copy">{t.body}</p>
                  {t.href && (
                    <Link
                      href={t.href}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-rust hover:text-rust"
                    >
                      {t.linkLabel}
                      <IconArrow className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading center eyebrow="What we stand for" title="Our values" />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title} className="glass-card rounded-xl p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffebdc] text-rust">
                  <v.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-shop">
                  {v.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-copy">
                  {v.body}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Guarantee strip */}
      <section className="py-10">
        <Container>
          <div className="glass-card flex flex-col items-center gap-4 rounded-xl p-8 text-center sm:flex-row sm:text-left">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-signal/15 text-emerald-800">
              <IconCheck className="h-7 w-7" />
            </span>
            <div>
              <h3 className="font-display text-xl font-bold text-shop">
                Month-to-month. No hostages.
              </h3>
              <p className="mt-1 text-copy">
                We earn your business every single month, with no long-term
                contract. If we&apos;re not driving jobs, you&apos;re free to
                walk. Your Google Ads account and its data are already yours,
                and the SEO work on your site, listings and profiles stays with
                you.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
