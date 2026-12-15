// Entry 2 sweep 8: neighbourhood of sweep7 winner (seed .12, tiers 1.8/5/6.5,
// brakeScale .15, hardStop .55) + trail .23 stack. Plateau check, not point fit.
import { runSim, loadBatches } from './sim.ts';
import { DEFAULT_PARAMS, type Params } from '../strategy.ts';
const batches = loadBatches();
const start = batches[0].slot;
const span = batches[batches.length - 1].slot - start;
const quarters = [0, 1, 2, 3].map((k) => [start + (span * k) / 4, start + (span * (k + 1)) / 4] as const);
const W: Params = { ...DEFAULT_PARAMS, targetCostSol: 0.12, winner1TargetSol: 1.8, winner2TargetSol: 5, winner3TargetSol: 6.5, ddBrakeScale: 0.15, hardStopMult: 0.55 };
function evaluate(label: string, params: Params) {
  const q = quarters.map(([from, to]) => runSim(params, from, to));
  const full = runSim(params);
  const qPnl = q.map((r) => r.pnlSol);
  const sorted = [...qPnl].sort((a, b) => b - a);
  const mean = qPnl.reduce((a, b) => a + b, 0) / 4;
  const guardOk = q.filter((r) => r.roundTrips >= 20 && r.maxDrawdown <= 0.5).length;
  const score = sorted[0] + 0.5 * mean - (4 - guardOk) * 2;
  console.log(`${label.padEnd(40)} score=${score.toFixed(2)} best=${sorted[0].toFixed(2)} 2nd=${sorted[1].toFixed(2)} mean=${mean.toFixed(2)} q=[${qPnl.map((x) => x.toFixed(2)).join(',')}] dd=[${q.map((r) => r.maxDrawdown.toFixed(2)).join(',')}] rt=[${q.map((r) => r.roundTrips).join(',')}] full24=${full.pnlSol.toFixed(2)} dd=${full.maxDrawdown.toFixed(3)}`);
}
evaluate('W sweep7 winner', W);
evaluate('W+trail.23', { ...W, trailGiveback: 0.23 });
evaluate('W+trail.20', { ...W, trailGiveback: 0.20 });
evaluate('W tier2=5.5', { ...W, winner2TargetSol: 5.5 });
evaluate('W tier2=6', { ...W, winner2TargetSol: 6 });
evaluate('W tier2=4.6', { ...W, winner2TargetSol: 4.6 });
evaluate('W tier3=8', { ...W, winner3TargetSol: 8 });
evaluate('W tier1=1.4', { ...W, winner1TargetSol: 1.4 });
evaluate('W seed.10', { ...W, targetCostSol: 0.10 });
evaluate('W seed.14', { ...W, targetCostSol: 0.14 });
evaluate('W seed.15', { ...W, targetCostSol: 0.15 });
evaluate('W brakeScale.2', { ...W, ddBrakeScale: 0.2 });
evaluate('W brakeScale.25', { ...W, ddBrakeScale: 0.25 });
evaluate('W brakeScale.3(e1)', { ...W, ddBrakeScale: 0.3 });
evaluate('W brakeAt.18 scale.15', { ...W, ddBrakeAt: 0.18 });
evaluate('W brakeAt.26 scale.15', { ...W, ddBrakeAt: 0.26 });
evaluate('W hardStop.6', { ...W, hardStopMult: 0.6 });
evaluate('W hardStop.5', { ...W, hardStopMult: 0.5 });
evaluate('W ts300', { ...W, timeStopSlots: 300 });
evaluate('W+trail.23+ts300', { ...W, trailGiveback: 0.23, timeStopSlots: 300 });
evaluate('W+trail.23 tier2=5.5', { ...W, trailGiveback: 0.23, winner2TargetSol: 5.5 });
