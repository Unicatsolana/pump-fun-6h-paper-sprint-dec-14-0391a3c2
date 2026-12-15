// Entry 2 sweep 7: combinations of sweep6 winners (tier2 up, seed 0.12,
// brakeScale 0.15, hardStop 0.55). Same quarter scoring as sweep6.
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
  const mean = qPnl.reduce((a, b) => a + b, 0) / 4;
  const guardOk = q.filter((r) => r.roundTrips >= 20 && r.maxDrawdown <= 0.5).length;
  const score = sorted[0] + 0.5 * mean - (4 - guardOk) * 2;
  console.log(`${label.padEnd(44)} score=${score.toFixed(2)} best=${sorted[0].toFixed(2)} 2nd=${sorted[1].toFixed(2)} mean=${mean.toFixed(2)} q=[${qPnl.map((x) => x.toFixed(2)).join(',')}] dd=[${q.map((r) => r.maxDrawdown.toFixed(2)).join(',')}] full24=${full.pnlSol.toFixed(2)} dd=${full.maxDrawdown.toFixed(3)}`);
}
evaluate('E1', BASE);
const A = { ...BASE, winner2TargetSol: 4, winner3TargetSol: 7 };
const B = { ...BASE, targetCostSol: 0.12, winner1TargetSol: 1.8, winner2TargetSol: 4.2, winner3TargetSol: 6.5 };
evaluate('A tiers1.4/4/7', A);
evaluate('B seed.12 tiers1.8/4.2/6.5', B);
evaluate('A+brakeScale.15', { ...A, ddBrakeScale: 0.15 });
evaluate('B+brakeScale.15', { ...B, ddBrakeScale: 0.15 });
evaluate('A+hardStop.55', { ...A, hardStopMult: 0.55 });
evaluate('B+hardStop.55', { ...B, hardStopMult: 0.55 });
evaluate('A+brake.15+hs.55', { ...A, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('B+brake.15+hs.55', { ...B, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('B+brake.2+hs.6', { ...B, ddBrakeScale: 0.2, hardStopMult: 0.6 });
evaluate('seed.13 tiers1.6/4/7 brake.15 hs.55', { ...BASE, targetCostSol: 0.13, winner1TargetSol: 1.6, winner2TargetSol: 4, winner3TargetSol: 7, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('seed.12 tiers1.4/4/7 brake.15 hs.55', { ...BASE, targetCostSol: 0.12, winner2TargetSol: 4, winner3TargetSol: 7, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('seed.15 tiers1.8/4.2/6.5 brake.15 hs.55', { ...BASE, winner1TargetSol: 1.8, winner2TargetSol: 4.2, winner3TargetSol: 6.5, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('B+brake.15+hs.55+trail.29', { ...B, ddBrakeScale: 0.15, hardStopMult: 0.55, trailGiveback: 0.29 });
evaluate('B+brake.15+hs.55+trail.23', { ...B, ddBrakeScale: 0.15, hardStopMult: 0.55, trailGiveback: 0.23 });
evaluate('B tiers2=5', { ...B, winner2TargetSol: 5, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('B tier1=2.2', { ...B, winner1TargetSol: 2.2, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('B arm2=2.7', { ...B, winner2ArmMult: 2.7, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('B arm1=1.8 arm2=2.7', { ...B, winner1ArmMult: 1.8, winner2ArmMult: 2.7, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('B+brake.15+hs.55+ts300', { ...B, ddBrakeScale: 0.15, hardStopMult: 0.55, timeStopSlots: 300 });
evaluate('B+brake.15+hs.55+ts450', { ...B, ddBrakeScale: 0.15, hardStopMult: 0.55, timeStopSlots: 450 });
