---
name: skill-building
description: How the tf-researcher builds and updates a skill book for the Tempting Fortune agents from online source material. Use when creating a new skill book, adding sources to one, or checking a book's claims.
---

# Building a skill book

A skill book is a Claude Code skill (`.claude/skills/<book>/`) that gives one specialist agent its expertise. The agent reads the book; the book is only as good as its sources. Your job is to find the material, read it, and distill it into something an agent can act on during a Tempting Fortune study.

## Layout of a book

```
.claude/skills/<book>/
  SKILL.md            # under ~400 lines: principles, checklists, how to apply them to this game
  references/
    sources.md        # every source: full citation, link, tier, date read, one line on what it supports
    <topic>.md        # deeper notes per topic, loaded only when needed
  CHANGELOG.md        # one line per build: date, what was added, which sources
```

`SKILL.md` front matter: `name` (the folder name) and a `description` that says when the agent should use the book. The body is written for the agent, as instructions and checklists, not as an essay.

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
- Every claim in `SKILL.md` that says something works or harms points to a source in `sources.md`. Mark anything without one as *practice* or *opinion*.
- Note effect sizes and samples where they exist. A lab study with 40 students is not a casino.
- Where sources disagree, keep both and say which way the weight goes.
- Prefer recent work and replications. Note the year.
- Quote at most a sentence or two; write the rest in your own words.

## Turning sources into a book

1. Write down the questions the agent must answer in a Tempting Fortune study (the book's "Questions" section). Build towards those, not towards a literature review.
2. Collect 10–25 sources, mostly tier A and B. Log each in `sources.md` as you go.
3. Distill: principles (what is true), mechanisms (why), patterns (how designers use it), red lines (what crosses into harm), and measurements (how to check it in the lab or a playtest).
4. Map to the game: for each principle, one line on where it shows up in Tempting Fortune today (Lot vs Pot, the stop decision, the 20-spin clock, Moon tokens, the jackpot, celebrations). Read `research/BRIEF.md` and `index.html` for this.
5. Write checklists the agent can run against a build or a design idea.
6. Add a CHANGELOG line.

## The ethical line

Every book carries the brief's ethical line (compelling, not predatory). A book that teaches reward techniques also teaches where each one becomes harmful, with sources, so the agent can tell the difference.

## When you are done

Reply with: the book's path, how many sources by tier, the three most useful findings, and what you could not find. Don't edit any other book or any game file.
