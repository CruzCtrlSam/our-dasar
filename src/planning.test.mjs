import test from "node:test";
import assert from "node:assert/strict";
import { payoff, compare, minimums, protectionEstimate } from "./planning.mjs";
import { words } from "./words.mjs";

test("interest before payment, zero APR, extra budget and partial final payment", () => {
  const loan = [{ balance: 1000, apr: 12, minimum: 510 }];
  // 1000 + 10 - 510 = 500; then 500 + 5.
  assert.deepEqual(payoff(loan, 0, "snow"), { months: 2, interest: 15 });
  assert.deepEqual(payoff(loan, 500, "snow"), { months: 1, interest: 10 });
  assert.deepEqual(payoff([{...loan[0], apr:0}], 0, "avalanche"), { months: 2, interest: 0 });
});

test("priority and rollover, no mutation", () => {
  const loans = [{ balance:100, apr:0, minimum:50 }, { balance:200, apr:12, minimum:50 }];
  // After month one: 50 + 102 vs 0 + 152. Both spend 150 again.
  // Interest: 2 + 1.02 + 0.03 vs 2 + 1.52 + 0.04.
  assert.deepEqual(payoff(loans,50,"avalanche"), { months:3, interest:3.05 });
  assert.deepEqual(payoff(loans,50,"snow"), { months:3, interest:3.56 });
  assert.equal(minimums(loans),100);
});

test("no false dates", () => {
  const loan = {balance:1000, apr:12, minimum:9};
  assert.equal(payoff([],0).error,"empty");
  assert.equal(payoff([loan],0).error,"stall");
  assert.equal(payoff([loan],1).error,"stall");
  assert.equal(payoff([{...loan,minimum:0}],100).error,"missing");
  assert.equal(payoff([{...loan,apr:0,minimum:0.5}],0).error,"limit");
});

test("combined costs, savings cap, protection gap", () => {
  assert.deepEqual(compare([{monthly:-100,upfront:1500},{monthly:450,upfront:2000}],1000,3000),
    {monthly:350,upfront:3500,remaining:650,savings:-500});
  assert.deepEqual(protectionEstimate({monthly:1000,years:2,obligations:100,final:500,coverage:5000,liquid:4000},
    [{balance:2000}],3000),{balances:2000,liquid:3000,gap:18600});
});

test("all six catalogs have every planner label", () => {
  for(const lang of ["en","es","fr","zh","fil","vi"])
    for(const value of Object.values(words(lang))) assert.ok(value);
});
