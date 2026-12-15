# Test results — entry 2

Entry 2 parameters: seed 0.15 SOL, winner tiers 1.8/6.0/6.5 SOL at peak marks
1.6x/2.4x/4.0x, hard stop 0.55x, trailing stop arm 1.8x / 23% giveback, drawdown
brake 22% -> targets x0.2. Entry 1 record follows below.

```
grade-local --driver process (entry 2)
net PnL   0.227877875 SOL  (return 0.022787787, 90% interval -6.084369286 .. 8.290281793 SOL)
top coins 3 coins made 59% of the gains; without them net PnL is -6.26 SOL
trading   1207 fills over 362 coins, 396 round trips, win rate 0.108585858, max drawdown 0.418307801, 38 rejected, 23 failed
fees      2.002948321 SOL curve + 0.129360000 SOL tx; at 2x fees net PnL -1.867011397 SOL
guardrails met (362 coins, 396 round trips, drawdown ok)
action_log_sha256 11090a918a2665c1a63f8fbdd03a0fda4de1c67a3bc77445f4ff9fc18aacc06b
L1 regrade reproduced byte for byte
```

Entry 1 on the same window: +0.030 SOL, DD 0.436, 363 coins, 410 round trips.
Entry 2 is +0.198 SOL above entry 1 on dev24h and still 4.62 SOL under the +4.849
6h cutoff reference on a 24h number; the 6h comparison is the quarters below.

Simulator 6h quarters (tools/sim.ts), entry 2 vs entry 1:

| Quarter | Entry 2 PnL | Entry 1 PnL | Entry 2 DD | Entry 2 round trips |
|---|---|---|---|---|
| 1 | -0.20 | -1.04 | 0.23 | 70 |
| 2 | -2.80 | -3.05 | 0.29 | 78 |
| 3 | -3.63 | -1.82 | 0.36 | 124 |
| 4 | +14.56 | +9.31 | 0.24 | 91 |

Best quarter +14.56 vs cutoff ref +4.849 (entry 1: +9.31); mean quarter +1.98 vs
+0.85. Official grade-local variants tried: brake scale 0.15/tier2 6.0 = -0.268 SOL,
0.15/5.5 = -0.128, 0.2/5.0 = +0.596. Sweeps 6-10 in tools/ hold the full grids.

---
# Entry 1 record


All runs on the kit dev window (24h, 128,058 events) unless a 6h quarter is named. The
final window is a fresh 6h of chain data that does not exist yet, so these numbers
measure shape and guardrail headroom, not the final score. Guardrails: a round trip of
at least 0.01 SOL on at least 20 coins, max drawdown 50% or less, net PnL above 0 to
take a prize.

## Shipped parameters, grade-local

Seed 0.15 SOL, entry reserve 0.3–8 SOL / age ≤800 slots / price ≥1.4x launch / ≥3
buyers, winner tiers 1.4/3.2/5.0 SOL at peak marks 1.6x/2.4x/4.0x, no partial, hard
stop 0.68x, time stop 350 slots, trailing stop arm 1.8x / 26% giveback, drawdown
brake 22% → targets ×0.3.

```
grade-local --driver process
net PnL   0.030082742 SOL  (return 0.003008274, 90% interval -6.584645863 .. 8.744363246 SOL)
top coins 3 coins made 58% of the gains; without them net PnL is -6.48 SOL
trading   1220 fills over 363 coins, 410 round trips, win rate 0.110, max drawdown 0.436261440, 38 rejected, 16 failed
fees      1.927336005 SOL curve + 0.129990000 SOL tx; at 2x fees net PnL -1.996634526 SOL
guardrails met (363 coins hold a round trip of at least 0.010000000 SOL, over 410 such round trips, drawdown ok)
action_log_sha256 7ead1e4e695159cbcc6e7fc3f50e6cb20b07da5c9c9fbfdf814b04dc05472a1f
L1 regrade reproduced byte for byte
```

Process driver, not docker (no docker on this machine): the score stands, the
result_sha256 differs from the server's for that reason alone.

Against the previous pump-replay entry on the same dev window: **−1.966 SOL → +0.030
SOL**, drawdown 0.368 → 0.436, coins 285 → 363. Both meet the guardrails; the new
entry is the first of the three pump shapes to grade above zero on dev.

## The 38 rejected orders, investigated

Two variants were graded to find and fix them:

| Variant | Net PnL | Rejected | Max DD |
|---|---|---|---|
| Shipped (buy slippage 35%, sell 50%, full cap) | +0.030 | 38 | 0.436 |
| Loose slippage (buy 60%, sell 80%) | +0.015 | 37 | 0.437 |
| Buys sized to 85% of the per-batch cap | −3.656 | 1 | 0.441 |

The rejects are the per-batch buy cap being rechecked at fill time two slots after
the decision: a coin whose reserve shrank in between rejects a cap-sized order. They
cost nothing and the order is retried next batch. Sizing under the cap to avoid them
slows pyramid accumulation enough to cost 3.7 SOL on this window, so the shipped bot
keeps full-cap orders and the rejects. A guard against buying a coin with a sell
pending or decided the same batch is also in the code; it never triggered on dev
(action log unchanged), and stays as cheap insurance for the final window.

## Simulator quarters (tools/sim.ts, shipped parameters)

The simulator is approximate — on the full window it prints −3.448 SOL against
grade-local's +0.030, so it ranks shapes but understates this one. Per 6h quarter:

| Quarter | PnL (SOL) | Round trips | Max drawdown |
|---|---|---|---|
| 1 | −1.043 | 70 | 0.236 |
| 2 | −3.050 | 78 | 0.314 |
| 3 | −1.823 | 122 | 0.303 |
| 4 | +9.309 | 91 | 0.225 |

Best quarter +9.31 SOL is above the +4.849 SOL paid cutoff from the Pump Sharpest
final; the other three quarters lose 1–3 SOL. That spread is the entry: paid places
need the runner quarter, and the old 2.2 SOL winner target's best simulated quarter
was +3.58, under the cutoff even when it caught the runner.

## Sweep record

- `tools/sweep.ts` — one-factor grid from the first tiered draft (27 configs).
- `tools/sweep2.ts` — 48-combination grid; produced the shipped seed/tiers/brake.
- `tools/sweep3.ts` — neighbourhood check around the sweep2 winner (plateau test).
- `tools/sweep4.ts`, `tools/sweep5.ts` — stacking time-stop and trailing-stop gains;
  shipped shape is sweep5 candidate C.

House pilots on this dev window, for scale (from the previous entry's record):
sniper −0.484 SOL, reversion −3.942, momentum −9.438, equal-weight −0.019 over
5 coins (guardrails not met).
