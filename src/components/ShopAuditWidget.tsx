"use client";

import { KeywordHint } from "./AuditPriority";
import { Suspense, useEffect, useRef, useState } from "react";

// My Web Audit renders in an open shadow root. Limit overrides to the GBP
// template. Keep vendor controls, listing selection, errors and consent intact.
const theme = `
  .embed-sidebar, .mwa-accessbility-inline-vertical {
    width:100% !important; max-width:none !important; min-width:0;
    background:transparent !important; padding:0 !important;
    font-family:inherit !important; color:#101f36 !important;
  }
  .embed-sidebar .mwa-vertical-heading, .embed-sidebar .mwa-vertical-para { display:none }
  .embed-sidebar .mwa-form, .embed-sidebar .mwa-widget-form {
    margin:0 !important; background:transparent !important;
    font-family:var(--font-inter, system-ui), sans-serif !important;
  }
  .embed-sidebar .mwa-input {
    min-height:46px; font:inherit !important; font-size:16px !important;
    color:#101f36 !important; border:1px solid #94a3b8 !important; border-radius:6px !important;
  }
  .embed-sidebar .mwa-input::placeholder { font:inherit !important; color:#435166 !important; opacity:1 }
  .embed-sidebar .mwa-input:focus, .embed-sidebar button:focus-visible {
    outline:2px solid #a44012 !important; outline-offset:2px; box-shadow:none !important;
  }
  .embed-sidebar .mwa-is-invalid .mwa-input { border-color:#b42318 !important }
  .embed-sidebar .mwa-error, .embed-sidebar .mwa-error-message { color:#b42318 !important }
  .embed-sidebar .mwa-success-message { color:#14705e !important }
  .embed-sidebar .mwa-popup-submit-button {
    min-height:50px; background:#ff783b !important; color:#101f36 !important;
    font:inherit !important; font-weight:700 !important; border-radius:6px !important;
  }
  .embed-sidebar .mwa-popup-submit-button:hover { background:#ff955d !important }
  .embed-sidebar .mwa-gdpr-div, .embed-sidebar .mwa-gdpr-div * { color:#435166 !important }
  .embed-sidebar .mwa-gdpr-div a { text-decoration:underline }
`;

export function ShopAuditWidget() {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "delayed">("loading");

  useEffect(() => {
    const node = host.current;
    let timer: ReturnType<typeof setTimeout>;
    const start = Date.now();
    function check() {
      const root = node?.shadowRoot;
      if (root?.querySelector('input[name="company_name"]')) {
        if (!root.querySelector("style[data-agmp]")) {
          const style = document.createElement("style");
          style.dataset.agmp = "true";
          style.textContent = theme;
          root.append(style);
        }
        for (const input of root.querySelectorAll<HTMLInputElement>("input.mwa-input[placeholder]")) {
          if (!input.hasAttribute("aria-label")) input.setAttribute("aria-label", input.placeholder.replace(/\*$/, ""));
          if (input.classList.contains("required")) input.setAttribute("aria-required", "true");
        }
        setStatus("ready");
        return;
      }
      const elapsed = Date.now() - start;
      if (elapsed >= 8000) setStatus("delayed");
      timer = setTimeout(check, elapsed < 8000 ? 150 : 1000);
    }
    check();
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="rounded-xl border border-[#cfd6de] bg-white p-4 shadow-[0_12px_35px_#2639540d] sm:p-7" data-clarity-mask="true">
      <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">Find your Google listing</h2>
      <p className="mt-1.5 mb-4 text-sm leading-relaxed text-[#435166]">
        Type your shop name and choose your location.{" "}
        <Suspense fallback="For the primary keyword, enter the service you want to book.">
          <KeywordHint />
        </Suspense>
      </p>
      <details className="mb-2 text-sm text-copy">
        <summary className="cursor-pointer py-3 font-semibold text-rust">Why these details?</summary>
        <p className="pb-3">The listing and website identify your shop. The keyword tells us which search to check. Your name, email and phone give us a way to follow up about the audit.</p>
      </details>
      <div className="min-h-80 sm:min-h-96">
        <div ref={host} id="mwa-key-925479" data-key="925479" className="mwa-widget-container w-full" />
        {status !== "ready" && (
          <p className="py-3 text-center text-sm text-copy noscript:hidden" role="status">
            {status === "loading" ? "Loading shop search…" : "Search taking too long? Text or email Matt above."}
          </p>
        )}
      </div>
      <p className="mt-3 text-sm text-copy">Can’t find your listing? Use the text or email links above for help.</p>
    </div>
  );
}
