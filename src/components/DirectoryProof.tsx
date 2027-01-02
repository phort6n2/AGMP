import { Container, Eyebrow } from "./ui";
import { IconArrow, IconCheck } from "./Icons";
import { Mockup } from "./Mockups";
import { directoryLink } from "@/lib/shop-paths";
import { site } from "@/lib/site";
import { servicesContent } from "@/lib/services-content";

export type DirectoryProofCopy = {
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
};

/**
 * Uses the real directory AGMP operates (Windshield Repair HQ) as proof a
 * skeptical owner can check for themselves. No shop counts or traffic
 * figures: only what the directory visibly shows.
 */
export function DirectoryProof({
  placement,
  copy = servicesContent.directory.proof!,
}: {
  placement: "reviews-proof" | "directory-proof";
  copy?: DirectoryProofCopy;
}) {
  return (
    <section className="bg-[#fcfaf5] py-14 sm:py-20">
      <Container>
        <div className="rounded-3xl border border-[#101f36]/15 bg-white p-4 sm:p-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center [&_figure>div]:bg-[#101f36] [&_figure>div]:text-white [&_figcaption]:text-ink-500">
            <div>
              <Eyebrow>{copy.eyebrow}</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-balance text-[#101f36] sm:text-4xl">
                {copy.title}
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-500">
                {copy.body}
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {copy.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-[#293c55]">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ffede3] text-[#9f3b0c]">
                      <IconCheck className="h-3.5 w-3.5" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <a
                href={directoryLink("/", placement)}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-8 inline-flex items-center gap-2 rounded-[7px] bg-[#ff783b] px-5 py-3.5 text-sm font-bold text-[#101f36] transition-colors hover:bg-[#ff945e]"
              >
                Visit {site.directory.name}
                <IconArrow className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
              </a>
            </div>

            <Mockup
              kind="partnerListing"
              caption="Illustrative layout of a Partner listing on a city page."
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
