import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Container, Button, Eyebrow } from "@/components/ui";
import { IconArrow, IconMail, IconMessage, IconSearch } from "@/components/Icons";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Auto Glass Marketing Pros for a free shop marketing audit, or reach founder Matt Lubbes directly by text or email.",
  alternates: { canonical: "/contact-us" },
  openGraph: {
    title: `Contact ${site.name}`,
    description: "Start with a free auto glass marketing audit, text Matt, or send an email.",
    url: `${site.url}/contact-us`,
    type: "website",
  },
};

const contactOptions = [
  {
    title: "Start with the free audit",
    description:
      "Show us your shop and market. We will look at the places drivers find you and point out the clearest opportunities.",
    href: "/audit",
    label: "Start your free audit",
    icon: IconSearch,
    primary: true,
  },
  {
    title: `Text ${site.owner.split(" ")[0]}`,
    description:
      "Send a quick note between jobs. Include your shop name and city so the conversation can start in the right place.",
    href: site.smsHref,
    label: site.phone,
    icon: IconMessage,
    primary: false,
  },
  {
    title: "Send an email",
    description:
      "Email is best when you want to share more detail, a website address or a specific marketing question.",
    href: `mailto:${site.email}`,
    label: `Email ${site.owner.split(" ")[0]}`,
    icon: IconMail,
    primary: false,
  },
];

export default function ContactPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        url: `${site.url}/contact-us`,
        name: `Contact ${site.name}`,
        description: metadata.description,
        isPartOf: websiteRef,
        about: orgRef,
        mainEntity: orgRef,
      },
      breadcrumbs([{ name: "Contact", path: "/contact-us" }]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(schema)}
      />
      <PageHeader
        eyebrow="Contact AGMP"
        title={
          <>
            Talk to someone who knows the{" "}
            <span className="text-gradient">auto glass business.</span>
          </>
        }
        subtitle="Start with a free audit, text Matt directly or send an email. No call center and no generic agency handoff."
      >
        <Button href="/audit" size="lg" withArrow>
          Start Your Free Audit
        </Button>
      </PageHeader>

      <section className="pb-16 sm:pb-20">
        <Container>
          <div className="grid gap-5 lg:grid-cols-3">
            {contactOptions.map((option) => {
              const linkContent = (
                <>
                  <span>{option.label}</span>
                  <IconArrow className="h-4 w-4 shrink-0" />
                </>
              );
              const linkClass =
                "mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-glass-200 transition-colors hover:text-white";
              return (
                <div
                  key={option.title}
                  className={`flex h-full flex-col rounded-3xl border p-7 sm:p-8 ${
                    option.primary
                      ? "border-glass-300/30 bg-glass-500/10"
                      : "glass-card"
                  }`}
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-glass-500/15 text-glass-300">
                    <option.icon className="h-6 w-6" />
                  </span>
                  <h2 className="mt-5 font-display text-2xl font-bold text-white">
                    {option.title}
                  </h2>
                  <p className="mt-3 flex-1 leading-relaxed text-ink-300">
                    {option.description}
                  </p>
                  {option.href.startsWith("/") ? (
                    <Link href={option.href} className={linkClass}>
                      {linkContent}
                    </Link>
                  ) : (
                    <a href={option.href} className={linkClass}>
                      {linkContent}
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="pb-20 sm:pb-24">
        <Container>
          <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-ink-800/70 p-7 sm:p-10">
            <Eyebrow>What happens next</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold text-white">
              A useful first conversation, not a pressure pitch.
            </h2>
            <div className="mt-6 grid gap-6 text-ink-300 sm:grid-cols-3">
              {[
                ["01", "We learn your market", "Your shop, service area, best jobs and current lead sources."],
                ["02", "We find the gaps", "Visibility, conversion and tracking problems that are holding the shop back."],
                ["03", "You get a clear next step", "What to fix first, whether or not you decide to work with us."],
              ].map(([number, title, body]) => (
                <div key={number}>
                  <p className="font-display text-sm font-bold text-glass-300">{number}</p>
                  <h3 className="mt-2 font-display text-lg font-bold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed">{body}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 border-t border-white/10 pt-6 text-sm text-ink-300">
              Prefer to look around first? Read how the{" "}
              <Link href="/framework" className="font-semibold text-glass-200 hover:text-white">
                Auto Glass Marketing Framework
              </Link>{" "}
              works, then come back when you are ready.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
