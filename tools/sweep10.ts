// Entry 2 sweep 10: neighbourhood of C7 (seed .15, tiers 1.8/5/6.5,
// brakeScale .15, hardStop .55, trail .23) — plateau vs cliff check.
import { runSim, loadBatches } from './sim.ts';
import { DEFAULT_PARAMS, type Params } from '../strategy.ts';
const batches = loadBatches(); const start = batches[0].slot;
const span = batches[batches.length - 1].slot - start;
const quarters = [0,1,2,3].map(k => [start + span*k/4, start + span*(k+1)/4] as const);
const C7: Params = { ...DEFAULT_PARAMS, winner1TargetSol: 1.8, winner2TargetSol: 5, winner3TargetSol: 6.5, ddBrakeScale: 0.15, hardStopMult: 0.55, trailGiveback: 0.23 };
function evaluate(label: string, params: Params) {
  const q = quarters.map(([f,t]) => runSim(params, f, t)); const full = runSim(params);
  const qPnl = q.map(r => r.pnlSol); const sorted = [...qPnl].sort((a,b)=>b-a);
  const mean = qPnl.reduce((a,b)=>a+b,0)/4;
  const guardOk = q.filter(r => r.roundTrips >= 20 && r.maxDrawdown <= 0.5).length;
  console.log(`${label.padEnd(34)} score=${(sorted[0]+0.5*mean-(4-guardOk)*2).toFixed(2)} best=${sorted[0].toFixed(2)} 2nd=${sorted[1].toFixed(2)} mean=${mean.toFixed(2)} q=[${qPnl.map(x=>x.toFixed(2)).join(',')}] dd=[${q.map(r=>r.maxDrawdown.toFixed(2)).join(',')}] rt=[${q.map(r=>r.roundTrips).join(',')}] full24=${full.pnlSol.toFixed(2)} dd=${full.maxDrawdown.toFixed(3)}`);
}
evaluate('C7', C7);
evaluate('C7 seed.13', {...C7, targetCostSol:0.13});
evaluate('C7 seed.17', {...C7, targetCostSol:0.17});
evaluate('C7 trail.26', {...C7, trailGiveback:0.26});
evaluate('C7 trail.20', {...C7, trailGiveback:0.20});
evaluate('C7 tier2=4.6', {...C7, winner2TargetSol:4.6});
evaluate('C7 tier2=5.5', {...C7, winner2TargetSol:5.5});
evaluate('C7 tier1=1.4', {...C7, winner1TargetSol:1.4});
evaluate('C7 tier3=7.5', {...C7, winner3TargetSol:7.5});
evaluate('C7 hs.6', {...C7, hardStopMult:0.6});
evaluate('C7 hs.5', {...C7, hardStopMult:0.5});
evaluate('C7 brakeScale.2', {...C7, ddBrakeScale:0.2});
evaluate('C7 brakeScale.1', {...C7, ddBrakeScale:0.1});
evaluate('C7 ts300', {...C7, timeStopSlots:300});
evaluate('C7 ts450', {...C7, timeStopSlots:450});
evaluate('C7 t2=5.5 brake.2', {...C7, winner2TargetSol:5.5, ddBrakeScale:0.2});
evaluate('C7 t2=6 brake.2', {...C7, winner2TargetSol:6, ddBrakeScale:0.2});
evaluate('C7 t2=5.5 brake.18', {...C7, winner2TargetSol:5.5, ddBrakeScale:0.18});
evaluate('C7 t2=6.5 brake.2', {...C7, winner2TargetSol:6.5, ddBrakeScale:0.2});
evaluate('C7 t2=7 brake.2 t3=8', {...C7, winner2TargetSol:7, winner3TargetSol:8, ddBrakeScale:0.2});
evaluate('C7 t2=6 brake.15', {...C7, winner2TargetSol:6});
evaluate('C7 t2=6 brake.25', {...C7, winner2TargetSol:6, ddBrakeScale:0.25});
evaluate('sizing-only t1.8/6/6.5 hs.68 tr.26 br.3', {...DEFAULT_PARAMS, winner1TargetSol:1.8, winner2TargetSol:6, winner3TargetSol:6.5});
evaluate('mid t1.8/6/6.5 hs.62 tr.25 br.2', {...DEFAULT_PARAMS, winner1TargetSol:1.8, winner2TargetSol:6, winner3TargetSol:6.5, hardStopMult:0.62, trailGiveback:0.25, ddBrakeScale:0.2});
evaluate('FINAL t1.8/6/6.5 hs.55 tr.23 br.15', {...C7, winner2TargetSol:6});
