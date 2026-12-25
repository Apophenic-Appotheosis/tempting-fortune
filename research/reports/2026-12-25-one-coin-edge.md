# One-coin skill edge, trimmed (v0.7.2, 2026-12-25)

Bots, not people. Returns count Moon tokens at 2 points and the Fortune draw at its exact value (10.4% of the stake), with drawn prizes taken out run by run. 95% intervals.

## The change
At 1 coin, the Pot now grows by at most **2** a spin while you lead (was 3) and still **3** while you are behind. You start **22** behind, not 25. The limit is still off from round 2 while you are behind. Nothing changes at 2 to 4 coins (600 of 600 bot runs identical).

In `TUNE`: `behinds:[22,26,22,18], potCaps:[2,4,4,4], potBehind:[1,0,0,0]`. `potBehind` is a new setting; `capAt()` reads it and the rules text explains it.

## Result at 1 coin
2,500 new deals a row, seeds 270001 on, same deals before and after.

| Bot | Before | After | Change on the same deals | Stake back or better, after |
| --- | --- | --- | --- | --- |
| Casual `coinsimple` | 83 ±5 | 80 ±5 | -2.5 ±2.9 | 31% (was 32%) |
| Skilled, the old yardstick `coin0-m15-m5-x` | 103 ±5 | 94 ±5 | -8.9 ±2.5 | 51% (was 54%) |
| Skilled, spins on at a break-even more often `coin0-m25-m15-x` | 109 ±6 | 101 ±7 | -7.3 ±4.5 | 46% (was 49%) |
| Skilled, never settles for a break-even `coin0-m99-m15-x` | 114 ±6 | 104 ±7 | -9.6 ±4.6 | 40% (was 45%) |

- **The old yardstick wasn't the best bot.** `coin0-m99-m15-x` returned more under the old rules too. Judge changes against it from now on.
- **Runaways:** casual runs ending lost with the Pot at 100 or more went from 6.4% to 4.7%.
- **Big wins stay:** the 25-coin Fortune draw and the Devil and Emperor pair are untouched. The biggest cash-out after the change was 470 points.
- An earlier set (3,000 deals, seeds 260001 on) agrees: casual 87 to 85, old yardstick 107 to 93.
- Eight other skilled styles and the pair hunter, 600 deals each: all between 85 and 95, intervals ±8 to 15.

## Still open
**2 coins may have the same edge.** `coin0-m99-m15-x` returned 112 ±9 at 2 coins, 102 ±7 at 3 and 99 ±6 at 4, on only 500 deals each. This change doesn't touch those.

## Tried and not used
1,000 deals, seeds 250001 on, change against the old rules on the same deals.

| Setting at 1 coin | Casual | Old yardstick |
| --- | --- | --- |
| Limit 2 always, 25 behind | -16 | -15 |
| Limit 2 always, 18 behind | -13 | -17 |
| Limit 4, 25 behind | +9 | +15 |
| Limit 3, 31 behind | -8 | -5 |
| Limit 3, 34 behind | -12 | -7 |
| 2 leading and 3 behind, 25 behind | -8 | -9 |
| 2 leading and 4 behind, 22 behind | +4 | +2 |

Starting further back mostly hurts casual players. With the new limit, moving the start to 25 or 29 cost casual another 6 or 13 points and skilled bots about 1 or less.

## Rerun
`node research/sims/bots-adapted.mjs --game index.html --players coinsimple,coin0-m15-m5-x,coin0-m25-m15-x,coin0-m99-m15-x --stakes 10 --runs 2500 --seed 270001 --jobs 4 --name G_new`

The `prize` column includes `drawPoints`; subtract it, then add 10.4 for the draw's exact value.
