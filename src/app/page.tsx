import { IconTarget, IconMap, IconSearch, IconSparkle, IconLayout, IconList } from "@/components/Icons";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { site } from "@/lib/site";
import "./shop-home.css";

export const metadata: Metadata = {
  title: { absolute: "Auto Glass Marketing Agency | More Booked Jobs | AGMP" },
  description:
    "Auto glass marketing for independent shops: local SEO, Google Ads, websites, and AI visibility measured in qualified calls and booked glass jobs.",
  alternates: { canonical: "/" },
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
      "A specialist already understands mobile service areas, cash versus insurance intent, calibration attachment, insurer steering, urgent search behavior, and the difference between a cheap lead and a profitable glass job. That context changes the keywords, landing pages, tracking, and reporting.",
  },
  {
    question: "How much does auto glass marketing cost?",
    answer:
      "Cost depends on your market, service radius, competition, capacity, and whether you need SEO, ads, a website, or the full system. Your ad spend stays in your own account. We start with a free audit and scope a month-to-month plan around the jobs and territory you want.",
  },
  {
    question: "How quickly should an auto glass shop expect results?",
    answer:
      "Google Ads can create qualified opportunities soon after a well-tracked campaign launches. Local SEO, reviews, and organic visibility compound over months. Timing varies by market and starting point, so we establish a baseline first and do not promise a specific ranking or job count.",
  },
  {
    question: "Do you work with mobile-only auto glass businesses?",
    answer:
      "Yes. Mobile shops need especially careful service-area targeting so ad spend and Maps visibility line up with profitable drive times, technician capacity, and the job types each route can handle.",
  },
  {
    question: "How do you track whether marketing creates real jobs?",
    answer:
      "We track qualified calls and forms back to the campaign or search channel that created them. When your booking process or CRM supports it, those opportunities can be reconciled with booked jobs so reporting moves beyond clicks and rankings.",
  },
  {
    question: "What stays with me if I leave?",
    answer:
      "Your Google Ads campaigns are built in your own Google Ads account, and that data stays there. SEO work stays with you: articles on your site, listings, profiles and links. Ads landing pages stay on our platform and don't transfer, though they can stay hosted for a small monthly fee. A website we host can stay hosted for a small monthly fee or be transferred to you, your choice. It's month-to-month with no long-term contract, so our work has to earn the next month.",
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
  ["Google Maps", "local-seo#google-maps", IconMap, "Help nearby drivers find your shop when they search for “auto glass near me.” We keep your Google Business Profile up to date with your hours, services and service area."],
  ["Google Search", "local-seo#google-search", IconSearch, "We build pages for the jobs you do and the towns you serve so drivers can find you in Google’s unpaid search results."],
  ["AI Search", "local-seo#ai-search", IconSparkle, "We make your shop’s services and coverage clear across the web so tools like ChatGPT and Google’s AI answers can find accurate information about your business."],
  ["Websites", "web-design", IconLayout, "Make it easy for drivers to call or request a quote from their phone. They can send vehicle details and a photo of the damage."],
  ["Online Directories", "directory", IconList, "Show up where drivers compare local shops, including Windshield Repair HQ. Give them your services, reviews and a way to request a quote."],
] as const;

const jobs = [
  ["Windshield replacements with ADAS", "windshield-adas"],
  ["Insurance replacements", "insurance-replacement"],
  ["Mobile repairs closer to home", "mobile-repair"],
  ["Door and back glass", "door-back-glass"],
  ["A better mix of jobs", "job-mix"],
] as const;

function directoryLink(path: string) {
  const url = new URL(path, site.directory.url);
  url.searchParams.set("utm_source", "agmp");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", "shop-home");
  return url.toString();
}

export default function Home() {
 return <div className="shopHome">
 <section className="wrap split">
  <div><small>For independent shops</small>
  <h1>Auto glass marketing built around the jobs you want.</h1>
  <p>Want more windshield replacements with calibration? More mobile jobs close to home? We manage Google Ads, local SEO and websites for auto glass shops, and track which calls turn into work.</p>
  <div className="actions"><Link className="primary" href="/audit">Get my free shop audit →</Link><Link href="/about">Meet Matt</Link></div>
  </div>
  <figure><Image priority src="/founder.webp" alt="Matt Lubbes, founder of Auto Glass Marketing Pros" width={860} height={860} sizes="(max-width:900px) 90vw, 490px"/><figcaption><strong>Matt Lubbes</strong> &nbsp; / &nbsp; Founder</figcaption></figure>
 </section>
 <div className="strip"><div className="wrap"><span>Exclusively auto glass</span><span>Month-to-month service</span><span>You own your Google Ads account</span></div></div>
 <section className="wrap split">
 <div><small>Start with your schedule</small><h2>Which jobs would you take more of?</h2>
 <p>A call for a chip repair 45 miles away and a windshield replacement down the street can look identical in an ad report. They mean very different things to your shop.</p>
 <p>Choose the kind of work you want to grow. Open a free audit on any device, or tell me which jobs you want when we talk through your results.</p>
 <div className="actions"><a href={site.smsHref}>Text Matt</a><a href={"mailto:"+site.email}>Email Matt</a></div></div>
 <div className="paper"><small>Start your free audit</small>
 {jobs.map(([label,key])=><Link key={key} href={"/audit?job="+key}>{label}</Link>)}</div>
 </section>
 <section className="pale"><div className="wrap"><small>Our services</small><h2>Be everywhere drivers look for auto glass.</h2>
 <p>Google Maps, Google Search and AI Search are all part of our local SEO service.</p>
 <div className="shopChannels">
   {channels.map(([name, slug, Icon, copy]) => (
     <div key={name}>
       <Icon width={32} height={32} aria-hidden="true" />
       <h3><Link href={"/services/" + slug}>{name}</Link></h3>
       <p>{copy}</p>
     </div>
   ))}
 </div>
 </div></section>
 <section className="wrap split">
 <div><small>Windshield Repair HQ</small><h2>Look up your shop like a driver would.</h2>
 <p>We run Windshield Repair HQ. Search your city and check three things. Can a driver tell if you come to them, see the services you offer and request a quote?</p>
 <a href={directoryLink("/directory")} target="_blank" rel="noopener">Search your city ↗</a></div>
 <div className="paper"><small>Check your listing</small><h3 className="listingHeading">Give your shop an accurate profile.</h3><p>Find your shop or browse the directory by location. Check the services, contact details and coverage shown to drivers. Directory placement and Google Maps rankings are separate.</p>
 <a href={directoryLink("/directory/search")} target="_blank" rel="noopener">Find your shop</a><a href={directoryLink("/directory/claim")} target="_blank" rel="noopener">Claim your free listing</a></div>
 </section>
 <section className="deep"><div className="wrap split"><div><small>Track what matters</small><h2>What happened after the phone rang?</h2></div><div><p>See how our marketing clients track calls and quote requests together. When a job is booked, the portal helps connect the outcome back to the marketing that produced the inquiry.</p><Link href="/platform">See how lead tracking works →</Link></div></div></section>
 <section className="proof"><div className="wrap"><h2>Learn how we work with glass shops.</h2><p>See what shop owners have shared and how we approach your marketing. We start with your own baseline and measure the work against your goals.</p><div className="actions"><Link href="/reviews">Read client reviews</Link><Link href="/framework">Explore the ClearPath Framework</Link><Link href="/about">About the founder</Link></div></div></section>
 <section className="wrap faqs"><small>Before we talk</small><h2>Questions shop owners ask</h2>
 {faqs.map(f=><details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}
 </section>
 <section className="pale"><div className="wrap split"><div><small>Free marketing audit</small><h2>Where are you missing calls?</h2><p>Start with your Google presence, reviews and website. We can walk through the findings together and decide what’s worth fixing first.</p></div>
 <div className="actions"><Link className="primary" href="/audit">Get my free shop audit →</Link><a href={"mailto:"+site.email}>Email Matt</a></div></div></section>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema)}}/>
 </div>;
}
