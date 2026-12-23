import Link from "next/link";
import { Container, Eyebrow } from "./ui";
import { IconArrow, IconShield, IconCheck } from "./Icons";

const promises = [
  "Scope, pricing, duration and cancellation are set in your signed agreement",
  "Google Ads work uses your shop's account when it is included in scope",
  "Account access and deliverable ownership are written down before work starts",
  "Hosted websites and landing pages have their own hosting and transfer terms",
  "Calls and forms stay separate from shop-recorded bookings in reporting",
  "No promise of a particular ranking, lead volume, revenue or return",
];

/**
 * A plain-language summary of the paid-service boundary. The signed agreement
 * remains the controlling source for each shop's actual engagement.
 */
export function Guarantee() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="glass-card relative overflow-hidden rounded-3xl p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-signal/10 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <Eyebrow>Working terms</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                Clear terms before{" "}
                <span className="text-gradient">the work starts</span>
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-300">
                This website explains how AGMP generally works. Your signed
                agreement controls the scope, pricing, access, duration,
                cancellation, hosting and ownership terms for your shop. We put
                those details in writing before paid work begins.
              </p>
              <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-signal/30 bg-signal/10 px-4 py-2 text-sm font-semibold text-signal">
                <IconShield className="h-4 w-4" />
                The signed agreement controls the paid service
              </div>
              <div className="mt-5">
                <Link
                  href="/terms"
                  className="group inline-flex min-h-11 items-center gap-2 font-semibold text-glass-200 underline decoration-glass-300/40 underline-offset-4 transition-colors hover:text-white"
                >
                  Read the website terms
                  <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {promises.map((p) => (
                <li
                  key={p}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-5"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal/15 text-signal">
                    <IconCheck className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-ink-100">{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
