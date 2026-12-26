export type BlgSummary = {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  meta_description?: string;
  hero_image_url?: string;
  created_at?: string;
  seedKeyword?: string;
  keywords?: string[];
};

// Feed dates are YYYY-MM-DD or ISO timestamps with an explicit time zone.
const feedDate = /^(\d{4}-\d{2}-\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2}))?$/;

function isValidFeedDate(date: string) {
  const calendarDate = feedDate.exec(date)?.[1];
  if (!calendarDate || !Number.isFinite(Date.parse(date))) return false;

  // Check the source calendar day independently of the timestamp's offset.
  const day = new Date(calendarDate);
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === calendarDate;
}

/** Pure mapping shared by the index, article and related cards. */
export function summaryToArticle(a: BlgSummary) {
  const keywords = [
    ...(Array.isArray(a.keywords) ? a.keywords : []),
    a.seedKeyword,
  ].flatMap((word) => typeof word === "string" && word.trim() ? [word.trim()] : []);
  const date = typeof a.created_at === "string" ? a.created_at.trim() : "";

  return {
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt || a.meta_description || "",
    category: keywords[0] ?? "Auto Glass Marketing",
    keywords,
    date: isValidFeedDate(date) ? date : "",
    readingTime: "",
    image: a.hero_image_url || undefined,
    external: true,
  };
}
