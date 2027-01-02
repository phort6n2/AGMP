export function RankVisual({
  rank,
  total,
  city,
  shop,
}: {
  rank?: number;
  total?: number;
  city?: string;
  shop?: string;
}) {
  const heading = city ? `Directory position in ${city}` : "Directory position";
  const position = rank === undefined ? "Position unavailable" : `#${rank}`;
  const count =
    rank !== undefined && total !== undefined
      ? `of ${total} ${total === 1 ? "listing" : "listings"}`
      : undefined;
  const caption =
    rank === undefined ? undefined : "This directory position was supplied by Windshield Repair HQ.";

  return (
    <div className="glass-card min-w-0 max-lg:order-first rounded-xl p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-copy [overflow-wrap:anywhere]">
        {heading}
      </p>

      {shop && (
        <p className="mt-2 text-sm font-semibold text-shop [overflow-wrap:anywhere]">{shop}</p>
      )}
      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border border-rule bg-wash px-4 py-3">
        <svg width="48" height="36" viewBox="0 0 48 36" className="self-center" aria-hidden="true">
          <path fill="#101f36" d="M0 0h48v36H0z"/><path stroke="#85adc8" strokeWidth="3" d="M6 7h5m4 0h25M6 29h5m4 0h20"/>
          <path stroke="#ff783b" strokeWidth="5" d="M4 18h39"/>
        </svg>
        <p className="text-4xl font-bold text-shop">{position}</p>
        {count && <p className="text-sm text-copy">{count}</p>}
      </div>

      {caption && (
        <p className="mt-5 border-t border-rule pt-4 text-sm leading-relaxed text-copy">
          {caption} Google Maps rankings are measured separately.
        </p>
      )}
    </div>
  );
}
