# Handoff: coin economy and trinket store

Status: stopped at Aush's request for a relaunch. The store plan is readable; nothing is built in the game.
Updated: 2026-12-24, 23:25 Chicago
Rules: v0.7.4, `/mnt/project-files/tf-orchestra/game/tempting-fortune-v0.7.4.html`

## Next step

Wait for the rules-balance block to settle returns (skilled bot is near 300% on 1 coin). Then rerun `research/sims/store.py` and the effect tests at their real small sizes on that version, and reset the prices.

## Aush's trinket rulings, word for word

1. "consider a trinket store as a way to manage player ballence the players can buy lucky trinkets / the effect they have is unclear but they will have some effect / these trinkets should be price tiers so that by the later games while you are spending laT you still have somthing to buy"
2. "few lucky trinket effects / they should be difficult to notice / 1% more likely to have hidden cards / each arcana has a corresponding trinket that boosts ore reduces its chance of "brakeover" roll over is when a card is almost picked but the reel rolls to the next one brake is where it stops just before that one brakeover is both / a trinket that makes all brakeovers more frequent for all cards from 0 to 5% noticeable but missable too / a trinket for each suit that boosts or reduces the chances it will appear inverted / except for pentacles a trinket that makes them less likely to invert / a trinket that lets / a trinket that makes ma more likely to be upright / a trinket that reduces the towers chance of being drawn / a trinket for tower devil hangedman and death that makes them more likely to go to outside reels / a tower that makes the world card more likely / these are ecamples of percentile changes that dont directly cheat the odds in game in a notable way"
3. "wbout one that starts some cards at lower or higher arcane value / or more substantial but still difficult to notice / "family jewels" a pare of gold tice on a string that keeps the devil from appearing the first round / that reduces his final value by 4 / players can easily miss that one card isnt appearing"
4. "should be about 5 per tier so lets group the MA trinkets / 20 cards split between 5 trinkets 1 each tier / and the devil gets his own and the fool will get one too a "real feather" places him in one of the potential places of the first spin every game, highly noticeable but still neutrally boyant"
5. On names and pictures: "along with names they should be tiny random and wierd"

"A trinket that lets" was cut off and is unfinished.

## Files

- Plan: https://claude.ai/artifact/H8Frqfke7QMZNN3hwsBEDQ
- The 25 slots (id, shelf, price, name, object, effect): `/mnt/project-files/handoff/economy/trinkets.csv`. Names and art belong to the "Draw tiny weird trinkets" thread, `/mnt/project-files/trinkets/`.
- Results and what's untested: `research/notes/2026-12-25-trinket-store-economist.md`
- Store simulator: `research/sims/store.py`. Test build and raw runs: `/mnt/project-files/handoff/economy/store4.html`, `effect-runs/`
- Wallet studies (v0.7.2, v0.7.3): `research/notes/2026-12-25-two-week-wallets-economist.md`
- Pull request 9 into `rodeo`, branch `claude/project-thread-ctbmr2`

## Open for Aush

- Is the Devil's "4" 4 points, or 4 spins of growth (24 points)?
- Family Jewels looks slightly unlucky for casual play. Keep it, or have it keep away only the upside-down Devil (untested)?
- Can some trinkets be sold as "odd" and not "lucky"?
- Does the Feather mean the Fool lands on spin 1 (assumed), or only somewhere spin 1 could stop?
- After playing: did 1 or 2 runs a day feel too safe?

## Limits

Trinket prices are provisional. Owning several at once is untested; the plan has one worn at a time. Runs a day is Aush's estimate.
