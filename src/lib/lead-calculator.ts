export type ShopInputs = { spend: string; leads: string; booked: string };

export const example: ShopInputs = { spend: "2400", leads: "60", booked: "24" };

export const budgetExample: ShopInputs = { spend: "360", leads: "20", booked: "8" };

function parse(value: string, money = false) {
  const raw = value.trim();
  if (!raw) return null;
  const text = money ? raw.replace(/^\$\s*/, "") : raw;
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(text)) return null;
  if (!money && text.includes(".")) return null;
  const amount = Number(text.replaceAll(",", ""));
  return amount <= 9999999.99 ? amount : null;
}

export function calculate(input: ShopInputs) {
  const spend = parse(input.spend, true);
  const leads = parse(input.leads);
  const booked = parse(input.booked);
  if (spend === null)
    return { field: "spend", error: "Enter ad spend from $0 to $9,999,999.99." } as const;
  if (leads === null)
    return { field: "leads", error: "Enter 0 to 9,999,999 leads in whole numbers." } as const;
  if (booked === null)
    return { field: "booked", error: "Enter 0 to 9,999,999 bookings in whole numbers." } as const;
  if (booked > leads)
    return { field: "booked", error: "Bookings can’t exceed the number of leads." } as const;

  return {
    perLead: leads ? spend / leads : null,
    perJob: booked ? spend / booked : null,
    rate: leads ? booked / leads : null,
    next: booked < leads ? spend / (booked + 1) : null,
    booked,
  };
}
