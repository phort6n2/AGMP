const topics = {
  "google-ads": ["Google Ads", "Open appointments next month"],
  "local-seo": ["local search", "Towns we want to reach"],
  "web-design": ["website quotes", "The step where drivers drop out"],
  directory: ["a directory listing", "City and listing details to check"],
  budget: ["an ad budget", "Open appointments next month"],
  route: ["a mobile route", "Towns and days with room for a stop"],
  maps: ["Google Maps", "Neighborhoods to check"],
  replacements: ["replacement leads", "What happens after a quote"],
  bookings: ["booking reports", "Which lead sources to compare"],
  growth: ["our next marketing step", "What is holding us back"],
  audit: ["our Maps audit", "Question about our results"],
  portal: ["the shop portal", "How we currently track callbacks"],
} as const;

const articles = new Map([
  ["auto-glass-ad-budget", "budget"],
  ["google-ads-mistakes-auto-glass-shops", "google-ads"],
  ["auto-glass-website-that-books-jobs", "web-design"],
  ["invisible-to-fully-booked-framework", "growth"],
  ["windshield-replacement-leads", "replacements"],
  ["mobile-auto-glass-marketing", "route"],
  ["measure-auto-glass-marketing", "bookings"],
  ["rank-in-google-map-pack-auto-glass", "maps"],
]);

export function callTopic(key: string | null) {
  return key && Object.hasOwn(topics, key) ? topics[key as keyof typeof topics] : undefined;
}

export function callHref(origin: string) {
  const key = articles.get(origin) ?? origin;
  return callTopic(key) ? "/contact-us?topic=" + key + "#request-call" : "/contact-us#request-call";
}
