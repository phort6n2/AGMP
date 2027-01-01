import {
  IconArrow,
  IconCheck,
  IconMap,
  IconPhone,
  IconSearch,
  IconTarget,
} from "./Icons";

const channels = [
  { icon: IconMap, label: "Google Maps", detail: "High-intent local searches" },
  { icon: IconTarget, label: "Google Ads", detail: "Ready-to-book drivers" },
  { icon: IconSearch, label: "Organic + AI", detail: "Search results and AI answers" },
];

export function MarketingJobFlow() {
  return (
    <div className="glass-card mx-auto w-full max-w-xl rounded-xl p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3 border-b border-rule pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rust">
            The tracking flow
          </p>
          <p className="mt-1 text-sm text-copy">
            Every channel should produce a source you can inspect.
          </p>
        </div>
        <span className="rounded-full border border-signal/25 bg-signal/10 px-3 py-1 text-xs font-semibold text-emerald-800">
          Built for glass shops
        </span>
      </div>

      <div className="mt-5 space-y-3">
        {channels.map((channel) => (
          <div
            key={channel.label}
            className="flex items-center gap-3 rounded-2xl border border-rule bg-wash p-3.5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-wash text-rust">
              <channel.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-shop">{channel.label}</p>
              <p className="text-xs text-copy">{channel.detail}</p>
            </div>
            <IconArrow className="ml-auto h-4 w-4 shrink-0 text-rust" />
          </div>
        ))}
      </div>

      <div className="my-3 flex justify-center" aria-hidden="true">
        <div className="h-5 w-px bg-rule" />
      </div>

      <div className="rounded-2xl border border-rule bg-wash p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-rust">
            <IconPhone className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-lg font-bold text-shop">
              Qualified call or form
            </p>
            <p className="text-xs text-copy">
              Attributed to the marketing source that created the opportunity.
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-copy">
          {["Windshield replacement", "Chip repair", "ADAS calibration", "Fleet glass"].map(
            (job) => (
              <span key={job} className="flex items-center gap-1.5">
                <IconCheck className="h-3.5 w-3.5 text-emerald-800" />
                {job}
              </span>
            ),
          )}
        </div>
      </div>

      <p className="mt-4 text-center text-sm leading-relaxed text-copy">
        Shop-recorded bookings and revenue are added only when the shop&apos;s
        records support them.
      </p>
    </div>
  );
}
