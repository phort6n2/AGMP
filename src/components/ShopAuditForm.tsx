"use client";
import { useRef, useState } from "react";
import { eventContext, firstTouch, STORAGE_KEY } from "@/lib/lead-attribution";

export function ShopAuditForm({email}: {email:string}) {
  const [state,setState] = useState<"ready"|"pending"|"accepted"|"review"|"error">("ready");
  const submitting = useRef(false);
  const contact = "mailto:"+email+"?subject=Free%20shop%20audit";
  const busy = state === "pending";
  return <div className="rounded-xl border border-[#d6d9df] bg-white p-5 shadow-lg sm:p-8" data-clarity-mask="true">
    {state === "accepted" || state === "review" ? <div role="status">
      <h2 className="font-display text-3xl font-bold">Request received</h2>
      <p className="mt-3">{state === "accepted" ? "Your Google Business Profile audit request is in. Watch your inbox for the next steps." : "We have your shop details on file. We couldn’t confirm a new report. Please email us to check its status."}</p>
      <a href={contact} className="mt-4 inline-block font-semibold text-[#a44012] underline">Email the audit team</a>
    </div> : <>
      <h2 className="font-display text-2xl font-bold">Your free shop audit</h2>
      <p className="mt-2 text-[#435166]">Use the name on your Google listing.</p>
      <noscript><style>{'#shop-audit { display:none }'}</style>Please use the email link below to request your audit.</noscript>
      <form id="shop-audit" method="post" action="/api/shop-audit" className="mt-5 grid gap-4" onSubmit={async e => {
        e.preventDefault();
        if (submitting.current) return;
        submitting.current = true;
        const fields = Object.fromEntries(new FormData(e.currentTarget));
        setState("pending");
        try {
          const url = new URL(location.href);
          let prior = null;
          try { prior = sessionStorage.getItem(STORAGE_KEY); } catch { /* Optional attribution */ }
          const context = eventContext(firstTouch(url,document.referrer,prior),url);
          const result = await fetch("/api/shop-audit", {
            method:"POST", headers:{"Content-Type":"application/json"},
            body:JSON.stringify({...fields,context}),
            signal:AbortSignal.timeout(25000),
          });
          const receipt = result.ok ? await result.json() : null;
          setState(receipt?.accepted === true ? "accepted" : receipt?.recorded ? "review" : "error");
        } catch { setState("error"); } finally { submitting.current = false; }
      }}>
        <input className="hidden" aria-hidden="true" tabIndex={-1} name="trap" autoComplete="off" />
        {[
          ["company","Shop name","organization"],
          ["city","City and state","address-level2"],
          ["email","Email for your report","email"]
        ].map(([name,label,complete]) => <label key={name} className="grid gap-1 font-semibold">{label}
          <input className="min-w-0 w-full rounded-md border border-slate-400 px-3 py-3 text-base font-normal focus:outline-2 focus:outline-[#a44012]"
            name={name} type={name === "email" ? "email" : "text"} autoComplete={complete} required maxLength={name === "city" ? 100 : 200} disabled={busy} />
        </label>)}
        <button disabled={busy} className="rounded-md bg-[#ff783b] p-4 font-bold hover:bg-[#ff955d] disabled:opacity-60">
          {busy ? "Requesting audit…" : "Get my free shop audit →"}
        </button>
        {state === "error" && <p role="alert">We couldn’t confirm your request. Try again or email us below.</p>}
      </form>
      <p className="mt-4 text-center text-sm">No credit card or commitment required.</p>
      <a className="mt-3 block text-center text-sm font-semibold text-[#a44012] underline" href={contact}>Request by email</a>
    </>}
  </div>;
}
