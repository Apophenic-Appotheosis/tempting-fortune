# Game economy · Tempting Fortune

Dossier 3 of 6. Owner: `tf-statistician`. Build v0.6.0.

## Known inputs (code)
Wallet starts at 30. Stakes 10, 20, 30. +10 once per new day (missed days don't add up). +10 rescue whenever a run ends with the wallet under 10, with no limit. 1 token = 10 credits. Runs last at most 20 spins. Aush's targets: `assumptions.md`.

## Findings
**1. The floor is free play.** With 10–19 credits, a lost stake-10 run drops the wallet under 10 and the rescue refunds it. Checked in the game code: folding five times from a wallet of 19 leaves 19 each time. So the slow drain stops at 10–19 credits, and nobody can go broke. That is kind to players and fits the ethical line. The cost is that stakes mean nothing at the bottom. *Options for Aush: keep it; or make it once a day; or call it a "house token" that shows on screen.*

**2. Nothing takes credits out except losing.** For anyone returning above 100%, the wallet only grows.

**3. Higher stakes are worse deals** for every bot (see `math.md`). The stake raises the Pot to beat and leaves the cards alone.

**4. Moon tokens are a second income, but farming them isn't the best play.** `moonfarmer` (turns wins down to wait for the Moon) earns 1.0–1.2 tokens a run. Counting tokens, it returns 381% at stake 10 and 157% at stake 30, against 425% and 174% for `rider0`, which ignores the Moon. Its net win rate drops to 18–20%. Tokens do pay on a bust or fold. (600 fair runs a row, seeds 10001–10600.)

## A month of play (model)
`python3 research/sims/stats.py wallet lab-kit/reports/baseline-1000.csv`: 2,000 simulated players, 5 runs a day for 30 days, whole runs resampled, always the same stake when affordable, daily credit and rescue on, tokens cashed.

| Player | Stake | Median wallet after 30 days | p10–p90 | Rescues per 100 runs |
| --- | --- | --- | --- | --- |
| passive | 10 | 15 | 10–30 | 62 |
| random | 10 | 322 | 49–1128 | 9 |
| random | 30 | 17 | 11–130 | 43 |
| simple | 10 | 1005 | 652–1373 | 1 |
| simple | 20 | 72 | 15–281 | 16 |
| simple | 30 | 22 | 12–89 | 26 |
| builder | 10 | 2812 | 2341–3500 | 0 |
| builder | 30 | 2322 | 1632–3204 | 1 |

*Five runs a day is an assumption.* `random` at stake 10 grows only because of daily credits, tokens and a few huge wins. At stake 20, `simple` is close to the slow drain Aush wants.

## Levers, and what each should do (hypotheses to test)
| Lever | Expected effect | Watch |
| --- | --- | --- |
| Stake 15 as the base bet | `simple` lands on target | builder still about 200% |
| Pot also grows by a share of the spread's value | hits builders harder than casual players | it may feel like punishment for good play |
| Stake perks (S1, S2, S4) | make higher stakes fairer | they add most to players already above 100% |
| Payout multiplier by stake | fixes stake fairness exactly | Aush ruled it out below 10 tokens |
| Cap or cash-out condition on Moon tokens | removes farming | Aush wants tokens to feel valuable |
| Credit sinks (cosmetics, codex) | gives big wallets a purpose | no gameplay power, no purchases |

## Pacing
First cash-out offer: median spin 3–5 when one comes at all. `simple` is offered one in 43 / 37 / 32% of runs at 10 / 20 / 30. `builder` finishes in about 5 spins at stake 10, so skilled players rarely see rounds 3–5.

## Log
- 2026-12-23: filled from code and lab runs.
