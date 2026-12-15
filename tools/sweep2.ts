// Combination grid over the one-factor winners from sweep.ts: small seed, large
// winner tiers, early drawdown brake, tighter trail, optional partial. Same quarter
// scoring. Usage: node tools/sweep2.ts

import { runSim, loadBatches } from './sim.ts';
import { DEFAULT_PARAMS, type Params } from '../strategy.ts';

const batches = loadBatches();
const start = batches[0].slot;
const span = batches[batches.length - 1].slot - start;
const quarters = [0, 1, 2, 3].map((k) => [start + (span * k) / 4, start + (span * (k + 1)) / 4] as const);

interface Scored { label: string; params: Params; score: number; qPnl: number[]; qDd: number[]; fullPnl: number; fullDd: number }
const results: Scored[] = [];

for (const seed of [0.15, 0.2]) {
  for (const tiers of [[1.4, 3.2, 5.0], [1.8, 4.2, 6.5]] as const) {
    for (const brake of [[0.15, 0.3], [0.18, 0.3], [0.22, 0.3]] as const) {
      for (const trail of [0.22, 0.32]) {
        for (const partial of [0, 0.4]) {
          const params: Params = {
            ...DEFAULT_PARAMS,
            targetCostSol: seed,
            winner1TargetSol: tiers[0], winner2TargetSol: tiers[1], winner3TargetSol: tiers[2],
            ddBrakeAt: brake[0], ddBrakeScale: brake[1],
            trailGiveback: trail,
            partialFrac: partial, partialMult: 2.2,
          };
          const q = quarters.map(([from, to]) => runSim(params, from, to));
          const full = runSim(params);
          const qPnl = q.map((r) => r.pnlSol);
          const qDd = q.map((r) => r.maxDrawdown);
          const best = Math.max(...qPnl);
          const mean = qPnl.reduce((a, b) => a + b, 0) / 4;
          const guardOk = q.filter((r) => r.roundTrips >= 20 && r.maxDrawdown <= 0.5).length;
          const score = best + 0.5 * mean - (4 - guardOk) * 2;
          const label = `seed${seed} tiers${tiers.join('/')} brake${brake[0]} trail${trail} partial${partial}`;
          results.push({ label, params, score, qPnl, qDd, fullPnl: full.pnlSol, fullDd: full.maxDrawdown });
          console.log(`${label.padEnd(52)} score=${score.toFixed(2)} q=[${qPnl.map((x) => x.toFixed(2)).join(',')}] dd=[${qDd.map((x) => x.toFixed(2)).join(',')}] full24=${full.pnlSol.toFixed(2)}/${full.maxDrawdown.toFixed(2)}`);
        }
      }
    }
  }
}

results.sort((a, b) => b.score - a.score);
console.log('\n=== top 8 ===');
for (const r of results.slice(0, 8)) {
  console.log(`${r.label} score=${r.score.toFixed(2)} q=[${r.qPnl.map((x) => x.toFixed(3)).join(', ')}] dd=[${r.qDd.map((x) => x.toFixed(2)).join(',')}] full24=${r.fullPnl.toFixed(3)} dd=${r.fullDd.toFixed(3)}`);
  console.log(`  ${JSON.stringify(r.params)}`);
}
