import type { Metadata } from "next";
import Link from "next/link";
import { Container, Button, Eyebrow } from "@/components/ui";
import { RankVisual } from "@/components/RankVisual";
import { Guarantee } from "@/components/Guarantee";
import {
  IconCheck,
  IconMessage,
  IconShield,
  IconBolt,
  IconArrow,
} from "@/components/Icons";
import { breadcrumbs, jsonLdScript, websiteRef } from "@/lib/schema";
import { site } from "@/lib/site";

const title = "Your Shop's Local Search Position";
const description =
  "Use your directory position as a starting point, then check your Google Business Profile and local Google Maps rankings.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/rank" },
  robots: { index: false, follow: true },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${site.url}/rank#webpage`,
      url: `${site.url}/rank`,
      name: title,
      description,
      isPartOf: websiteRef,
    },
    breadcrumbs([{ name: "Local search position", path: "/rank" }]),
  ],
};

type RankSearchParams = Record<string, string | string[] | undefined>;

function num(value: RankSearchParams[string]): number | undefined {
  if (typeof value !== "string" || !/^[1-9][0-9]{0,2}$/.test(value)) {
    return undefined;
  }
  return Number(value);
}

function text(value: RankSearchParams[string]): string | undefined {
  const trimmed = (Array.isArray(value) ? value[0] : value)?.trim();
  return trimmed ? trimmed.slice(0, 60) : undefined;
}

function rankPageInput(params: RankSearchParams) {
  const rank = num(params.rank);
  const suppliedTotal = num(params.of);
  const total =
    rank !== undefined && suppliedTotal !== undefined && suppliedTotal >= rank
      ? suppliedTotal
      : undefined;
  const city = text(params.city);
  const shop = text(params.shop);

  // Keep both the standard marketing fields and the directory context used
  // by first-touch attribution.
  const auditParams = new URLSearchParams({
    utm_source: "windshieldrepairhq",
    utm_medium: "referral",
    utm_campaign: "rank-reveal",
  });
  if (rank !== undefined) {
    auditParams.set("utm_term", String(rank));
    auditParams.set("rank", String(rank));
  }
  if (city) {
    auditParams.set("utm_content", city);
    auditParams.set("city", city);
  }

  return { rank, total, city, shop, auditHref: `/audit?${auditParams.toString()}` };
}

export default async function RankPage({
  searchParams,
}: {
  searchParams: Promise<RankSearchParams>;
}) {
  const { rank, total, city, shop, auditHref } = rankPageInput(await searchParams);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(schema)}
      />
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36">
        <Container className="relative">
          <div className="grid min-w-0 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center">
            <div className="min-w-0">
              <Eyebrow>From {site.directory.name}</Eyebrow>

              <h1 className="brand-title mt-4">
                A directory listing is{" "}
                <span className="text-gradient">one place drivers can find a shop</span>
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-copy">
                On {site.directory.name}, a listing
                shows where drivers can find a shop on that site. Google Maps,
                organic search, paid search and AI answers each need their own
                evidence.
              </p>

              <ul className="mt-7 space-y-3">
                {[
                  "A free check of your Google Business Profile and local Google Maps rankings",
                  "See how your auto glass shop appears in nearby searches",
                  "No obligation to purchase a service",
                ].map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal/15 text-emerald-800">
                      <IconCheck className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-copy">{p}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                <Button href={auditHref} size="lg" withArrow>
                  Get my free audit
                </Button>
                <a
                  href={site.smsHref}
                  className="inline-flex items-center gap-2 text-sm font-medium text-copy hover:text-rust"
                >
                  <IconMessage className="h-4 w-4 text-rust" />
                  Or text us at {site.phone}
                </a>
              </div>
            </div>

            <RankVisual rank={rank} total={total} city={city} shop={shop} />
          </div>
        </Container>
      </section>

      {/* ---------- Why this matters ---------- */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>The gap</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold text-shop sm:text-4xl">
              One listing and your wider{" "}
              <span className="text-gradient">search visibility</span> answer
              different questions
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-copy">
              A directory position describes where a shop appears in that
              directory. Check the channels drivers use for the work you want
              before deciding where to make changes.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: IconBolt,
                title: "Search context varies",
                body: "The results you see can vary with the service a driver searches for, from windshield repair to replacement or calibration.",
              },
              {
                icon: IconShield,
                title: "Location matters",
                body: "A search near your shop can show different Maps results than the same search across town. Check the places you actually serve.",
              },
              {
                icon: IconCheck,
                title: "Evidence sets priorities",
                body: "Reviews, website performance, ads and AI visibility each need separate checks beyond the free profile and Maps audit.",
              },
            ].map((c) => (
              <div key={c.title} className="glass-card rounded-xl p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffebdc] text-rust">
                  <c.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-shop">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-copy">
                  {c.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/framework"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rust hover:text-rust"
            >
              Explore the auto glass marketing framework
              <IconArrow className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Container>
      </section>

      <Guarantee />

      {/* ---------- Close ---------- */}
      <section className="pb-20">
        <Container>
          <div className="relative overflow-hidden rounded-xl border border-rule bg-wash px-6 py-14 text-center sm:px-14">
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold leading-tight text-shop sm:text-4xl">
                See how your shop appears on Google Maps
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-copy">
                The free audit checks your Google Business Profile and local
                Google Maps rankings. Review the findings before deciding what
                to check next.
              </p>
              <div className="mt-8">
                <Button href={auditHref} size="lg" withArrow>
                  Get my free audit
                </Button>
              </div>
              <p className="mt-5 text-sm text-copy">
                You can keep the audit with no obligation to purchase a service.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
