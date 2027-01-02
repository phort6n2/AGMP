"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { site } from "@/lib/site";

const jobs = new Map([
  ["windshield-adas", { label: "windshield replacements with calibration", keyword: "windshield replacement with calibration" }],
  ["insurance-replacement", { label: "insurance replacements", keyword: "windshield replacement through insurance" }],
  ["mobile-repair", { label: "mobile repairs closer to home", keyword: "mobile chip repair" }],
  ["door-back-glass", { label: "door and back glass", keyword: "car door glass replacement" }],
  ["job-mix", { label: "a better mix of jobs", keyword: "" }],
]);

function useJob() {
  return jobs.get(useSearchParams().get("job") ?? "");
}

export function KeywordHint() {
  const job = useJob();
  if (!job) return <>For the primary keyword, try “windshield replacement” or the service you want to book.</>;
  return job.keyword
    ? <>For the primary keyword, try “{job.keyword}” or enter your own search.</>
    : <>For the primary keyword, choose one service you want more of this month.</>;
}

export function AuditEmail({ label }: { label?: string }) {
  const subject = "Free shop audit request" + (label ? " — " + label : "");
  return (
    <a href={"mailto:" + site.email + "?subject=" + encodeURIComponent(subject)}
      className="inline-flex min-h-11 items-center rounded-sm font-semibold text-rust underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust">
      Email Matt for a free audit
    </a>
  );
}

export function AuditPriority({ message = false, email = false }: { message?: boolean; email?: boolean }) {
  const job = useJob()?.label;
  if (email) return <AuditEmail label={job} />;
  if (message) {
    const draft = job
      ? site.smsHref.split("&body=")[0] + "&body=" + encodeURIComponent(
          `Hi Matt, I’d like help with ${job}. My shop and city are `,
        )
      : site.smsHref;
    return <a className="inline-flex min-h-11 items-center font-semibold text-rust underline underline-offset-4" href={draft}>Text Matt</a>;
  }
  return job ? (
    <p className="mt-4 border-l-4 border-action pl-3 text-base">
      <strong>Your priority</strong> · {job}{" "}
      <Link href="/#jobs" className="inline-block font-semibold text-rust underline">Change job</Link>
    </p>
  ) : null;
}
