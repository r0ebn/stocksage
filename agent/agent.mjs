// StockSage Agent: signal engine and decision builder.
// SIMULATION ONLY on Base Sepolia testnet. Mock assets, no real funds,
// no claim on any real public company.
//
// The one thing that must not break: a decision never allocates more than
// MAX_ALLOCATION_BPS to a single asset, and allocations never sum above
// TOTAL_BPS. The contract enforces the single asset cap onchain; this
// module enforces both caps before anything is published, and the tests
// prove the caps hold and prove the check can fail.

import { createHash } from "node:crypto";
import { generateSeries, momentum, volatility, MOCK_STOCKS } from "./signals.mjs";

export const MAX_ALLOCATION_BPS = 6000;
export const TOTAL_BPS = 10000;
export const MIN_ALLOCATION_BPS = 500;

export function reasoningHash(reasoning) {
  return "0x" + createHash("sha256").update(reasoning, "utf8").digest("hex");
}

export function assertAllocationCaps(allocations) {
  let total = 0;
  for (const a of allocations) {
    if (!Number.isInteger(a.bps) || a.bps <= 0) throw new Error("allocation must be positive bps: " + a.symbol);
    if (a.bps > MAX_ALLOCATION_BPS) throw new Error("single asset cap broken: " + a.symbol + " " + a.bps);
    total += a.bps;
  }
  if (total > TOTAL_BPS) throw new Error("total allocation cap broken: " + total);
  return true;
}

// Score = momentum rewarded, volatility penalised. Deterministic.
export function buildDecision(dateStr) {
  const series = generateSeries(dateStr);
  const scored = MOCK_STOCKS.map((s) => {
    const closes = series[s.symbol];
    const mom = momentum(closes);
    const vol = volatility(closes);
    const score = mom * 100 - vol * 220;
    return { symbol: s.symbol, name: s.name, momentum: mom, volatility: vol, score, lastPrice: closes[closes.length - 1] };
  }).sort((a, b) => b.score - a.score);

  // Top 3 get weight proportional to positive score share, floored and capped.
  const top = scored.slice(0, 3);
  const positive = top.map((t) => Math.max(t.score, 0.5));
  const sum = positive.reduce((a, b) => a + b, 0);
  let allocations = top.map((t, i) => ({
    symbol: t.symbol,
    bps: Math.min(MAX_ALLOCATION_BPS, Math.max(MIN_ALLOCATION_BPS, Math.round((positive[i] / sum) * 9000))),
  }));
  // Trim from the smallest allocation until the total cap holds.
  let total = allocations.reduce((a, b) => a + b.bps, 0);
  while (total > TOTAL_BPS) {
    let idx = allocations.indexOf(allocations.reduce((m, a) => (a.bps < m.bps ? a : m), allocations[0]));
    const cut = Math.min(total - TOTAL_BPS, allocations[idx].bps - MIN_ALLOCATION_BPS);
    if (cut <= 0) break;
    allocations[idx].bps -= cut;
    total -= cut;
  }
  assertAllocationCaps(allocations);

  const lines = top.map((t, i) =>
    `${t.symbol} momentum ${(t.momentum * 100).toFixed(1)} percent, volatility ${(t.volatility * 100).toFixed(2)} percent, score ${t.score.toFixed(2)}, allocation ${allocations[i].bps} bps`
  );
  const reasoning =
    `StockSage decision for ${dateStr} on Base Sepolia testnet, simulation only. ` +
    `Ranked by momentum rewarded and volatility penalised across 30 mock daily closes. ` +
    lines.join(". ") +
    `. Cash buffer ${TOTAL_BPS - total} bps held back on purpose. No real asset, no real company claim.`;

  return {
    date: dateStr,
    network: "base-sepolia",
    simulationOnly: true,
    allocations,
    ranking: scored,
    reasoning,
    reasoningHash: reasoningHash(reasoning),
    totalBps: total,
  };
}

// CLI: node agent/agent.mjs [YYYY-MM-DD] prints the decision JSON.
if (import.meta.url === `file://${process.argv[1]}`) {
  const dateStr = process.argv[2] || new Date().toISOString().slice(0, 10);
  console.log(JSON.stringify(buildDecision(dateStr), null, 2));
}
