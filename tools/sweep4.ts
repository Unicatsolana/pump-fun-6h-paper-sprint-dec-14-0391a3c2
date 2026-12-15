// Combine the sweep3 one-factor gains (timeStop 250, trailArm 1.8, hardStop 0.76)
// on top of the sweep2 winner and check they stack. Usage: node tools/sweep4.ts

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
    `${label.padEnd(34)} score=${score.toFixed(2)} q=[${qPnl.map((x) => x.toFixed(2)).join(',')}] ` +
    `dd=[${q.map((r) => r.maxDrawdown.toFixed(2)).join(',')}] rt=[${q.map((r) => r.roundTrips).join(',')}] ` +
    `full24=${full.pnlSol.toFixed(3)} dd=${full.maxDrawdown.toFixed(3)} coins=${full.coins}`,
  );
}

evaluate('winner', WINNER);
evaluate('+timeStop250', { ...WINNER, timeStopSlots: 250 });
evaluate('+trailArm1.8', { ...WINNER, trailArmMult: 1.8 });
evaluate('+both', { ...WINNER, timeStopSlots: 250, trailArmMult: 1.8 });
evaluate('+both+hardStop0.76', { ...WINNER, timeStopSlots: 250, trailArmMult: 1.8, hardStopMult: 0.76 });
evaluate('+both+seed0.12', { ...WINNER, timeStopSlots: 250, trailArmMult: 1.8, targetCostSol: 0.12 });
evaluate('+both+brake0.25', { ...WINNER, timeStopSlots: 250, trailArmMult: 1.8, ddBrakeAt: 0.25 });
evaluate('+both+tiers1.8/4.2/6.5', { ...WINNER, timeStopSlots: 250, trailArmMult: 1.8, winner1TargetSol: 1.8, winner2TargetSol: 4.2, winner3TargetSol: 6.5 });
evaluate('+both+trailGiveback0.26', { ...WINNER, timeStopSlots: 250, trailArmMult: 1.8, trailGiveback: 0.26 });
evaluate('+both+timeStop350', { ...WINNER, timeStopSlots: 350, trailArmMult: 1.8 });
