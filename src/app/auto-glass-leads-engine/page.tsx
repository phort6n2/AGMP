import { brandImage } from "@/lib/brand";
import Link from "next/link";
import { GuideHero } from "@/components/ShopGuide";
import { CtaBand } from "@/components/CtaBand";
import { site } from "@/lib/site";
import { breadcrumbs, jsonLdScript, orgRef } from "@/lib/schema";
import { calculator, checkup, engine } from "@/lib/shop-paths";

const title = "Auto Glass Leads Engine";
const description =
  "Connect Google Ads, local search, your website and your shop portal. Follow a driver from the first search to a quote, a callback and a booked auto glass job.";
export const metadata = {
  title,
  description,
  alternates: { canonical: engine },
  openGraph: { images: [brandImage], title, description, url: site.url + engine },
};

const journey = [
  [
    "01",
    "Find the right driver",
    "Start with the jobs your team can take. Use Google Ads to reach people searching now, or build up visibility in local search and Maps for the neighborhoods you serve.",
    "/services",
    "Compare services",
  ],
  [
    "02",
    "Make the quote easy",
    "Match the page to the glass that broke. Let the driver call or send the vehicle details, location and a photo so the shop can check parts and availability.",
    "/services/web-design",
    "Explore shop websites",
  ],
  [
    "03",
    "Follow up between jobs",
    "See calls, texts and forms in your shop portal. Return missed calls, mark what booked and record the value so you can review your month with the team.",
    "/platform",
    "See the shop portal",
  ],
];

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript({
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbs([{ name: title, path: engine }]),
            {
              "@type": "Service",
              name: title,
              description,
              provider: orgRef,
              url: site.url + engine,
              audience: { "@type": "BusinessAudience", name: "Independent auto glass shops" },
            },
          ],
        })}
      />
      <GuideHero
        label="Marketing for independent shops"
        title={title}
        copy="A driver searches for a replacement. Your phone rings while you’re on an install. What happens next? We connect the ads, local search, website and follow-up so your team can see which inquiries turn into scheduled work."
        scene="job"
        query="Can you replace my windshield and calibrate the camera?"
        href="#example"
        secondary="Follow one job"
      />
      <section className="shop-guide sg-strip">
        <div className="sg-wrap">
          <h2>From the first search to the schedule</h2>
          <p>
            We start with your shop’s biggest gap. The services you choose feed the same shop
            portal.
          </p>
          <div className="sg-steps">
            {journey.map(([n, name, body, href, link]) => (
              <article key={n}>
                <div className="sg-label">{n}</div>
                <h3>{name}</h3>
                <p>{body}</p>
                <Link href={href}>{link} →</Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="shop-guide">
        <div className="sg-wrap sg-split">
          <div>
            <div className="sg-label" id="example">
              Example job · windshield replacement
            </div>
            <h2>The glass is only part of the quote.</h2>
            <p>
              A driver asks for a mobile replacement. The windshield has a camera and your team
              handles calibrations in the bay. Your service page explains the in-shop step before
              the driver calls.
            </p>
            <p>
              If nobody picks up, the missed call gives your team a place to start. On the callback,
              confirm the vehicle, explain the bay visit and offer an appointment. Mark it booked
              only when the driver agrees.
            </p>
          </div>
          <div className="sg-note">
            <h3>What would you change next month?</h3>
            <details>
              <summary>Too few replacement requests</summary>
              <p>
                Review the searches that triggered your ads and the areas where your shop appears.{" "}
                <Link href="/services/google-ads">Check your campaigns</Link>.
              </p>
            </details>
            <details>
              <summary>Plenty of calls, few bookings</summary>
              <p>
                Start with missed calls, then check how your team handles insurance and scheduling
                questions. <Link href={checkup}>Take the self-check</Link>.
              </p>
            </details>
            <details>
              <summary>Busy schedule, tight margins</summary>
              <p>
                Compare acquisition costs for each type of job against what’s left after parts,
                labor, calibration and travel. <Link href={calculator}>Compare two campaigns</Link>.
              </p>
            </details>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
