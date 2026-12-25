# No Pot limit, even deal, double the hidden cards · tf-statistician · 2026-12-25
For tonight's playtest build, and whether a third inverted is enough. v0.7.4 with no Pot limit, on cut-down decks; bots only, no person has played this. **The deals:** A = old, every card rolls its own 1 in 3 chance of being inverted, 1 in 10 hidden. B = even, exactly 13 of 40 suit cards and 5 of 16 courts inverted, 1 in 10 hidden. C = old deal, 1 in 5 hidden. **D = even deal, 1 in 5 hidden: tonight's build.**
## Answer
1. **The even deal doesn't slow the Pot.** It adds as many points a spin as the old deal. It trims both ends: 1 to 4 points fewer Pots reach 200 and 1 to 4 points fewer runs go bust, while the middle Pot ends 4 to 10 points higher.
2. **Doubling the hidden cards takes about 0.6 points a spin off the Pot (a tenth), but only while they stay face down.** For a player who turns every card over it is nearly the same game: 819 of 840 runs ended on the same spin with the same prize under B and D.
3. **Yes, Pots still run away on the minors alone.** The Pot gains about 5 points every spin. The casual player's Lot stops growing around spin 8, so the gap keeps widening: about 26 behind after spin 4 and 50 to 60 after spin 12 at 1 coin.
## 1. Pot alone, nobody touches a card (measured)
5,000 runs a row, seeds 340001 to 345000. Middle = half the runs are above it; a bust run counts as 0. The last three rows are only "if Aush ever wants more", not a recommendation.
| Deck | Deal | Points a spin (95%) | SD | 5th to 95th pct | 1 coin: middle Pot after 4 · 8 · 12 · 16 · 20 spins (10th to 90th pct at 20) | Bust / reach 100 / reach 200 | 4 coins: the same | Bust / 100 / 200 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 to 10 | A | 5.6 (±0.1) | 9 | -9 to 22 | 39 · 62 · 80 · 96 · 111 (0 to 218) | 16 / 58 / 15% | 70 · 93 · 112 · 130 · 146 (58 to 250) | 2 / 78 / 26% |
| 1 to 10 | B | 5.6 (±0.1) | 9 | -9 to 21 | 41 · 64 · 83 · 100 · 117 (0 to 202) | 13 / 62 / 11% | 71 · 94 · 115 · 133 · 150 (76 to 232) | 1 / 83 / 23% |
| 1 to 10 | C | 5.0 (±0.1) | 9 | -9 to 20 | 35 · 55 · 72 · 88 · 103 (0 to 200) | 16 / 54 / 10% | 65 · 86 · 104 · 121 · 137 (56 to 230) | 2 / 73 / 20% |
| 1 to 10 | D | 5.1 (±0.1) | 9 | -8 to 20 | 36 · 57 · 75 · 91 · 106 (0 to 186) | 12 / 56 / 7% | 66 · 88 · 106 · 123 · 140 (70 to 217) | 1 / 79 / 16% |
| All minors | A | 5.6 (±0.1) | 11 | -11 to 24 | 40 · 63 · 81 · 96 · 108 (0 to 221) | 19 / 57 / 16% | 70 · 95 · 115 · 132 · 147 (55 to 252) | 3 / 77 / 27% |
| All minors | B | 5.9 (±0.1) | 11 | -10 to 24 | 41 · 66 · 86 · 103 · 118 (0 to 213) | 15 / 63 / 14% | 72 · 97 · 119 · 138 · 155 (72 to 244) | 2 / 84 / 26% |
| All minors | C | 5.0 (±0.1) | 10 | -10 to 23 | 35 · 55 · 72 · 87 · 98 (0 to 202) | 19 / 52 / 11% | 66 · 87 · 106 · 122 · 135 (53 to 234) | 3 / 74 / 21% |
| All minors | D | 5.2 (±0.1) | 10 | -10 to 23 | 36 · 58 · 77 · 92 · 107 (0 to 194) | 16 / 57 / 9% | 67 · 90 · 110 · 127 · 143 (67 to 225) | 2 / 80 / 20% |
| All minors | D at 40% inverted | 3.4 (±0.1) | 9 | -12 to 20 | 28 · 40 · 51 · 59 · 66 (0 to 150) | 27 / 34 / 3% | 58 · 73 · 85 · 96 · 105 (32 to 183) | 6 / 59 / 7% |
| All minors | D at 45% | 2.2 (±0.1) | 9 | -12 to 18 | 21 · 27 · 32 · 35 · 38 (0 to 121) | 38 / 19 / 1% | 53 · 62 · 70 · 76 · 82 (5 to 154) | 10 / 42 / 3% |
| All minors | D at 50% | 1.2 (±0.1) | 9 | -13 to 16 | 15 · 15 · 12 · 8 · 5 (0 to 96) | 49 / 11 / 0% | 47 · 52 · 56 · 59 · 61 (0 to 131) | 17 / 27 / 1% |
## 2. What each change does by itself (measured, same seeds, 95% intervals)
| Deck | Change | Points a spin | 1 coin, spin 20: middle Pot | 90th pct | Reach 200, % points | Bust, % points | 4 coins: middle | 90th pct | Reach 200 | Bust |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 to 10 | Even deal (B, D against A, C) | +0.07 (±0.08) | +4 (+2 to +6) | -15 (-18 to -12) | -3.7 (±0.8) | -3.6 (±0.7) | +4 (+2 to +6) | -16 (-18 to -12) | -3.1 (±1.0) | -1.4 (±0.3) |
| 1 to 10 | Hidden 1 in 5 (C, D against A, B) | -0.56 (±0.04) | -10 (-10 to -8) | -17 (-20 to -16) | -4.4 (±0.7) | -0.7 (±0.6) | -10 (-12 to -8) | -18 (-20 to -15) | -6.2 (±0.8) | -0.0 (±0.2) |
| 1 to 10 | Both (D against A) | -0.48 (±0.09) | -5 (-8 to -2) | -32 (-37 to -29) | -8.2 (±1.1) | -4.3 (±0.9) | -6 (-9 to -4) | -33 (-37 to -29) | -9.4 (±1.3) | -1.4 (±0.4) |
| All minors | Even deal (B, D against A, C) | +0.24 (±0.08) | +10 (+7 to +12) | -8 (-12 to -5) | -2.1 (±0.8) | -3.6 (±0.8) | +8 (+6 to +10) | -8 (-12 to -4) | -1.0 (±1.0) | -1.5 (±0.4) |
| All minors | Hidden 1 in 5 (C, D against A, B) | -0.60 (±0.05) | -10 (-12 to -8) | -19 (-21 to -16) | -4.9 (±0.7) | +0.1 (±0.7) | -12 (-13 to -10) | -19 (-21 to -16) | -6.6 (±0.8) | +0.0 (±0.3) |
| All minors | Both (D against A) | -0.36 (±0.10) | -1 (-4 to +2) | -27 (-31 to -23) | -7.0 (±1.1) | -3.5 (±1.1) | -4 (-6 to -1) | -27 (-31 to -23) | -7.5 (±1.3) | -1.4 (±0.5) |
## 3. With a player (measured)
Casual = `coinsimple`, skilled = `coin0-m99-m15-x`; neither turns a hidden card over. Lead = Lot minus Pot, middle of the runs still going. Four numbers = deals A / B / C / D; ± is the widest of them. Return includes the exact 10.4 points of the Fortune draw.
| Deck | Player | Coins | Runs a deal | Lead after 4 / 8 / 12 spins, A → D | Cash-out ever offered | Stake back or better | Return | Paid under D: middle / 95th pct, points | Paid nothing after a Pot of 100+ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 to 10 | casual | 1 | 500 | -30 / -42 / -62 → -27 / -37 / -51 | 12 / 9 / 15 / 11% (±3) | 8 / 5 / 10 / 8% (±3) | 29 / 21 / 32 / 30% (±6) | 20 / 40 | 47 / 51 / 39 / 42% |
| 1 to 10 | casual | 4 | 500 | -23 / -34 / -53 → -22 / -31 / -46 | 30 / 23 / 31 / 27% (±4) | 18 / 15 / 20 / 17% (±3) | 36 / 31 / 37 / 34% (±5) | 50 / 60 | 61 / 69 / 55 / 58% |
| 1 to 10 | skilled | 1 | 212 | -17 / -28 / -42 → -15 / -21 / -34 | 29 / 33 / 31 / 31% (±6) | 6 / 8 / 9 / 9% (±4) | 38 / 48 / 57 / 47% (±23) | 40 / 70 | 50 / 54 / 45 / 45% |
| 1 to 10 | skilled | 4 | 212 | -10 / -17 / -30 → -9 / -14 / -28 | 51 / 51 / 50 / 51% (±7) | 14 / 15 / 11 / 12% (±5) | 36 / 40 / 32 / 32% (±9) | 70 / 100 | 67 / 73 / 65 / 69% |
| All minors | casual | 1 | 500 | -30 / -48 / -74 → -26 / -40 / -61 | 16 / 17 / 19 / 19% (±3) | 13 / 14 / 16 / 17% (±3) | 52 / 57 / 58 / 66% (±12) | 30 / 70 | 46 / 52 / 41 / 43% |
| All minors | casual | 4 | 500 | -23 / -40 / -64 → -21 / -33 / -53 | 36 / 33 / 40 / 38% (±4) | 25 / 26 / 28 / 30% (±4) | 48 / 49 / 54 / 56% (±6) | 50 / 80 | 58 / 63 / 52 / 57% |
| All minors | skilled | 1 | 208 | -15 / -21 / -41 → -14 / -20 / -39 | 41 / 44 / 38 / 43% (±7) | 17 / 16 / 14 / 17% (±5) | 120 / 128 / 83 / 104% (±43) | 50 / 92 | 50 / 57 / 45 / 49% |
| All minors | skilled | 4 | 208 | -9 / -8 / -26 → -8 / -11 / -32 | 62 / 57 / 61 / 60% (±7) | 24 / 23 / 25 / 22% (±6) | 66 / 64 / 62 / 56% (±14) | 70 / 120 | 60 / 67 / 59 / 63% |
- **Even deal against old:** casual return -5 (±4) and -5 (±3) on suit cards at 1 and 4 coins, +6 (±9) and +2 (±5) on all minors; skilled +4 (±10) over all four rows. No clear gain, a small loss for the casual player on suit cards.
- **Hidden 1 in 5 against 1 in 10, left face down:** 0.55 to 0.57 of the four cards a spin instead of 0.27 (0.8 and 0.4 when no reel is stuck), holding back 1.6 to 1.8 points a spin instead of 0.8 to 0.9. After spin 4 the casual Pot is 5.3 lower (±0.9) and the Lot 2.3 lower (±0.6): gap 3.0 smaller (±0.7), return +6 (±4). Skilled: Pot -5.3 (±1.5), Lot -4.1 (±1.3), return -9 (±13), not clear.
- **Turning every card over** (`:reveal`, same skilled bot and seeds, deal D): after spin 4 the Pot is 8.9 higher (±2.3) and the Lot 8.0 higher (±1.8). Same gap, bigger numbers, return +21 (±16). Under B it was +12 (±15), not clear.
- **More inverted, casual, all minors, 500 runs a stake:** at 40% a cash-out is offered in 23 and 50% of runs (19 and 38% under D), return -3 (±11) and +5 (±6) against D. At 50%: 25 and 70%, return -15 (±14) and +6 (±8).
## 4. All 78 cards: a rough guess only, and what the minors leave out
Pot alone, 1,500 runs a row, Pot counted as it stood when Death ended a run. Middle Pot after spin 20 (10th to 90th pct): A 78 (0 to 232) at 1 coin and 127 (0 to 276) at 4; D 76 (0 to 208) and 118 (2 to 242). Reach 200: A 17 and 25%, D 12 and 20% (-4.5 ±2.0 and -4.9 ±2.4 points). Bust: A 30 and 11%, D 27 and 10%.
The minors leave out all 22 Majors, over a quarter of the deck, and those grow, double, kill and end runs. With them a spin swings nearly twice as much under D (SD 17 against 10), the biggest single spin was 221 points against 93, and Death ended 27 and 33% of hands-off runs early. Casual return under D is 132% (±25) and 86% (±9) on the full deck (400 runs a stake) against 66 and 56% on the minors, so Majors carry much of the payout. How people use them is what the playtest is for.
## Why (measured)
- **The old deal's biggest Pots came from lucky deals.** It inverted 9 to 18 of the 40 suit cards (middle 90% of runs). At 4 coins, 64% of Pots reached 200 with 10 or fewer inverted, 4% with 16 or more. The even deal always gives 13. With the courts it gives 18 of 56, a hair under a third, so B adds slightly more than A.
- **Stuck reels are the real brake.** A face-up inverted Pentacle stops its reel until someone pulls it. With nobody pulling, about 2 of 4 reels are stuck by spin 20 and the Pot slows from 7 points a spin (spins 1 to 4) to 4 (spins 17 to 20). If reels never stuck, D would add 7.3 (suit cards) and 7.8 (minors) a spin (3,000 runs).
- **A face-down card can end a run before you may turn it.** The spin scores first, without it. Seed 340071, all minors, 1 coin: the first row is worth -3 face up, but with three of its cards face down it scores -12 and the run is over on spin 1. At 1 coin this ends 1.0% of runs on spin 1 under D (0.8 to 1.3) and 0.5% under B.
## What I think
- **D is fine for the playtest.** Keep the even deal because every run then starts from the same mix, not as a brake on Pots. A third is a fair place to start.
- **If Pots still run too fast in the playtest, move the inverted share, and try 40% before 50%.** 40% takes a third off Pot growth and cuts 4-coin Pots reaching 200 from 20% to 7%. But the Lot shrinks too, more 1-coin Pots go bust, and casual return shows no clear change.
- **Hidden cards are a choice, not a brake.** Watch whether people turn them over; the bots say it pays.
## Method and limits
`research/sims/minor-decks.mjs` runs it, `minor_decks.py` prints the tables, rows in `lab-kit/reports/minors-*.csv`. Same seeds from 340001 for every deal. Skilled returns rest on about 210 runs: rough. Reels here hold 10 or 14 cards, not 19 or 20. Checks: scoring worked out by hand gives 8.55 and 7.28 points for the first spin on suit cards (B, D); the lab gave 8.52 (±0.31) and 7.24 (±0.28). 480 replays at real stakes matched section 1's shortcut exactly.
