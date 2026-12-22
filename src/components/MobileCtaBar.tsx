"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { IconMessage, IconArrow } from "./Icons";

/**
 * Sticky positioning reserves the bar's actual height after the footer,
 * including wrapped text and the phone's bottom safe area.
 */
export function MobileCtaBar() {
  const pathname = usePathname();

  // The audit already has its own contact actions.
  if (pathname === "/audit" || pathname.startsWith("/audit/")) return null;

  return (
    <div data-mobile-actions className="sticky bottom-0 z-40 border-t border-white/10 bg-ink-950/95 backdrop-blur-xl lg:hidden">
      <div className="grid grid-cols-2 gap-2 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <a
          href={site.smsHref}
          className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink-500 px-4 py-3 text-sm font-semibold text-white"
        >
          <IconMessage className="h-4 w-4 text-glass-300" />
          Text us
        </a>
        <Link
          href="/audit"
          className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber-500 px-4 py-3 text-sm font-semibold text-ink-950"
        >
          Free audit
          <IconArrow className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
