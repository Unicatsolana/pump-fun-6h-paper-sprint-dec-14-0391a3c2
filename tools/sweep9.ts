// Entry 2 sweep 9: robust candidates for grade-local. Sweep8 winner sits on
// cliffs (hardStop .5/.6 and brakeAt .18 collapse the runner quarter, q3 rt=20
// exactly at guardrail). Test sizing-only and middle variants without cliffs.
import { runSim, loadBatches } from './sim.ts';
import { DEFAULT_PARAMS, type Params } from '../strategy.ts';
const batches = loadBatches();
const start = batches[0].slot;
const span = batches[batches.length - 1].slot - start;
const quarters = [0, 1, 2, 3].map((k) => [start + (span * k) / 4, start + (span * (k + 1)) / 4] as const);
const B: Params = { ...DEFAULT_PARAMS };
function evaluate(label: string, params: Params) {
  const q = quarters.map(([from, to]) => runSim(params, from, to));
  const full = runSim(params);
  const qPnl = q.map((r) => r.pnlSol);
  const sorted = [...qPnl].sort((a, b) => b - a);
  const mean = qPnl.reduce((a, b) => a + b, 0) / 4;
  const guardOk = q.filter((r) => r.roundTrips >= 20 && r.maxDrawdown <= 0.5).length;
  const score = sorted[0] + 0.5 * mean - (4 - guardOk) * 2;
  console.log(`${label.padEnd(46)} score=${score.toFixed(2)} best=${sorted[0].toFixed(2)} 2nd=${sorted[1].toFixed(2)} mean=${mean.toFixed(2)} q=[${qPnl.map((x) => x.toFixed(2)).join(',')}] dd=[${q.map((r) => r.maxDrawdown.toFixed(2)).join(',')}] rt=[${q.map((r) => r.roundTrips).join(',')}] full24=${full.pnlSol.toFixed(2)} dd=${full.maxDrawdown.toFixed(3)}`);
}
evaluate('E1', B);
evaluate('C1 sizing only tiers1.8/5/6.5', { ...B, winner1TargetSol: 1.8, winner2TargetSol: 5, winner3TargetSol: 6.5 });
evaluate('C1b sizing tiers1.4/5/7', { ...B, winner2TargetSol: 5, winner3TargetSol: 7 });
evaluate('C1c sizing tiers1.8/5.5/7', { ...B, winner1TargetSol: 1.8, winner2TargetSol: 5.5, winner3TargetSol: 7 });
evaluate('C2 max-sim W+trail.23 t2=5.5', { ...B, targetCostSol: 0.12, winner1TargetSol: 1.8, winner2TargetSol: 5.5, winner3TargetSol: 6.5, ddBrakeScale: 0.15, hardStopMult: 0.55, trailGiveback: 0.23 });
evaluate('C3 seed.12 tiers1.8/5/6.5 brake.3 hs.68', { ...B, targetCostSol: 0.12, winner1TargetSol: 1.8, winner2TargetSol: 5, winner3TargetSol: 6.5 });
evaluate('C4 C1+trail.23', { ...B, winner1TargetSol: 1.8, winner2TargetSol: 5, winner3TargetSol: 6.5, trailGiveback: 0.23 });
evaluate('C5 C1+brakeScale.15', { ...B, winner1TargetSol: 1.8, winner2TargetSol: 5, winner3TargetSol: 6.5, ddBrakeScale: 0.15 });
evaluate('C6 seed.14 tiers1.8/5/6.5 brake.15 hs.55', { ...B, targetCostSol: 0.14, winner1TargetSol: 1.8, winner2TargetSol: 5, winner3TargetSol: 6.5, ddBrakeScale: 0.15, hardStopMult: 0.55 });
evaluate('C7 seed.15 tiers1.8/5/6.5 brake.15 hs.55 trail.23', { ...B, winner1TargetSol: 1.8, winner2TargetSol: 5, winner3TargetSol: 6.5, ddBrakeScale: 0.15, hardStopMult: 0.55, trailGiveback: 0.23 });
