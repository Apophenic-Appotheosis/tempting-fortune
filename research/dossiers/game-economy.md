# Game economy · Tempting Fortune

Dossier 3 of 6. Starting balances, bet sizing, refills, session and bankroll models, progression pacing. Seeds the Math + Economy subagent in phase 2.

## Known inputs
- Starting wallet 30 credits; stakes 10, 20, 30; daily 10 credits once per new day; rescue token below 10; 1 token = 10 credits; Moon tokens; runs of at most 20 spins.
- Aush's targets and stake ideas: see `assumptions.md`.

## Lab baselines
| Date | Build | Command | Runs | Seeds | Passive / random / greedy return at 10 / 20 / 30 |
| --- | --- | --- | --- | --- | --- |
| 2026-12-21 | v0.6.0 with Moon caps | `sim.mjs --runs 300` | 300 | 1–300 | 22/5/4 · 40/16/12 · 102/71/52 % |

## Bankroll and session models
*(Expected, typical and worst case separately. No promises of a fixed number of games or hours.)*

## Progression and pacing
*(Only from measured or explicitly assumed run length and retention; label forecasts.)*
