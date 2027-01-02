import Link from "next/link";
import { Container, Eyebrow } from "./ui";
import { IconArrow, IconCheck, IconClock } from "./Icons";
import { IconMap, IconTarget, IconLayout, IconList, IconPhone, IconSearch, IconMessage, IconShield, IconChart } from "./Icons";
import { Mockup, type MockupKind } from "./Mockups";

/**
 * Shared sections for the service pages and /platform. Copy lives in
 * src/lib/services-content.ts and src/lib/platform-content.ts; every claim
 * there must be true of what the platform actually does.
 */

export type Feature = { title: string; what: string; why: string; anchor?: string };
export type Rhythm = {
  intro: string;
  daily: string[];
  weekly: string[];
  monthly: string[];
};

export function TopFeatures({
  eyebrow,
  title,
  features,
}: {
  eyebrow: string;
  title: string;
  features: Feature[];
}) {
  return (
    <section id="scope" className="scroll-mt-24 bg-white py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-balance text-[#101f36] sm:text-4xl">
            {title}
          </h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {features.map((f, i) => (
            <div key={f.title} id={f.anchor} className="scroll-mt-28 rounded-2xl border border-[#101f36]/15 bg-white p-5 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ff783b] font-display text-base font-bold text-[#101f36]">
                  {i + 1}
                </span>
                <h3 className="font-display text-xl font-bold text-[#101f36]">
                  {f.title}
                </h3>
              </div>
              <p className="mt-4 leading-relaxed text-[#293c55]">{f.what}</p>
              <p className="mt-3 border-l-2 border-[#ff783b] pl-4 text-sm leading-relaxed text-ink-500">
                <span className="font-semibold text-[#101f36]">Why it matters: </span>
                {f.why}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

const cadenceLabels: [keyof Omit<Rhythm, "intro">, string][] = [
  ["daily", "Every day"],
  ["weekly", "Every week"],
  ["monthly", "Every month"],
];

export function RhythmSection({
  rhythm,
  mockups,
  title = "What you see every day, week and month",
}: {
  rhythm: Rhythm;
  mockups: MockupKind[];
  title?: string;
}) {
  return (
    <section className="bg-white py-14 sm:py-20">
      <Container>
        <div
          className={`grid grid-cols-1 gap-10 lg:items-start lg:gap-16 ${
            mockups.length ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]" : "mx-auto max-w-3xl"
          }`}
        >
          <div>
            <Eyebrow>Nothing hidden</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-balance text-[#101f36] sm:text-4xl">
              {title}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-500">
              {rhythm.intro}
            </p>
            <div className="mt-8 divide-y divide-[#101f36]/15 border-y border-[#101f36]/15">
              {cadenceLabels.map(([key, label]) => (
                <div key={key} className="py-5">
                  <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#101f36]">
                    <IconClock className="h-5 w-5 text-[#9f3b0c]" />
                    {label}
                  </div>
                  <ul className="mt-3 space-y-2">
                    {rhythm[key].map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#293c55]">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ffede3] text-[#9f3b0c]">
                          <IconCheck className="h-3 w-3" />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          {mockups.length > 0 && (
            <div className="mx-auto w-full max-w-lg space-y-6 lg:sticky lg:top-28 [&_figure>div]:bg-[#101f36] [&_figure>div]:text-white">
              {mockups.map((m) => (
                <Mockup key={m} kind={m} />
              ))}
              <p className="text-center text-xs text-ink-500">
                Illustrative layouts with demo content. No real shop, customer
                or figures shown.
              </p>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export function IncludedGrid({
  title,
  items,
}: {
  title: string;
  items: { title: string; body: string; anchor?: string }[];
}) {
  return (
    <section id="details" className="scroll-mt-24 border-y border-[#101f36]/10 bg-[#fcfaf5] py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>Everything included</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-balance text-[#101f36] sm:text-4xl">
            {title}
          </h2>
        </div>
        <div className="mx-auto mt-8 max-w-3xl divide-y divide-rule border-y border-rule">
          {items.map((f) => (
            <details key={f.title} id={f.anchor} className="scroll-mt-28">
              <summary className="cursor-pointer py-4 font-semibold text-shop marker:text-rust">{f.title}</summary>
              <p className="pb-5 leading-relaxed text-copy">{f.body}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

const routeIcons = {
  portal: [IconPhone, IconMessage, IconList, IconChart],
  "google-ads": [IconSearch, IconTarget, IconLayout, IconChart],
  "web-design": [IconList, IconLayout, IconMap, IconMessage],
  "local-seo": [IconLayout, IconSearch, IconShield, IconChart],
  "google-maps": [IconMap, IconSearch, IconPhone],
  "ai-search": [IconMessage, IconList, IconSearch],
  directory: [IconLayout, IconSearch, IconPhone, IconList],
};

export function StepsSection({
  steps,
  service,
  title = "How it works",
}: {
  service?: keyof typeof routeIcons;
  steps: { title: string; body: string }[];
  title?: string;
}) {
  return (
    <section className="bg-white py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-balance text-[#101f36] sm:text-4xl">
            {title}
          </h2>
        </div>
        <div className={`mt-10 grid gap-6 md:grid-cols-2 ${steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"} ${service ? "service-road" : ""}`}>
          {steps.map((step, i) => {
            const Icon = service && routeIcons[service][i];
            return (
            <div key={step.title} className="relative border-t border-[#101f36]/20 pt-5 before:absolute before:-top-px before:left-0 before:h-0.5 before:w-12 before:bg-[#ff783b]">
              <span className="font-display text-3xl font-extrabold text-[#9f3b0c]">
                {Icon && <Icon className="h-7 w-7" />}
                0{i + 1}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-[#101f36]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{step.body}</p>
            </div>
          );})}
        </div>
      </Container>
    </section>
  );
}

export function FaqSection({
  title,
  faqs,
}: {
  title: string;
  faqs: { q: string; a: string }[];
}) {
  return (
    <section id="service-faq" className="scroll-mt-24 border-y border-[#101f36]/10 bg-[#fcfaf5] py-14 sm:py-20">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-balance text-[#101f36] sm:text-4xl">
              {title}
            </h2>
          </div>
          <div className="divide-y divide-[#101f36]/15 border-y border-[#101f36]/15">
            {faqs.map((f) => (
              <details
                key={f.q}
                className="group"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-display text-lg font-semibold text-[#101f36] marker:content-none">
                  {f.q}
                  <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ffede3] text-[#101f36] transition-transform group-open:rotate-45 group-open:bg-[#ff783b]">
                    +
                  </span>
                </summary>
                <p className="pb-6 pr-5 leading-relaxed text-ink-500">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

/** Cross-link band to the shop portal page, shown on every service page. */
export function PlatformBand({
  title,
  body,
  cta,
}: {
  title: string;
  body: string;
  cta: string;
}) {
  return (
    <section className="bg-[#fcfaf5] py-12">
      <Container>
        <Link
          href="/platform"
          className="group flex flex-col items-start gap-6 rounded-2xl border border-[#101f36]/15 bg-white p-6 transition-colors hover:border-[#ff783b] sm:p-9 md:flex-row md:items-center"
        >
          <div className="flex-1">
            <Eyebrow>Comes with every service</Eyebrow>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#101f36]">{title}</h2>
            <p className="mt-2 text-ink-500">{body}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-[7px] bg-[#ff783b] px-5 py-3 text-sm font-bold text-[#101f36] transition-colors group-hover:bg-[#ff945e]">
            {cta}
            <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </Container>
    </section>
  );
}
