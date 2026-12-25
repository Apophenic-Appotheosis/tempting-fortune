# Handoff: game rules and balance

Status: waiting on Aush
Updated: 2026-12-24, 9:20 PM Chicago
Spec: `SPEC.md` beside this file. Read that and this, nothing older.

## Next step

Aush plays v0.7.3 and says whether 1 and 2 coins feel right. No balance work is owed until then: no skilled bot is measurably above 100% at any number of coins.

## Done

- **v0.7.3: the two-coin edge was real and is trimmed.** At 2 coins the Pot grows by at most 3 a spin while you lead, 4 while behind, and you start 22 behind. Aush hasn't seen it yet. Report: `research/reports/2026-12-25-two-coin-edge.md`.
- 3 and 4 coins have no edge (strongest bot 101 ±4 and 98 ±3), so they are unchanged.
- v0.7.2: the same fix at 1 coin. Report: `research/reports/2026-12-25-one-coin-edge.md`.
- v0.7.1: coins, exchange, Fortune draw, practice run, stepping reels, runaway Pots, and the face-down Major fix.

## Where things are

- Repo: `apophenic-appotheosis/tempting-fortune`. Shared branch `rodeo`; Aush merges it into `main`.
- **Branch:** `claude/project-thread-ia9n5s` holds v0.7.3, in a pull request into `rodeo`. It is built on PR 5 (v0.7.2). Once merged, start from `rodeo`.
- Rules and tunable numbers: `index.html`, the `TUNE` block at the top.
- Bots: `research/sims/bots-adapted.mjs`. Casual is `coinsimple`, skilled is `coin0-m15-m5-x`, the strongest is `coin0-m99-m15-x`, the trick is any of them with `:dodge`.
- Playable copy: `/mnt/project-files/tf-orchestra/game/tempting-fortune-v0.7.3.html`
- **For the prototype:** replace `handoff/prototype/src/game.html` (v0.7.2 when last checked) with the v0.7.3 playable copy, then build and test. Only three `TUNE` values and the version label differ: `behinds:[22,22,22,18]`, `potCaps:[2,3,4,4]`, `potBehind:[1,1,0,0]`.
- `SPEC.md` still lists the v0.7.1 numbers, because only Aush's decisions change it. `index.html` wins.

## Test results (v0.7.3)

- `checks.mjs`: 15 of 15 pass. `fuzz.mjs --runs 150`: no problems. Phone-size browser: opens and plays a 2-coin practice run with no errors. 1, 3 and 4 coins play exactly as in v0.7.2 (600 of 600 runs).
- Return in %, 2,500 deals a cell, 95% intervals. 1 coin is from v0.7.2, whose 1-coin rules are the same.

| Bot | 1 coin | 2 coins, before | 2 coins, now | 3 coins | 4 coins |
| --- | --- | --- | --- | --- | --- |
| Casual | 80 ±5 | 77 ±3 | 78 ±3 | 80 ±3 | 84 ±3 |
| Skilled | 94 ±5 | 100 ±4 | 94 ±3 | 98 ±4 | 97 ±3 |
| Strongest | 104 ±7 | 106 ±4 | 100 ±4 | 101 ±4 | 98 ±3 |

- Seeds used so far: 210001 to 311500. Start at 320001.

## Already tried

- 2 coins: see the settings table in the two-coin report. Allowing 5 a spin while behind brings the edge back.
- 1 coin: see the one-coin report. Starting further back mostly hurts casual players.

## Waiting on Aush, not blocking

- The reel step ranges are provisional.
- Trinkets, reel breaks and roll over come after the standard is settled.
