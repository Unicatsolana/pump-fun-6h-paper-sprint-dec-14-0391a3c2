# Strategy and tuning record

## Why this entry exists: two finals sized under the cutoff

- Pump Sprint final: **+0.150 SOL, rank 175**, paid cutoff +6.076 SOL.
- Pump Sharpest final: **+0.919 SOL, rank 98/3,221**, paid cutoff +4.849 SOL at rank 8,
  winner +26.156 SOL.
- The pump-replay entry built from those lessons (0.2 SOL seeds, single winner target
  2.2 SOL armed at a 2.2x current mark, 40% partial at 1.6x) graded **−1.966 SOL** on
  the dev window.

The direction was right and the size was not. A 2.2 SOL cost target cannot print the
+5 SOL a paid place needs unless the exit multiple is extreme, the 40% partial at 1.6x
sold the runner before the pyramid armed at 2.2x, and arming on the *current* mark
meant pyramid adds at higher prices raised average cost, dragged the multiple back
under the arm, and switched the pyramid off by itself.

## What changed

1. **Tiered winner extension, latched on peak mark.** Cost target rises to
   1.4 / 3.2 / 5.0 SOL once the position's peak mark reaches 1.6x / 2.4x / 4.0x, and
   stays there. Half the bankroll can end up on one confirmed winner; losers never see
   more than the seed. Tier adds still require current mark ≥1.05x, positive decayed
   net inflow, and price within 25% of its peak, so a latched tier never buys a dump,
   and the trailing stop takes the position out when it rolls over.
2. **No partial.** Selling 40% at 1.6x–2.2x cut the right tail in every sweep that
   tried it (best quarter +9.61 → +5.65 with a 0.4 partial at 2.2x in the combination
   grid). The trailing stop is the only winner exit besides curve completion.
3. **Smaller seeds, earlier entry.** Seed target 0.2 → 0.15 SOL, entry price floor
   1.5x → 1.4x launch. Seed size was the single biggest lever in sweep 1: at 0.25 SOL
   the same tiers printed a best quarter of +2.34 with two quarters over the drawdown
   guardrail; at 0.15 the best quarter was +8.77 with every quarter inside it. Cash
   not spent seeding losers is cash the pyramid can spend.
4. **Winners fill first.** Buy candidates sort by latched peak mark before flow, so
   when cash or the per-batch order cap binds, the pyramid is filled before new seeds.
5. **Brake kept at 22%.** Targets scale to 30% at 22% equity drawdown, again at 44%.
   Later brakes (28%, 38%) let losing quarters breach the 50% drawdown guardrail;
   earlier (15%) locked the bot out of new buys after a bad first hour. 22% was the
   plateau.

## Sizing, old against new

| | Old entry | This entry |
|---|---|---|
| Seed target | 0.2 SOL | 0.15 SOL |
| Winner target | 2.2 SOL, one tier | 1.4 / 3.2 / 5.0 SOL, three tiers |
| Arm | current mark 2.2x | peak mark 1.6x / 2.4x / 4.0x, latched |
| Partial | 40% at 1.6x | none |
| Max single-coin cost | 2.2 SOL (22% of bankroll) | 5.0 SOL (50% of bankroll) |
| Adds allowed until | mark 3.5x, reserve 50 SOL | mark 7x, reserve 80 SOL |
| Trailing stop | arm 1.8x, 22% giveback | arm 1.8x, 26% giveback |
| Dev grade-local | −1.966 SOL, DD 0.368 | **+0.030 SOL, DD 0.436** |

## Tuning path (simulator, scored per 6h quarter of the 24h dev window)

The final is a fresh 6h window, so configs were scored best quarter first, mean
quarter second, −2 per quarter missing the guardrails (≥20 round trips, DD ≤50%).

1. **Sweep 1** (one factor at a time from a first tiered draft): the draft itself was
   bad — seed 0.25, brake at 28%, best quarter +2.34, DD over the guardrail in two
   quarters, full-window sim −5.77. Seed 0.15 alone lifted the best quarter to +8.77.
   Bigger tiers (1.8/4.2/6.5) printed +10.05 in the best quarter but bled more
   everywhere else; partials and loose trailing stops (42% giveback) cut the tail.
2. **Sweep 2** (48-combination grid: seed × tiers × brake × trail × partial): winner
   seed 0.15, tiers 1.4/3.2/5.0, brake 22%/0.3, trail 32%, no partial — quarters
   −2.39, −3.16, −3.35, +8.77, DD ≤0.44 in all four.
3. **Sweep 3** (neighbourhood): the winner sits on a plateau for seed (0.12–0.18 all
   score within 0.15), tiers, and brake scale; arm thresholds are the sharp edge
   (1.4/2.1/3.5 and 1.9/3.0/5.0 both collapse the best quarter to ~+3). Time stop
   250–350 and trailing arm 1.8x both helped.
4. **Sweeps 4–5** (stacking the gains): shipped shape — time stop 350, trailing arm
   1.8x / 26% giveback — quarters **−1.04, −3.05, −1.82, +9.31**, DD 0.24–0.31,
   70–122 round trips per quarter.

## Expected distribution, stated plainly

Median simulated 6h quarter is a loss near 2 SOL; three of four dev quarters lose.
The paid cutoff near +4.85 SOL needs a final window where a coin this bot seeded early
runs hard while the tiers are armed — the +9.31 SOL quarter shows that path exists in
this data at this sizing, which the old 2.2 SOL target could not reach (its best
simulated quarter was +3.58). On the full 24h dev window grade-local prints +0.030
SOL, still 4.82 SOL under the Sharpest cutoff figure, but that is a 24h number against
a 6h cutoff and the two are not the same bet. This is a variance-seeking entry for a
top-10-of-~5,100 ranking, not a positive-expectancy strategy. Guardrails hold with
room in every simulated quarter and on the graded dev window (363 coins, DD 0.436).

## Entry 2 (this entry): sizing up the tier that binds, loosening the stop that kills runners

Entry 1 shipped tiers 1.4/3.2/5.0, hard stop 0.68x, trail 26%, brake scale 0.3 and
graded +0.030 SOL dev24h, sim quarters -1.04/-3.05/-1.82/+9.31. Sweeps 6-10
(tools/sweep6.ts .. sweep10.ts, same quarter scoring: best + 0.5*mean, guardrail
penalty) found:

- Tier 3 size alone does nothing (5->9 SOL identical): the 4.0x arm rarely binds.
  Tier 2 is the binding tier: 3.2->4.0 lifted best quarter 9.31->10.87, and with the
  other entry-2 changes tier2 4.6/5.0/5.5/6.0/6.5 printed best quarters
  12.37/13.08/13.73/14.56/15.30 — monotonic sizing response, not a point fit.
- Earlier arms (1.4/2.0/3.2, 1.5/2.2/3.5) collapsed the best quarter to 3.61/5.61:
  pyramiding into unconfirmed coins bleeds. Arms stay 1.6/2.4/4.0.
- Hard stop 0.55x + trail 23% + brake scale 0.15-0.2 interact: sizing-only
  (tiers 1.8/6/6.5, entry-1 stops) best quarter is only 5.20, the full entry-2 set
  prints 14.56. Mechanism: the looser hard stop keeps the runner through its first
  dip, the tighter trail locks it, the harder brake cuts seed bleed elsewhere.
  Neighbourhood honesty: hard stop 0.5/0.6 and trail 20% each collapse the dev
  runner quarter (best ~4.4/3.1), so part of the dev gain is path-specific. Entry 2
  is therefore a differentiated variance bet beside entry 1, not a replacement.
- Seed 0.12 variants printed similar best quarters but round trips fell to the
  20-trip guardrail floor in one quarter (brake lockout); seed stays 0.15, keeping
  70-124 round trips per quarter.

Shipped entry 2: seed 0.15, tiers 1.8/6.0/6.5, hard stop 0.55x, trail arm 1.8x /
23% giveback, brake 22% -> targets x0.2. Sim quarters -0.20/-2.80/-3.63/+14.56
(mean +1.98 vs entry 1 +0.85; best +14.56 vs +9.31, cutoff ref +4.849), quarter
drawdowns 0.23-0.36, grade-local dev24h +0.228 SOL (entry 1 +0.030), DD 0.418,
362 coins, 396 round trips, guardrails met. Variants graded officially: brake
scale 0.15/tier2 6.0 = -0.268, 0.15/5.5 = -0.128, 0.2/5.0 = +0.596 (best 24h, but
sim best quarter 13.08 vs 14.56 at tier2 6.0; the final is 6h, so tier2 6.0 ships).
