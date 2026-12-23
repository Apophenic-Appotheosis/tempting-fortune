# Math · Tempting Fortune

Dossier 2 of 6. Owner: `tf-statistician`. Build for every number below unless a row says otherwise: v0.6.0, default `TUNE`.

## The short version
1. **The lab's "skilled" bot was too weak.** `greedy` only improves this spin. `builder`, which fills the spread with cards that stay, wins 60–67% of runs and returns 263 / 176 / 133% at stakes 10 / 20 / 30.
2. **A plain rule beats greedy too.** `simple` (each spin pull the highest upright card worth 5+, cash out when offered) returns 133 / 70 / 44%.
3. **Stake 15 fits Aush's targets for that rule-of-thumb player**: 81% return, 30% net wins, 2.6× average win. The same stake gives a builder about 200%.
4. So one stake can't suit both players. The skill gap is the main tuning problem, ahead of any stake perk.

## Definitions
- **Prize** is the gross payout. It **includes the stake**, because the stake opens the Pot (`start(n)` sets `pot: n`). *Known, from code.*
- **Net win**: prize > stake. **Break-even**: equal. **Loss**: below, or nothing. **Smash**: prize ≥ 20× stake.
- **Return** = mean(prize ÷ stake). **Net result per run** = mean(prize) − stake.
- Casino terms, so our numbers line up: *payback %* = return; *hit frequency* = share of plays with **any** payout, including ones below the stake ([Harrigan & Dixon 2009](https://epe.bac-lac.gc.ca/100/201/300/jrn_gambling_issues/html/2009/no23/issue23/06harrigan.html)). On the machine they studied, 60.73% of max-bet wins paid less than the wager. Always quote net win rate beside hit frequency.

## Payouts in this game (known, from `index.html`)
| Ending | Pays | Code |
| --- | --- | --- |
| Cash out (Lot > Pot) | the Pot | `finish('Cash out')` |
| Jackpot on the Gallows | 343 | `jackpotScore()` |
| Last call (spin 20) or Ragnarok | the Pot if Lot > Pot, else 0 | `verdict()` |
| Bust (Pot ≤ 0) or Fold | 0 | `finish()` |
| Moon tokens | 10 credits each, kept however the run ends | `coins()` |
| Rescue | +10 when the wallet is below 10 after a run | end of `finish()` |

## How a spin moves the numbers
Pot(n+1) = Pot(n) + score of the new draw. Lot = score of the draw + the spread + hanging Pentacles − losses. Both contain the draw, so it cancels:

> **Lot − Pot after the next spin ≈ (spread and other kept cards) − (Pot now)**

Only cards that *stay* close the gap. Example: Pot 31, spread worth 34, next draw scores 12 → Pot 43, Lot 46, cash-out pays 43. This is why `builder` beats `greedy`, and why a bigger stake is harder: it raises the Pot and leaves card values alone.

Cards that scale break this: see the Devil and Death in `exploit-hunting`.

## Formulas
- Target check: 1/3 × 2.5 = 0.83, so return ≈ 83% when losing runs pay nothing.
- Net win rate interval: Wilson. Return and paired differences: bootstrap (`stats.py` does both).
- Waiting time for an event with chance p per run: mean 1/p runs; half of players see it within ln(0.5)/ln(1−p). A 0.3% smash: mean 333 runs, median 231.

## Results
Seeds 10001–10600, 600 runs a row, fair bots (no peeking), 95% intervals. `node research/sims/batch.mjs --name confirm --seed 10001 --runs 600 --stakes 10,20,30 --players greedyfair,simple,builder`

| Player | Stake | Return | Net win | Avg win | ≥20× |
| --- | --- | --- | --- | --- | --- |
| greedyfair | 10 | 113% (93–133) | 31% (27–34) | 3.6× | 0.3% |
| greedyfair | 20 | 62% (50–73) | 24% (21–27) | 2.5× | 0 |
| greedyfair | 30 | 48% (38–59) | 20% (17–23) | 2.3× | 0 |
| simple | 10 | 133% (117–152) | 36% (32–40) | 3.5× | 0 |
| simple | 20 | 70% (61–79) | 27% (24–31) | 2.2× | 0 |
| simple | 30 | 44% (38–50) | 19% (16–22) | 1.8× | 0 |
| builder | 10 | 263% (235–290) | 67% (63–70) | 3.9× | 0.7% |
| builder | 20 | 176% (161–193) | 63% (59–67) | 2.7× | 0 |
| builder | 30 | 133% (122–146) | 60% (56–64) | 2.2× | 0 |

Seeds 1–1000, 1000 runs a row (`--name baseline-1000`):

| Player | Return at 10 / 20 / 30 | Net win at 10 / 20 / 30 |
| --- | --- | --- |
| passive | 18 / 7 / 4% | 6 / 3 / 2% |
| random | 66 (47–90) / 29 / 21% | 15 / 9 / 7% |
| simple | 132 / 69 / 44% | 36 / 27 / 19% |
| greedy (lab version, peeks) | 117 / 78 / 55% | 30 / 28 / 24% |

Seeds 1–400, stakes 15 and 50 (`--name stakes-mid`):

| Player | Stake | Return | Net win | Avg win |
| --- | --- | --- | --- | --- |
| simple | 15 | 81% (68–96) | 30% (25–34) | 2.6× |
| simple | 50 | 18% (14–22) | 8% (6–11) | 1.4× |
| builder | 15 | 202% (178–229) | 62% (57–66) | 3.2× |
| builder | 50 | 80% (69–91) | 43% (38–47) | 1.8× |

**Peeking.** The lab's `greedy` tries a move, sees the real result (a face-down card, the next random number) and undoes it. A person can't. Fair play costs it about 15 points at stake 30 (55 → 40–48%); `builder` barely changes (261% fair, 256% peeking, stake 10). Use fair bots for skill claims.

**What this does to the stake-idea study** (2026-12-21): its "skilled" rows used `greedy`. Rerun S1, S2 and S6 with `simple` and `builder` before deciding anything.

## Limits
- Bots are not people. No human runs are logged, so nobody knows which bot is the typical player.
- `builder` looks one move ahead, so true expert play is higher still.
- Returns at stake 10 swing with rare big wins; quote intervals.

## Toolkit
Node 20+ and Python 3. **Nothing to install**: `stats.py` uses only the standard library.

| Script | Does | Run from the repo root |
| --- | --- | --- |
| `research/sims/batch.mjs` | Runs any bot, stake, target, `TUNE` change or perk in parallel; one CSV | `node research/sims/batch.mjs --name x --runs 1000 --players simple,builder --stakes 10,20,30` |
| `research/sims/bots.mjs` | Fair bots: `simple`, `builder`, `greedyfair`, `rider`N, `moonfarmer` | used by `batch.mjs` |
| `research/sims/stats.py` | `summary`, `compare` (paired by seed), `wallet`, `feel`, `selftest` | `python3 research/sims/stats.py summary lab-kit/reports/x.csv` |
| `research/sims/trace.mjs` | One run spin by spin; which cards are on winning boards | `node research/sims/trace.mjs builder 10 230` |
| `research/sims/balance-sim/` | Adapter for the balance-sim pack | see `research/tools.md` |

About 1,000 `builder` runs take 15 s on 4 cores. Output goes to `lab-kit/reports/` (gitignored).

## Log
- 2026-12-23: filled from lab runs; new bots, statistics and trace tools.
