import Link from "next/link";
import { site } from "@/lib/site";

export function AuditFooter() {
  return (
    <footer className="border-t border-white/5 py-8">
      <div className="flex justify-center gap-6 text-sm text-glass-200">
        <Link href="/privacy" className="py-3 hover:underline">Privacy policy</Link>
        <Link href="/terms" className="py-3 hover:underline">Terms</Link>
      </div>
      <p className="text-center text-xs text-ink-300">
        © {new Date().getFullYear()} {site.name}. All rights reserved.
      </p>
    </footer>
  );
}
