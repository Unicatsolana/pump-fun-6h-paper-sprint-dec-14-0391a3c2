# Test results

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
