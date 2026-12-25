# Skill gap · tf-theorist · 2026-12-23
## Question
Which rule closes the gap between `builder` and `simple` without killing skill or big wins?

## Result (provisional: 200 runs a cell, screening seeds 30001-30200, also used for tuning)
A cap on how much the Pot can **rise** per spin closes the gap; nothing else tried does on its own. Two finalists, both far fairer across stakes. **Neither passes the whole pass mark.**

| Variant | simple 10/20/30 | builder 10/20/30 | simple net win | Gap | Best adapted bot | Gap with it |
| --- | --- | --- | --- | --- | --- | --- |
| Today | 161/78/54 | 268/170/135 | 41/28/20% | 1.66/2.19/2.48 | patient6-m15 398/194/140 | 2.47/2.49/2.58 |
| gap-even-start | 88/79/79 | 113/97/91 | 44/45/45% | 1.28/1.24/1.16 | patient3-x 112/97/91 | 1.27/1.23/1.16 |
| gap-breakaway | 88/79/79 | 113/102/96 | 44/45/45% | 1.28/1.29/1.22 | patient6-m15 200/142/130 | 2.27/1.81/1.65 |

- **gap-even-start** (`potCap:4, behind:35`): "Every run starts 35 points behind, whatever you stake, and the Pot grows by at most 4 a spin."
- **gap-breakaway** (adds `breakaway:60`): "... until your Lot leads it by more than 60."
- Code: Lot gets `stake - behind`, so Lot minus Pot is -35 before the first spin at every stake. Payout is still the Pot, so this is not a stake multiplier. The Lot can read negative early; a real build should show the gap instead.
- 95% intervals at stake 10: simple 74-102, builder 100-128. The builder limit of 120 is inside its interval.

### Against the pass mark
| Measure | even-start | breakaway |
| --- | --- | --- |
| simple 75-95% | yes | yes |
| simple net win 25-40%, avg win 2-3x | **no**: 44-45%, 1.9/1.4/1.3x | **no**: same |
| builder at most 120% | yes | yes, but adapted 200/142/130 |
| Gap 1.5 or less | yes, also adapted | builder yes, adapted **no** |
| 20/30 within 10 points of 10 | simple yes; builder **no** (-16, -22) | simple yes; builder **no** (-11, -17) |
| builder > simple > random | yes (random 63/54/51) | yes |
| Wins of 20x | **no**, best 6x | yes, but one seed only (30050) |

## Rows that explain it
- **Pot tax on the spread (share 0.15) makes the gap worse**: 2.26/4.07/4.61. It hits the casual player harder because they are the ones just short of the Pot. This contradicts the hypothesis in `game-economy.md`.
- Counting extra kept cards less (soft25, best2) also fails, for the same reason.
- Capping Death's half-Pot at 20 barely moves the gap (1.65/2.14/2.21).
- Half the stake back at Last call: 1.58/1.82/1.83. Fairer stake 30, not enough.
- Lot head start equal to the extra stake (head1): 1.66/1.59/1.56 and flatter, but returns go up.
- Late Pot decay (from spin 6, 10%): 1.40/1.72/1.90, returns go up.

## Adapted play
`research/sims/bots-adapted.mjs`. `patient6-m15`: value each kept card as it will stand 6 spins from now; once winning, keep spinning until kept cards trail the Pot by 15. `patient0-x` reproduces `builder` exactly on today's rules (268/170/135), so the harness is sound.
- even-start: riding is worth nothing (rider0 111/92/88, patient6-m15 88/72/69). Cashing at the first win of at least the stake is best of those tried. That also makes push-your-luck flatter: the cost of this variant.
- breakaway: riding pays again. Without seed 30050 patient6-m15 returns 134/105/102, so the reopened gap rests heavily on one run in 200, 1,333 credits at stake 10. Needs many more runs.
- Seed 30050: Emperor + Death engine, Pot 80 to 1,333 between spins 9 and 15.
- Fully uncapped once ahead (`breakaway` 0): patient6-m15 216/180/163. At 40: 153/135/122.
- On today's rules, patient6-m15 returns 398 at stake 10 against 350 for rider0 on the same seeds; at 20 and 30 it does not beat it. Unconfirmed.

## Risks
- **More busts.** The cap limits rises, not falls. simple busts 43/23/12% (today 26/14/8), builder 36/27/23% (today 24/14/12).
  Limiting falls too fixes it but lifts stake 10: falls capped at 4 give simple 134/106/97, busts 7/1/0%; falls capped at 8 give 107/94/91, busts 20/4/1%; see sym rows for `behind` 45-50. Not solved.
- simple at stake 30 gets its stake or less back in 34% of runs (today 18%). Those must not be celebrated.
- Bots are not people. Seeds were reused for tuning, so expect some regression on fresh ones.

## Every configuration run
Return % at 10/20/30, w = net win %, x = average win, m = largest win in stakes. Many settings were tried, so the best row is partly luck.
Rows before the finalists used `gap-knobs` through `--tune`; there, turning or revealing a card could move the Pot past the cap. The two finalists close that. The `sym` rows use gap-breakaway plus a limit on falls.
Key: c = potCap, L = lead, h = head (h5 = 0.5), o/open = cap off when ahead, by = breakaway margin, k = share of Pot gains paid, ad = adapted bots, F = finalist file, sym44/sym8 = falls capped at 4/8, sym45 = falls capped at 4 with `behind:50`, sym8b45 = falls capped at 8 with `behind:45`. `lead:25, head:1` is the same as `behind:35`.
```
base        | random 38/23/18 w12/10/9 x3.1/2.3/1.9 m8 | simple 161/78/54 w41/28/20 x3.8/2.4/2.1 m12 | builder 268/170/135 w65/65/59 x4.1/2.6/2.3 m23 | rider0 350/201/167 w60/54/48 x5.8/3.7/3.4 m42 | GAP 1.66/2.19/2.48 
m0          | simple 161/78/54 w41/28/20 x3.8/2.4/2.1 m12 | builder 268/170/135 w65/65/59 x4.1/2.6/2.3 m23 | GAP 1.66/2.19/2.48 
share15     | simple 104/40/25 w28/15/10 x3.6/2.3/1.7 m18 | builder 235/162/113 w52/54/40 x4.4/3.0/2.9 m66 | GAP 2.26/4.07/4.61 
head1       | simple 161/117/102 w41/44/44 x3.8/2.3/1.9 m12 | builder 268/186/159 w65/76/80 x4.1/2.4/1.9 m23 | GAP 1.66/1.59/1.56 
decay8      | simple 199/117/84 w47/40/34 x4.1/2.6/2.0 m10 | builder 278/200/160 w68/76/74 x4.0/2.6/2.1 m12 | GAP 1.40/1.72/1.90 
cap10       | simple 156/113/94 w58/52/44 x2.6/1.9/1.7 m7 | builder 173/145/127 w72/78/79 x2.4/1.8/1.6 m6 | GAP 1.11/1.28/1.35 
floor50     | simple 172/99/81 w41/28/20 x3.8/2.4/2.1 m12 | builder 272/179/149 w65/65/59 x4.1/2.6/2.3 m23 | GAP 1.58/1.82/1.83 
best2       | simple 151/65/44 w38/24/15 x3.8/2.4/2.1 m12 | builder 253/170/132 w61/62/58 x4.1/2.7/2.2 m23 | GAP 1.67/2.62/2.97 
soft25      | simple 108/44/30 w32/16/8 x3.1/2.2/2.0 m9 | builder 184/108/71 w54/50/38 x3.4/2.1/1.8 m19 | GAP 1.70/2.48/2.35 
c10L15h5    | simple 148/103/88 w48/44/40 x3.0/2.0/1.8 m6 | builder 186/142/125 w64/73/76 x2.9/1.9/1.6 m7 | GAP 1.26/1.38/1.43 
c5L10       | simple 109/90/80 w54/48/44 x1.9/1.5/1.4 m4 | builder 125/105/97 w64/67/64 x1.9/1.5/1.4 m3 | GAP 1.15/1.17/1.21 
c8L20h1     | simple 130/102/94 w45/46/46 x2.8/1.9/1.6 m5 | builder 165/131/120 w64/75/79 x2.6/1.7/1.5 m6 | GAP 1.27/1.29/1.27 
k5h1        | simple 106/88/83 w41/44/44 x2.4/1.7/1.4 m6 | builder 170/134/123 w65/76/80 x2.6/1.7/1.5 m12 | GAP 1.61/1.52/1.47 
c10rider    | rider0 198/157/129 w66/67/65 x3.0/2.2/1.8 m9 | random 124/84/60 w48/41/32 x2.5/2.0/1.8 m9 
c5L20h5     | simple 105/87/80 w48/47/44 x2.1/1.6/1.4 m4 | builder 127/105/97 w60/66/64 x2.0/1.5/1.4 m4 | GAP 1.20/1.21/1.21 
c5L20h5open | rider0 180/146/132 w58/64/67 x3.0/2.2/1.8 m20 | random 70/59/53 w29/32/32 x2.4/1.8/1.6 m7 
c5L25h5     | simple 105/83/70 w46/44/37 x2.2/1.6/1.4 m5 | builder 128/103/94 w59/63/62 x2.1/1.5/1.4 m5 | GAP 1.22/1.24/1.36 
c5L20h5open-rider10 | rider10 146/118/113 w58/59/61 x2.4/1.8/1.6 m12 | rider25 138/109/100 w58/58/56 x2.3/1.6/1.4 m10 
c5L35h1     | simple 87/72/70 w36/37/37 x2.3/1.7/1.4 m4 | builder 125/100/94 w54/60/62 x2.3/1.6/1.4 m5 | GAP 1.44/1.40/1.36 
c3L20h5     | simple 82/75/69 w44/41/36 x1.7/1.4/1.2 m3 | builder 98/88/80 w58/60/58 x1.6/1.3/1.2 m2 | GAP 1.19/1.17/1.17 
c4L15       | simple 96/79/73 w50/45/40 x1.8/1.4/1.3 m3 | builder 115/98/87 w61/62/58 x1.8/1.4/1.3 m3 | GAP 1.19/1.25/1.20 
c4L25h1o    | simple 88/79/79 w44/45/45 x1.9/1.4/1.3 m3 | builder 120/111/111 w58/70/77 x2.0/1.5/1.4 m4 | GAP 1.36/1.41/1.41 
c5L30h1o    | simple 100/83/80 w43/44/44 x2.3/1.6/1.4 m5 | builder 132/112/112 w58/70/76 x2.3/1.6/1.4 m5 | GAP 1.31/1.35/1.39 
c4L25h1o-r  | rider0 162/135/128 w56/62/66 x2.8/2.0/1.7 m14 | random 61/54/53 w26/34/38 x2.3/1.6/1.4 m6 
death20     | simple 161/78/54 w41/28/20 x3.8/2.4/2.1 m12 | builder 266/166/120 w65/64/58 x4.0/2.5/2.1 m23 | GAP 1.65/2.14/2.21 
death20-r   | rider0 343/195/127 w60/53/46 x5.7/3.6/2.7 m23 
ad-check    | patient0-x 268/170/135 w65/65/59 x4.1/2.6/2.3 m23 
ad-closed   | patient3-0 108/92/87 w51/58/60 x2.1/1.5/1.4 m6 | simpleride 82/74/70 w42/48/50 x1.9/1.5/1.3 m5 
ad-closed2  | patient0-0 112/95/87 w52/58/60 x2.1/1.6/1.4 m6 | patient3-x 112/98/91 w56/61/62 x1.9/1.4/1.3 m3 
ad-open     | patient3-0 161/134/134 w58/67/76 x2.8/2.0/1.7 m14 | simpleride 111/98/91 w46/56/60 x2.4/1.7/1.5 m13 
c4L25h1-cl-r | rider0 112/92/88 w50/52/53 x2.1/1.6/1.4 m6 | random 60/52/50 w26/34/35 x2.3/1.6/1.4 m6 
ad-open8    | patient3-m8 185/162/140 w53/62/70 x3.5/2.6/2.0 m33 | patient6-m15 216/180/163 w48/57/64 x4.5/3.2/2.5 m33 
ad-mul2     | patient3-0 142/114/120 w54/62/72 x2.6/1.8/1.6 m9 | patient6-m15 159/127/121 w44/53/58 x3.6/2.4/2.0 m14 
ad-by40     | patient3-0 138/124/120 w54/62/68 x2.5/2.0/1.7 m13 | patient6-m15 153/135/122 w42/51/56 x3.7/2.6/2.1 m17 
c4L25h1-closed | simple 88/79/79 w44/45/45 x1.9/1.4/1.3 m3 | builder 113/98/91 w56/62/63 x1.9/1.4/1.3 m3 | GAP 1.28/1.25/1.16 
ad-closedm15 | patient6-0 107/92/86 w50/58/60 x2.1/1.6/1.4 m6 | patient6-m15 90/75/71 w37/43/44 x2.4/1.7/1.5 m6 
ad-today    | patient6-m15 398/194/140 w40/40/34 x9.9/4.9/4.2 m42 | simpleride 188/90/54 w40/30/24 x4.7/2.9/2.1 m14 
ad-by60     | patient3-0 125/112/111 w52/60/66 x2.3/1.8/1.6 m9 | patient6-m15 194/148/134 w40/46/51 x4.9/3.2/2.6 m133 
by60        | simple 88/79/79 w44/45/45 x1.9/1.4/1.3 m3 | builder 113/102/96 w56/66/68 x1.9/1.5/1.3 m3 | GAP 1.28/1.30/1.22 
by60-r      | rider0 129/109/105 w52/56/58 x2.4/1.8/1.6 m9 | random 60/52/50 w26/34/35 x2.3/1.6/1.4 m6 
cap4only    | simple 106/90/85 w63/55/48 x1.6/1.4/1.3 m3 | builder 109/100/92 w69/70/66 x1.5/1.3/1.3 m2 | GAP 1.03/1.11/1.08 
c4L30h1     | simple 86/76/76 w42/42/42 x2.0/1.5/1.3 m4 | builder 113/97/90 w56/62/62 x2.0/1.4/1.3 m4 | GAP 1.32/1.27/1.18 
gap-even-start-simple,builder | simple 88/79/79 w44/45/45 x1.9/1.4/1.3 m3 | builder 113/97/91 w56/62/62 x1.9/1.4/1.3 m3 | GAP 1.28/1.24/1.16 
gap-even-start-random,rider0 | random 63/54/51 w28/34/36 x2.2/1.6/1.4 m6 | rider0 111/92/88 w50/52/54 x2.2/1.6/1.4 m6 
gap-breakaway-simple,builder | simple 88/79/79 w44/45/45 x1.9/1.4/1.3 m3 | builder 113/102/96 w56/65/67 x1.9/1.5/1.3 m3 | GAP 1.28/1.29/1.22 
gap-breakaway-random,rider0 | random 63/54/51 w28/34/36 x2.2/1.6/1.4 m6 | rider0 129/108/105 w52/56/58 x2.4/1.8/1.6 m9 
ad-F-brk    | patient3-0 125/108/109 w52/60/65 x2.3/1.8/1.6 m9 | patient6-m15 200/142/130 w40/45/50 x5.0/3.1/2.5 m133 
ad-F-even   | patient3-x 112/97/91 w56/61/62 x1.9/1.4/1.3 m3 | patient6-0 106/90/85 w50/57/59 x2.1/1.5/1.4 m6 
ad-F-even2  | patient6-m15 88/72/69 w36/42/42 x2.4/1.7/1.5 m6 | simpleride 82/74/70 w42/48/50 x1.9/1.5/1.3 m5 
sym44       | simple 134/106/97 w63/63/63 x2.0/1.5/1.3 m3 | builder 157/126/115 w78/80/80 x1.8/1.4/1.3 m3 | GAP 1.17/1.19/1.19 
sym8        | simple 107/94/91 w51/51/51 x1.9/1.5/1.3 m3 | builder 131/120/109 w64/72/73 x1.9/1.5/1.3 m5 | GAP 1.22/1.27/1.21 
sym45       | simple 113/86/77 w48/48/48 x2.2/1.6/1.4 m4 | builder 157/123/111 w73/74/74 x2.0/1.5/1.3 m4 | GAP 1.39/1.43/1.44 
sym8b45     | simple 104/89/84 w46/46/46 x2.1/1.5/1.4 m4 | builder 136/120/108 w64/70/72 x2.0/1.5/1.3 m5 | GAP 1.32/1.35/1.30
```

## Reproduce
Patches in `research/sims/variants/`: `gap-even-start`, `gap-breakaway`, `gap-knobs` (all mechanisms, off by default). Apply with `patch -p1` on a copy of v0.6.0 `index.html`; checked, each rebuilds its variant exactly.
```
node research/sims/batch.mjs --name x --game lab-kit/reports/variants/gap-even-start.html --players simple,builder --stakes 10,20,30 --runs 200 --seed 30001 --jobs 2
node research/sims/bots-adapted.mjs --name y --game lab-kit/reports/variants/gap-breakaway.html --players patient6-m15 --stakes 10,20,30 --runs 200 --seed 30001 --jobs 2
```
Both finalists pass `checks.mjs` 8 of 8 and 100 fuzz runs with no problems.

## Recommendations
| P | Change | Expected effect | How to verify | Ethical line |
| --- | --- | --- | --- | --- |
| P1 | Confirm both finalists and patient6-m15 on fresh seeds, 1,000+ runs | Settles the tail | tf-statistician | - |
| P2 | Use a Pot rise cap plus even start as the base | Gap near 1.3, flat stakes for casuals | as above | Fine: odds ignore wallet and history |
| P2 | Tune a fall limit with `behind` before building | Fewer busts | sym rows are the start | Better for players |

## For others
- tf-statistician: the "Pot also grows by a share of the spread" lever in `game-economy.md` points the wrong way.
- tf-designer: show "points to go", not a negative Lot.
- tf-skinner: is a 43% bust rate at stake 10 acceptable if runs are short (4.4 spins)?
