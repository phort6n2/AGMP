import { callHref } from "@/lib/call-topics";
import { brandImage } from "@/lib/brand";
import { orgRef, websiteRef } from "@/lib/schema";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Button } from "@/components/ui";
import { CtaBand } from "@/components/CtaBand";
import { IconArrow } from "@/components/Icons";
import { getArticle, getArticles, staticArticleSlugs } from "@/lib/blog-source";
import { formatDate } from "@/lib/posts";
import { getRelatedArticles } from "@/lib/related-articles";
import { site } from "@/lib/site";

// Pre-render static posts; BabyLoveGrowth articles render on-demand + cache.
export function generateStaticParams() {
  return staticArticleSlugs.map((slug) => ({ slug }));
}
export const dynamicParams = true;
export const revalidate = 600;

function ArticleTiming({ date, readingTime }: { date: string; readingTime: string }) {
  if (!date && !readingTime) return null;
  return (
    <span className="text-xs text-copy">
      {date && <time dateTime={date}>{formatDate(date)}</time>}
      {date && readingTime && " · "}
      {readingTime}
    </span>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getArticle(slug);
  if (!post) return {};
  const image = post.image && !post.image.endsWith(".svg") ? { url: post.image, alt: post.title } : brandImage;
  return {
    title: post.title,
    description: post.excerpt,
    authors: [{ name: site.name, url: site.url }],
    category: post.category,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `${site.url}/blog/${slug}`,
      publishedTime: post.date || undefined,
      authors: [site.name],
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [image],
    },
  };
}

const consultations = new Map<string, [string, string, string]>([
  ["auto-glass-ad-budget", ["What can you spend per booking?", "Tell Matt which jobs you want more of and how many openings you have next month. Talk through a starting budget for your shop.", "Discuss my ad budget"]],
  ["google-ads-mistakes-auto-glass-shops", ["Paying for calls outside your route?", "Bring a few search terms that led to the wrong calls. Ask Matt which searches and towns to keep in your campaign.", "Review my Google Ads"]],
  ["auto-glass-website-that-books-jobs", ["Where do drivers give up on a quote?", "Walk Matt through your quote form on a phone. Check which details your team needs now and which can wait for a callback.", "Talk through my quote form"]],
  ["invisible-to-fully-booked-framework", ["Which step is costing you jobs?", "Tell Matt how drivers find your shop and what happens after they call. Pick one step to improve first.", "Find my next step"]],
  ["windshield-replacement-leads", ["Getting quotes but few replacements?", "Bring your weekly counts for replacement inquiries and booked installs. Talk through what happens between the first call and a confirmed appointment.", "Discuss my replacement leads"]],
  ["mobile-auto-glass-marketing", ["Which towns fit your van route?", "Tell Matt where you already drive and which days have room for another stop. Discuss where to focus your next campaign.", "Discuss my service area"]],
  ["measure-auto-glass-marketing", ["Can you trace a booking back to an ad?", "Bring one month of ad spend, qualified calls and bookings. Ask Matt how to compare campaigns without counting repeat callers twice.", "Review my booking numbers"]],
  ["rank-in-google-map-pack-auto-glass", ["Hard to find beyond your shop address?", "Tell Matt which service drivers search for and where your shop disappears from the map. Compare the towns that matter to your business.", "Discuss my Maps rankings"]],
]);

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getArticle(slug);
  if (!post) notFound();

  const offer = consultations.get(post.slug);
  const related = getRelatedArticles(post, await getArticles());

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        datePublished: post.date || undefined,
        dateModified: post.updated || post.date || undefined,
        articleSection: post.category,
        image: post.image?.startsWith("/") ? new URL(post.image, site.url).href : post.image,
        author: orgRef,
        publisher: orgRef,
        isPartOf: websiteRef,
        inLanguage: "en-US",
        mainEntityOfPage: `${site.url}/blog/${slug}`,
        url: `${site.url}/blog/${slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.url },
          {
            "@type": "ListItem",
            position: 2,
            name: "Resources",
            item: `${site.url}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: `${site.url}/blog/${slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      {/* Article + FAQ schema supplied by BabyLoveGrowth, when present */}
      {post.jsonLd != null && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(post.jsonLd) }}
        />
      )}
      {post.faqJsonLd != null && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(post.faqJsonLd) }}
        />
      )}
      <article>
        {/* Header */}
        <section className="relative overflow-hidden pt-32 pb-10 sm:pt-40">
          <Container className="relative">
            <div className="mx-auto max-w-3xl">
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap items-center gap-2 text-sm text-copy">
                  <li>
                    <Link
                      href="/"
                      className="inline-flex min-h-6 items-center text-rust underline underline-offset-2 transition-colors hover:text-shop focus-visible:text-shop"
                    >
                      Home
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link
                      href="/blog"
                      className="inline-flex min-h-6 items-center text-rust underline underline-offset-2 transition-colors hover:text-shop focus-visible:text-shop"
                    >
                      Resources
                    </Link>
                  </li>
                </ol>
              </nav>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
                <span className="shop-label">
                  {post.category}
                </span>
                <ArticleTiming date={post.date} readingTime={post.readingTime} />
                {post.updated && (
                  <span className="text-xs text-copy">Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></span>
                )}
              </div>
              <h1 className="brand-title mt-4">
                {post.title}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-copy">
                {post.excerpt}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-rule pt-5 text-sm text-copy">
                <span>Published by {site.name} for independent auto glass shops.</span>
                <Link
                  href="/about"
                  className="inline-flex min-h-6 items-center font-semibold text-rust underline underline-offset-2 transition-colors hover:text-shop focus-visible:text-shop"
                >
                  About AGMP
                </Link>
              </div>
            </div>
          </Container>
        </section>

        {/* Body */}
        <section className="pb-12">
          <Container>
            <div className="mx-auto max-w-3xl">
              {post.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.image}
                  alt={post.external ? post.title : ""}
                  className="mb-8 w-full rounded-xl border border-rule"
                />
              )}

              {post.html ? (
                <div
                  className="article-prose"
                  dangerouslySetInnerHTML={{ __html: post.html }}
                />
              ) : (
                <div className="space-y-5">
                  {post.body?.map((block, i) => {
                    if (block.type === "source")
                      return (
                        <a key={i} href={block.href} className="block w-fit border-l-2 border-action py-2 pl-4 text-sm font-semibold text-rust underline underline-offset-4">
                          {block.text} ↗
                        </a>
                      );
                    if (block.type === "h2")
                      return (
                        <h2
                          key={i}
                          className="pt-4 font-display text-2xl font-bold text-shop"
                        >
                          {block.text}
                        </h2>
                      );
                    if (block.type === "quote")
                      return (
                        <blockquote
                          key={i}
                          className="border-l-2 border-rule pl-5 font-display text-xl font-medium italic leading-relaxed text-shop"
                        >
                          {block.text}
                        </blockquote>
                      );
                    if (block.type === "ul")
                      return (
                        <ul key={i} className="space-y-2.5">
                          {block.items.map((item) => (
                            <li key={item} className="flex gap-3 text-copy">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-action" />
                              <span className="leading-relaxed">{item}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    return (
                      <p key={i} className="text-lg leading-relaxed text-copy">
                        {block.text}
                      </p>
                    );
                  })}
                </div>
              )}

              <FieldExample slug={post.slug} />
              {["measure-auto-glass-marketing", "mobile-auto-glass-marketing"].includes(post.slug) && (
                <Link className="mb-6 inline-flex min-h-11 items-center font-semibold text-rust underline underline-offset-4" href="/services/ai-search#answer-check">
                  {post.slug === "mobile-auto-glass-marketing" ? "Check whether AI answers get your van route right" : "Use the worksheet to track AI mentions separately from visits"} →
                </Link>
              )}
              {/* Contextual internal links — keeps topical relevance flowing to
                  the service and methodology pages this article supports. */}
              {(post.relatedService || post.relatedGuide) && (
                <div className="mt-10 rounded-xl border border-rule bg-white p-6">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-copy">
                    Keep reading
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {post.relatedGuide && (
                      <li>
                        <Link
                          href={post.relatedGuide.href}
                          className="inline-flex items-center gap-2 text-rust underline decoration-glass-300/40 underline-offset-2 hover:text-rust"
                        >
                          {post.relatedGuide.anchor}
                        </Link>
                      </li>
                    )}
                    {post.relatedService && (
                      <li>
                        <Link
                          href={`/services/${post.relatedService.slug}`}
                          className="inline-flex items-center gap-2 text-rust underline decoration-glass-300/40 underline-offset-2 hover:text-rust"
                        >
                          {post.relatedService.anchor}
                        </Link>
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Inline CTA */}
              <div className="mt-8 rounded-xl border border-rule bg-[#ffebdc] p-7 text-center">
                <h3 className="font-display text-xl font-bold text-shop">
                  {offer?.[0] ?? "Want this handled for your shop?"}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-copy">
                  {offer?.[1] ?? "Get a free audit of your Google Business Profile and see where your shop ranks on Google Maps."}
                </p>
                <div className="mt-5">
                  <Button href={offer ? callHref(post.slug) : "/audit"} size="lg" withArrow>
                    {offer?.[2] ?? "Get Your Free Audit"}
                  </Button>
                </div>
              </div>
            </div>
          </Container>
        </section>
      </article>

      {/* Related */}
      {related.length > 0 && (
        <section className="py-12">
          <Container>
            <h2 className="font-display text-2xl font-bold text-shop">
              Related resources
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {related.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="glass-card group flex flex-col rounded-xl p-6"
                >
                  <span className="w-fit rounded-full bg-[#ffebdc] px-2.5 py-0.5 text-xs font-semibold text-rust">
                    {p.category}
                  </span>
                  <h3 className="mt-4 flex-1 font-display text-lg font-bold leading-snug text-shop">
                    {p.title}
                  </h3>
                  {(p.date || p.readingTime) && (
                    <div className="mt-3">
                      <ArticleTiming date={p.date} readingTime={p.readingTime} />
                    </div>
                  )}
                  <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-rust">
                    Read
                    <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      <CtaBand />
    </>
  );
}

const examples = {
  "rank-in-google-map-pack-auto-glass": ["Check the same search twice", "Try mobile chip repair from two neighborhoods on the same day. Record the search location, service and date. A strong result near the bay can hide a gap at the far end of your route.", "/services/google-maps", "Compare locations on a sample map"],
  "google-ads-mistakes-auto-glass-shops": ["Which search fits the shop?", "Example search terms for a mobile installer. “Replace my windshield at work” is worth checking against your route. “Windshield glue kit” suggests a parts shopper. Read the search and review the outcome before excluding a term.", "/tools/auto-glass-lead-calculator#budget", "Work out a budget for booked jobs"],
  "auto-glass-website-that-books-jobs": ["Test a passenger window quote", "On a phone, try to send a photo of the broken door glass, the year and model, which side broke and the ZIP code. Check whether the team has enough detail to look up the part.", "/tools/shop-checkup", "Check the path to a quote"],
  "invisible-to-fully-booked-framework": ["Pick one stage to work on", "Invisible → Visible → Growing → Dominant. If the phone rings but the bay stays empty, check missed calls and follow-up before adding an advertising campaign.", "/framework", "See the four illustrated stages"],
  "windshield-replacement-leads": ["A quote worth following up", "A driver sends a form for a 2022 SUV, calls about the camera and confirms a bay visit. That’s one qualified inquiry and one booking. Record completion after the visit.", "/audit?job=windshield-adas", "Check my Maps visibility for replacements"],
  "mobile-auto-glass-marketing": ["Try a route review", "Compare two towns for the same mobile search. Where can you take another stop this week, and can a driver there see when you visit?", "/audit?job=mobile-repair", "Check where drivers find my shop"],
  "auto-glass-ad-budget": ["Try the example", "With $360 in ad spend, 20 qualified leads and eight bookings, you pay $18 per lead and $45 per booking. The calculator shows media costs only. Add fees and check completed work separately.", "/tools/auto-glass-lead-calculator?example=ad-budget", "Calculate my cost per booking"],
  "measure-auto-glass-marketing": ["Example monthly report", "In a sample month, 20 calls include four repeat callers. Of 16 unique inquiries, 12 fit the service area and six schedule work. At $600 in ads, that is $100 per booking. Record completed jobs separately.", "/tools/auto-glass-lead-calculator", "Check your own costs"],
} as const;

function FieldExample({ slug }: { slug: string }) {
  if (!Object.hasOwn(examples, slug)) return null;
  const [title, copy, href, link] = examples[slug as keyof typeof examples];
  return (
    <aside id={slug === "auto-glass-website-that-books-jobs" ? "quote-test" : undefined} className="my-8 scroll-mt-24 border-l-4 border-action bg-wash p-6">
      <h2 className="font-display text-xl font-bold text-shop">{title}</h2>
      <p className="my-3 leading-relaxed text-copy">{copy}</p>
      <Link className="font-semibold text-rust underline" href={href}>{link} →</Link>
      {slug === "auto-glass-ad-budget" && <Link className="mt-3 block font-semibold text-rust underline" href="/tools/auto-glass-lead-calculator#plan">Plan a budget before you run ads →</Link>}
    </aside>
  );
}
