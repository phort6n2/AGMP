import { brandImage } from "@/lib/brand";
import Link from "next/link";
import type { Metadata } from "next";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import { site, topicSms } from "@/lib/site";
import { Planner } from "./Planner";
import Calculator from "./Calculator";
import "./calculator.css";

const path = "/tools/auto-glass-lead-calculator";
const title = "Auto Glass Lead Calculator | Cost per Booked Job";
const description =
  "Calculate ad cost per lead, booking rate and ad cost per booked auto glass job. See what one more booking would change at the same spend. Free, no signup.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: { images: [brandImage], type: "website", title, description, url: site.url + path, siteName: site.name },
  twitter: { images: [brandImage], card: "summary_large_image", title, description },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    breadcrumbs([
      { name: "Resources", path: "/blog" },
      { name: "Auto glass lead calculator", path },
    ]),
    {
      "@type": "WebPage",
      name: title,
      description,
      url: site.url + path,
      isPartOf: websiteRef,
      publisher: orgRef,
      mainEntity: {
        "@type": "WebApplication",
        name: "Auto glass lead calculator",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        url: site.url + path,
        publisher: orgRef,
      },
    },
  ],
};

export default function LeadCalculatorPage() {
  return (
    <div className="jobTool">
      <div className="jobWrap">
        <header>
          <div>
            <div className="jobCrumb">
              <Link href="/blog">Resources</Link> / Free shop tool
            </div>
            <h1>Auto glass lead calculator</h1>
            <p>What does it cost to put one more job on your schedule?</p>
          </div>
          {/* Windshield elevation and measurement lines */}
          <svg viewBox="0 0 274 134" fill="none" stroke="currentColor" aria-hidden="true">
            <path
              d="M3 31H271M3 110H271M28 6V129M246 6V129M137 18V130"
              strokeDasharray="3 5"
              opacity=".45"
            />
            <path d="M28 16H246M23 21l10-10M241 21l10-10" stroke="#ff925c" strokeWidth="2" />
            <path
              d="M68 35Q137 25 206 35Q214 36 216 42L245 101Q248 109 238 110Q137 119 36 110Q26 109 29 101L58 42Q60 36 68 35Z"
              strokeWidth="2.5"
              fill="var(--color-action)"
              fillOpacity=".1"
            />
            <path d="M69 41Q137 31 205 41L238 104Q137 113 36 104Z" />
            <path
              d="M120 36L126 50H148L154 36M153 103Q184 74 221 87M45 104Q91 69 142 88"
              strokeWidth="3"
            />
            <path d="M105 49L76 79M111 55L94 73" strokeWidth="4" />
          </svg>
        </header>
        <noscript>
          Enable JavaScript to edit the example. The formulas below work with any calculator.
        </noscript>
        <Calculator />
        <a className="mt-6 inline-block font-bold text-rust underline" href="#plan">No past ad spend? Plan a first campaign ↓</a>
        <Planner />
        <section className="jobGuide">
          <h2>Which leads should you count?</h2>
          <p>
            Count each driver with a genuine request for work you offer in your area once. If a
            driver calls after filling out a quote form, that’s one lead. Count a booking when that
            lead schedules the work. Keep late bookings with the month the lead first came in.
          </p>
          <h2 id="job-mix" className="scroll-mt-24">Compare a chip repair with a replacement</h2>
          <p>
            Run the numbers separately for mobile chip repairs and windshield replacements when you
            can split the ad spend. Compare each result with what’s left after glass, labor, travel
            and calibration. A lower cost per lead can still mean a higher cost per job.
          </p>
          <section id="budget" className="scroll-mt-24">
            <h2>How much should an auto glass shop budget for ads?</h2>
            <p>Start with open appointments. Multiply the extra jobs you can handle by the ad cost per booking you can afford. Then check what each job leaves after parts, labor, travel and calibration.</p>
            <p><strong>Example month with invented numbers</strong> · At $600 in ad spend, 12 booked mobile chip repairs cost $50 each. Six booked replacements cost $100 each for the same spend.</p>
            <p>If a chip repair leaves $60 after direct costs, only $10 remains after advertising. A replacement that leaves $180 has $80 remaining. These figures still have to cover overhead, management and profit. Count actual completed work before deciding whether to spend more.</p>
            <p>Keep three lines in your plan. Media spend goes to the ad platform. Management pays for running the campaign. One-time costs can include a landing page or tracking setup. Check your agreement for what applies.</p>
          </section>
          <details>
            <summary>How the calculator works</summary>
            <p>
              In the standard example, $2,400 in ad spend divided by 60 leads is $40 per lead. Booking 24 of
              those 60 leads gives a 40% booking rate. Divide $2,400 by 24 jobs and the ad cost is
              $100 per booked job. At 25 bookings, it’s $96.
            </p>
            <p>
              This measures ad spend only. It excludes management fees, operating costs and
              cancellations. A booking is a scheduled job, even if it hasn’t been completed or paid
              for yet.
            </p>
          </details>
          <div className="jobNext">
            <h2>What would make your next booking pay?</h2>
            <p>
              <Link href="/blog/auto-glass-ad-budget">Set a spending limit from completed jobs</Link>. Review the{" "}
              <Link href="/blog/google-ads-mistakes-auto-glass-shops">
                five Google Ads mistakes
              </Link>{" "}
              or see how we <Link href="/services/google-ads">manage auto glass Google Ads</Link>.
            </p>
            <p>
              Want to talk through a campaign?{" "}
              <a className="inline-flex min-h-11 items-center" href={topicSms("my Google Ads budget")}>Text Matt about your budget</a>.
              The text draft leaves out your numbers.
            </p>
            <Link className="jobAudit" href="/audit">
              Get my free Maps audit →
            </Link>
          </div>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
    </div>
  );
}
