import { brandImage } from "@/lib/brand";
import { ChannelIntro } from "./ShopGuide";
import { CtaBand } from "./CtaBand";
import { breadcrumbs, jsonLdScript, orgRef } from "@/lib/schema";
import { site } from "@/lib/site";
import { paths } from "@/lib/shop-paths";
import Link from "next/link";

const guides = {
  "google-maps": {
    heading: "Read the map like a route sheet",
    steps: [
      [
        "Set the service area",
        "List the jobs you will travel for and the ones that need a bay. A chip repair ten miles away and a full replacement thirty miles away may both fit the same schedule.",
      ],
      [
        "Compare four searches",
        "We run four searches on a grid each week. Compare one service at a time. If you show up for chip repair but disappear for replacement, start with the replacement details on your profile and site.",
      ],
      [
        "Check the calls",
        "Pick a neighborhood where you want more work. Compare the map with inquiries from that area and ask which jobs you booked. A better position alone doesn’t fill a route.",
      ],
    ],
    question: "Does a grid tell me exactly what every driver sees?",
    answer:
      "No. Each point is a snapshot for one query at one place and time. Use the same search and area over several weeks to see a pattern. Your own calls and quote requests tell you whether it matters.",
    task: "Open your Business Profile from a phone. Check the hours and call button, then follow the website link. Can a customer tell whether you’ll come to their driveway and which towns you cover?",
    related: "ai-search",
    link: "See how we check AI answers",
  },
  "ai-search": {
    heading: "Would you give the same answer?",
    steps: [
      [
        "Write down the real answer",
        "Pick a question the front desk heard this week. For a camera-equipped windshield, write down where you replace the glass, who handles calibration and what the driver needs to bring.",
      ],
      [
        "Fix conflicting details",
        "Compare your service page, Google Business Profile and directory listings. If one still promises mobile calibration after you moved the work indoors, update the source of that claim.",
      ],
      [
        "Check again each month",
        "We track mentions of your shop alongside competitors. When an answer names you, check whether it also describes your services accurately. Keep the original question so you can repeat the comparison.",
      ],
    ],
    question: "Can you guarantee my shop will appear in an AI answer?",
    answer:
      "No. Answers change with the question and the context. A mention shows what came back for that check. It doesn’t establish that a driver visited your site or scheduled work.",
    task: "Ask how a driver in your town can get a replacement with calibration. Compare the response with the service page it cites. Start with the first detail that would send a customer to the wrong place.",
    related: "google-maps",
    link: "See how we measure Google Maps visibility",
  },
};

type Topic = keyof typeof guides;
function channel(slug: Topic) {
  const item = paths.find((p) => p.slug === slug);
  if (!item) throw new Error("Missing service " + slug);
  return item;
}

export function visibilityMetadata(slug: Topic) {
  const { title, intro: description } = channel(slug);
  const canonical = "/services/" + slug;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { images: [brandImage], title, description, url: site.url + canonical },
    twitter: { images: [brandImage], title, description, card: "summary_large_image" as const },
  };
}

export function VisibilityGuide({ slug }: { slug: Topic }) {
  const item = channel(slug);
  const guide = guides[slug];
  const path = "/services/" + slug;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript({
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbs([
              { name: "Services", path: "/services" },
              { name: item.name, path },
            ]),
            {
              "@type": "Service",
              name: item.title,
              description: item.intro,
              provider: orgRef,
              url: site.url + path,
            },
          ],
        })}
      />
      <ChannelIntro item={item} />
      <section className="shop-guide">
        <div className="sg-wrap">
          <div className="sg-label">Included with local SEO</div>
          <h2>{guide.heading}</h2>
          <div className="sg-steps">
            {guide.steps.map(([title, body], i) => (
              <article key={title}>
                <div className="sg-label">0{i + 1}</div>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="shop-guide sg-strip">
        <div className="sg-wrap sg-split">
          <div className="sg-note">
            <h3>One check you can do today</h3>
            <p>{guide.task}</p>
          </div>
          <div>
            <details open>
              <summary>{guide.question}</summary>
              <p>{guide.answer}</p>
            </details>
            <div className="sg-links">
              <Link href={"/services/" + guide.related}>{guide.link}</Link>
              <Link href="/services">Compare all services</Link>
            </div>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
