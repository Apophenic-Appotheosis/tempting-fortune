# Behaviour and player harm · Tempting Fortune

Dossier 5 of 6. Owner: `tf-skinner`. Full citations and limits: `sources.md`.

## Guardrails (agreed)
The ethical line in `assumptions.md`. No hidden personalised odds and no wallet-responsive tricks. Use fixed, visible rules, player-chosen difficulty or cosmetic variety.

## Evidence by risk
| Risk | Findings (setting, sample) | Confidence | What it means here |
| --- | --- | --- | --- |
| **Near misses** | A review plus three experiments found no reliable effect on persistence (pigeons; 178 students, simulated: p = .148) (Pisklak 2019). In 132 casino-recruited gamblers on a simulator, some near misses did raise arousal and press force, and about 16% thought they reflected skill (Dixon 2017). | Medium: arousal yes, longer play not shown | Don't build near misses to hook players: it's deceptive and the pay-off is doubtful. The `near()` rows show true reel order. Keep them plain, with no "so close!" |
| **Losses disguised as wins** | Skin response to a payout below the stake matched real wins (40 novices, real machine, house money) (Dixon 2010). Negative sounds made players treat them more like losses (73 and 70 students, simulator) (Scarfe 2020). UK rules ban win-style celebration at or below the stake (RTS 14F). | High | v0.6.0 wording is right ("Take back 7 of 10"). Keep sound, light and haptics off for these. They happen in 5 / 9 / 13% of `simple` runs at stakes 10 / 20 / 30 |
| **Reward schedule** | Gambling pays on a random-ratio schedule. Lower reward rate and slower pace both led to *longer* play once rewards stopped (122 people, simulated) (James 2016). | Medium | Rare wins make play persist. A 1-in-3 win rate is a design choice with a cost, so pair it with a natural end and a visible net result |
| **Loss-chasing** | In 2,713 real online players and 10.4 million rounds, people quit more after a loss and raised stakes more after a **win**. They did play faster after a loss (Chen 2022, one game). | Medium | Watch the moment after a big win as well as after a loss. Never preselect a higher stake; leave a beat before the next run |
| **Sound** | With sound on, 96 gamblers were more aroused, 72.5% preferred it, and they overestimated wins (36 vs 33; real 28) (Dixon 2013). | High for the direction | Sound is the biggest missing piece of fun (the build is silent) and the biggest risk. Scale it to **net** gain |
| **Illusion of control** | 13.6% believed a stop button changed wins; belief tracked problem-gambling scores, r = .24 (Dixon 2017). | Medium | **Old Scratcher breaks our own rule**: `scratch(n)` rolls the winning ticket *after* the pick, so the choice does nothing. Label it "1 in 6 chance", or set the ticket before the pick |
| **Pace** | UK: 2.5 s minimum per slot cycle, release and press again, no turbo or slam-stop (RTS 14D, 14E); every game cycle needs its own action (RTS 8A). | Rule, not effect size | We aren't bound by it. A 1.2–1.8 s reveal plus card play passes 2.5 s in practice; a spin-only player could beat it, so add a floor |
| **Free play leading to real gambling** | 26 of 99 US social-casino players had gambled online for money 6 months later. Buying micro-transactions was the only predictor, OR 8.2 (1.9–34) (Kim 2014). Heavy drop-out, no control group. | Low–medium | Supports staying purchase-free. No links or ads for real gambling; adults only |
| **Excessive play** | No direct study read yet. | Gap | Show session time and net result; the 20-spin run is a natural stop |
| **Youth exposure** | Free-play exposure study (PubMed 25023183) could not be opened on 2026-12-23. | Gap | Assume adults; confirm with Aush |

## What makes it fun without the tricks
- **Competence and autonomy** predict enjoyment and wanting to play again, across four studies of different games ([Ryan, Rigby & Przybylski 2006](https://www.rochester.edu/news/printable.php?id=2719), press summary read). The game's skill gap is large (`math.md`), but nothing tells the player that kept cards are what close the gap. Teaching that is the best "stickiness" lever we have, and it's honest.
- **Real suspense**: the stop decision, the Death clock and Last call are true uncertainty. Spend the drama there.
- **Rare, true spectacle**: 343 and the Death runs (prizes near 2,000) are real, so celebrate them fully.

## Reward map (v0.6.0)
| Reward | Schedule | Honest? |
| --- | --- | --- |
| Cash-out offer | Variable, shaped by skill | Yes |
| Moon tokens | 1 on hanging, then every 4 spins for 3 phases | Yes; also pays on a bust |
| Wheel, World | Random roll | Yes |
| Old Scratcher | 1 in 6, dressed as a choice | **No** |
| Daily credit | Fixed, once a day, no streak | Yes |
| Rescue | Whenever broke, no offer screen | Yes |
| Jackpot 343 | Extremely rare | Yes; say how rare in the rules |

## Log
- 2026-12-23: filled from 12 opened sources and code reading.
