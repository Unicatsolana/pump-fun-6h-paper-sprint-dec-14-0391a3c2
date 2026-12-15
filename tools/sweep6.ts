// Entry 2 sweep: push pyramid size / earlier arms / cut bleed, scored per 6h quarter.
// Objective matches final (fresh 6h, paid cutoff ~+4.849): best quarter first,
// mean quarter second, guardrail penalty. Also print 2nd-best to spot one-window fits.
// Usage: node tools/sweep6.ts
import { runSim, loadBatches } from './sim.ts';
import { DEFAULT_PARAMS, type Params } from '../strategy.ts';

const batches = loadBatches();
const start = batches[0].slot;
const span = batches[batches.length - 1].slot - start;
const quarters = [0, 1, 2, 3].map((k) => [start + (span * k) / 4, start + (span * (k + 1)) / 4] as const);
const BASE: Params = { ...DEFAULT_PARAMS };

function evaluate(label: string, params: Params) {
  const q = quarters.map(([from, to]) => runSim(params, from, to));
  const full = runSim(params);
  const qPnl = q.map((r) => r.pnlSol);
  const sorted = [...qPnl].sort((a, b) => b - a);
  const best = sorted[0], second = sorted[1];
  const mean = qPnl.reduce((a, b) => a + b, 0) / 4;
  const guardOk = q.filter((r) => r.roundTrips >= 20 && r.maxDrawdown <= 0.5).length;
  const score = best + 0.5 * mean - (4 - guardOk) * 2;
  console.log(
    `${label.padEnd(34)} score=${score.toFixed(2)} best=${best.toFixed(2)} 2nd=${second.toFixed(2)} mean=${mean.toFixed(2)} q=[${qPnl.map((x) => x.toFixed(2)).join(',')}] ` +
    `dd=[${q.map((r) => r.maxDrawdown.toFixed(2)).join(',')}] rt=[${q.map((r) => r.roundTrips).join(',')}] full24=${full.pnlSol.toFixed(2)} dd=${full.maxDrawdown.toFixed(3)}`,
  );
}

evaluate('E1 shipped', BASE);
// bigger top tier
for (const t of [6, 7, 8, 9]) evaluate(`tier3=${t}`, { ...BASE, winner3TargetSol: t });
evaluate('tiers 1.8/4.2/6.5', { ...BASE, winner1TargetSol: 1.8, winner2TargetSol: 4.2, winner3TargetSol: 6.5 });
evaluate('tiers 2.2/5/7.5', { ...BASE, winner1TargetSol: 2.2, winner2TargetSol: 5, winner3TargetSol: 7.5 });
evaluate('tiers 1.4/4/7', { ...BASE, winner2TargetSol: 4, winner3TargetSol: 7 });
// earlier arms
evaluate('arms 1.4/2.0/3.2', { ...BASE, winner1ArmMult: 1.4, winner2ArmMult: 2.0, winner3ArmMult: 3.2 });
evaluate('arms 1.5/2.2/3.5', { ...BASE, winner1ArmMult: 1.5, winner2ArmMult: 2.2, winner3ArmMult: 3.5 });
evaluate('arms 1.5/2.2/3.5 tiers7', { ...BASE, winner1ArmMult: 1.5, winner2ArmMult: 2.2, winner3ArmMult: 3.5, winner3TargetSol: 7 });
// seed
for (const s of [0.08, 0.1, 0.12, 0.2]) evaluate(`seed=${s}`, { ...BASE, targetCostSol: s });
evaluate('seed0.1 tier3=7', { ...BASE, targetCostSol: 0.1, winner3TargetSol: 7 });
evaluate('seed0.12 tiers1.8/4.2/6.5', { ...BASE, targetCostSol: 0.12, winner1TargetSol: 1.8, winner2TargetSol: 4.2, winner3TargetSol: 6.5 });
// trail
for (const g of [0.18, 0.22, 0.32, 0.38]) evaluate(`trail=${g}`, { ...BASE, trailGiveback: g });
evaluate('trailArm1.5 g0.26', { ...BASE, trailArmMult: 1.5 });
evaluate('trailArm2.2 g0.26', { ...BASE, trailArmMult: 2.2 });
// brake
for (const b of [0.15, 0.28, 0.35]) evaluate(`brake=${b}`, { ...BASE, ddBrakeAt: b });
evaluate('brakeScale0.5', { ...BASE, ddBrakeScale: 0.5 });
evaluate('brakeScale0.15', { ...BASE, ddBrakeScale: 0.15 });
// entry filters (cut bleed)
evaluate('minBuyers5', { ...BASE, minBuyers: 5 });
evaluate('minPrice1.8', { ...BASE, minPriceMult: 1.8 });
evaluate('minPrice1.2', { ...BASE, minPriceMult: 1.2 });
evaluate('reserve0.5-5', { ...BASE, minReserveSol: 0.5, maxReserveSol: 5 });
evaluate('reserve0.3-15', { ...BASE, maxReserveSol: 15 });
evaluate('age400', { ...BASE, maxAgeSlots: 400 });
evaluate('age1500', { ...BASE, maxAgeSlots: 1500 });
evaluate('buyShare0.65', { ...BASE, minBuyShare: 0.65 });
// exits bleed
evaluate('hardStop0.8', { ...BASE, hardStopMult: 0.8 });
evaluate('hardStop0.55', { ...BASE, hardStopMult: 0.55 });
evaluate('timeStop200', { ...BASE, timeStopSlots: 200 });
evaluate('timeStop600', { ...BASE, timeStopSlots: 600 });
// add gates
evaluate('addMaxMult12', { ...BASE, addMaxMult: 12 });
evaluate('addDDpeak0.15', { ...BASE, addMaxDrawdownFromPeak: 0.15 });
evaluate('addDDpeak0.4', { ...BASE, addMaxDrawdownFromPeak: 0.4 });
evaluate('winnerAddMin1.3', { ...BASE, winnerAddMinMult: 1.3 });
