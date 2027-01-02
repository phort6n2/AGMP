import { Container, Eyebrow } from "./ui";
import { IconCheck, IconBolt, IconPhone, IconLayout } from "./Icons";

const comparison = [
  {
    label: "Your website",
    tone: "muted" as const,
    points: [
      "Speaks to everyone: drivers, fleets, job seekers",
      "Many paths: services, about, reviews, contact",
      "Built to inform and to rank in search",
      "Stays exactly as it is",
    ],
  },
  {
    label: "Your ad landing page",
    tone: "accent" as const,
    points: [
      "Speaks to one driver who needs glass work today",
      "One path: call now or request a quote",
      "Built to convert a paid click, nothing else",
      "We build it, host it, and keep improving it",
    ],
  },
];

const included = [
  {
    icon: IconLayout,
    title: "We build it",
    body: "A separate page for your ad traffic, written for auto glass, with your tracking number, your photos and your real Google reviews.",
  },
  {
    icon: IconBolt,
    title: "We host it",
    body: "Nothing to install, no plugin, no work for you. It lives at its own address, entirely separate from your site.",
  },
  {
    icon: IconPhone,
    title: "We keep improving it",
    body: "We keep reworking it as we learn what earns the call, and we check that your ads point at it.",
  },
];

/**
 * Explains the landing page included with Google Ads management: the piece
 * shop owners consistently don't realize is part of the service. The
 * website-vs-landing-page comparison is the distinction that otherwise has to
 * be explained in every sales conversation.
 */
export function AdsLandingPage() {
  return (
    <section className="bg-[#fcfaf5] py-14 sm:py-20">
      <Container className="relative">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>Included with Google Ads</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-balance text-[#101f36] sm:text-4xl">
            You also get a landing page{" "}
            <span className="text-gradient">built to convert</span>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-500">
            Ads sent to a homepage give a driver ten things to look at. We build
            you a separate page with two: call you, or send a quote request with
            a photo of the damage. We host it and keep improving it, and it comes
            with Google Ads management.
          </p>
        </div>

        {/* website vs landing page */}
        <div className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-2">
          {comparison.map((col) => (
            <div
              key={col.label}
              className={`rounded-2xl border p-6 sm:p-7 ${
                col.tone === "accent"
                  ? "border-[#101f36] bg-[#101f36]"
                  : "border-[#101f36]/15 bg-white"
              }`}
            >
              <h3
                className={`font-display text-lg font-bold ${
                  col.tone === "accent" ? "text-white" : "text-[#101f36]"
                }`}
              >
                {col.label}
              </h3>
              <ul className="mt-4 space-y-3">
                {col.points.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <span
                      className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                        col.tone === "accent" ? "bg-[#ff783b]" : "bg-ink-500"
                      }`}
                    />
                    <span
                      className={`text-sm leading-relaxed ${
                        col.tone === "accent" ? "text-ink-100" : "text-ink-500"
                      }`}
                    >
                      {p}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-ink-500">
          Both work together. Your website keeps doing its job, and the landing
          page does this one.
        </p>

        {/* what's included */}
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {included.map((i) => (
            <div key={i.title} className="border-t border-[#101f36]/15 pt-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffede3] text-[#101f36]">
                <i.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-[#101f36]">
                {i.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">
                {i.body}
              </p>
            </div>
          ))}
        </div>

        {/* the quality score angle: a real, checkable mechanic */}
        <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-[#101f36]/15 bg-white p-6 sm:p-7">
          <div className="flex gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ffede3] text-[#9f3b0c]">
              <IconCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-[#101f36]">
                Does the page match the search?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#293c55]">
                If a driver searches for mobile repair, show the towns you cover and how to request a visit.{" "}
                <a className="font-semibold underline" href="https://support.google.com/google-ads/answer/6167118?hl=en">Google’s Quality Score</a>{" "}
                helps diagnose landing page experience, ad relevance and expected click rate. Google doesn’t use the score itself in the auction.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
