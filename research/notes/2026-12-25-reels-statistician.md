# Stepping reels: how far should each reel roll? (statistician, 2026-12-25)

**Decision it feeds.** Replace the even random pick with a reel that rolls a set minimum plus a random slowdown, so that after 4 spins every card on a standard reel has had "a pretty even chance".

**Answer.** Keep Aush's minimums (3, 3, 4, 5) and start each slowdown at 0 with a wider spread: 0-6, 0-6, 0-8, 0-9. A card's chance in a round then runs from about 14-15% to 23-28% (even pick: 19%). Aush's first slowdowns are far too narrow: some cards cannot come up at all in a round. Coin returns show no clear change.

## Method
Exact calculation (`research/sims/reel_steps.py`), no sampling. "Chance in a round" = chance a stop is drawn at least once in 4 spins, given the stop the reel rests on at the start and no cards leaving. The slowdown is an even draw of whole steps. Whole turns of the actual reel change nothing.

## Settings, starting reel lengths 20, 19, 19, 20
| Setting | Reel | Minimum + slowdown = travel | Lowest-highest chance | Highest / lowest | Cards that can't come up | Same card twice in a round | Best single guess |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Even pick (today) | 20 / 19 cards | any | 18.5 / 19.4 | 1.00 | 0 | 27 / 29% | 5% |
| Aush, slowdown added | 1 | 3 + 3-5 = 6-8 | 0-49 | - | 1 | 22% | 33% |
| | 2 | 3 + 3-5 = 6-8 | 0-49 | - | 1 | 11% | 33% |
| | 3 | 4 + 4-6 = 8-10 | 0-52 | - | 3 | 37% | 33% |
| | 4 | 5 + 5-8 = 10-13 | 1.6-39 | 25 | 0 | 11% | 25% |
| Aush, slowdown is the total | 1 | 3-5 | 0-33 | - | 2 | 0% | 33% |
| | 2 | 3-5 | 0-33 | - | 1 | 0% | 33% |
| | 3 | 4-6 | 0-38 | - | 1 | 0% | 33% |
| | 4 | 5-8 | 7.8-38 | 4.8 | 0 | 19% | 25% |
| **Recommended** | 1 | **3 + 0-6** = 3-9 | 14.6-26.6 | 1.83 | 0 | 10% | 14% |
| | 2 | **3 + 0-6** = 3-9 | 15.3-27.5 | 1.79 | 0 | 10% | 14% |
| | 3 | **4 + 0-8** = 4-12 | 14.4-25.8 | 1.80 | 0 | 19% | 11% |
| | 4 | **5 + 0-9** = 5-14 | 14.6-23.4 | 1.61 | 0 | 20% | 10% |
| Runner-up, narrower | 1 | 3 + 0-4 = 3-7 | 10.9-28.2 | 2.59 | 0 | 2% | 20% |
| | 2 | 3 + 0-4 = 3-7 | 12.6-29.9 | 2.37 | 0 | 5% | 20% |
| | 3 | 4 + 0-5 = 4-9 | 14.0-29.8 | 2.12 | 0 | 13% | 17% |
| | 4 | 5 + 0-6 = 5-11 | 11.5-27.4 | 2.39 | 0 | 18% | 14% |

- **Shrinking reels.** Worst highest/lowest over reel lengths 12 to 20: recommended 1.94, 1.94, 1.90, 1.61; runner-up 2.59, 2.59, 2.28, 2.39. In the skilled bot's runs on the recommended reels at 2 coins (600 and 700 runs), reels averaged 19.4 cards at spin 1 and about 17.5 from spin 8 on. Under 12 cards: about 4% of reels at most, late in long runs; the shortest seen was 9.
- **Two rounds (8 spins).** Recommended 30-44%, 1.2 to 1.4 times. Even pick 34% on 20 cards.
- **The quarter-reel idea is half right.** 3-7 (mean 5, five stops) does sweep the reel, but the ratio is still 2.6. The width of the slowdown does most of the work. 15 and 25 steps give about the same on 20 cards but go wrong as the reel shrinks: 13-17 steps on a 16-card reel gives a ratio of 158, and 23-27 on 13 cards 18.
- **What even costs.** About twelve stops (3 + 0-11) gets to 1.5. Only a slowdown as wide as the whole reel is perfectly even.
- **Longer spin for show.** Add whole turns of the reel *as it is now* (nothing changes). A fixed 20 extra steps is not the same: at 13 cards reel 1 goes to 3.4.
- "Slowdown 0" means the reel can stop right at its minimum. "Minimum 2 + slowdown 1-7" is the same reel.
- Over many runs every card is equal, because the starting stop is random. The unevenness is only relative to where the reel rests now.

## Predictability
Someone who knows the order and the resting stop can name the next card with 14 / 14 / 11 / 10% chance (reels 1 to 4), against 5% today, and can rule out 10 to 13 of the cards. With a minimum of 3, the card just below the stop cannot be next, nor the one just above it while the reel is long enough (11 cards on reels 1 and 2, 14 on reel 3, 16 on reel 4). After a pull the pointer sits in the gap, so the card below becomes step 1.

**Test, upper limit.** `reel-peek.mjs`: the skilled bot knows the full order, all faces and the pointer. It tries the next spin on the true reels and spins on if that beats the offer. "Moves" also tests each legal move that way. The even-pick bot gets the same help (it knows what is on each reel). Same seeds within a stake; stakes 20 and 40; 650 runs a cell; draw added (10.4 points).
| Reels | Plain skilled | Knows, spin or cash only | Knows, also picks moves |
| --- | --- | --- | --- |
| Even pick | 97.7 ± 5.1 | 98.8 ± 4.1 (gain 1.0 ± 3.1) | 96.9 ± 4.1 (gain -0.9 ± 4.3) |
| Stepping | 96.7 ± 5.1 | 99.7 ± 4.3 (gain 2.9 ± 2.7) | 102.4 ± 4.2 (gain 5.7 ± 4.1) |
| Extra gain from stepping | | 1.9 ± 4.1, no clear difference | **6.6 ± 5.9, just clear** |

By batch, extra gain with moves: stake 20 seeds 160001 on 14 ± 12 (200 runs); stake 20 fresh seeds 164001 on 10.5 ± 9.7 (260); stake 40 seeds 162001 on -6.8 ± 8.5 (190). So it shows at 20, not at 40.

*What I think.* Deciding when to cash is not a useful exploit. Planning cards against a memorised reel may be a small one, worth about 6 points at most for a perfect memory. A person sees three cards a stop and would get less. It is the "small reward skill curve" Aush asked for, provided the game never lists the reel order. The bot values a board by a table, not perfect play, so a stronger player could get more. Reel lists, slow readable rolls and trinkets that shorten the slowdown would all raise it.

## Coin results
`coins3` even pick against `reels.html`, seeds 140001 to 141000, 1,000 runs a cell, `drawPrize:0` plus 10.4 points, `potCap` 3 at 1 coin and 4 above. Return, %.
| Coins | Player | Even pick | Stepping | Difference | In profit, even / stepping |
| --- | --- | --- | --- | --- | --- |
| 1 | `coinsimple` | 93.7 ± 8.9 | 100.0 ± 10.1 | 6.2 ± 13.1 | 37 / 39% |
| 2 | | 83.9 ± 5.4 | 83.9 ± 5.5 | 0.0 ± 7.3 | 44 / 43% |
| 3 | | 83.7 ± 4.5 | 85.9 ± 4.6 | 2.3 ± 5.9 | 48 / 50% |
| 4 | | 85.7 ± 4.0 | 88.9 ± 4.0 | 3.2 ± 5.2 | 52 / 54% |
| 1 | `coin0-m15-m5-x` | 99.9 ± 8.7 | 102.6 ± 10.7 | 2.7 ± 13.6 | 30 / 31% |
| 2 | | 103.8 ± 5.9 | 101.0 ± 5.3 | -2.8 ± 7.5 | 48 / 45% |
| 3 | | 98.3 ± 4.6 | 95.9 ± 4.2 | -2.4 ± 6.0 | 48 / 46% |
| 4 | | 96.5 ± 4.0 | 94.4 ± 3.7 | -2.2 ± 5.2 | 45 / 44% |

All four stakes together: casual +2.9 ± 6.8, skilled -1.1 ± 6.4. No clear difference anywhere. These runs can't rule out shifts under about 5 to 7 points (13 at 1 coin). Both columns are above the `coins2` numbers in `math.md` because `coins3` has Devil + Emperor on.

## Build
`lab-kit/reports/variants/reels.html`; `research/sims/variants/reels.patch` is a patch **against `coins3.html`** and rebuilds it byte for byte.
- `TUNE.reelSteps` = `[[minimum, shortest slowdown, longest slowdown], ...]`, default the recommended set. `null` = the old even pick.
- In `g`: `pos` (resting stop), `trip` (steps last rolled, for the animation), `ring` (order after the pointer, so the place survives a pull), `half`, `at`. The start stop is random.
- **Star:** while it hangs, each Pentacle is two stops wide, so the reel gets longer.
- A called or forced card moves the pointer to that card.
- `near()` is untouched. After a pull it still shows a dot, though the reel now has a definite gap.

Checks (`node lab-kit/reports/variants/reel-check.mjs`): 40,000 simulated rounds a reel within 0.6 points of exact for every stop; pointer after a pull right 3,000 of 3,000; Pentacle share with the Star within 0.003 of double weight; save and reload gives the same next draw 200 of 200; `reelSteps:null` equals `coins3` move for move 150 of 150; 150 audited runs and 40 fuzz runs, no problems. `checks.mjs` gives 5 of 9 on both `reels.html` and `coins3.html`.

## Limits
- Exact numbers assume no cards leave or arrive inside the round.
- Only the recommended set was played by bots. The runner-up has exact numbers only.
- Bots are not people. Nobody has tested whether players notice or enjoy the pattern.

## For others
- **Designer:** `g.trip[i]` is the number of stops to animate; add whole turns of the current reel. Reversing direction must be visual only. How readable the passing cards are decides how much order a player can learn.
- **Theorist:** try to beat the "knows the order" bot, especially at 2 coins.
- **Orchestrator:** `math.md`, `game-economy.md` and `tools.md` were not updated, as the brief asked.

## Reproduce
```bash
python3 research/sims/reel_steps.py table                 # Aush's settings and even pick, 12 to 20 cards
python3 research/sims/reel_steps.py table 3 9             # adds any other travel
python3 research/sims/reel_steps.py search --nmin 12
node lab-kit/reports/variants/reel-check.mjs
node research/sims/bots-adapted.mjs --game lab-kit/reports/variants/reels.html --seed 140001 --runs 1000 --stakes 10 --players coinsimple,coin0-m15-m5-x --tune '{"drawPrize":0,"potCap":3}' --name rs-step-3
node lab-kit/reports/variants/reel-peek.mjs base,look,moves 20 1000 200 160001 rp-step-20 '[[3,0,6],[3,0,6],[4,0,8],[5,0,9]]'
```
`reel-peek.mjs` arguments: modes, stakes, training runs, runs, first seed, name, reels (`null` = even pick). Other batches: stake 40, 700 training, 190 runs, seed 162001; stake 20, 700 training, 260 runs, seed 164001. Rows: `lab-kit/reports/rs-*.csv`, `rp-*.csv` (gitignored).
