# Skill gap: fair levers and a playtest · Skinner · 2026-12-23 · v0.6.0

## Question
Which ways of closing the gap between skilled and casual players are fair and still compelling, and which cross the line? This feeds Aush's choice for the next build.

## Method
- Read the frame, the six dossiers, `sources.md`, `research/sims/bots.mjs`, and the scoring, Death and display code in `index.html`.
- Opened nine new sources (listed at the end). Two are abstract only.
- No simulations. Bot numbers come from `math.md`. The only new numbers are arithmetic, shown where used.
- Labels: **[E]** evidence from a source, **[M]** already measured on bots or read in code, **[I]** my inference.

## Short answer
1. **Back (d), teaching, first.** It is the only lever that closes the gap by lifting casual players instead of holding skilled ones down. It will probably also push casual returns up, so the economy has to be retuned after it. [I]
2. **Then one visible trim at the top, if still needed:** (a), charged **once, when a card is pulled**. Charged every spin, it turns a kept card into a trap (see (a)).
3. **No:** (g) as worded, and (i) in any automatic or hidden form.
4. (e), (f) and (h) can be fair, but nothing suggests they close the gap. Judge them as stake fairness or variety.
5. A skilled player at 200% is a **design problem, not a harm problem**, while credits can't be bought, cashed out or linked to real gambling.

## Verdicts

| Lever | Verdict | Condition to test |
| --- | --- | --- |
| (a) Pot grows by a share of the spread | Allowed with a condition | Same share for everyone, shown before the pull. Pulling a positive card never leaves Lot − Pot worse than not pulling it, now or later in the run |
| (b) Each extra kept card adds less | Allowed with a condition | The reduced value shows on the card before the pull. Another positive card never lowers Lot. `builder` > `simple` > `random` |
| (c) Cap on Pot growth or the Death loop | Allowed with a condition | Cap shown before the choice it affects, never applied afterwards. 20× wins still occur for some skilled player |
| (d) Teaching | **Allowed, backed** | The hint uses only visible cards, is right on every test board, is the same for everyone, never promises a win, and can be turned off |
| (e) Starting card or 5th slot for a higher stake | Allowed with a condition | Perk shown before staking, no stake preselected, and returns at 20 and 30 within 10 points of stake 10 **in both directions** |
| (f) Upgrade shop with a higher starting Pot | Allowed with a condition; park it | Each item shows its Pot cost, lasts one run, can't be bought with money, never expires, and doesn't cut `simple`'s return by more than 5 points unless labelled "harder" |
| (g) Extra stake with no benefit | **No** | Replace with the existing stake choice, labelled honestly |
| (h) Champion bracket at 10+ tokens | Allowed with a condition | Fixed multiplier and measured returns shown before entry; opt-in; never offered on a result screen or after a win |
| (i) Different rules or odds for beginners | **No** if automatic or hidden. Allowed as a labelled table anyone can choose at any time | Same seed and same choices give the same result whatever the wallet, run count or history |

The 5- and 10-point margins are working numbers. The 10 comes from the frame; the 5 is mine.

## Reasons

**(a) Share of the spread's value.** It is a fixed, visible rule, so it breaks nothing in the line. The danger is in the arithmetic:
- A kept card worth K adds K to Lot once. With a share *s* charged every spin, it adds *s*K to the Pot on **each** spin.
- After 1/*s* spins it has added more to the Pot than to Lot. At 25% that is 4 spins; at 10%, 10 spins. [I, arithmetic for a card of constant value]
- That contradicts what (d) teaches, and it hurts most in long runs. `builder` finishes in about 5 spins at stake 10 [M], so a slow casual player could pay more of it than a skilled one. [I]
- *Smallest fix:* charge the share once, on the pull. The card is then worth K(1 − *s*) for good and always helps.
- A bigger Pot is also a bigger prize, so the effect on return isn't obvious. That needs `tf-statistician`.
- Players may read it as a fine for playing well. In a small racing-game study (16 people, no significance tests), several called mechanics that hinder the leader unfair because they penalise good performance (CHI 2024) [E, low: different genre]. Competence predicts enjoyment (Ryan 2006, summary only) [E].

**(b) Diminishing cards.** Fair if visible. Two doubts:
- `simple` also pulls a card on every spin where one is worth 5 or more [M, code], so it fills its slots too. This may hit casual players about as hard as skilled ones. [I]
- A card that says 10 and counts 7 is harder to read. The game already struggles to explain Lot.

**(c) Caps.**
- The Pot is both the hurdle and the prize. A cap makes winning easier and the prize smaller, so it could raise win rates for everyone. [I]
- Death runs with prizes near 2,000 are real spectacle (`behavior.md`), and Aush wants rare smash wins and Devil + Emperor kept. Cap the upright Death loop only if the numbers show it drives the gap.
- UK rules require payouts to follow the game's stated rules and not change during play (RTS 7D) [E, rule; doesn't bind us]. So state the cap on the Death panel.

**(d) Teaching.**
- *Why it should matter:* keeping cards by a simple rule takes return from 18% to 132% at stake 10, and choosing cards that stay takes it to 263% [M]. The skill is real, so teaching it isn't an illusion of control.
- *Evidence that teaching works:* across about 45,000 players of three games, tutorials helped only in the most complex one. There, tips shown in context gave 75% more levels completed and 29% longer play. A help button was used by 31% of those who had it in one simpler game, where it went with less play (Andersen 2012) [E, medium: large samples, but engagement and progress, not a skill gap]. Tempting Fortune is complex, so put the tip on the board, not in the rules text. [I]
- *What the screen has now:* Pot, Lot, **Spin** and **Spread** are already shown (`index.html:727`). "Spread" is close to "stays" and "Spin" to "this spin only". What's missing is the meaning. The first version can be a relabel plus one line: **"Next spin you need about: Stays > Pot."** "Spread" leaves out the paired card and Lot losses, so "Stays" must be computed as Lot minus the draw's score, as `KEPT` does in `bots.mjs`.
- *Limits on the hint:* say "This card stays and adds 12", not "Keep this to win". Never use a face-down card. Never show it only after losses, because that is history-based treatment and reads as a nudge to continue.
- *Side effect:* taught casual players may go well above 100% at stake 10. Closing the gap and hitting 80–85% are two jobs. Teach, measure, then set the stake or trim.

**(e) Perk for a higher stake.**
- Higher stakes return less today [M], so a perk can repair a bad deal. It doesn't close the gap: `game-economy.md` expects perks to add most to players already above 100%.
- The upper limit matters as much as the lower one. If 30 is clearly the best deal, the game is paying people to raise stakes. Real players raised stakes more after wins than after losses (Chen 2022, one game) [E, medium].

**(f) Upgrade shop.** Reading which buff is worth a higher Pot is itself a skill, so it probably widens the gap [I]. An item that looks like help and lowers a casual player's chances is a trap. Revisit after (d).

**(g) Extra stake with no benefit.**
- If the extra goes into the Pot, it is just a higher stake, which is a worse deal for every bot [M]. If it doesn't, the choice changes nothing but the loss, which breaks "every choice the game offers changes the outcome".
- It also fails the pack's question: would a player who fully understood it still choose it?
- *Keeps the fun:* players who want more at risk pick 20 or 30, labelled "bigger prize, harder to win", with the measured win rate.

**(h) Champion bracket.** Aush has already allowed multipliers here. It separates players; it doesn't bring them closer. At stake 50, `simple` returns 18% and `builder` 80% [M], and stake 100 is unmeasured. A casual player who wanders in will probably lose 100 credits quickly, so the entry screen must say so.

**(i) Beginner rules.**
- Deciding who is a beginner from run count, wallet or results makes odds depend on history. That crosses the line. UK rules ban the same thing as "adaptive behaviour" (RTS 7A) [E, rule].
- A labelled easier table is player-chosen difficulty, which `behavior.md` allows. It must state its own return and not pose as a sample of the main game. UK free-play versions must represent the real odds accurately (RTS 6A) [E, rule].
- Skilled players will farm an easier table that pays full credits [I]. Smaller prizes or practice credits solve that.

## Is a skilled player at about 200% a harm problem?
**Neither harm in itself nor fine as it is: a design problem.**
- *Not harm:* nothing can be bought or cashed out, and the return is earned by real skill. No source I read shows harm from winning play credits alone. That is absence of evidence, not proof of safety.
- *Design:* the wallet only grows (`builder` at stake 10: median 2,812 after 30 modelled days [M]), so stakes stop meaning anything. Runs end in about 5 spins, so skilled players rarely see rounds 3–5.
- *When it would become harm:* if the game ever leads to real gambling. The evidence is mixed:
  - 128 mostly young adults: practice with inflated returns led to higher real-money bets afterwards than the other groups; session length didn't differ (Frahn 2015, abstract only).
  - 80 people, roulette: any free play raised later bets compared with none; persistence didn't differ (abstract only).
  - 318 social-casino players: slot returns of 115, 100 or 85% made no significant difference to later roulette betting. The authors say 115% may have been too small to matter (Kim 2019).
- *So:* keep it purchase-free with no gambling links, and never present the game as practice for real slots.
- *Watch:* the belief that "skill beats slots". 1,260 people given a skill-styled machine with the same chance payouts believed more in skill (3.84 against 2.29 on a 5-point scale), though they didn't bet significantly more (quasi-experiment, unequal groups). Our skill is real, but say it belongs to this game.

## Does 80–85% with 1 win in 3 raise concerns?
**No line is crossed. Four things to watch.**
1. **Rare wins make play persist.** The 30% win-rate group kept going longer after rewards stopped than the 70% group (122 students, small stakes; ηp² = .42) (James 2016) [E, medium]. Our target sits at the persistent end. The 20-spin limit, a visible net result and equal "again" and "stop" buttons are the counterweight, so they aren't optional.
2. **Losing streaks are normal.** At exactly 1 in 3 with independent runs, the median longest losing streak in 20 runs is 5, and about 19% of players meet one of 8 or more [arithmetic]. No refill offer, "due for a win" text or hint may be tied to a streak.
3. **It is an average nobody lives.** 80–85% for `simple` means a real beginner may get much less: `random` returns 66% at stake 10 and 29% at stake 20 [M]. If the rules quote a return, name the way of playing it assumes. UK guidance uses a standard or published strategy for games with skill (RTS 3C) [E, rule].
4. **With real money it would be poor value.** Australian clubs and pubs must return at least 85–87.5% (AIFS) [E]. It is fine here because credits are free and the rescue stops anyone going broke. That reasoning ends if credits are ever sold.

## Playtest G1: who are casual players, and does teaching help?
**Why decisions, not wins.** A 20-spin run at 15 s a spin takes 5 minutes, so 20 minutes holds about 3–5 runs a person [estimate; pilot one]. Eight people then give about 32 runs, and 1 win in 3 would have an interval of roughly 20–50%, wider in truth because runs by one person aren't independent. But every spin shows a decision that can be compared with a bot's.

**People:** 8 adults (5 at least) who haven't played, including 2 over 60. Volunteers, play credits only, free to stop at any time. Alternate them between two groups as they arrive.

**Build:** two copies in `lab-kit/reports/variants/`, never `index.html`. *Plain* is v0.6.0. *Taught* relabels to "Stays" and "This spin only", adds "Next spin you need about: Stays > Pot", and shows "stays, adds N" on a selected card. Same fixed seeds for everyone, stake 10. There is no logger yet: add one to both copies, or record the screen and tally by hand.

**Session, 19 minutes**
| Min | What |
| --- | --- |
| 0–2 | Consent. One line only: "Beat the Pot with your Lot, then cash out." |
| 2–9 | Everyone plays Plain |
| 9–10 | Four still boards, set 1: "Which card would you pull?" |
| 10–16 | Group A plays Taught; group B carries on with Plain |
| 16–17 | Four still boards, set 2 |
| 17–19 | Questions |

Pick still boards where `simple` and `builder` pull **different** cards; confirm with the bots beforehand. Swap sets 1 and 2 for half the people.

**Record**
- Each spin: seed, spin, Pot, Lot, legal pulls, the card pulled or none, and whether a cash-out was offered and taken.
- Later, the first pull `simple` and `builder` would make from the same board. Score only spins where they differ.
- After each run, before the wallet shows: "Did you gain or lose credits?"
- At the end: "What makes you win?" (no prompting), "Did you *want* to keep playing, or feel you *had* to?", and for group A, "What did the new line tell you?"

**Label each person from the first 7 minutes**
- *Below simple:* no pull on more than half the spins where an upright card worth 5+ could be pulled.
- *Simple-like:* pulls regularly and matches `simple` on at least 60% of the spins where the bots differ.
- *Builder-like:* the same, matching `builder`.
- *Mixed:* anything else, or fewer than 5 such spins.

**What would change the plan**
| Result | Then |
| --- | --- |
| 6+ of 8 simple-like | Keep the frame's pass mark |
| 6+ of 8 below simple | `simple` is too good a stand-in. Set the 75–95% target for a weaker bot, make teaching P1, and hold (a), (b) and (c) |
| 3+ of 8 builder-like | The gap is smaller in practice and stake 10 is too generous. Move the top trim up |
| No clear group | Tune for a range, not one bot; run T1 for longer |
| Teaching: 3+ of 4 taught players gain 2+ boards and at most 1 of 4 untaught does | Build it, then retest with more people |
| Taught players don't improve, or can't say what "Stays" means | Reword once and retest 4 new people before touching the rules |
| Anyone reads the hint as a promise of winning, or two people call a net loss a win | Stop that variant and fix the wording first |

With 5 people, use 4 of 5 for "6+ of 8" and 2 of 5 for "3+ of 8", and treat teaching as a wording check only.

**What it can't show.** All thresholds are my judgement. A 3-of-4 against 1-of-4 split would appear by chance about 1 time in 4 (one-sided Fisher p = .24), so a pass is a lead, not proof. It says nothing reliable about win rates, long-term learning or habit. It is a short form of T1 and T2; T1's 15 runs a person is still needed for learning over time.

## Recommendations
| P | Change | Expected effect | How to verify | Ethical line |
| --- | --- | --- | --- | --- |
| P1 | Run G1 | Tells us which player to tune for | Table above | Passes; adults, stop at any time |
| P2 | Relabel to "Stays" and "This spin only", with the one-line rule | Lifts the casual floor | G1, then T2 | Passes; true, same for all |
| P2 | If a trim is still needed: (a), charged once per pull | Narrows the gap from the top | `tf-statistician` on the frame's pass mark | Passes if shown before the pull |
| P3 | (e) for stake fairness, (h) as a separate bracket | Fairer or more varied stakes, not a smaller gap | Returns by stake, both bots | Passes with the conditions above |
| – | Drop (g); drop automatic (i) | | | Crosses the line |

## For others
- **`tf-statistician`:** compare (a) once per pull against (a) every spin, on both bots. Measure how often `simple` fills all four slots before relying on (b). Measure stake 100 before anyone designs (h). Check what share of `builder`'s return comes from the upright Death loop before (c).
- **`tf-theorist`:** with (a) once per pull, look for cards pulled cheap that grow later (Devil, Temperance), and for farming of any easier table.
- **`tf-designer`:** `design.md` says the winning idea is never shown. More exactly, the numbers are on screen as "Spin" and "Spread" without their meaning.
- **`tf-orchestrator`:** add the sources below to `sources.md`. PubMed 25023183, listed there as wanted and in `behavior.md` under youth exposure, is the Frahn study: its participants were mostly 18–24, not minors, so the youth row still has no evidence.

## New sources (opened 2026-12-23)
| Source | Tier | Setting | Supports |
| --- | --- | --- | --- |
| [Andersen et al. (2012), CHI](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf) | A | About 45,000 online players, three games; experimental | In-context tips help in complex games |
| [Exposure to free-play modes (Frahn et al. 2015)](https://researchnow.flinders.edu.au/en/publications/exposure-to-free-play-modes-in-simulated-online-gaming-increases-/) | A, **abstract only** | 128, mostly 18–24; simulated slot, then real money; experimental | Inflated practice returns, higher later bets |
| [Practice makes poorer](https://researchnow.flinders.edu.au/en/publications/practice-makes-poorer-practice-gambling-modes-and-their-effects-o/) | A, **abstract only** | 80 people; roulette; experimental | Free play raised later bets |
| [Kim, Rockloff, McGrath, Wohl & Hodgins (2019), *J Behav Addict* 8(3)](https://core.ac.uk/download/287738499.pdf) | A | 318 social-casino players, study pay; experimental | No effect of 85–115% slot returns on later betting |
| [Illusions of control, skill-based and traditional machines](https://real.mtak.hu/216615/1/2006-article-p962.pdf) | A | 1,260 online, bonus pay; quasi-experiment, 1,159 against 101 | Skill styling raises belief in skill |
| [Balancing mechanics in a racing game (CHI 2024)](https://techandpeople.github.io/downloads/2024_chi_balancing.pdf) | A | 16 people, 8 pairs; descriptive | Hindering the leader can feel unfair |
| UK Gambling Commission [RTS 3](https://www.gamblingcommission.gov.uk/standards/remote-gambling-and-software-technical-standards/rts-3-rules-game-descriptions-and-the-likelihood-of-winning), [RTS 6](https://www.gamblingcommission.gov.uk/standards/remote-gambling-and-software-technical-standards/rts-6-result-determination-for-play-for-free-games), [RTS 7](https://www.gamblingcommission.gov.uk/standards/remote-gambling-and-software-technical-standards/rts-7-generation-of-random-outcomes) | A | Rules for licensed real-money games; don't bind us | Stated returns, honest free play, no adaptive odds |

Already in `sources.md` and reopened: James 2016, AIFS. Papers were read through a page-reading tool, so check the original before quoting a number outside this project.

## Risks and open questions
- Teaching may lift skilled play as well as casual play. If so the gap stays and both returns rise.
- `builder` looks one move ahead, so true experts are above it and the real gap is wider than 263 against 133.
- Nobody has watched a person play. If G1 contradicts the bots, believe G1 on behaviour and rerun the economy numbers.
