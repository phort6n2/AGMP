import { orgRef } from "@/lib/schema";
import type { Metadata } from "next";
import { Container, SectionHeading, Button, Eyebrow } from "@/components/ui";
import { PageHeader } from "@/components/PageHeader";
import { CtaBand } from "@/components/CtaBand";
import { StageJourney } from "@/components/framework/StageJourney";
import { PillarEngine } from "@/components/framework/PillarEngine";
import { LeakMap } from "@/components/framework/LeakMap";
import { IconCheck, IconChart, IconBolt, IconTarget } from "@/components/Icons";
import {
  frameworkStages,
  timeline,
  frameworkFaqs,
} from "@/lib/framework";
import { site } from "@/lib/site";

const title = "The Auto Glass Marketing Framework";
const description =
  "A four-stage diagnostic guide for auto glass marketing: what to inspect, how to choose the next constraint, and which evidence should decide the work.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/framework" },
  openGraph: {
    title: `${title} | ${site.name}`,
    description,
    url: `${site.url}/framework`,
    type: "article",
  },
};

const accentText: Record<string, string> = {
  amber: "text-amber-400",
  glass: "text-glass-300",
  signal: "text-signal",
};

const accentBorder: Record<string, string> = {
  amber: "border-amber-500/30",
  glass: "border-glass-300/30",
  signal: "border-signal/30",
};

export default function FrameworkPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: `${title}™`,
      description,
      author: orgRef,
      publisher: orgRef,
      mainEntityOfPage: `${site.url}/framework`,
      about: {
        "@type": "Thing",
        name: "Auto glass shop marketing",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: frameworkFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: site.url,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: title,
          item: `${site.url}/framework`,
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHeader
        eyebrow="Our methodology"
        title={
          <>
            The Auto Glass{" "}
            <span className="text-gradient">Marketing Framework</span>™
          </>
        }
        subtitle="Use four stages to decide what to check next. A shop can resemble more than one stage. The free audit checks your Google Business Profile and local map rankings and can point to where to start."
      >
        <Button href="/audit" size="lg" withArrow>
          Get a free audit
        </Button>
      </PageHeader>

      {/* ---------- The journey ---------- */}
      <section className="pb-8">
        <Container>
          <StageJourney />
        </Container>
      </section>

      {/* ---------- Why order matters ---------- */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <Eyebrow>Why a framework at all</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                Different constraints call for a different{" "}
                <span className="text-gradient-amber">order of work</span>
              </h2>
              <div className="mt-5 space-y-4 text-lg leading-relaxed text-ink-300">
                <p>
                  A shop with weak local visibility may need its business
                  profile, service pages, and measurement path repaired before
                  additional traffic can be judged fairly. A shop with dependable
                  visibility may be ready to test advertising or conversion work.
                </p>
                <p>
                  The framework helps choose a{" "}
                  <span className="text-white">next</span> move from the shop&apos;s
                  current evidence. It also shows which work depends on a cleaner
                  baseline before anyone can judge the result.
                </p>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-7 sm:p-8">
              <div className="space-y-5">
                {[
                  {
                    icon: IconTarget,
                    title: "Inspect before prescribing",
                    body: "Start with visibility, the inquiry path, delivery, and measurement before choosing the next service.",
                  },
                  {
                    icon: IconBolt,
                    title: "Choose a primary constraint",
                    body: "Prioritize the clearest constraint, then check whether the change improved the path.",
                  },
                  {
                    icon: IconChart,
                    title: "Separate the scoreboards",
                    body: "Calls and forms measure opportunities. Shop-marked bookings and revenue remain labeled as the shop's outcomes.",
                  },
                ].map((p) => (
                  <div key={p.title} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-glass-500/15 text-glass-300">
                      <p.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        {p.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-300">
                        {p.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------- Where jobs leak ---------- */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="bg-radial-glow pointer-events-none absolute inset-0 opacity-60" />
        <Container className="relative">
          <SectionHeading
            center
            eyebrow="The diagnosis"
            title={
              <>
                Where auto glass inquiries{" "}
                <span className="text-gradient-amber">can leak</span>
              </>
            }
            subtitle="These are six points to inspect when visibility, response, or job mix is unclear. The audit can point to visibility issues. To confirm where inquiries are lost, review the shop's calls, texts, form submissions, and recorded job outcomes."
          />
          <div className="mt-14">
            <LeakMap />
          </div>
        </Container>
      </section>

      {/* ---------- The four pillars ---------- */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            center
            eyebrow="The engine"
            title={
              <>
                Four pillars behind{" "}
                <span className="text-gradient">every stage</span>
              </>
            }
            subtitle="Get Found, Get Chosen, Get Booked, and Get Paid Well organize the customer path. The evidence determines which part deserves attention first."
          />
          <div className="mt-14">
            <PillarEngine />
          </div>
        </Container>
      </section>

      {/* ---------- Stage-by-stage deep dive ---------- */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            center
            eyebrow="Stage by stage"
            title="Find your shop below"
            subtitle="Use the symptoms as prompts, then validate the stage with the shop&apos;s search visibility, inquiry path, and recorded outcomes."
          />

          <div className="mt-14 space-y-6">
            {frameworkStages.map((stage) => (
              <article
                key={stage.n}
                id={stage.name.toLowerCase()}
                className={`glass-card scroll-mt-24 rounded-3xl border-l-2 p-7 sm:p-9 ${
                  accentBorder[stage.accent]
                }`}
              >
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span
                    className={`font-display text-sm font-bold uppercase tracking-[0.2em] ${
                      accentText[stage.accent]
                    }`}
                  >
                    Stage {stage.n}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {stage.name}
                  </h3>
                </div>
                <p className="mt-2 font-display text-lg text-ink-200 sm:text-xl">
                  {stage.headline}
                </p>

                <div className="mt-7 grid gap-7 lg:grid-cols-2">
                  {/* symptoms */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
                      This stage may fit if…
                    </h4>
                    <ul className="mt-4 space-y-2.5">
                      {stage.symptoms.map((s) => (
                        <li key={s} className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-500" />
                          <span className="text-sm leading-relaxed text-ink-200">
                            {s}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                      <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
                        The real bottleneck
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-ink-200">
                        {stage.bottleneck}
                      </p>
                    </div>
                  </div>

                  {/* moves + scoreboard */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
                      Questions to investigate
                    </h4>
                    <ul className="mt-4 space-y-3">
                      {stage.moves.map((m) => (
                        <li key={m} className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-signal/15 text-signal">
                            <IconCheck className="h-3 w-3" />
                          </span>
                          <span className="text-sm leading-relaxed text-ink-200">
                            {m}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
                      How we keep score
                    </h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {stage.scoreboard.map((s) => (
                        <span
                          key={s}
                          className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-ink-200"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- First 90 days ---------- */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="bg-radial-glow pointer-events-none absolute inset-0 opacity-60" />
        <Container className="relative">
          <SectionHeading
            center
            eyebrow="Implementation"
            title="What implementation looks like"
            subtitle="This is a practical sequence for establishing a baseline, repairing the inquiry path, and then compounding what the evidence supports."
          />
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {timeline.map((t, i) => (
              <div key={t.window} className="glass-card rounded-2xl p-7">
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-glass-300/25 bg-glass-500/10 px-3 py-1 text-xs font-semibold text-glass-300">
                    {t.window}
                  </span>
                  <span className="font-display text-3xl font-extrabold text-white/10">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-white">
                  {t.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-300">
                  {t.body}
                </p>
                <ul className="mt-5 space-y-2 border-t border-white/5 pt-4">
                  {t.outcomes.map((o) => (
                    <li
                      key={o}
                      className="flex items-start gap-2.5 text-sm text-ink-200"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-signal/15 text-signal">
                        <IconCheck className="h-2.5 w-2.5" />
                      </span>
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            center
            eyebrow="Questions"
            title="About the framework"
          />
          <div className="mx-auto mt-12 max-w-3xl space-y-3">
            {frameworkFaqs.map((faq) => (
              <details
                key={faq.q}
                className="glass-card group rounded-2xl px-6 py-5"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 font-display text-base font-bold text-white marker:content-none">
                  {faq.q}
                  <svg
                    className="h-4 w-4 shrink-0 text-glass-300 transition-transform group-open:rotate-180"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <p className="mt-3 leading-relaxed text-ink-300">{faq.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        title="Not sure which stage you're in?"
        subtitle="Start with a free check of your Google Business Profile and local map rankings. Use what you learn to decide where to look next."
      />
    </>
  );
}
