# Big wins: exciting and honest · Skinner · 2026-12-24 · v0.6.0

## Question
Big wins stay (Aush, 2026-12-24): 200–300 credits, about 1 run in 60 to 250. Which of three forms can be exciting and honest?
- **A.** A labelled chance draw after a net-winning cash-out, odds rising with the stake.
- **B.** An earned rare card combination that lifts the Pot limit or pays the Lot.
- **C.** An easier celestial jackpot: three of Star, Moon, Sun and World hanging instead of four.

## Method
- Read the frame, `assumptions.md`, `behavior.md`, `sources.md`, my gap note, and the jackpot, cash-out and board code in `index.html`.
- Opened new sources, listed at the end with what I could read of each. Web pages were read through a tool that answers questions about the text, so check the original before quoting a number elsewhere.
- No simulations. New numbers are arithmetic and say so.
- Labels: **[E]** evidence, **[M]** measured earlier on bots or read in code, **[A]** arithmetic, **[I]** my inference. Thresholds marked *working* are mine, not from a source.

## Short answer
| Form | Verdict | Main reason | Main condition |
| --- | --- | --- | --- |
| **C** Three of four cards | **Allowed with conditions. Backed.** | The suspense comes from real cards the player chose to hang, and the prize is known | Frequency measured for casual and skilled play; the card count is shown without a sales pitch |
| **A** Chance draw after a win | **Allowed with conditions. Fallback.** | Honest if labelled, and the only form with exact odds, but it is a lottery added to the game at the moment players are most open to playing on | Automatic, free, winnings never at risk, and a higher stake never buys a better chance per credit |
| **B** Combination lifts the limit or pays the Lot | **Allowed with conditions. Not first.** | Earned, but the hardest to explain and the likeliest to widen the skill gap | Skilled players get it at most 3× as often as `simple`; the lift is never celebrated as a win |

**Not allowed in any form:** risking the win to get the draw (double-up); "pick a card" when the pick changes nothing; a draw offered after a bust; odds that move with wallet, run count, time away or a losing streak; "so close" wording.

## A. The chance draw
**Verdict: allowed with conditions.** It crosses no line if it is labelled as chance and its odds are fixed and shown before staking. UK rules ask for the same: the chance of winning available before the player commits (RTS 3C), and no compensated odds (RTS 7A) [E, rules; they don't bind us].

### Does it make sense only after a win?
Yes, of the places it could go. None is free of side effects. [I]

| Where | Problem |
| --- | --- |
| After every run, busts included | A loss gets a consolation ticket, and a player can stake and fold just to collect draws |
| After any cash-out, including "Take back 7 of 10" | It dresses up a net loss |
| **After a net win only** | Pulls towards small, early cash-outs, and adds a reason to push on from below the stake |

- **Early cash-out is a real pull.** A draw at 1 in 40 for 250 credits is worth 6.25 credits [A]. On a 10 stake that can outweigh a 1-credit net win, so the best habit may become "win by one, take the ticket". That isn't harmful, but it flattens the stop decision, which is the best part of the game. [I]
- **Chasing inside a run.** A player whose Pot is under the stake gets no draw, so may spin on. The 20-spin limit bounds this. [I]
- **Chasing between runs.** The draw lands just after a win.
  - Real players raised stakes more after a win than after a loss in one game (Chen 2022) [E, medium].
  - A second large study found the **opposite weight** for slots: one standard deviation of immediate loss went with about a 25% higher next bet, against about 3.4% for a win (Zhang 2024; 2,000 online gamblers, observational) [E, medium].
  - So both moments need a pause. We can't claim that only wins are risky.
- **A minimum such as "win at least 2× your stake" isn't a clean fix.** It removes tickets for tiny wins but creates a cliff to chase at 1.8×. Measure the simple rule first. [I]
- **It must not become a double-up.** In a study of 222 Australian machine players, double-up was used in 8.2% of sessions. Showing earlier gamble results led players to think they could predict the next one (Gambling Research Australia 2014) [E, medium: observation and interviews]. So the draw costs nothing, the winnings are paid first, and there is no draw history.

### Odds that rise with the stake
- **The risk is real.** On a simulated machine with real money, large jackpots went with bets 20.3% or 17.8% above average, depending on the jackpot type. Small jackpots showed neither effect (Li 2016) [E, medium, abstract only]. That study is about jackpot size, not odds that rise with the stake; applying it here is [I].
- **Rising odds are fair when they only keep pace.** Three times the stake may buy at most three times the chance of the same prize. Example per run: 1 in 180, 1 in 90 and 1 in 60 at stakes 10, 20 and 30. Each adds 13.9 points of return for a 250 prize [A], and all three sit inside the frame's mark.
- **Those are per-run odds.** The draw needs a win first, so the odds of the draw itself must be set from each stake's measured win rate. With 1 run in 3 winning, the draw must be between 1 in 20 and 1 in 83 to land inside the mark [A].
- **The unfair version** is 30 being the best deal per credit, or a screen that says "3× better chance!". RTS 14A says a product must not actively encourage players to raise their stake [E, rule].

### Conditions to test
1. Every stake's odds are on the stake screen, in the same type size, with no stake preselected.
2. Smash return per credit at 20 and 30 is no higher than at 10. Total return at 20 and 30 stays within 15 points of 10, in both directions.
3. Same seed and same moves give the same draw, whatever the wallet, run count or history.
4. It runs by itself. There is no card to choose and no button that suggests timing.
5. A lost draw shows one plain line, "No bonus this time. You keep 24.", with no sound and no reveal of what was "nearly" drawn.
6. A bot that cashes out at its first net win doesn't beat the best patient bot at any stake.

## B. The rare combination
**Verdict: allowed with conditions, not first.**
- *For:* competence and autonomy predict enjoyment (Ryan 2006, press summary only) [E]. A win built by the player's own moves is the healthiest kind of excitement we have. [I]
- *Against:* an earlier trial that lifted the Pot limit once the Lot led by more than 60 brought big wins back in only about 1 run in 400 and widened the gap to 1.8–2.2 [M, one early check]. A combination may differ, but the warning stands.
- **Lifting the limit isn't a prize.** The Pot is both the prize and the hurdle, so a lifted limit also makes the run harder to win. Say: "Pot limit off. Bigger prize, harder to beat." No fanfare, because nothing has been won.
- **Paying the Lot is clearer** ("Cash out pays your Lot: 214"), but it changes what the player should aim for mid-run. It needs its own exploit check.
- **Don't call it skill if it's mostly luck.** If `random` gets it nearly as often as `simple`, describe it as a lucky draw.

### Conditions to test
1. The combination and its effect are in the rules, in a sentence or two, before staking.
2. `simple` gets a 200+ prize in 1 run in 60 to 250 at every stake; skilled bots at most 3× as often.
3. After reading the rule, at least 6 of 8 testers can say what changed and that they haven't won yet (*working*).
4. The effect stays for the whole run once earned, or its end is shown on the board before it happens.

## C. Three of four celestial cards
**Verdict: allowed with conditions. This is the one I'd back.**
- It is B with a rule the game already has: a named set, on the board, with a known prize. [I]
- The player chooses what to hang and when to stop, so the choice changes the outcome.
- A flat prize gives no push to a higher stake. It does favour stake 10. At 1 run in 120, a 343 prize adds 28.6 points of return at stake 10 and 9.5 at stake 30 [A], a 19-point difference.
  - With everything else equal, the 15-point want needs 343 to be no more common than about 1 in 152, or a 250 prize no more common than about 1 in 111 [A].
- **Two things in the code to settle first** [M]:
  - While the Sun hangs without a jackpot, it alone sets the Lot (`lot()`). Going for the set with the Sun can wreck a winning Lot. That's a fair risk only if the game says so before the card is hung.
  - A completed jackpot doesn't end the run ("Cash out or keep spinning"). The Moon can then leave and take the set with it. Before each further spin, say plainly if the next one ends the jackpot.
- **343 is Aush's decision and belongs to the Sun's 7 × 7 × 7.** A set of three without the Sun has no such story. Option for Aush: three cards pay 250, all four keep 343.

### Conditions to test
1. The same frequency and 3× marks as B, at every stake.
2. The frequency is measured, then published as "in test runs", with the way of playing it assumes. It isn't an exact chance, because it depends on play.
3. Sets never carry over between runs. A saved set would punish leaving.
4. Testers with two cards hanging don't turn down a cash-out much more often than on similar boards without them (more than 20 points is a warning, *working*).

## Showing "two of three" without a near-miss trick
**The difference.** A near miss is a *lost* result dressed to look close. Two cards really hanging are a *position*: the player built it, and it changes what can happen next. Hiding it would be worse. UK rules ask for the current number collected to be shown when a game builds up a set (RTS 3B), and forbid falsely displayed near misses (RTS 7C) [E, rules].

**Why care is still needed.** Results on near misses conflict:
- No reliable effect on persistence in a review and three experiments (Pisklak 2019) [E, medium].
- In 40 students, near misses were less pleasant but raised the wish to continue, **only when the player had made the choice** (Clark 2009) [E, medium: small lab sample].
- Our players choose which cards to hang, so the second result may be the closer match. [I]

| Do | Don't |
| --- | --- |
| Count only cards that are hanging now | Count cards on the reels, above or below the line, or face down |
| Show 0, 1 and 2 of 3 in the same place, size and colour | Glow, pulse, shake or add sound at 2 |
| Name what is missing: "Needs one more: Moon or World" | "One away!", "So close!", "Almost!" |
| Same reveal speed on every spin | Slow the reel that could complete it |
| Let the count drop quietly when a card leaves | Say "You lost your chance" |
| Leave it off the result screen | "You were one card short" after a loss |

If a next-spin chance is shown, compute it from the real reels and show it at 0 and 1 as well. The page calls its reel neighbours "near misses" in the rules text; "neighbouring cards" is plainer.

## Showing rare odds
- **"1 in X" makes a chance feel bigger than the same chance written "10 in 10X".** Pooled effect g = 0.42 over 11 comparisons, 1,131 people (Sirota 2014, abstract only) [E, high that it exists, modest size]. In 1,039 people it also changed choices, tested only at 5% (Pighin 2023) [E, medium].
- So lead with **one fixed base for every stake**: "About 8 in 1,000 runs", not "1 in 120". A shared base also makes stakes comparable at a glance. [I]
- **Say what most people get:** "992 of 1,000 runs don't."
- **Say it isn't a countdown:** "Every run has the same chance. It's never due." At 1 in 120, about 63% of players have had one after 120 runs, and half are still waiting after 83 [A].
- For form A, show the chance of the draw *and* that a net win comes first. The draw's odds alone would read as the odds per run.
- No "last smash was N runs ago", no draw history and no feed of other players' wins.
- I found no study that tests whether players understand odds on a screen like this. A review of 75 loot-box games judged some disclosures hard to understand, but didn't test players (Xiao 2023) [E]. So we test it ourselves.

**Stake-screen draft (the numbers are placeholders):**
> Celestial jackpot: hang any three of Star, Moon, Sun and World. Pays 250.
> In test runs with simple play: about 8 in 1,000. Every run starts fresh.

## What a 200+ win may have
At stakes of 10 to 30, a 200+ prize is always a net gain, so a full celebration is honest.

**May have:** its own fanfare, used for nothing smaller; particles; a count-up; the winning cards shown large; 3–4 seconds, skippable (`design.md`). Nothing flashing more than three times a second (WCAG 2.3.1).

**Must have:**
- The net in words: "250 credits · +220 over your 30 stake", then the session net, even when that is negative.
- An end. After the fanfare the screen goes still, with "Play again" and "Stop" the same size.
- A pause of 2–3 seconds before a new run can start (*working*), and no stake preselected.
- The same celebration at every stake.

**Must not have:** "You're on a roll", a suggested stake, a higher stake highlighted, a share prompt, or any fanfare when a set reaches two, a limit lifts or a draw begins.

*Why:* sound raised arousal and made 96 gamblers overestimate their wins (Dixon 2013) [E, high for direction]. Sessions containing a large win also had more bets (Auer & Griffiths 2023; 43,731 players, observational, so cause isn't shown) [E, medium]. The authors suggest messages after large wins.

## Early big wins and playing on
- **The experiments don't show that an early big win hooks people.**
  - A big win on the first play led to *earlier* quitting than one on the fifth play, in people with little gambling experience (Weatherly 2004) [E, low–medium: read only through a description and a government review].
  - Big wins didn't affect persistence in another experiment (Kassinove & Schare 2001) [E, low: second-hand, in James 2016].
- **Against that:** high-risk gamblers who had a modest big win were more motivated to continue (Young 2008), and problem gamblers often recall an early big win [E, low: second-hand; memory can mislead].
- **Weight:** no proof of a general hook, and a reason for care with people already at risk.
- **For us:** treat run 1 and run 500 the same. Never plant an early smash, delay one or guarantee one. At 1 in 120, about 8% of new players will have one in their first 10 runs by chance [A]. That's fine because nobody arranged it.

## Which I'd back, and what would change my mind
**C first**, on top of whatever fair base passes. **A is the fallback**, because its frequency can be set exactly. Don't ship both at once: two jackpots means two sets of odds to explain, and the test couldn't tell them apart. [I]

I'd **withdraw C** if any of these holds:
1. `simple` falls outside 1 in 60 to 250 at any stake after a reasonable retune.
2. Skilled bots get it more than 3× as often as `simple`.
3. The best way to play becomes "always chase the set", or hanging the Sun loses casual players more runs than the set wins them.
4. In testing, 2 or more of 8 people say the third card was "due" or that the game "nearly gave it to them", after one rewording (*working*).

I'd **withdraw A** if the first-net-win bot is the best player at any stake, or if 2 or more of 8 testers think a bigger stake is the smart way to get the bonus.

**If credits are ever sold or paid out, all three verdicts lapse.**

## Playtest G2 (add to G1 or run after it)
8 adults, 2 over 60, play credits, free to stop. Use a variant copy with a fixed seed that puts two celestial cards on the board, and another that ends in a smash. Tell people beforehand that these are staged boards.

| Ask or watch | Pass (*working*) |
| --- | --- |
| "In 1,000 runs, about how many hit the jackpot?" after the stake screen | 6 of 8 within a factor of two |
| "You haven't had one in 200 runs. Is the next run more likely?" | 7 of 8 say no |
| "Which stake is the best deal?" | No more than 2 of 8 pick 30 because of the big win |
| Two cards hanging: "What does this tell you?" | 0 of 8 say it's due; at most 1 says "nearly won" |
| After the smash: "What did you gain?" | 7 of 8 give the net, not the gross |
| After the smash: next stake chosen | Record only; 8 people can't show a rate |
| "Did you want to keep playing, or feel you had to?" | Any "had to" is followed up |

Eight people find wording problems. They can't show rates or long-term habit.

## Recommendations
| P | Change | Expected effect | How to verify | Ethical line |
| --- | --- | --- | --- | --- |
| P1 | Measure C at every stake for `simple`, `random` and the best skilled bots | Shows whether it meets the frame | `tf-statistician`, frame marks | Passes |
| P1 | Settle the Sun and Moon warnings before testing C on people | No hidden trap | Rule text and board check | Needed to pass |
| P2 | Odds as "N in 1,000" on the stake screen | Better understood | G2 | Passes |
| P2 | One smash celebration with net, stop and pause | Exciting and still honest | G2 | Passes |
| P3 | Keep A ready with odds in step with the stake | Exact control of frequency | Frame marks plus the first-net-win bot | Passes with its conditions |
| – | Double-up, pick-a-card, draw after a bust, saved sets | | | Crosses the line |

## Risks and open questions
- How often C happens is unknown. `behavior.md` says only "extremely rare" for the four-card version.
- Much of the evidence is from students, simulators or real-money gambling, not a free game with a skill element.
- I found nothing on odds that rise with the stake, or on collected sets as near misses. Both answers are inference.

## For others
- **`tf-statistician`:** frequency of any three of four by stake and bot, and of each specific trio. Smash return per credit by stake. For A, set the draw from measured win rates.
- **`tf-theorist`:** a bot that hunts the set, one that cashes out at the first net win, and one that keeps spinning on a finished jackpot. Check whether the Sun trap costs `simple` more than C pays it.
- **`tf-designer`:** a quiet 0/1/2/3 counter by the Gallows; the panel text "Sun 7 × 7 × 7" is wrong for a trio without the Sun.
- **`tf-orchestrator`:** add the sources below. The loss-chasing row in `behavior.md` needs Zhang 2024 beside Chen 2022, and the near-miss row needs Clark 2009. I wrote only this note, as asked, so neither dossier is updated.

## New sources (opened 2026-12-24)
| Source | Tier | Read | Setting | Supports |
| --- | --- | --- | --- | --- |
| [UKGC RTS 3](https://www.gamblingcommission.gov.uk/standards/remote-gambling-and-software-technical-standards/rts-3-rules-game-descriptions-and-the-likelihood-of-winning), [RTS 7](https://www.gamblingcommission.gov.uk/manual/remote-gambling-and-software-technical-standards/rts-7-generation-of-random-outcomes), [RTS 14](https://www.gamblingcommission.gov.uk/standards/remote-gambling-and-software-technical-standards/rts-14-responsible-product-design) | A | Page | Rules for licensed games | Odds before play, set counts, no false near misses, no push to raise stakes |
| [Zhang et al. (2024), *Sci Rep* 14:20353](https://link.springer.com/10.1038/s41598-024-70738-3) | A | Page | 2,000 online gamblers, 1.9 million bets; observational | Bets after wins and losses |
| [Auer & Griffiths (2023), *J Gambl Stud* 39:265–279](https://link.springer.com/10.1007/s10899-022-10115-9) | A | Page | 43,731 online players; observational | More bets in sessions with a large win |
| [Li, Rockloff, Browne et al. (2016), *J Gambl Stud* 32:707–720](https://link.springer.com/doi/10.1007/s10899-015-9557-7) | A | **Abstract only** | Simulated machine, real money; experimental | Large jackpots, larger bets |
| [Rockloff et al. (2014), jackpots report](https://gamblingresearch.org.au/sites/default/files/2019-10/The%20Impact%20of%20Electronic%20Gambling%20Machine%20Jackpots%20on%20Gambling%20Behaviour%202014.pdf) | A | Part | Government-commissioned; experiments and venues | Review of Weatherly 2004 and Young 2008 |
| [Gambling Research Australia (2014), structural characteristics](https://www.gamblingresearch.org.au/sites/default/files/2019-10/Impact%20of%20structural%20characteristics%20electronic%20gaming%20machines%202014.pdf) | A | Part | 222 players, 24 venues; observation, interviews | Double-up use and beliefs |
| [Clark et al. (2009), *Neuron* 61:481–490](https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737/) | A | Page | 40 students (31 analysed in part) and 15 in a scanner; simulated | Near misses and personal choice |
| [Sirota et al. (2014), *Med Decis Making* 34:419–429](https://ideas.repec.org/a/sae/medema/v34y2014i4p419-429.html) | A | **Abstract only** | Meta-analysis, 1,131 people | The "1-in-X" effect |
| [Pighin et al. (2023), *J Behav Decis Making*](https://iris.unitn.it/retrieve/fc1b9690-a934-486d-b5d4-b13f9653495d/Pighin_etal_2023.pdf) | A | Page | 1,039 online adults; small real stakes | The format changes choices |
| [Xiao, Henderson & Newall (2023), *PLoS ONE* 18:e0286681](https://pmc.ncbi.nlm.nih.gov/articles/PMC10530011) | A | Page | 75 games; content coding | Disclosures can be hard to use; players not tested |
| [Weatherly, Sauter & King (2004), description](https://scite.ai/authors/brent-m-king-6MmPr9) | A | **Second-hand** | Simulated machine, credits for cash; novices | An early big win, earlier quitting |
