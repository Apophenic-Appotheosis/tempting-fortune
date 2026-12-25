# Assumptions · Tempting Fortune

Dossier 1 of 6. Every agent reads this first. Game rules, audience, platform, monetization status, glossary and open unknowns. The researcher keeps it current: when Aush decides something it goes in **Decisions**; when a study settles an idea its row in **Ideas waiting for numbers** changes. Mark each fact as *known* (from code or Aush) or *assumed*.

## Audience, platform, monetization

- **Monetization: free-to-play, play credit only** (known). No purchases, no cash-out, no transferable value. If that ever changes, flag it and ask Aush for the jurisdiction before any regulatory discussion.
- **Platform:** single-file web prototype now, mobile app later (known).
- **Audience and age range:** adults (assumed). The accessibility work targets older players; no youth targeting. *Open: Aush to confirm.*

## The game

Tempting Fortune is a slot-machine style arcade cabinet built on tarot cards, in pixel art. It is in R&D as a single file (`index.html`, inline CSS, JS and SVG) and is planned to become a mobile app. Play credit only: no real money, no payments.

- **Lot vs Pot is the core mechanic.** Each spin adds its score to the Pot. The player builds a Lot from the draw, the spread and hanging Pentacles, and can cash out once Lot beats Pot. The hard part is building a spread that covers the Pot before the Pot balloons.
- **A run** costs a stake (10, 20 or 30 credits) and lasts at most 20 spins: 5 rounds of 4. After spin 20 the lever jams and **Last call** settles the run (Lot above Pot pays the Pot, otherwise nothing).
- **Board:** four reels, the Gallows (hanging row), the draw, and a 4-slot spread (Wide Open Spaces unlocks a fifth). 22 Major Arcana with their own rules, upright and inverted.
- **Currency:** 1 token = 10 credits. Daily 10 credits once per new day, a rescue token below 10. The Moon pays tokens.
- **Jackpot:** Star, Moon, Sun and World hanging together. It pays 343.
- **Payout numbers** live in one `TUNE` object at the top of the script (stakes, token value, daily credit, Moon payouts, Death timers, jackpot, spin limit, Moon caps).

Full rules: the in-game rules text near the end of `index.html` (the `rules` array and the details panel), `Quick-Rules.pdf`, and `README.md`. Read the code when the text and the code disagree; the code wins.

## Goal

Make the game entertaining, mildly habit-forming and stimulating, the way a good arcade cabinet is: a real push-your-luck decision, honest suspense, and celebrations that mean something.

## The ethical line (agreed, not up for re-litigation)

Compelling but not predatory.

- No auto-spin, no turbo, one press per spin.
- No paid refills or refill offers after a bust.
- No celebrating net losses (a return at or below the stake is not a win in text, sound or haptics).
- No rigged near misses: reels show their true order.
- Odds never shift with the player's win or loss history.
- Every choice the game offers changes the outcome; chance is labelled as chance.

Every recommendation says how it sits against this line.

## Economy targets (Aush, 2026-12-20/21)

- 1 token = 10 points (credits).
- The player wins about **1 run in 3**, and a typical win pays about **2.5× the stake** (25 on a 10 stake, 75 on a 30 stake).
- A **slow drain** overall: most runs lose or break even.
- Now and then a **smash win of 200 to 300** (20–30× a 10 stake). Playtests saw 200–500 from 1–3 token stakes, and big returns are good.
- 1/3 × 2.5 puts typical return near **80–85%**. Which bot stands in for the "typical" player is open. For `simple`, stake 15 on v0.6.0 is about break-even: 101% (92–111), 34% wins, 2.8× (1,000 runs; an earlier 81% was a low sample).
- **Combo multipliers stay** (for example the Star's bonus from stacked Pentacles, up to about 195) but must be very rare and exceptionally rewarding.
- **Devil + Emperor** (the Devil's scaling bonus boosting the Emperor) is the strongest strategy the bots find. Keep it; measure it; flag if it starts to dominate.

## Decisions

- No stake multipliers for small stakes (too extreme). The one place multipliers may come in is a champion bracket at 10+ token (100+ credit) stakes.
- Players should want to spend tokens; tokens worth little kill the edge. Moon token caps are off by default; the cap stays tunable.
- Jackpot pays 343.
- Hold game changes until the team has run the numbers and Aush has read them.
- **Coins, trinkets, skill (Aush, 2026-12-24).** Direction for the economy: `reports/2026-12-24-coins-luck-frame.md`. Free download, no ads, no membership, no purchases; all coins are in-game only.
- **Go for the standard coin rules (Aush, evening of 2026-12-24).** Build and nail them down first; luck and trinkets come after. "Runaway pots are important to the game mechanic, that's why there's a limited number of rounds, but as long as the players have a slow drain and windfall experience with a reasonable skill curve it's fine."
- **Coin names:** Tolcen, Alum, Oric, Lün, Lat, each worth 5 of the one before (replaces tolcen, pent, tithe, loon). "Lot" means only the score.
- **Stepping reels (Aush, same evening).** Each reel travels a set number of steps like a real machine. First idea, not final: minimum 3, 3, 4, 5 plus a slowdown of 3-5, 3-5, 4-6, 5-8. After a round of 4 spins every card on a standard reel should have had a pretty even chance. Players may turn off blur or reverse direction, never set contents, distance or speed.
- **Big wins stay (Aush, 2026-12-24).** It's a slot machine, so no balance change may remove the 200+ wins. Find the balance another way.
- **No limit on Pot growth (Aush, 2026-12-24, 10:45 PM).** "The pot can score when it scores." No limit while leading or behind, in any round. The only approved control on runaway Pots is inverting more cards. This overrules the limit in v0.7.0 to v0.7.3 and idea S8.
- **A third of each group inverted, hidden cards doubled (Aush, same night).** Every run deals exactly 13 of 40 suit cards, 5 of 16 courts and 7 of 22 Majors inverted; each card has a 1 in 5 chance of being dealt hidden. Aush judges the Majors by playtest. Numbers: `reports/2026-12-25-no-pot-limit.md`.

## Ideas waiting for numbers

| Id | Idea (Aush's words, condensed) | Status |
| --- | --- | --- |
| S1 | At stake 20 the player starts with 1 Minor Arcana in the spread; at stake 30, 1 Major. | Tested 2026-12-23: advise dropping both |
| S2 | Stake +1 token for a 5th spread slot. | Tested: small help at 20 and 30 |
| S3 | Blocking position: a card laid sideways across another (an obstacle in tarot). It takes hits first; maybe a block deliberately shuts a card down for a while. | To evaluate (design first) |
| S4 | Upgrade shop at higher stakes: run-long buffs and tokens, but a higher starting Pot. | Proxy tested, unclear: a higher Pot is a prize, not a cost |
| S5 | Optional extra stake with no benefit, for players who want to bet more. | Advise no (ethics) |
| S6 | Champion bracket at 10+ token stakes, where multiplier options are allowed. | Tested at 100: Lot ×2 looks best (57% / 113%) |
| S7 | Stake 30 break-even: a win should pay about 75. Getting 75 on the Pot is easy; covering it with a 75-point spread before the Pot balloons is the problem. | Not met today: median win 51–56 |
| S9 | Coins, Fortune draw, Pot limit, trinket (Aush's direction, 2026-12-24) | Coins and draw built. **Pot limit overruled by Aush, 2026-12-24.** Trinket not built, and needs a new idea now that every deal has the same number of upright cards |
| S8 | Pot growth limit plus an even start (team idea, 2026-12-23): 45 behind, at most 8 a spin | **Overruled by Aush, 2026-12-24.** First rejected because it lost the big wins; then every Pot growth limit was ruled out. Don't bring it back |

Known open problem: higher stakes return less than stake 10 because Lot does not scale with the stake.

## Current handoff

Game rules work is handed over in `../handoff/rules-balance/`: `SPEC.md` for rules and targets, `HANDOFF.md` for status and the next step.

## The lab (numbers come from here, not from guesses)

`lab-kit/` needs only Node 20+. Run everything from `lab-kit/`.

```bash
node lab/checks.mjs                     # rule checks, exit 1 on failure
node lab/sim.mjs --runs 300 --players passive,random,greedy --stakes 10,20,30
node lab/sim.mjs --runs 300 --players greedy --stakes 20 --target 1,2,4,8
node lab/sim.mjs --runs 300 --players greedy --tune '{"moonRunCap":6}'
node lab/fuzz.mjs --runs 400
node lab/fuzz.mjs --replay reports/fuzz-XXXX.json --case 1
```

- `engine.mjs` runs the game's own script in Node with a seeded RNG and presses the real `onclick` code, so the lab always tests the real rules. Same seed, same run.
- Lab bots: `passive` only spins; `random` presses anything; `greedy` improves this spin only, and sees hidden cards while planning. **Don't use `greedy` as the skilled player.** Use the fair research bots in `research/sims/bots.mjs`: `simple` (a rule a person could follow) and `builder` (skilled).
- `--tune` overrides `TUNE` for one run (JSON with no `--` inside). `--game path` runs another build. `--seed N` moves the seed window.
- Output: a Markdown table on stdout and `reports/sim-<stamp>.md/.json/-runs.csv` (gitignored).
- 300 runs per row is the minimum for a number you report; 40 runs is only a smoke test. Report the seed range and run count with every number.

**Testing an idea the game does not have yet:** copy `index.html` to `lab-kit/reports/variants/<idea>.html` (gitignored), change the copy, and run the lab with `--game reports/variants/<idea>.html`. Never edit the real `index.html` for research. Put the diff of the variant in your notes so the change can be reproduced.

**Reference numbers** (v0.6.0, 600 fair runs a row, seeds 10001–10600; regenerate before comparing): return at stakes 10/20/30 is `simple` 133/70/44% and `builder` 263/176/133%. Intervals and commands: `math.md`.

## Ground rules for agents

- Don't change `index.html`, the lab code or `Quick-Rules.pdf`. Propose changes; Aush decides. Lab tooling changes only when the orchestrator's brief asks for them.
- Don't install packages or browsers without asking Aush. Use what is there.
- Don't touch `Vibe\tempting-fortune\` (a stray copy) or anything outside this repo.
- Write your notes to `research/notes/<YYYY-MM-DD>-<study>-<role>.md`. The orchestrator writes the merged report to `research/reports/`.
- Separate what you measured from what you think. Mark a guess as a guess.

## Glossary

- **Pot**: grows by each spin's score; what a cash-out pays. **Lot**: the player's total from draw, spread and hanging Pentacles; must beat the Pot to cash out.
- **Spread**: the player's 4 card slots (5 with Wide Open Spaces). **Gallows**: the hanging row above the reels. **Drive**: move a drawn card. **Last call**: settlement after spin 20. **Ragnarok**: Death's settlement.
- A prize **includes the stake** (the stake opens the Pot; checked in code 2026-12-23).
- **Net win**: prize above the stake. **Break-even**: prize equal to the stake. **Loss**: prize below the stake or nothing.
- **Smash win**: 20× stake or more. **Return**: paid ÷ staked.

## Open unknowns

- Audience age range (assumed adults).
- Which bot, or mix, stands for the "typical" player. Playtest T1 in `playtesting.md` is designed to answer it.
- No logged human play yet.

## Note format (every role)

```markdown
# <Study> · <Role> · <date>
## Question
## Method        (commands, seeds, run counts, variant diffs, sources)
## Findings      (numbers and evidence first)
## Recommendations
| P | Change | Expected effect | How to verify | Ethical line |
## Risks and open questions
```

P1 = fix before adding content, P2 = next build, P3 = later or nice to have.
