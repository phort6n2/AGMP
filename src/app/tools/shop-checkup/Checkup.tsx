"use client";

import { useState } from "react";
import Link from "next/link";
import { calculator } from "@/lib/shop-paths";
import { summarizeChecks, type Answer } from "./results";

const checks = [
  [
    "Can a driver reach your shop number in one tap?",
    "Open a service page on your phone. Put a tap-to-call number within thumb reach and check it points to the line your team answers.",
    "/services/web-design",
    "Check the mobile website",
  ],
  [
    "Can a driver send a photo, vehicle details and ZIP code from a phone?",
    "On your phone, open the quote form for a broken passenger window. Look for year, make, model, which door, ZIP code and an optional photo. Stop before uploading or sending anything. Add any missing prompts and keep the phone number visible.",
    "/blog/auto-glass-website-that-books-jobs#quote-test",
    "Walk through a passenger window quote",
  ],
  [
    "Does each quote request have someone responsible for calling back?",
    "Choose one person per shift to check missed calls and quote forms. Have them record the outcome before handing off.",
    "/platform",
    "See the lead inbox",
  ],
  [
    "Do drivers know which jobs require a shop visit?",
    "Label each service as mobile, in-shop or both. Explain where calibration takes place before the driver asks for a quote.",
    "/blog/mobile-auto-glass-marketing",
    "Explain where your van travels",
  ],
  [
    "Are your phone, hours and service area correct on Maps?",
    "Compare your Google listing with your website. Fix conflicting numbers, holiday hours and towns you no longer serve.",
    "/audit",
    "Get my free Maps audit",
  ],
  [
    "Can you find your listing on Windshield Repair HQ?",
    "Look up your city and confirm that your listing points to your current website and number.",
    "/services/directory",
    "Check the directory",
  ],
  [
    "Can you tell what you paid for each booked job from ads?",
    "If you don’t run ads, choose N/A. Otherwise, pick one month and count the jobs booked from that month’s leads. Divide ad spend by bookings only if at least one job was booked. With zero bookings, cost per booked job is undefined.",
    calculator,
    "Open the calculator",
  ],
] as const;

export default function Checkup() {
  const [answers, setAnswers] = useState<Partial<Record<number, Answer>>>({});
  const { answered, checked, skipped, gaps, title, message } = summarizeChecks(checks, answers);
  const next = gaps[0];
  return (
    <section className="shop-guide" data-no-reveal id="questions">
      <div className="sg-wrap">
        <div className="sg-label">Shop self-check</div>
        <h2>Follow a driver’s next steps</h2>
        <p>
          Work down the list. Your first suggested fix updates as you answer. No contact information
          required.
        </p>
        <noscript>
          Use the checklist below and open each tip for a manual review. Turn on JavaScript for a
          personalized list.
        </noscript>
        <div className="check-grid" data-clarity-mask="true">
          <div>
            <a className="check-jump" href="#action-list">
              Jump to my action list ↓
            </a>
            {checks.map(([question, tip], i) => (
              <div key={question} className="check-line">
                <fieldset>
                  <legend>
                    {i + 1}. {question}
                  </legend>
                  {([
                    ["yes", "Yes"],
                    ["fix", "Needs work"],
                    ["skip", "N/A"],
                  ] as const).map(([key, label]) => (
                    <label key={key}>
                      <input
                        type="radio"
                        name={"check-" + i}
                        checked={answers[i] === key}
                        onChange={() => setAnswers({ ...answers, [i]: key })}
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
                <details>
                  <summary>How to check</summary>
                  <p>{tip}</p>
                </details>
              </div>
            ))}
          </div>
          <aside id="action-list" className="sg-note">
            <div role="status" aria-atomic="true">
              <div className="sg-label">
                {answered} of {checks.length} answered
                {skipped > 0 && ` · ${checked} checked · ${skipped} skipped`}
              </div>
              <h3>{title}</h3>
              <p>{next ? next[1] : message}</p>
            </div>
            {next && (
              <Link className="sg-button my-4" href={next[2]}>{next[3]} →</Link>
            )}
            <div className="sg-links">
              {gaps.length > 1 && <strong>Other fixes</strong>}
              {gaps.slice(1).map(([, , href, label]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
              {!next && <Link href="/services">Compare marketing services</Link>}
            </div>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                document.querySelector<HTMLInputElement>('input[name="check-0"]')?.focus();
              }}
            >
              Start over
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
