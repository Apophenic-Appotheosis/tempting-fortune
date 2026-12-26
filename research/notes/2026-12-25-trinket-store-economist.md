# Trinket store: effects and prices (tf-economist)

Design only. Aush: trinkets come after the standard rules are settled. Plan for Aush: https://claude.ai/artifact/H8Frqfke7QMZNN3hwsBEDQ. The 25 slots: `/mnt/project-files/handoff/economy/trinkets.csv`.

## Effects on v0.7.4

Stake 4 coins, 1,000 paired runs per bot, seeds 340001 to 341000, no Fortune draw in the difference. Gain in points of return against no trinket, 95% interval. Casual = `coinsimple` (base 79%), skilled = `coin0-m15-m5-x` (base 154%). Most effects were tested far stronger than planned, so the planned size is a guess by scaling, not a measurement.

| Test | Tested strength | Casual | Skilled |
| --- | --- | --- | --- |
| Family Jewels, no Devil in round 1, value -4 | as planned | -4 ±4 | +3 ±6 |
| Family Jewels, value -24 | as planned | -7 ±4 | +2 ±6 |
| Real Feather, Fool lands on spin 1 | as planned | +2 ±7 | +5 ±11 |
| All 1 to 10s start +1 | four suits at once | -1 ±4 | +1 ±7 |
| Majors upside down 3, not 7 | 4x (plan is 6) | -4 ±5 | +27 ±13 |
| No upside-down Pentacles at all | about 3x (plan is one fewer) | +6 ±6 | +43 ±19 |
| Tower always slips away | 20x | -1 ±4 | +15 ±19 |
| World pulled 50% | 10x | +2 ±8 | +21 ±20 |
| Star, Moon, Sun, World pulled 25% | 5x | +5 ±8 | +21 ±17 |
| Tower, Death, Hanged Man, Hermit pushed 50% | 10x | +2 ±6 | +10 ±17 |
| High Priestess, Empress, Emperor, Hierophant pulled 25% | 5x | +1 ±8 | +9 ±16 |
| Strength, Justice, Temperance, Judgement pulled 25% | 5x | +8 ±8 | -5 ±14 |
| Magician, Lovers, Chariot, Wheel pulled 25% | 5x | +1 ±8 | -1 ±13 |
| Hidden 10%, not 20% (1,000 runs, st- series) | 10x | -2 ±5 | +29 ±21 |

Only the Pentacle and Majors results (skilled), Sky (skilled), hidden (skilled) and Jewels at -24 (casual, worse) clear their interval, and 14 tests on two bots will throw up a stray or two.

Slips happen before anything is shown and don't look at the board or the wallet. "Slip every reel" leaves each card's odds the same, so it is cosmetic.

## The Fool

He is on reel I in the deal. He lands on spin 1 in 5.0% of runs normally and 100% with the Feather. The other reading, "somewhere spin 1 could stop", gives 9.8%.

## Store as a drain

`research/sims/store.py`, casual 1-coin runs on v0.7.3, 2 runs a day, 60 days, a 5-run trinket at 0/1/2/4 coins, median wallet. Start 3: 37/19/8/5. Start 60: 46/41/26/5. Start 300: 140/46/35/6. Start 1,500: 462/172/57/14. Start 9,375: 2,560/836/222/34. At 5 runs a day buying raises casual dry days from 38% to 50 to 58%, so it must stay optional.

## Warning

On v0.7.4 the skilled bot returns 302% ±27 at 1 coin and 154% ±9 at 4 (draw included). No store price absorbs that.

## Not tested

Several trinkets at once, any effect at its real small size, court cards, Aces and Kings +1, Swords, Staves and Cups upright, outer reels on v0.7.4 (no measurable effect on v0.6), Jewels that keep away only the upside-down Devil, and the store on v0.7.4.

## How the test builds were made

Copies of v0.7.4 with extra TUNE knobs, saved at `/mnt/project-files/handoff/economy/store4.html` (needs `baseCap=()=>999` for the bots, already in). Knobs: `hidden`, `majorsDown`, `invBias`, `outer`, `push`, `pull`, `noDevil`, `valAdd`, `feather`. `invBias` -1 makes a whole suit upright, not one card. Raw results are in `/mnt/project-files/handoff/economy/effect-runs/`.
