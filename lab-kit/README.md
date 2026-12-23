# Tempting Fortune · test and R&D lab

The lab for the Tempting Fortune virtual cabinet. This `lab-kit` folder sits inside the published game folder and tests the `index.html` next to it (two folders up from `lab/`).

No installs. Needs only Node 20 or newer.

## Folders

| Folder | What's in it |
| --- | --- |
| `../index.html` | The game it tests. |
| `lab/` | The tools below. |
| `reports/` | What each run writes: Markdown tables, JSON and per-run CSV. |

## How it works

`lab/engine.mjs` loads the game's own `<script>` unchanged into Node, with a seeded random number generator and a fake page. The lab plays by running the same `onclick` code the page's buttons run. Rule changes in `game/index.html` therefore reach every tool automatically, with no second copy of the rules to keep in sync. The same seed always plays the same run.

## Tools

### Rule checks (all roles)

```powershell
node lab/checks.mjs
```

Sets up one situation per rule in the real game code and confirms it holds: cash-out wording above and below the stake, the jackpot paying 343, the daily credit against clock changes, two tabs sharing one save, the 20-spin limit and the Moon token caps. Exit code 1 if any fail. Add `--game path` to run them against another build (v0.5.4 fails 7 of 8, as expected).

### Economy simulator (game economist, game theorist)

```powershell
node lab/sim.mjs --runs 300 --players passive,random,greedy --stakes 10,20,30
```

It plays many runs with bot players and reports, per player and stake:
- **Return**: credits paid out ÷ credits staked. Above 100% means players make money.
- **+ Moon**: return with Moon tokens counted at 10 credits each.
- Win, bust, fold and Ragnarok rates, plus jackpot rate.
- Average spins and card moves per run.
- Prize median, 90th percentile and maximum.
- A payout-shape table: net win rate, share of runs at a loss or break-even, wins of 5× stake or more, the 99th percentile prize, how much of all prize money the luckiest 1% of runs paid, tokens per run, and how often the Devil and Emperor were in play together, with those runs' return.

The bot players:

| Bot | Plays like |
| --- | --- |
| `passive` | Someone who only spins. Never touches a card. |
| `random` | A first-timer pressing any legal button. |
| `greedy` | A skilled player: tries every move one step ahead and keeps the best for Lot − Pot. |

How far greedy's return sits above passive's measures how much skill matters.

Options:

| Option | What it does |
| --- | --- |
| `--target 1,2,4` | Cash out only once the Pot reaches that multiple of the stake. Shows the risk/reward curve. |
| `--giveUpAt 40` | Spins without a win before a bot folds. |
| `--seed N` | Seed to start from. |
| `--game path` | Test a different HTML build. |
| `--tune '{"moonRunCap":6}'` | Override the game's `TUNE` settings for this run, to try payout changes without editing the game. |

### Stake idea study (game economist)

```powershell
node lab/stakes.mjs --runs 300 --players random,greedy
```

Tries proposed stake perks without changing the game: a starting minor or major card, a 5th spread slot, a shop combo, and a champion stake of 100 with the Lot multiplied (a lab-only patch). Each perk is game code run right after the stake is placed. Reports return, win rate, average win size, smash wins and the top prizes per bot and stake.

### Bug hunter (playtester, QA)

```powershell
node lab/fuzz.mjs --runs 400
```

It plays random games and checks the rules after every move. It also starts half its runs from the game's own practice setups, so Death, the Moon, the World and the jackpot get exercised.

It flags:
- crashes
- NaN or broken numbers
- a Pot below zero
- a card in two places, or lost from the game
- a drawn card that isn't on its own reel
- a save-and-reload that changes Pot, Lot or win state
- runs that never end

Each kind of problem is saved with the shortest seed and move list that reproduces it. To replay one move by move:

```powershell
node lab/fuzz.mjs --replay reports/fuzz-XXXX.json --case 1
```

### Shortcuts

`npm run sim`, `npm run sim:quick`, `npm run sim:targets`, `npm run fuzz`, `npm run check`, `npm test` (rule checks, a short bug hunt and a small simulation).

## Ideas for next tools

- Browser tests with Playwright: click through the real page in Chrome, Firefox and WebKit at phone and desktop sizes, and run an axe accessibility scan.
- Playtest logging: a small add-on that records each human session's spins, moves, wins and quits. A report page would turn those logs into the playtester's numbers.
- A tuning switch: read payout numbers such as Moon payouts and Death timers from a settings object, so the simulator can sweep them.
