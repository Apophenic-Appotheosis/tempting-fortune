# Research

The Tempting Fortune research group, built in two phases.

**Phase 1 (now):** `tf-researcher` (`.claude/agents/tf-researcher.md`) builds a verified knowledge base in six living dossiers across five lanes, and the simulation toolkit the statistician will inherit. Its method is the `research-method` skill.

**Phase 2 (later):** an orchestrator routes work to specialist subagents seeded from the dossiers. Start with three merged lanes and split to five only if needed:

| Phase 2 subagent | Lanes | Seeded from |
| --- | --- | --- |
| Statistician | Math + Game Economy | `math.md`, `game-economy.md`, `research/sims/` toolkit |
| Skinner box | Behavior + Playtesting | `behavior.md`, `playtesting.md` |
| Visual designer (Aush's plugin) | Design | `design.md` |

Also on the roster: a game theorist with an exploit-finding skill book, and one role still to name.

## Folders

- `tools.md`: the tool register (agent, tool, access, install, how to run, tested). The orchestrator reads it at every start.
- `dossiers/`: `assumptions.md` (read first), `math.md`, `game-economy.md`, `design.md`, `behavior.md`, `playtesting.md`, `sources.md`.
- `sims/`: Python analysis and Monte Carlo scripts.
- `notes/`, `reports/`: working notes and merged reports.

## Using the researcher

Open Claude Code in the repo root and ask, for example:

> Use tf-researcher on the Behavior lane: fill behavior.md on near misses and losses disguised as wins, starting from the three seed sources.

Numbers about the real rules come from `lab-kit/` (Node 20+). Nobody edits `index.html` for research; ideas are tested on copies in `lab-kit/reports/variants/`.
