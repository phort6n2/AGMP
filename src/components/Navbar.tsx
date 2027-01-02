"use client";

import { contactSms } from "@/lib/shop-paths";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { nav, site } from "@/lib/site";
import { AuditLink } from "./AuditLink";
import { IconMessage } from "./Icons";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const pathname = usePathname();

  const [dropdown, setDropdown] = useState(false);
  const header = useRef<HTMLElement>(null);
  const servicesLink = useRef<HTMLAnchorElement>(null);
  const disclosure = useRef<HTMLButtonElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);

  function closeMenus() {
    setOpen(false);
    setServicesOpen(false);
    setDropdown(false);
  }

  useEffect(() => {
    closeMenus();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    function dismiss(event: Event) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) closeMenus();
    }
    desktop.addEventListener("change", closeMenus);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      desktop.removeEventListener("change", closeMenus);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  // The /audit page uses its own minimal header (logo only) so the sole
  // conversion path is the form — hide the full site nav there.
  if (pathname === "/audit" || pathname.startsWith("/audit/")) return null;

  return (
    <header
      ref={header}
      className="fixed inset-x-0 top-0 z-50 bg-[#0b182c] text-white"
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest("a")) closeMenus();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || (!open && !dropdown)) return;
        event.preventDefault();
        (open ? mobileToggle : servicesLink).current?.focus();
        closeMenus();
      }}
    >
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center" aria-label={site.name}>
          <Image
            src="/logo-white.png"
            alt={site.name}
            width={500}
            height={200}
            className="h-9 w-auto sm:h-10"
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 lg:flex">
          {nav.map((item) =>
            item.children ? (
              <div
                key={item.href}
                className="relative flex items-center"
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse" && !event.currentTarget.querySelector(":focus-visible")) {
                    setDropdown(false);
                  }
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setDropdown(false);
                }}
              >
                <Link
                  ref={servicesLink}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setDropdown(true);
                  }}
                  href={item.href}
                  className="py-3 pl-3 text-sm font-semibold hover:text-[#ff985f]"
                  onFocus={() => setDropdown(true)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setDropdown(true);
                      disclosure.current?.focus();
                    }
                  }}
                >
                  {item.label}
                </Link>
                <button
                  type="button"
                  ref={disclosure}
                  aria-label="Services submenu"
                  aria-controls="desktop-services"
                  aria-expanded={dropdown}
                  className="grid h-11 w-8 place-items-center rounded-md hover:bg-white/10"
                  onClick={() => setDropdown((value) => !value)}
                >
                  <svg
                    aria-hidden="true"
                    className={dropdown ? "h-4 w-4 rotate-180" : "h-4 w-4"}
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <div id="desktop-services" hidden={!dropdown} className="absolute left-0 top-full w-80 pt-2.5">
                  <div className="max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-xl border border-[#cfd6de] bg-white p-2 text-[#101f36] shadow-xl">
                    {item.children.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        aria-current={pathname === c.href ? "page" : undefined}
                        className="block rounded-lg px-4 py-3 aria-[current=page]:bg-[#ffede3] hover:bg-[#f0f4f8] focus-visible:bg-[#f0f4f8]"
                      >
                        <div className="text-sm font-bold text-[#101f36]">
                          {c.label}
                        </div>
                        <div className="mt-0.5 text-xs text-[#415065]">{c.desc}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="rounded-md px-3 py-3 text-sm font-semibold transition-colors aria-[current=page]:text-[#ff985f] hover:text-[#ff985f]"
              >
                {item.label}
              </Link>
            )
          )}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={contactSms(pathname)}
            className="flex items-center gap-1.5 text-sm font-medium text-ink-200 transition-colors hover:text-white"
          >
            <IconMessage className="h-4 w-4 text-[#ff985f]" />
            Text us
          </a>
          <AuditLink size="md">
            Free Audit
          </AuditLink>
        </div>

        {/* Mobile toggle */}
        <button
          ref={mobileToggle}
          onClick={() => open ? closeMenus() : setOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-white lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          <div className="space-y-1.5">
            <span
              className={`block h-0.5 w-6 bg-current transition-all ${
                open ? "translate-y-2 rotate-45" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-6 bg-current transition-all ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-6 bg-current transition-all ${
                open ? "-translate-y-2 -rotate-45" : ""
              }`}
            />
          </div>
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div
          id="mobile-menu"
          className="max-h-[calc(100dvh-4rem)] overscroll-contain overflow-y-auto border-t border-white/5 bg-[#0b182c] lg:hidden"
        >
          <div className="space-y-1 px-5 py-4">
            {nav.map((item) =>
              item.children ? (
                <div key={item.href}>
                  <button
                    onClick={() => setServicesOpen((v) => !v)}
                    className="flex w-full items-center justify-between py-2.5 text-left text-base font-medium text-white"
                    aria-expanded={servicesOpen}
                  >
                    {item.label}
                    <svg
                      className={`h-4 w-4 transition-transform ${
                        servicesOpen ? "rotate-180" : ""
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  {servicesOpen && (
                    <div className="ml-3 border-l border-white/10 pl-4">
                      <Link href={item.href} className="block py-2">
                        <span className="block text-sm font-semibold text-white">All services</span>
                        <span className="mt-0.5 block text-xs text-ink-200">Compare services for your shop</span>
                      </Link>
                      {item.children.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          aria-current={pathname === c.href ? "page" : undefined}
                          className="block py-2"
                        >
                          <span className="block text-sm font-semibold text-white">{c.label}</span>
                          <span className="mt-0.5 block text-xs text-ink-200">{c.desc}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block py-2.5 text-base font-medium text-white"
                >
                  {item.label}
                </Link>
              )
            )}
            <div className="flex flex-col gap-3 pt-4">
              <a
                href={contactSms(pathname)}
                className="flex items-center gap-2 text-sm font-medium text-ink-200"
              >
                <IconMessage className="h-4 w-4 text-[#ff985f]" />
                Text us at {site.phone}
              </a>
              <AuditLink size="lg" className="w-full">
                Get Your Free Audit
              </AuditLink>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
