import { site, topicSms } from "./site";

export const calculator = "/tools/auto-glass-lead-calculator";
export const checkup = "/tools/shop-checkup";
export const engine = "/auto-glass-leads-engine";
export const caseStudy = "/case-studies/windshield-repair-hq";

export const paths = [
  {
    slug: "google-ads",
    name: "Google Ads",
    need: "I have room for more replacements this week.",
    title: "Google Ads for auto glass shops",
    search: "windshield replacement near me",
    intro:
      "Tell us which jobs you want and how far your installers travel. We build campaigns in your account and follow the calls and quote requests back to the search that started them.",
    example:
      "Buying replacement clicks? Send that driver to a replacement quote page. Review the actual calls before paying for more of the same searches.",
    tool: calculator,
    action: "Calculate my cost per booking",
  },
  {
    slug: "local-seo",
    name: "Local SEO",
    need: "Drivers in nearby towns can’t find my shop.",
    title: "Local SEO for auto glass shops",
    search: "mobile glass repair in my town",
    intro:
      "We build pages around the work you do in the places you actually serve. See where your shop appears on Maps, which searches bring people in and what those drivers ask for.",
    example:
      "If you replace windshields on-site but only calibrate in the shop, your town page should tell drivers where each part of the job happens.",
    tool: "/services/google-maps",
    action: "See how we check Maps",
  },
  {
    slug: "google-maps",
    name: "Google Maps",
    need: "My shop shows up here, but not across town.",
    title: "Google Maps marketing for auto glass shops",
    search: "rock chip repair near work",
    intro:
      "One search from your front counter tells you very little about the rest of town. We check your visibility from 100 locations around your shop and show you the results each week.",
    example:
      "Try the same chip repair search near the industrial park and downtown. A mobile route may cover both neighborhoods even when only one can find you.",
    tool: "/blog/rank-in-google-map-pack-auto-glass",
    action: "Read the Maps guide",
  },
  {
    slug: "web-design",
    name: "Web design",
    need: "People visit the site and leave without calling.",
    title: "Web design for auto glass shops",
    search: "My passenger window broke. Can I send a photo?",
    intro:
      "A driver standing beside a broken window needs a phone number, a clear service area and a quick way to send a photo. We put those decisions first on every service page.",
    example:
      "A side glass page can ask which door, what vehicle and where the driver is parked. Your team can start checking the right part before calling back.",
    tool: checkup,
    action: "Check my quote process",
  },
  {
    slug: "ai-search",
    name: "AI search",
    need: "AI tools get details about my shop wrong.",
    title: "AI search visibility for auto glass shops",
    search: "Can you replace the glass and calibrate at my house?",
    intro:
      "We check how AI answers describe your shop, line up the facts across your website and listings, and track mentions in ChatGPT and Google AI Overviews each month.",
    example:
      "A driver asking for a replacement with calibration needs a precise answer. We separate what you do in the bay, on the road and through a partner.",
    tool: "/services/local-seo",
    action: "Explore the full SEO service",
  },
  {
    slug: "directory",
    name: "Shop directory",
    need: "I want another way for local drivers to find me.",
    title: "Your shop on Windshield Repair HQ",
    search: "find an auto glass shop",
    intro:
      "We run a national auto glass directory. Local SEO clients get a Partner listing on their city page with a direct route from a driver’s search to the shop.",
    example:
      "Look up your city, find your listing and check the phone, website and service details against what a driver would hear if they called today.",
    tool: caseStudy,
    action: "Explore the directory case study",
  },
] as const;

export function serviceTopic(item: (typeof paths)[number]) {
  return item.slug === "directory" ? "a directory listing" : item.name;
}

export function contactSms(pathname: string) {
  const page = pathname.replace(/\/$/, "");
  const item = paths.find(({ slug }) => page === "/services/" + slug);
  if (item) return topicSms(serviceTopic(item));
  if (page === calculator) return topicSms("my Google Ads budget");
  if (page === "/platform") return topicSms("setting up my shop portal");
  if (page === engine) return topicSms("tracking inquiries through to booked jobs");
  return site.smsHref;
}

export function directoryLink(
  path: "/" | "/directory" | "/directory/search" | "/directory/claim",
  placement: "reviews-proof" | "directory-proof" | "directory-body" | "case-study-hero" | "case-study-body",
) {
  const url = new URL(path, site.directory.url);
  url.searchParams.set("utm_source", "agmp");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", "shop-directory");
  url.searchParams.set("utm_content", placement);
  if (path === "/directory/claim") url.searchParams.set("source", "agmp-shop-directory");
  return url.href;
}
