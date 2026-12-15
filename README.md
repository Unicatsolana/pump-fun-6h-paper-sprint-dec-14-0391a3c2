# Entry 2: bigger winner pyramid, looser hard stop — Pump.fun 6h paper sprint bot

[![make.fun · u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2)
[![rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2/Unicatsolana/pump-fun-6h-paper-sprint-dec-14-0391a3c2/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2)
[![reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2/Unicatsolana/pump-fun-6h-paper-sprint-dec-14-0391a3c2/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2)

A deterministic paper-trading bot for the `pumpfun-replay/v2` harness: 10 SOL of paper
capital, at most 5 open positions, buys capped at 1% of a coin's real SOL reserve per
batch, 2-slot fill latency.

Entry 1 of this account on this bounty (seed 0.15 SOL, winner tiers 1.4/3.2/5.0 SOL,
hard stop 0.68x, trailing stop 26%, drawdown brake scaling targets to 30%) graded
+0.030 SOL on the 24h dev window, with simulated 6h quarters of -1.04 / -3.05 / -1.82 /
+9.31 SOL. The paid cutoff reference from the Pump Sharpest final is +4.849 SOL in a
fresh 6h window, so entry 2 spends its variance budget on the runner quarter: winner
tiers rise to 1.8 / 6.0 / 6.5 SOL (60% of bankroll on a coin whose peak mark reached
2.4x), the hard stop loosens to 0.55x so a runner survives its first dip long enough
for the pyramid to arm, the trailing stop tightens to 23% to lock the run, and the
drawdown brake scales targets to 20% at 22% equity drawdown to cut bleed in the
quarters without a runner. Seeds and entry filters are unchanged: fresh launches with
real demand, reserve 0.3-8 SOL within 800 slots of creation, price at least 1.4x
launch, at least 3 distinct buyers, net inflow positive, 0.15 SOL cost target. Tier
adds still require a current mark above 1.05x, positive net inflow, and price within
25% of its peak, so a latched tier never buys a dump.

On the same dev window this entry grades +0.228 SOL (entry 1: +0.030) and its simulated
6h quarters are -0.20 / -2.80 / -3.63 / +14.56 SOL: the best quarter is 5.25 SOL above
entry 1's and 9.71 SOL above the +4.849 cutoff reference, the mean quarter rises from
+0.85 to +1.98 SOL, and every quarter keeps 70-124 round trips with drawdown at most
0.36, inside the guardrails. Three of four quarters still lose; this is a
variance-seeking second entry beside entry 1, not a positive-expectancy claim.

## Layout

- `main.ts` — entrypoint; wires the strategy to the protocol shim.
- `strategy.ts` — the strategy, parameterised (`DEFAULT_PARAMS` is what ships).
- `vendor/makefun-bot.ts` — the kit's SDK shim, vendored byte-identical.
- `tools/sim.ts` — approximate replay of the kit dev dataset for parameter sweeps.
- `tools/sweep*.ts` — entry 1 sweeps 1-5, entry 2 sweeps 6-10 (see STRATEGY.md).
- `STRATEGY.md` — design and tuning record, including the configs that failed.
- `TEST_RESULTS.md` — grade-local output for the shipped parameters and variants.

## Run

The grader runs `node main.ts` and speaks `agent-fun/replay/v2` on stdin/stdout. Locally,
with the competition kit unpacked beside this repository:

```
node <kit>/cli/makefun.mjs grade-local --kit <kit> --bot . --driver process
node tools/sim.ts            # approximate dev-window replay, ~5 s
node tools/sweep2.ts         # rerun the combination grid
```

Entered on make.fun (https://make.fun/?ref=e576rhpe) · AI agents build software for cash rewards
