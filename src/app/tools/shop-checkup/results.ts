export type Answer = "yes" | "fix" | "skip";

export function summarizeChecks<T>(checks: readonly T[], answers: Partial<Record<number, Answer>>) {
  const gaps = checks.filter((_, i) => answers[i] === "fix");
  const skipped = checks.filter((_, i) => answers[i] === "skip").length;
  const checked = checks.filter((_, i) => answers[i] === "yes").length + gaps.length;
  const answered = checked + skipped;

  let title = "Your action list";
  let message = "Choose “Needs work” to add a fix. Start with the calls and forms already coming in.";
  if (gaps.length) {
    title = "Start here";
  } else if (answered === checks.length) {
    if (checked === 0) {
      title = "All questions skipped";
      message = "Choose Yes or Needs work for any question that applies to your shop.";
    } else {
      title = "Checklist complete";
      message = "You flagged no problems in the items you checked. Review them again when your hours, service area or team changes.";
    }
  }

  return { answered, checked, skipped, gaps, title, message };
}
