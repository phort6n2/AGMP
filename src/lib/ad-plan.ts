export const samplePlan = {
  slots: "10", completion: "80", contribution: "180", keep: "100", fees: "200",
};

export function planBudget(values: typeof samplePlan) {
  const slots = Number(values.slots);
  const completion = Number(values.completion);
  if (!/^\d{1,4}$/.test(values.slots) || slots < 1) {
    return { error: "Enter 1 to 9,999 open appointments." };
  }
  if (!/^\d{1,3}$/.test(values.completion) || completion > 100) {
    return { error: "Enter a whole completion percentage from 0 to 100." };
  }
  if (![values.contribution, values.keep, values.fees].every(v => /^\d{1,7}(?:\.\d{1,2})?$/.test(v))) {
    return { error: "Enter nonnegative dollar amounts up to 9,999,999.99 without commas or currency symbols." };
  }
  const cents = (v: string) => Math.round(Number(v) * 100);
  const available = cents(values.contribution) - cents(values.keep);
  const expected = slots * completion / 100;
  const cap = (hundredths: number) => Math.max(0, Math.floor(hundredths * available / 100) - cents(values.fees)) / 100;
  return { expected, ceiling: cap(slots * completion), lower: cap(Math.max(0, slots * completion - 100)) };
}
