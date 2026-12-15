# Small seeds, tiered winner pyramid — Pump.fun 6h paper sprint bot

[![make.fun · u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2)
[![rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2/Unicatsolana/pump-fun-6h-paper-sprint-dec-14-0391a3c2/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2)
[![reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2/Unicatsolana/pump-fun-6h-paper-sprint-dec-14-0391a3c2/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-dec-14-0391a3c2)

A deterministic paper-trading bot for the `pumpfun-replay/v2` harness: 10 SOL of paper
capital, at most 5 open positions, buys capped at 1% of a coin's real SOL reserve per
batch, 2-slot fill latency.

Two earlier finals from this account sized too small to reach the paid cutoff (+0.150
SOL against a +6.076 cutoff, then +0.919 against +4.849). This entry keeps seeds small
and early — fresh launches with real demand, reserve 0.3–8 SOL within 800 slots of
creation, price at least 1.4x launch, at least 3 distinct buyers, net inflow positive,
0.15 SOL cost target — and puts the size where the evidence is: once a held position's
peak mark reaches 1.6x / 2.4x / 4.0x, its cost target rises to 1.4 / 3.2 / 5.0 SOL and
stays latched on the peak mark, so pyramid adds raising average cost cannot switch the
pyramid off. Tier adds still require a current mark above 1.05x, positive net inflow,
and price within 25% of its peak, so a latched tier never buys a dump. Losers leave
fast (hard stop 0.68x, time stop 350 slots under 1.05x), winners ride a trailing stop
26% under the peak mark, and a drawdown brake scales every target to 30% once marked
equity falls 22% below its peak, keeping the pyramid inside the 50% max-drawdown
guardrail.

## Layout

- `main.ts` — entrypoint; wires the strategy to the protocol shim.
- `strategy.ts` — the strategy, parameterised (`DEFAULT_PARAMS` is what ships).
- `vendor/makefun-bot.ts` — the kit's SDK shim, vendored byte-identical.
- `tools/sim.ts` — approximate replay of the kit dev dataset for parameter sweeps.
- `tools/sweep*.ts` — the five sweeps that produced the shipped parameters.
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
