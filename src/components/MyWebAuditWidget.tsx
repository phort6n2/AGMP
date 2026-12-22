import Image from "next/image";
import { IconShield } from "./Icons";
import { site } from "@/lib/site";

type Props = {
  /** MyWebAudit widget key. Defaults to the GBP marketing audit (925479). */
  widgetKey?: string;
  /** Small pill in the header (hidden on mobile). */
  badge?: string;
  /** Loading message. */
  loadingLabel?: string;
  /** Minimum height (px) of the tool body — the frame grows past this to fit
   *  the form, so shorter forms don't leave a void. */
  minHeight?: number;
};

/**
 * MyWebAudit lead widget, wrapped in a branded frame (dark header/footer)
 * so the third-party form sits cleanly inside the dark design. The widget's
 * own styling is controlled in the MyWebAudit dashboard.
 *
 * Loads mywebaudit.com/w/js/lead-widget.js and re-injects on mount so it also
 * initializes on client-side navigation into the page. Parameterized by
 * `widgetKey` so the same frame powers both the GBP marketing audit (/audit)
 * and the AI Visibility audit (Local SEO page).
 */
export function MyWebAuditWidget({
  widgetKey = "925479",
  badge = "No cost",
  loadingLabel = "Loading your free audit tool…",
  minHeight = 520,
}: Props) {
  return (
    <div className="relative">
      {/* ambient glow so the panel lifts off the dark background */}
      <div className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-glass-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-500/15 blur-3xl" />

      <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-ink-850 shadow-card">
        {/* header — brand logo only, so the form's own heading isn't duplicated */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <Image
            src="/logo-white.png"
            alt={site.name}
            width={500}
            height={200}
            className="h-7 w-auto sm:h-8"
          />
          {badge && (
            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-ink-300 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              {badge}
            </span>
          )}
        </div>

        {/* tool body — the MyWebAudit widget brings its own card, so keep this
            surface transparent (no double-boxing) and let it sit in the panel */}
        <div
          className="audit-stage p-3 sm:p-4"
          style={{ minHeight: minHeight + 32 }}
        >
          <div
            id={`mwa-key-${widgetKey}`}
            data-key={widgetKey}
            className="mwa-widget-container w-full"
            style={{ minHeight }}
          />
          <div className="audit-wait rounded-2xl bg-ink-800 px-4 py-6 text-center">
            <p role="status" className="mb-3 text-sm font-semibold text-glass-200">{loadingLabel}</p>
            <p className="font-display text-lg font-bold text-white">
              Have your name, email, and website handy
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 px-4 py-4 text-center">
          <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-200">
            If the form doesn’t appear, send your name and website to Matt directly.
          </p>
          <p className="mt-3 text-sm text-ink-200">Prefer to ask Matt directly?</p>
          <div className="mx-auto my-3 grid max-w-sm grid-cols-2 gap-2">
            <a className="audit-contact" href={site.smsHref}>Text Matt</a>
            <a className="audit-contact" href={`mailto:${site.email}?subject=Auto%20glass%20shop%20audit`}>Email Matt</a>
          </div>
          <p className="flex items-center justify-center gap-2 text-xs text-ink-300">
            <IconShield className="h-4 w-4 shrink-0 text-glass-300" />
            No obligation · We never sell your info
          </p>
        </div>
      </div>
    </div>
  );
}
