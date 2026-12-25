# Math · Tempting Fortune

Dossier 2 of 6. Owner: `tf-statistician`. Build for every number below unless a row says otherwise: v0.6.0, default `TUNE`.

**v0.7.1 (2026-12-25):** the standard coin rules are built. Current numbers are in `../reports/2026-12-25-v0.7-standard.md`; everything below is v0.6.0 or a test variant.

## The short version
1. **The lab's "skilled" bot was too weak.** `greedy` only improves this spin. `builder`, which fills the spread with cards that stay, wins 60–67% of runs and returns 263 / 176 / 133% at stakes 10 / 20 / 30.
2. **A plain rule beats greedy too.** `simple` (each spin pull the highest upright card worth 5+, cash out when offered) returns 133 / 70 / 44%.
3. **Stake 15 is about break-even for that rule-of-thumb player**: 101% return (92–111), 34% net wins, 2.8× average win (1,000 runs). The same stake gives a builder 227%. An earlier 81% was a low sample.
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

## Gap finalists, confirmed (2026-12-23)
**Question.** Do the rule changes from `notes/2026-12-23-gap-theorist.md` hold on fresh seeds? Pass mark: `reports/2026-12-23-skill-gap-frame.md`. Nothing was tuned here.

**Answer.** No config meets the whole pass mark. **even-start** is the only one that closes the gap at every stake against every skilled bot tried (1.22 / 1.20 / 1.17). It costs the big wins (best 7.1×), casual players win too often (45%) and too small (2.0 / 1.5 / 1.3×), and stake 10 stays the best deal. **middle** gets the casual win rate right but leaves the gap at 1.7. **breakaway** keeps 20× wins, but a skilled player who adapts reopens the gap to about 1.6 at stakes 10 and 20.

v0.6.0, commit 3cdbebb. Seeds 60001–61000, 1,000 runs a row (`random`: 60001–60300, 300 runs). Returns, differences and gaps: bootstrap, 2,000 resamples, paired by seed. Rates: Wilson. All 95%. Moon tokens not counted. No run errored.

Rules: **even-start** starts every run 35 behind, Pot rises at most 4 a spin. **middle** starts 45 behind, at most 8 a spin. **breakaway** is even-start with the cap off once Lot leads by more than 60.

| Config | Player | Stake | Return | Net win | Win mean / median | Bust | ≥20× (runs of 1,000) | Prize ≥200 | Median spins | Top 0.5% share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | builder | 10 | 282% (261–304) | 68% (65–70) | 4.13× / 3.20× | 20% | 4 | 0.4% | 3 | 5% |
| today | builder | 15 | 227% (211–244) | 68% (65–71) | 3.28× / 2.53× | 16% | 3 | 0.5% | 4 | 5% |
| today | builder | 20 | 189% (173–206) | 66% (63–69) | 2.83× / 2.15× | 14% | 2 | 0.6% | 4 | 7% |
| today | builder | 30 | 142% (130–154) | 61% (58–64) | 2.28× / 1.78× | 10% | 2 | 1.0% | 6 | 7% |
| today | patient6-m15 | 10 | 392% (351–436) | 41% (38–44) | 9.53× / 7.90× | 32% | 22 | 2.2% | 8 | 8% |
| today | patient6-m15 | 20 | 220% (191–251) | 40% (37–43) | 5.51× / 4.50× | 22% | 4 | 2.9% | 13 | 11% |
| today | patient6-m15 | 30 | 159% (131–194) | 37% (34–40) | 4.31× / 3.17× | 16% | 5 | 3.3% | 17 | 18% |
| today | random (300 runs) | 10 | 42% (28–57) | 13% (9–17) | 3.23× / 2.40× | 33% | 0 | 0.0% | 15.5 | 13% |
| today | random (300 runs) | 20 | 23% (15–32) | 10% (7–14) | 2.22× / 1.75× | 26% | 0 | 0.0% | 20 | 14% |
| today | random (300 runs) | 30 | 13% (8–18) | 8% (5–11) | 1.69× / 1.50× | 19% | 0 | 0.0% | 20 | 15% |
| today | simple | 10 | 142% (129–156) | 38% (35–41) | 3.64× / 3.00× | 22% | 0 | 0.0% | 5 | 5% |
| today | simple | 15 | 101% (92–111) | 34% (31–37) | 2.81× / 2.37× | 18% | 0 | 0.0% | 6 | 5% |
| today | simple | 20 | 77% (70–85) | 30% (27–33) | 2.36× / 2.05× | 15% | 0 | 0.1% | 8 | 6% |
| today | simple | 30 | 44% (39–49) | 20% (18–23) | 1.80× / 1.53× | 11% | 0 | 0.1% | 10 | 6% |
| even-start | builder | 10 | 119% (113–126) | 61% (58–64) | 1.90× / 1.80× | 34% | 0 | 0.0% | 3 | 2% |
| even-start | builder | 20 | 101% (96–105) | 67% (64–70) | 1.42× / 1.40× | 25% | 0 | 0.0% | 4 | 1% |
| even-start | builder | 30 | 95% (92–99) | 68% (65–71) | 1.27× / 1.27× | 21% | 0 | 0.0% | 4 | 1% |
| even-start | patient3-x | 10 | 120% (113–126) | 61% (58–64) | 1.89× / 1.80× | 34% | 0 | 0.0% | 3 | 2% |
| even-start | patient3-x | 20 | 101% (97–105) | 67% (64–70) | 1.42× / 1.40× | 26% | 0 | 0.0% | 4 | 1% |
| even-start | patient3-x | 30 | 96% (92–99) | 68% (65–71) | 1.28× / 1.27× | 21% | 0 | 0.0% | 4 | 1% |
| even-start | patient6-m15 | 10 | 102% (93–112) | 37% (34–40) | 2.71× / 2.20× | 57% | 0 | 0.0% | 5 | 3% |
| even-start | patient6-m15 | 20 | 81% (75–87) | 42% (39–45) | 1.84× / 1.60× | 47% | 0 | 0.0% | 8 | 3% |
| even-start | patient6-m15 | 30 | 75% (70–80) | 44% (41–47) | 1.55× / 1.40× | 38% | 0 | 0.0% | 10 | 2% |
| even-start | random (300 runs) | 10 | 67% (54–80) | 29% (24–34) | 2.30× / 2.10× | 58% | 0 | 0.0% | 6 | 5% |
| even-start | random (300 runs) | 20 | 54% (45–63) | 32% (27–37) | 1.64× / 1.55× | 49% | 0 | 0.0% | 8 | 4% |
| even-start | random (300 runs) | 30 | 49% (41–57) | 33% (28–39) | 1.41× / 1.37× | 41% | 0 | 0.0% | 9 | 3% |
| even-start | simple | 10 | 98% (91–105) | 45% (42–48) | 2.04× / 1.90× | 38% | 0 | 0.0% | 4 | 3% |
| even-start | simple | 20 | 84% (79–88) | 45% (42–48) | 1.52× / 1.45× | 21% | 0 | 0.0% | 4 | 2% |
| even-start | simple | 30 | 81% (78–85) | 45% (42–48) | 1.34× / 1.30× | 14% | 0 | 0.0% | 4 | 2% |
| middle | builder | 10 | 172% (162–183) | 59% (56–62) | 2.90× / 2.70× | 34% | 0 | 0.0% | 4 | 2% |
| middle | builder | 20 | 130% (123–136) | 68% (65–71) | 1.86× / 1.80× | 22% | 0 | 0.0% | 5 | 2% |
| middle | builder | 30 | 116% (111–120) | 72% (69–75) | 1.55× / 1.50× | 17% | 0 | 0.0% | 5 | 1% |
| middle | patient3-x | 10 | 173% (163–184) | 59% (56–62) | 2.91× / 2.80× | 34% | 0 | 0.0% | 4 | 2% |
| middle | patient3-x | 20 | 130% (124–136) | 68% (65–71) | 1.86× / 1.80× | 23% | 0 | 0.0% | 5 | 2% |
| middle | patient3-x | 30 | 116% (111–121) | 72% (69–75) | 1.55× / 1.50× | 17% | 0 | 0.0% | 5 | 1% |
| middle | patient6-m15 | 10 | 161% (146–176) | 39% (36–42) | 4.12× / 3.60× | 47% | 0 | 0.0% | 6 | 4% |
| middle | patient6-m15 | 20 | 117% (108–125) | 46% (43–49) | 2.51× / 2.20× | 36% | 0 | 0.0% | 9 | 3% |
| middle | patient6-m15 | 30 | 101% (95–108) | 50% (46–53) | 1.98× / 1.80× | 28% | 0 | 0.0% | 11 | 2% |
| middle | random (300 runs) | 10 | 54% (36–74) | 12% (9–17) | 4.35× / 3.80× | 52% | 0 | 0.0% | 10 | 14% |
| middle | random (300 runs) | 20 | 42% (30–55) | 17% (13–22) | 2.41× / 2.05× | 40% | 0 | 0.0% | 12.5 | 10% |
| middle | random (300 runs) | 30 | 37% (28–46) | 19% (15–24) | 1.88× / 1.53× | 33% | 0 | 0.0% | 15 | 8% |
| middle | simple | 10 | 102% (91–113) | 31% (28–34) | 3.18× / 2.70× | 39% | 0 | 0.0% | 6 | 5% |
| middle | simple | 20 | 76% (69–82) | 33% (30–36) | 2.06× / 1.85× | 26% | 0 | 0.0% | 6 | 4% |
| middle | simple | 30 | 70% (65–75) | 33% (30–36) | 1.70× / 1.57× | 16% | 0 | 0.0% | 7 | 3% |
| breakaway | builder | 10 | 119% (113–126) | 61% (58–64) | 1.90× / 1.80× | 34% | 0 | 0.0% | 3 | 2% |
| breakaway | builder | 20 | 104% (100–108) | 68% (65–71) | 1.45× / 1.40× | 24% | 0 | 0.0% | 4 | 2% |
| breakaway | builder | 30 | 100% (97–104) | 72% (69–74) | 1.31× / 1.27× | 19% | 0 | 0.0% | 4 | 1% |
| breakaway | patient6-m15 | 10 | 158% (139–180) | 39% (36–42) | 4.03× / 2.30× | 55% | 5 | 0.5% | 5 | 9% |
| breakaway | patient6-m15 | 20 | 133% (118–150) | 46% (43–50) | 2.81× / 1.80× | 43% | 2 | 0.8% | 7 | 9% |
| breakaway | patient6-m15 | 30 | 116% (105–130) | 50% (47–53) | 2.24× / 1.53× | 35% | 2 | 1.0% | 10 | 8% |
| breakaway | random (300 runs) | 10 | 67% (54–80) | 29% (24–34) | 2.30× / 2.10× | 58% | 0 | 0.0% | 6 | 5% |
| breakaway | random (300 runs) | 20 | 55% (46–64) | 32% (27–38) | 1.65× / 1.55× | 48% | 0 | 0.0% | 8 | 4% |
| breakaway | random (300 runs) | 30 | 50% (42–58) | 34% (29–39) | 1.42× / 1.37× | 41% | 0 | 0.0% | 9 | 3% |
| breakaway | simple | 10 | 98% (91–105) | 45% (42–48) | 2.04× / 1.90× | 38% | 0 | 0.0% | 4 | 3% |
| breakaway | simple | 20 | 84% (79–88) | 45% (42–48) | 1.52× / 1.45× | 21% | 0 | 0.0% | 4 | 2% |
| breakaway | simple | 30 | 81% (78–85) | 45% (42–48) | 1.34× / 1.30× | 14% | 0 | 0.0% | 4 | 2% |

Wilson intervals for the rare wins: 0 in 1,000 means under 0.4%; 2 is 0.05–0.7%; 5 is 0.2–1.2%; 22 is 1.5–3.3%.

**Gap to `simple`, at 10 / 20 / 30.** "Best skilled" is the highest-returning skilled bot run on that config.
| Config | `builder` ÷ `simple` | Best skilled ÷ `simple` | Best skilled bot |
| --- | --- | --- | --- |
| today | 1.98 (1.77–2.22) / 2.45 (2.13–2.79) / 3.24 (2.82–3.74) | 2.76 (2.40–3.19) / 2.84 (2.40–3.36) / 3.65 (2.94–4.52) | patient6-m15 |
| even-start | 1.22 (1.14–1.30) / 1.20 (1.14–1.27) / 1.17 (1.12–1.23) | 1.22 (1.15–1.31) / 1.20 (1.15–1.27) / 1.17 (1.12–1.23) | patient3-x, level with `builder` |
| middle | 1.68 (1.52–1.87) / 1.71 (1.57–1.87) / 1.66 (1.55–1.80) | 1.69 (1.53–1.88) / 1.72 (1.58–1.88) / 1.66 (1.55–1.80) | patient3-x, level with `builder` |
| breakaway | 1.22 (1.15–1.30) / 1.24 (1.18–1.31) / 1.23 (1.18–1.29) | 1.61 (1.41–1.84) / 1.59 (1.41–1.80) / 1.43 (1.29–1.59) | patient6-m15 |

**Pass mark** (point estimates, at 10 / 20 / 30; P pass, F fail, ~ the interval crosses the limit).
| Line | today | even-start | middle | breakaway |
| --- | --- | --- | --- | --- |
| `simple` return 75–95% | F / P~ / F | F~ / P / P | F~ / P~ / F~ | F~ / P / P |
| `simple` net win 25–40% | P~ / P / F | F / F / F | P / P / P | F / F / F |
| `simple` average win 2–3× | F / P / F | P / F / F | F / P / F | P / F / F |
| `builder` at most 120% | F / F / F | P~ / P / P | F / F / P~ | P~ / P / P (adapted bot: F / F~ / P~) |
| Gap 1.5 or less, `builder` | F | P | F | P |
| Gap 1.5 or less, best skilled | F | P | F | F~ / F~ / P~ |
| 20 and 30 within 10 points of 10 | F | F: `simple` −14, −17; `builder` −18, −24 | F: −27, −33; −42, −56 | F: −14, −17; −15, −19 |
| `builder` > `simple` > `random` | P | P | P | P |
| Some 20× wins for a skilled player | P | F (best 7.1×) | F (best 14.9×) | P (5 / 2 / 2 runs in 1,000) |

**What changed from screening** (seeds 30001–30200, 200 runs a cell)
- "Fair across stakes for casual players" does not hold for even-start and breakaway. Screening had `simple` at −9 / −9; it is −14 (−17 to −11) and −17 (−21 to −13).
- `simple` at stake 10 is 98% (91–105), not 88%, so it leaves the 75–95% band. The two samples do not clearly differ (−6 to +24); screening was within noise.
- Breakaway's skilled gap at 2.27 / 1.81 / 1.65 was too high. It is 1.61 / 1.59 / 1.43. It does not rest on one run, though: the top 0.5% of runs carry 8–9% of the return, and without them the bot still returns 144 / 121 / 107%.
- On today's rules patient6-m15 beats `builder` at stake 10 (+110, 73 to 149) and stake 20 (+31, 3 to 62). Stake 30 is unclear (−8 to +51); one 3,640 run is 12 of its 159 points.
- Middle held: 97 / 74 / 70% in screening, 102 / 76 / 70% here. The gap failed both times.

**Stake 15 on today's rules is richer than this dossier said.** `simple` returns 101% (92–111), wins 34% (31–37), average 2.8×. The earlier 81% (400 runs, seeds 1–400) was a low sample; the two differ by 3 to 36 points. Pooled, 1,400 runs: 95% (87–104), 33% wins (30–35), 2.7×. So it is near break-even for a casual player, not a slow drain. `builder` returns 227% (211–244).

**Rule wording.** For `builder`, the Pot rose past the cap in about 0.5% of spins, in all three capped files tested (even-start, middle, and middle rebuilt in the even-start file), by up to 26 at cap 4 and 34 at cap 8. For `simple`, never (300 runs each at stakes 10 and 30). Cause not traced. "At most N a spin" needs a fix or a footnote before it goes on screen. The middle file's known turn/reveal gap does not matter: the same rule in the even-start file (`potCap:8, behind:45`) moves every row by 1 point or less.

**Limits.** Bots, not people. The skilled bots were not tuned to these variants, so real best play may be higher; that matters most for breakaway. "Best skilled" is picked after the runs, which nudges it up slightly.

**Reproduce.** Output: `lab-kit/reports/cf-*.csv` (gitignored).
```bash
V=lab-kit/reports/variants; S="--stakes 10,20,30 --runs 1000 --seed 60001 --jobs 4"
node research/sims/batch.mjs --name cf-today --players simple,builder --stakes 10,15,20,30 --runs 1000 --seed 60001 --jobs 4
node research/sims/batch.mjs --name cf-even-start --game $V/gap-even-start.html --players simple,builder $S
node research/sims/batch.mjs --name cf-breakaway --game $V/gap-breakaway.html --players simple,builder $S
node research/sims/batch.mjs --name cf-middle --game $V/gap-knobs.html --tune '{"potCap":8,"lead":35,"head":1}' --players simple,builder $S
# skilled: bots-adapted.mjs, same --game/--tune, --players patient6-m15,patient3-x $S --name cf-<config>-ad
# random: batch.mjs --players random --runs 300 --name cf-<config>-random
```

## Big wins finalists, confirmed (2026-12-24)
**Question.** Do `big-fortune` and `big-fortune-pair` hold on fresh seeds? Mark: `reports/2026-12-24-big-wins-frame.md`. Proposal: `notes/2026-12-24-bigwins-theorist.md`. Nothing was tuned.

**Answer.** Mostly. Casual return, the skill gap and typical smash size hold on both. Three things don't: casual smashes at stake 10 sit on or just past the 1 in 250 limit, ordinary wins at 20 and 30 are too small (1.6× / 1.4×), and `patient6-m15` misses the stake-fairness line at 30 by a hair. The pair adds nothing a casual player would notice.

v0.6.0 variants. Seeds 90001–91000 (`simple` on big-fortune: 90001–93000), unused before. 1,000 runs a row, 3,000 for that `simple`. No run cut, none errored. Bootstrap 2,000 resamples, rates Wilson, all 95%. Bots and stakes share seeds, so rows are not independent. Moon tokens not counted.

**Headline: the "exact" columns.** They replace the luck of the draw with its published odds (Pot paid + 250 × odds on each run that earned a draw). Same average, less noise. Raw is what the runs actually paid.

| Config | Player | Stake | Return, exact | Return, raw | Net win | Ordinary win, mean / median | 200+, exact odds | 200+, seen | Max | Bust |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big-fortune | simple | 10 | 81% (77–85) | 75% (70–81) | 30% (29–32) | 2.23× / 2.20× | 1 in 258 (245–272) | 5: 1 in 600 (257–1,404) | 268 | 48% |
| big-fortune | simple | 20 | 79% (76–82) | 76% (71–80) | 36% (34–37) | 1.57× / 1.55× | 1 in 109 (104–114) | 19: 1 in 158 (101–246) | 308 | 30% |
| big-fortune | simple | 30 | 87% (84–89) | 84% (80–88) | 40% (39–42) | 1.37× / 1.33× | 1 in 64 (62–67) | 38: 1 in 79 (58–108) | 314 | 17% |
| big-fortune | builder | 10 | 123% (116–131) | 122% (109–137) | 51% (48–54) | 2.04× / 1.90× | 1 in 153 (144–163) | 6: 1 in 167 (77–363) | 274 | 42% |
| big-fortune | builder | 20 | 114% (108–119) | 114% (104–126) | 62% (58–64) | 1.45× / 1.40× | 1 in 63 (61–67) | 16: 1 in 62 (39–101) | 286 | 29% |
| big-fortune | builder | 30 | 110% (106–115) | 106% (98–115) | 65% (62–68) | 1.27× / 1.27× | 1 in 40 (38–42) | 20: 1 in 50 (33–77) | 294 | 24% |
| both, identical | patient6-m15 | 10 | 94% (85–105) | 90% (78–103) | 30% (28–33) | 2.73× / 2.30× | 1 in 257 (234–285) | 2: 1 in 500 (138–1,823) | 316 | 62% |
| both, identical | patient6-m15 | 20 | 85% (79–92) | 82% (73–91) | 39% (36–42) | 1.80× / 1.60× | 1 in 101 (94–110) | 7: 1 in 143 (70–295) | 326 | 48% |
| both, identical | patient6-m15 | 30 | 79% (74–85) | 80% (72–89) | 39% (36–42) | 1.51× / 1.40× | 1 in 66 (61–71) | 16: 1 in 62 (39–101) | 336 | 42% |
| big-fortune | chasedraw | 10 | 124% (116–131) | 122% (109–137) | 53% (50–56) | 2.02× / 1.90× | 1 in 148 (140–157) | 6: 1 in 167 (77–363) | 274 | 43% |
| big-fortune | chasedraw | 20 | 114% (109–120) | 115% (104–127) | 65% (62–68) | 1.43× / 1.40× | 1 in 60 (58–63) | 17: 1 in 59 (37–94) | 286 | 31% |
| big-fortune | chasedraw | 30 | 112% (107–116) | 107% (99–116) | 70% (67–73) | 1.26× / 1.23× | 1 in 37 (36–39) | 21: 1 in 48 (31–73) | 294 | 25% |
| pair | simple | 10 | 80% (72–87) | 73% (65–83) | 29% (26–32) | 2.32× / 2.20× | 1 in 272 (248–300) | 1: 1 in 1,000 (177–5,664) | 266 | 49% |
| pair | simple | 20 | 78% (73–83) | 73% (66–81) | 34% (31–37) | 1.59× / 1.55× | 1 in 114 (105–124) | 5: 1 in 200 (86–468) | 287 | 31% |
| pair | simple | 30 | 83% (79–88) | 81% (74–89) | 37% (34–40) | 1.37× / 1.33× | 1 in 70 (65–76) | 12: 1 in 83 (48–145) | 308 | 18% |
| pair | builder | 10 | 123% (116–131) | 122% (109–137) | 51% (48–54) | 2.04× / 1.90× | 1 in 153 (144–163) | 6: 1 in 167 (77–363) | 274 | 42% |
| pair | builder | 20 | 114% (109–119) | 114% (104–126) | 62% (58–64) | 1.45× / 1.40× | 1 in 63 (61–67) | 16: 1 in 62 (39–101) | 286 | 29% |
| pair | builder | 30 | 111% (106–115) | 106% (98–115) | 65% (62–68) | 1.27× / 1.27× | 1 in 40 (38–42) | 20: 1 in 50 (33–77) | 294 | 24% |
| pair | chasehold | 10 | 122% (112–133) | 125% (108–142) | 47% (44–50) | 2.22× / 2.00× | 1 in 165 (155–176) | 7: 1 in 143 (70–295) | 414 | 48% |
| pair | chasehold | 20 | 115% (108–124) | 117% (105–131) | 61% (58–64) | 1.51× / 1.40× | 1 in 57 (48–66) | 19: 1 in 53 (34–82) | 448 | 34% |
| pair | chasehold | 30 | 113% (107–119) | 109% (99–118) | 66% (63–69) | 1.32× / 1.23× | 1 in 36 (31–40) | 22: 1 in 45 (30–69) | 478 | 27% |

**500+: none** in 18,000 big-fortune runs or 12,000 pair runs. Median 200+ prize: `simple` 265 / 282 / 292 and 266 / 284 / 294; skilled bots 272–312.

**Skill gap (exact), 10 / 20 / 30.**
| Config | Bot ÷ `simple` | Return | How often 200+ comes, × `simple` |
| --- | --- | --- | --- |
| big-fortune | builder | 1.52 (1.40–1.65) / 1.44 (1.35–1.52) / 1.28 (1.21–1.34) | 1.69 / 1.72 / 1.61 |
| big-fortune | chasedraw (best) | 1.53 (1.40–1.66) / 1.44 (1.36–1.53) / 1.29 (1.23–1.36) | 1.75 / 1.81 / 1.73 |
| big-fortune | patient6-m15 | 1.17 (1.04–1.32) / 1.08 (0.99–1.18) / 0.92 (0.85–0.99) | 1.01 (0.90–1.12) / 1.08 (0.98–1.18) / 0.97 (0.89–1.06) |
| pair | builder | 1.54 (1.38–1.74) / 1.46 (1.35–1.60) / 1.33 (1.24–1.43) | 1.78 / 1.79 / 1.74 |
| pair | chasehold | 1.53 (1.35–1.74) / 1.48 (1.35–1.64) / 1.36 (1.26–1.47) | 1.65 / 1.99 / 1.96 |
| pair | patient6-m15 | 1.18 (1.02–1.36) / 1.10 (0.99–1.22) / 0.95 (0.87–1.04) | 1.06 / 1.13 / 1.05 |

**Pass mark**, exact figures at 10 / 20 / 30. P pass, F fail, ~ the interval crosses the limit.
| Line | | big-fortune | pair |
| --- | --- | --- | --- |
| `simple` 200+ in 1 in 60 to 250 | Must | F~ / P / P | F~ / P / P |
| Skilled 200+ at least as often, at most 3× | Must | builder, chasedraw P; patient6-m15 P~ / P~ / F~ (level with `simple`) | P (patient6-m15 P~) |
| Median 200+ prize 200–350 | Must | P / P / P | P / P / P |
| `simple` return 75–95% | Want | P / P / P | P~ / P~ / P |
| `simple` net win 25–40% | Want | P / P / F~ (40.4%) | P / P / P |
| Average ordinary win 2–3× | Want | P / F / F | P / F / F |
| Best skilled at most 130% | Want | P~ / P / P | P~ / P / P |
| Best skilled ÷ `simple` at most 1.7 | Want | P / P / P | P~ / P / P |
| 20 and 30 within 15 points of 10 | Want | `simple` −2, +6 P; builder −9, −13 P / P~; chasedraw −9, −12 P / P~; patient6-m15 −9, −15.1 P~ / F~ | `simple` −2, +3 P; builder −9, −13 P / P~; chasehold −7, −9 P / P~; patient6-m15 as left |
| No run above about 2,000 | Want | P (max 336) | P (max 478) |

**The draw, checked.** From the code: `rand(78)` is uniform over 0–77 and maps to 78 different cards; the first 1, 2 or 3 win at 10, 20, 30; it runs only when the prize is above the stake and adds exactly 250. Two details: a winning Last call or Ragnarok also draws, and the 343 jackpot never does (the rule text doesn't say so).
- Forced draws, 200,000 a stake: hits 2,569 / 5,066 / 7,904, expected 2,564 / 5,128 / 7,692. Card spread fits uniform (chi-square 76 / 88 / 73 on 77 degrees). No draw at or below the stake.
- `simple` in the study ran cold: 5 / 19 / 38 hits, expected 11.6 / 27.5 / 46.6 (exact binomial p = 0.05 / 0.12 / 0.23; the stakes share seeds, so this is about one unlucky sample, not three). Skilled rows: p 0.28 to 1.0.
- Independent check, `simple`, 6,000 runs a stake on separate seeds (110001, 120001, 130001 on): 21 / 59 / 108 hits, expected 24.2 / 55.9 / 95.3 (p = 0.61 / 0.64 / 0.19). So the cold run was luck. Its exact returns, 84 / 82 / 89%, agree with the table.

**How long until a casual player sees a smash** (arithmetic from the exact rate, `simple`, big-fortune):
| Stake | Half of players by run | 90% by run |
| --- | --- | --- |
| 10 | 179 (169–188) | 594 (562–626) |
| 20 | 75 (72–79) | 250 (239–262) |
| 30 | 44 (42–46) | 147 (141–154) |

**Against today's rules** (200+ rate, seeds 60001–61000, table above): `simple` 0.0 / 0.1 / 0.1% → 0.39 / 0.92 / 1.55%. `builder` 0.4 / 0.6 / 1.0% → 0.65 / 1.6 / 2.5%. `patient6-m15` 2.2 / 2.9 / 3.3% → 0.39 / 0.99 / 1.5%: the most patient player loses over half of today's big wins, and the 500+ ones.

**What moved from the theorist's run** (exact returns, seeds 83001 on)
- `patient6-m15` fell from 117 / 97 / 90% to 94 / 85 / 79%; at 10 the difference is −22 (−35 to −9). Same bot and file, so sampling; pool both before quoting it.
- `chasehold` at 10 fell from 139% to 122% (−32 to −1), so the pair's one failed "best skilled" line now passes. `builder`, `chasedraw` and `simple` are 2–9 points lower, none clearly.
- Stake 10 casual smash rate is on the line: 1 in 242 there, 1 in 258 here, 1 in 248 in the independent check.

**The pair barely exists for casual players.** On the same seeds it changed 2 / 2 / 1 of 1,000 `simple` runs, for 58 to 106 credits, and 1 in 1,000 for `builder`. The hunter got a 200+ from it in 0 / 2 / 3 runs of 1,000.

**Think, not measured.** `big-fortune` is the one to show Aush. Stake 10 needs slightly better odds if 1 in 250 is firm.

**Trust least:** the `patient6-m15` returns, then any "seen" 200+ rate at stake 10 (1 to 7 hits a row).

**Reproduce.** `V=lab-kit/reports/variants` (gitignored). `node $V/stat-confirm.mjs $V/big-fortune.html simple 10,20,30 3000 90001 4 bfc-bf-simple` (arguments: game, players, stakes, runs, first seed, jobs, name), then `python3 $V/stat-confirm.py`. The runner is `batch.mjs` plus a log of the card; it matched the theorist's prizes on 720 of 720 runs. Forced draws: `stat-draw.mjs`. Rows: `lab-kit/reports/bfc-*.csv`.

## Coins, trinkets and the ladder, confirmed (2026-12-24)
**Question.** Does `coins2` meet the marks in `reports/2026-12-24-coins-luck-frame.md`, and what should a trinket cost? **Build:** `lab-kit/reports/variants/coins2.html` (`research/sims/variants/coins2.patch` rebuilds it exactly). Bots only. Ladder results: `game-economy.md`.

**Answer.** Every mark in the frame's list that these runs can test passes for the bots named in it. Two warnings: a casual player who takes the first offer (`coinfirst`) does 18 points better at 4 coins than at 1, and every 200+ win now comes from the draw. Trinket (best of 2 deals): one coin of the next kind down per coin staked.

**Method.** Seeds from 120001, 2,000 runs a cell for `coinsimple` and `coin0-m15-m5-x`, 1,000 for the rest. Run with `drawPrize:0`, then the exact draw added (25 coins x n/240 = 10.4 points at every stake). Moon tokens count a fifth of a coin. Profit and stake back are before the draw.
| Coins | Player | Return (95%) | Profit | Stake back or better | 200+ | Most paid, no draw / with | ÷ casual (95%) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | casual `coinsimple` | 86 (82-90) | 36% | 38% | 1 in 240 | 4 / 29 coins | |
| 2 | | 80 (77-84) | 42% | 44% | 1 in 120 | 7 / 32 | |
| 3 | | 82 (79-85) | 48% | 50% | 1 in 80 | 8 / 33 | |
| 4 | | 85 (82-88) | 52% | 54% | 1 in 60 | 8 / 33 | |
| 1 | skilled `coin0-m15-m5-x` | 92 (88-96) | 30% | 51% | 1 in 240 | 3 / 28 | 1.07 (1.02-1.13) |
| 2 | | 95 (92-99) | 45% | 60% | 1 in 120 | 7 / 32 | 1.19 (1.14-1.24) |
| 3 | | 93 (91-96) | 45% | 64% | 1 in 80 | 7 / 32 | 1.14 (1.10-1.18) |
| 4 | | 92 (90-94) | 43% | 66% | 1 in 60 | 7 / 32 | 1.08 (1.05-1.12) |
| 1 / 2 / 3 / 4 | skilled `coin0-5-0-x` | 84 / 95 / 94 / 93 (±4 / 4 / 3 / 3) | 12 / 29 / 29 / 24% | 61 / 67 / 71 / 73% | same | 3 / 5 / 6 / 7 | 0.98 / 1.20 / 1.16 / 1.10 |
| 1 / 2 / 3 / 4 | Moon waiter `coin0-m5-x-x:moon` | 96 / 99 / 96 / 95 (±6 / 5 / 4 / 3) | 21 / 37 / 36 / 34% | 54 / 61 / 66 / 68% | same | 5 / 7 / 8 / 9 | 1.12 / 1.26 / 1.19 / 1.13 |
| 1 / 2 / 3 / 4 | casual `coinfirst` | 74 / 78 / 86 / 92 (±4 / 4 / 3 / 2) | 12 / 23 / 22 / 20% | 51 / 46 / 52 / 58% | same | 3 / 7 / 8 / 7 | |

"200+" is exact: no run in 28,000 paid 200 points without the draw.

| Mark | Result |
| --- | --- |
| Casual 70-90% | Pass. `coinfirst` at 4 coins is 92, just over |
| Best skilled 90-110% | Pass at every stake (96 / 99 / 96 / 95, the Moon waiter). At 1 coin intervals reach 88 |
| Ratio 1.4 or less | Pass, worst 1.26 (1.18-1.34) |
| Skilled gets the stake back more often | Pass against `coinsimple`. At 1 coin `coinfirst` ties `coin0-m15-m5-x` (51%) by taking break-evens |
| 200+ 1 in 60 to 250, skilled at most 2x | Pass, same odds for all. 4 coins sits on the edge |
| Big wins at least any single exploit | Pass for Moon waiting: worth 1.5 / 3.5 / 3.5 / 2.9 points over the skilled bot, against 10.4. Other cards not re-measured on `coins2` |
| 1 to 4 coins within 15 points | Pass: casual 6, skilled 3. `coin0-5-0-x` 11. **`coinfirst` fails: 18** |
| 4 coins about equal to 1 of the next | Pass: 4 against 1 is -1 (-4 to +2) casual, 0 (-3 to +3) skilled |

**Draw and skill.** The skilled return at 1 / 2 / 3 / 4 coins is 10.4 from the draw, 81 / 84 / 82 / 81 from cash-outs and about 1 from Moon tokens. The part skill adds over casual is 6 (1-11) / 15 (12-19) / 11 (8-15) / 7 (4-10) points. Skill shows up as break-evens: skilled players make a *profit* less often than casual ones at 1, 3 and 4 coins.

**Trinket, code check.** `TUNE.trinket:K` deals K full shuffles and keeps the one with most upright cards, first one on a tie. 400 of 400 seeds each for K = 2 and 3 matched K plain deals with the best picked by hand; the other run state was the same, and nothing after `start()` reads the setting. K = 1 matches `coins.html` card for card on 400 of 400. It counts hidden upright cards too; the earlier luck study counted only visible ones. No price is built into the file.

Gain in return, points (95%), 2,000 runs a cell, same seeds as above. "No-gain price" = gain x stake, in coins of the kind staked.
| Trinket | Coins | Casual gain | Profit rate | No-gain price (95%) | Skilled gain | Profit rate | No-gain price (95%) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Best of 2 | 1 | 13 ± 6 | +6 ± 3 | 0.13 (0.07-0.19) | 11 ± 5 | +5 ± 3 | 0.11 (0.06-0.16) |
| | 2 | 9 ± 5 | +5 ± 3 | 0.17 (0.07-0.27) | 11 ± 4 | +7 ± 3 | 0.22 (0.13-0.30) |
| | 3 | 7 ± 4 | +5 ± 3 | 0.21 (0.09-0.33) | 8 ± 4 | +7 ± 3 | 0.25 (0.15-0.35) |
| | 4 | 7 ± 4 | +6 ± 3 | 0.29 (0.15-0.43) | 6 ± 3 | +4 ± 3 | 0.25 (0.12-0.37) |
| Best of 3 | 1 | 23 ± 6 | +11 ± 3 | 0.23 (0.17-0.29) | 21 ± 6 | +9 ± 3 | 0.21 (0.15-0.26) |
| | 4 | 12 ± 4 | +10 ± 3 | 0.49 (0.36-0.63) | 13 ± 3 | +10 ± 3 | 0.53 (0.41-0.65) |

Prices tried for best of 2 (a small coin = one kind down = 0.2 coin):
- 1 small coin a run, any stake: costs more than it returns at 1 coin, but is a bargain at 4 (worth 0.29 / 0.25). Fails.
- 1 small coin for 2 runs: a bargain already at 1 coin (0.10 against 0.13 / 0.11). Fails.
- **1 small coin per coin staked, one run: never a bargain** (0.2 / 0.4 / 0.6 / 0.8 against at most 0.13 / 0.22 / 0.25 / 0.29; every upper limit is under the price, 0.19 against 0.20 at its closest). A tolcen has no smaller coin, so 1 tolcen covers the next 5 tolcen staked. With the price counted, 1-coin return is 83% casual and 86% skilled.
- At 4 coins that price is about 3 times what the trinket returns, dearer than "a bit more".
- Best of 3 at the same price is a bargain at 1 coin. It needs 2 small coins per coin staked.
- Moon waiter with best of 2 (1,000 runs): gain 9 ± 8 at 1 coin, 5 ± 4 at 4. The rule holds.

**Added afterwards by the orchestrator: Devil + Emperor on** (`coins3`: both upright in the spread pays 2x Lot, max 2,000). Seeds 130001-131000, 1,000 runs, draw added, 1 / 4 coins, off then on: casual 86 / 85 to 91 / 87; skilled 99 / 97 to 99 / 99; `chasehold` 86 / 98 to 88 / 97. 200+ paid without the draw: 0 / 4 of 3,000. Max 180 / 650 points. One look, not confirmed.

**What moved or surprised.** The skilled bot at 1 coin is 92, not the 95 seen in screening (inside the interval). The bots read `TUNE.potCap`, which `coins2` renamed to `potCaps`, so their "next coin is one spin away" rule switches off silently. I passed `potCap` 3 (1 coin) or 4 (2-4 coins) in `--tune`; without it 0 of 300 runs changed at 1 coin and 2 of 300 at 4.

**Reproduce.** `node research/sims/bots-adapted.mjs --game lab-kit/reports/variants/coins2.html --seed 120001 --runs 2000 --stakes 10 --players coinsimple,coin0-m15-m5-x --tune '{"drawPrize":0,"potCap":3}' --name c2-main-1` (stakes 20,30,40 with `potCap:4`; trinket runs add `"trinket":2` or `3`). Rows: `lab-kit/reports/c2-*.csv`.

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
- 2026-12-23: added "Gap finalists, confirmed": four configs on fresh seeds 60001–61000, because screening reused its tuning seeds. Stake 15 re-measured: 101% for `simple`, not 81%.
- 2026-12-24: added "Big wins finalists, confirmed": both Fortune card builds on fresh seeds 90001 on, because Aush needs numbers that were not used for tuning.
- 2026-12-24: added "Coins, trinkets and the ladder, confirmed": `coins2` on fresh seeds 120001 on, trinket gains and price, because Aush decides on the coin rules from these.
- 2026-12-25: projected v0.7.4 with no Pot limit on suit cards 1 to 10 and on all minors, old deal against even deal and hidden 1 in 10 against 1 in 5 (seeds 340001 on, `../notes/2026-12-25-no-limit-even-deal-statistician.md`), because Aush asked how far Pots run at a third inverted: the even deal trims both ends but doesn't slow the Pot, and hidden cards slow it only while they stay face down.
- 2026-12-25: measured v0.7.4 on the full deck and tried 40, 45 and 50% inverted (seeds 320001 to 361500, `../reports/2026-12-25-no-pot-limit.md`), because Aush removed the Pot limit and allows only more inversions as a control: skilled return falls from about 275% at a third to 154% at 45% and 119% at 50%, casual from 88% to 76% and 66%.
