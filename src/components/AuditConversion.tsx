"use client";

import { createElement, Suspense, useEffect, useRef, type RefObject } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Clarity from "@microsoft/clarity";
import { site } from "@/lib/site";
import {
  LEAD_INTAKE_READY, STORAGE_KEY, auditGuard, prepareForm,
  firstTouch, legacyAttribution, makeEvent, tapKind,
} from "@/lib/lead-attribution";

function capture(previous?: ReturnType<typeof firstTouch>) {
  const url = new URL(window.location.href);
  let saved: string | null = previous ? JSON.stringify(previous) : null;
  if (!previous) {
    try {
      saved = sessionStorage.getItem(STORAGE_KEY);
    } catch {
      // Private browsing may block storage. Retain first touch in this layout.
    }
  }
  const first = firstTouch(url, document.referrer, saved, LEAD_INTAKE_READY);
  try {
    const stored = LEAD_INTAKE_READY ? first : legacyAttribution(first);
    // Pre-A3, an untagged arrival did not lock first-touch storage. Preserve
    // that behavior until intake is ready, and never store new IDs yet.
    if (Object.keys(stored).length) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    }
  } catch {
    // Storage is optional.
  }
  return first;
}

function send(payload: object) {
  void fetch("/api/lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Neither a widget conversion nor a phone link waits on analytics.
  });
}

// Observe both pathname and query changes. This has its own Suspense boundary
// so reading search params cannot opt the entire static layout into CSR.
function AttributionNavigation({ refresh }: { refresh: RefObject<(() => void) | null> }) {
  const pathname = usePathname();
  const query = useSearchParams()?.toString();
  useEffect(() => {
    refresh.current?.();
  }, [pathname, query, refresh]);
  return null;
}

export function AuditConversion() {
  const refresh = useRef<(() => void) | null>(null);
  useEffect(() => {
    let first = capture();
    const accept = auditGuard();
    const current = () => new URL(window.location.href);
    // A client-side navigation can change campaign tags without remounting the
    // root layout. Recheck the current URL before sending or serializing, while
    // retaining the first attributed touch even when storage is unavailable.
    const currentTouch = () => {
      first = capture(first);
      return first;
    };
    if (LEAD_INTAKE_READY) refresh.current = currentTouch;
    const widget = () => document.querySelector<HTMLElement>("[id^='mwa-key-']")?.dataset.key ?? null;

    const onSubmit = () => {
      const key = widget();
      if (LEAD_INTAKE_READY && !accept(window.location.pathname + ":" + key, performance.now())) return;
      try {
        Clarity.event("audit_submitted");
        if (key === "9ac9e4") Clarity.event("ai_audit_submitted");
        if (key === "925479") Clarity.event("maps_audit_submitted");
        if (key) Clarity.setTag("widget", key);
        Clarity.upgrade("audit_submitted");
      } catch {
        // Analytics is optional.
      }
      if (LEAD_INTAKE_READY) {
        send(makeEvent("audit", currentTouch(), current(), key));
      } else {
        // Keep new identifiers off the old webhook-only route during rollout.
        send({
          event: "audit_submitted", submittedAt: new Date().toISOString(),
          page: window.location.pathname, widgetKey: key,
          ...legacyAttribution(first),
        });
      }
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return;
      const href = event.target.closest("a[href]")?.getAttribute("href");
      const kind = href && tapKind(href, site.phone);
      if (kind) send(makeEvent(kind, currentTouch(), current(), widget()));
    };

    const onFormData = (event: FormDataEvent) => {
      if (!(event.target instanceof HTMLFormElement) || event.target.id !== "audit-fallback") return;
      // Replace the server-rendered landing defaults on internal navigation.
      // The browser still submits once, via a native same-origin POST.
      prepareForm(event.formData, currentTouch(), current());
    };

    document.addEventListener("mwaWidgetAfterSubmit", onSubmit);
    if (LEAD_INTAKE_READY) {
      document.addEventListener("click", onClick);
      document.addEventListener("formdata", onFormData);
    }
    return () => {
      refresh.current = null;
      document.removeEventListener("mwaWidgetAfterSubmit", onSubmit);
      document.removeEventListener("click", onClick);
      document.removeEventListener("formdata", onFormData);
    };
  }, []);

  // Remain mounted independently of route suspension. When intake is off,
  // do not mount the navigation reader or change the legacy capture behavior.
  return LEAD_INTAKE_READY
    ? createElement(Suspense, { fallback: null }, createElement(AttributionNavigation, { refresh }))
    : null;
}
