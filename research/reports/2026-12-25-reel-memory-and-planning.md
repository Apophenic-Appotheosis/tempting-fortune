# What memorizing the reels pays, and what planning pays (2026-12-25)

Bots, not people. Played on v0.7.2 and v0.7.3. **The Pot growth limit was removed after these runs, so every return here belongs to the old rules.** Returns count Moon tokens at 2 points and the Fortune draw at its exact value (10.4% of the stake), with drawn prizes taken out run by run. 95% intervals. "Capped" counts a cash-out as at most 5 times the stake; it is steadier, because a few huge wins can't swing it.

## Answer
- **Keep memorizing the reels as a skill. It needs no fix.** A patchy human memory gained nothing we could measure, and a perfect one about 3 points of return.
- **Thinking ahead pays more than memory.** A bot that imagines the next spin before each choice got back 114% with no memory at all, against 97% for the strongest old bot.
- **An attentive person would only about break even** (101 ±6). Beating these rules took a computer's patience.

## Reel memory
v0.7.2, 750 deals at each of 1 to 4 coins, seeds 300001 on, the same deals for every bot. All four plan alike and differ only in what they know of the reel order.

| Bot | What it knows | Return | Gain from memory | Gain, capped |
| --- | --- | --- | --- | --- |
| `blind` | Only the cards on show now | 118 ±7 | | |
| `human` | Takes in 85% of stops and half of their neighbours, forgets 15% of the rest each spin | 118 ±6 | 0.0 ±6.9 | 2.5 ±4.5 |
| `window` | Every card shown so far, no mistakes | 122 ±7 | 3.6 ±8.7 | 2.9 ±4.4 |
| `roll` | Every card that rolls past, as if from a slow-motion recording | 125 ±8 | 6.3 ±8.9 | 5.2 ±4.5 |

Why so little: a reel travels one of 10 or 11 distances, all equally likely. Someone who knows the whole order still has a one-in-ten guess at the next card, and these runs last about 5 spins.

The `human` settings are our guess, not a measurement of people. If the step ranges ever get much narrower, test this again.

## Planning
v0.7.3, 750 deals at each of 1 to 4 coins, seeds 330001 on, the same deals for every bot. Differences are from the strongest old bot, `coin0-m99-m15-x`.

| Bot | Return | Difference | Difference, capped | Stake back or better | Lost everything |
| --- | --- | --- | --- | --- | --- |
| Casual, `coinsimple` | 86 ±7 | -11 ±8 | -12 ±6 | 46% | 50% |
| Strongest old bot | 97 ±6 | | | 55% | 41% |
| `person`, an attentive person | 101 ±6 | +4 ±7 | +1 ±5 | 53% | 30% |
| `cash`, plans only when to cash out | 102 ±5 | +5 ±3 | +5 ±3 | 62% | 21% |
| `moves`, plans only the card moves | 110 ±7 | +13 ±7 | +8 ±5 | 57% | 40% |
| `blind`, plans both | 114 ±7 | +16 ±8 | +11 ±5 | 61% | 22% |

By coins, `blind` returned 125 ±18, 121 ±13, 104 ±5 and 104 ±4.

`person` misses 40% of the possible moves, weighs 2 options, plays at most 3 moves a spin, imagines 3 next spins instead of 16 and misjudges each option by about 20%. Those limits are our guess. It is probably still too strong, because it sees the exact result of a move.

## Which choices give planning its edge
Measured in play, the edge has two parts:

- **Card moves chosen for the next spin, not for the lead right now:** +13 ±7 on its own, the larger part.
- **Knowing when to take the money:** +5 ±3 on its own. It halves the runs that lose everything, from 41% to 21%.

The planner's log shows what it does differently (150 other deals at each stake, seeds 521001 on). The last column is its own estimate. It is probably too high, and it doesn't match the split above, so use it to see the habits and not to measure them. The first three habits belong to the money part, the last two to the card moves.

| Habit | Times a run | Its own estimate, points a run |
| --- | --- | --- |
| Arranges its cards first when a profit is on offer, where the old bot grabs it | 0.65 | 9 |
| Spins on where the old bot takes a profit | 0.12 | 3 |
| Takes the stake back where the old bot gambles on | 0.28 | 2 |
| Skips a card move the old bot makes | 0.58 | 2 |
| Hangs a card the old bot leaves | 0.44 | 1 |

**It reads the last digit of the Pot.** Payouts are whole coins, so a Pot of 20 to 29 always pays 2 coins. When its stake was on offer it took it 9 times in 10 if the Pot ended in 0, 1 or 2, half the time at 4, and almost never from 6 up, because the next full coin was close.

A person can use that. The casual bot with one added rule (cash out only when the Pot ends in 0 to 5, otherwise spin on) gained 8.7 ±7.1 points. That is a first sign from 150 deals, not a confirmed result.

## Warning for the new rules
v0.7.4 has no Pot limit, deals exactly a third of the cards inverted and hides twice as many. Teaching the planner those rules took 4,000 runs of the strongest old bot at each stake (seeds 600001 on), and they show how much it gets back:

| | 1 coin | 2 coins | 3 coins | 4 coins |
| --- | --- | --- | --- | --- |
| Return | 345 ±39 | 215 ±20 | 171 ±14 | 154 ±10 |
| Return, capped | 171 | 161 | 144 | 141 |
| Stake back or better | 34% | 40% | 43% | 49% |
| Lost everything | 66% | 59% | 56% | 49% |

It loses more often than before and still comes out far ahead, because the payout is the Pot and winning Pots are now much bigger. At 1 coin a quarter of the runs pay 5 times the stake or more. The planner has only played 20 deals a stake on v0.7.4, too few to quote. Run it there, with a full set of deals, before calling the new rules balanced.

## Checks
- **No peeking.** With the reels and the luck reshuffled behind its back before every spin, `blind` returned 136, 137, 116 and 105% at 1 to 4 coins, against 136, 141, 117 and 105% normally (v0.7.2, 250 deals each).
- **The memory works.** `roll` placed 83% of the cards and got under 1% of those wrong.
- **A second agent reviewed the code** and found no use of future luck and only tiny leaks, such as knowing which way up a neighbouring card is, which the prototype shows anyway.
- No run ended in an error. After the last edit, 120 of 120 replayed runs gave the same result as before.
- Not tested: real people, memory without the Pot limit, and the peeking test on v0.7.3 or later.

## Rerun
The recipe is at the top of `research/sims/reel-memory.mjs`. Train it again after every rule change. The tables here come from:

`python3 research/sims/reel_memory_stats.py FILES.csv`, with players `coinsimple,coin0-m15-m5-x,coin0-m99-m15-x,blind,human,window,roll` for memory and `coinsimple,coin0-m99-m15-x,blind,cash,moves,person` for planning.
