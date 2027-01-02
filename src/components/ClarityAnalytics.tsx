"use client";

import { useEffect } from "react";
import Clarity from "@microsoft/clarity";
import { STORAGE_KEY, tapKind } from "@/lib/lead-attribution";
import { site } from "@/lib/site";

const PROJECT_ID = "y3chtuz8t7";

/**
 * Microsoft Clarity (session recordings & heatmaps) via the official
 * @microsoft/clarity package.
 *
 * Sessions are tagged with the funnel attribution captured by
 * <AuditConversion/> (which must mount BEFORE this component so its effect
 * writes sessionStorage first), so recordings can be filtered by source —
 * e.g. every session that arrived from Windshield Repair HQ, or from a
 * specific rank/city.
 */
export function ClarityAnalytics() {
  useEffect(() => {
    try {
      Clarity.init(PROJECT_ID);
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const a = JSON.parse(raw) as Record<string, string>;
        Clarity.setTag("traffic_type", a.utm_source === "agmp_qa" && a.utm_medium === "test" ? "owner_test" : "visitor");
        if (a.utm_source) Clarity.setTag("source", a.utm_source);
        if (a.utm_campaign) Clarity.setTag("campaign", a.utm_campaign);
        if (a.rank) Clarity.setTag("rank", a.rank);
        if (a.city) Clarity.setTag("city", a.city);
        if (a.landing) Clarity.setTag("landing", a.landing);
      }
    } catch {
      // Analytics must never break the page.
    }

    // A composed input crosses the widget's shadow boundary. Never inspect
    // field values or send events to lead intake for unfinished forms.
    const started = new WeakSet<Element>();
    const record = (name: string) => {
      try { Clarity.event(name); } catch { /* Analytics is optional. */ }
    };
    const onInput = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const host = event.target.closest("#mwa-key-9ac9e4, #mwa-key-925479");
      if (!host || started.has(host)) return;
      started.add(host);
      record("audit_started");
      record(host.id === "mwa-key-9ac9e4" ? "ai_audit_started" : "maps_audit_started");
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      const href = link?.getAttribute("href");
      if (!link || !href) return;
      const tap = tapKind(href, site.phone);
      if (tap) record(tap);
      if (/^\/contact-us(?:\?topic=[a-z-]+)?#request-call$/.test(href)) record("consultation_link");
      if (link.closest("#request-call")) {
        if (tap === "text_tap") record("consultation_text_draft");
        if (href.startsWith("mailto:")) record("consultation_email_draft");
      } else if (href.startsWith("mailto:")) record("email_tap");
    };
    document.addEventListener("input", onInput, true);
    // Next Link cancels the browser default while routing internally.
    // Observe the user's intent before React handles that navigation.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
