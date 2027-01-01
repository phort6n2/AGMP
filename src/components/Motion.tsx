"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide motion, with no animation library.
 *
 * 1. Scroll reveals: section headings, cards, FAQ rows and product mockups
 *    fade up as they scroll into view, staggered across a row of siblings.
 *    Only elements BELOW the fold when the page loads are hidden first, so
 *    nothing above the fold flickers and the page is fully visible without
 *    JavaScript.
 * 2. Mockups play their entrance animation (rank grid filling outward,
 *    leads arriving one by one) when they reveal.
 *
 * Everything is skipped when the visitor asks for reduced motion.
 */

const TARGETS = [
  "[data-reveal]",
  "[data-mockup]",
  "main section h2",
  "main .glass-card",
  "main details",
].join(",");

export function Motion() {
  const pathname = usePathname();

  // Keyboard focus must clear both fixed bars, even with reduced motion.
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return;
    let frame: number | undefined;

    function onFocus(event: FocusEvent) {
      if (frame !== undefined) cancelAnimationFrame(frame);
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
      // Native sequential scrolling can run after the focus event.
      frame = requestAnimationFrame(() => {
        frame = undefined;
        if (document.activeElement !== target || !target.matches(":focus-visible")) return;
        const height = document.documentElement.clientHeight;
        function visibleBar(selector: string) {
          const bar = document.querySelector(selector);
          if (!bar?.getClientRects().length || getComputedStyle(bar).visibility === "hidden") return;
          const rect = bar.getBoundingClientRect();
          if (rect.top < height && rect.bottom > 0) return rect;
        }
        const top = (visibleBar("body > header")?.bottom ?? 0) + 8;
        const bottom = (visibleBar("[data-mobile-actions]")?.top ?? height) - 8;
        if (bottom <= top) return;
        const rect = target.getBoundingClientRect();
        const delta = rect.top < top || rect.height > bottom - top
          ? Math.floor(rect.top - top)
          : Math.max(0, Math.ceil(rect.bottom - bottom));
        if (delta) window.scrollBy({ top: delta, behavior: "instant" });
      });
    }

    main.addEventListener("focusin", onFocus);
    return () => {
      main.removeEventListener("focusin", onFocus);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const all = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter(
      (el) => !el.closest("[data-no-reveal], header, nav")
    );
    // Animate the outermost element only; nested targets ride along.
    const targets = all.filter(
      (el) => !all.some((other) => other !== el && other.contains(el))
    );

    const fold = window.innerHeight;
    const pending = targets.filter((el) => el.getBoundingClientRect().top > fold * 0.92);

    // Stagger siblings that share a parent (e.g. cards in one grid row).
    const byParent = new Map<Element | null, HTMLElement[]>();
    for (const el of pending) {
      const list = byParent.get(el.parentElement) ?? [];
      list.push(el);
      byParent.set(el.parentElement, list);
    }
    for (const list of byParent.values()) {
      list.forEach((el, i) => {
        el.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 80}ms`);
      });
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          el.classList.add("reveal-in");
          el.classList.remove("reveal-pending");
          // Hand transitions back to the element's own hover styles.
          window.setTimeout(() => el.classList.remove("reveal-in"), 1400);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    for (const el of pending) {
      el.classList.add("reveal-pending");
      io.observe(el);
    }

    return () => {
      io.disconnect();
      for (const el of pending) el.classList.remove("reveal-pending", "reveal-in");
    };
  }, [pathname]);

  return null;
}
