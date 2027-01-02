import { ShopExample } from "@/components/ShopScenes";
import { brandImage } from "@/lib/brand";
import Link from "next/link";
import { DirectoryLinks, GuideHero } from "@/components/ShopGuide";
import { breadcrumbs, jsonLdScript, orgRef } from "@/lib/schema";
import { caseStudy, directoryLink } from "@/lib/shop-paths";
import { site } from "@/lib/site";

const title = "Windshield Repair HQ | Auto Glass Directory Case Study";
const description =
  "Explore the national shop directory built by Auto Glass Marketing Pros. Trace a local search to a shop listing and see what an owner can check.";
export const metadata = {
  title,
  description,
  alternates: { canonical: caseStudy },
  openGraph: { images: [brandImage], title, description, url: site.url + caseStudy },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript({
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbs([
              { name: "Results", path: "/reviews" },
              { name: "Windshield Repair HQ", path: caseStudy },
            ]),
            {
              "@type": "Article",
              headline: title,
              description,
              author: orgRef,
              publisher: orgRef,
              url: site.url + caseStudy,
            },
          ],
        })}
      />
      <GuideHero example={<ShopExample kind="walkthrough" />}
        label="Case study / Our own directory"
        title="Inside Windshield Repair HQ"
        copy="A driver with a cracked windshield needs a shop nearby. An independent shop needs that driver to reach the right desk. We built and operate Windshield Repair HQ to connect the two."
        scene="map"
        query="windshield repair shops near me"
        primary={directoryLink("/directory", "case-study-hero")}
        cta="Explore the directory"
        href="/services/directory"
        secondary="Partner listings"
      />
      <section className="shop-guide sg-strip">
        <div className="sg-wrap">
          <h2>Three decisions behind the directory</h2>
          <div className="sg-steps">
            <article>
              <h3>Start with a city</h3>
              <p>
                A national list makes the driver do all the work. We organized the directory into
                state and city pages, so a driver can narrow the search to a place they can actually
                reach.
              </p>
            </article>
            <article>
              <h3>Show the shop</h3>
              <p>
                A Partner listing brings the shop’s identity, rating and website together near the
                top of its city page. A driver can check the business before asking for a quote.
              </p>
            </article>
            <article>
              <h3>Give the owner control</h3>
              <p>
                Owners can look up and claim a listing. That gives them a way to address details
                like an old phone number or website before another driver follows it.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section className="shop-guide">
        <div className="sg-wrap sg-split">
          <div>
            <div className="sg-label">What you can verify</div>
            <h2>Try your own city.</h2>
            <p>
              The directory covers all 50 states. Check how a driver finds your listing and where
              the website link leads. You can inspect the whole route without sending a quote
              request.
            </p>
            <p>
              Coverage describes the directory’s reach. To measure business results, count qualified
              inquiries and booked jobs from that listing separately.{" "}
              <Link href="/reviews">See how we measure results</Link>.
            </p>
          </div>
          <DirectoryLinks placement="case-study-body" />
        </div>
      </section>
    </>
  );
}
