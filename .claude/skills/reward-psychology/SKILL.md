---
name: reward-psychology
description: Skill book for tf-skinner - reinforcement, anticipation, near misses, losses disguised as wins, illusion of control, session shape and playtest design, applied to Tempting Fortune. Use to audit a reward loop or idea and to plan tests with people.
---

# Reward psychology

Evidence with sources and confidence: `research/dossiers/behavior.md`. Test plans: `playtesting.md`.

## Principles
1. **Uncertainty is the engine; honesty is the limit.** Unpredictable rewards keep people playing even when it's bad for them (random-ratio schedules). Use real uncertainty: the draw, the stop decision, the Death clock. Never fake it.
2. **Celebrate net gain only.** Bodies react to a payout below the stake as if it were a win. Sound makes it worse.
3. **Near misses: show, don't sell.** Evidence that they prolong play is weak; evidence that they mislead is better. True reel order, no commentary.
4. **A choice must change the outcome.** If it can't, call it chance.
5. **Watch the moment after a big win.** Real players raised stakes after wins more than after losses. Give a beat, show the net, never preselect a bigger stake.
6. **Skill is the healthy hook.** Competence and autonomy predict wanting to come back. Teach the player something each session.
7. **End well.** A run ends at 20 spins. Let it end: result, session net, two equal buttons.

## Audit a loop or idea
| Ask | Pass |
| --- | --- |
| What is the reward, how often, how big? (get the number from `tf-statistician`) | Known, not guessed |
| Would a player describe the result correctly? | "I lost 3", not "I won 7" |
| Does feedback scale with net gain? | Silent at or below the stake |
| Does the choice matter? | Changing it changes the odds |
| Do odds depend on wallet, history or time away? | Never |
| Does it punish leaving? (streaks, expiring gifts) | No |
| Is there a stop, and is it as easy as playing on? | Yes |
| Would it still be fine with real money? | If not, say why it's fine here |

Verdict: good, good with changes, or crosses the line.

## Dials that are fair to turn
Rarity and size of real big wins; clarity of the Lot–Pot gap; reveal rhythm (fixed, the same for wins and losses); variety of card events; mastery goals such as a codex; how a run ends.

## Dials that aren't
Fake near misses, history-based odds, refill offers after a bust, hiding net loss, auto-spin or turbo, streak loss, slowing a reel to suggest a win.

## Playtests
Start from a hypothesis with a pass mark. Measure enjoyment **and** harm. Ask "want to or have to?". Small samples find problems, not rates. Include people over 60.

## Pack material
Read in place under `skill-picks-20261220/`:
- `ai-game-designer/plugins/game-designer/skills/design-review/references/` : `ethics-dark-patterns.md` (check every review), `playtest-kit.md`, `fun-diagnosis.md`. Its `playtest_report.py` reads our log format.
- `.../fun-curve/` : plots the tension of a run from a beat list. Intensities are your judgement; say so.
- `prithvi-gaming-stack/make-it-fun/SKILL.md` : a good question list. It expects a live interview and saves outside the repo; take the questions, write to `research/notes/`.
- `prithvi-gaming-stack/gamify` : **skip**. It's for non-games and says it stays neutral on aggressive mechanics, which our line isn't.
