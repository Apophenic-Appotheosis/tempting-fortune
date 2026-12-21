# Research

Home of the Tempting Fortune research group: a set of skill-backed Claude Code agents and an orchestrator. Built in stages.

- `BRIEF.md`: what every agent reads first. The game, the ethical line, Aush's economy targets, decisions, the stake ideas waiting for numbers, and how to use the lab.
- `notes/`: working notes from agents.
- `reports/`: merged reports from the orchestrator.

## Agents

| Agent | Skill book | Status |
| --- | --- | --- |
| `tf-researcher` | `skill-building` (method for building books from sources) | Ready |
| Skinner box (behaviour and reward psychology) | reward psychology book, built by the researcher | Next |
| Game theorist (exploit finder) | exploit-hunting book | Next |
| Statistician | adapted spreadsheet skill + game stats | Waiting on Aush's plugin pick |
| Visual designer | existing plugin | Waiting on Aush's plugin pick |
| One more role | | To decide |
| Orchestrator | `/orchestra` skill in the main session | After the team exists |

## Using the researcher

Open Claude Code in the repo root and ask, for example:

> Use tf-researcher to build a skill book called reward-psychology for the Skinner box agent. It must cover reinforcement schedules, near misses, losses disguised as wins, anticipation and sound, and the UK Gambling Commission's 2021 slot design rules.

The book lands in `.claude/skills/reward-psychology/` with its sources and a changelog.

Numbers come from `lab-kit/` (Node 20+, no installs). Agents never edit `index.html`; they test ideas on copies in `lab-kit/reports/variants/`.
