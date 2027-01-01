import Link from "next/link";
import { IconArrow, IconChart, IconLayout, IconSearch } from "@/components/Icons";
import { Button, Container } from "@/components/ui";
import { site } from "@/lib/site";

const recoveryLinks = [
  {
    title: "Marketing services",
    description: "Explore local SEO, Google Ads, web design, and directory listings.",
    href: "/services",
    icon: IconSearch,
  },
  {
    title: "The marketing framework",
    description: "Follow the four stages from a Google search to a booked job.",
    href: "/framework",
    icon: IconChart,
  },
  {
    title: "Shop portal",
    description: "See how the portal organizes leads, follow-up, and reporting.",
    href: "/platform",
    icon: IconLayout,
  },
];

const recoveryFocus =
  "focus-visible:outline-solid! focus-visible:outline-2! focus-visible:outline-offset-4! focus-visible:outline-rust!";

export default function NotFound() {
  return (
    <section className="bg-paper pt-32 pb-20 sm:pt-40">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="shop-label text-rust!">404</p>
          <h1 className="brand-title mt-4 text-shop">Page not found</h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-copy sm:text-lg">
            We couldn&apos;t find that page. Explore your shop&apos;s marketing
            options below, or start with a free audit.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button href="/audit" size="lg" className={recoveryFocus}>
              {site.ctaText}
            </Button>
            <Button href="/" variant="outline" size="lg" className={recoveryFocus}>
              Back to home
            </Button>
          </div>
        </div>

        <nav
          aria-label="Helpful pages"
          className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-3"
        >
          {recoveryLinks.map(({ href, title, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`block rounded-lg border border-rule bg-white p-5 hover:border-rust ${recoveryFocus}`}
            >
              <Icon aria-hidden="true" className="h-6 w-6 text-rust" />
              <span className="mt-4 flex items-center justify-between gap-3">
                <span className="font-display text-lg font-bold text-shop">{title}</span>
                <IconArrow aria-hidden="true" className="h-4 w-4 shrink-0 text-rust" />
              </span>
              <span className="mt-2 block text-base leading-relaxed text-copy">
                {description}
              </span>
            </Link>
          ))}
        </nav>
      </Container>
    </section>
  );
}
