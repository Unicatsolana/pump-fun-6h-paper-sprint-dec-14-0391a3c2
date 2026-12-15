// Final candidate check: the three near-tied sweep4 shapes, head to head.
// Usage: node tools/sweep5.ts

import { runSim, loadBatches } from './sim.ts';
import { DEFAULT_PARAMS, type Params } from '../strategy.ts';

const batches = loadBatches();
const start = batches[0].slot;
const span = batches[batches.length - 1].slot - start;
const quarters = [0, 1, 2, 3].map((k) => [start + (span * k) / 4, start + (span * (k + 1)) / 4] as const);

const BASE: Params = {
  ...DEFAULT_PARAMS,
  targetCostSol: 0.15,
  winner1TargetSol: 1.4, winner2TargetSol: 3.2, winner3TargetSol: 5.0,
  ddBrakeAt: 0.22, ddBrakeScale: 0.3,
  partialFrac: 0, trailArmMult: 1.8,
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
    `${label.padEnd(30)} score=${score.toFixed(2)} q=[${qPnl.map((x) => x.toFixed(3)).join(',')}] ` +
    `dd=[${q.map((r) => r.maxDrawdown.toFixed(3)).join(',')}] rt=[${q.map((r) => r.roundTrips).join(',')}] ` +
    `full24=${full.pnlSol.toFixed(3)} dd=${full.maxDrawdown.toFixed(3)} coins=${full.coins} fills=${full.fills} win=${full.winRate.toFixed(3)}`,
  );
}

evaluate('A ts250 trail0.26', { ...BASE, timeStopSlots: 250, trailGiveback: 0.26 });
evaluate('B ts350 trail0.32', { ...BASE, timeStopSlots: 350, trailGiveback: 0.32 });
evaluate('C ts350 trail0.26', { ...BASE, timeStopSlots: 350, trailGiveback: 0.26 });
evaluate('D ts300 trail0.26', { ...BASE, timeStopSlots: 300, trailGiveback: 0.26 });
