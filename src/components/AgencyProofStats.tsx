import "server-only";

import { Container, Button } from "./ui";
import styles from "./AgencyProofStats.module.css";
import { AGENCY_STATS_READY, readAgencyStats, snapshotDate, snapshotMonth } from "@/lib/agency-stats-display";

const formatCount = new Intl.NumberFormat("en-US");

/** The homepage only receives the last eligible month and approved figures. */
export async function AgencyProofStats() {
  // A disabled rollout must leave the homepage unchanged, including the CTA.
  if (!AGENCY_STATS_READY) return null;

  const snapshot = await readAgencyStats(AGENCY_STATS_READY, () => process.env.AGENCY_LEAD_SECRET);

  return (
    <section className={`${styles.root} py-12 sm:py-16`} aria-labelledby="agency-proof-heading">
      <Container className={styles.container}>
        <div className={`${styles.panel} rounded-3xl border border-white/10 bg-ink-850 px-6 py-8 sm:p-10`}>
          <div className="grid gap-7 lg:grid-cols-[1fr_1.15fr] lg:items-start">
            <div>
              <h2 id="agency-proof-heading" className="font-display text-3xl font-bold leading-tight text-white">
                Monthly results across participating auto glass shops
              </h2>
              <p className="mt-3 max-w-lg leading-relaxed text-ink-200">
                Each figure covers a group of shops. We keep individual shop results private.
              </p>
              <div className="mt-6">
                <Button href="/audit" variant="outline" className={styles.cta} withArrow>Get your free audit</Button>
              </div>
            </div>
            {snapshot ? (
              <div>
                <p className="text-sm font-semibold text-ink-100">
                  {snapshotMonth(snapshot.month)}
                </p>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  {snapshot.leadsDelivered !== undefined && (
                    <div className={`${styles.card} rounded-2xl border border-white/10 bg-ink-900 p-5`}>
                      <dt className={`${styles.metricLabel} font-semibold text-ink-100`}>Leads delivered</dt>
                      <dd className={`${styles.metricValue} mt-2 break-words font-display text-3xl font-extrabold tabular-nums text-glass-200`}>
                        {formatCount.format(snapshot.leadsDelivered)}
                      </dd>
                      <dd className={`${styles.metricText} mt-2 text-sm leading-relaxed text-ink-200`}>
                        Quote forms, calls and texts, counted once per person per shop per day.
                      </dd>
                    </div>
                  )}
                  {snapshot.callsTracked !== undefined && (
                    <div className={`${styles.card} rounded-2xl border border-white/10 bg-ink-900 p-5`}>
                      <dt className={`${styles.metricLabel} font-semibold text-ink-100`}>Calls tracked</dt>
                      <dd className={`${styles.metricValue} mt-2 break-words font-display text-3xl font-extrabold tabular-nums text-glass-200`}>
                        {formatCount.format(snapshot.callsTracked)}
                      </dd>
                      <dd className={`${styles.metricText} mt-2 text-sm leading-relaxed text-ink-200`}>
                        Calls to tracked shop numbers, answered or unanswered.
                      </dd>
                    </div>
                  )}
                </dl>
                {snapshot.leadsDelivered !== undefined && snapshot.callsTracked !== undefined && (
                  <p className="mt-4 text-sm text-ink-200">
                    A tracked call can also count as a lead. Adding these figures could count the same inquiry twice.
                  </p>
                )}
                <p className="mt-4 text-sm text-ink-200">
                  Shop-local calendar month. As of {snapshotDate(snapshot.asOf)} (Mountain time).
                  Only figures meeting our privacy threshold are shown.
                </p>
              </div>
            ) : (
              <div className={`${styles.card} rounded-2xl border border-white/10 bg-ink-900 p-6`}>
                <h3 className="font-display text-lg font-bold text-white">Monthly agency results</h3>
                <p className="mt-2 leading-relaxed text-ink-200">
                  Only combined results from enough participating shops are published.
                </p>
                <p className="mt-4 text-sm text-ink-200">
                  Monthly figures are currently unavailable.
                </p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
