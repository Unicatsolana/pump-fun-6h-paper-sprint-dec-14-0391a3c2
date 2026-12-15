// Neighbourhood check around the sweep2 winner (seed 0.15, tiers 1.4/3.2/5.0,
// brake 0.22/0.3, trail 0.32, no partial): is the peak a plateau or a single point?
// Reports round trips per quarter too, since the brake's second level can lock the
// bot out of new buys and the guardrail needs >=20 round trips in the final 6h.
// Usage: node tools/sweep3.ts

import { runSim, loadBatches } from './sim.ts';
import { DEFAULT_PARAMS, type Params } from '../strategy.ts';

const batches = loadBatches();
const start = batches[0].slot;
const span = batches[batches.length - 1].slot - start;
const quarters = [0, 1, 2, 3].map((k) => [start + (span * k) / 4, start + (span * (k + 1)) / 4] as const);

const WINNER: Params = {
  ...DEFAULT_PARAMS,
  targetCostSol: 0.15,
  winner1TargetSol: 1.4, winner2TargetSol: 3.2, winner3TargetSol: 5.0,
  ddBrakeAt: 0.22, ddBrakeScale: 0.3,
  trailGiveback: 0.32, partialFrac: 0,
};

function evaluate(label: string, params: Params) {
  const q = quarters.map(([from, to]) => runSim(params, from, to));
  const full = runSim(params);
  const qPnl = q.map((r) => r.pnlSol);
  const best = Math.max(...qPnl);
  const mean = qPnl.reduce((a, b) => a + b, 0) / 4;
  const guardOk = q.filter((r) => r.roundTrips >= 20 && r.maxDrawdown <= 0.5).length;
  const score = best + 0.5 * mean - (4 - guardOk) * 2;
  console.log(
    `${label.padEnd(26)} score=${score.toFixed(2)} q=[${qPnl.map((x) => x.toFixed(2)).join(',')}] ` +
    `dd=[${q.map((r) => r.maxDrawdown.toFixed(2)).join(',')}] rt=[${q.map((r) => r.roundTrips).join(',')}] ` +
    `full24=${full.pnlSol.toFixed(3)} dd=${full.maxDrawdown.toFixed(3)} coins=${full.coins} rt=${full.roundTrips}`,
  );
  return score;
}

evaluate('winner', WINNER);
for (const v of [0.12, 0.18]) evaluate(`seed ${v}`, { ...WINNER, targetCostSol: v });
for (const v of [0.19, 0.25]) evaluate(`brakeAt ${v}`, { ...WINNER, ddBrakeAt: v });
for (const v of [0.4, 0.5]) evaluate(`brakeScale ${v}`, { ...WINNER, ddBrakeScale: v });
for (const t of [[1.1, 2.6, 4.0], [1.8, 4.2, 6.5]] as const) {
  evaluate(`tiers ${t.join('/')}`, { ...WINNER, winner1TargetSol: t[0], winner2TargetSol: t[1], winner3TargetSol: t[2] });
}
for (const a of [[1.4, 2.1, 3.5], [1.9, 3.0, 5.0]] as const) {
  evaluate(`arms ${a.join('/')}`, { ...WINNER, winner1ArmMult: a[0], winner2ArmMult: a[1], winner3ArmMult: a[2] });
}
for (const v of [0.6, 0.76]) evaluate(`hardStop ${v}`, { ...WINNER, hardStopMult: v });
for (const v of [250, 800]) evaluate(`timeStop ${v}`, { ...WINNER, timeStopSlots: v });
for (const v of [1.3, 1.5]) evaluate(`minPriceMult ${v}`, { ...WINNER, minPriceMult: v });
for (const v of [0.18, 0.35]) evaluate(`addMaxDdPeak ${v}`, { ...WINNER, addMaxDrawdownFromPeak: v });
for (const v of [50, 85]) evaluate(`addMaxReserve ${v}`, { ...WINNER, addMaxReserveSol: v });
evaluate('winnerAddMin 1.3', { ...WINNER, winnerAddMinMult: 1.3 });
evaluate('trailArm 1.8', { ...WINNER, trailArmMult: 1.8 });
