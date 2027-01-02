import { brandImage } from "@/lib/brand";
import { ChannelIntro, RelatedServices } from "./ShopGuide";
import { CtaBand } from "./CtaBand";
import { breadcrumbs, jsonLdScript, orgRef } from "@/lib/schema";
import { site } from "@/lib/site";
import { paths } from "@/lib/shop-paths";
import { TopFeatures, StepsSection, FaqSection, PlatformBand } from "./ServiceSections";
import { AiVisibility } from "./AiVisibility";
import { servicesContent } from "@/lib/services-content";
import { platformTeaser } from "@/lib/platform-content";

const guides = {
  "google-maps": {
    heading: "Read the map like a route sheet",
    outcomes: ["Four searches checked each week", "100 map points around your shop", "Compare results by neighborhood", "Fresh rank maps in your shop portal"],
    features: [
      { title: "See where drivers find you", what: "Weekly grid checks show your shop’s Google Maps position for four searches across 100 locations.", why: "A search near your front counter can hide gaps across your service area." },
      { title: "Focus on jobs you want", what: "Compare searches for services you actually offer, from chip repair to windshield replacement.", why: "Being visible for the wrong work does not fill your schedule." },
      { title: "Keep your profile and site aligned", what: "We keep service information, areas served and business details consistent across the sources we manage.", why: "Drivers can tell what you do and where you do it before they call." },
      { title: "Review progress each week", what: "Your rank maps appear in your shop portal and work is logged in the feed.", why: "You can follow changes over time and compare them with the jobs you book." },
    ],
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
    heading: "How we improve AI visibility",
    outcomes: ["ChatGPT and Google AI Overviews", "Shop details checked for accuracy", "Mentions compared with competitors", "Monthly reporting with Local SEO"],
    features: [
      { title: "See if AI mentions your shop", what: "Check what AI search says about your business and whether your shop is mentioned.", why: "Understand how your shop appears when a driver asks which glass company to call." },
      { title: "Make your business easier to understand", what: "We align the services, hours, locations and business details across the sources we manage.", why: "Conflicting information can make recommendations less useful to drivers." },
      { title: "Compare with other shops", what: "Each month we track mentions in ChatGPT and Google AI Overviews alongside competitor shops.", why: "You can see whether your name is appearing, rather than relying on guesses." },
      { title: "See results in your monthly report", what: "Local SEO reports include AI mentions and traffic from AI assistants when analytics is linked.", why: "A mention and an actual website visit are different things. We keep them separate." },
    ],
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
  const ai = slug === "ai-search";
  const aiCopy = servicesContent["local-seo"].aiVisibility;
  const faqs = [
    { q: guide.question, a: guide.answer },
    { q: ai ? "Is AI visibility a separate service?" : "Is Google Maps marketing included in Local SEO?", a: "This work is part of our Local SEO service. Start with a free audit to understand where your shop stands." },
    { q: "What can I check myself?", a: guide.task },
  ];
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
            { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
          ],
        })}
      />
      <ChannelIntro item={item} outcomes={guide.outcomes} />
      <TopFeatures eyebrow="Included with Local SEO" title={ai ? "What we do to improve AI visibility" : "What’s included in Google Maps marketing"} features={guide.features} />
      {ai && aiCopy && <AiVisibility copy={aiCopy} showAudit={false} />}
      <StepsSection title={guide.heading} steps={guide.steps.map(([title, body]) => ({ title, body }))} />
      <FaqSection title={ai ? "AI visibility FAQ" : "Google Maps FAQ"} faqs={faqs} />
      <PlatformBand title={platformTeaser.title} body={platformTeaser.body} cta={platformTeaser.cta} />
      <RelatedServices current={slug} />
      {ai ? <CtaBand servicePath={path} title="Does AI recommend your shop?" subtitle="Start with the free AI visibility check and see what AI says about your business today." href="#ai-audit" cta="Check My AI Visibility" /> : <CtaBand servicePath={path} />}
    </>
  );
}
