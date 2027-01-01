// Leave room for both the shared focus shadow and offsets on link outlines.
const focusClearance = 8;

function visibleBounds(element: Element | null, viewportHeight: number) {
  if (element?.getClientRects().length && getComputedStyle(element).visibility === "visible") {
    const bounds = element.getBoundingClientRect();
    if (bounds.top < viewportHeight && bounds.bottom > 0) return bounds;
  }
  return undefined;
}

export function revealContactLink(link: HTMLAnchorElement) {
  if (document.activeElement !== link || !link.matches(":focus-visible")) return;

  const viewportHeight = document.documentElement.clientHeight;
  const header = visibleBounds(document.querySelector("body > header"), viewportHeight);
  const actions = visibleBounds(document.querySelector("[data-mobile-actions]"), viewportHeight);
  const top = Math.max(0, header?.bottom ?? 0) + focusClearance;
  const bottom = Math.min(viewportHeight, actions?.top ?? viewportHeight) - focusClearance;
  if (bottom <= top) return;

  // getBoundingClientRect includes all fragments of a wrapped inline link.
  const bounds = link.getBoundingClientRect();
  const delta = bounds.top < top || bounds.height > bottom - top
    ? Math.floor(bounds.top - top)
    : Math.max(0, Math.ceil(bounds.bottom - bottom));
  if (delta) window.scrollBy({ top: delta, behavior: "instant" });
}
