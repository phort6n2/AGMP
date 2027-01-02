import test from "node:test";
import assert from "node:assert/strict";
import { callHref, callTopic } from "../src/lib/call-topics.ts";
import { planBudget, samplePlan } from "../src/lib/ad-plan.ts";

test("only known topics can personalize call requests", () => {
  for (const input of ["__proto__", "constructor", "a@b.invalid", "ads&body=x", ""]) {
    assert.equal(callTopic(input), undefined);
    assert.equal(callHref(input), "/contact-us#request-call");
  }
  assert.equal(callHref("auto-glass-ad-budget"), "/contact-us?topic=budget#request-call");
  assert.equal(callHref("web-design"), "/contact-us?topic=web-design#request-call");
});

test("reserve and direct costs are per completed job and fees are monthly", () => {
  assert.deepEqual(planBudget(samplePlan), {expected:8, ceiling:440, lower:360});
  assert.deepEqual(planBudget({...samplePlan, slots:"3", completion:"50", fees:"0"}),
    {expected:1.5, ceiling:120, lower:40});
  for (const change of [{keep:"181"},{completion:"0"},{fees:"700"}]) {
    assert.equal(planBudget({...samplePlan,...change}).ceiling,0);
  }
  for (const change of [{slots:"0"},{slots:"1.1"},{completion:"101"},{fees:""},{fees:"-1"},{keep:"1e4"}]) {
    assert.ok(planBudget({...samplePlan,...change}).error);
  }
});
