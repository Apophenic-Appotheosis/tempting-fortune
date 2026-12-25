---
name: coin-economy
description: Skill book for tf-economist - track Tempting Fortune coins over days and weeks (income, drain, wallets, coin ladder, exchange, running dry) and price things in coins. Use for any question about wallets, daily income, coin value, sinks, prices or progression.
---

# Coin economy

Current numbers: `research/dossiers/game-economy.md`. Rules: `index.html` first, then `research/handoff/rules-balance/SPEC.md`.

## The map
Every coin enters or leaves in one of these places. Draw this before you model anything, and check it against the code.

| | Where | Size in v0.7.x |
| --- | --- | --- |
| In | Start | 3 Tolcen, once |
| In | Daily coin | 1 Tolcen a day the game is opened; missed days don't add up. The day turns at midnight UTC, which is 6 PM in Chicago in winter |
| In | Moon tokens | 5 = 1 Tolcen, always a Tolcen, whatever was staked |
| In | Fortune draw | 25 coins of the kind staked, chance 1 in 240 per coin: 10.4% of the stake back on average |
| In and out | Runs | the stake goes in; whole coins come back, usually fewer |
| Neutral | Exchange | 5 for 1 both ways, free, so only total wealth matters |

There is no other way out. A player who returns over 100% grows without end, and nothing in the game is worth saving for except a bigger stake.

## Rules of thumb
1. **Most runs a day the income can pay for = income ÷ (stake × (1 − return)).** At 1 Tolcen a day and 80% return, that is 5 one-Tolcen runs. At 4 Tolcen a run it is 1.25. **This is a ceiling for the average, not what a player gets**: it only holds if every coin is spent, and lucky wallets sit on theirs. Measured on v0.7.2: casual ceiling 6.4 (start coins counted), wanted 5, played 3.4, dry on 48% of days. Dry days were 5% at 2 wanted runs and 21% at 3. Run `wallets.py` before saying a pace is affordable.
2. **Do that sum twice, with and without the Fortune draw.** Most wallets go weeks without a hit, so they live on the return without it: at 70%, 3.3 runs. The mean says fine while the median is broke.
3. **Coins last about wealth ÷ (stake × (1 − return)) runs** with no income. This is the average; swingy payouts give a few long lives and many short ones. Measured for casual from 30 coins with the draw: average 159 runs (as the sum says), median 108.
4. **Report the median and the 10-90% range, never the mean alone.** Then the share of days that run dry, and the longest dry spell.
5. **Bigger stakes with the same return drain faster**, because more coins go through the same edge. Moving up is a cost to the player even when the odds are the same.
6. **A price is a number of days, not coins.** Divide it by what a median player nets in a day. If the median nets nothing, no price works, and the thing for sale only reaches lucky players.
7. **A prize paid in the kind staked multiplies by 5 a tier.** One draw hit on an Oric is worth 625 Tolcen. Look for the few wallets it makes, not only the average.

## Recipe
```bash
cp index.html lab-kit/reports/variants/now.html     # or the build under test
P=coinsimple,coin0-m15-m5-x,coin0-m99-m15-x         # casual, skilled, strongest
node research/sims/bots-adapted.mjs --game lab-kit/reports/variants/now.html --players $P --stakes 10 --runs 2500 --seed N --jobs 4 --name eco-1
node research/sims/bots-adapted.mjs --game lab-kit/reports/variants/now.html --players $P --stakes 20,30,40 --runs 1500 --seed N --jobs 4 --name eco-n
python3 research/sims/wallets.py --csv lab-kit/reports/eco-1.csv,lab-kit/reports/eco-n.csv --boot 30
```
Then change one assumption at a time: `--runs 2` and `10`, `--attend 0.6`, `--nodraw`, `--days 60`, `--daily 2`, `--start 5`, `--drawcoins 10 --drawdeck 96`, `--moon 3`.

- `wallets.py` prints a ledger and stops if coins appear or vanish unaccounted for.
- Use seeds nobody has used; `HANDOFF.md` in `rules-balance` lists them.
- The `--boot` interval covers the limited number of lab runs. It doesn't cover the big unknown: how often real people play, and how they stake. Show at least two values of that.
- `ladder.py` is the older model: old coin rules, with trinkets. It pays Moon tokens in the coin staked, which the game doesn't.
- `economy_sim.py` (`skill-picks-20261220/ai-game-designer/.../balance-economy/`) suits a shop with several goods. It doesn't know our runs.

## What healthy looks like
Aush's words: "slow drain and windfall", "players need to lose", "a reasonable skill curve". No target for wallets has been set. Until Aush sets one, use these as **our proposals**, and say so:

| Mark | Proposal |
| --- | --- |
| Casual runs dry | sometimes, not on most days |
| Longest dry spell | days, not the whole fortnight |
| Skilled wallet | grows slowly at 1 Tolcen |
| Anyone past a Lat (625) | only through a windfall |
| Income from the draw | a treat, not what keeps the median alive |

## The ethical line, for coins
- An empty wallet never triggers an offer, a nudge or a countdown. The free practice run is always there.
- Income never depends on the wallet, on losses or on time away. No streaks, no resets, no expiring coins.
- Odds and prices are the same for everyone, and shown.
- Don't make players poor to give a price meaning.

## Sources, and how far to trust them here
| Source | Use | Mind |
| --- | --- | --- |
| Lehdonvirta (2014), GDC F2P Summit slides, [link](https://www.slideshare.net/slideshow/economic-balancing-and-improved-monetization-through-clever-sink-design-gdc-2014-f2p-summit/32948445) | Kinds of sink; judge each by how easily it can be adjusted, whether players accept it and who it hits hardest; simulate a sink before release | Talk is about earning more money. It lists lockboxes and gacha: skip them |
| Hogan-Hennessy, Xenopoulos & Silva (2022), [arXiv](https://arxiv.org/pdf/2210.07970) | A 1% sales tax and item sink in Old School RuneScape: prices of the targeted items rose, trade volume barely moved | A market between players. We have none, so inflation in the usual sense can't happen here; coins just stop mattering |
| Ludgate (2011), [Game Developer](https://gamedeveloper.com/design/the-f-words-of-mmos-faucets) | More money in the world isn't the same as higher prices when the shop sets the price | Opinion, one practitioner |
| Timid play notes, Virtual Laboratories, [PDF](https://math.bme.hu/~nandori/Virtual_lab/stat/games/Timid.pdf) | Chance of reaching a goal before zero, and expected number of games, for even-money bets | Our payouts aren't even money. Use for intuition, the simulator for numbers |
| Hartvigsen (2009), *J. Appl. Prob.* 46:35-54, [PDF](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/D450FC67B41DC24C984ECD5AEECFAC0D/S0021900200005210a.pdf/the-action-gambler-and-equal-sized-wagering.pdf) | A cautious player who must bet a set total in a losing game does best with equal bets. So "always 1 Tolcen" is sound play, and moving up needs its own reward | Assumes risk-averse players and identical win-or-lose bets |
| Palomäki et al. (2023), *J Behav Addict* 12:711-720, [PMC10562822](https://pmc.ncbi.nlm.nih.gov/articles/PMC10562822/) | Same return, more swing: more players stay ahead for longer (16% against 0.02% after 30 hours) | Simulated video poker at 90%, no real players, no wallet that empties |
| Lucas & Singh (2026), *UNLV Gaming Res Rev J* 30(1), [link](https://oasis.library.unlv.edu/grrj/vol30/iss1/3) | Same return and same variance can still give different playing time: look at the whole payout table | **Abstract only.** Written for casinos |
| Grosso (2016), [Game Developer](https://gamedeveloper.com/business/the-science-craft-of-designing-daily-rewards----and-why-ftp-games-need-them) | Streaks that reset feel like punishment and make some quit; totals that build up don't | Written to raise spending. Our daily coin has no streak: keep it so |
| Gainsbury et al. (2016), *J Behav Addict* 5:221-230, [PMC5387773](https://pmc.ncbi.nlm.nih.gov/articles/PMC5387773) | What we're refusing to do: 16.5% of paying social-casino players bought to avoid waiting for or earning credits | Survey, 261 payers, Australia, self-report; two authors have had industry funding |
| `balance-economy/references/economy-design.md` in the packs | Vocabulary: sources, drains, converters, pools | Its thresholds are for shops and markets |

Papers were read through a page-reading tool. Check the original before quoting a number outside this project.
