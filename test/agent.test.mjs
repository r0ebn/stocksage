import test from "node:test";
import assert from "node:assert/strict";
import { buildDecision, assertAllocationCaps, reasoningHash, MAX_ALLOCATION_BPS, TOTAL_BPS } from "../agent/agent.mjs";
import { generateSeries } from "../agent/signals.mjs";

test("decision is deterministic for the same date", () => {
  const a = buildDecision("2026-11-29");
  const b = buildDecision("2026-11-29");
  assert.equal(a.reasoningHash, b.reasoningHash);
  assert.deepEqual(a.allocations, b.allocations);
});

test("series is deterministic and complete", () => {
  const a = generateSeries("2026-11-29");
  const b = generateSeries("2026-11-29");
  assert.deepEqual(a, b);
  for (const sym of Object.keys(a)) assert.equal(a[sym].length, 30);
});

test("must not break: single asset cap holds on real decisions across 30 dates", () => {
  for (let d = 1; d <= 30; d++) {
    const date = `2026-11-${String(d).padStart(2, "0")}`;
    const dec = buildDecision(date);
    for (const a of dec.allocations) assert.ok(a.bps <= MAX_ALLOCATION_BPS, `${date} ${a.symbol} ${a.bps}`);
    assert.ok(dec.totalBps <= TOTAL_BPS, `${date} total ${dec.totalBps}`);
  }
});

test("must not break: the cap check itself can fail", () => {
  assert.throws(() => assertAllocationCaps([{ symbol: "mNVDA", bps: MAX_ALLOCATION_BPS + 1 }]), /single asset cap/);
  assert.throws(
    () => assertAllocationCaps([{ symbol: "mA", bps: 6000 }, { symbol: "mB", bps: 6000 }]),
    /total allocation cap/
  );
});

test("reasoning hash changes when reasoning changes", () => {
  assert.notEqual(reasoningHash("reasoning A"), reasoningHash("reasoning B"));
  assert.match(reasoningHash("reasoning A"), /^0x[0-9a-f]{64}$/);
});

test("decision is labelled simulation only on base sepolia", () => {
  const dec = buildDecision("2026-11-29");
  assert.equal(dec.simulationOnly, true);
  assert.equal(dec.network, "base-sepolia");
  assert.match(dec.reasoning, /simulation only/i);
});
