"use client";

import { useEffect } from "react";
import Clarity from "@microsoft/clarity";
import { site } from "@/lib/site";
import {
  LEAD_INTAKE_READY, STORAGE_KEY, auditGuard, eventContext,
  firstTouch, legacyAttribution, makeEvent, tapKind,
} from "@/lib/lead-attribution";

function capture() {
  const url = new URL(window.location.href);
  let saved = null;
  try {
    saved = sessionStorage.getItem(STORAGE_KEY);
  } catch {
    // Private browsing may block storage. Retain first touch in this layout.
  }
  const first = firstTouch(url, document.referrer, saved);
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

export function AuditConversion() {
  useEffect(() => {
    const first = capture();
    const accept = auditGuard();
    const current = () => new URL(window.location.href);
    const widget = () => document.querySelector<HTMLElement>("[id^='mwa-key-']")?.dataset.key ?? null;

    const onSubmit = () => {
      const key = widget();
      if (LEAD_INTAKE_READY && !accept(window.location.pathname + ":" + key, performance.now())) return;
      try {
        Clarity.event("audit_submitted");
        if (key) Clarity.setTag("widget", key);
        Clarity.upgrade("audit_submitted");
      } catch {
        // Analytics is optional.
      }
      if (LEAD_INTAKE_READY) {
        send(makeEvent("audit", first, current(), key));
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
      if (kind) send(makeEvent(kind, first, current(), widget()));
    };

    const onFormData = (event: FormDataEvent) => {
      if (!(event.target instanceof HTMLFormElement) || event.target.id !== "audit-fallback") return;
      // Replace the server-rendered landing defaults on internal navigation.
      // The browser still submits once, via a native same-origin POST.
      const data = event.formData;
      for (const k of Array.from(data.keys())) {
        if (!["kind", "eventId", "company", "email"].includes(k)) data.delete(k);
      }
      for (const [k, v] of Object.entries(eventContext(first, current()))) data.set(k, v);
    };

    document.addEventListener("mwaWidgetAfterSubmit", onSubmit);
    if (LEAD_INTAKE_READY) {
      document.addEventListener("click", onClick);
      document.addEventListener("formdata", onFormData);
    }
    return () => {
      document.removeEventListener("mwaWidgetAfterSubmit", onSubmit);
      document.removeEventListener("click", onClick);
      document.removeEventListener("formdata", onFormData);
    };
  }, []);

  return null;
}
