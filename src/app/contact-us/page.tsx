import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Container, Eyebrow } from "@/components/ui";
import { IconArrow, IconMail, IconMessage, IconSearch } from "@/components/Icons";
import { breadcrumbs, jsonLdScript, orgRef, websiteRef } from "@/lib/schema";
import { site } from "@/lib/site";
import { brandImage } from "@/lib/brand";
import { ContactFocus } from "./ContactFocus";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Auto Glass Marketing Pros for a free shop marketing audit, or reach founder Matt Lubbes directly by text or email.",
  alternates: { canonical: "/contact-us" },
  openGraph: {
    images: [brandImage],
    title: `Contact ${site.name}`,
    description: "Start with a free auto glass marketing audit, text Matt, or send an email.",
    url: `${site.url}/contact-us`,
    type: "website",
  },
};

const callDraft = encodeURIComponent([
  "Hi Matt, I’d like to request a 30-minute call.",
  "Shop and city: ",
  "Jobs we want more of: ",
  "Our main marketing question: ",
  "Preferred time and time zone: ",
  "Best callback number: ",
].join("\r\n"));

const contactOptions = [
  {
    title: "Start with the free audit",
    description:
      "Get a starting picture of how your shop appears in local search.",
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
    <ContactFocus>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(schema)}
      />
      <PageHeader
        eyebrow="Contact AGMP"
        title={
          <>
            Talk to <span className="text-gradient">Matt Lubbes.</span>
          </>
        }
        subtitle="Tell me your shop name, city and the kind of job you want more of."
      >
        <div className="mx-auto flex max-w-xl flex-col items-center justify-center gap-4 sm:flex-row">
          <Image src="/founder.webp" width={100} height={100} alt="Matt Lubbes" className="rounded-full" />
          <div className="min-w-0 max-w-full sm:text-left">
            <a href={site.smsHref} className="inline-block scroll-my-24 rounded-md bg-action px-5 py-3 font-semibold text-shop">Text Matt at {site.phone}</a>
            <a href={"mailto:" + site.email} className="block scroll-my-24 py-3 font-semibold text-rust underline [overflow-wrap:anywhere]">{site.email}</a>
          </div>
        </div>
      </PageHeader>

      <section id="request-call" aria-labelledby="call-heading" className="scroll-mt-24 pb-12">
        <Container>
          <div className="grid items-center gap-6 rounded-lg bg-[#101f36] p-6 text-white sm:p-9 lg:grid-cols-[3fr_2fr]">
            <div>
              <h2 id="call-heading" className="font-display text-3xl font-bold">Request a 30-minute call</h2>
              <p className="mt-3 max-w-xl leading-relaxed">Tell Matt which jobs you want to book and when you’re free. Edit the message before sending. Your call is scheduled once you and Matt agree on a time.</p>
              <p className="mt-3 text-sm text-[#c8dbe8]">No audit required. You can also get the free audit without a call.</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <a className="inline-flex min-h-12 items-center rounded-md bg-action px-5 font-bold text-shop" href={"mailto:" + site.email + "?subject=30-minute%20call%20request&body=" + callDraft}>Request by email</a>
              <a className="inline-flex min-h-12 items-center font-bold text-[#ffad7a] underline underline-offset-4" href={site.smsHref.split("&body=")[0] + "&body=" + callDraft}>Request by text</a>
            </div>
          </div>
        </Container>
      </section>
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
                "mt-6 inline-flex min-h-11 scroll-my-24 items-center gap-2 font-semibold text-rust underline-offset-4 hover:text-shop hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rust";
              return (
                <div
                  key={option.title}
                  className={`flex h-full flex-col rounded-xl border p-7 sm:p-8 ${
                    option.primary
                      ? "border-rule bg-wash"
                      : "glass-card"
                  }`}
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-paper text-rust">
                    <option.icon className="h-6 w-6" />
                  </span>
                  <h2 className="mt-5 font-display text-2xl font-bold text-shop">
                    {option.title}
                  </h2>
                  <p className="mt-3 flex-1 leading-relaxed text-copy">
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
          <div className="mx-auto max-w-3xl rounded-xl border border-rule bg-white p-7 sm:p-10">
            <Eyebrow>What happens next</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-bold text-shop">
              What we’ll discuss
            </h2>
            <div className="mt-6 grid gap-6 text-copy sm:grid-cols-3">
              {[
                ["01", "We learn your market", "Your shop, service area, best jobs and current lead sources."],
                ["02", "We find the gaps", "Visibility, conversion and tracking problems that are holding the shop back."],
                ["03", "You get a clear next step", "What to fix first, whether or not you decide to work with us."],
              ].map(([number, title, body]) => (
                <div key={number}>
                  <p className="font-display text-sm font-bold text-rust">{number}</p>
                  <h3 className="mt-2 font-display text-lg font-bold text-shop">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed">{body}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 border-t border-rule pt-6 text-sm text-copy">
              Prefer to look around first? Read how the{" "}
              <Link href="/framework" className="scroll-my-24 font-semibold text-rust underline underline-offset-4 hover:text-shop focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rust">
                Auto Glass Marketing Framework
              </Link>{" "}
              works, then come back when you are ready.
            </p>
          </div>
        </Container>
      </section>
    </ContactFocus>
  );
}
