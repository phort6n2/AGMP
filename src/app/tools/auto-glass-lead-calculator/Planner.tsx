"use client";

import Link from "next/link";
import { useState } from "react";
import { callHref } from "@/lib/call-topics";
import { planBudget, samplePlan } from "@/lib/ad-plan";

const fields = [
  ["slots", "Open appointments"],
  ["completion", "Bookings completed (%)"],
  ["contribution", "Left per job after direct costs ($)"],
  ["keep", "Keep for overhead and profit per job ($)"],
  ["fees", "Monthly fees and setup costs ($)"],
] as const;

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function Planner() {
  const [values, setValues] = useState(samplePlan);
  const plan = planBudget(values);
  return (
    <section className="jobCalc mt-6 scroll-mt-24" id="plan" data-clarity-mask="true" aria-label="Monthly ad planner">
      <div className="jobInputs">
        <div className="jobHeading">
          <h2>Plan a month of ads</h2>
          <button type="button" onClick={() => setValues(samplePlan)}>Reset plan</button>
        </div>
        <p>Replace the sample numbers for one job type. Subtract glass, labor, travel and calibration from the price to find what’s left.</p>
        {fields.map(([key, label]) => (
          <label key={key}>
            <span>{label}</span>
            <input type="text" inputMode={key === "slots" || key === "completion" ? "numeric" : "decimal"}
              autoComplete="off" value={values[key]}
              onChange={event => setValues({ ...values, [key]: event.target.value })} />
          </label>
        ))}
      </div>
      <div className="rounded-2xl bg-[#101f36] text-white">
        <h2>Monthly ad spend ceiling</h2>
        <div role="status" aria-atomic="true" className="my-5">
          {"error" in plan ? <p>{plan.error}</p> : <>
            <strong className="block break-words text-4xl text-[#ffad7a]">{money.format(plan.ceiling)}</strong>
            {plan.ceiling > 0 ? (
              <p className="mt-3">Based on {plan.expected} expected completions. With one fewer completed job, the ceiling falls to {money.format(plan.lower)}.</p>
            ) : <p className="mt-3">These numbers leave no room for ads. Check your costs and available slots before spending.</p>}
          </>}
        </div>
        <p className="border-t border-white/25 pt-5 text-base text-[#dcecf6]">This estimate assumes ads fill every open slot. Multiply expected completions by what’s left after your reserve, then subtract fees once. Check actual completed jobs before increasing spend.</p>
        <Link className="mt-6 inline-block rounded-lg bg-action px-5 py-3 font-bold text-shop" href={callHref("budget")}>Discuss my budget →</Link>
        <p className="mt-3 text-sm">Your draft won’t include these numbers.</p>
      </div>
    </section>
  );
}
