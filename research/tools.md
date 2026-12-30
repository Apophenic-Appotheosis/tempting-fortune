# Tool list

Which agent has which tool, where it runs and how to run it. The orchestrator keeps this current and reads it at every start.

**Tested** = run in the cloud session on 2026-12-23 with the result shown. Nothing here was tested on Aush's PC. Paths are from the repo root. `GD` = `skill-picks-20261220/ai-game-designer/plugins/game-designer/skills`.

## Agents
The first four specialists ran live from the orchestrating session on 2026-12-23 (skill gap study) through the Agent tool. They took 4 to 42 minutes each.

| Agent | File | Skill book | Owns | Start it for |
| --- | --- | --- | --- | --- |
| `tf-orchestrator` | `.claude/agents/tf-orchestrator.md` | `research-method` | `sources.md`, `assumptions.md`, `reports/`, this file | Any study; new evidence and tools (it was `tf-researcher`) |
| `tf-statistician` | `.claude/agents/tf-statistician.md` | `game-stats` | `math.md` | Any number about runs |
| `tf-economist` | `.claude/agents/tf-economist.md` | `coin-economy` | `game-economy.md`, `wallets.py` | Wallets, income, prices |
| `tf-skinner` | `.claude/agents/tf-skinner.md` | `reward-psychology` | `behavior.md`, `playtesting.md` | Loops, harm, playtests |
| `tf-theorist` | `.claude/agents/tf-theorist.md` | `exploit-hunting` | Exploit log | Best play, exploits |
| `tf-designer` | `.claude/agents/tf-designer.md` | `cabinet-design` | `design.md` | Screens, art, sound direction |

## Tools
| Agent | Tool | How to run | Needs | Tested |
| --- | --- | --- | --- | --- |
| All | Rule checks | `node lab-kit/lab/checks.mjs` | Node 20+ | Pass, 17 of 17 (v0.7.4) |
| Theorist | Bug hunter | `node lab-kit/lab/fuzz.mjs --runs 400` | Node | Pass, 22,200 moves, 0 problems |
| Statistician | Lab simulator | `node lab-kit/lab/sim.mjs --runs 300 ...` | Node | Works. Parallel runs in the same minute overwrite each other |
| Statistician | Stake study | `node lab-kit/lab/stakes.mjs` | Node | Not rerun today. Its "skilled" bot is weak; prefer `batch.mjs --perk` |
| Statistician, Theorist | Batch runner and fair bots | `node research/sims/batch.mjs --name x --runs 1000 --players simple,builder --stakes 10,20,30` | Node | Works, about 45,000 runs today |
| Statistician | Statistics | `python3 research/sims/stats.py summary\|compare\|wallet\|feel FILE` | Python 3 only | Self-test passes |
| Theorist, Statistician | Adapted skilled bots | `node research/sims/bots-adapted.mjs --name x --players patient6-m15 ...` | Node | Works. `stats.py` can't read its CSV (no `maxPot` column) |
| Statistician | Smaller decks: Pot and Lot with only the 1 to 10s or all the minors | `node research/sims/minor-decks.mjs --mode pot --decks suit,minor --arms A,B,C,D --runs 4000 --name minors-pot`, then `python3 research/sims/minor_decks.py lab-kit/reports/minors-*.csv` | Node, Python 3, numpy | Works (2026-12-25, v0.7.4). Needs `even.html` (a copy of `index.html`) and `each.html` (the same with `variants/old-deal.patch`) in `lab-kit/reports/variants/` |
| Theorist, Statistician | Planning bot `blind`, the toughest fair tester, and bots that remember the reels | Train, fit and play; the recipe is at the top of `research/sims/reel-memory.mjs`. Train again after every rule change | Node; Python 3 with numpy and scikit-learn | Works on v0.7.2 to v0.7.4 (2026-12-25) |
| Statistician | Shuffle luck | `node research/sims/luck.mjs --pick 2 ...` | Node | Works |
| Economist | Two-week wallets, current coin rules | `python3 research/sims/wallets.py --csv A.csv,B.csv --boot 30` (recipe in `coin-economy`) | Python 3, numpy | Works (2026-12-25). Its ledger balances, and the coin rules it uses were checked against v0.7.2 code |
| Economist | Wallets with a trinket store | `python3 research/sims/store.py --base A.csv --lucky B.csv --players coinsimple --coins 1 --prices 0,1,2,4 --runs 2 --days 60` | Python 3, numpy | Works (2026-12-25), used for `notes/2026-12-25-trinket-store-economist.md` |
| Economist | Coin ladder wallets, old rules with trinkets | `python3 research/sims/ladder.py --boot 30` | Python 3, numpy | Works; needs `lab-kit/reports/c2-*.csv` |
| Theorist | Rule variants | `patch -p1` a copy of `index.html` with `research/sims/variants/*.patch` | patch | Rebuild exactly |
| Theorist | Run tracer | `node research/sims/trace.mjs rider0 30 485` | Node | Works |
| Statistician | balance-sim 0.4.0 (MIT) | `node skill-picks-20261220/balance-sim/scripts/runner.mjs --adapter research/sims/balance-sim/adapter.mjs --runs 60 --personas random,smart --out lab-kit/reports/bs`, then `analyze.mjs` with `targets.json` | Node | Own tests 31 of 31; runs our game through the adapter. Judges win rate, not payout: second opinion only |
| Economist | Economy model (ai-game-designer 1.11.0, MIT) | `python3 GD/balance-economy/scripts/economy_sim.py config.json --out DIR` | Python 3; charts need matplotlib | Runs its example. No Tempting Fortune config yet |
| Skinner | Fun curve | `python3 GD/fun-curve/scripts/fun_curve.py beats.csv --out DIR --no-plot` | Python 3 | Works on a sample run |
| Skinner | Playtest report | `python3 GD/design-review/scripts/playtest_report.py log.csv --out DIR` | Python 3 | Runs its example. No real log yet |
| Skinner | Dark-pattern and playtest guides | Read `GD/design-review/references/` | – | Read |
| Skinner | make-it-fun (MIT) | Read `skill-picks-20261220/prithvi-gaming-stack/make-it-fun/SKILL.md` for its questions | – | Read. Interview style; saves outside the repo |
| Skinner | gamify | Don't use | – | For non-games; neutral on aggressive mechanics |
| Designer | Palette and pixel checks | `python3 GD/gdd-art-direction/scripts/palette_ramp.py`, `pixel_audit.py` | Python 3 | Self-tests 21 of 21 and 14 of 14; palette check run on our colours |
| Designer | Colour-blind check | `python3 research/sims/palette_cvd.py` | Python 3 | Works |
| Designer | pixelfx 0.3.1 (MIT) | Copy to `/tmp`, then `node tools/render.mjs ID --sheet` | Node, no install | Works. Skip `npm run gallery` (open on all interfaces) and the `pch` publisher |
| Designer | color-expert (CC BY 4.0) | Read `skill-picks-20261220/skill.color-expert/SKILL.md` | – | Read, no scripts to run |
| Designer | Tarot meanings (MIT) | Read `.../claude-tarot-skill/tarot-reflection/references/card_meanings.md` | – | Read; its deck script runs |
| Designer | Phone-size screenshots | Playwright at 390×844 on `index.html` | Playwright (cloud has it) | Works in the cloud. On a PC use a browser |
| Any | game-design-charts server (MIT) | `python3 skill-picks-20261220/ai-game-designer/plugins/game-design-charts/server/server.py` as an MCP server | Python 3, plugin on | Starts and lists its tools. Charts for pacing and gacha only; not needed |
| Orchestrator, Skinner, Designer | Web search and page reading | Built in | Internet | Works. PubMed was rate-limited |

No tool needs an account, a key or a paid service. Packs are read in place, so nothing has to be installed into `.claude`.

## PC only
| Tool | Notes |
| --- | --- |
| Qwen (local model) | Model and server not recorded yet. Can't be reached from the cloud. Good for bulk sorting, not for evidence or math |
| Plugins in `~/.claude` | Same packs. The repo copies are used instead |

## Missing
- **Human play data.** No logger in the game, no sessions recorded.
- matplotlib and Pillow aren't installed in the cloud. Optional; only for charts.
- One roster role still has no name.
