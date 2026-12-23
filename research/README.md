# Research

The Tempting Fortune research group, built in two phases.

**Phase 1 (now):** `tf-researcher` (`.claude/agents/tf-researcher.md`) builds a verified knowledge base in six living dossiers across five lanes, and the simulation toolkit the statistician will inherit. Its method is the `research-method` skill.

**Phase 2 (later):** an orchestrator routes work to specialist subagents seeded from the dossiers. Start with three merged lanes and split to five only if needed:

| Agent | Lanes | Dossiers |
| --- | --- | --- |
| `tf-statistician` | Math + Game Economy | `math.md`, `game-economy.md` |
| `tf-skinner` | Behavior + Playtesting | `behavior.md`, `playtesting.md` |
| `tf-designer` | Design | `design.md` |
| `tf-theorist` | Strategy and exploits | Exploit log in the `exploit-hunting` skill |

All four are built (2026-12-23). One role is still to name. The orchestrator doesn't exist yet: `tf-researcher` will be changed into it.

## Folders

- `tools.md`: the tool register (agent, tool, access, install, how to run, tested). The orchestrator reads it at every start.
- `dossiers/`: `assumptions.md` (read first), `math.md`, `game-economy.md`, `design.md`, `behavior.md`, `playtesting.md`, `sources.md`.
- `sims/`: batch runner, research bots, statistics, run tracer, palette check.
- `notes/`, `reports/`: working notes and merged reports.

## Using the researcher

Open Claude Code in the repo root and ask, for example:

> Use tf-researcher on the Behavior lane: fill behavior.md on near misses and losses disguised as wins, starting from the three seed sources.

Numbers about the real rules come from `lab-kit/` (Node 20+). Nobody edits `index.html` for research; ideas are tested on copies in `lab-kit/reports/variants/`.
