import Image from "next/image";
import type { paths } from "@/lib/shop-paths";

type Service = (typeof paths)[number]["slug"];

export const stories = {
  "google-ads": {
    hook: "Run ads for the jobs",
    accent: "you want to book.",
    ask: "Which jobs would you buy more of?",
    next: "Bring your monthly budget and the number of open spots on your schedule. We’ll talk through what a booking can cost.",
    action: "Discuss my ad budget",
  },
  "local-seo": {
    hook: "Get found in the",
    accent: "towns you serve.",
    ask: "Where could your van take another stop?",
    next: "Tell us which towns you visit and what you can fix on site. We’ll look at how drivers find those services.",
    action: "Discuss my service area",
  },
  "google-maps": {
    hook: "Where does your shop",
    accent: "drop off the map?",
    ask: "Can drivers find you across town?",
    next: "Start with a free review of your Google Business Profile and local rankings. Tell us which neighborhoods you’d like to reach.",
    action: "Get my free Maps audit",
  },
  "web-design": {
    hook: "From cracked glass",
    accent: "to a quote.",
    ask: "How many steps does a quote take?",
    next: "Show us your current site and tell us what your team needs to price a job. We’ll walk through the request on a phone.",
    action: "Discuss my website",
  },
  "ai-search": {
    hook: "What does AI say",
    accent: "about your shop?",
    ask: "Does AI describe your shop accurately?",
    next: "Check your shop for free. Bring one question drivers ask your team so we can compare the answer with what you actually offer.",
    action: "Check my AI visibility",
  },
  directory: {
    hook: "Give local drivers",
    accent: "a direct line to you.",
    ask: "What does your city listing say?",
    next: "Check the hours, phone number and services a local driver sees. Ask us about a Partner listing if you want quote requests through your profile.",
    action: "Discuss my listing",
  },
} as const;

export function ServiceScene({ kind }: { kind: Service | "engine" | "portal" }) {
  return (
    <figure className="service-scene" data-service={kind}>
      <Image priority unoptimized width={1536} height={1024} src={"/story-" + kind + ".webp"} alt="" />
    </figure>
  );
}
