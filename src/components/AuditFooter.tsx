import Link from "next/link";
import { site } from "@/lib/site";

export function AuditFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#101f36] px-5 py-8">
      <nav aria-label="Legal" className="mb-2 flex justify-center gap-6 text-sm text-white">
        <Link href="/privacy" className="py-3 underline-offset-4 hover:underline focus-visible:outline-2">Privacy policy</Link>
        <Link href="/terms" className="py-3 underline-offset-4 hover:underline focus-visible:outline-2">Terms</Link>
      </nav>
      <p className="text-center text-xs text-[#c4cbdc]">
        © {new Date().getFullYear()} {site.name}. All rights reserved.
      </p>
    </footer>
  );
}
