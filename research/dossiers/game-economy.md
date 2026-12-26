# Game economy · Tempting Fortune

Dossier 3 of 6. Owner: `tf-economist` (until 2026-12-25 `tf-statistician`). Build v0.6.0.

**v0.7.1 (2026-12-25):** the standard coin rules are built. Current numbers are in `../reports/2026-12-25-v0.7-standard.md`; everything below is v0.6.0 or a test variant.

## Known inputs (code)
Wallet starts at 30. Stakes 10, 20, 30. +10 once per new day (missed days don't add up). +10 rescue whenever a run ends with the wallet under 10, with no limit. 1 token = 10 credits. Runs last at most 20 spins. Aush's targets: `assumptions.md`.

## Findings
**1. The floor is free play.** With 10–19 credits, a lost stake-10 run drops the wallet under 10 and the rescue refunds it. Checked in the game code: folding five times from a wallet of 19 leaves 19 each time. So the slow drain stops at 10–19 credits, and nobody can go broke. That is kind to players and fits the ethical line. The cost is that stakes mean nothing at the bottom. *Options for Aush: keep it; or make it once a day; or call it a "house token" that shows on screen.*

**2. Nothing takes credits out except losing.** For anyone returning above 100%, the wallet only grows.

**3. Higher stakes are worse deals** for every bot (see `math.md`). The stake raises the Pot to beat and leaves the cards alone.

**4. Moon tokens are a second income, but farming them isn't the best play.** `moonfarmer` (turns wins down to wait for the Moon) earns 1.0–1.2 tokens a run. Counting tokens, it returns 381% at stake 10 and 157% at stake 30, against 425% and 174% for `rider0`, which ignores the Moon. Its net win rate drops to 18–20%. Tokens do pay on a bust or fold. (600 fair runs a row, seeds 10001–10600.)

## A month of play (model)
`python3 research/sims/stats.py wallet lab-kit/reports/baseline-1000.csv`: 2,000 simulated players, 5 runs a day for 30 days, whole runs resampled, always the same stake when affordable, daily credit and rescue on, tokens cashed.

| Player | Stake | Median wallet after 30 days | p10–p90 | Rescues per 100 runs |
| --- | --- | --- | --- | --- |
| passive | 10 | 15 | 10–30 | 62 |
| random | 10 | 322 | 49–1128 | 9 |
| random | 30 | 17 | 11–130 | 43 |
| simple | 10 | 1005 | 652–1373 | 1 |
| simple | 20 | 72 | 15–281 | 16 |
| simple | 30 | 22 | 12–89 | 26 |
| builder | 10 | 2812 | 2341–3500 | 0 |
| builder | 30 | 2322 | 1632–3204 | 1 |

*Five runs a day is an assumption.* `random` at stake 10 grows only because of daily credits, tokens and a few huge wins. At stake 20, `simple` is close to the slow drain Aush wants.

## Levers, and what each should do (hypotheses to test)
| Lever | Expected effect | Watch |
| --- | --- | --- |
| Stake 15 as the base bet | `simple` about break-even (101%) | builder 227% |
| Pot also grows by a share of the spread's value | **Screened, points the wrong way.** At a 15% share the `builder` ÷ `simple` gap goes from 1.66 / 2.19 / 2.48 to 2.26 / 4.07 / 4.61 at 10 / 20 / 30. It hits casual players harder: `simple` falls to 104 / 40 / 25% | 200 runs a cell, seeds 30001–30200, not confirmed on fresh seeds. The widening is clear at 20 and 30, not at 10. Source: `notes/2026-12-23-gap-theorist.md` |
| Stake perks (S1, S2, S4) | make higher stakes fairer | they add most to players already above 100% |
| Payout multiplier by stake | fixes stake fairness exactly | Aush ruled it out below 10 tokens |
| Cap or cash-out condition on Moon tokens | removes farming | Aush wants tokens to feel valuable |
| Credit sinks (cosmetics, codex) | gives big wallets a purpose | no gameplay power, no purchases |

## Pacing
First cash-out offer: median spin 3–5 when one comes at all. `simple` is offered one in 43 / 37 / 32% of runs at 10 / 20 / 30. `builder` finishes in about 5 spins at stake 10, so skilled players rarely see rounds 3–5.

## Stake ideas with fair bots (2026-12-23)
**Question.** Do S1, S2, S4 and S6 bring `simple` (casual) and `builder` (skilled) closer? Pass mark: `reports/2026-12-23-skill-gap-frame.md`. This replaces the 2026-12-21 stake study, whose skilled bot was `greedy`.

**Answer.** Only two ideas clearly narrow the `builder` ÷ `simple` ratio: the 5th slot (S2, a little) and a champion bracket with a Lot multiplier (S6, a lot). No idea meets the pass mark.

Build v0.6.0, commit 3cdbebb. `batch.mjs`, stats bootstrap, 95% intervals, paired by seed. "Brief" = seeds 40001–40300 (300 runs a row). "Pooled" = those plus fresh seeds 50001–50600 (900 runs a row). The fresh seeds were added after seeing the first results, because the first intervals were wide. Return excludes Moon tokens.

| Idea | Runs | `simple` before → after (change) | `builder` before → after (change) | Ratio before → after | Ratio change |
| --- | --- | --- | --- | --- | --- |
| S1 minor, stake 20 | 900 | 74 → 67% (−18 to +4) | 168 → 175% (−13 to +27) | 2.28 (2.02–2.58) → 2.64 (2.30–3.05) | ×1.16 (0.96–1.39) unclear |
| S1 major, stake 30, Death removed | 852 | 48 → 48% (−7 to +10) | 137 → 142% (−22 to +31) | 2.88 (2.42–3.51) → 2.92 (2.49–3.49) | ×1.02 (0.79–1.31) unclear |
| S2 5th slot, stake 10 + 10 | 300 | 141 → 89% (−73 to −29) | 271 → 157% (−138 to −89) | 1.92 (1.56–2.43) → 1.76 (1.41–2.23) | ×0.91 (0.75–1.10) unclear |
| S2 5th slot, stake 20 + 10 | 900 | 74 → 67% (−13 to 0) | 168 → 133% (−44 to −26) | 2.28 (2.02–2.58) → 1.99 (1.77–2.24) | ×0.87 (0.78–0.98) narrows |
| S2 5th slot, stake 30 + 10 | 900 | 48 → 49% (−3 to +7) | 137 → 115% (−42 to −7) | 2.86 (2.43–3.44) → 2.33 (2.06–2.65) | ×0.81 (0.68–0.95) narrows |
| S4 shop, stake 30, Pot +10, Death removed | 852 | 48 → 63% (+7 to +24) | 137 → 167% (+5 to +51) | 2.88 (2.42–3.51) → 2.64 (2.35–3.00) | ×0.92 (0.73–1.14) unclear |
| S6 stake 100, Lot ×2 | 300 | 5 → 57% (+43 to +62) | 28 → 113% (+71 to +98) | 5.42 (3.10–10.38) → 1.99 (1.65–2.42) | ×0.37 (0.19–0.66) narrows |
| S6 stake 100, Lot ×3 | 300 | 5 → 108% (+95 to +112) | 28 → 133% (+94 to +115) | 5.42 (3.10–10.38) → 1.23 (1.13–1.34) | ×0.23 (0.12–0.40) narrows |

**How the extra token is counted (S2).** The run opens with stake 10, 20 or 30, so the Pot opens there. The extra 10 is a fee that never enters the Pot. Return = prize ÷ (stake + 10); a net win needs a prize above stake + 10. "Before" is the same stake with no slot and no fee. The fee cancels out of the ratio, so the narrowing comes from the slot itself. The two seed sets differ at stake 20: ×0.75 (0.59–0.93) on the brief seeds, ×0.95 (0.84–1.06) on the fresh ones, so that effect is small. For the same total spend of 30, stake 20 plus the slot beats plain 30 for `simple`: 67% against 48% (+12 to +26); `builder` shows no clear difference.

**Gap in points can disagree with the ratio.** S6 ×2 cuts the ratio but widens the points gap by 34 (18–49). S6 ×3 leaves it unclear (+2, −11 to +15). S2 narrows it by 28 (16–40) at stake 20 and 23 (8–45) at stake 30.

**Upright Death as a gift card breaks the economy (S1 major, S4).** Death grows about 1.5× a spin in the spread; an Emperor beside it copies the value and closes the gap. One `simple` run paid **101,634** on a 30 stake (seed 50544), and `builder` runs paid 9,547 and 8,959 (seeds 50293, 50426). Upright Death came up in 36 of 900 starts and returned 9,736% for `simple` and 2,118% for `builder`. With Death left in, the averages mean nothing: S1 major reads `simple` 436% (48–1192). "Death removed" drops the 48 seeds that dealt Death from both sides, the same as taking it out of the pool. Ordinary play can also grow Death (seed 40205 paid 2,089 after drawing it on spin 18); a head start makes it far worse.

**S4 detail** (brief seeds, Death removed, perk = 5th slot + 1 random major):
| Stake | Extra Pot | `simple` | `builder` | Ratio change |
| --- | --- | --- | --- | --- |
| 20 | 0 / 10 / 20 | 88 / 96 / 99% | 184 / 213 / 241% | ×0.87 / 0.93 / 1.02, all unclear |
| 30 | 0 / 10 / 20 | 64 / 66 / 53% | 149 / 163 / 160% | ×0.87 / 0.94 / 1.14, all unclear |

A higher starting Pot isn't a price: the winner is paid it. At +20 the points gap widens clearly at both stakes (+45, 4–88; +32, 2–64). *Not tested:* a real shop, meaning a choice of buffs, their prices, and bots that know how to buy. S4 needs a design first.

**S6 detail.** Net win rate at Lot ×3 is 63% (`simple`) and 89% (`builder`), average win 1.4–1.5×. Both players profit, so ×3 is too generous and has no big wins. `builder` undercounts the draw when Lot is multiplied; a corrected copy gives 117% at ×2 and 128% at ×3, same verdict.

**S7. Is a stake 30 win worth about 75? Not typically.** `simple` is clearly short. `builder` averages near 75, but the median win is 56 and one 2,191 run lifts the mean. Seeds as "Pooled".
| Player | Mean net win | Median | Runs paying 75+ | Runs where the Pot reached 75 |
| --- | --- | --- | --- | --- |
| simple | 57 (53–62) | 51 | 3.6% (2.5–5.0) | 61% |
| builder | 70 (64–81) | 56 | 17% (15–20) | 52% |
A `builder` that holds out for 75 (`--target 2.5`, brief seeds) wins 40% (35–46) of runs, averages 99 a win (93–105) and returns 135% (114–154). Aush's reading holds: the Pot gets to 75, the spread doesn't cover it.

**What I think (not measured).** Take S2 forward as a small helper, not as the fix. Try S6 between ×2 and ×3 with the target set for `simple`. Drop S1 minor. If S1 major or S4 goes on, keep Death out of the gift pool.

**Reproduce.** Variant `lab-kit/reports/variants/stat-stakes.html` (gitignored) changes two lines of `index.html`: in `start(n)`, `pot:n` becomes `pot:n+(TUNE.extraPot||0)`; `lot()` returns `(TUNE.lotMult||1)*lot1()` after the jackpot check, with the old body moved to `lot1()`. With neither setting it matches the real build on all 1,800 check runs.
```bash
node research/sims/batch.mjs --seed 40001 --runs 300 --jobs 2 --players simple,builder --name stat-slot5 --stakes 10,20,30 --perk slot5
# shop: --game VARIANT --perk slot5+major --tune '{"extraPot":10}'   champion: --game VARIANT --stakes 100 --tune '{"lotMult":3}'
```
CSVs: `lab-kit/reports/stat-*.csv` (fresh seeds: `stat-c-*.csv`).

**For others.** Theorist: Death + Emperor in the spread has no ceiling except spin 20; please log it.

## Coin ladder (2026-12-24)
**Question.** On `coins2` rules with one tolcen a day, does anyone climb too fast or without limit? Run results and trinket price: `math.md`, "Coins, trinkets and the ladder, confirmed".

**Model.** `python3 research/sims/ladder.py --boot 30` (needs numpy). 10,000 wallets a row, resampling 2,000 lab runs a cell, exact draw and Moon tokens added. Start 3 tolcen, 1 tolcen each morning, no rescue, free 5 to 1 exchange both ways, up to 5 runs a day (an assumption). Trinket: best of 2, a fifth of the stake each run, skipped when it can't be paid for. "Careful" stakes up to 10% of wealth but never less than 1 tolcen, so under 10 tolcen it stakes more than 10%. "4 tolcen" stakes what is left when there are fewer than 4. "Owned" = wealth has reached 5 / 25 / 125 tolcen at some point.

Wealth in tolcen, median (10-90%). 5 tolcen = pent, 25 = tithe, 125 = loon.
| Player, policy | Day 7 | Day 30 | Day 90 | Days out of coins before 5 runs | Owned pent / tithe / loon by day 30 | By day 90 | Past 10 loons by day 90 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| casual, 1 tolcen | 2 (0-20) | 9 (0-43) | 33 (1-85) | 19% | 98 / 39 / 0% | 100 / 80 / 2% | 0.00% |
| casual, 4 tolcen | 0 (0-9) | 1 (0-20) | 1 (0-24) | 76% | 94 / 39 / 0.1% | 100 / 76 / 0.7% | 0.00% |
| casual, move up | 0 (0-3) | 1 (0-3) | 1 (0-3) | 69% | 98 / 40 / 6% | 100 / 77 / 17% | 0.55% |
| casual, careful | 3 (0-16) | 7 (0-25) | 11 (0-28) | 22% | 98 / 39 / 0.4% | 100 / 79 / 3% | 0.00% |
| casual, 1 tolcen, trinket | 1 (0-13) | 3 (0-33) | 12 (0-59) | 35% | 95 / 33 / 0% | 100 / 71 / 0.8% | 0.00% |
| casual, 4 tolcen, trinket | 0 (0-2) | 0 (0-2) | 0 (0-2) | 85% | 81 / 32 / 0% | 99 / 66 / 0% | 0.00% |
| casual, move up, trinket | 0 (0-4) | 0 (0-4) | 0 (0-4) | 70% | 95 / 33 / 4% | 100 / 70 / 11% | 0.15% |
| casual, careful, trinket | 1 (0-13) | 3 (0-17) | 3 (0-18) | 40% | 95 / 33 / 0.1% | 100 / 70 / 0.6% | 0.00% |
| skilled, 1 tolcen | 4 (0-25) | 17 (1-52) | 57 (14-112) | 8% | 99 / 46 / 0% | 100 / 90 / 7% | 0.00% |
| skilled, 4 tolcen | 0 (0-23) | 1 (0-46) | 3 (0-73) | 53% | 98 / 51 / 0.7% | 100 / 88 / 6% | 0.00% |
| skilled, move up | 0 (0-4) | 1 (0-4) | 1 (0-4) | 59% | 99 / 46 / 9% | 100 / 83 / 23% | 1.05% |
| skilled, careful | 4 (0-22) | 14 (1-39) | 21 (7-58) | 9% | 99 / 47 / 1% | 100 / 90 / 10% | 0.13% |
| skilled, 1 tolcen, trinket | 2 (0-20) | 6 (0-37) | 24 (0-73) | 24% | 96 / 38 / 0% | 100 / 77 / 1% | 0.00% |
| skilled, 4 tolcen, trinket | 0 (0-5) | 0 (0-7) | 0 (0-7) | 73% | 90 / 39 / 0% | 100 / 76 / 0.1% | 0.00% |
| skilled, move up, trinket | 1 (0-4) | 1 (0-4) | 1 (0-4) | 59% | 95 / 36 / 4% | 100 / 74 / 13% | 0.22% |
| skilled, careful, trinket | 2 (0-15) | 5 (0-25) | 8 (0-27) | 27% | 96 / 37 / 0.4% | 100 / 76 / 2% | 0.01% |

**Reading it**
- **Nobody has a day with nothing to play**, because the daily tolcen always buys one run. The cost shows as short days: "move up" and "4 tolcen" players run dry before their fifth run on 53-76% of days without a trinket.
- **No compounding growth.** Every return used here is under 100%. "Move up" ends at a median of 1 tolcen with a few very rich players. "Careful" levels off: a median of 11 casual and 23 skilled after a year (5,000 wallets).
- **Slow growth with no ceiling for the 1-tolcen player.** The daily tolcen is more than five 1-tolcen runs lose. Median after a year: 123 casual, 229 skilled. This is saved income, not winnings, but it breaks "nobody grows without limit" if read strictly.
- **Explosions come almost only from the draw.** Past 10 loons by day 90: 0.55% of casual and 1.05% of skilled "move up" players; 53 of 55 and 97 of 105 of them had hit the 25-coin draw on a tithe or loon run. With the draw off: 2 and 3 of 10,000 (that also takes 10 points off the return). After a year it is 2.2% and 4.1%.
- **The draw also makes the ladder.** One hit on a tolcen run pays 25 tolcen, which is a tithe. A casual 1-tolcen player owns a tithe by day 90 in 80% of cases with the draw and 17% without.
- **A trinket every run slows everyone**, as the price intends: casual 1-tolcen median at day 90 falls from 33 to 12, skilled from 57 to 24.

| Ladder mark | Result |
| --- | --- |
| Casual: mostly tolcen and pents, a tithe now and then | Pass for holdings (median 1 to 33). A tithe is commoner than "now and then": 39% by day 30, 75-80% by day 90 |
| Skilled climbs slowly | Pass for 1 tolcen and careful. Skilled "move up" doesn't climb (median 1) |
| Nobody grows without limit | Pass for play. Fails strictly for the 1-tolcen player, through the daily coin |

**Trust least.** The 1-tolcen wealth: resampling the lab runs alone moves the casual day-90 median between 19 and 43 and the skilled one between 42 and 69, and it depends on 5 runs a day.

## Two-week wallets on v0.7.2 (2026-12-25)
Current numbers for the standard coin rules. Method, tables and levers: `../notes/2026-12-25-two-week-wallets-economist.md`. Bots, 5 runs wanted every day (an assumption), 14 days, start 3 Tolcen, 1 a day. Brackets: 10-90% of wallets.

| Player | Stakes | Median wallet | Dry days | Runs a day |
| --- | --- | --- | --- | --- |
| Casual | 1 Tolcen | 0 (0-27) | 48% | 3.4 |
| Casual | 4 Tolcen | 0 (0-13) | 81% | 2.2 |
| Skilled | 1 Tolcen | 6 (0-37) | 27% | 4.2 |
| Skilled | 2 Tolcen (v0.7.3) | 4 (0-45) | 44% | 3.6 |
| Skilled | 4 Tolcen | 0 (0-39) | 59% | 3.1 |

- **Measured:** at 2 runs a day the casual player ends with 8 and is dry on 5% of days. At 10 it is 0 and 73%.
- **Measured:** staking 4, or the biggest coin owned, ends at a median of 0 for every bot. On v0.7.2 the strongest bot got back 108% at 2 Tolcen; v0.7.3 trimmed that.
- **Measured, v0.7.3, at Aush's expected 1 to 2 runs a day:** no drain at 1 Tolcen. Casual goes from 3 to 12 (one run) or 8 (two runs) in 14 days, and to 48 or 38 in 60.
- **Measured:** starting with 10 Tolcen cuts casual dry days to 18%. A second daily coin cuts them to 13%, but casual then holds 65 by day 60.
- **Thought:** leave income alone until Aush has playtested. If week one is too harsh, change the start coins, not the daily coin. No wallet target here is Aush's.

## Log
- 2026-12-23: filled from code and lab runs.
- 2026-12-23: added "Stake ideas with fair bots": S1, S2, S4, S6, S7 with `simple` and `builder`, because the earlier stake study used a weak skilled bot.
- 2026-12-23: corrected the "Pot also grows by a share of the spread" lever; the theorist's screen shows it widens the gap.
- 2026-12-24: added "Coin ladder": 90-day wallets on `coins2` with and without trinkets, because the coin plan needs a check that nobody climbs too fast.
- 2026-12-25: added "Two-week wallets on v0.7.2", because Aush is deciding whether the standard rules are settled. Fixed four mistakes in `wallets.py` (listed in the note).
- 2026-12-24, late: reran the two-week wallets on v0.7.3 at 1, 2, 5, 10 and 20 runs a day, because Aush gave the expected pace.
- 2026-12-24, late: trinket store design, prices and effect tests on v0.7.4 are in `research/notes/2026-12-25-trinket-store-economist.md`, because Aush asked for a store as a coin sink. Prices are provisional.
