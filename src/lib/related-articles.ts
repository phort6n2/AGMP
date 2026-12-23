export type RelatedArticle = {
  slug: string;
  title: string;
  category: string;
  date: string;
  relatedService?: { slug: string };
  relatedGuide?: { href: string };
};

function relevance(current: RelatedArticle, candidate: RelatedArticle) {
  let score = 0;

  if (candidate.category === current.category) score += 4;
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

/** Prefer articles that share a topic, service, or guide, then newer articles. */
export function getRelatedArticles<T extends RelatedArticle>(
  current: T,
  candidates: T[],
  limit = 3
) {
  return candidates
    .filter((candidate) => candidate.slug !== current.slug)
    .sort((a, b) => {
      const relevanceDifference = relevance(current, b) - relevance(current, a);
      if (relevanceDifference !== 0) return relevanceDifference;

      const dateDifference = +new Date(b.date) - +new Date(a.date);
      if (dateDifference !== 0) return dateDifference;

      return a.title.localeCompare(b.title);
    })
    .slice(0, Math.max(0, limit));
}
