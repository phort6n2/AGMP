"use client";

import { callHref } from "@/lib/call-topics";
import { contactSms } from "@/lib/shop-paths";

import Link from "next/link";
import { Suspense } from "react";
import { rankAuditHref } from "@/lib/lead-attribution";
import { usePathname, useSearchParams } from "next/navigation";
import { IconMessage, IconArrow } from "./Icons";

/** Keep the mobile bar in flow so its space after the footer matches its rendered height. */
export function MobileCtaBar() {
  const pathname = usePathname();

  // The audit page provides its own contact links.
  if (pathname === "/audit" || pathname.startsWith("/audit/")) return null;

  const ai = pathname === "/services/ai-search" || pathname === "/services/ai-search/";
  if (pathname === "/rank" || pathname === "/rank/") {
    return <Suspense fallback={null}><DirectoryActions /></Suspense>;
  }
  if (/^\/services\/(google-ads|web-design|directory)\/?$/.test(pathname)) {
    return <Actions ai={false} href={callHref(pathname.split("/")[2])} />;
  }
  return <Actions ai={ai} href={ai ? "#ai-audit" : "/audit"} />;
}

function DirectoryActions() {
  const query = useSearchParams();
  return <Actions ai={false} href={rankAuditHref(query)} />;
}

function Actions({ ai, href }: { ai: boolean; href: string }) {
  const pathname = usePathname();
  return (
    <div data-mobile-actions className="sticky bottom-0 z-40 border-t border-white/10 bg-[#0b182c] lg:hidden">
      <div className="grid grid-cols-2 gap-2 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <a
          href={contactSms(pathname)}
          className="flex min-h-11 items-center justify-center gap-2 rounded-[7px] border border-ink-500 px-4 py-3 text-sm font-semibold text-white"
        >
          <IconMessage className="h-4 w-4 text-action" />
          Text us
        </a>
        <Link
          href={href}
          className="flex min-h-11 items-center justify-center gap-2 rounded-[7px] bg-amber-500 px-4 py-3 text-sm font-semibold text-ink-950"
        >
          {href.endsWith("#request-call") ? "Request a call" : ai ? "AI audit" : pathname.startsWith("/services/") ? "Maps audit" : "Free audit"}
          <IconArrow className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
