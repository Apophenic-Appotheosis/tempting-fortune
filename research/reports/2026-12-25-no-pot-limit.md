# No Pot limit, and how far more inverted cards go (v0.7.4, 2026-12-25)

Bots, not people. Returns count Moon tokens at 2 points and the Fortune draw at its exact value (10.4% of the stake), with drawn prizes taken out run by run. 95% intervals. The full deck is in play, Majors included.

## Short answer
- **Without the limit, skilled play pays far too well.** Skilled bots get back about 150 to 400% of the stake, depending on the coins staked. With the limit it was about 100%.
- **Casual players still get a slow drain**, about 88% on average, though at 1 coin they come out slightly ahead.
- **More inverted cards do rein in runaway Pots, but no share meets every target.** 50% gets skilled play closest to break-even, about 119%, but casual players fall to about 66%.
- **Our pick is 45%.** Casual players keep a slow drain (76%), skilled returns fall from about 275% to about 154%, and casual runs lost to a Pot of 100 or more fall from about 1 in 3 to 1 in 10. The cost is busts: 38% of casual runs, up from 17%.
- The share in the game is still a third. Aush picks.

## What changed in v0.7.4
- The Pot takes the whole score of every spin, in every round, ahead or behind.
- Exactly a third of each group is dealt inverted: 13 of 40 suit cards, 5 of 16 courts, 7 of 22 Majors.
- Each card has a 1 in 5 chance of being dealt hidden (was 1 in 10).

Aush's words are in the spec, `research/handoff/rules-balance/SPEC.md`, under "Standing rulings".

## v0.7.4 as built, by coins staked

| Bot | Deals | 1 coin | 2 coins | 3 coins | 4 coins |
| --- | --- | --- | --- | --- | --- |
| Casual `coinsimple` | 2,000 | 111 ±10 | 85 ±6 | 77 ±5 | 81 ±4 |
| Strongest on v0.7.3 `coin0-m99-m15-x` | 4,000 | 345 ±39 | 215 ±20 | 171 ±14 | 154 ±10 |
| Skilled `coin0-m15-m5-x` | 500 | 355 ±49 | 234 ±28 | 185 ±17 | 166 ±13 |
| The strongest, turning hidden cards over first `coin0-m99-m15-x:reveal` | 500 | 400 ±85 | 260 ±48 | 213 ±37 | 191 ±30 |

The 4,000-deal row comes from the planning bot study's runs (`v074-old-bot-4000.csv` in `handoff/reel-memory/results/`). For comparison, v0.7.3 gave casual players 80, 78, 80 and 84% and its strongest bot 104, 100, 101 and 98%.

## More cards inverted
Averages over 1 to 4 coins. "Skilled" is `coin0-m15-m5-x:reveal`, one of the two strongest bots found with no limit. The second average counts each cash-out as at most 5 times the stake, so one huge win can't swing it.

| Inverted | Bot | Deals | Return, 1 / 2 / 3 / 4 coins | Average | Average, wins counted up to 5x | Stake back or better | Bust | Lost with the Pot at 100+ | Wins of 100+ | Wins of 200+ | Spins |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A third | casual | 4,000 | 110 / 85 / 76 / 81 | 88 ±4 | 83 ±3 | 33% | 17% (29% at 1 coin) | 32% | 2.1% | 0.23% | 11.4 |
| A third | skilled | 940 | 414 / 272 / 223 / 191 | 275 ±43 | 194 ±10 | 59% | 16% (29% at 1 coin) | 22% | 17.0% | 2.74% | 9.6 |
| 40% | casual | 2,000 | 99 / 81 / 75 / 82 | 84 ±5 | 81 ±4 | 34% | 28% (42% at 1 coin) | 17% | 1.5% | 0.06% | 10.0 |
| 40% | skilled | 940 | 303 / 207 / 178 / 159 | 212 ±42 | 152 ±9 | 50% | 31% (47% at 1 coin) | 15% | 11.1% | 1.65% | 8.7 |
| 45% | casual | 2,000 | 87 / 73 / 69 / 76 | 76 ±5 | 74 ±4 | 31% | 38% (53% at 1 coin) | 10% | 1.1% | 0.05% | 9.3 |
| 45% | skilled | 940 | 206 / 148 / 130 / 131 | 154 ±19 | 125 ±9 | 43% | 43% (59% at 1 coin) | 8% | 8.3% | 0.96% | 8.2 |
| 50% | casual | 2,000 | 73 / 63 / 60 / 67 | 66 ±4 | 64 ±4 | 26% | 47% (62% at 1 coin) | 6% | 0.9% | 0.07% | 8.6 |
| 50% | skilled | 940 | 146 / 116 / 106 / 109 | 119 ±14 | 102 ±8 | 36% | 52% (67% at 1 coin) | 6% | 6.0% | 0.59% | 7.6 |

- **A few huge wins swing the skilled averages**, most of all at a third and 40%. The average with wins counted up to 5x is the steadier guide.
- **The other strong bot** (`coin0-m99-m15-x:reveal`, 240 deals a share) averaged 268, 213, 137 and 100% at a third, 40, 45 and 50%.
- **Cash-outs of 200 or more get rarer with every step.** For casual players it is about 1 run in 430 at a third and 1 in 2,000 at 45%; for skilled play, about 1 in 36 and 1 in 104. The 25-coin Fortune draw (1 in 240 for each coin staked) stays the same at every share, so casual players keep their big luck win.
- **Targets:** casual 70 to 90%, best skilled bot 90 to 110%, skilled at most 1.4 times casual. At 45% skilled is about twice casual, at 50% about 1.8 times.

## What this doesn't tell us
- **The Majors.** The bots play them, but only a playtest can say how they feel.
- **The head start.** The Pot still starts the player 22 points behind (18 at 4 coins). What that does without a limit hasn't been measured.
- **The planning bot.** `blind` beat every other bot on v0.7.3 and hasn't been run properly on v0.7.4, so real skilled returns could be higher than these.
- **Closing the last gap.** Getting skilled play to break-even while casual players stay in range would take something besides inversions. Nothing else is approved, so nothing else was tried.

## A rule question for Aush
A face-down card can end a run on the first spin, before the player is allowed to turn it over (seed 340071). On the minor arcana alone that is about 1 in 100 one-coin runs, twice as often as before hidden cards were doubled.

## Rerun
Raw results and `shares.py`, which makes the table above, are in the project's shared folder: `handoff/rules-balance/inversion-tests/`.

`node research/sims/bots-adapted.mjs --game index.html --tune '{"inverted":0.45}' --players coin0-m15-m5-x:reveal --stakes 10,20,30,40 --runs 700 --seed 360001 --jobs 4 --name S5skilled45`

S1 (seeds 320001 on) chose the strongest bot. S2 (330001 on) is v0.7.4 as built. S3 (350001 on) runs every share on the same deals. S5 (360001 on) repeats the main ones on fresh deals. The `prize` column includes `drawPoints`; subtract it, then add 10.4.

The statistician's projection for the 1 to 10s and the minor arcana: `research/notes/2026-12-25-no-limit-even-deal-statistician.md`.
