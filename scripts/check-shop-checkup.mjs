import assert from "node:assert/strict";
import test from "node:test";
import { summarizeChecks } from "../src/app/tools/shop-checkup/results.ts";

const questions = ["phone", "quote", "forms", "mobile", "maps", "directory", "ads"];

test("skipping everything gives no assurance about the shop", () => {
  const result = summarizeChecks(questions, Array(7).fill("skip"));
  assert.equal(result.title, "All questions skipped");
  assert.equal(result.checked, 0);
  assert.doesNotMatch(result.message, /no problems/i);
  assert.match(result.message, /Needs work/);
});

test("changing an answer removes stale fixes and resetting clears the counts", () => {
  const answers = ["skip", "skip", "fix", "yes", "yes", "fix", "skip"];
  assert.deepEqual(summarizeChecks(questions, answers).gaps, ["forms", "directory"]);
  answers[2] = "yes";
  assert.deepEqual(summarizeChecks(questions, answers).gaps, ["directory"]);
  answers[5] = "skip";
  const done = summarizeChecks(questions, answers);
  assert.equal(done.checked, 3);
  assert.match(done.message, /items you checked/);
  assert.deepEqual(done.gaps, []);
  const reset = summarizeChecks(questions, {});
  assert.equal(reset.answered, 0);
  assert.equal(reset.skipped, 0);
  assert.equal(reset.title, "Your action list");
});

test("all 16,384 response combinations keep fixes ordered and count only applicable checks", () => {
  const options = [undefined, "yes", "fix", "skip"];
  for (let mask = 0; mask < 4 ** questions.length; mask++) {
    const answers = questions.map((_, i) => options[(mask >> (2 * i)) & 3]);
    const result = summarizeChecks(questions, answers);
    const fixes = questions.filter((_, i) => answers[i] === "fix");
    assert.equal(result.answered, answers.filter(Boolean).length);
    assert.equal(result.skipped, answers.filter(a => a === "skip").length);
    assert.equal(result.checked, result.answered - result.skipped);
    assert.deepEqual(result.gaps, fixes);
    assert.equal(result.title === "Start here", fixes.length > 0);
    assert.equal(result.title === "Checklist complete",
      !answers.includes(undefined) && !fixes.length && answers.includes("yes"));
  }
});
