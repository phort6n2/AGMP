export type RelatedArticle = {
  slug: string;
  title: string;
  category: string;
  keywords?: string[];
  date: string;
  relatedService?: { slug: string };
  relatedGuide?: { href: string };
};

export function newestFirst(a: { date: string }, b: { date: string }) {
  if (!a.date || !b.date) return Number(!!b.date) - Number(!!a.date);
  return Date.parse(b.date) - Date.parse(a.date);
}

// These words describe the whole site and don't distinguish one topic.
const common = new Set([
  "auto", "glass", "shop", "shops", "marketing", "the", "for", "and",
  "to", "a", "of", "in", "your", "how", "tips",
]);

function topics(article: RelatedArticle) {
  const text = [article.category, ...(article.keywords ?? [])].join(" ");
  return new Set(text.toLowerCase().split(/[^a-z0-9]+/).filter(
    (term) => term.length > 1 && !common.has(term)
  ));
}

function relevance(current: RelatedArticle, candidate: RelatedArticle, terms: Set<string>) {
  let score = 0;

  if (terms.size && candidate.category.toLowerCase() === current.category.toLowerCase()) {
    score += 4;
  } else if (terms.size) {
    for (const term of topics(candidate)) {
      if (terms.has(term)) score++;
    }
    score = Math.min(score, 3);
  }
  if (
    current.relatedService &&
    candidate.relatedService?.slug === current.relatedService.slug
  ) {
    score += 3;
  }
  if (
    current.relatedGuide &&
    candidate.relatedGuide?.href === current.relatedGuide.href
  ) {
    score += 2;
  }

  return score;
}

/** Rank dated articles first, then by topic, service, guide and recency. */
export function getRelatedArticles<T extends RelatedArticle>(
  current: T,
  candidates: T[],
  limit = 3
) {
  const terms = topics(current);
  return candidates
    .filter((candidate) => candidate.slug !== current.slug)
    .map((article) => ({ article, score: relevance(current, article, terms) }))
    .sort((a, b) => {
      return Number(!!b.article.date) - Number(!!a.article.date)
        || b.score - a.score
        || newestFirst(a.article, b.article)
        || a.article.title.localeCompare(b.article.title);
    })
    .slice(0, Math.max(0, limit))
    .map(({ article }) => article);
}
