# Coins and what skill exploits · tf-theorist · 2026-12-24
Provisional, bots only. v0.6.0.
## Question
1. What does a skilled player exploit, and what is each piece worth? 2. Can a coin-paid variant on `big-fortune` meet the marks in `reports/2026-12-24-coins-luck-frame.md`?

## Result
- No single card is the exploit. Skill is choosing cards that keep scoring, and hanging cards (mostly Pentacles).
- **The Moon is the one real exploit left.** It pays outside the Pot, and earlier return tables did not count its tokens. On `big-fortune`, hanging it and waiting takes the skilled player from 131% to 173% at stake 10 with tokens counted.
- `coins` meets most marks but **fails two**: 1 coin returns 116% to the best skilled bot (mark 110), and 1 to 4 coins are 21 points apart (mark 15).

## 1. Ablation
`ablH-R:tag` bots in `bots-adapted.mjs`: `abl0-x` plays the same runs as `builder`, `abl6-m15` the same as `patient6-m15` (100 of 100 runs identical each). One habit removed at a time. 400 runs a cell, seeds 100001-100400, stakes 10 and 30 only (not 20). Figure = change in return averaged over the two stakes, paired by seed, 95% bootstrap. `big-fortune` uses exact card odds. Moon tokens excluded unless stated. A combined habit is not the sum of its parts.

| Habit removed (builder) | Today | big-fortune | Verdict |
| --- | --- | --- | --- |
| (return with all habits, 10 / 30) | 278 / 142 | 125 / 113 | |
| Choosing by what stays on the board (`now`) | -131 (-177,-97) | -40 (-51,-28) | Healthy, the core skill |
| Every move except Pull (`onlypull`) | -113 (-157,-82) | -34 (-43,-24) | Healthy |
| Hanging cards | -73 (-116,-41) | -15 (-23,-7) | Healthy |
| Pentacles anywhere | -63 (-102,-34) | -13 (-21,-5) | Healthy once the Pot limit is on |
| Holding at most 1 / 2 / 3 spread cards | -98 / -88 / -44 | -26 / -13 / -5 | Healthy |
| Taking cards out of the spread | -36 (-73,-11) | -2 (-7,+4) | Healthy |
| Turning | -8 (-20,0) | -1 (-3,+2) | Nothing to trim |
| Emperor | -8 (-17,0) | -1 (-3,+2) | Nothing to trim |
| Devil / Star / Death / Hermit | -3 / -2 / 0 / +2 | +1 / +1 / -1 / 0 | Nothing to trim |
| World, Moon, Strength, Judgement, Wheel, High Priestess, Aces | not run | -3 to +1 | Nothing to trim |
| Added: reveal every hidden card first | -12 (-58,+24) | +2 (-6,+10) | No clear effect |
| Added: ride until 15 behind (`abl0-m15`) | **+57 (+25,+92)** | **-28 (-37,-20)** | Trim. The Pot limit of 4 already does it |
| Added: hang the Moon and wait (tokens counted, stake 10 / 30) | not run here | **131 to 173 / 116 to 139** | **Trim** |

| Habit removed (patient6-m15) | Today | big-fortune |
| --- | --- | --- |
| (return, 10 / 30) | 375 / 165 | 98 / 86 |
| Riding (cash at first win) | -59 (-96,-29) | +26 (+18,+33) |
| Looking 6 spins ahead rather than 0 | -3 (-17,+14) | -1 (-4,+2) |
| `now` | -190 | -13 (-28,+1) |
| Hanging / Pentacles / at most 2 cards | -138 / -110 / -138 | -8 / -3 / -4 |
| Emperor / Devil / Death | -33 (-56,-15) / -4 / -11 | not run / -1 / not run |

"No card" bots only refuse to *move* the card into the spread or Gallows. Cards that arrive by themselves (Death, Hermit, Fool) still act, so those rows are lower limits.

Trims:
- Riding: the Pot limit (at most 4 a spin). Already in.
- Moon: a Moon token is worth a fifth of a coin (`moonValue:2`). Keeps the Moon uncapped, as Aush decided. A cap of 1 token a run (`moonRunCap:1`) also works but goes against that decision.
- Pentacle limit (`pentTop` 10 or 5): tested, changed skilled return by 2 points or less. Not worth a rule.

## 2. The `coins` variant
`lab-kit/reports/variants/coins.html`, `research/sims/variants/coins.patch` (applies to `index.html`, rebuilds the file exactly).
Player words: "Stake 1 to 4 coins. Each opens the Pot with 10 points. You start 42 / 36 / 30 / 24 points behind, and the Pot grows by at most 4 a spin. Cash out and you get 1 coin for every full 10 points; the rest is lost. When a run ends, win or lose, a number from 1 to 240 is drawn: each coin staked is one winning number, and a hit pays 25 coins. Pure chance. Five Moon tokens make a coin. No rescue coin."
Settings: `stakes:[10,20,30,40], potCap:4, behind:42, closer:6, coinPay:true, coinChange:0, moonValue:2, rescue:false, pentTop:Infinity, draw:'run', drawCards:[1,2,3,4], drawDeck:240, drawPrize:250`.

Why the draw is on every run: tied to a win, the even odds (1 to 4) multiply with the win rate, which rises with the stake. Casual 200+ wins then came 1 in 240 at 1 coin and 1 in 39 at 4 coins. On every run it is exactly 240 / 120 / 80 / 60, adds 10.4 points at every stake, and gives skill no extra big wins.
Why round down: paying change in fifths (`coinChange:2`) raised best skilled return by about 7 to 15 points and casual by 12 to 14, and made a bigger coin better than four smaller ones, because the smallest coin has no change to give.

### Final setting, two windows, 3,000 runs a cell (seeds 101001-104000)
Return = coins paid without the draw + the exact 10.4 points. Moon tokens add 0.1 to 1.6 points and are not included. "Profit" and "stake back" are before the draw. Best skilled = higher of two bots.

| Coins | Player | Return (95%) | Profit | Stake back or better | 200+ exact | 200+ seen | Max | Skilled / casual |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | casual `coinsimple` | 85 (82-89) | 33% | 34% | 1 in 240 | 1 in 273 | 280 | |
| 2 | | 77 (75-80) | 41% | 42% | 1 in 120 | 1 in 115 | 290 | |
| 3 | | 80 (78-83) | 47% | 50% | 1 in 80 | 1 in 91 | 300 | |
| 4 | | 84 (82-86) | 51% | 54% | 1 in 60 | 1 in 51 | 300 | |
| 1 | skilled `coin0-m15-m5-x` | 116 (112-119) | 43% | 56% | 1 in 240 | 1 in 300 | 280 | 1.36 (1.29-1.43) |
| 2 | | 100 (97-102) | 48% | 63% | 1 in 120 | 1 in 143 | 280 | 1.29 |
| 3 | | 95 (93-98) | 48% | 66% | 1 in 80 | 1 in 73 | 290 | 1.19 |
| 4 | skilled `coin0-5-0-x` | 95 (93-96) | 26% | 75% | 1 in 60 | 1 in 58 | 300 | 1.13 |

A second casual, `coinfirst`, takes the first offer even at break-even: 81 / 79 / 86 / 92%.
Moon hanger (1,500 runs, seeds 101001-102500, tokens at a fifth counted): 111 / 99 / 94 / 93%. Not clearly above the best skilled bot in the same window (112 / 98 / 95 / 94), so the trim holds.

### Marks
| Mark | Result |
| --- | --- |
| Casual 70-90% | Pass for `coinsimple`; `coinfirst` 92 at 4 coins, just over |
| Best skilled 90-110% | **Fail at 1 coin (116)**; pass at 2, 3, 4 |
| Ratio 1.4 or less | Pass; at 1 coin the interval reaches 1.43 |
| Skilled gets the stake back more often | Pass: 56-75% against 34-54% |
| 200+ 1 in 60 to 250, skilled at most 2x | Pass by exact odds, equal for everyone. 1 in 60 is on the edge |
| Big wins at least as large a share as any single exploit | Pass for each card or trick (10.4 points against 8 or less for Pentacles or hanging). The general habit of choosing cards that keep scoring is worth 22 |
| 1 to 4 coins within 15 points | Casual pass (8). **Skilled fail (21)** |
| 1 big coin about equal to 4 small | Casual equal (85 / 84). **Skilled fail: 1 big wins, 116 to 95** |
| Ladder: nobody grows without limit | **Fails in principle**: 116% at 1 coin is the same on every rung. Not simulated |

### Settings tried: 12 (400 runs a cell, seeds 100001-100400, unless noted)
Return at 1 / 4 coins, draw included at 1 in 240 per coin, tokens excluded. Skilled = best bot tried.
| # | Setting | Casual | Skilled |
| --- | --- | --- | --- |
| 1 | cap 4, behind 50, closer 5 | 71 / 71 | 98 / 94 |
| 2, 3 | cap 4, 40, 5, Pentacle limit 10; 5 | 83 / 80; 81 / 80 | 103 / 94; 102 / 96 |
| 4 | cap 4, 40, 5 | 83 / 80 | 108 / 94 |
| 5 | **cap 4, 42, 6 (chosen)** | 81 / 81 | 108 / 96 |
| 6 | 5 + change in fifths | 93 / 95 | 123 / 104 |
| 7, 8 | 5 + Moon limit 2; 1 token a run, tokens counted at a full coin | 91 / 84; 88 / 83 | 127 / 100; 114 / 97 |
| 9 | cap 4, 44, 7 | 76 / 82; on 1,500 runs (102501-104000) 86 / 87 | 104 / 96; 119 / 96 |
| 10 | cap 3, 42, 6 | 66 / 73 | 85 / 86 |
| 11 | cap 3, 36, 5 | 72 / 75; on 1,500 runs (104001-105500) 80 / 76 | 89 / 89; 91 / 88 |
| 12 | cap 5, 44, 7 | 87 / 89 | 126 / 104 |

I ran the 1,500-run check on settings 5, 9 and 11, then went back to 5 and ran it on a second window. So the final table is not a clean one-shot test. Setting 11 passes the 15-point spread and the ratio (at most 1.18 between any two bots), but the skilled bots sink to 82-88% at 2 to 4 coins, below the mark.
The first window gave 111 at 1 coin, the second 119. Windows of 1,500 runs differ by that much.

### What I think would fix 1 coin (not tested)
Starting further behind is the wrong lever: from 42 to 50 behind costs casual about 10 points and skilled about 5. The Pot limit is the right one: 4 to 3 took about 23 points off the best skilled bot at 1 coin and 15 off casual. Between 3 and 4 there is no whole number, so try a Pot limit of 3 at 1 coin and 4 at 2 to 4 coins, with 1 coin starting about 30 behind.

### `coins` ablation (setting 5, 400 runs, 1 and 4 coins, base bot 98 / 83 without the draw)
`now` -22 (-31,-13), `onlypull` -17, `nohang` -8, `nopent` -8, `max2` -2, Emperor -1, Devil 0. Taking break-evens at once: -3 (-6,+1), so choosing the rounding moment is worth little.

## Best line of play, as a rule
Pull and hang cards that keep scoring every spin. If the offer is only your stake back, spin on unless your kept cards trail the Pot by 15 or more. Take the first real profit, but wait one more spin if that spin can reach the next coin and you trail by less than 5.

## Exploits
| Severity | What | How a person finds it | Seed | Smallest fix | Might break |
| --- | --- | --- | --- | --- | --- |
| High | Moon waiting | The Moon says "pays tokens"; hang it upright, don't cash out | `coin0-m5-x-x:moon`, 1 coin, seed 100270: pays 11 Moon tokens (110 points at a full coin each) beside a 10 prize | Token worth a fifth of a coin | Makes the Moon feel small |
| Medium | Always stake 1 coin | Compare rungs | table above | Separate Pot limit for 1 coin | One more number to explain |
| Low | Fold at once for the draw | Start, fold | any | None needed: returns 10% | |

## Checks
- `checks.mjs`: 5 of 8 on `coins.html`. The 3 failures are tests that expect exact points (12 back, 25 won, 343 jackpot); coins pay 10, 20 and 340. With `coinPay:false`, 8 of 8.
- Fuzz: 100 runs, 4,787 moves, no problems. Patch rebuilds the file exactly.
- The file has one kind of coin. The four-kind wallet and exchange are not built.
- A Pot under 10 pays 0 coins on cash-out.

## Commands
```
V=lab-kit/reports/variants
node research/sims/bots-adapted.mjs --name a --game $V/big-fortune.html --tune '{"drawPrize":0}' --players abl0-x,abl0-x:now,abl0-x:nohang --stakes 10,30 --runs 400 --seed 100001 --jobs 2
node research/sims/bots-adapted.mjs --name b --game $V/coins.html --players coinsimple,coinfirst,coin0-m15-m5-x,coin0-5-0-x --stakes 10,20,30,40 --runs 1500 --seed 101001 --jobs 2
```
CSVs: `lab-kit/reports/co-*.csv` (gitignored). `drawPrize:0` gives the prize without the draw.

## For others
- tf-statistician: confirm 1 coin for `coin0-m15-m5-x` and `coinsimple` on seeds from 106001, and count Moon tokens in every return table from now on.
- tf-skinner: the draw also happens after a lost run. Is that fair chance, or a consolation that softens losing?
- tf-designer: the jackpot of 343 pays 34 coins; 350 would pay 35. Aush's number, so his call.
