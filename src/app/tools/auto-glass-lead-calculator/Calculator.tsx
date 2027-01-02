"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { calculate, budgetExample, example, type ShopInputs } from "@/lib/lead-calculator";

const fields = [
  ["spend", "Ad spend", "decimal"],
  ["leads", "Qualified leads", "numeric"],
  ["booked", "Booked jobs", "numeric"],
] as const;

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
function money(value: number | null) {
  if (value === null) return "—";
  return value > 0 && value < 0.01 ? "< $0.01" : dollars.format(value);
}

function percent(rate: number | null) {
  if (rate === null) return "—";
  if (rate > 0 && rate < 0.001) return "< 0.1%";
  if (rate < 1 && rate > 0.999) return "> 99.9%";
  return new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 }).format(
    rate,
  );
}

export default function Calculator() {
  return <Suspense fallback={<Inputs initial={example} />}><SelectedExample /></Suspense>;
}

function SelectedExample() {
  const budget = useSearchParams().get("example") === "ad-budget";
  return <Inputs key={budget ? "budget" : "standard"} initial={budget ? budgetExample : example} />;
}

function Inputs({ initial }: { initial: ShopInputs }) {
  const [values, setValues] = useState<ShopInputs>(initial);
  const [first, setFirst] = useState<ShopInputs | null>(null);
  const baseline = first && calculate(first);
  const result = calculate(values);
  const cost = money(result.perJob ?? null);
  const isExample = fields.every(([key]) => values[key] === initial[key]);

  return (
    <section
      className="jobCalc"
      aria-label="Cost per booked job calculator"
      data-clarity-mask="true"
    >
      <div className="jobInputs">
        <div className="jobHeading">
          <h2>{first ? "Campaign B" : isExample ? (initial === budgetExample ? "Ad budget example" : "Example month") : "Your numbers"}</h2>
          <button
            type="button"
            onClick={() => {
              setFirst(null);
              setValues(initial);
            }}
          >
            Reset example
          </button>
        </div>
        <p>
          {first
            ? "Campaign A stays fixed below. Change the inputs here to compare a second campaign."
            : "Use one month and one ad campaign. Replace the sample numbers with yours."}
        </p>
        {fields.map(([key, label, mode]) => (
          <label key={key}>
            <span>
              {label}
              {key === "spend" && <small> (USD)</small>}
            </span>
            <input
              inputMode={mode}
              autoComplete="off"
              maxLength={18}
              value={values[key]}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => setValues({ ...values, [key]: event.target.value })}
              aria-invalid={result.field === key}
              aria-describedby={result.field === key ? "job-error" : undefined}
            />
          </label>
        ))}
        {result.error && (
          <p id="job-error" role="alert">
            {result.error}
          </p>
        )}
      </div>

      <div className="jobResults" role="status" aria-atomic="true">
        <h2>Ad cost per booked job</h2>
          <small>Ad spend only. Fees and job costs are separate.</small>
        <strong className={cost.length > 9 ? "longCost" : undefined}>{cost}</strong>
        <dl>
          <div>
            <dt>Cost per lead</dt>
            <dd>{money(result.perLead ?? null)}</dd>
          </div>
          <div>
            <dt>Booking rate</dt>
            <dd>{percent(result.rate ?? null)}</dd>
          </div>
        </dl>
        <div className="jobMeter" aria-hidden="true">
          <div style={{ width: (result.rate ?? 0) * 100 + "%" }} />
        </div>
        <p>
          {result.error ? (
            "Check your inputs to see the breakdown."
          ) : result.rate === null ? (
            "No leads yet. Cost per lead and booking rate need at least one lead."
          ) : result.next === null ? (
            "Every lead booked. Compare your cost per job with another month or service."
          ) : result.booked === 0 ? (
            <>
              No booked jobs yet. Your first booking would cost <b>{money(result.next)}</b> in ads.
            </>
          ) : (
            <>
              Book one more of these leads at the same spend and your ad cost per job would be{" "}
              <b>{money(result.next)}</b>.
            </>
          )}
        </p>
      </div>
      <div className="jobCompare">
        <button
          type="button"
          aria-expanded={!!first}
          disabled={!first && !!result.error}
          onClick={() => setFirst(first ? null : values)}
        >
          {first ? "Close comparison" : "Compare two campaigns"}
        </button>
        {first && baseline && (
          <table>
            <caption>
              Change the inputs above to update B. A keeps your first set of numbers.
            </caption>
            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col">A</th>
                <th scope="col">B</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Spend ($)", first.spend, values.spend],
                ["Leads", first.leads, values.leads],
                ["Bookings", first.booked, values.booked],
                ["Cost per lead", money(baseline.perLead ?? null), money(result.perLead ?? null)],
                ["Booking rate", percent(baseline.rate ?? null), percent(result.rate ?? null)],
                ["Cost per job", money(baseline.perJob ?? null), money(result.perJob ?? null)],
              ].map(([label, a, b]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{a}</td>
                  <td>{result.error ? "—" : b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
