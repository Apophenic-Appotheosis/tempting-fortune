---
name: research-method
description: How the Tempting Fortune researcher finds, grades and records sources and keeps the six living dossiers in research/dossiers/ current. Use when adding evidence, simulation results or decisions to a dossier, or when turning dossiers into phase 2 skill books.
---

# Research method

The researcher's output lives in files, not chat. Six living dossiers in `research/dossiers/` (assumptions, math, game-economy, design, behavior, playtesting) plus `sources.md`. They seed the phase 2 subagents, so write them for an agent to act on: principles, numbers, checklists and open questions, not essays.

## Sources

Rank every source by tier and say the tier in `sources.md`.

| Tier | What | Use |
| --- | --- | --- |
| A | Peer-reviewed studies, meta-analyses, regulator rules and guidance (e.g. the UK Gambling Commission), standards bodies | Claims about effects and rules |
| B | Books by researchers, textbooks, conference talks by practitioners with data (GDC), official docs | Methods and frameworks |
| C | Practitioner blogs, postmortems, design essays | Examples and vocabulary only |
| D | Forums, marketing, AI-written summaries | Leads to find a better source; never cited for a claim |

Rules:
- Read the source itself (abstract, method and results at least), not a summary of it. Say when you could only read an abstract.
- Every claim in a dossier that says something works or harms points to a source in `sources.md`. Mark anything without one as *practice* or *opinion*.
- Note effect sizes and samples where they exist. A lab study with 40 students is not a casino.
- Where sources disagree, keep both and say which way the weight goes.
- Prefer recent work and replications. Note the year.
- Quote at most a sentence or two; write the rest in your own words.
- Mark a paywalled source you could only read the abstract of as **abstract only**.
- Record the setting of each study: simulated or real-money, adult or underage sample, experimental or observational. Don't read correlation as causation.

## Updating a dossier

1. Find the right dossier for the lane (Math, Game Economy, Design, Behavior, Playtesting; `assumptions.md` for rules, audience, platform, glossary and unknowns).
2. Add the finding where it belongs, with its source inline and a row in `sources.md`.
3. Label every number: *known* (code, Aush, lab output with command, runs, seeds and build) or *example / estimate*.
4. Where sources or results conflict, keep both and say which way the weight goes.
5. Move anything that's now settled out of "Open unknowns" in `assumptions.md`.
6. Add one line at the bottom of the dossier: date, what changed, why.

## Simulations

- Real-rule simulations come from the Node lab in `lab-kit/` (it runs the game's own code). Python in `research/sims/` analyses the lab's CSV and JSON output and does pure-math Monte Carlo, intervals and graphs.
- Every result goes in `math.md` or `game-economy.md` with assumptions, runs, uncertainty, seed and build, and the script that made it.
- Don't use unverified third-party web calculators.

## Phase 2 handoff

When a dossier is complete, it becomes the starting skill book for its subagent (`.claude/skills/<lane>/SKILL.md`, with `references/` holding the dossier's detail and sources). The toolkit in `math.md` and `research/sims/` (scripts, required Python packages and how to run them on lab output) is the handoff to the statistician.
