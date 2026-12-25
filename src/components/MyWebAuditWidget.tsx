"use client";

import { useEffect, useRef, useState } from "react";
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
  /** Branded hero already has a site header; omit the second logo. */
  compact?: boolean;
};

/**
 * MyWebAudit lead widget, wrapped in a branded frame
 * so the third-party form fits the surrounding design. The compact AI hero applies the approved brand to the vendor shadow root.
 *
 * Loads mywebaudit.com/w/js/lead-widget.js and re-injects on mount so it also
 * initializes on client-side navigation into the page. Parameterized by
 * `widgetKey` so the same frame powers both the GBP marketing audit (/audit)
 * and the AI Visibility audit (Local SEO page).
 */
// Scoped to the inline AI widget's open shadow root; do not touch vendor
// step visibility, listing selection, validation, consent or submit handlers.
const aiTheme = `
  div.mwa-widget-container.embed-sidebar.mwa-key-9ac9e4 {
    width:100% !important; max-width:none !important; margin-inline:0 !important;
  }
  .mwa-accessbility-inline-vertical {
    width:100% !important; max-width:none !important;
    background:transparent !important; color:#101f36 !important;
    padding:0 !important; font-family:inherit !important;
  }
  .mwa-vertical-heading { color:#101f36 !important; font-size:24px !important; line-height:1.25 !important; font-weight:750 !important; }
  .mwa-vertical-para { color:#415065 !important; font-size:15px !important; }
  .mwa-form, .mwa-widget-form { background:transparent !important; color:#101f36 !important; }
  .mwa-input {
    min-height:46px; font-size:16px !important;
    color:#101f36 !important; background:white !important;
    border:1px solid #94a3b8 !important; border-radius:6px !important;
  }
  .mwa-input::placeholder { color:#435166 !important; opacity:1 }
  .mwa-is-invalid .mwa-input { border-color:#b42318 !important }
  .mwa-error, .mwa-error-message { color:#b42318 !important }
  .mwa-success-message { color:#14705e !important }
  .mwa-input:focus-visible, button:focus-visible, a:focus-visible {
    outline:2px solid #a44012 !important; outline-offset:2px;
  }
  div.mwa-widget-container.embed-sidebar.mwa-key-9ac9e4 button.mwa-popup-submit-button {
    min-height:48px; font-size:16px !important; background:#ff783b !important; color:#101f36 !important;
    font-weight:750 !important; border-radius:6px !important;
  }
  div.mwa-widget-container.embed-sidebar.mwa-key-9ac9e4 button.mwa-popup-submit-button:hover { background:#ff955d !important }
  .mwa-gdpr-div, .mwa-gdpr-div * { color:#415065 !important }
  .mwa-gdpr-div a { text-decoration:underline }
`;

export function MyWebAuditWidget({
  widgetKey = "925479",
  badge = "No cost",
  loadingLabel = "Loading your free audit tool…",
  minHeight = 520,
  compact = false,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "delayed">("loading");

  useEffect(() => {
    const node = host.current;
    const start = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    function check() {
      const root = node?.shadowRoot;
      if (root?.querySelector('input[name="company_name"]') || node?.querySelector('input[name="company_name"]')) {
        if (root && widgetKey === "9ac9e4" && compact && !root.querySelector("style[data-agmp-ai]")) {
          const style = document.createElement("style");
          style.dataset.agmpAi = "true";
          style.textContent = aiTheme;
          root.append(style);
        }
        if (root) {
          for (const input of root.querySelectorAll<HTMLInputElement>("input[placeholder]")) {
            if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", input.placeholder.replace(/\*$/, ""));
            if (input.classList.contains("required")) input.setAttribute("aria-required", "true");
          }
        }
        setStatus("ready");
        return;
      }
      const elapsed = Date.now() - start;
      if (elapsed >= 8000) setStatus("delayed");
      // The vendor can attach its shadow root after the warning appears.
      timer = setTimeout(check, elapsed < 8000 ? 150 : 1000);
    }
    check();
    return () => clearTimeout(timer);
  }, [widgetKey, compact]);

  return (
    <div className="relative">
      <div className="relative rounded-[7px] border border-[#d6d9df] bg-white text-[#101f36] shadow-[0_12px_35px_#26395409] [color-scheme:light]">
        {/* header — brand logo only, so the form's own heading isn't duplicated */}
        {!compact && <div className="flex items-center justify-between gap-3 rounded-t-[7px] border-b border-[#d6d9df] bg-[#101f36] px-5 py-4">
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
        </div>}

        {/* tool body — the MyWebAudit widget brings its own card, so keep this
            surface transparent (no double-boxing) and let it sit in the panel */}
        <div
          className={`relative flex flex-col items-center justify-center ${compact ? "p-5 sm:p-7" : "p-3 sm:p-4"}`}
          style={{ minHeight: status === "ready" ? undefined : minHeight }}
        >
          {status !== "ready" && (
            <div className="py-4 text-center text-sm text-[#435166] noscript:hidden" role="status">
              {status === "loading" ? loadingLabel : "The audit tool is taking longer than expected."}
            </div>
          )}
          <div
            ref={host}
            id={`mwa-key-${widgetKey}`}
            data-key={widgetKey}
            className="mwa-widget-container w-full"
          />
        </div>

        {/* footer */}
        <div className="flex items-center justify-center gap-2 rounded-b-[7px] border-t border-[#d6d9df] bg-[#fcfaf5] px-5 py-3 text-center text-xs text-[#435166]">
          <IconShield className="h-3.5 w-3.5 text-[#14705e]" />
          No obligation · We never sell your info
        </div>
      </div>
      {compact && <div className="mt-3 text-center text-sm text-[#435166]">Trouble loading the form? <a className="text-[#a44012]" href={`mailto:${site.email}?subject=Free%20AI%20visibility%20audit`}>Email Matt for your AI audit</a>.</div>}
    </div>
  );
}
