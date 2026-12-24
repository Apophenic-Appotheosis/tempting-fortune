# Lucky shuffles and the trinket · tf-statistician · 2026-12-24
Brief: `reports/2026-12-24-coins-luck-frame.md`. Build v0.6.0, variant `lab-kit/reports/variants/big-fortune.html`; today's `index.html` for context. All results are from bots. `index.html` not touched.

## Answer
1. Which reel a card is in makes no difference we can see. **Which way up it is dealt** makes a large one.
2. The deal decides about 8% (casual) and 9% (skilled) of the spread in results. Chance after the deal, and the play that follows it, is the rest.
3. Dealing twice and keeping the deal with more upright cards adds 14 to 16 points of return at 1 coin. That is worth about 0.15 coin a run, never as much as 1 coin.

## What can vary in start()
- Reels 1 and 4 hold 20 cards, reels 2 and 3 hold 19. A card's chance per spin is 5.0% against 5.3%, so Aush's reading of the rule is right but the effect is tiny.
- Sun is always on reel 2 or 3, World on 4, Fool on 1. Their zone can't be lucky or unlucky.
- Each card is inverted 1 in 3 and hidden 1 in 10. Order within a reel doesn't matter: each spin picks a random card from the reel.

## Method
- `research/sims/luck.mjs` records the deal, then reseeds the random stream so deal and play are independent.
- Return is "exact": Pot paid + 250 × published odds on each net win. Moon tokens not counted.
- Seeds: `simple` 110001-150000 (40,000), `builder` 110001-122000 (12,000), today's game `simple` 110001-116000. Replays: deals 160001-160200, 40 each. Stakes 20-40: 170001 on (`simple` 5,000, `builder` 2,500 a stake). Direct trinket test: 180001 on (5,000 and 2,000 a stake).
- Stake 40 uses `--tune '{"stakes":[10,20,30,40],"drawCards":[1,2,3,4]}'`: 35 behind, 4 winning cards. My extension, not a tested build.
- 231 single-card features. Bonferroni 5% needs |z| > 3.7. The fitted score and the top-12 list were made on `simple` 110001-130000 only and scored on the rest.
- Trinket gains come from weighting ordinary runs by the rank of their deal (best of K: weight K·u^(K-1)). A direct test of best of 2 agrees.
- About 18 minutes of compute on 2 cores. No errors in any run.

## Aush's list, stake 10
Points of return, 95% interval. "Inner" is inner minus outer reels. "Upright" is dealt upright and visible minus otherwise.
| Card | Inner, casual | Inner, skilled | Upright, casual | Upright, skilled |
| --- | --- | --- | --- | --- |
| Moon | -1.0 ± 2.5 | 1.0 ± 4.5 | 5.1 ± 2.5 | 8.4 ± 4.5 |
| Chariot | -0.7 ± 2.5 | -0.4 ± 4.5 | 3.7 ± 2.5 | 10.2 ± 4.5 |
| Star | -0.1 ± 2.5 | 0.3 ± 4.5 | 5.8 ± 2.5 | 12.0 ± 4.5 |
| Wheel | 1.7 ± 2.5 | -0.2 ± 4.5 | 3.0 ± 2.5 | 4.4 ± 4.5 |
| Sun | fixed | fixed | 16.6 ± 2.5 | 14.4 ± 4.5 |
| World | fixed | fixed | 6.7 ± 2.5 | 14.6 ± 4.5 |
| Devil | 0.0 ± 2.5 | 1.4 ± 4.5 | 27.6 ± 2.5 | 19.4 ± 4.5 |
| Tower | 1.3 ± 2.5 | 0.6 ± 4.5 | 17.9 ± 2.5 | 13.8 ± 4.5 |
| Death | -1.5 ± 2.5 | -3.1 ± 4.5 | 5.8 ± 2.5 | 2.8 ± 4.5 |
| Hanged Man | -0.6 ± 2.5 | -1.2 ± 4.5 | 1.1 ± 2.5 | -3.7 ± 4.5 |

- No zone effect passes the correction for any of the 75 cards that can move, on either bot.
- "Good or bad regardless of orientation" doesn't hold for these bots. `simple` never pulls an inverted card.
- Upright Devil and Tower are among the luckiest cards in the deck, the opposite of the list.
- Moon tokens aren't counted, so the Moon may be better than shown.

## What matters more
- One standard deviation (4.3) more upright cards: +25.8 ± 1.2 points of return and +8.7 points of win rate for casual, +28.9 ± 2.2 and +11.0 for skilled. The average deal has 46.8 upright and visible cards.
- Casual return in the bottom / top quarter of deals by that count: 57% / 119%. Win rate 22% / 43%. Skilled: 96% / 166%, 41% / 67%.
- Biggest single cards upright, casual: Devil 28, Emperor 25, Strength 21, Tower 18, Sun 17, Justice 15, High Priestess 13, Queen of Cups 12. Skilled: Emperor 26, Strength 20, Devil 19, Justice 19, World 15.
- **Today's game is different.** The upright count barely correlates with return there (0.03, against 0.20 on big-fortune); best of 2 adds 4.5 ± 3.4. My reading: big upright scores also swell an uncapped Pot. Retest the trinket if the Pot limit changes.

## How much the deal decides
200 deals × 40 replays, stake 10, 95% from resampling deals.
| Measure | Casual | Skilled |
| --- | --- | --- |
| Exact return | 8.2% (6.3-10.3) | 9.2% (7.4-11.2) |
| Net win or not | 7.2% (5.4-9.2) | 8.5% (6.7-10.3) |
| Raw return, with the draw | 3.5% (2.3-4.9) | 3.0% (2.0-4.1) |

Deals differ in their true average return by about ±35 points (casual) and ±38 (skilled).

## Trinket gains
Return points (95%) / win-rate points, stake 10.
| Method | Score | Casual | Skilled |
| --- | --- | --- | --- |
| Best of 2, 3, 5 | Aush's zones | 0.0 ± 1.0, 0.0 ± 1.6, -0.2 ± 2.3 | 0.2 ± 1.3, 0.2 ± 2.0, 0.0 ± 2.9 |
| Skip worst 25% | Aush's zones | 0.0 ± 1.0 | 0.3 ± 1.3 |
| Best of 2 | Upright count | 14.2 ± 1.0 / 4.8 | 16.2 ± 1.3 / 6.2 |
| Best of 3 | Upright count | 22.0 ± 1.7 / 7.3 | 24.2 ± 2.0 / 9.1 |
| Best of 5 | Upright count | 31.1 ± 2.6 / 10.3 | 33.1 ± 3.0 / 12.4 |
| Skip worst 25% | Upright count | 9.9 ± 0.9 / 3.3 | 12.1 ± 1.3 / 4.7 |
| Best of 2 | Fitted, all cards | 19.1 ± 1.0 / 6.5 | 21.0 ± 1.2 / 8.0 |
| Best of 5 | Fitted, all cards | 42.5 ± 2.7 / 14.3 | 42.5 ± 3.0 / 15.9 |

Direct test, best of 2 by upright count, fresh seeds: stake 10 casual +14.1 ± 3.9 (to 100%), skilled +17.3 ± 6.0 (to 147%). Stake 40 casual +9.3 ± 2.5, skilled +7.1 ± 3.6.

## Fair price, in coins a run (extra return × stake)
Upright count, casual / skilled.
| Method | 1 coin | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Best of 2 | 0.14 / 0.16 | 0.21 / 0.23 | 0.24 / 0.32 | 0.28 / 0.40 |
| Best of 3 | 0.22 / 0.24 | 0.31 / 0.32 | 0.35 / 0.43 | 0.40 / 0.54 |
| Best of 5 | 0.31 / 0.33 | 0.43 / 0.40 | 0.47 / 0.53 | 0.54 / 0.67 |
| Skip worst 25% | 0.10 / 0.12 | 0.17 / 0.20 | 0.20 / 0.30 | 0.23 / 0.37 |

## Recommendation (judgement)
Best of 2, by upright count, at **1 coin for every 5 coins staked**. With the ladder that is one coin of the next size down per coin staked. A tolcen has no smaller coin, so there 1 tolcen covers the next 5 tolcen staked.
- That is 0.2 coin per coin staked. Skilled players get back 0.16 at 1 coin and 0.10 per coin at 4, so it always costs a bit more than it returns.
- Casual return at 1 coin with the price included: 100% ÷ 1.2 = 83%, inside the 70-90% mark. Given away free it would be 100%, outside it.
- Skilled return, price included: 147% ÷ 1.2 = 123%, still over the 110% mark. The trinket doesn't fix that and doesn't cause it.
- Don't price it flat per run: a price that is fair at 1 coin is a bargain at 4.

## Limits
- Bots only. `builder` is already over the skilled mark on this build.
- Nothing here tests whether players notice or value the trinket.

## For others
- Skinner: players are told only "lucky". The effect here is real, but check whether they should also be told that it deals twice and keeps the better deal.
- Theorist: a trinket plus a 4-coin stake is the combination to attack if the price is not tied to the stake.

## Files
Harness `research/sims/luck.mjs`. Analysis `lab-kit/reports/variants/luck-an.py`, `luck-a1.py`, `luck-a2.py`, `luck-a3.py`; score file `luck-score-upright.json`. Rows: `lab-kit/reports/luck-*.csv`.
