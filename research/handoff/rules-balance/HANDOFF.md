# Handoff: game rules and balance

Status: waiting on Aush: playtest v0.7.1, or say go on the one-coin fix
Updated: 2026-12-24, 8:35 PM Chicago
Spec: `SPEC.md` beside this file. Read that and this, nothing older.

## Next step

Bring the best skilled bot's return at a 1-coin stake down from about 112% to 100% or a little under, with casual staying at 70 to 90%. Use `--tune` only, on fresh seeds, and show Aush the numbers before `index.html` changes.

## Done

- v0.7.1 is built: coins, exchange, Fortune draw, practice run, stepping reels, runaway Pots, and the face-down Major fix.
- The trick of hiding a cash-out offer so the Pot keeps growing is closed.
- The work loop is in the team's kit: `.claude/loop/README.md`. It pulls the latest `Rodeo` before each block and pushes the work branch after it.

## Where things are

- Repo: `apophenic-appotheosis/tempting-fortune`. PR 2 (casino-7) was merged into `main` on 2026-12-24, 8:28 PM Chicago, by Aush's account. `main` and `casino-7` then had identical files, v0.7.1 included (`8cf6e40`).
- **Branch for the next block:** `claude/project-thread-9dx0am`, with PR 3 into `Rodeo`, the shared branch for now. Aush merges `Rodeo` into `main` once it's stable. When PR 3 is merged, start again from `Rodeo`. Don't use `casino-7`: pushes there no longer reach `main` or `Rodeo`.
- Rules and tunable numbers: `index.html`, the `TUNE` block at the top.
- Full results: `research/reports/2026-12-25-v0.7-standard.md`
- Bots: `research/sims/bots-adapted.mjs`. Casual is `coinsimple`, skilled is `coin0-m15-m5-x`, the trick is `coin0-m15-m5-x:dodge`.
- Playable copy: `/mnt/project-files/tf-orchestra/game/tempting-fortune-v0.7.1.html`
- The thread "Assemble the playable prototype" puts these rules in the cabinet. Send it tuning changes as `TUNE` lines.

## Test results (v0.7.1)

- `node lab-kit/lab/checks.mjs`: 14 of 14 pass. `node lab-kit/lab/fuzz.mjs --runs 150`: no problems. 16 part or whole runs in a phone-size browser: no errors.
- Bots, seeds 240001 on, 95% intervals:

| Coins | Casual | Skilled | Trick |
| --- | --- | --- | --- |
| 1 | 86 ±7 | 112 ±9 | 105 ±9 |
| 2 | 78 ±6 | 101 ±6 | 101 ±6 |
| 3 | 79 ±6 | 99 ±6 | 96 ±5 |
| 4 | 81 ±5 | 100 ±6 | 98 ±6 |

## Already tried at 1 coin

- Loosening the Pot limit from round 3, not round 2: skilled 108 ±9 and 101 ±9 on two seed sets. No clear gain, and most runaways went.
- Starting 22 behind, not 25: skilled 101 ±8 but casual 101 ±9, so no drain. Those seeds ran lucky.
- Seeds used so far: 210001 to 241500. Start at 250001.

## Waiting on Aush, not blocking

- The reel step ranges are provisional.
- Trinkets, reel breaks and roll over come after the standard is settled.
