# Two-week wallets · Economist · 2026-12-25

## Question
Under the v0.7.2 rules, how do a casual and a skilled player's wallets go over two weeks, and where do they stall or break? Report only. Trinkets and luck are left out.

**Answer.** At 5 one-Tolcen runs a day, the typical casual wallet is empty by the end of day 3 and gets 3.4 runs a day. The skilled player creeps from 3 to 6 Tolcen. At 2 runs a day both are fine. Staking 4, or moving up a coin, puts everyone's median at 0. The best deal is a skilled player on 2 Tolcen, who climbs: the skilled bot gets back about 103% (99-108, so maybe not over 100), the strongest 108% (104-114).

## Method
- Build: `lab-kit/reports/variants/v0.7.2.html` (PR 5). Coin rules read in the code match the model. I replayed 264 of the lab runs on this build: all identical.
- Runs: `eco-1.csv` (1 coin, 2,500 a bot) and `eco-n.csv` (2 to 4 coins, 1,500 a cell), seeds from 300001. No new bot runs were added to the data.
- Model: 20,000 wallets a row, start 3 Tolcen, 1 a day, whole lab runs drawn at random, the draw at exact odds.
- Bots, not people: casual `coinsimple`, skilled `coin0-m15-m5-x`, strongest `coin0-m99-m15-x`.
- Square brackets: 95% interval from resampling the lab runs. Round brackets: 10-90% of wallets.
- A **dry day** is an opened day that ends before all the wanted runs are played. The daily coin always buys one run, so nobody has a day with none.

```bash
python3 research/sims/wallets.py --csv lab-kit/reports/eco-1.csv,lab-kit/reports/eco-n.csv --boot 30
# one change at a time: --runs 2|10, --attend .6, --nodraw, --start 5|10, --daily 2, --drawcoins 10 --drawdeck 96, --moon 3, --days 60
```

**Fixed in `wallets.py`.** The full-attendance wallets and dry days did not change.
1. A day away reset the dry spell. It now neither ends nor adds to it (casual at 60% attendance: worst tenth 8 opened days, not 4).
2. The interval on dry days wasn't divided by attendance (it said 26-31% where 42-49% is right).
3. "Ever worth an Oric" missed wallets that got there on the daily coin.
4. A new player could miss day 1. They now always open it.

Added: a 2-Tolcen policy, first dry day, and options for draw size, draw odds and Moon price.

## Findings (measured)

### What a run gives back, per 100 staked, draw and Moon tokens included
| Coins | Casual | Skilled | Strongest |
| --- | --- | --- | --- |
| 1 | 82 [76-87] | 94 [89-101] | 101 [95-109] |
| 2 | 79 [74-83] | **103 [99-108]** | **108 [104-114]** |
| 3 | 80 [77-84] | 98 [94-101] | 101 [97-104] |
| 4 | 84 [80-87] | 95 [92-98] | 97 [94-100] |

The draw is 10.4 of each figure.

### Main case: 14 days, 5 runs wanted every day
| Player | Stakes | Median wallet, day 14 | Dry days | Runs a day | Coins in from the draw |
| --- | --- | --- | --- | --- | --- |
| Casual | 1 Tolcen | 0 (0-27) [0-5] | 48% [39-53] | 3.4 | 22% |
| Casual | 2 | 0 (0-18) [0-0] | 71% [68-74] | 2.5 | 26% |
| Casual | 4 | 0 (0-13) [0-0] | 81% [79-83] | 2.2 | 32% |
| Casual | biggest coin owned | 0 (0-2) [0-0] | 77% [74-79] | 2.4 | 28% |
| Skilled | 1 Tolcen | 6 (0-37) [4-8] | 27% [23-32] | 4.2 | 26% |
| Skilled | 2 | 13 (0-51) [8-17] | 34% [30-39] | 3.9 | 38% |
| Skilled | 4 | 0 (0-39) [0-0] | 59% [56-64] | 3.1 | 43% |
| Skilled | biggest coin owned | 0 (0-3) [0-0] | 62% [59-65] | 3.1 | 49% |
| Strongest | 1 Tolcen | 11 (0-43) [9-19] | 23% [18-28] | 4.2 | 26% |
| Strongest | 2 | 20 (0-60) [13-28] | 29% [23-36] | 4.0 | 39% |

"Coins in" leaves out cash-outs: it counts start, daily, draw and Moon coins.

- **Casual, 1 Tolcen:** first dry day is day 3 (median), and the median wallet hits 0 on day 3. On a third of days there is one run. The unluckiest tenth run dry at least 11 days in a row.
- **The draw splits casual players.** 17% hit it in two weeks and end at a median of 27. The other 83% end at a median of 0.
- Raising the stake after a win ("chase") also ends at a median of 0 for all three.
- **Reaching a Lat (625)** by always staking the biggest coin: 0.4% casual, 0.8% skilled, 1.6% strongest. Of those, 92, 82 and 74% had a draw hit.

### How often they play (1 Tolcen a run)
Median wallet on day 14 / dry days.
| Wanted | Casual | Casual, no draw | Skilled | Skilled, no draw |
| --- | --- | --- | --- | --- |
| 2 a day | 8 / 5% | 7 / 6% | 12 / 1% | 11 / 1% |
| 5 a day | 0 / 48% | 0 / 53% | 6 / 27% | 4 / 30% |
| 10 a day | 0 / 73% | 0 / 81% | 0 / 55% | 0 / 64% |
| 5 a day, opened 60% of days | 0 / 48% | not run | 4 / 27% | not run |

Missing days barely changes the share of dry days. Runs wanted per day changes everything.

### Sixty days, 5 a day
Casual on 1 Tolcen: median 13, 38% dry. Skilled: 43 on 1 Tolcen, 75 on 2. Strongest on 2: 105, and 40% have been worth a Lün.

### The rule of thumb
Runs a day = income ÷ (stake × (1 − return)) is right as an **average ceiling** when every coin gets spent. Casual, counting the start coins: 4.2 predicted and measured without the draw, 6.4 against 6.3 with it. It is wrong as a promise. The ceiling is 6.4, yet a casual player wanting 5 plays 3.4, because lucky wallets hold the coins. Dry days stay near 5% at 2 wanted runs and reach 21% at 3. The skill book now says so.

### Small levers (1 Tolcen, 5 a day)
Median wallet / dry days.
| Lever | Casual, day 14 | Skilled, day 14 | Skilled, day 60 | Cost |
| --- | --- | --- | --- | --- |
| Now | 0 / 48% | 6 / 27% | 43 / 16% | |
| Start 5 | 2 / 37% | 8 / 17% | not run | 2 Tolcen, once |
| Start 10 | 5 / 18% | 15 / 5% | 49 / 7% | 7 Tolcen, once. Casual is still sliding on day 14, and 26% dry over 60 days |
| Daily 2 | 14 / 13% | 22 / 3% | 103 / 1% | Ends the drain: casual holds 65 by day 60 |
| Draw 10 coins, 1 in 96 | 2 / 43% | 10 / 23% | 43 / 12% | Same average, but the 25-coin hit goes |
| 3 Moon tokens a Tolcen | 1 / 47% | 7 / 26% | not run | Hardly does anything |

## Recommendations (what I think)
Wallet targets are **our proposals, not Aush's**.
| Proposal | Verdict at 5 runs a day |
| --- | --- |
| Casual runs dry sometimes, not most days | Borderline: 48% |
| Dry spells last days, not the fortnight | Fails for the unluckiest tenth |
| Skilled grows slowly at 1 Tolcen | Holds |
| Past a Lat only through a windfall | Mostly holds |
| The draw is a treat | Holds at 1 Tolcen |

| P | Change | Expected effect | How to verify | Ethical line |
| --- | --- | --- | --- | --- |
| P1 | None to income yet. Slow drain and windfall are both there | | Aush's playtest | Fine |
| P2 | Statistician checks 2 coins for skilled play | Brings the best deal to 100% or under | Fresh seeds, 2 coins | Fine |
| P2 | If week one feels too harsh: start with 10 | Casual dry days 48% to 18% | Playtest, then `--start 10` | Fine: same for all, once |
| P3 | Leave the daily coin at 1 | Keeps coins worth something | | Fine |

## Risks and open questions
- Nobody knows how many runs people want a day. That decides whether this economy feels fair or empty.
- The biggest cash-out in the 1-coin lab runs is 41 coins. Rarer smash wins are missing, so the top end is understated.
- Moving up costs coins and gives nothing extra but bigger numbers. Whether that is enough is Aush's call.
- **For others.** Statistician: 2 coins returns over 100 for the strongest bot. Skinner: is 11 dry days in a row fair, with free practice always open?

## Rerun on v0.7.3, at the paces Aush expects (2026-12-24, 11 PM Chicago)
Aush's guess at how many runs a day people play: one or two, "up to 5 if they like it and if they love it who knows". We used 10 and 20 for "love it". v0.7.3 only changes 2 coins, so everything above about 2 Tolcen is out of date and the rest stands (900 of 900 replayed runs at 1, 3 and 4 coins identical). New 2-coin runs: 2,500 a bot, seeds 310001 to 312500, partly the seeds the two-coin report used.

Median wallet on day 14 (10-90% of wallets) / dry days. Everyone starts with 3.
| Runs wanted a day | Casual, 1 Tolcen | Casual, 2 Tolcen | Skilled, 1 Tolcen | Skilled, 2 Tolcen |
| --- | --- | --- | --- | --- |
| 1 | 12 (7-23) / 0% | 9 (2-30) / 0% | 14 (10-24) / 0% | 13 (6-35) / 0% |
| 2 | 8 (1-29) / 5% | 3 (0-28) / 26% | 12 (5-34) / 1% | 11 (0-38) / 9% |
| 5 | 0 (0-27) / 48% | 0 (0-23) / 69% | 6 (0-37) / 27% | 4 (0-45) / 44% |
| 10 | 0 (0-22) / 73% | 0 (0-11) / 85% | 0 (0-41) / 55% | 0 (0-48) / 65% |
| 20 | 0 (0-11) / 86% | 0 (0-0) / 93% | 0 (0-41) / 72% | 0 (0-51) / 77% |

After 60 days on 1 Tolcen, casual holds 48, 38, 13 and 0 at 1, 2, 5 and 10 runs a day; skilled 54, 53, 43 and 28.

**Measured**
- At 1 or 2 runs a day on 1 Tolcen there is no drain: the daily coin is worth more than the runs lose, so wallets grow.
- At 2 runs a day on 2 Tolcen the casual median holds at 3.
- A casual player wanting 10 gets 4.4 runs a day, and one wanting 20 gets 5.2. The median first dry day is day 1.

**Thought**
- The same coin a day suits a 5-run player and is generous to a 1-run player. Staking more is the natural way for a light player to feel a loss, and nothing in the game suggests it yet. Not a reason to change the rules before a playtest.
- For fans, the free practice run is what is left after the coins. No refill offers.
