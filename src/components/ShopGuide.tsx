import { callHref } from "@/lib/call-topics";
import { DriverExample } from "./DriverExample";
import { ServiceScene, stories } from "./ServiceScene";
import { ShopExample } from "@/components/ShopScenes";
import Image from "next/image";
import { MapExample } from "./MapExample";
import { MyWebAuditWidget } from "./MyWebAuditWidget";
import { IconCheck } from "./Icons";
import type { ReactNode } from "react";
import Link from "next/link";
import { site, topicSms } from "@/lib/site";
import { directoryLink, engine, paths, serviceTopic } from "@/lib/shop-paths";
import "./shop-guide.css";

type Path = (typeof paths)[number];

export function GuideHero({
  label,
  title,
  copy,
  query,
  secondary,
  href,
  scene = "shop",
  primary = "/audit",
  cta = "Get my free audit",
  example,
}: {
  scene?: "shop" | "map" | "job" | "rankings" | "repair" | "mobile";
  label: string;
  title: string;
  copy: string;
  query: string;
  secondary: string;
  href: string;
  primary?: string;
  cta?: string;
  example?: ReactNode;
}) {
  return (
    <section className={scene === "rankings" ? "shop-guide sg-hero sg-rankings" : "shop-guide sg-hero sg-photo"}>
      <div className="sg-wrap">
      <div className="sg-split">
        <div>
          <div className="sg-label">{label}</div>
          <h1>{title}</h1>
          <p>{copy}</p>
          <div className="sg-actions">
            <Link className="sg-button" href={primary}>
              {cta} →
            </Link>
            <Link href={href}>{secondary}</Link>
          </div>
        </div>
        {example ?? (scene === "rankings" ? (
          <MapExample />
        ) : (
          <figure className="workPhoto">
            <Image priority unoptimized width={1200} height={900} alt=""
              src={{
                shop: "/service-replacement.webp",
                job: "/service-adas.webp",
                map: "/wrhq-hero.webp",
                repair: "/service-repair.webp",
                mobile: "/service-mobile.webp",
              }[scene]} />
            <figcaption>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="10" cy="10" r="7" /><path d="m15 15 7 7" />
              </svg>
              {query}
            </figcaption>
          </figure>
        ))}
      </div>
      </div>
    </section>
  );
}

export function ChannelIntro({ item, outcomes }: { item: Path; outcomes?: readonly string[] }) {
  const ai = item.slug === "ai-search";
  const story = stories[item.slug];
  const audit = item.slug === "google-maps" || item.slug === "local-seo";
  return (
    <section className={`shop-guide sg-hero sg-service-hero${ai ? " sg-form-hero" : ""}`}>
      <div className="service-cover">
        <div className="cover-copy">
          <div className="sg-label">{item.title}</div>
          <h1>{story.hook} <span>{story.accent}</span></h1>
          <p>{item.intro}</p>
          <div className="sg-actions">
            <Link className="sg-button" href={ai ? "#ai-audit" : audit ? "/audit" : callHref(item.slug)}>
              {audit ? "Get my free Maps audit" : story.action} →
            </Link>
            <Link href={item.tool}>{item.action}</Link>
          </div>
        </div>
        <ServiceScene kind={item.slug} />
      </div>
      {ai && (
        <div id="ai-audit" className="sg-audit-panel sg-wrap sg-split" data-clarity-mask="true">
          <div>
            <div className="sg-label">Included with Local SEO</div>
            <h2>Check your shop for free</h2>
            <p>Use the name and website your customers see. Compare the results with the services your team offers on the road and in the bay.</p>
          </div>
          <MyWebAuditWidget widgetKey="9ac9e4" badge="Free check" loadingLabel="Loading your AI visibility check…" minHeight={300} compact />
        </div>
      )}
      <div className="sg-wrap cover-index">
        {outcomes && <ul className="sg-outcomes" aria-label="Service highlights">
          {outcomes.map((outcome) => (
            <li key={outcome}><IconCheck className="h-4 w-4 shrink-0" />{outcome}</li>
          ))}
        </ul>}
        <nav aria-label="On this service page">
          <a href="#example">{item.slug === "google-maps" ? "Try the map" : "See an example"} ↓</a>
          <a href="#scope">Overview</a>
          {item.slug !== "google-maps" && !ai && <a href="#details">What you get</a>}
          <a href="#service-faq">Questions</a>
        </nav>
      </div>
    </section>
  );
}

export function ServiceProblem({ item, problem }: { item: Path; problem: { title: string; body: string } }) {
  return (
    <section id="example" className="shop-guide service-problem scroll-mt-20">
      <div className="sg-wrap sg-split">
        <div>
          <div className="sg-label">From the driver’s seat</div>
          <h2>{problem.title}</h2>
          <p>{problem.body}</p>
          <a href="#scope">See what we change →</a>
        </div>
        {item.slug === "google-maps" ? <MapExample /> : <DriverExample kind={item.slug} />}
      </div>
    </section>
  );
}

export function ServiceOffer({ item }: { item: Path }) {
  const topic = serviceTopic(item);
  const story = stories[item.slug];
  return (
    <section className="shop-guide service-offer">
      <div className="sg-wrap sg-split">
        <div>
          <div className="sg-label">Talk with Matt</div>
          <h2>{story.ask}</h2>
          <p>{story.next}</p>
        </div>
        <div className="sg-actions">
          <Link className="sg-button" href={item.slug === "ai-search" ? "#ai-audit" : item.slug === "google-maps" ? "/audit" : callHref(item.slug)}>
            {story.action} →
          </Link>
            {topic && (
              <div className="flex w-full flex-wrap items-center gap-x-5 text-sm">
                <a href={topicSms(topic)}>Text Matt about {topic}</a>
                <a href={"mailto:" + site.email + "?subject=" + encodeURIComponent("Shop question about " + topic)}>
                  Email Matt<span className="sr-only"> about {topic}</span>
                </a>
              </div>
            )}
        </div>
      </div>
    </section>
  );
}

export function ServiceResources({ item }: { item: Path }) {
  const ai = item.slug === "ai-search";
  return (
      <section className="shop-guide sg-strip sg-service-strip">
        <div className="sg-wrap sg-split">
          {ai ? <ShopExample kind="ai" /> : <div>
            <div className="sg-label">Try this at your shop</div>
            <p>{item.example}</p>
          </div>}
          {item.slug === "directory" ? (
            <DirectoryLinks placement="directory-body" />
          ) : (
            <div className="sg-links">
              {item.slug === "local-seo" && (
                <>
                  <Link href="/services/google-maps">Google Maps visibility</Link>
                  <Link href="/services/ai-search">AI search visibility</Link>
                </>
              )}
              {item.slug === "google-ads" && <Link href="/tools/auto-glass-lead-calculator#budget">Plan a budget by job type</Link>}
              {(item.slug === "google-ads" || item.slug === "web-design") && <Link href="/blog/windshield-replacement-leads">Turn replacement searches into quotes</Link>}
              {item.slug === "local-seo" && <Link href="/blog/mobile-auto-glass-marketing">Market your mobile route</Link>}
              <Link href={engine}>See the Auto Glass Leads Engine</Link>
            </div>
          )}
        </div>
      </section>
  );
}

export function DirectoryLinks({ placement }: { placement: "directory-body" | "case-study-body" }) {
  return (
    <div className="sg-links">
      <a href={directoryLink("/directory", placement)}>Browse cities on Windshield Repair HQ</a>
      <a href={directoryLink("/directory/search", placement)}>Find your listing</a>
      <a href={directoryLink("/directory/claim", placement)}>Claim your shop</a>
    </div>
  );
}

export function ServiceMenu() {
  return (
    <section className="shop-guide">
      <div className="sg-wrap">
        <div className="sg-label">Choose your starting point</div>
        <h2>What’s happening at your shop?</h2>
        <div className="sg-list">
          {paths.map((item, i) => (
            <Link key={item.slug} href={"/services/" + item.slug}>
              <span>0{i + 1}</span>
              <strong>{item.name}</strong>
              <span>{item.need}<small className="mt-1 block text-sm text-rust">{({ "google-ads": "Search terms and landing pages", "local-seo": "Pages for your service area", "google-maps": "Weekly grid · Included with Local SEO", "web-design": "Mobile quote form", "ai-search": "Monthly tracking · Included with Local SEO", directory: "Free claim · Partner listing with Local SEO" })[item.slug]}</small></span>
              <b aria-hidden="true">↗</b>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** All six detail pages use the same cross-navigation, with the current service omitted. */
export function RelatedServices({ current }: { current: Path["slug"] }) {
  return (
    <section className="shop-guide sg-related">
      <div className="sg-wrap">
        <h2>Explore other services</h2>
        <div className="sg-related-grid">
          {paths.filter((item) => item.slug !== current).map((item) => (
            <Link key={item.slug} href={"/services/" + item.slug}>
              <strong>{item.name}</strong>
              <span>{item.need}</span>
              <b aria-hidden="true">→</b>
            </Link>
          ))}
        </div>
        <Link className="sg-all-services" href="/services">Compare all marketing services →</Link>
      </div>
    </section>
  );
}
