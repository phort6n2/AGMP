"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { site } from "@/lib/site";

const jobs = new Map([
  ["windshield-adas", "windshield replacements with calibration"],
  ["insurance-replacement", "insurance replacements"],
  ["mobile-repair", "mobile repairs closer to home"],
  ["door-back-glass", "door and back glass"],
  ["job-mix", "a better mix of jobs"],
]);

export function AuditPriority({ message = false }: { message?: boolean }) {
  const params = useSearchParams();
  const job = jobs.get(params.get("job") ?? "");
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
