# Research

The Tempting Fortune team. `tf-orchestrator` (`.claude/agents/tf-orchestrator.md`) runs it: it frames a study, briefs the specialists, checks their numbers and writes the report. It grew out of the researcher and still does the research.

| Agent | Lanes | Dossiers |
| --- | --- | --- |
| `tf-statistician` | Math of runs | `math.md` |
| `tf-economist` | Coins over days and weeks | `game-economy.md` |
| `tf-skinner` | Behavior + Playtesting | `behavior.md`, `playtesting.md` |
| `tf-designer` | Design | `design.md` |
| `tf-theorist` | Strategy and exploits | Exploit log in the `exploit-hunting` skill |

One role is still to name.

## Folders

- `tools.md`: the tool register (agent, tool, access, install, how to run, tested). The orchestrator reads it at every start.
- `dossiers/`: `assumptions.md` (read first), `math.md`, `game-economy.md`, `design.md`, `behavior.md`, `playtesting.md`, `sources.md`.
- `sims/variants/`: rule changes under test, as patches to a copy of the game.
- `sims/`: batch runner, research bots, statistics, run tracer, palette check.
- `notes/`, `reports/`: working notes and merged reports.

## Using the team

Open Claude Code in the repo root and ask, for example:

> `claude --agent tf-orchestrator` then: "Which stake ideas get skilled and casual players closer? Don't change the game."

Numbers about the real rules come from `lab-kit/` (Node 20+). Nobody edits `index.html` for research; ideas are tested on copies in `lab-kit/reports/variants/`.
