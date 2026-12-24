# Coins, trinkets and big wins · 2026-12-24 · v0.6.0

**The coin plan works. Big wins happen by luck, a skilled player mostly breaks even more often, and nobody can beat the house by playing well.** In bot tests a casual player gets back 80–86% of what they stake and a skilled one 92–99%. Today it's 44–142% and up to 392%. The game itself is unchanged.

## The rules we tested
- **Coins:** stake 1 to 4 of one coin. Each coin puts 10 points in the Pot. You're paid 1 coin of the same kind for every full 10 points, and leftover points are lost.
- **Start behind:** 30, 36, 30 or 24 points behind at 1, 2, 3 or 4 coins.
- **Pot limit:** the Pot grows by at most 3 points a spin at 1 coin, and 4 at 2 to 4 coins.
- **Fortune draw:** every run draws a number from 1 to 240. Each coin you staked is one winning number, and a hit pays 25 coins.
- **Devil + Emperor:** both upright in your spread, cashing out pays double your Lot, up to 2,000 points.
- **No rescue coin.** Five Moon tokens make one coin.

## What players get

| Coins staked | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Casual return | 86% | 80% | 82% | 85% |
| Skilled return (best bot) | 96% | 99% | 96% | 95% |
| Casual gets the stake back or better | 38% | 44% | 50% | 54% |
| Skilled gets the stake back or better | 51% | 60% | 64% | 66% |
| Chance of a 25-coin win | 1 in 240 | 1 in 120 | 1 in 80 | 1 in 60 |

1,000 to 2,000 fresh runs per bot and stake, without the Devil + Emperor rule. That rule was added last and has one check of 1,000 runs per bot, at 1 and 4 coins. It moved returns by 5 points or less, kept every bot at 99% or below, and paid up to 650 points.

One coin of a bigger kind plays the same as four of the smaller, so moving up isn't a trick. It just risks more.

## The ladder
We simulated 90 days with one tolcen a day, 3 to start and up to 5 runs a day.

| Way to play | Casual, typical wealth on day 90 | Skilled | Owned a tithe by day 90 |
| --- | --- | --- | --- |
| Always 1 tolcen | 33 tolcen | 57 | 80 / 90% |
| Always 4 tolcen | 1 | 3 | 76 / 88% |
| Move up whenever possible | 1 | 1 | 77 / 83% |

Playing bigger empties the purse on most days. About 1 in 100 to 200 of the players who always move up get very rich, nearly always from a Fortune hit on a big coin. Tithes come more often than "now and then", because one hit on a tolcen is worth a whole tithe. If that's too easy, make the draw rarer.

## Trinkets
**What makes a shuffle lucky is how many cards are dealt upright, not which reel they're on.** The best quarter of shuffles returned a casual player 119%, the worst 57%.
- **Reels:** the outer reels do hold one more card, but that changes a card's chance from 5.3% to 5.0% a spin. It was too small to see for any card on your list.
- **Devil and Tower:** upright, they're among the luckiest cards. Inverted they aren't, so the way up does matter.

**How it works:** the game deals two shuffles and keeps the one with more upright cards. It wins about 5 more runs in 100, and adds 6 to 13 points of return. Best of three is about twice as strong.

**Price:** one coin of the next kind down for each coin staked, for one run. On that price nobody profits by buying it every time. A flat price would be a bargain on big coins.

**Wording:** "Lucky Coin. A little lucky. How it works is our secret." That's honest, because the luck is real. We'd add that most runs still lose.

**First trinket:** free for every new player. It never appears because someone is losing.

## What skilled players were using
- **The Moon:** hanging it and waiting for tokens was worth 23 to 42 points. Making a Moon token a fifth of a coin fixes it.
- **Riding a win while the Pot runs away:** the Pot limit fixes it.
- **Everything else is honest skill:** picking and hanging cards that keep scoring. No single card was an exploit.

## Things to know before you decide
- **Pots no longer run away.** You called runaway Pots a good thing, but they are also what skilled players rode to beat the house. Now you lose by never catching up, or by busting.
- **Normal play tops out at about 9 coins.** Anything bigger comes from the Fortune draw or Devil + Emperor.
- **Draw the Fortune number at the start of the run.** The test version draws it at the end, even after a loss, which can feel like a consolation prize. The odds are the same either way.
- **Practice needs a full free run** before the rescue coin goes, so someone out of coins still has something to do. Today it only sets up fixed boards.
- **On your idea that people value what they can't keep:** studies support it for scarcity. They're weaker on losses, and people also value things less when their work is undone. So keep a record of a player's first pent, even after they lose it.
- **These are bots.** Real players may be better or worse. A casual player who takes the first offer gets 74% at 1 coin and 92% at 4.

## Not built yet
The four-coin purse and exchange, the trinket shop, and full practice runs.

Working files: `research/sims/variants/coins3.patch` (tested rules plus Devil + Emperor), `coins2.patch` (without it). Tables: `research/dossiers/math.md` and `game-economy.md`, sections dated 2026-12-24. Notes: `research/notes/2026-12-24-*`.
