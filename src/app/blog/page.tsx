import { ShopExample } from "@/components/ShopScenes";
import { brandImage } from "@/lib/brand";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { GuideHero } from "@/components/ShopGuide";
import { calculator, caseStudy, checkup } from "@/lib/shop-paths";
import { breadcrumbs, jsonLdScript, orgRef } from "@/lib/schema";
import { CtaBand } from "@/components/CtaBand";
import { IconArrow } from "@/components/Icons";
import { getArticles, type Article } from "@/lib/blog-source";
import { BlogPhoto } from "./BlogPhoto";
import styles from "./blog.module.css";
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
      <GuideHero example={<ShopExample kind="tools" />} scene="repair" label="Free tools and field guides" title="Auto glass marketing resources"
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
      <section className={styles.articles} aria-labelledby="latest-articles">
        <Container>
          <h2 id="latest-articles" className={styles.sectionTitle}>Latest articles</h2>
          {featured && <ArticleCard article={featured} featured />}
          {rest.length > 0 && (
            <div className={styles.grid}>
              {rest.map((article) => <ArticleCard key={article.slug} article={article} />)}
            </div>
          )}
        </Container>
      </section>

      <CtaBand
        title="Rather we just did it for you?"
        subtitle="See where drivers find your shop and where you could be losing quote requests."
      />
    </>
  );
}



function photoFor(category: string): string {
  switch (category.trim().toLowerCase()) {
    case "local seo": return "/service-mobile.webp";
    case "google ads": return "/service-repair.webp";
    case "web design": return "/service-adas.webp";
    case "strategy": return "/wrhq-hero.webp";
    default: return "/service-replacement.webp";
  }
}

function ArticleMeta({ article }: { article: Article }) {
  // UTC preserves a date-only publication date across server time zones.
  const date = new Date(article.date);
  const dateLabel = Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
  });
  return (
    <div className={styles.meta}>
      {article.category && <span className={styles.category}>{article.category}</span>}
      {dateLabel && <time dateTime={article.date}>{dateLabel}</time>}
      {article.readingTime && <span>{article.readingTime}</span>}
    </div>
  );
}

function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className={`${styles.card} ${featured ? styles.featured : styles.standard}`}
    >
      <div className={styles.media}>
        <BlogPhoto
          key={article.image ?? ""}
          image={article.image}
          fallback={photoFor(article.category)}
          featured={featured}
        />
      </div>
      <div className={styles.content}>
        <ArticleMeta article={article} />
        <h3 className={styles.title}>{article.title}</h3>
        {article.excerpt && <p className={styles.excerpt}>{article.excerpt}</p>}
        {featured && (
          <span className={styles.read}>
            Read the guide <IconArrow className="h-4 w-4" />
          </span>
        )}
      </div>
    </Link>
  );
}
