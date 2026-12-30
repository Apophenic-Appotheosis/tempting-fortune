# Tempting Fortune

**Game design and development handoff · 30 December 2026 · Playable baseline v0.7.4**

[Play the game](index.html) · [See the cabinet study](work/World-Table.html) · [Review the Major Arcana](visuals/assets/majors/index.html) · [Resume development](#resume-development)

Tempting Fortune is a free, offline tarot slot machine. The player wants the Pot to grow because it determines the payout. The catch is that their Lot must beat it. A spectacular spin can put the prize further out of reach. Keeping a useful card, changing a reel or walking away at the right moment is how a player turns a lucky draw into a win.

**Where work stopped.** The complete 78-card browser game is playable. Removing the Pot growth limit restored the big wins Austin wanted and reopened the skill gap. The next milestone is to measure that gap with the strongest fair player model and playtest the opening deal. Keep the current deal until Austin chooses a change. Store prices depend on that decision.

**Project boundary.** This document covers the root [index.html](index.html) at local snapshot `744a45b`. Bachelors Abiit is a separate related project. The existing Android wrapper packages its page. The APK, its 66-card rules, Coffin and Prize Booth do not establish what ships in Tempting Fortune. The portrait cabinet study is a visual reference. Its example scores and gestures are separate from the game engine.

## Design commitments

| Commitment | What the player should experience |
|---|---|
| Luck can outrun skill | A novice can hit a windfall. A practiced player should recover their stake more often. Preserve 200+ point wins and the 25-coin Fortune draw. |
| The Pot takes the whole score | Let it run away in any round, ahead or behind. The limited number of spins creates pressure. Never quietly damp a good spin. |
| Decisions have visible consequences | Show the affected cards, change in Lot or Pot, and whether cashing out is possible. A face-down card gives away no rule text. A decorative near miss has no scoring role. |
| The cabinet plays fair | No paid credits, purchases, ads, membership, auto-spin, turbo, manufactured near misses or odds adjusted to wallet or history. Distinguish profit, breaking even and recovering part of a stake in text and sound. |
| Practice is safe | Let players explore dangerous cards and unusual outcomes without spending coins or changing records. |

Austin's [standing rulings](research/handoff/rules-balance/SPEC.md) govern proposed changes. The running page establishes current behavior. Measurements below are bot results. Recommendations and unresolved questions are identified separately.

## One run

1. **Buy in.** Stake one to four coins of a single denomination. A coin starts 10 points in the Pot. A separate Fortune draw happens immediately. Alternatively choose a free practice run or a specific practice setup.
2. **Spin.** Four reels advance from their previous stops. Resolve upkeep, locks, the new draw and automatic effects. Add the full signed spin score to the Pot. If the Pot reaches zero or below, the run can end immediately.
3. **Manage.** Inspect the current draw. Reveal hidden cards, pull a card into the spread, drive one to the Gallows, push a held card up, or use an available power. Repeat legal actions until ready. An ordinary pull is available once per spin. The Empress has an exception.
4. **Choose.** Cash out when **Lot > Pot**, fold and forfeit, or spin again. Equality locks an ordinary cash-out. A pending card choice must be resolved first.
5. **Settle.** Five rounds of four spins give at most 20 normal spins. After spin 20 the lever jams, leaving final management. Press **Last call** to compare Lot and Pot. Death can force **Ragnarok** earlier. Either verdict pays only on a strict lead. Remaining Moon phases and unpaid rewards are forfeited when the run ends.

### Reading the board

| Zone | What persists | Why it matters |
|---|---|---|
| Draw | Four current reel stops, except removed or locked cards | Counts toward Lot now. Unprotected contributions may disappear on the next spin. The portions above and below the stops are visual context only. |
| Spread | Four normal hand positions, with special positions supplied by effects | Keeps contributions between spins. Pulling changes row interactions and removes the card from circulation. |
| Gallows | Four lane-aligned hanging positions | Changes the draw below, affects scoring or suspends an effect. A dropped card joins its lane. Ordinary hanging cards do not all add their printed values to Lot. |
| Dead pile | Removed cards | Matters to Death and Judgement. Returning cards can change the population of a reel. |

**Vocabulary.** Spin advances the reels. Pull takes a card. Drive moves a draw to the Gallows. Push sends a held card there. A hit damages a target without taking its place. Keep these terms distinct in instructions and telemetry.

### Scoring and a replayable example

For a normal paid run, start the Pot at 10, 20, 30 or 40. The opening deficit is **22, 22, 22 or 18** respectively. The code applies this through a Lot adjustment. It does not add 22 points to the prize.

    Lot = raw Lot + stake in points − opening deficit
    Pot after the spin = previous Pot + full spin score
    ordinary coins returned = floor(payout points / 10)

Raw Lot combines draw, spread, special pair, eligible hanging Pentacles and card effects. Spin score starts with the draw and includes effects such as Death and inverted Wheel. Revealing a drawn card applies the difference in score once. Pulling an already scored card does not undo the spin. See `rawLot()`, `lot()`, `spinScore()`, `growPot()` and `perform()` in [the game](index.html).

**One Tolcen, seed 119.** Start at Pot 10 and Lot −12. An upright 9 of Staves and inverted 5 of Staves score +3 and −3 because the row has two Staves. An inverted 2 and upright 3 of Swords score −2 and +3. The spin adds 1. Pot is 11, Lot is −11. Pull the 3 of Swords from lane IV. The totals stay put, but that +3 now survives the next pull of the lever. On the next spin the replay reaches Pot 16 and Lot −4. This is a useful onboarding example because the player can see what keeping a card buys them.

**Cash-out example.** With two coins staked, Pot 37 and Lot 38, cashing out normally returns three coins of that denomination, a net gain of one. Pot 37 and Lot 37 stays locked. Pot 17 and Lot 18 returns one coin, a net loss of one.

## The deck and mechanical reels

The deck contains 40 numbered cards, 16 upper hands and 22 Majors. Each run starts with exactly **13 numbered cards, five courts and seven Majors inverted**. Separately, each card has a **one-in-five** chance of starting face down. A hidden card is inactive until revealed. Inversion changes sign or behavior. The two properties can coexist. Later effects that reroll orientation can use different odds.

| Suit | Scoring rule | Important interaction |
|---|---|---|
| Swords | Signed card value | Hanging a Sword permanently changes a target. |
| Staves | Signed one plus the number of Staves in the row | A hanging Stave can turn a lower-value draw beneath it. An inverted Stave hides it. |
| Cups | Signed sum of neighboring values and the other Cups in the row | Placement matters. Suspended Cups adjust draws over time or empty at once. |
| Pentacles | Consecutive upright Pentacles contribute 5, then 10, then 15 and so on | An inverted Pentacle can lock a reel. Pull it to free the reel. A sacrifice can remove both Pentacles. |

Pages boost active suit members by 2. Knights copy the strongest numbered member. Queens count 10 plus suit size. Kings count 1 plus the other members' values. A court's starting value is 10. The Empress can preserve Queen bonuses.

The reels use provisional travel ranges of **6–15, 7–16, 8–17 and 9–19 steps** for lanes I–IV. Each combines a minimum with a randomized slowdown. Preserve the positions between spins and test stop coverage over four spins, including after a card leaves or returns. The Star can add extra Pentacle stops. Keep speed and travel distance under game control. Blur and reversed visual direction are proposed accessibility and preference options.

### Major Arcana reference

These are short player-facing summaries of the existing powers. Use the corresponding practice setup for exceptions, inverted behavior and timing before changing a rule.

| Card | Decision or consequence |
|---|---|
| 0 Fool | Drives toward I. Take 10 or wait for a Page. Inverted calls immediately. |
| I Magician | Turn a reachable card. Nearby hanging Staves and eligible Pentacles increase reach. |
| II High Priestess | Deaths raise her value. Sets a floor on nonzero score magnitudes, or a ceiling inverted. |
| III Empress | Shares Queen bonuses across suits and enables an extra pull. An inverted pull costs 10 Pot. |
| IV Emperor | Uses the highest other value plus 10. Hang for a strike or an inverted next-round boost. |
| V Hierophant | Fixed at 10. Can move from Gallows to spread and resists displacement. |
| VI Lovers | Maintain both neighbors to build a bond. Driving over the Lovers transfers the bonus. |
| VII Chariot | Spend strength to displace a card or hang to swap a draw. Inverted movement is delayed. |
| VIII Strength | Challenges stronger draws. Inverted hits sacrifice Strength. |
| IX Hermit | Benefits from empty positions and can shelter a lane from incoming drives. |
| X Wheel of Fortune | Triggers Wheel or Woe. Holding it repeats the opportunity each round. Woe kills the Wheel. |
| XI Justice | Flushes the Gallows on draw. Hanging deducts its value from the Pot once. |
| XII Hanged Man | Locks a reel. Drains Pot upright or Lot inverted. A prolonged lock can summon Death. |
| XIII Death | Creates a countdown. Reduce Death to zero to cancel it, or prepare for Ragnarok. |
| XIV Temperance | Let Abide grow through 2, 4, 10, 22 and 46. Move upright Temperance to collect it. |
| XV Devil | Inverted, Old Scratcher offers a one-in-six ticket chance. The upright Devil also enables the Emperor combination. |
| XVI Tower | Strike with a stronger card to release the board. |
| XVII Star | Weights Pentacle draws while hanging and alters Lot according to orientation. |
| XVIII Moon | Pays tokens over three phases. Inverted banks them until the third phase. |
| XIX Sun | Belongs on II or III. Hanging makes the Sun determine raw Lot. Inverted drains Pot. |
| XX Judgement | Returns the dead to circulation. Hanging suspends the law. |
| XXI World | Hang to respin a reel. Hold in either orientation to open its 20-result reel. |

### Exceptional events worth protecting

- **Jackpot.** Hang Star, Moon, Sun and World together in any alignment. Drive All can replace the Gallows when the four appear together. Jackpot sets Lot to 343 and clamps Pot to at most 343. A successful manual cash-out pays **343 points, or 34 coins**. The strict lead check still matters at equality. This special rule is distinct from ordinary Pot growth.
- **Death.** Noble Death allows six spins and Ignoble Death three. Show the countdown and the final management window. Challenge Death or improve Lot before the verdict. Survival alone does not guarantee a payout.
- **Wheel or Woe.** Each respin replaces a number with Woe. The extra hanging position modifies outcomes. Make the increasing risk legible before another respin.
- **The World.** Keep its 20-result horizontal reel distinct from Wheel or Woe. Test both orientations and the interaction between a held World and a respin.
- **Old Scratcher.** The current `scratch(n)` generates the winning index after selection. The ticket locations carry no advance information. Present this as chance. A preassigned winning ticket would be a design change.

## Wallet and progression

| Coin | Value in Tolcen |
|---|---:|
| Tolcen | 1 |
| Alum | 5 |
| Oric | 25 |
| Lün | 125 |
| Lat | 625 |

Start with three Tolcen. Award one daily Tolcen, with no catch-up, clock farming or rescue coin. Exchange five for one or one for five between runs. Five Moon tokens redeem for one Tolcen. Moon caps are off by default. Preserve the save revision checks across browser tabs and the existing welcome note.

**Separate payout channels.** Ordinary settlement pays whole coins of the staked kind, discarding leftover points. The ordinary payout ceiling in code is 9,999 points. The opening Fortune draw has one winning number per coin staked out of 240 and pays 25 coins immediately on a hit. The upright Devil and Emperor together in the spread offer the greater of the Pot and twice Lot, with the doubled-Lot component limited to 2,000 points. Jackpot takes precedence. A full practice run leaves the wallet and records alone.

**Trinkets are a store proposal.** Aim for small, odd effects and roughly five items per price tier, with purchases still available at Lat. The old wallet simulation used v0.7.3. It projected growth at one or two one-Tolcen runs per day and early exhaustion on 48% of days at five runs. Reprice only after rerunning the economy under the selected rules.

Family Jewels would keep the Devil away in round one. A feather might bring the Fool on the first spin. Decide whether the feather guarantees that outcome, whether Family Jewels helps casual players, and whether some items should be labeled odd instead of lucky. The journal's Devil “4” and unfinished “a trinket that lets” remain unresolved. Do not infer their effects. The old “most upright shuffle” approach cannot distinguish deals with identical inversion counts.

## Cabinet and interaction direction

This section records the [visual handoff](VISUAL-HANDOFF.md), [cabinet study notes](visuals/cabinet/README.md) and Austin's layout decisions as the intended presentation. The current root page uses its own interface.

| From top to bottom | Readability and behavior |
|---|---|
| Upperdeck | Rounded walnut, brass and warm lights against moonlit violet. Pot left, Lot right. The World wreath and four creatures frame an independent arrow and Wheel shutter. Point toward the larger total. At a tie, visibly lock cash-out and use a neutral pointer state as a proposed treatment. |
| Gallows | Four chalk boxes on a thin wooden strip. Tape cards above their lane without covering the scoring row. Show which reel receives a dropped card. |
| Reels | Four full scoring windows. Compress near misses above and below. A brief blur may mask long travel. Reduced motion must preserve the exact stop and scoring result. |
| Hidden World reel | Above the console. The horizontal shutter drops into the console when the World opens. |
| Console | Angled faceplate, coin slot, small purple Magic button, stacked Cash Out and Fold, knob lever and retro message strip. Keep the actual cash-out amount and lock reason readable despite banter. |
| Table | Purple cloth, four large gold-outlined spaces, cards angled for perspective. Special overlapping cards must leave the underlying position identifiable. |

Portrait is the first phone layout to validate. Shrink cabinet edges before shrinking playable targets. A first tap selects and briefly enlarges a card. Dragging can place it directly. A second tap opens examination with a persistent upper-right exit. Cycle through face, rule text, fortune and legal destinations. A hidden card must stay secret in every view. Keep the face, suit, number, flourish and cabinet controls separate for animation. The [Major Arcana gallery](visuals/assets/majors/index.html) contains candidates for review.

## Balance evidence and unresolved decisions

Austin wants occasional enormous wins, a slow overall drain and a modest reward for learning the game. The research team's working thresholds are **70–90% casual return**, **90–110% skilled return**, and **skilled return no more than 1.4 times casual**, evaluated at each stake. Austin has not approved these as release criteria.

The [v0.7.4 inversion study](research/reports/2026-12-25-no-pot-limit.md) averages stakes one through four. Return is value paid divided by value staked. These estimates value a Moon token at two points and replace sampled Fortune prizes with their expected contribution of about 10.4 percentage points. The ± figures are reported 95% intervals. Bust means Pot depletion, a subset of losses.

| Starting share inverted | Casual return | Skilled return | Casual bust | Casual loss with Pot ≥100 | Skilled wins ≥200 points |
|---|---:|---:|---:|---:|---:|
| **One third · live** | 88 ±4% | 275 ±43% | 17% | 32% | 2.74% |
| 40% | 84 ±5% | 212 ±42% | 28% | 17% | 1.65% |
| **45% · team proposal** | 76 ±5% | 154 ±19% | 38% | 10% | 0.96% |
| 50% | 66 ±4% | 119 ±14% | 47% | 6% | 0.59% |

**Why the choice is still open.** At 45%, casual players lose fewer runs to an unreachable Pot but bust more than twice as often. At one coin, casual busts rise from 29% to 53%. Skilled players still earn well above the target. At 50%, average casual return falls below target. No tested setting meets all goals. The live one-third average also hides a one-coin casual return of 110% versus 76% at three coins in this comparison.

Earlier results belong to different rules. The 104% and 100% skilled returns at one and two coins relied on a discarded growth limit. The [memory study](research/reports/2026-12-25-reel-memory-and-planning.md) found perfect recall worth about three percentage points, while one-spin planning earned 114% against 97% for the previous strongest bot. Those numbers do not establish the planning bot's return on v0.7.4.

## Resume development

**Recommended first block — preserve the baseline and measure it.** Produce a four-stake comparison and a small playtest record before proposing a rules patch.

1. Reproduce the existing rules and the examples below. Keep `TUNE.inverted` at `1/3` in the game. More inversion is the only approved control on runaway Pots. Changes to the opening deficit or other mechanics require a separate decision.
2. Train the `blind` planning bot on the current game. Compare it with `coinsimple`, the older strong bot and the reveal-first strategies. Use identical evaluation seeds per configuration and reserve fresh seeds for confirmation. Retrain for each alternate inversion share. Record the commit, settings, bot, seeds, sample count and error count.
3. Report each stake separately. Include total return, return with individual wins truncated to 5× for analysis only, stake recovered, net win, bust, losses with Pot ≥100, wins ≥200 and uncertainty. Keep the original payouts in the game and raw data.
4. Playtest the hidden opening, Death, Moon timing, Wheel, World, the jackpot and a tie. Ask players what they expect before tapping. Record unexpected outcomes and whether they could explain why cash-out was locked. Bots cannot approve how the Majors feel.
5. Bring the trade-off to Austin. Continue to store pricing and two-week wallet simulations after the base deal is settled. The older [store study](https://github.com/Apophenic-Appotheosis/tempting-fortune/blob/f5ebe22860515defa106887b11c982b329ccb495/research/notes/2026-12-25-trinket-store-economist.md) and [store simulator](https://github.com/Apophenic-Appotheosis/tempting-fortune/blob/f5ebe22860515defa106887b11c982b329ccb495/research/sims/store.py) are on the research branch.

### First decision to playtest

**Should the first spin be able to end a run before a hidden card can be revealed?** This can happen now. Seed 128 at one Tolcen draws inverted Cups 2, inverted Swords 5 and two hidden upright sevens, Staves and Swords. The visible cards score −10. Pot falls from 10 to zero before management. In a diagnostic calculation, counting the hidden Sword would bring that spin to −3. The player has no opportunity to do that in the live rules. Decide whether that risk belongs in the game before designing a remedy.

The earlier study cites seed 340071. In the local one-coin default replay that seed left Pot 25 and the run alive. Use 128 for this regression case and retain the original study as historical evidence.

### Local verification

Run these from the repository root with Node 20 or newer. The lab loads the actual game script. The second command is a short wiring check, far too small to estimate balance.

```powershell
npm.cmd --prefix lab-kit test
node research/sims/bots-adapted.mjs --game index.html --players coinsimple,coin0-m15-m5-x:reveal --stakes 10,20,30,40 --runs 2 --seed 370001 --jobs 2 --name tf074-smoke
```

Replay the opening cases without writing a player save.

```powershell
node --input-type=module -e "import {Engine} from './lab-kit/lab/engine.mjs'; for (const seed of [119,128,340071]) { const e=new Engine(); e.newRun(10,seed); e.exec('go()'); console.log(seed,e.exec('[g.live,g.pot,lot(),g.delta]')); }"
```

Expected order is live status, Pot, Lot, spin delta. Seed 119 gives `true, 11, −11, 1`. Seed 128 gives `false, 0, −22, −10`. Seed 340071 gives `true, 25, 3, 15`.

**Verified for this handoff.** In an isolated copy, 17 of 17 checks passed. The 120-run bug hunt covered 6,731 moves with zero reported cases. The short simulator reported zero errors and timeouts. The 16-run comparison wrote all rows without error flags. No new full balance study was run.

For the longer experiment, start with the instructions in [reel-memory.mjs](research/sims/reel-memory.mjs). The fit needs Python, NumPy and scikit-learn. Keep the training and evaluation seeds disjoint. Use a fresh report name for each run. The [balance handoff](research/handoff/rules-balance/HANDOFF.md) lists additional experiments and external paths, some of which are absent locally.

Proposed commands for the next baseline study, using new seed ranges. Check the report directory for collisions before running. These are longer research jobs and were not run for this handoff.

```powershell
node research/sims/reel-memory.mjs train --game index.html --runs 4000 --seed 610001 --name tf074-train
python research/sims/reel_memory_fit.py lab-kit/reports/tf074-train-pulls.csv lab-kit/reports/tf074-table.json
node research/sims/reel-memory.mjs play --game index.html --table lab-kit/reports/tf074-table.json --players coinsimple,coin0-m99-m15-x,coin0-m15-m5-x:reveal,blind --stakes 10,20,30,40 --runs 500 --seed 620001 --name tf074-eval
python research/sims/reel_memory_stats.py lab-kit/reports/tf074-eval.csv
```

The [Game tests workflow](.github/workflows/game-tests.yml) checks pull requests targeting `rodeo` and `main`. Inspect the JSON reports for failed or stalled runs. Passing this check says nothing about payout targets. The recorded workflow uses a work branch and a checkpoint after repeated failures. A checkpoint should include the exact revision, command, seed range, results, blockers and next decision. Austin handles the merge. Whether the check is required by branch protection is unverified.

## Journal cross-reference

The ten tagged records come from the [Workbench consolidated journal](../Journal/journalunidex.jsonl) on this PC. Search by entry ID because line numbers can move. Several entries were reconstructed from GitHub after the branch chats could not reach the journal. The ID order is a recap of the project, not a precise development timeline.

| Entry | What carries forward |
|---|---|
| DJ-TFR-0001 | Test the real engine headlessly. Early skill and Moon payout observations motivated the lab. |
| DJ-TFR-0003 | Distinguish the root game, the Android build and the rescue files. Keep art recoverable. |
| DJ-TFR-0004 | Last call, honest payouts, save protection, tuning controls and uncapped Moon tokens by default. |
| DJ-TFR-0005 | Small work blocks, checkpoints after repeated failures and separate work branches. |
| DJ-TFR-0006 | Automated rule checks, bug hunting and simulation on pull requests. |
| DJ-TFR-0007 | Historical one- and two-coin results using the retired growth limit. |
| DJ-TFR-0008 | Wallet pacing, small trinkets, price tiers and unresolved store effects. |
| DJ-TFR-0009 | Planning versus memory and the missing full planner run. |
| DJ-TFR-0010 | Current deal, uncapped growth, large wins and the unresolved inversion choice. |
| DJ-TFR-0011 | Separate Android alpha history. Its reopen issue and removal of Practice do not describe the root game. |

DJ-TFR-0002 is the untagged art entry. Its visual context is preserved separately in the [asset collection](visuals/README.md). Keep project-specific rules and experiment results with this document rather than relying on access to a prior chat.
