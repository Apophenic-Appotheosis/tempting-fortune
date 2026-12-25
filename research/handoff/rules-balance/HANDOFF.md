# Handoff: game rules and balance

Status: ready
Updated: 2026-12-24, 9:05 PM Chicago
Spec: `SPEC.md` beside this file. Read that and this, nothing older.

## Next step

Check whether 2 coins has the edge too: the strongest bot, `coin0-m99-m15-x`, returned 112 ±9 at 2 coins on only 500 deals. Run 2,500 fresh deals of `coinsimple`, `coin0-m15-m5-x` and `coin0-m99-m15-x` at 2, 3 and 4 coins. If 2 coins is really above about 105%, try `potCaps` and `potBehind` for 2 coins with `--tune`, the way 1 coin was fixed.

## Done

- **v0.7.2: the one-coin edge is trimmed.** At 1 coin the Pot grows by at most 2 a spin while you lead, 3 while behind, and you start 22 behind. Aush hasn't seen it yet. Report: `research/reports/2026-12-25-one-coin-edge.md`.
- v0.7.1 is built: coins, exchange, Fortune draw, practice run, stepping reels, runaway Pots, and the face-down Major fix.
- The trick of hiding a cash-out offer so the Pot keeps growing is closed.
- The work loop is in the team's kit: `.claude/loop/README.md`. It pulls the latest `rodeo` before each block and pushes the work branch after it.

## Where things are

- Repo: `apophenic-appotheosis/tempting-fortune`. PR 2 (casino-7) was merged into `main` on 2026-12-24, 8:28 PM Chicago, by Aush's account. `main` and `casino-7` then had identical files, v0.7.1 included (`8cf6e40`).
- **Branch:** `claude/project-thread-gtd3ly` holds v0.7.2, in a pull request into `rodeo`, the shared branch for now. Once merged, start from `rodeo`; until then, start from this branch. Aush merges `rodeo` into `main` when it is stable. Don't use `casino-7`.
- Rules and tunable numbers: `index.html`, the `TUNE` block at the top.
- Full results: `research/reports/2026-12-25-v0.7-standard.md`
- Bots: `research/sims/bots-adapted.mjs`. Casual is `coinsimple`, skilled is `coin0-m15-m5-x`, the strongest is `coin0-m99-m15-x`, the trick is `coin0-m15-m5-x:dodge`.
- Playable copy: `/mnt/project-files/tf-orchestra/game/tempting-fortune-v0.7.2.html`
- **For the prototype:** replace `handoff/prototype/src/game.html` with the v0.7.2 playable copy above, then build and test. Its current `game.html` plus `one-coin-v0.7.2.patch` (beside this file) gives exactly that file. In `TUNE`: `behinds:[22,26,22,18]`, `potCaps:[2,4,4,4]`, new line `potBehind:[1,0,0,0]`; `capAt()` and the rules text also changed, so `TUNE` lines alone are not enough.
- `SPEC.md` still lists the v0.7.1 numbers, because only Aush's decisions change it. `index.html` wins.

## Test results (v0.7.2)

- `checks.mjs`: 15 of 15 pass. `fuzz.mjs --runs 150`: no problems. Phone-size browser: opens and spins with no errors. 2 to 4 coins play exactly as before (600 of 600 runs).
- 1 coin, 2,500 deals, seeds 270001 on, 95% intervals:

| Bot | v0.7.1 | v0.7.2 |
| --- | --- | --- |
| Casual | 83 ±5 | 80 ±5 |
| Skilled | 103 ±5 | 94 ±5 |
| Strongest | 114 ±6 | 104 ±7 |

- 2, 3, 4 coins, strongest bot, 500 deals: 112 ±9, 102 ±7, 99 ±6. Casual there was 78, 79, 81 in v0.7.1.

## Already tried at 1 coin

- Loosening the Pot limit from round 3, not round 2: skilled 108 ±9 and 101 ±9 on two seed sets. No clear gain, and most runaways went.
- Starting 22 behind, not 25: skilled 101 ±8 but casual 101 ±9, so no drain. Those seeds ran lucky.
- More settings are in the report. Starting further back mostly hurts casual players.
- Seeds used so far: 210001 to 280100. Start at 290001.

## Waiting on Aush, not blocking

- The reel step ranges are provisional.
- Trinkets, reel breaks and roll over come after the standard is settled.
