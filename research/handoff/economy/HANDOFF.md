# Handoff: coin economy

Status: waiting on Aush: playtest the standard rules, or say how harsh the first weeks should feel
Updated: 2026-12-24, late evening Chicago
Spec: `../rules-balance/SPEC.md`. Rules in `index.html` win.

## Next step

After Aush has played v0.7.3, ask whether light play (1 or 2 runs a day) felt too safe. If it did, model ways to make a bigger stake tempting, without touching the daily coin.

## Done

- `tf-economist` exists: `.claude/agents/tf-economist.md`, skill book `.claude/skills/coin-economy/SKILL.md`. `tf-orchestrator` sends it coin questions.
- Wallet simulator: `research/sims/wallets.py`.
- First study, two weeks of wallets on v0.7.2: `research/notes/2026-12-25-two-week-wallets-economist.md`.
- Rerun on v0.7.3 at the paces Aush expects (1 to 2 runs a day, 5 if they like it, 10 to 20 if they love it): last section of the same note.
- Branch `claude/project-thread-ctbmr2`, pull request into `rodeo`.

## Test results

- 21,000 bot runs, seeds 300001 to 302500, plus 7,500 on v0.7.3, seeds 310001 to 312500, no run errors. A separate plain simulation gave the same main result: casual dry on 48% of days, skilled 27%.
- Trading, Moon tokens, cash-outs, the daily coin and practice runs were checked against the v0.7.2 code.

## Known limits

- Runs a day is Aush's estimate, not measured, and it decides the answer.
- A session that was already open can't start `tf-economist` by name. Start a new one in the repo after merging.
- No trinkets or luck until the standard rules are settled.
