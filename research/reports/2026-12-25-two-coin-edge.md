# Two-coin skill edge, trimmed (v0.7.3, 2026-12-25)

Bots, not people. Returns count Moon tokens at 2 points and the Fortune draw at its exact value (10.4% of the stake), with drawn prizes taken out run by run. 95% intervals.

## Was the edge real?
Yes at 2 coins, no at 3 and 4. v0.7.2, 2,500 deals a cell, seeds 290001 on.

| Bot | 2 coins | 3 coins | 4 coins |
| --- | --- | --- | --- |
| Casual `coinsimple` | 78 ±4 | 80 ±3 | 84 ±3 |
| Skilled `coin0-m15-m5-x` | 104 ±5 | 98 ±4 | 97 ±3 |
| Strongest `coin0-m99-m15-x` | 108 ±5 | 101 ±4 | 98 ±3 |

A second set (seeds 300001 on) gave the strongest bot 106 ±4 at 2 coins. Both together, 5,000 deals: 107 ±3.

## The change
At 2 coins, the Pot now grows by at most **3** a spin while you lead (was 4) and still **4** while you are behind. You start **22** behind, not 26. The limit is still off from round 2 while you are behind. Nothing changes at 1, 3 or 4 coins (600 of 600 bot runs identical).

In `TUNE`: `behinds:[22,22,22,18], potCaps:[2,3,4,4], potBehind:[1,1,0,0]`. No other rule code changed. It is the same shape as the one-coin fix.

## Result at 2 coins
2,500 deals a row, seeds 300001 on, not used to choose the setting, same deals before and after.

| Bot | Before | After | Change on the same deals | Stake back or better, after |
| --- | --- | --- | --- | --- |
| Casual `coinsimple` | 77 ±3 | 78 ±3 | +1.1 ±2.0 | 41% (was 41%) |
| Skilled `coin0-m15-m5-x` | 100 ±4 | 94 ±3 | -5.7 ±2.3 | 60% (was 61%) |
| Strongest `coin0-m99-m15-x` | 106 ±4 | 100 ±4 | -6.4 ±2.2 | 55% (was 57%) |

- **Runaways stay, a little rarer:** casual runs ending lost with the Pot at 100 or more went from 8.7% to 6.4%.
- **Big wins stay:** the 25-coin Fortune draw and the Devil and Emperor pair are untouched. Cash-outs of 200 points or more by the strongest bot: 4 in 2,500 runs, was 6 (too few to tell apart). The biggest was 430, was 420.
- **Other skilled styles:** `coin0-m99-x-x` returned 100 ±4 on the same 2,500 deals. Five more, the offer-hiding trick included, returned 98 to 102 on 500 deals each (±8, seeds 311001 on).

## Settings compared
1,000 deals, seeds 290001 on, change against v0.7.2 on the same deals.

| Setting at 2 coins | Casual | Strongest |
| --- | --- | --- |
| 3 leading, 4 behind, 26 behind at the start | -4.2 ±1.7 | -8.6 ±3.0 |
| 3 leading, 4 behind, 24 behind at the start | -1.6 ±2.5 | -8.8 ±3.2 |
| **3 leading, 4 behind, 22 behind at the start** | +1.8 ±2.9 | -8.6 ±4.0 |
| 3 leading, 5 behind, 24 behind at the start | +2.5 ±2.6 | +0.6 ±3.5 |

The leading limit does the trimming. The closer start only gives casual players back what it costs them.

## Rerun
`node research/sims/bots-adapted.mjs --game index.html --players coinsimple,coin0-m15-m5-x,coin0-m99-m15-x --stakes 20 --runs 2500 --seed 300001 --jobs 4 --name F_new`

The `prize` column includes `drawPoints`; subtract it, then add 10.4 for the draw's exact value.
