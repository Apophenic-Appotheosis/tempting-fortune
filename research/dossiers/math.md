# Math · Tempting Fortune

Dossier 2 of 6. Payout definitions, EV and variance formulas, worked examples, and simulation scripts with their results. Seeds the Math + Economy subagent (the statistician) in phase 2.

## Definitions
- Win / net win / break-even / loss: see `assumptions.md` glossary. Always say whether a payout figure includes the returned stake.
- Expected net result per run = Σ p(outcome) × payout − stake. Expected return = E[gross payout] ÷ stake.

## Payouts in this game
*(To build from `index.html`: what a cash-out pays, Last call and Ragnarok settlement, the 343 jackpot, Moon tokens at 10 credits, combo values such as the Star's Pentacle bonus.)*

## Formulas and worked examples
*(With units. Aush's target as a worked example: p(net win) ≈ 1/3, average win ≈ 2.5× stake → return ≈ 83%, before the shape of losses and smash wins.)*

## Variance, hit rate, waiting times
*(Outcome spread, hit rate, break-even rate, waiting-time distribution for smash wins and the jackpot.)*

## Simulation scripts and results
| Date | Script / command | Build | Runs | Seeds | Result | File |
| --- | --- | --- | --- | --- | --- | --- |

Real-rule simulations come from the Node lab (`lab-kit/`), which runs the game's own code. Python scripts in `research/sims/` analyse its CSV and JSON output.
