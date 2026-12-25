import { Container, Eyebrow } from "./ui";
import { IconSparkle, IconCheck } from "./Icons";
import { MyWebAuditWidget } from "./MyWebAuditWidget";

// Inline AI Visibility widget key from MyWebAudit. Set this once the inline
// (non-modal) widget is created and the block below goes live automatically.
const INLINE_AV_KEY = "9ac9e4";

export type AiVisibilityCopy = {
  title: string;
  body: string;
  points: string[];
  surfaces: { name: string; desc: string }[];
};

export function AiVisibility({ copy, anchor, showAudit = true }: { copy: AiVisibilityCopy; anchor?: string; showAudit?: boolean }) {
  return (
    <section id={anchor} className="scroll-mt-28 bg-white py-14 sm:py-20">
      <Container className="relative">
        <div className="rounded-3xl border border-[#101f36]/15 bg-[#fcfaf5] p-4 sm:p-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
            {/* Left: pitch */}
            <div>
              <Eyebrow>Included in Local SEO</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-balance text-[#101f36] sm:text-4xl">
                {copy.title}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ink-500">
                {copy.body}
              </p>
              <ul className="mt-6 space-y-3">
                {copy.points.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ffede3] text-[#9f3b0c]">
                      <IconCheck className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[#293c55]">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: mock AI answer card */}
            <div className="relative">
              <div className="rounded-2xl border border-white/10 bg-[#101f36] p-3 sm:p-5 shadow-card">
                {/* user query */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-glass-500/20 px-4 py-2.5 text-sm text-ink-100">
                    Where can I get my windshield replaced near me?
                  </div>
                </div>
                {/* AI answer */}
                <div className="mt-4 flex gap-1.5 sm:gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-glass-400 to-glass-600 text-white">
                    <IconSparkle className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <div className="rounded-2xl rounded-tl-sm border border-white/15 bg-white/5 px-4 py-3 text-sm leading-relaxed text-ink-200">
                      For windshield replacement in your area, one option is{" "}
                      <span className="font-semibold text-white">
                        your shop
                      </span>
                      . They replace windshields, take quote requests with a
                      photo of the damage, and show their Google reviews.{" "}
                      <span className="text-glass-300">
                        Would you like their number?
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 pl-1 text-[11px] font-medium uppercase tracking-wide text-ink-200">
                      <IconSparkle className="h-3 w-3 text-glass-300" />
                      AI-generated answer
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-ink-500">
                Illustrative. No one controls what an AI assistant says; we track how often it names you.
              </p>
            </div>
          </div>

          {/* Surfaces row */}
          <div className="mt-10 border-t border-[#101f36]/15 pt-8">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">
              Where drivers ask
            </p>
            <div className="mx-auto mt-6 grid max-w-2xl gap-3 sm:grid-cols-2">
              {copy.surfaces.map((s) => (
                <div
                  key={s.name}
                  className="rounded-2xl border border-[#101f36]/10 bg-white p-4 text-center"
                >
                  <div className="font-display text-base font-bold text-[#101f36]">
                    {s.name}
                  </div>
                  <div className="mt-1 text-xs leading-relaxed text-ink-500">
                    {s.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Inline AI Visibility check: appears once INLINE_AV_KEY is set.
            Reserved here so it drops in the moment the MWA key is available. */}
        {showAudit && INLINE_AV_KEY && (
          <>
            <div className="mx-auto mt-12 max-w-2xl text-center">
              <Eyebrow>Free AI visibility check</Eyebrow>
              <h3 className="mt-3 font-display text-2xl font-bold text-[#101f36] sm:text-3xl">
                See what AI says about your shop{" "}
                <span className="text-gradient">today</span>
              </h3>
              <p className="mt-3 text-ink-500">
                Run a free check to see what ChatGPT and Google&apos;s AI
                answers say about your shop today.
              </p>
            </div>
            <div className="mx-auto mt-8 max-w-xl">
              <MyWebAuditWidget
                widgetKey={INLINE_AV_KEY}
                badge="Free check"
                loadingLabel="Loading your AI visibility check…"
                minHeight={300}
              />
            </div>
          </>
        )}
      </Container>
    </section>
  );
}
