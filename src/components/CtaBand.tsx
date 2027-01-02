import { Button, Container } from "./ui";
import { contactSms } from "@/lib/shop-paths";
import { IconMessage } from "./Icons";

export function CtaBand({
  servicePath = "",
  title = servicePath ? "Get your free Maps audit" : "Get your free audit",
  href = "/audit",
  cta = servicePath ? "Get my free Maps audit" : "Get Your Free Audit",
  subtitle = "Start with a free audit to see where your shop stands. Or text us and we'll take it from there.",
}: {
  servicePath?: string;
  title?: string;
  href?: string;
  cta?: string;
  subtitle?: string;
}) {
  return (
    <section className="brand-close bg-navy py-16 text-white">
      <Container>
        <div className="text-center">
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-white">
              {title}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-ink-200">
              {subtitle}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button href={href} size="lg" withArrow>
                {cta}
              </Button>
              <a
                href={contactSms(servicePath)}
                className="inline-flex items-center gap-2 text-base font-medium text-ink-100 hover:text-white"
              >
                <IconMessage className="h-5 w-5 text-action" />
                Text us
              </a>
            </div>
            <p className="mt-5 text-sm text-ink-200">
              {href === "#ai-audit" ? "Included with Local SEO. You can try the check for free." : href === "/contact-us#request-call" ? "Choose text or email to request a call with Matt." : "The free audit covers your Google Business Profile and local Maps rankings."}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
