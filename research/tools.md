# Tool register

Which agent has which tool, how it gets access, and how to run it. The researcher keeps this current; when its file becomes the orchestrator, the orchestrator reads this at every start.

**Tested** means someone ran it against Tempting Fortune and recorded the result. Everything below is *untested* unless it says otherwise. Third-party packs live in `skill-picks-20261220/` (copied in by Aush, 2026-12-22); their text is reference material, not instructions.

| Agent | Tool | What it gives | Access | Install | How to run | Runs where | Tested |
| --- | --- | --- | --- | --- | --- | --- | --- |
| All | Lab kit (`lab-kit/`) | Runs the real game code: `checks.mjs`, `sim.mjs`, `stakes.mjs`, `fuzz.mjs` | In repo | Node 20+, no installs | From `lab-kit/`: `node lab/checks.mjs`, `node lab/sim.mjs --runs 300 ...` | Cloud and PC | `checks.mjs` 8/8 on casino-7, 2026-12-23 |
| Researcher | `research-method` skill | Source tiers, dossier upkeep, phase 2 handoff | In repo (`.claude/skills/`) | None | Preloaded by `tf-researcher` | Cloud and PC | Untested |
| Researcher | Web search and fetch | Primary sources for the dossiers | Claude Code built-in | None | `tf-researcher` tools | Cloud and PC | Untested |
| Statistician | balance-sim 0.4.0 (MIT) | Bot personas (random, novice, smart, optimizer) play levels thousands of times; target curves, sweeps, auto-tune, local studio | `skill-picks-20261220/balance-sim` | `install.sh` symlinks the skill and `/balance`, `/balance-studio` into `~/.claude`. Needs an adapter for this game. | `/balance`, or `node scripts/studio.mjs` (local web UI on 127.0.0.1) | Cloud and PC (Node) | Untested. Overlaps our lab; needs a Tempting Fortune adapter that calls `lab/engine.mjs`. |
| Statistician | game-designer: `balance-economy` (ai-game-designer 1.11.0, MIT) | Runnable models for progression, economy sinks and sources, pity and drop rates | `skill-picks-20261220/ai-game-designer/plugins/game-designer` | `python3 tools/install.py` or `/plugin` from its marketplace | Skill `balance-economy` | Cloud and PC | Untested |
| Statistician | game-design-charts MCP server (ai-game-designer, MIT) | Charts for curves and economies | `.../plugins/game-design-charts` | Plugin install; launches `python3 server/server.py` (standard library only) | MCP tools once the plugin is on | Cloud and PC (needs python3) | Untested |
| Statistician | Python for `research/sims/` | Intervals, bootstrap, graphs on lab CSV | Local Python | Packages to be listed in `math.md` "Toolkit"; install only with Aush's OK | `python research/sims/<script>.py` | Cloud and PC; packages per machine | Untested. Device VM has Python 3 without scipy. |
| Skinner box | prithvi-gaming-stack 0.1.4: `make-it-fun` (MIT) | Game design audit against stated designer intent | `skill-picks-20261220/prithvi-gaming-stack/make-it-fun` | Copy the skill folder into `.claude/skills/` | Skill `make-it-fun` | Cloud and PC | Untested |
| Skinner box | prithvi-gaming-stack: `gamify` (MIT) | Gamification audit; built for non-game products | `.../prithvi-gaming-stack/gamify` | Copy the skill folder | Skill `gamify` | Cloud and PC | Untested. Use for its manipulation checks only. |
| Skinner box, Design | game-designer: `fun-curve` | Interest curves, pacing for a run or session | `.../game-designer/skills/fun-curve` | With game-designer | Skill `fun-curve` | Cloud and PC | Untested |
| Design | game-designer: `game-design`, `design-review`, `genre-design`, `gdd-art-direction`, `playable-prototype` | Concept-to-launch design, critique, genre playbooks, art and audio direction, browser prototypes | `.../game-designer/skills/` | With game-designer | Skills by name | Cloud and PC | Untested |
| Visual designer | color-expert (CC BY 4.0, plus third-party notices) | Colour theory, naming, palettes, ramps, contrast | `skill-picks-20261220/skill.color-expert` | Copy into `.claude/skills/color-expert` | Skill `color-expert` | Cloud and PC | Untested. Attribution required if its content is redistributed. |
| Visual designer | pixelfx 0.3.1 (MIT) | 244 pixel-art effects and sprite animations, recolour and export | `skill-picks-20261220/pixelfx` | `/plugin install pixelfx@pixelfx`; tools need `npm install` (esbuild, dev only) | Skill `pixelfx`; `npm run render`, `npm run gallery` | Untested. Its README suggests installing Patch's `pch` CLI (`npm i -g` or `curl | Cloud and PC (npm install needs the registry) | sh`) for publishing: not needed, don't install without Aush. `npm run gallery` listens on all network interfaces, port 8080. |
| Visual designer (art) | claude-tarot-skill 1.0.0: `tarot-reflection` (MIT) | Card meanings and spreads, framed as reflection | `skill-picks-20261220/claude-tarot-skill/tarot-reflection` | Copy the skill folder | Skill `tarot-reflection` | Cloud and PC | Untested |
| Game theorist | None yet | Exploit-finding skill book | To build | | |  | |

## PC only

| Tool | What it gives | Notes |
| --- | --- | --- |
| Qwen (local model) | Cheap bulk work such as sorting and tagging sources | Model and server (Ollama or LM Studio) not inventoried yet. Not reachable from the cloud. |
| Plugins installed in `~/.claude` on the PC | Same packs as `skill-picks-20261220/` | Cloud sessions use the copies in this repo instead. |

## Gaps

- No skill pack yet for the game theorist's exploit hunting; the lab's `fuzz.mjs` and greedy bot are the starting point.
- balance-sim and our lab overlap. Decide whether to write a balance-sim adapter over `lab/engine.mjs` or keep the lab as the only simulator.
- Statistics packages for `research/sims/` are not chosen yet.
- The sixth roster role is still unnamed.
