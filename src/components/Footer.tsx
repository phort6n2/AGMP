"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { contactSms, paths, checkup, calculator, engine, caseStudy } from "@/lib/shop-paths";
import { site } from "@/lib/site";
import { IconMessage } from "./Icons";
import { AuditLink } from "./AuditLink";

const cols = [
  {
    heading: "Services",
    links: paths.map((s) => ({
      label: s.name,
      href: `/services/${s.slug}`,
    })),
  },
  {
    heading: "Company",
    links: [
      { label: "The Framework", href: "/framework" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact-us" },
      { label: "Our work", href: "/reviews" },
      { label: "Resources", href: "/blog" },
      { label: "Directory case study", href: caseStudy },
      { label: "Lead calculator", href: calculator },
      { label: "Shop self-check", href: checkup },
    ],
  },
  {
    heading: "Get Started",
    links: [
      { label: "Free Marketing Audit", href: "/audit" },
      { label: "Our Services", href: "/services" },
      { label: "Your Shop Portal", href: "/platform" },
      { label: "Auto Glass Leads Engine", href: engine },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();

  // The /audit page uses its own minimal footer (no nav) to stay focused
  // on a single conversion path.
  if (pathname === "/audit" || pathname.startsWith("/audit/")) return null;

  return (
    <footer className="relative border-t border-white/5 bg-[#0b182c] text-white">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex" aria-label={site.name}>
              <Image
                src="/logo-white.png"
                alt={site.name}
                width={500}
                height={200}
                className="h-11 w-auto"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-200">
              Marketing built for auto glass repair &amp; replacement shops:
              Local SEO, Google Ads, websites and your shop portal.
            </p>
            <a
              href={contactSms(pathname)}
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-ink-200 hover:text-white"
            >
              <IconMessage className="h-4 w-4 text-action" />
              Text us at {site.phone}
            </a>
          </div>

          {cols.map((col) => (
            <div key={col.heading}>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#ffa378]">
                {col.heading}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    {l.href === "/audit" ? (
                      <AuditLink className="text-sm text-ink-300 transition-colors hover:text-white">{l.label}</AuditLink>
                    ) : <Link
                      href={l.href}
                      className="text-sm text-ink-300 transition-colors hover:text-white"
                    >
                      {l.label}
                    </Link>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-6 sm:flex-row">
          <p className="text-xs text-ink-300">
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5 text-xs text-ink-300">
            <Link href="/privacy" className="hover:text-ink-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-ink-300">
              Terms
            </Link>
            <a
              href="https://www.google.com/partners/agency?id=9428693803"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 transition-colors hover:border-glass-300/40 hover:text-ink-200"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              Google Partner
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
