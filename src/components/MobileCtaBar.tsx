"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { IconMessage, IconArrow } from "./Icons";

/**
 * Persistent mobile-only bottom bar with one-tap call + book actions.
 * Auto glass is a phone-first, high-urgency category — this keeps the
 * primary conversion paths one thumb-tap away on every page.
 */
export function MobileCtaBar() {
  const pathname = usePathname();

  // Hidden on /audit so the only actions there are the form and the logo.
  if (pathname === "/audit" || pathname.startsWith("/audit/")) return null;

  const ai = pathname === "/services/ai-search" || pathname === "/services/ai-search/";
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b182c] lg:hidden">
      <div className="grid grid-cols-2 gap-2 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <a
          href={site.smsHref}
          className="flex min-h-11 items-center justify-center gap-2 rounded-[7px] border border-ink-500 px-4 py-3 text-sm font-semibold text-white"
        >
          <IconMessage className="h-4 w-4 text-action" />
          Text us
        </a>
        <Link
          href={ai ? "#ai-audit" : "/audit"}
          className="flex min-h-11 items-center justify-center gap-2 rounded-[7px] bg-amber-500 px-4 py-3 text-sm font-semibold text-ink-950"
        >
          {ai ? "AI audit" : "Free audit"}
          <IconArrow className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
