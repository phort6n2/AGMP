import { site } from "@/lib/site";
import { JOBS } from "@/lib/agency-lead-forward";

/**
 * What a NATIVE form post to /api/lead gets back: a page, never JSON.
 *
 * The no-script fallback form on /audit (A3, Codex's) posts urlencoded and
 * the browser shows whatever comes back, so a JSON answer would be a raw
 * `{"ok":false}` on a white screen, which is the worst moment on the site to
 * show one. So each outcome is a short, readable page:
 *  - accepted: the request is in;
 *  - refused (no shop name or valid email): says what is missing and links back;
 *  - not delivered: says nothing was recorded, tells the visitor that the
 *    Back button keeps what they typed, and gives the agency's own email and
 *    number, so the lead is never stranded on our failure.
 *
 * Every word is fixed. Nothing the visitor posted is echoed into the page
 * (no escaping to get wrong), and the back link carries only an allowlisted
 * job. No timing promise.
 */

export type FormOutcome = "accepted" | "refused" | "unavailable" | "bad_request" | "too_large";

const STATUS: Record<FormOutcome, number> = {
  accepted: 200,
  refused: 422,
  unavailable: 503,
  bad_request: 400,
  too_large: 413,
};

function backTo(job: string | undefined): string {
  return job && (JOBS as readonly string[]).includes(job) ? `/audit?job=${job}` : "/audit";
}

function copy(outcome: FormOutcome, back: string): { title: string; body: string } {
  const contact = `email <a href="mailto:${site.email}">${site.email}</a> or call <a href="tel:+18557128500">${site.phone}</a>`;
  switch (outcome) {
    case "accepted":
      return {
        title: "Your audit request is in",
        body: `<p>Thanks. We have your shop name and email, and we will be in touch at that address with your audit.</p>
<p><a href="/">Back to the home page</a></p>`,
      };
    case "refused":
      return {
        title: "We need your shop name and email",
        body: `<p>Your request was not sent: we need your shop name and a working email address to send the audit to.</p>
<p>Use your browser's Back button to keep what you typed and add what is missing, or <a href="${back}">start the form again</a>.</p>`,
      };
    case "unavailable":
      return {
        title: "Your request did not go through",
        body: `<p>Something went wrong on our side and your request was not recorded. You have not done anything wrong.</p>
<p>Use your browser's Back button to keep what you typed and press the button again, or ${contact}.</p>`,
      };
    case "too_large":
    case "bad_request":
      return {
        title: "Your request did not go through",
        body: `<p>We could not read that request. Please <a href="${back}">start the form again</a>, or ${contact}.</p>`,
      };
  }
}

export function formPage(outcome: FormOutcome, job?: string): Response {
  const { title, body } = copy(outcome, backTo(job));
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title} | ${site.name}</title>
<style>
body{margin:0;background:#0b182c;color:#f2f5fa;font:18px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:34rem;margin:0 auto;padding:4rem 1.25rem;overflow-wrap:anywhere}
h1{font-size:1.75rem;line-height:1.2;margin:0 0 1rem}
a{color:#9fd3ff;text-underline-offset:3px}
a:focus-visible{outline:3px solid #9fd3ff;outline-offset:2px}
</style>
</head>
<body>
<main>
<p><a href="/">${site.name}</a></p>
<h1 ${outcome === "accepted" ? 'role="status"' : 'role="alert"'}>${title}</h1>
${body}
</main>
</body>
</html>`;
  return new Response(html, {
    status: STATUS[outcome],
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
