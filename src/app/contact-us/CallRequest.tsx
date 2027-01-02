"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { callTopic } from "@/lib/call-topics";
import { site } from "@/lib/site";

export function CallRequest() {
  return <Suspense fallback={<Draft />}><SelectedDraft /></Suspense>;
}

function SelectedDraft() {
  return <Draft topic={useSearchParams().get("topic")} />;
}

function Draft({ topic = null }: { topic?: string | null }) {
  const choice = callTopic(topic);
  const subject = choice ? " about " + choice[0] : "";
  const callDraft = encodeURIComponent([
  "Hi Matt, I’d like to request a 30-minute call" + subject + ".",
  "Shop and city: ",
  "Jobs we want more of: ",
  (choice?.[1] ?? "Our main marketing question") + ": ",
  "Preferred time and time zone: ",
  "Best callback number: ",
].join("\r\n"));

  return (
          <div className="grid items-center gap-6 rounded-lg bg-[#101f36] p-6 text-white sm:p-9 lg:grid-cols-[3fr_2fr]">
            <div>
              <h2 id="call-heading" className="font-display text-3xl font-bold">Request a 30-minute call{subject}</h2>
              <p className="mt-3 max-w-xl leading-relaxed">Tell Matt which jobs you want to book and when you’re free. Edit the message before sending. Your call is scheduled once you and Matt agree on a time.</p>
              <p className="mt-3 text-sm text-[#c8dbe8]">No audit required. You can also get the free audit without a call.</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <a className="inline-flex min-h-12 items-center rounded-md bg-action px-5 font-bold text-shop" href={"mailto:" + site.email + "?subject=30-minute%20call%20request" + encodeURIComponent(subject) + "&body=" + callDraft}>Request by email</a>
              <a className="inline-flex min-h-12 items-center font-bold text-[#ffad7a] underline underline-offset-4" href={site.smsHref.split("&body=")[0] + "&body=" + callDraft}>Request by text</a>
            </div>
          </div>
  );
}
