import { brandImage } from "@/lib/brand";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { GuideHero } from "@/components/ShopGuide";
import { calculator, caseStudy, checkup } from "@/lib/shop-paths";
import { breadcrumbs, jsonLdScript, orgRef } from "@/lib/schema";
import { CtaBand } from "@/components/CtaBand";
import { IconArrow } from "@/components/Icons";
import { getArticles } from "@/lib/blog-source";
import { formatDate } from "@/lib/posts";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Resources: Auto Glass Marketing Guides",
  description:
    "Practical marketing guides for auto glass shops: local SEO, Google Ads, web design, and growth strategy from Auto Glass Marketing Pros.",
  alternates: { canonical: "/blog" },
  openGraph: {
    images: [brandImage],
    title: "Resources: Auto Glass Marketing Guides",
    description:
      "Tools and guides for auto glass shops, from the first search to a booked job.",
    url: `${site.url}/blog`,
    type: "website",
  },
};

// Re-check for newly auto-published articles at most every 10 minutes.
export const revalidate = 600;

export default async function BlogPage() {
  const articles = await getArticles();
  const [featured, ...rest] = articles;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript({
        "@context": "https://schema.org", "@graph": [
          breadcrumbs([{name:"Resources", path:"/blog"}]),
          {"@type":"CollectionPage", name:"Auto glass marketing resources", url:site.url+"/blog", publisher:orgRef},
        ],
      })}/>
      <GuideHero scene="repair" label="Free tools and field guides" title="Auto glass marketing resources"
        copy="Compare the cost of booking a chip repair with a replacement. Check your quote process. Or pick a guide for the problem you’re working on today."
        query="what does a booked job cost?" primary={calculator} cta="Open the calculator" href={checkup} secondary="Check my shop"/>
      <section className="shop-guide sg-strip">
        <div className="sg-wrap sg-split">
          <div><div className="sg-label">Field guides</div><h2>Pick a question from the shop floor.</h2>
            <Link href={caseStudy}>Inside Windshield Repair HQ →</Link>
          </div>
          <div className="sg-links">
            <Link href="/blog/measure-auto-glass-marketing">Which numbers should I track monthly?</Link>
            <Link href="/blog/rank-in-google-map-pack-auto-glass">How do I show up on Maps?</Link>
            <Link href="/blog/google-ads-mistakes-auto-glass-shops">Where is my ad budget going?</Link>
            <Link href="/blog/auto-glass-website-that-books-jobs">Why aren’t visitors asking for quotes?</Link>
          </div>
        </div>
      </section>
      <section className="py-16">
        <Container>
          <h2 className="mb-8 font-display text-3xl font-bold text-shop">Latest articles</h2>
          {featured && (
            <Link
              href={`/blog/${featured.slug}`}
              className="glass-card group grid grid-cols-1 gap-6 rounded-xl p-7 [overflow-wrap:anywhere] sm:p-9 lg:grid-cols-2 lg:items-center"
            >
              <div className="order-2 lg:order-1">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="rounded-full bg-[#ffebdc] px-3 py-1 font-semibold text-rust">
                    {featured.category}
                  </span>
                  <span className="text-copy">
                    {formatDate(featured.date)}
                    {featured.readingTime ? ` · ${featured.readingTime}` : ""}
                  </span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold leading-tight text-shop sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-3 leading-relaxed text-copy">
                  {featured.excerpt}
                </p>
                <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-shop">
                  Read the guide
                  <IconArrow className="h-4 w-4 text-rust transition-transform group-hover:translate-x-1" />
                </div>
              </div>
              <div className="relative order-1 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl bg-wash lg:order-2">
                {featured.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={featured.image}
                    alt={featured.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src="/service-replacement.webp"
                    alt=""
                    fill
                    sizes="(min-width: 1152px) 495px, (min-width: 1024px) calc(50vw - 81px), (min-width: 640px) calc(100vw - 138px), calc(100vw - 98px)"
                    className="object-cover"
                  />
                )}
              </div>
            </Link>
          )}

          {/* Grid */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {rest.map((p) => (
              <Link
                key={p.slug}
                href={`/blog/${p.slug}`}
                className="glass-card group flex flex-col rounded-xl p-6 [overflow-wrap:anywhere]"
              >
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-[#ffebdc] px-2.5 py-0.5 font-semibold text-rust">
                    {p.category}
                  </span>
                </div>
                <h3 className="mt-4 flex-1 font-display text-lg font-bold leading-snug text-shop">
                  {p.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-copy line-clamp-3">
                  {p.excerpt}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-copy">
                  <span>{formatDate(p.date)}</span>
                  {p.readingTime && <span>{p.readingTime}</span>}
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        title="Rather we just did it for you?"
        subtitle="See where drivers find your shop and where you could be losing quote requests."
      />
    </>
  );
}
