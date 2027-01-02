import { JobScene } from "@/components/ShopScenes";
import { brandImage } from "@/lib/brand";
import Link from "next/link";
import { ShopJourneyHero } from "@/components/ShopJourneyHero";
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
    "A driver finds your shop",
    "They need a windshield replaced and want to know if you handle the camera behind the glass.",
    "/services",
    "Compare services",
  ],
  [
    "02",
    "Your team checks fit",
    "The driver sends a photo, vehicle details and a ZIP code. Your team checks the glass and calibration needs.",
    "/services/web-design",
    "Explore shop websites",
  ],
  [
    "03",
    "The shop confirms a time",
    "Your team schedules the replacement in the bay and marks it booked. An unanswered call stays an inquiry.",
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
      <ShopJourneyHero
        kind="engine"
        label={title}
        headline="From first search"
        accent="to booked job."
        intro="Which searches put a car in your bay? We connect your ads, local search and website to your shop portal so you can see which inquiries your team turns into booked work."
        href="/audit"
        action="Get my free Maps audit"
        example="Follow one job"
        outcomes={[
          "Reach drivers in your service area",
          "Collect vehicle details before the quote",
          "Follow up on missed tracking calls",
          "Compare leads with jobs you record",
        ]}
        jumps={[["#example", "The driver’s route"], ["#callback", "The callback"], ["#next-step", "Where to start"]]}
      />
      <section id="example" className="shop-guide sg-strip scroll-mt-24">
        <div className="sg-wrap">
          <div className="sg-label">Example job · windshield replacement</div>
          <h2>“Can you replace my windshield and calibrate the camera?”</h2>
          <div className="sg-steps sg-journey">
            {journey.map(([n, name, body, href, link]) => (
              <article key={n}>
                <JobScene stage={n} />
                <div className="sg-label">{n}</div>
                <h3>{name}</h3>
                <p>{body}</p>
                <Link href={href}>{link} →</Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="callback" className="shop-guide scroll-mt-24">
        <div className="sg-wrap sg-split">
          <div>
            <div className="sg-label">
              The callback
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
          <div className="sg-note scroll-mt-24" id="next-step">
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
      <CtaBand
        servicePath={engine}
        title="Can nearby drivers find your shop?"
        cta="Get my free Maps audit"
        subtitle="Start with the first step in a driver’s search. Check where your shop appears on Google Maps."
      />
    </>
  );
}
