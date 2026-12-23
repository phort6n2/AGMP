import Link from "next/link";
import {
  IconArrow,
  IconChart,
  IconLayout,
  IconSearch,
} from "@/components/Icons";
import { Container, Button, Badge } from "@/components/ui";
import { site } from "@/lib/site";

const recoveryLinks = [
  {
    title: "Marketing services",
    description: "Compare local SEO, Google Ads, websites and directory placement.",
    href: "/services",
    icon: IconSearch,
  },
  {
    title: "How the work fits together",
    description: "Use the four-stage framework to find the next gap in your marketing.",
    href: "/framework",
    icon: IconChart,
  },
  {
    title: "Your shop portal",
    description: "See how connected leads, follow-up and reporting stay in one place.",
    href: "/platform",
    icon: IconLayout,
  },
];

export default function NotFound() {
  return (
    <section className="relative min-h-[72vh] overflow-hidden pb-20 pt-32 sm:pt-40">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="bg-radial-glow pointer-events-none absolute inset-0" />
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <Badge>Page not found</Badge>
          <p className="mt-6 font-display text-7xl font-extrabold text-gradient sm:text-8xl">
            404
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
            Let&apos;s get you to the right place.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-300 sm:text-lg">
            We couldn&apos;t find that address. Choose the part of your shop&apos;s
            marketing you were looking for, or start with the free audit.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button href="/audit" size="lg" withArrow>
              {site.ctaText}
            </Button>
            <Button href="/" variant="outline" size="lg">
              Back to home
            </Button>
          </div>
        </div>

        <nav
          aria-label="Helpful pages"
          className="mx-auto mt-14 grid max-w-5xl gap-4 md:grid-cols-3"
        >
          {recoveryLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="glass-card group rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-glass-300"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-glass-500/15 text-glass-300">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="mt-5 flex items-center justify-between gap-4">
                  <span className="font-display text-lg font-bold text-white">
                    {item.title}
                  </span>
                  <IconArrow className="h-4 w-4 shrink-0 text-ink-500 transition group-hover:translate-x-1 group-hover:text-glass-300" />
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-ink-300">
                  {item.description}
                </span>
              </Link>
            );
          })}
        </nav>
      </Container>
    </section>
  );
}
