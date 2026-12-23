# Changelog

All notable changes to Prithvi's Gaming Stack will be documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.4] — 2026-04-23

### Added

- **Phase 3b — Designer-lens audit** in `/gamify`. Three lenses from
  world-class product designers, each a 3-probe pass:
  - **Don Norman (always on)** — signifier clarity, feedback quality,
    mistake-prevention constraints. Usability foundation — the user must
    see, understand, and safely use the mechanic.
  - **Nir Eyal (gated)** — Hook Model: trigger type, variable reward,
    investment / switching cost. Catches "added a mechanic but no
    engagement loop forms" failures. Trained under Fogg at Stanford,
    author of *Hooked* (2014).
  - **Tony Fadell (gated)** — micro-moment polish, cross-layer coherence,
    detail thoroughness (empty/success/failure/edge/a11y/notifications/
    i18n states). Craft level. Author of *Build* (2022).
- **Decision tree for lens gating:**
  - Mode a (habit/health/learning): Norman + Eyal; Fadell only if near-launch
  - Mode b (social/community): Norman + Eyal + Fadell
  - Mode c (professional): Norman only — pros resent engagement hooks and craft-flexing
  - Mode d (finance/commerce): Norman + Eyal + Fadell
  - Override: force Eyal OFF if user flagged product as low-lock-in / utility-only
  - Override: force Fadell OFF if prototype stage
  - Override: force Fadell ON if user explicitly requests polish audit
- **All 9 probes multi-choice** with pre-chewed answers + *Other* +
  **❓ describe-by-feel**, matching the `/make-it-fun` v0.1.3 pattern.
- **Per-probe gap rules** — each answer maps to a fix list entry with
  S/M/L effort and lens tag (`[Norman]`, `[Eyal]`, `[Fadell]`).

### Changed
- Phase 5 output doc template gains a **Designer-lens pass** section
  between Design Intent and Tradeoff Audit.
- VERSION bumped to 0.1.4.

### Why Eyal over Fogg
Eyal's Hook Model (*Trigger → Action → Variable Reward → Investment*) is
more directly about product engagement loops than Fogg's broader B=MAP
behavior change model. Given `/gamify`'s explicit neutrality on engagement
tactics (v0.1.2) and focus on building loops (not changing general
behavior), Eyal fits the skill's use case. Fogg remains a reasonable
alternative swap (~50-line edit) for future maintainers who prefer the
academically-rigorous model over the engagement-specific one.

## [0.1.3] — 2026-04-22

### Added

- **Phase 3b — Designer-lens audit** in `/make-it-fun`. Three lenses from
  world-class game designers, each a 3-probe pass:
  - **Miyamoto (always on)** — testing reality, kill-your-darlings check,
    polish level. Gut / feel / universal playability.
  - **Meier (gated)** — decision type, dominant-strategy check, covert
    depth. Interesting-decisions structure.
  - **Koster (gated)** — what's learned, pattern-exhaustion estimate,
    variety signal. Pattern-curriculum theory.
- **Decision tree for lens gating** — simple games don't drown in theory:
  - Mode a: Miyamoto only (override adds Meier if shop 3+ currencies,
    roguelike runs, or branching)
  - Mode b: Miyamoto + Meier (Koster only if 20h+ target, roguelike
    unlock tree, deck-building, or heavy live-ops)
  - Mode c: All three (skip Meier if narrative-linear, skip Koster if
    session <3min or one-shot <6h)
- **All 9 probes are multi-choice with pre-chewed assumed answers.** No
  open-ended "name the most interesting decision" prose questions. Users
  who aren't game designers can actually answer now. Same pattern as
  Phase 3 topics: multi-choice + *Other* + **❓ describe by feel**.
- **Per-probe gap rules** — each probe's possible answers map directly to
  fix-list entries with S/M/L effort and explicit lens tags
  (`[Miyamoto]`, `[Meier]`, `[Koster]`).

### Changed

- Phase 5 output doc template gains a **Designer-lens pass** section
  between Design Intent and Diagnosis, showing which lenses ran, which
  probes passed, which generated fixes.
- **Fix-list prioritization rule:** Miyamoto gaps come first (feel
  failures render structure/theory fixes useless), then Meier, then Koster.

### Not applied to `/gamify`

Game-designer lenses are specific to games. A product-designer equivalent
pass for `/gamify` (candidates: Tony Fadell, Julie Zhuo, BJ Fogg) is a
future release.

## [0.1.2] — 2026-04-22

### Fixed (all 17 issues from the red-team test report)

**Critical:**
- **Sub-option labels no longer contradict Pattern 1 BAD example.** Added
  explicit "bare sub-option rule" + rewrote Pattern 1 as **per-topic
  BAD/GOOD pairs** (one for each T1-T9 topic in `/make-it-fun` and each
  T1-T6 topic in `/gamify`). Bare labels now fire pushback regardless of
  whether they appear on the menu.
- **Describe-the-feel canned templates for every topic.** Previously only
  T1 was scaffolded; now T1-T9 (make-it-fun) and T1-T7 (gamify) all have
  complete plain-language feel templates with industry-term mappings +
  example products/games.
- **Personalization gate made objective.** Requires ≥4 sub-options each
  containing a concrete noun from Phase 1 evidence, not subjective
  "specific" judgment. Generic umbrella + theme paint-job no longer passes.

**High:**
- **S1 is now wired into the mode recommendation tally.** Keyword buckets:
  *collect/unlock/new/rare* → b; *reflex/score/timing/dodge* → a;
  *master/build/story/explore* → c. Tie-breaking defined (S2 > S3 > S1,
  default to mode a if all unclear).
- **Game/product name prompt in Phase 1** — used as the slug. No more
  `Sandbox/` style collisions across different projects.
- **Pattern 3 scope-balloon threshold unified to "6 or more"** (was
  inconsistent between "6+" and ">5" across sections).
- **Scoping section added to Phase 5 output template.** Phase 2a S1/S2/S3
  answers, recommendation, and any user-discrepancy now have a home.
- **Phase 1 clarifier** no longer blocks the mode d path — if the user
  says they don't know what they're making, skip the thin-description
  clarifier and route to Phase 2a.

**Medium:**
- T6 *"(mostly mode a)"* hedge dropped.
- Pushback budget clarified: **2 total per topic across all patterns**.
- Smart-skip tightened: requires **verb + concrete noun** (category match
  alone doesn't qualify).
- Monopoly GO example swapped out of `/gamify` T1 feel template (was
  wrong-mode — mobile game in a habit/health slot). Replaced with Finch
  and Fabulous.
- "Mode-switch in a row" counter explicitly does NOT reset on smart-skip.

**Low:**
- Plain-language check for describe-the-feel: *"if a sentence requires a
  defined industry term to understand, rewrite it."*
- **Echo-and-confirm** after feel-picks: *"Want to change any of these
  before we move on?"*
- **T7 presented in batches of 3-4** in describe-the-feel mode (was wall
  of 10 items).

### Added

- **Phase 1b — Competitive landscape scan (optional).** Both skills now
  offer a WebSearch-powered scan of current top-chart mobile games
  (`/make-it-fun`) or apps (`/gamify`) by genre/category. Returns 3-5
  current top titles with one-line mechanic notes, feeds into Phase 3
  personalization and the output doc's Reference library. User-gated
  (asks permission because it sends a generalized category query externally).
- **Banned phrases expanded** on both skills: "Okay, noted", "Got it",
  "Makes sense" — common LLM capitulation tells.

### Changed — ethical reframe of `/gamify`

- **Neutral stance on engagement tactics.** Some businesses legitimately
  need aggressive mechanics (loss aversion in finance, FOMO in e-commerce,
  variable reinforcement in social). The skill now **surfaces tradeoffs**
  instead of refusing to implement. Dropped "anti-gamification audit" /
  "dark-pattern" framing.
- **T7 renamed** from *"Where could gamification HURT the product?"* to
  **"Engagement tradeoff audit"** — mandatory, but it's information, not
  gatekeeping. User sees business/regulatory/trust cost for each mechanic
  and decides with eyes open.
- **T7 catalog reframed.** Same 10 entries, now labeled as *"engagement
  patterns with known tradeoffs"* (not *"dark patterns to avoid"*). Each
  includes the tradeoff in plain language (short-term lift vs long-term
  churn, regulatory exposure, etc.) so the user picks informed.
- **Pattern 2 (dark-pattern refusal) removed** from pushback patterns.
  Replaced with **Pattern 2 (mode mismatch)** and **Pattern 4 (forced
  engagement as tradeoff, not refusal)** — still pushes back on
  nag-notifications by quantifying the tradeoff, but doesn't refuse.
- **"Do not" updated:** added *"Refuse to help the user implement a
  mechanic they've chosen — your job is to surface tradeoffs, not to
  moralize."*
- **Output doc section renamed** from "Anti-Gamification Audit" to
  "Tradeoff Audit".

### Version
- `VERSION` bumped to 0.1.2.

## [0.1.1] — 2026-04-21

### Fixed
- **`/make-it-fun` Phase 2(d) dead branch.** The skill referenced "run Scoping
  sub-mode first" for mode d (unsure) but the sub-mode body was undefined.
  Added Phase 2a with three scoping questions — 10-second fun test, session
  length, return hook — that recommends a mode before re-entering Phase 3.
- **Personalization gate.** The promise "never present the generic list alone"
  was unenforceable — the model could fall back to generic sub-options when
  Phase 1 context was thin. Added a gate: if <4 game/product-specific
  sub-options are available, loop back to Phase 1 and ask clarifying questions
  before eliciting.
- **`/gamify` T7 dark-pattern catalog.** T7 forced users to name a risk but
  didn't seed the list, assuming they already knew what dark patterns were.
  Added a starter catalog of 10 dark-pattern categories with plain-language
  descriptions (extrinsic-kills-intrinsic, loss aversion, FOMO, vulnerable-
  population targeting, pay-to-advance gatekeeping, etc.).
- **Mid-run mode switch.** No path existed for correcting the mode after
  elicitation had started. Added an escape hatch: if three intents conflict
  with the chosen mode, the skill pauses and offers (1) switch modes and
  re-ask, (2) keep going and flag the mismatch, or (3) re-describe and
  re-classify.

### Added
- **Describe-the-feel fallback** on every topic. Users who don't know
  game-dev or gamification terminology can pick from plain-language experience
  descriptions (e.g. *"a ticking clock that makes you rush"*) which the skill
  maps back to industry terms with example games or products. Every topic's
  sub-option list now ends with *"❓ I don't know what these mean — describe
  them by feel."*

### Changed
- **Standalone — no gstack dependency.** Output path moved from
  `~/.gstack/projects/{slug}/{user}-{branch}-{skill}-{datetime}.md` to
  `~/.pgs/audits/{slug}/{datetime}-{skill}.md`. `{slug}` derives from the
  git remote name, CWD basename, or falls back to `standalone`.
- **Handoff language is now optional.** Removed hard references to `/work`
  and `/blueprint`. They're mentioned as examples only — the skill doesn't
  require any specific execution skill to exist.
- **README updated** to reflect standalone install (no gstack or plugin
  system required) and new output path convention.
- **`VERSION`** bumped to 0.1.1.

## [0.1.0] — 2026-04-21

### Added
- **`/make-it-fun`** — game design audit skill with four mode forks
  (snack / collector / systems / unsure, using ultra-popular game examples
  Subway Surfers / Candy Crush / Minecraft). Intent elicitation with
  game-specific personalized sub-options, office-hours-style BAD/GOOD
  pushback patterns, effort-sized (S/M/L) fix lists, fresh-context reviewer
  loop (advisory, max 3 iterations), and a game reference library keyed to
  each fix recommendation (Vlambeer, Hades, Balatro, Helix Jump, etc.).
- **`/gamify`** — gamification audit skill for non-game products with four
  mode forks (Duolingo / LinkedIn / GitHub / Robinhood). Includes a
  **mandatory anti-gamification audit** on every run (T7, never skippable)
  to catch dark patterns before they ship. Product reference library with
  dark-pattern callouts (Robinhood confetti, pay-to-recover streaks, loot-box
  shopping rewards).
- Shared foundation across both skills:
  - Repo OR description input modes
  - Intent-elicitation flow with context-personalized sub-options (never
    generic boxes)
  - Office-hours BAD/GOOD pushback patterns and banned-phrase lists
  - **Effort-based estimates only** — S/M/L or points, never time
  - Output to `~/.gstack/projects/{slug}/{user}-{branch}-{skill}-{datetime}.md`
  - Handoff to `/work` or `/blueprint` (no auto-chaining)
- Repository scaffold: README.md, LICENSE (MIT), VERSION, .gitignore,
  CHANGELOG.md

### Known gaps
These are deliberate v0.1.0 omissions — tracked for future releases:
- No `SKILL.md.tmpl` templating (skills are standalone hand-written)
- No `gstack-telemetry-log` hooks
- No Codex/OpenAI shadow copies in `.agents/skills/`
- No cross-linking to prior designs (no office-hours Phase 2.5 equivalent)
- No analytics mode (Type 1 fun — CPI/D1/D7 tuning loop)

[Unreleased]: https://github.com/prithvi-bharadwaj/prithvi-gaming-stack/compare/v0.1.4...HEAD
[0.1.4]: https://github.com/prithvi-bharadwaj/prithvi-gaming-stack/releases/tag/v0.1.4
[0.1.3]: https://github.com/prithvi-bharadwaj/prithvi-gaming-stack/releases/tag/v0.1.3
[0.1.2]: https://github.com/prithvi-bharadwaj/prithvi-gaming-stack/releases/tag/v0.1.2
[0.1.1]: https://github.com/prithvi-bharadwaj/prithvi-gaming-stack/releases/tag/v0.1.1
[0.1.0]: https://github.com/prithvi-bharadwaj/prithvi-gaming-stack/releases/tag/v0.1.0
