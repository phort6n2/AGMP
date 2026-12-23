"use client";

import { useEffect, useState } from "react";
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
 * MyWebAudit lead widget, wrapped in a branded frame
 * so the third-party form fits the surrounding design. The widget's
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
  const [ready, setReady] = useState(false);

  // The MWA script is loaded site-wide by <MyWebAuditLoader/> (which re-injects
  // on navigation and re-runs MWA's widget scan), so here we only drive the
  // loading spinner while the injected form initializes.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(t);
  }, [widgetKey]);

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-[7px] border border-[#d6d9df] bg-white text-[#101f36] shadow-[0_12px_35px_#26395409] [color-scheme:light]">
        {/* header — brand logo only, so the form's own heading isn't duplicated */}
        <div className="flex items-center justify-between gap-3 border-b border-[#d6d9df] bg-[#101f36] px-5 py-4">
          <Image
            src="/logo-white.png"
            alt={site.name}
            width={500}
            height={200}
            className="h-7 w-auto sm:h-8"
          />
          {badge && (
            <span className="hidden items-center gap-1.5 rounded-[7px] border border-white/20 px-2.5 py-1 text-[11px] font-medium text-white sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8ce1bc]" />
              {badge}
            </span>
          )}
        </div>

        {/* tool body — the MyWebAudit widget brings its own card, so keep this
            surface transparent (no double-boxing) and let it sit in the panel */}
        <div
          className="relative flex items-start justify-center p-3 sm:p-4"
          style={{ minHeight }}
        >
          {!ready && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#d6d9df] border-t-[#a44012]" />
              <p className="text-sm text-[#435166]">{loadingLabel}</p>
            </div>
          )}
          <div
            id={`mwa-key-${widgetKey}`}
            data-key={widgetKey}
            className="mwa-widget-container w-full"
          />
        </div>

        {/* footer */}
        <div className="flex items-center justify-center gap-2 border-t border-[#d6d9df] bg-[#fcfaf5] px-5 py-3 text-center text-xs text-[#435166]">
          <IconShield className="h-3.5 w-3.5 text-[#14705e]" />
          No obligation · We never sell your info
        </div>
      </div>
    </div>
  );
}
