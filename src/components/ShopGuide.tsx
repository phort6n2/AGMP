import Link from "next/link";
import { site } from "@/lib/site";
import { directoryLink, engine, paths } from "@/lib/shop-paths";
import "./shop-guide.css";

type Path = (typeof paths)[number];

export function ShopScene({ query }: { query: string }) {
  return (
    <figure className="shop-scene">
      <figcaption>
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 7 7" />
        </svg>
        {query}
      </figcaption>
      <svg viewBox="0 0 500 312" fill="none" strokeLinejoin="round" aria-hidden="true">
        <circle cx="364" cy="106" r="87" fill="#ff834a" />
        <path fill="#b2d7df" d="M0 157 94 71l48 38L244 23l117 110 70-58 69 65v110H0Z" />
        <path fill="#fffdf8" d="m175 81 69-58 61 57-44-22-17 12-14-20Z" />
        <path fill="#5799ae" d="m0 163 72-50 66 32 69-42 107 45 43-23 72 19 71-34v140H0Z" />
        <g fill="#18445b">
          {[12, 46, 414, 454, 486].map((x, i) => (
            <path
              key={x}
              transform={`translate(${x} ${90 + (i % 2) * 28})`}
              d="M0 0-17 44h7l-15 35h11l-18 33h64L14 79h11L10 44h7Z"
            />
          ))}
        </g>
        <path fill="#0b1e34" d="M0 194h500v118H0z" />
        <path fill="#8bbaca" d="M54 188h356l90 67H0Z" />
        <g stroke="#10243b" strokeWidth="3">
          <path fill="#fff9eb" d="M70 206V97l238-24 96 39v94Z" />
          <path fill="#35627c" d="M308 73v133h96v-94Z" />
          <path fill="#122a43" d="m61 96 250-27 100 40v10L308 85 61 111Z" />
          <path fill="#162f46" d="M89 206v-64l94-5v69Zm111 0v-70l90-5v75Z" />
          <path fill="#a6dce5" d="M327 206v-73l25 6v67Zm42-62 23 5v29l-23-4Z" />
          <path stroke="#a5c9d3" d="m93 151 86-5m-86 12 86-4m25-9 82-5m-82 12 82-4" />
          <path stroke="#ff7235" strokeWidth="7" d="M70 129 307 115" />
        </g>
        <text
          x="185"
          y="132"
          transform="rotate(-4)"
          textAnchor="middle"
          fontFamily="sans-serif"
          fontSize="18"
          fontWeight="900"
          letterSpacing="4"
          fill="#10243b"
        >
          AUTO GLASS
        </text>
        <ellipse cx="272" cy="253" rx="163" ry="10" fill="#071728" opacity=".5" />
        <g stroke="#10243b" strokeWidth="4">
          <path
            fill="#fffdf5"
            d="m140 234 5-75q1-11 14-11h151q17 0 28 14l34 40 31 7q10 2 10 15v17H140Z"
          />
          <path fill="#36778d" d="M302 159h14q7 0 15 10l25 30h-54Z" />
          <path fill="#a2deed" d="m335 169 23 28h9l-25-28Z" />
          <path strokeWidth="2" d="M291 149v86m71-34v35m-61-29h11" />
          <path stroke="#ff7332" strokeWidth="11" d="M143 222h146m5 0h69" />
          <path d="M180 202l12-34q28-5 57 0l12 34q-40 5-81 0Z" fill="#bfe9f1" />
          <path d="m211 175-12 13m29-12-18 18" stroke="white" />
          {[191, 361].map((x) => (
            <g key={x}>
              <circle cx={x} cy="240" r="22" fill="#0b192c" />
              <circle cx={x} cy="240" r="11" fill="#c3d7da" />
            </g>
          ))}
        </g>
        <path d="M0 289h500" stroke="#ffcf7c" strokeWidth="5" strokeDasharray="59 27" />
      </svg>
    </figure>
  );
}

function RouteMap({ query }: { query: string }) {
  return (
    <figure className="shop-scene">
      <figcaption>
        <span aria-hidden="true">◎</span>
        {query}
      </figcaption>
      <svg viewBox="0 0 500 312" fill="none" aria-hidden="true">
        <path fill="#b5d5bf" d="M0 94 85 73l55 75-45 74-95 9ZM326 0h174v128l-59 22-96-38Z" />
        <path
          d="M-25 32C89 1 106 71 211 63S358 154 379 224 457 243 528 253"
          stroke="#7bc0da"
          strokeWidth="29"
        />
        <g stroke="#fff" strokeWidth="9">
          {[28, 80, 132, 184, 236, 288].map((y) => (
            <path key={y} d={`M0 ${y}l260 -38 240 96`} />
          ))}
          {[50, 117, 184, 251, 318, 385, 452].map((x) => (
            <path key={x} d={`M${x} 0l-40 195 92 130`} />
          ))}
        </g>
        <path stroke="#86aaba" strokeWidth="30" d="m-20 262 196-102 127 6 220-121" />
        <path stroke="#fff" strokeWidth="24" d="m-20 262 196-102 127 6 220-121" />
        <path
          stroke="#173854"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="6 12"
          d="m84 208 92-48 127 6 89-49"
        />
        <circle cx="84" cy="208" r="14" fill="#123754" stroke="white" strokeWidth="6" />
        <path
          d="M392 119c-10-15-42-42-42-67a42 42 0 1 1 84 0c0 25-32 52-42 67Z"
          fill="#ff783b"
          stroke="#112a43"
          strokeWidth="4"
        />
        <circle cx="392" cy="52" r="17" fill="#fffaf0" stroke="#112a43" strokeWidth="4" />
        <g fontFamily="sans-serif" fontWeight="700" fontSize="16" fill="#10243b">
          <rect x="18" y="235" width="128" height="38" rx="8" fill="white" />
          <text x="82" y="260" textAnchor="middle">
            Driver
          </text>
          <rect x="287" y="174" width="158" height="38" rx="8" fill="#10243b" />
          <text x="366" y="199" textAnchor="middle" fill="white">
            Your shop
          </text>
        </g>
      </svg>
    </figure>
  );
}

function JobSheet({ query }: { query: string }) {
  return (
    <figure className="sg-sheet">
      <figcaption>Example inquiry</figcaption>
      <blockquote>“{query}”</blockquote>
      <dl>
        <div>
          <dt>Vehicle</dt>
          <dd>2022 pickup</dd>
        </div>
        <div>
          <dt>Contact</dt>
          <dd>Quote form</dd>
        </div>
        <div>
          <dt>Next step</dt>
          <dd>Check glass fit</dd>
        </div>
      </dl>
      <span>Callback needed</span>
    </figure>
  );
}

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
  scene?: "shop" | "map" | "job";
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
    <section className="shop-guide sg-hero">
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
        {scene === "map" ? (
          <RouteMap query={query} />
        ) : scene === "job" ? (
          <JobSheet query={query} />
        ) : (
          <ShopScene query={query} />
        )}
      </div>
    </section>
  );
}

export function ChannelIntro({ item }: { item: Path }) {
  return (
    <>
      <GuideHero
        scene={
          item.slug === "google-maps" || item.slug === "directory"
            ? "map"
            : item.slug === "web-design" || item.slug === "ai-search"
              ? "job"
              : "shop"
        }
        label={"AGMP / " + item.name}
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
