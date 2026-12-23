import { Button, Container } from "./ui";
import { site } from "@/lib/site";
import { IconMessage } from "./Icons";

export function CtaBand({
  title = "Get your free audit",
  subtitle = "Start with a free audit to see where your shop stands. Or text us and we'll take it from there.",
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <section className="bg-[#0b182c] py-16 text-white">
      <Container>
        <div className="text-center">
          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
              {title}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-ink-200">
              {subtitle}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button href="/audit" size="lg" withArrow>
                Get Your Free Audit
              </Button>
              <a
                href={site.smsHref}
                className="inline-flex items-center gap-2 text-base font-medium text-ink-100 hover:text-white"
              >
                <IconMessage className="h-5 w-5 text-action" />
                Text us
              </a>
            </div>
            <p className="mt-5 text-sm text-ink-200">
              Month-to-month. No long-term contract.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
