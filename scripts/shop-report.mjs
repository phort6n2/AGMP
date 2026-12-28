// Compare two equal-length periods of AGMP totals offline. See docs/shop-report.md.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const metrics = ["impressions", "clicks", "position", "visits", "leads"];
function readPeriod(period) {
  if (!period || Object.keys(period).length !== metrics.length) throw Error("Expected aggregate metrics only");
  for (const key of metrics) {
    const v = period[key];
    if (v === null) continue;
    if (key === "position" ? !Number.isFinite(v) || v < 1 : !Number.isSafeInteger(v) || v < 0)
      throw Error("Invalid metric: " + key);
  }
  const { clicks, impressions } = period;
  if (clicks !== null && impressions !== null && clicks > impressions) throw Error("Check search totals");
  return { ...period, ctr: impressions && clicks !== null ? 100 * clicks / impressions : null };
}

export function compare(pair) {
  if (!Array.isArray(pair) || pair.length !== 2) throw Error("Supply two periods");
  const [before, after] = pair.map(readPeriod);
  return [...metrics, "ctr"].map(metric => {
    const previous = before[metric], current = after[metric];
    const delta = previous === null || current === null ? null : current - previous;
    return { metric, previous, current, delta };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const rows = compare(JSON.parse(readFileSync(0, "utf8")));
    const display = n => n === null ? "—" : Number(n.toFixed(2));
    console.table(rows.map(({ metric, previous, current, delta }) => ({
      metric, previous: display(previous), current: display(current), change: display(delta),
    })));
  } catch {
    console.error("Expected two aggregate periods. See docs/shop-report.md.");
    process.exitCode = 1;
  }
}
