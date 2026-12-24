# Big wins · tf-theorist · 2026-12-24
## Question
Which rules give casual and skilled players a real 200-300 credit win now and then, while the everyday gap stays small?

## Result (provisional, bots only)
**`big-fortune`** works: a tight base plus a Fortune card, a labelled chance draw after a net win. Cash-out pays the Pot, plus 250 on a hit.
**`big-fortune-pair`** adds one earned combo. It is safe but so rare that it changes almost nothing. I recommend `big-fortune`.

Player-facing rule: "You start 50 points behind at 10, 45 at 20, 40 at 30, and the Pot grows by at most 4 a spin. Cash out above your stake and one card is turned from a fresh deck of 78: 1 winning card at 10, 2 at 20, 3 at 30, paying 250 extra. Pure chance."
Pair adds: "Devil and Emperor both upright in your spread: cashing out pays double your Lot instead of the Pot, up to 2,000."

Settings: `potCap:4, behind:50, closer:5, draw:'win', drawCards:[1,2,3], drawDeck:78, drawPrize:250`. Pair adds `combo:'lot', comboPairs:[[15,4]], comboMul:2, comboMax:2000`.

## Measured on fresh seeds
Seeds from 83001: `simple` 4,000 runs a cell on `big-fortune`; everything else 1,500. Three stakes share seeds, so stakes are not independent samples.
"Expected" replaces the luck of the draw with exact odds: prize without the bonus + net win rate x odds x 250 (`lab-kit/reports/variants/big-expected.py`). Use it: raw returns for skilled bots are inflated by lucky draws (17 hits at stake 10 where 10.3 were expected).

| big-fortune | Stake | Return raw (95%) | Return expected | Net win | Avg ordinary win | 200+ seen | 200+ expected | Median smash | Max | Bust |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| simple | 10 | 86 (80-92) | 87 | 32% | 2.3x | 1 in 267 | 1 in 242 | 272 | 293 | 47% |
| simple | 20 | 82 (77-87) | 83 | 37% | 1.6x | 1 in 111 | 1 in 105 | 280 | 303 | 28% |
| simple | 30 | 89 (85-93) | 89 | 41% | 1.4x | 1 in 65 | 1 in 63 | 292 | 313 | 14% |
| builder | 10 | 142 (127-157) | 131 | 54% | 2.1x | 1 in 88 | 1 in 146 | 272 | 288 | 39% |
| builder | 20 | 120 (110-130) | 117 | 62% | 1.5x | 1 in 54 | 1 in 63 | 281 | 302 | 29% |
| builder | 30 | 121 (112-130) | 113 | 66% | 1.3x | 1 in 29 | 1 in 40 | 288 | 308 | 23% |
| patient6-m15 | 10/20/30 | 130/97/92 | 117/97/90 | 37/43/44% | 2.8/1.8/1.6x | 1 in 100/88/50 | 1 in 208/91/59 | 272/282/292 | 327 | 54/44/37% |
| chasedraw | 10/20/30 | 142/120/121 | 132/118/114 | 56/66/70% | 2.0/1.5/1.3x | 1 in 88/54/28 | 1 in 140/59/37 | 272/281/288 | 308 | 40/30/24% |

| big-fortune-pair | Stake 10 / 20 / 30 |
| --- | --- |
| simple | raw 86/81/88, expected 84/81/89, net win 31/36/42%, 200+ 1 in 214/100/65, median 271/280/291, max 313 |
| chasehold (hunts the pair) | raw 147/122/122, expected 139/119/115, net win 52/61/66%, 200+ 1 in 83/50/27, median 268/282/288, max 568/598/628 |

How often the pair turns up (stake 20): `simple` 10 of 6,000 runs, 9 paid, 26 to 120 credits, never a smash. `chasehold` 10 of 1,500, all paid, 82 to 598. Example: `chasehold`, stake 10, seed 83321, pays 568.

## Against the pass mark
| Measure | Must / want | big-fortune | big-fortune-pair |
| --- | --- | --- | --- |
| simple 200+ in 60-250 | Must | **Borderline at 10**: 1 in 267 seen, 1 in 242 by exact odds. 20 and 30 pass, but 30 is near the other edge (63) | same (1 in 248 at 10) |
| Skilled 1x to 3x as often | Must | Pass by exact odds, 1.7x. Raw builder at 10 is 3.0x, a lucky sample. `patient6-m15` is 1.1-1.2x | Pass, 1.6-1.7x |
| Median smash 200-350 | Must | Pass, 272-292 | Pass |
| simple 75-95% | Want | Pass | Pass |
| simple net win 25-40%, ordinary 2-3x | Want | Win rate 41% at 30, just over. Average win **fails** at 20 and 30 (1.6x, 1.4x) | same |
| Best skilled at most 130% | Want | 132/118/114: stake 10 just over | **Fail at 10** (139) |
| Skilled / simple at most 1.7 | Want | Pass, 1.5/1.4/1.3 | Pass, 1.7/1.5/1.3 |
| 20 and 30 within 15 of 10 | Want | simple pass (-4/+2). Skilled: -14 pass, -18 fail | skilled fail (-20/-24) |
| No run above ~2,000 | Want | Pass. No 500+ seen | Pass, ceiling. 500+ in 1 of 1,500 |

The odds window has almost no slack. Odds of 1:2:3 times the casual win rates (32%, 41%) spread the smash rate 3.8x between stakes 10 and 30; the mark allows 4.2x. Raising stake 10 means fewer steps between stakes, for example 2:3:4 winning cards in a larger deck (arithmetic only: about 1 in 205/118/80 for a deck of 131). Not run.

## Arithmetic used to choose
Points of return = net win rate x odds x prize / stake. With odds proportional to the stake the stake cancels, so the card adds nearly the same everywhere: simple +10/12/13, builder +17/20/21. A flat 1 in 102 (first-draw jackpot) adds 24/12/8 and favours stake 10 instead.
The card is paid for by the base: Middle (cap 8, 45 behind) returned 172 to skilled players at 10, so it has no room for it.

## The Pot leak
Two separate things.
1. **The 0.5% for `builder` is mostly a recording error.** `batch.mjs` logs the Pot in `status()`, and the lookahead bots also call `status()` on moves they try and undo. The last trial of a spin overwrites the real Pot. On `gap-even-start`, 900 builder runs: 16 spins over the cap in the log (max 30), 2 on the real board (max 1). `simple` never tries moves, which is why it showed none. **`endPot`, `endLot`, `maxPot`, `winSpins`, `closeSpins` and `potUpSpins` in batch CSVs are unreliable for builder, rider and other lookahead bots.** Prizes and returns come from the real run and are not affected.
2. **There is a small real leak, for people too.** Reveal, Turn and the World's Free respin added the change in capped score to the Pot without checking how much room the spin had left. Pull a high card (Pot stays up, score falls), then reveal another, and the Pot gets paid twice. `random`: 164 spins of 27,759 over, up to 8 (Reveal 143, Free 18, Turn 3). Example: random, stake 20, seed 80482, spin 14.
**Fix in the variants:** `growPot()` keeps the spin's uncapped total (`g.raw`) and sets the Pot from `min(cap, total)`; settle, Reveal, Turn and Free all use it. After: 0 of 27,747 (`random`, cap 4) and 0 of 31,416 on `big-fortune`; builder 0 real on both.

## Families
- **A. Fortune card: kept.** Prize and odds are exact, so it can be tuned with a calculator, and cannot be farmed: `chasedraw` cashes at the first Pot above the stake and gains 1 point over builder; `chasesimple` gains nothing (86/85/86 against 87/86/87 on seeds 80001-81500). One draw per run, so staying longer never adds draws.
- **B. Earned combo: dropped as the main smash.** `simple` completes Devil + Emperor about 1 run in 600. Paying the Lot rather than the Pot gives a median of about 50 at cash-out, so no smash (max 222 for the hunter). Cap off for the pair or for upright Death: `simple` had Death upright in the spread in 2 of 2,000 runs, both losses. Tripling the Lot works for hunters (777-867) but takes them to 158% at stake 10. A fixed 250 for Emperor + any of Devil, Star, Moon, Sun, World: hunters 158/109/102, 1 in 40 or better, against 1 in 600 for `simple`.
- **C. Easier jackpot: dropped.** Any three of the four on the board: hunters hit 1 in 12-20 and return 162% at 10, `simple` 0 of 600. Anything that can be collected is hunted. Two of the four in the *first draw* can't be hunted (everyone 1 in 94-115, median 250, simple 99/84/83), but it favours stake 10 and ends the run on spin 1. A usable fallback.

## Every setting tried: 18
Seeds from 80001, `lab-kit/reports/big-*.csv`. Return at 10/20/30. c5 = `closer:5`.
| # | Setting | Runs | simple | Best skilled or hunter |
| --- | --- | --- | --- | --- |
| 1 | cap 8, 40 behind, no smash | 400 | 113/83/75 | patient6-m15 193/131/117, builder 189/136/122 |
| 2 | cap 5, 45 | 400 | 87/71/67 | builder 136/107/100 |
| 3 | cap 6, 50 | 400 | 88/69/64 | builder 156/118/108 |
| 4 | cap 4, 45 | 400 | 82/69/67 | builder 119/96/92 |
| 5 | cap 5, 40 | 400 | 97/78/74 | builder 138/109/102 |
| 6 | cap 4, 50, c5 (chosen base) | 400 | 74/69/72 | builder 116/96/93 |
| 7 | cap 5, 50, c5 | 400 | 82/71/74 | builder 137/107/102 |
| 8 | 6 + Emperor with Devil or a celestial pays 250 | 200 | 88/71/74 | chase1 158/109/102 |
| 9 | 6 + any 3 celestials on the board pay 250 | 200 | 76/71/74 | chase2 162/122/118 |
| 10 | 6 + Devil + Emperor pays the Lot | 400 | not run | chasehold 119/95/93 |
| 11 | 6 + Devil + Emperor frees the Pot | 400 | not run | chasehold20 110/88/87 |
| 12 | 6 + 2 celestials in the first draw pay 250 | 1,500 | 99/84/83 | not run |
| 13 | **6 + Fortune card = big-fortune** | 1,500 | 87/86/87 | builder 127/113/113 |
| 14 | 13 + Death, or Devil + Emperor, frees the Pot | 600 | 77/85/88 | builder 122/107/117 |
| 15 | 13 + Devil or Death with Emperor pays the Lot | 600 | 77/85/88 | builder 123/111/117 |
| 16 | 13 + Devil + Emperor pays 3x the Lot | 1,000 | 83/85/87 | chasehold 158/127/119, max 867 |
| 17 | cap 5, 55, c5 + Fortune card | 1,000 | 83/80/84 | builder 154/123/118 |
| 18 | **13 + Devil + Emperor pays 2x the Lot = big-fortune-pair** | 1,500 (83001) | 86/81/88 | chasehold 147/122/122 |

## Checks
Both files: `checks.mjs` 8 of 8, 100 fuzz runs with no problems, patches rebuild the files exactly. Card odds over 60,000 forced cash-outs a stake: 1 in 80.0/39.6/25.4 (published 78/39/26).
```
cp index.html v.html && patch v.html research/sims/variants/big-fortune.patch
V=lab-kit/reports/variants
node research/sims/batch.mjs --name big-F1 --game $V/big-fortune.html --players simple --stakes 10,20,30 --runs 4000 --seed 83001 --jobs 4
node research/sims/bots-adapted.mjs --name big-F1b-ad --game $V/big-fortune.html --players chasedraw,patient6-m15 --stakes 10,20,30 --runs 1500 --seed 83001 --jobs 4
```
Both patches carry every mechanism, unused ones off, so any row above can be rerun with `--tune`. `lab-kit/reports/variants/big-knobs.html` is the same file with all layers off (gitignored). New bots: `chasedraw`, `chasesimple`, `chase0-9`, `chasehold`, `chasehold20`.

## Risks and open questions
- The smash is luck, not a big Pot. It will feel like a slot bonus, not something the player built. Whether that satisfies Aush is his call.
- Casual busts at stake 10 rise to 47% (39% on Middle).
- Ordinary wins at 20 and 30 stay small in every base tried: at most 2.1x and 1.7x for `simple`.
- The rescue token refunds stake-10 losses (see the exploit log), so a broke player gets free tries at the card. Not measured.
- Better skilled play may exist; the hunters are one-move planners.

## For others
- tf-statistician: confirm `big-fortune` on fresh seeds. Estimate the smash rate as net win rate x odds, which needs far fewer runs than counting hits. Fix or footnote the lookahead logging in `batch.mjs`.
- tf-designer: the miss line names the real card drawn. Give a miss no build-up and no "so close" for a near card.
- tf-skinner: is a pure-chance bonus after a win acceptable when it is labelled and the odds are on the start screen?
