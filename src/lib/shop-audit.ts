import { agencyLeadEvent, forwardAgencyLead } from "./agency-lead-forward";
import { createHmac } from "node:crypto";

export function auditConfig() {
  const url = process.env.MAKE_AUDIT_URL;
  const key = process.env.MAKE_AUDIT_KEY;
  if (process.env.SHOP_AUDIT_ENABLED !== "true" || !process.env.AGENCY_LEAD_SECRET?.trim() ||
    !key?.trim() || !url || !/^https:\/\/hook\.[a-z0-9-]+\.make\.com\/[a-zA-Z0-9_-]+$/.test(url)) return null;
  return { url, key };
}

export async function submitShopAudit(request: Request) {
  const config = auditConfig();
  if (!config) return new Response(null, {status: 404});
  if (request.headers.get("origin") !== new URL(request.url).origin ||
    request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return new Response(null, {status: 403});
  const raw = await request.text();
  if (raw.length > 5000) return new Response(null, {status: 413});
  const invalid = () => new Response(null, {status: 422});
  let data;
  try { data = JSON.parse(raw); } catch { return invalid(); }
  if (!data || data.trap) return invalid();
  const field = (value: unknown) => typeof value === "string" && value.length <= 200 && !/[\r\n]/.test(value) ? value.trim() : "";
  const company = field(data.company), city = field(data.city), email = field(data.email).toLowerCase();
  if (!company || !city || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return invalid();
  if (city.length > 100 || /[<>]/.test(company + city + email)) return invalid();
  // GlassLeads enforces a unique event ID across serverless instances. A retry
  // must never start a second paid report after an ambiguous Make timeout.
  const now = new Date();
  const identity = [company,city,email].map(v => v.toLowerCase().replace(/\s+/g," "));
  const id = createHmac("sha256",config.key)
    .update(JSON.stringify(["shop",now.toISOString().slice(0,10),...identity])).digest("hex");
  const event = agencyLeadEvent({...data.context,kind:"form",page:"/audit",city,eventId:"shop-"+id,
    isTest:false,occurredAt:now.toISOString(),widgetKey:null,contact:{company,email}}, now);
  const unavailable = () => new Response(null, {status: 503});
  if (!event) return invalid();
  const receipt = await forwardAgencyLead(event,undefined,fetch,true);
  if (!receipt.forwarded) return unavailable();
  const review = () => Response.json({recorded:true,accepted:false},{status:202});
  if (receipt.duplicate) return review();
  try {
    const response = await fetch(config.url, {
      method:"POST", redirect:"error", signal: AbortSignal.timeout(15000),
      headers: {"Content-Type":"application/json", "x-make-apikey":config.key},
      body: JSON.stringify({requestId:event.eventId, audit:"gbp", company, city, email}),
    });
    if (!response.ok) return review();
    const result = await response.json();
    if (result?.accepted !== true || result.requestId !== event.eventId) return review();
    return Response.json({accepted:true});
  } catch { return review(); }
}
