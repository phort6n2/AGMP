import { orgRef, websiteRef } from "@/lib/schema";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Button } from "@/components/ui";
import { CtaBand } from "@/components/CtaBand";
import { IconArrow } from "@/components/Icons";
import { getArticle, getArticles, staticArticleSlugs } from "@/lib/blog-source";
import { formatDate } from "@/lib/posts";
import { site } from "@/lib/site";

// Pre-render static posts; BabyLoveGrowth articles render on-demand + cache.
export function generateStaticParams() {
  return staticArticleSlugs.map((slug) => ({ slug }));
}
export const dynamicParams = true;
export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getArticle(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      url: `${site.url}/blog/${slug}`,
      publishedTime: post.date,
      authors: [site.name],
      images: post.image ? [post.image] : undefined,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getArticle(slug);
  if (!post) notFound();

  const related = (await getArticles())
    .filter((p) => p.slug !== slug)
    .slice(0, 3);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        datePublished: post.date,
        dateModified: post.date,
        articleSection: post.category,
        image: post.image,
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
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm text-copy transition-colors hover:text-rust"
              >
                <IconArrow className="h-4 w-4 rotate-180" />
                All resources
              </Link>
              <div className="mt-6 flex items-center gap-3 text-xs">
                <span className="rounded-full bg-[#ffebdc] px-3 py-1 font-semibold text-rust">
                  {post.category}
                </span>
                <span className="text-copy">
                  {formatDate(post.date)}
                  {post.readingTime ? ` · ${post.readingTime}` : ""}
                </span>
              </div>
              <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-shop sm:text-4xl">
                {post.title}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-copy">
                {post.excerpt}
              </p>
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
                  alt={post.title}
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
                          Explore {post.relatedGuide.anchor}
                        </Link>
                      </li>
                    )}
                    {post.relatedService && (
                      <li>
                        <Link
                          href={`/services/${post.relatedService.slug}`}
                          className="inline-flex items-center gap-2 text-rust underline decoration-glass-300/40 underline-offset-2 hover:text-rust"
                        >
                          Learn about our {post.relatedService.anchor}
                        </Link>
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Inline CTA */}
              <div className="mt-8 rounded-xl border border-rule bg-[#ffebdc] p-7 text-center">
                <h3 className="font-display text-xl font-bold text-shop">
                  Want this handled for your shop?
                </h3>
                <p className="mx-auto mt-2 max-w-md text-copy">
                  We do this every day for auto glass shops. Start with a free
                  marketing audit and we&apos;ll build the plan for you.
                </p>
                <div className="mt-5">
                  <Button href="/audit" size="lg" withArrow>
                    Get Your Free Audit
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
              Keep reading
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
