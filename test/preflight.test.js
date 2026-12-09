import { test } from "node:test";
import assert from "node:assert/strict";
import { preflight, flagsIn, doubtsIn, proofOrder, promiseTerms, SAMPLES, BOLT } from "../kit/preflight.js";

const get = (id) => SAMPLES.find((s) => s.id === id).ad;
const status = (r, id) => r.checks.find((c) => c.id === id).status;

test("the matched ad passes every check and can run", () => {
  const r = preflight(get("match"));
  for (const c of r.checks) assert.equal(c.status, "pass", `${c.id}: ${c.detail}`);
  assert.equal(r.score, 100);
  assert.ok(r.runnable);
});

test("the GP-wait hook is clean but its proof is buried: lead with No in-person appointments", () => {
  const r = preflight(get("gp"));
  assert.equal(status(r, "rules"), "pass");
  assert.equal(status(r, "proof"), "warn");
  assert.equal(r.order[0].id, "hassle");
  assert.equal(status(r, "promise"), "fail");
  assert.equal(status(r, "cta"), "warn");
});

test("the risky draft is stopped for naming a POM and injectables, and warned on amount and guarantee", () => {
  const r = preflight(get("risky"));
  const ids = r.flags.map((f) => f.id);
  for (const id of ["pom", "jab", "amount", "guarantee", "urgency"]) assert.ok(ids.includes(id), id);
  assert.equal(status(r, "rules"), "fail");
  assert.equal(r.runnable, false);
});

test("flags catch generic names and weight amounts, and leave clean copy alone", () => {
  assert.ok(flagsIn({ hook: "Semaglutide online", primary: "", headline: "", cta: "" }).some((f) => f.id === "pom"));
  assert.ok(flagsIn({ hook: "", primary: "I lost 12kg in 10 weeks", headline: "", cta: "" }).some((f) => f.id === "amount"));
  assert.deepEqual(flagsIn({ hook: "Weight loss care built around you", primary: "Check eligibility in 3 minutes.", headline: "", cta: "Check eligibility" }), []);
});

test("doubts map to the proof that answers them, in the ad's order", () => {
  const ad = { hook: "Fast, discreet delivery from a licensed UK pharmacy", primary: "", headline: "", cta: "" };
  assert.deepEqual(doubtsIn(ad).map((d) => d.id), ["speed", "trust"]);
  assert.deepEqual(proofOrder(ad).slice(0, 2).map((p) => p.id), ["speed", "trust"]);
  assert.equal(doubtsIn({ hook: "Only £99", primary: "", headline: "", cta: "" })[0].id, "price");
  assert.equal(proofOrder({ hook: "", primary: "", headline: "", cta: "" })[0].id, BOLT.proof[0].id);
});

test("promise terms skip filler words and numbers", () => {
  const t = promiseTerms({ hook: "Get your 3 minute check", headline: "", primary: "", cta: "" });
  assert.ok(t.includes("minute") && t.includes("check"));
  assert.ok(!t.includes("your") && !t.includes("3"));
});
