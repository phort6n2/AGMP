import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { site } from "@/lib/site";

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
 ["Google Ads","google-ads","Reach drivers searching for the work you want. We separate chip repairs from replacements so you can see what each type of inquiry costs."],
 ["Local SEO","local-seo","See where you appear on Google Maps across your service area. We work on your Business Profile and the pages drivers find in each town."],
 ["Auto glass websites","web-design","Give drivers a short path from a broken window to a quote. They can share the vehicle, insurance details and a damage photo from their phone."],
 ["Directory placement","directory","Show drivers your services and reviews on Windshield Repair HQ. Local SEO clients also get a labeled Partner listing."],
];

export default function Home() {
 return <div className="shopHome">
 <style>{`
 body:has(.shopHome)>header{background:#0b182c}
 .shopHome{background:#fcfaf5;color:#101f36;color-scheme:light;padding-top:64px;font:17px/1.65 var(--font-inter),sans-serif}
 .shopHome .wrap{width:min(1110px,89%);margin:auto;padding:84px 0}
 .shopHome .split{display:grid;grid-template-columns:1.18fr 1fr;gap:7%;align-items:center}
 .shopHome h1,.shopHome h2,.shopHome h3{font-family:var(--font-sora),sans-serif;font-weight:700;line-height:1.08;letter-spacing:-.052em;text-wrap:balance}
 .shopHome h1{font-size:clamp(46px,5vw,70px);margin:22px 0}
 .shopHome h2{font-size:clamp(34px,3.6vw,48px);margin:16px 0 24px}
 .shopHome h3{font-size:25px}
 .shopHome p{max-width:56ch;margin:16px 0 24px;color:#415065}
 .shopHome small{display:flex;align-items:center;gap:10px;font-size:12px;font-weight:750;letter-spacing:.13em;text-transform:uppercase}
 .shopHome small:before{content:"";background:#fa6928;width:31px;height:4px;transform:skew(-25deg)}
 .shopHome a{text-decoration:underline;text-underline-offset:5px;font-weight:650}
 .shopHome a:hover{color:#a44012}
 .shopHome .actions{display:flex;gap:22px;align-items:center;flex-wrap:wrap;font-size:16px}
 .shopHome .primary{background:#ff783b;color:#0b182c;text-decoration:none;border-radius:7px;padding:16px 21px;font-weight:750;display:inline-block}
 .shopHome .primary:hover{background:#ff955d;color:#0b182c}
 .shopHome figure{position:relative}
 .shopHome figure img{width:100%;aspect-ratio:1.08;object-fit:cover;border-radius:6px 66px 6px 6px}
 .shopHome figcaption{position:absolute;bottom:20px;left:-17px;padding:11px 19px;background:white;border-left:5px solid #ff783b;font-size:14px;box-shadow:0 5px 24px #00112a18}
 .shopHome .strip{border-block:1px solid #cfd6de;background:white}
 .shopHome .strip .wrap{padding:24px 0;display:flex;justify-content:space-between;gap:15px;font-size:15px;font-weight:650}
 .shopHome .strip span:before{content:"✓";color:#14705e;margin-right:9px}
 .shopHome .paper{background:white;border:1px solid #d6d9df;box-shadow:0 12px 35px #26395409;padding:30px;border-radius:6px}
 .shopHome .paper a{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:16px;text-decoration:none;min-height:65px;border-bottom:1px solid #d6d9df}
 .shopHome .paper a:last-child{border:0}
 .shopHome .paper a:after{content:"↗";color:#b04417}
 .shopHome .pale{background:#eaf1f4}
 .shopHome .grid{display:grid;grid-template-columns:1fr 1fr;gap:42px 7%;margin-top:48px}
 .shopHome .grid div{border-top:1px solid #a3b0bf;padding-top:25px}
 .shopHome .grid h3 a{text-decoration:none}
 .shopHome .grid h3 a:after{content:" →";color:#aa410f}
 .shopHome .grid p{margin-bottom:0}
 .shopHome details{border-top:1px solid #bdc7d0;padding:19px 0}
 .shopHome summary{cursor:pointer;font-weight:700}
 .shopHome .deep{background:#122743;color:white}
 .shopHome .deep p{color:#d4dfed}
 .shopHome .deep a:not(.primary):hover{color:#ff955d}
 .shopHome .wrap.faqs{max-width:860px}
 @media(max-width:900px){
 .shopHome .wrap{padding:52px 0}
 .shopHome .split{grid-template-columns:1fr;gap:32px}
 .shopHome figure{max-width:560px}
 .shopHome figure img{aspect-ratio:1.5;object-position:50% 30%}
 .shopHome figcaption{left:0;bottom:8px}
 .shopHome .strip .wrap{flex-wrap:wrap}
 }
 @media(max-width:620px){
 .shopHome{font-size:16px}
 .shopHome .grid{grid-template-columns:1fr;gap:30px}
 .shopHome .actions{gap:16px}
 .shopHome h1{font-size:clamp(36px,10vw,48px)}
 .shopHome .paper{padding:18px}
 .shopHome .wrap{padding:40px 0}
 .shopHome .strip .wrap{display:grid;gap:8px}
 .shopHome figcaption{font-size:12px;padding:7px 12px}
 .shopHome .primary{width:100%;text-align:center}
 }
 `}</style>
 <section className="wrap split">
  <div><small>For independent shops</small>
  <h1>Auto glass marketing built around the jobs you want.</h1>
  <p>Want more windshield replacements with calibration? More mobile jobs close to home? We manage Google Ads, local SEO and websites for auto glass shops, and track which calls turn into work.</p>
  <div className="actions"><Link className="primary" href="/audit">Get my free shop audit →</Link><a href={site.smsHref}>Text Matt</a></div>
  </div>
  <figure><Image priority src="/founder.webp" alt="Matt Lubbes, founder of Auto Glass Marketing Pros" width={860} height={860} sizes="(max-width:900px) 90vw, 490px"/><figcaption><strong>Matt Lubbes</strong> &nbsp; / &nbsp; Founder</figcaption></figure>
 </section>
 <div className="strip"><div className="wrap"><span>Exclusively auto glass</span><span>Month-to-month service</span><span>You own your Google Ads account</span></div></div>
 <section className="wrap split">
 <div><small>Start with your schedule</small><h2>Which jobs would you take more of?</h2>
 <p>A call for a chip repair 45 miles away and a windshield replacement down the street can look identical in an ad report. They mean very different things to your shop.</p>
 <p>Pick the work you want. You’ll get a draft text to me that you can edit before sending.</p>
 <a href={"mailto:"+site.email}>Prefer email? Write to Matt</a></div>
 <div className="paper"><small>Text Matt · {site.phone}</small>
 {["Windshield replacements with ADAS","Insurance replacements","Mobile repairs closer to home","Door and back glass","A better mix of jobs"].map(job=><a key={job} href={"sms:+18557128500?&body="+encodeURIComponent("Hi Matt, can we talk about getting more of this work? "+job+". My shop and city are ")}>{job}</a>)}</div>
 </section>
 <section className="pale"><div className="wrap"><small>Our services</small><h2>How drivers find your shop</h2>
 <div className="grid">{channels.map(([name,slug,copy])=><div key={slug}><h3><Link href={"/services/"+slug}>{name}</Link></h3><p>{copy}</p></div>)}</div>
 </div></section>
 <section className="wrap split">
 <div><small>Windshield Repair HQ</small><h2>Look up your shop like a driver would.</h2>
 <p>We run Windshield Repair HQ. Search your city and check three things. Can a driver tell if you come to them, see the services you offer and request a quote?</p>
 <a href="https://windshieldrepairhq.com/directory" target="_blank" rel="noreferrer">Search your city ↗</a></div>
 <div className="paper"><small>Live example · Little Elm, TX</small><h3 style={{marginTop:22}}>NorthStar Auto Glass</h3><p>See how a mobile shop presents its service area and gives drivers a way to request a quote. This is a directory listing. Google Maps rankings are separate.</p>
 <a href="https://windshieldrepairhq.com/directory/tx/little-elm" target="_blank" rel="noreferrer">Open the city listing</a><a href="https://windshieldrepairhq.com/directory/claim" target="_blank" rel="noreferrer">Claim your free listing</a></div>
 </section>
 <section className="deep"><div className="wrap split"><div><small>Inside GlassLeads</small><h2>What happened after the phone rang?</h2></div><div><p>Open your shop portal to see calls and quote requests together. Mark the jobs you book so you can see which marketing brought those customers to you.</p><Link href="/platform">Explore the shop portal →</Link></div></div></section>
 <section className="wrap faqs"><small>Before we talk</small><h2>Questions shop owners ask</h2>
 {faqs.map(f=><details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}
 </section>
 <section className="pale"><div className="wrap split"><div><small>Free marketing audit</small><h2>Where are you missing calls?</h2><p>Start with your Google presence, reviews and website. We can walk through the findings together and decide what’s worth fixing first.</p></div>
 <div className="actions"><Link className="primary" href="/audit">Get my free shop audit →</Link><a href={"mailto:"+site.email}>Email Matt</a></div></div></section>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema)}}/>
 </div>;
}
