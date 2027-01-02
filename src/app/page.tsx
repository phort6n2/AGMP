import { brandImage } from "@/lib/brand";
import { IconTarget, IconMap, IconSearch, IconSparkle, IconLayout, IconList } from "@/components/Icons";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { site } from "@/lib/site";
import { homeDirectoryLink } from "@/lib/home-directory-links";
import "./shop-home.css";
import { ShopFloor } from "@/components/ShopFloor";
import { AgencyProofStats } from "@/components/AgencyProofStats";

const title = "Auto Glass Marketing Agency | SEO, Google Ads & Websites";
const description =
  "Get a free marketing audit for your auto glass shop. See how Google Ads, local SEO and your website can bring in more of the jobs you want in your service area.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { images: [brandImage], type: "website", title, description, url: site.url, siteName: site.name },
  twitter: { images: [brandImage], card: "summary_large_image", title, description },
};

const faqs = [
  {
    question: "What is auto glass marketing?",
    answer:
      "Auto glass marketing is the system that helps local drivers find, trust, and contact your shop when they need windshield replacement, chip repair, side or back glass, or ADAS calibration. It usually combines Google Maps and local SEO, paid search, a conversion-focused website, reviews, and call or form tracking.",
  },
  {
    question: "Why hire an auto glass marketing specialist?",
    answer:
      "A driver looking for a mobile chip repair needs a different answer than someone replacing a windshield with a camera. We use your service area, calibration options and insurance process to decide which searches to target and what each page should explain.",
  },
  {
    question: "How much does auto glass marketing cost?",
    answer:
      "Cost depends on your market, service radius, competition, capacity, and the services you need. We start with a free audit. Your signed service agreement sets the scope, price, duration, cancellation terms and how ad spend is handled.",
  },
  {
    question: "How quickly should an auto glass shop expect results?",
    answer:
      "Google Ads can create qualified opportunities soon after a well-tracked campaign launches. Local SEO, reviews, and organic visibility compound over months. Timing varies by market and starting point, so we establish a baseline first and do not promise a specific ranking or job count.",
  },
  {
    question: "Do you work with mobile-only auto glass businesses?",
    answer:
      "Yes. We start with the towns you can reach profitably. A trip that makes sense for a replacement might take too much time for a single chip repair, so we plan the coverage for each service separately.",
  },
  {
    question: "How do you track whether marketing creates real jobs?",
    answer:
      "Your team marks an inquiry as booked when a driver schedules the work. The monthly report counts those bookings separately from Google Ads conversions. A call or quote request can count as a conversion even when the driver never books.",
  },
  {
    question: "What stays with me if I leave?",
    answer:
      "Your signed service agreement spells out who can access your accounts, who owns the work we deliver, and what hosting and transfer options apply to your website and landing pages.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const channels = [
  ["Google Ads", "google-ads", IconTarget, "Put your shop in front of drivers searching for a windshield replacement, chip repair or another service you want more of."],
  ["Google Maps", "google-maps", IconMap, "We keep your Google Business Profile current and track where your shop shows up for nearby drivers each week."],
  ["Local SEO", "local-seo", IconSearch, "We build pages for the jobs you do and the towns you serve so drivers can find you in Google’s unpaid search results."],
  ["AI Search", "ai-search", IconSparkle, "We check how AI tools describe your shop and make your services and coverage clear across the web."],
  ["Web Design", "web-design", IconLayout, "Make it easy for drivers to call or request a quote from their phone. They can send vehicle details and a photo of the damage."],
  ["Shop Directory", "directory", IconList, "Show up where drivers compare local shops, including Windshield Repair HQ. Give them your services, reviews and a way to request a quote."],
] as const;

const jobs = [
  {
    label: "Windshield replacements with ADAS",
    key: "windshield-adas",
    plan: "Show drivers with a windshield camera how you handle recalibration and where it happens. Ask for the vehicle year, make and model up front so your team can check the glass and quote the right work.",
  },
  {
    label: "Insurance replacements",
    key: "insurance-replacement",
    plan: "Send insurance searches to a page explaining how your shop handles a claim. Give drivers a way to ask about their deductible before booking, with coverage confirmed by their insurer.",
  },
  {
    label: "Mobile repairs closer to home",
    key: "mobile-repair",
    plan: "Map the towns where a chip repair pays for the drive. Limit repair ads to those areas and ask for the ZIP code and a damage photo before sending a tech.",
  },
  {
    label: "Door and back glass",
    key: "door-back-glass",
    plan: "Give a driver with a smashed side window a direct path to a quote. Show your hours and a tap-to-call button, then ask which window broke so your team can check stock.",
  },
  {
    label: "A better mix of jobs",
    key: "job-mix",
    plan: "Separate repair, replacement and calibration inquiries. Compare the jobs your team actually booked with the time each one took, then prioritize the work that fits your open bays.",
  },
] as const;

export default function Home() {
  return (
    <div className="shopHome">
      <ShopFloor />

      <div className="strip">
        <div className="wrap">
          <span>Exclusively auto glass</span>
          <span>Service terms in your signed agreement</span>
          <span>Inquiries and bookings tracked separately</span>
        </div>
      </div>

      <section className="wrap split jobPicker" id="jobs">
        <div>
          <small>Your schedule</small>
          <h2>What would you put on tomorrow’s schedule?</h2>
          <p>A chip repair 45 miles away and a replacement down the street each count as one lead. Only you know which one is worth the drive.</p>
          <p>Choose a job to see how we’d help you book it.</p>
        </div>
        <div className="jobList">
          {jobs.map(({ label, key, plan }) => (
            <details key={key}>
              <summary>{label}</summary>
              <p>{plan}</p>
              {key === "windshield-adas" && <Link href="/blog/windshield-replacement-leads">How to handle calibration inquiries →</Link>}
              {key === "mobile-repair" && <Link href="/blog/mobile-auto-glass-marketing">Plan a tighter route →</Link>}
              {key === "insurance-replacement" && <Link href="/framework#insurance-answer">Explain your insurance process →</Link>}
              {key === "door-back-glass" && <Link href="/blog/auto-glass-website-that-books-jobs#quote-test">Try a passenger window quote →</Link>}
              {key === "job-mix" && <Link href="/tools/auto-glass-lead-calculator#job-mix">Compare repair and replacement costs →</Link>}
              <Link href={"/audit?job=" + key} aria-label={"Get my free Maps audit for " + label}>
                Get my free Maps audit →
              </Link>
            </details>
          ))}
        </div>
      </section>

      <section className="pale">
        <div className="wrap">
          <small>Our services</small>
          <h2>How drivers find your shop</h2>
          <p>Our auto glass SEO work covers Google Maps, organic search and AI answers. Paid ads can reach drivers while you build local visibility.</p>
          <div className="shopChannels">
            {channels.map(([name, slug, Icon, copy]) => (
              <Link key={slug} href={"/services/" + slug} aria-label={name}>
                <Icon width={32} height={32} aria-hidden="true" />
                <h3>{name} <span aria-hidden="true">→</span></h3>
                <p>{copy}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="deep trackingStory">
        <Image src="/service-mobile.webp" alt="A mobile installer working from a van on a residential driveway" width={1200} height={900} unoptimized />
        <div className="wrap split">
          <div>
            <small>Lead tracking</small>
            <h2>What happened after the phone rang?</h2>
            <Link href="/platform">See the shop portal →</Link>
          </div>
          <div>
            <p>Your portal puts calls and quote requests in one place. Mark the jobs you book and enter their value to see monthly totals for bookings and revenue.</p>
            <div className="actions">
              <Link href="/reviews">See a sample audit</Link>
              <Link href="/framework">Our Auto Glass Marketing Framework</Link>
            </div>
          </div>
        </div>
      </section>

      <AgencyProofStats />

      <section className="wrap split">
        <div>
          <small>Windshield Repair HQ</small>
          <h2>Look up your shop like a driver would.</h2>
          <p>We run Windshield Repair HQ. Search your city. Can a driver tell if you come to them, see which services you offer and request a quote?</p>
          <a href={homeDirectoryLink("/directory", site.directory.url)} target="_blank" rel="noopener">Search your city ↗</a>
        </div>
        <div className="paper">
          <small>Check your listing</small>
          <h3>Is your service area right?</h3>
          <p>Check the towns, hours and contact details on your profile. Directory placement and Google Maps rankings are separate.</p>
          <a href={homeDirectoryLink("/directory/search", site.directory.url)} target="_blank" rel="noopener">Find your shop</a>
          <a href={homeDirectoryLink("/directory/claim", site.directory.url)} target="_blank" rel="noopener">Claim your free listing</a>
        </div>
      </section>

      <section className="guides">
        <div className="wrap split">
          <div>
            <small>Shop owner guides</small>
            <h2>Check your marketing yourself.</h2>
          </div>
          <div>
            <Link href="/blog/google-ads-mistakes-auto-glass-shops">Spot wasted Google Ads spend</Link>
            <Link href="/blog/rank-in-google-map-pack-auto-glass">Improve your Google Maps visibility</Link>
            <Link href="/blog/auto-glass-website-that-books-jobs">Turn website visits into quotes</Link>
          </div>
        </div>
      </section>

      <section className="wrap faqs">
        <small>Before we talk</small>
        <h2>Questions shop owners ask</h2>
        <p><Link href="/terms" className="text-rust">Read the website terms</Link></p>
        {faqs.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
        <p><Link className="text-rust underline" href="/tools/auto-glass-lead-calculator#budget">Plan a budget for the jobs you want →</Link></p>
      </section>

      <section className="pale">
        <div className="wrap split founder">
          <div>
            <small>Free marketing audit</small>
            <h2>Where are you losing calls?</h2>
            <p>See where your shop appears on Google Maps with a free Google Business Profile audit. If you’d like, we can talk through the findings and decide what to fix first.</p>
            <Link className="primary" href="/audit">Get my free shop audit →</Link>
          </div>
          <div className="contact">
            <Image src="/founder.webp" alt="Matt Lubbes" width={860} height={860} sizes="(max-width:620px) 100px, 150px" />
            <div>
              <h3>Matt Lubbes</h3>
              <Link href="/about">Meet the founder</Link>
            </div>
            <div className="actions">
              <a href={site.smsHref}>Text Matt</a>
              <a href={"mailto:" + site.email}>Email Matt</a>
            </div>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </div>
  );
}
