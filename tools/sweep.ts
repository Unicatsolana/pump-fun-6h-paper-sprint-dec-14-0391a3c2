// Focused grid around the tiered winner-pyramid shape, scored per 6h quarter of the
// dev window (the final is a fresh 6h): best quarter first, mean quarter second, hard
// penalty per quarter missing the guardrails (>=20 round trips, drawdown <= 50%).
// Also reports the full-24h sim PnL so a config cannot win on one quarter while
// blowing up the rest. Usage: node tools/sweep.ts

import { runSim, loadBatches } from './sim.ts';
import { DEFAULT_PARAMS, type Params } from '../strategy.ts';

const batches = loadBatches();
const start = batches[0].slot;
const span = batches[batches.length - 1].slot - start;
const quarters = [0, 1, 2, 3].map((k) => [start + (span * k) / 4, start + (span * (k + 1)) / 4] as const);

function evaluate(label: string, params: Params) {
  const q = quarters.map(([from, to]) => runSim(params, from, to));
  const full = runSim(params);
  const qPnl = q.map((r) => r.pnlSol);
  const best = Math.max(...qPnl);
  const mean = qPnl.reduce((a, b) => a + b, 0) / 4;
  const guardOk = q.filter((r) => r.roundTrips >= 20 && r.maxDrawdown <= 0.5).length;
  const score = best + 0.5 * mean - (4 - guardOk) * 2;
  console.log(
    `${label.padEnd(28)} score=${score.toFixed(2)} q=[${qPnl.map((x) => x.toFixed(2)).join(',')}] ` +
    `dd=[${q.map((r) => r.maxDrawdown.toFixed(2)).join(',')}] rt=[${q.map((r) => r.roundTrips).join(',')}] ` +
    `full24=${full.pnlSol.toFixed(3)} fullDD=${full.maxDrawdown.toFixed(3)} coins=${full.coins}`,
  );
  return { label, params, score, qPnl, full };
}

const results = [];
const P = (over: Partial<Params>): Params => ({ ...DEFAULT_PARAMS, ...over });

// Baseline shapes for comparison: old single-tier equivalent, then the new tiers.
results.push(evaluate('old-equivalent 2.2@2.2', P({
  targetCostSol: 0.2, minPriceMult: 1.5, partialFrac: 0.4, partialMult: 1.6,
  winner1ArmMult: 2.2, winner1TargetSol: 2.2, winner2ArmMult: 99, winner2TargetSol: 2.2,
  winner3ArmMult: 99, winner3TargetSol: 2.2, trailArmMult: 1.8, trailGiveback: 0.22,
  addMaxMult: 3.5, addMaxReserveSol: 50, addMaxDrawdownFromPeak: 0.18,
  ddBrakeAt: 0.22, ddBrakeScale: 0.3,
})));
results.push(evaluate('new default tiers', P({})));

// Tier scale: how much bankroll one confirmed winner may take.
for (const [label, t] of [
  ['tiers 0.9/2.0/3.0', [0.9, 2.0, 3.0]],
  ['tiers 1.4/3.2/5.0', [1.4, 3.2, 5.0]],
  ['tiers 1.8/4.2/6.5', [1.8, 4.2, 6.5]],
  ['tiers 2.2/5.0/7.5', [2.2, 5.0, 7.5]],
] as const) {
  results.push(evaluate(label, P({ winner1TargetSol: t[0], winner2TargetSol: t[1], winner3TargetSol: t[2] })));
}
// Arm thresholds.
for (const [label, a] of [
  ['arms 1.4/2.0/3.2', [1.4, 2.0, 3.2]],
  ['arms 1.6/2.4/4.0', [1.6, 2.4, 4.0]],
  ['arms 1.9/3.0/5.0', [1.9, 3.0, 5.0]],
] as const) {
  results.push(evaluate(label, P({ winner1ArmMult: a[0], winner2ArmMult: a[1], winner3ArmMult: a[2] })));
}
// Seed size and entry price.
for (const v of [0.15, 0.2, 0.25, 0.35]) results.push(evaluate(`seed ${v}`, P({ targetCostSol: v })));
for (const v of [1.2, 1.4, 1.6]) results.push(evaluate(`minPriceMult ${v}`, P({ minPriceMult: v })));
// Exits: partial back on, trail giveback, hard stop, time stop.
results.push(evaluate('partial 0.25@3.0', P({ partialFrac: 0.25, partialMult: 3.0 })));
results.push(evaluate('partial 0.4@2.2', P({ partialFrac: 0.4, partialMult: 2.2 })));
for (const v of [0.22, 0.32, 0.42]) results.push(evaluate(`trailGiveback ${v}`, P({ trailGiveback: v })));
for (const v of [0.6, 0.68, 0.76]) results.push(evaluate(`hardStop ${v}`, P({ hardStopMult: v })));
for (const v of [250, 450, 800]) results.push(evaluate(`timeStop ${v}`, P({ timeStopSlots: v })));
// Brake placement.
for (const [at, scale] of [[0.18, 0.3], [0.28, 0.35], [0.38, 0.4]] as const) {
  results.push(evaluate(`brake ${at}/${scale}`, P({ ddBrakeAt: at, ddBrakeScale: scale })));
}

results.sort((a, b) => b.score - a.score);
console.log('\n=== top 5 ===');
for (const r of results.slice(0, 5)) {
  console.log(`${r.label} score=${r.score.toFixed(2)} q=[${r.qPnl.map((x) => x.toFixed(3)).join(', ')}] full24=${r.full.pnlSol.toFixed(3)}`);
  console.log(`  ${JSON.stringify(r.params)}`);
}
