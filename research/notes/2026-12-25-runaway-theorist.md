# Runaway Pots on the coin rules · tf-theorist · 2026-12-25
Provisional, bots only. v0.6.0 at commit 469c846.

## Question
How much Pot growth can `coins3` give back and still keep casual 70-90%, best skilled 90-110%, ratio at most 1.4, and no unlimited growth on the ladder?

## Answer
**From round 2 on, take the Pot limit off, but only on spins pulled with no cash-out on offer.** Runaways return and patient riders gain nothing.
**It is not ready to ship at 1 coin.** A new trick bot reaches 116% (±11) there, and the plain skilled bot 107% (±8). Both can sit above 100, so a skilled player could grow on the 1-coin rung. 2 and 3 coins were not tested against the riders or the trick. 4 coins passes.

Player words: "In round 1 the Pot grows by at most 3 (4 if you stake more than one coin). After that it can run away. It only slows down on a spin you pull while a cash-out is on offer."

Settings (`lab-kit/reports/variants/coins4.html`, `research/sims/variants/coins4.patch`): `potCaps:[3,4,4,4], potLoose:[0,999,999,999,999], potWhen:'behind', potShare:0, payTop:9999, behinds:[25,26,22,18]`; everything else as `coins3` (Devil + Emperor on, draw 1 in 240 per coin, Moon token a fifth of a coin). The game shows "Next spin: Pot +3 at most / no limit".

## Runaway measure
**Runaway end:** the run pays nothing, the last recorded board has the Pot 30+ above the Lot, and the Pot grew 30+ over the last four recorded spins.
**Pot surge:** the Pot grows 30+ over any four spins, whatever the result. Impossible under `coins3` by normal spins.

## Why the capped game has no runaways (measured)
Under `coins3` 56% of casual 1-coin runs and 25% of 4-coin runs end in a **bust** (Pot at zero); the median bust in the 400-run screen was spin 3 at 1 coin. The limit stops the Pot rising, not falling. And most wins come in rounds 1 and 2, so loosening only rounds 4 and 5 touches few runs.

## Settings tried: 8
400 runs a cell, seeds 150001-150400, 1 / 4 coins. Returns include the exact 10.4 points of the draw and Moon tokens at 2 points. Skilled = `coin0-m15-m5-x`; rider = higher of `coin0-0-0-0` and `coin6-m15-m15-m15` (only the first in 5 to 7). Intervals are about ±13 / 6 casual, ±10 / 7 skilled, ±10-50 / 15-20 riders.
| # | Limit | Start behind | Casual | Skilled | Rider | Casual runaway ends |
| --- | --- | --- | --- | --- | --- | --- |
| – | `coins3` | 30 / 24 | 97 / 88 | 95 / 94 | 87 / 97 | 0 / 0% |
| 1 | None in rounds 4-5 | same | 98 / 90 | 102 / 103 | **154** / 118 | 1.5 / 1.5% |
| 2 | 3, 4, 6, 10, none | same | 106 / 92 | 103 / 101 | **156** / 114 | 1.2 / 0.8% |
| 3 | None from round 3, only while behind | same | 93 / 83 | 98 / 94 | 88 / 96 | 3.2 / 3.0% |
| 4 | None at all, only while behind | same | **69 / 52** | **232** / 122 | 206 / 117 | 23 / 22% |
| 5 | None from round 2, only while behind | same | 78 / 74 | 94 / 91 | 86 / 94 | 9.0 / 7.2% |
| 6 | **5, closer start (chosen)** | 25 / 18 | 88 / 82 | 97 / 97 | 91 / 99 | 6.0 / 4.2% |
| 7 | 6, round 1 limit +3 | 25 / 18 | 101 / 89 | **124** / 103 | 115 / 105 | 7.0 / 5.5% |
| 8 | 6, with 2 and 3 coins closer (26, 22) | | final table | | | |

Setting 6 at 2 and 3 coins (30 and 24 behind) gave casual 69 and 76, so 8 moves only those two. 1 and 4 coins are the same in 6 and 8.
Not run, by reasoning only: limit as a share of the Pot, and a payout ceiling. Both settings exist in the file (`potShare`, `payTop`) but are untested.

Today's rules, same seeds, 400 runs, runaway ends: `simple` 14% at stake 10 and 23% at 30; `abl0-x` (builder) 6 and 15%; `patient6-m15` 13 and 20%. Surges 40-80%.

## Finalist, fresh seeds 152001-153500, 1,500 runs a cell
| Coins | Player | Return (95%) | Profit | Stake back or better | Runaway end | Surge | 95th pct / biggest Pot | Most paid, no draw | ÷ casual (95%) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | casual `coinsimple` | 83 (±7) | 30% | 31% | 4.3% | 14% | 125 / 636 | 170 | |
| 2 | | 79 (±5) | 39% | 41% | 5.2% | 18% | 153 / 649 | 260 | |
| 3 | | 81 (±4) | 45% | 48% | 3.5% | 13% | 128 / 464 | 290 | |
| 4 | | 86 (±4) | 50% | 54% | 2.4% | 9% | 112 / 474 | 390 | |
| 1 / 4 | casual `coinfirst` | 69 / 91 (±4 / 2) | 6 / 13% | 48 / 58% | 1.9 / 1.3% | 7 / 5% | 76 / 82 | 110 / 140 | |
| 1 | skilled `coin0-m15-m5-x` | 107 (±8) | 31% | 54% | 0.5% | 4% | 33 / 292 | 280 | 1.29 (1.16-1.41) |
| 2 | | 101 (±4) | 43% | 63% | 0.9% | 6% | 60 / 304 | 260 | 1.28 (1.20-1.36) |
| 3 | | 98 (±4) | 44% | 68% | 0.5% | 4% | 53 / 314 | 290 | 1.21 (1.14-1.28) |
| 4 | | 97 (±3) | 44% | 69% | 0.3% | 3% | 55 / 374 | 310 | 1.12 (1.07-1.17) |
| 1 / 4 | rider `coin0-0-0-0` | 89 / 91 (±7 / 3) | 9 / 18% | 57 / 69% | 0.5 / 0.3% | | | 370 / 210 | 1.06 / 1.06 |
| 1 / 4 | rider `coin6-m15-m15-m15` | 86 / 79 (±13 / 4) | 12 / 19% | 37 / 47% | 1.3 / 0.9% | | | 770 / 850 | 1.03 / 0.91 |
| 1 / 4 | pair hunter `chasehold` | 95 / 98 (±10 / 4) | 7 / 12% | 64 / 78% | 0.5 / 0.2% | | | 640 / 710 | 1.14 / 1.14 |
| 1 / 4 | Moon waiter | 105 / 97 (±8 / 3) | 20 / 30% | 56 / 71% | 0.8 / 0.4% | | | 390 / 280 | 1.26 / 1.13 |
| 1 / 4 | **trick `coin0-m15-m5-x:dodge`** | **116** / 99 (±11 / 3) | 32 / 45% | 55 / 70% | 0.5 / 0.3% | | | 590 / 410 | **1.39 (1.25-1.57)** / 1.15 |

Cost against `coins3`, same 1,500 seeds, paired, 1 / 4 coins: casual -3.4 (±4.4) / +1.6 (±2.4); skilled **+8.4 (±4.8)** / +1.8 (±1.7). Same-seed `coins3`: casual 87 / 84, skilled 99 / 95. Casual busts 56 to 52% at 1 coin, 25 to 23% at 4.
The looser limit costs casual about 14 to 19 points by itself (setting 5 against `coins3`); starting closer buys most of that back.

## Marks
| Mark | Result |
| --- | --- |
| Casual 70-90% | `coinsimple` passes at all four. `coinfirst` just outside at 1 and 4 (69, 91) |
| Best skilled 90-110% | **Fails at 1 coin** (116 with the trick; 107 without). Passes at 4. At 2 and 3, 101 and 98, but only one skilled bot was run |
| Ratio at most 1.4 | 1.39 at 1 coin with the trick, interval up to 1.57. **Not safe** |
| No unlimited growth on the ladder | **Not shown.** Any return above 100% grows on average. Ladder not simulated for `coins4` |
| Runaways back | Partly: casual 2.4 to 5.2% of runs, against 14 to 23% for `simple` today and 0 in `coins3` |

## The trick
When your kept cards already lead the Pot but a cash-out is lit, use a move that puts it out (lowers this spin's Lot), then pull: the Pot grows freely and pays more. Worth 8.8 (±8.1) points at 1 coin and 2.5 (±2.3) at 4, paired. At 1 coin much of the total rests on one run (seed 153351: 590 instead of 10); without that run the bot is still at 112.
See it: `coin0-m15-m5-x:dodge`, 1 coin, seed 153351.
**Smallest fix, untested:** hold the limit when a cash-out is on offer *or* when the kept cards alone beat the Pot. It should not cost casual much. It may trim some catch-up wins.
**Second lever, partly tested:** 1 coin starting 30 behind instead of 25 took casual down 10 and skilled down 3 in the screen (settings 6 to 5), so it cannot fix the ratio alone.

## Ethical line
The limit depends on the board in this run, never on past wins or losses, and is shown before the pull. But it is harsher on a player who is behind. Someone should judge whether that feels fair.

## Checks
- `coins4` with the new settings at zero and `coins3` start values plays the same as `coins3` on 100 of 100 runs.
- `checks.mjs`: 5 of 9, same as `coins3`. Three failures expect exact points; the fourth is the face-down Major leak in the old base. The patch also applies to today's `index.html`; there, with `coinPay:false`, 9 of 9.
- Fuzz: 100 runs, 4,925 moves, no problems. It only stakes 10, 20 and 30.
- The patch rebuilds the file exactly from 469c846.
- Compute: about 27 minutes on 2 cores, slightly over the 25 allowed.

## Commands
```
V=lab-kit/reports/variants
node $V/runaway-batch.mjs --game $V/coins4.html --players coinsimple,coin0-m15-m5-x:dodge --stakes 10,40 --runs 1500 --seed 152001 --name rw-x   # adds drawPrize:0 and potCap 3 or 4
python3 $V/runaway-table.py rw-x
```
Both scripts and the `rw-*.jsonl` rows are in gitignored `lab-kit/reports/`. New bot tags `shield` and `dodge` are in `bots-adapted.mjs`; `shield` (keeps the offer lit) gained nothing in 400 runs. Importing `bots-adapted.mjs` inside a worker thread starts its own runner as well, so the script uses child processes.

## For others
- tf-statistician: after the trick fix, confirm 1 coin on fresh seeds, run riders, Moon and `dodge` at 2 and 3 coins, then the ladder.
- tf-skinner: is "the Pot runs only while you are behind" fair and readable?
- tf-orchestrator: the exploit log still needs a row for the `dodge` trick; I was told not to edit other files.
