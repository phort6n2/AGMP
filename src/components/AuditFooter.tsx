import Link from "next/link";
import { site } from "@/lib/site";

export function AuditFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#101f36] px-5 py-8">
      <nav aria-label="Legal" className="mb-2 flex flex-wrap justify-center gap-x-6 text-sm text-white">
        <Link href="/privacy" className="inline-flex min-h-11 items-center rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">Privacy policy</Link>
        <Link href="/terms" className="inline-flex min-h-11 items-center rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">Terms</Link>
      </nav>
      <p className="text-center text-xs text-[#c4cbdc]">
        © {new Date().getFullYear()} {site.name}. All rights reserved.
      </p>
    </footer>
  );
}
