import Image from "next/image";
import { MapExample } from "./MapExample";
import Link from "next/link";
import { site } from "@/lib/site";
import { directoryLink, engine, paths } from "@/lib/shop-paths";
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
}) {
  return (
    <section className={scene === "rankings" ? "shop-guide sg-hero sg-rankings" : "shop-guide sg-hero sg-photo"}>
      <div className="sg-wrap sg-split">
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
        {scene === "rankings" ? (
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
        )}
      </div>
    </section>
  );
}

export function ChannelIntro({ item }: { item: Path }) {
  return (
    <>
      <GuideHero
        scene={({
          "google-maps": "rankings",
          "directory": "map",
          "local-seo": "mobile",
          "google-ads": "shop",
          "ai-search": "job",
          "web-design": "repair",
        } as const)[item.slug]}
        label={item.name}
        title={item.title}
        copy={item.intro}
        query={item.search}
        secondary={item.action}
        href={item.tool}
      />
      <section className="shop-guide sg-strip">
        <div className="sg-wrap sg-split">
          <div>
            <div className="sg-label">Try this at your shop</div>
            <p>{item.example}</p>
          </div>
          {item.slug === "directory" ? (
            <DirectoryLinks />
          ) : (
            <div className="sg-links">
              {item.slug === "local-seo" && (
                <>
                  <Link href="/services/google-maps">Google Maps visibility</Link>
                  <Link href="/services/ai-search">AI search visibility</Link>
                </>
              )}
              <Link href={engine}>See the Auto Glass Leads Engine</Link>
              <a href={site.smsHref}>Text Matt about {item.name}</a>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function DirectoryLinks() {
  return (
    <div className="sg-links">
      <a href={directoryLink("/directory")}>Browse cities on Windshield Repair HQ</a>
      <a href={directoryLink("/directory/search")}>Find your listing</a>
      <a href={directoryLink("/directory/claim")}>Claim your shop</a>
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
              <span>{item.need}</span>
              <b aria-hidden="true">↗</b>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
