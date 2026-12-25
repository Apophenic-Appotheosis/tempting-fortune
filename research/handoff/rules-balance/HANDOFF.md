# Handoff: game rules and balance

Status: stopped for the relaunch, waiting on Aush's pick of the inverted share
Updated: 2026-12-24, 11:23 PM Chicago
Spec: `SPEC.md` beside this file. Read that and this, nothing older.

## Next step

Put in the share of inverted cards Aush picks: a third (now), 45% (our pick) or 50%. It is one number, `inverted` in the `TUNE` block of `index.html`. Then raise the version, run the checks, save the playable copy and send it to the prototype thread. **Leave it at a third until Aush picks.**

## Done

- **v0.7.4 is built and playable.** No Pot limit in any round, exactly a third of each group inverted, hidden cards doubled to 1 in 5. The rulings are in `SPEC.md`, in Aush's words.
- The prototype already has v0.7.4: `/mnt/project-files/prototype/tempting-fortune-prototype.html`. Aush hasn't said how it plays.
- The statistician's projection for the 1 to 10s and all the minor arcana: `research/notes/2026-12-25-no-limit-even-deal-statistician.md`.
- 40, 45 and 50% inverted are tested. Report: `research/reports/2026-12-25-no-pot-limit.md`.

## Numbers so far

Averages over 1 to 4 coins. Skilled is `coin0-m15-m5-x:reveal`.

| Inverted | Casual gets back | Casual runs that go bust | Casual runs lost to a Pot of 100+ | Skilled gets back | Skilled, wins counted up to 5x | Skilled runs with a 200+ win |
| --- | --- | --- | --- | --- | --- | --- |
| A third (now) | 88 ±4% | 17% | 32% | 275 ±43% | 194 ±10% | 2.74% |
| 40% | 84 ±5% | 28% | 17% | 212 ±42% | 152 ±9% | 1.65% |
| 45% | 76 ±5% | 38% | 10% | 154 ±19% | 125 ±9% | 0.96% |
| 50% | 66 ±4% | 47% | 6% | 119 ±14% | 102 ±8% | 0.59% |

- With the limit (v0.7.3) casual got back about 80% and skilled about 100%.
- Targets: casual 70 to 90%, skilled 90 to 110%, wins of 200+ stay. No share meets all three.
- The 25-coin Fortune draw is the same whatever the share.

## Not done

1. **The head start hasn't been measured without a limit.** Play `behinds` at 0, 40 and 60 against today's 22/22/22/18, on S3's deals:
   `node research/sims/bots-adapted.mjs --game index.html --tune '{"behinds":[0,0,0,0]}' --players coin0-m15-m5-x:reveal --stakes 10,20,30,40 --runs 240 --seed 350001 --jobs 4 --name S4skilled0`, then the same with `coinsimple` and 500 runs.
2. **The planning bot (`blind`) hasn't had a full run on v0.7.4**, so real skilled returns may be higher. `/mnt/project-files/handoff/reel-memory/HOW-TO-RUN.md` has the steps. Its v0.7.4 table is only right for a third inverted; retrain it for any other share.

## Where things are

- Repo: `apophenic-appotheosis/tempting-fortune`. Shared branch `rodeo`; Aush merges it into `main`.
- **Branch:** `claude/project-thread-4568rj` holds v0.7.4, in [PR 11](https://github.com/Apophenic-Appotheosis/tempting-fortune/pull/11) into `rodeo`. Once it is merged, start from `rodeo`.
- Rules and tunable numbers: `index.html`, the `TUNE` block at the top.
- Bots: `research/sims/bots-adapted.mjs`. Casual is `coinsimple`. The strongest with no limit are `coin0-m15-m5-x:reveal` and `coin0-m99-m15-x:reveal`, which turn hidden cards over first.
- Playable copy: `/mnt/project-files/tf-orchestra/game/tempting-fortune-v0.7.4.html`
- Raw results: `/mnt/project-files/handoff/rules-balance/inversion-tests/`. `shares.py` makes the table above, `table.py` lists any results file by coins staked, `pair.py` compares two files deal by deal.
- The prototype replaces the game's `sample`, `forceDraw`, `wheelRoll` and `perform` functions by name, so keep those names.

## Test results (v0.7.4)

- `checks.mjs`: 17 of 17 pass. Random play: 300 runs, no broken rules. Phone-size browser: a 2-coin practice run, 20 spins, no errors. GitHub's "Game tests" pass on PR 11.
- The new no-limit check fails on v0.7.3, as it should.
- Seeds used so far: 210001 to 361500. Start at 370001 (the planning bot's runs use 500001 on).

## Already tried

- Dealing the inverted cards evenly doesn't slow the Pot. It only makes runs more alike.
- Doubling hidden cards slows the Pot by about a tenth, and only while they stay face down.
- A growth limit is ruled out for good. Explain any other idea to Aush in plain words before building it.

## Waiting on Aush, not blocking

- How the Majors feel. The bots can't judge that.
- Whether a face-down card may end a run on the first spin, before the player can turn it over. On the minor arcana alone it is about 1 in 100 one-coin runs.
- The reel step ranges are provisional.
- The tested luck trinket kept the shuffle with the most upright cards. Every deal now has the same number, so it needs a new idea.
