# Playtesting and experiments · Tempting Fortune

Dossier 6 of 6. Owner: `tf-skinner`. No human tests have been run or logged yet. That is the biggest gap in the project: every "typical player" claim rests on it.

## Rules
- Adults, volunteers, play credit only. Say it's a test and that they can stop at any time.
- Don't infer wellbeing from time played. Ask "Did you *want* to keep playing, or feel you *had* to?"
- Small tests find problems, not rates. With 8 people, a 1-in-3 rate has an interval of roughly 10–65%.
- Stop a session if someone is distressed or asks to. Stop a variant if anyone reads a loss as a win twice.

## Log format
CSV that the `design-review` script reads: `player,t,event,level,value`, with `level` = round 1–5 and events `session_start, level_start, level_complete, death, hint, quit, outcome, explore`. `outcome` value = clamp((prize − stake) ÷ stake, −1, 1). Add our own columns after these: `seed, stake, pot, lot, spin, prize`.
Run: `python3 skill-picks-20261220/ai-game-designer/plugins/game-designer/skills/design-review/scripts/playtest_report.py log.csv --out out/`

## Tests to run, in order
**T1. Who is the typical player?** (do this first)
- *Hypothesis:* a new adult player performs between `random` and `simple` in their first 5 runs, and at `simple` or better by run 15.
- *Variant:* the current build plus logging. *Sample:* 6–8 people, 15 runs each at stake 10.
- *Success:* net win rate by run block, placed against the bots. *Harm:* the want/have-to question; any "I won" said after a net loss.
- *Decides:* which bot the economy is tuned for.

**T2. Does teaching the kept-cards rule help?**
- *Hypothesis:* one line ("Cards in your spread stay. The draw doesn't.") raises pulls per run and enjoyment.
- *Variants:* with and without. *Sample:* 10 each. *Stop:* no difference in pulls after 6 each.

**T3. Are losses read as losses?**
- *Method:* after each run ask "Did you gain or lose credits?" before showing the wallet.
- *Pass:* at least 95% correct for cash-outs below the stake, with sound on.

**T4. Sound tiers.** Silent, flat, and net-scaled. *Harm metric:* estimated wins minus real wins (sound inflated this in Dixon 2013).

**T5. Stake choice.** Offer 10 / 15 / 20 / 30 and watch what people pick and why. Pair it with the return each stake gives them.

## Lab evidence on feel (bots, 1,000 runs, seeds 1–1000)
| Player, stake 10 | Offered a cash-out | Longest losing streak in 20 runs (median) |
| --- | --- | --- |
| random | 18% of runs | 9 |
| simple | 43% | 5 |
| greedy | 37% | 6 |

At stake 30, `simple` meets a median streak of 8. If new players start at 30, expect frustration.

## Planned and run tests
| Date | Test | Result | Dossier updated |
| --- | --- | --- | --- |

## Log
- 2026-12-23: test plan written.
