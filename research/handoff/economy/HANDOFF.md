# Handoff: coin economy

Status: waiting on Aush: playtest the standard rules, or say how harsh the first weeks should feel
Updated: 2026-12-24, late evening Chicago
Spec: `../rules-balance/SPEC.md`. Rules in `index.html` win.

## Next step

When the 2-coin result in `../rules-balance/HANDOFF.md` is settled, rerun the wallets on that build with the recipe in `.claude/skills/coin-economy/SKILL.md` and update the table in the note.

## Done

- `tf-economist` exists: `.claude/agents/tf-economist.md`, skill book `.claude/skills/coin-economy/SKILL.md`. `tf-orchestrator` sends it coin questions.
- Wallet simulator: `research/sims/wallets.py`.
- First study, two weeks of wallets on v0.7.2: `research/notes/2026-12-25-two-week-wallets-economist.md`.
- Branch `claude/project-thread-ctbmr2`, pull request into `rodeo`.

## Test results

- 21,000 bot runs, seeds 300001 to 302500, no run errors. A separate plain simulation gave the same main result: casual dry on 48% of days, skilled 27%.
- Trading, Moon tokens, cash-outs, the daily coin and practice runs were checked against the v0.7.2 code.

## Known limits

- How many runs people want a day is a guess, and it decides the answer.
- A session that was already open can't start `tf-economist` by name. Start a new one in the repo after merging.
- No trinkets or luck until the standard rules are settled.
