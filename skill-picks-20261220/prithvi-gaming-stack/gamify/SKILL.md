---
name: gamify
description: Gamification audit for non-game products — elicits designer intent per topic, diagnoses the gap vs. current product (repo or description), outputs an effort-sized (S/M/L) fix list with references to products that did each mechanic well and current top-chart apps in the category. Use when asked to "gamify", "gamify this", "add game mechanics", "make this habit-forming", or "add engagement loops". For non-game products only (fitness, learning, productivity, social, finance, dev tools). For actual games use /make-it-fun instead. Four product forks with ultra-popular examples (Duolingo / LinkedIn / GitHub / Robinhood). Includes mandatory tradeoff audit — surfaces the business, regulatory, and trust costs of each engagement mechanic so you can pick with eyes open. **Neutral on engagement tactics:** some businesses legitimately need aggressive mechanics; the skill informs, it doesn't moralize. Includes optional competitive landscape scan via web search for current top-chart context. Standalone — no dependencies on other skill systems.
---

# /gamify

Gamification audit for non-game products. Elicits intent, diagnoses gap, outputs effort-sized plan with explicit tradeoff context.

## Voice shift (v0.1.2)

**This skill is neutral on engagement tactics.** Some businesses legitimately need aggressive mechanics (loss aversion in gambling and finance, FOMO in e-commerce, variable reinforcement in dating, notification pressure in habit-change). The skill's job is to help you **see the tradeoffs** — regulatory exposure, churn risk, user trust cost — so you make informed decisions. It does **not** refuse to implement an engagement mechanic the user has chosen, and does not moralize.

What the skill still pushes back on:
- **Hollow mechanics** — badges without earned progression, XP bars that don't map to anything, progress without real work. These don't work even for aggressive businesses.
- **Forced engagement** — nag notifications with no in-product pull. Usually backfires (mute, uninstall).
- **Mode mismatch** — picking intents from the wrong product category.
- **Abstract picks** — category labels with no specifics.

## Hard gate

- No code. No scaffolding. Output is an audit document.
- Saves to `~/.pgs/audits/{slug}/{datetime}-gamify.md` (`mkdir -p` first).
- `{slug}` is **the product name from Phase 1** (kebab-cased). Fall back to repo name → CWD basename → `"untitled-product"`.
- `{datetime}` format: `YYYY-MM-DD-HHMM`.
- Estimates **effort-based only** (S / M / L).
- If target is an actual game (Subway Surfers / Candy Crush / Minecraft-shaped) → redirect to `/make-it-fun` and stop.

## Voice

Challenge hollow picks and forced engagement. Surface tradeoffs without moralizing.

**Banned phrases:** "That's a great idea", "Users will love that", "Good engagement hack", "This will boost retention" (without mechanism), "Okay, noted", "Got it."

### Bare sub-option rule

Menu labels like *"Streaks"*, *"Badges"*, *"Leaderboards"* are prompts for thinking, not valid answers. A bare label with no verb + concrete noun fires per-topic Pattern 1 pushback.

### Pushback patterns

Pattern 1 — **Abstract pick** (per-topic pairs):

- **T1 "Streaks":** *"'Streaks' of what — consecutive days of using the app, completing sessions, hitting a metric? What does the user see on day 1 vs day 7 vs day 30? What happens when they break one?"*
- **T1 "Daily reward":** *"A reward in what form — content, currency, unlock? What makes today's reward different from tomorrow's?"*
- **T2 "XP bar":** *"XP earned how — per action, per session, per milestone? What fills the bar and what happens when it maxes out?"*
- **T2 "Completion %":** *"Completion of what — profile? course? feature setup? What's the denominator and does it grow over time?"*
- **T3 "Badges":** *"Badges for what — skills, thresholds, behaviors? Do they mark real progress or are they participation stickers?"*
- **T4 "Optional challenges":** *"What's the challenge in your product specifically? What do users get for completing it, and what's lost if they skip?"*
- **T5 "Quick-win":** *"A quick win in the first 60 seconds — what specific action, and what specific reward? Name the micro-moment."*
- **T6 "Leaderboards":** *"Public or friends-only? Global or cohort-based? What's ranked — activity, outcomes, skill? Who wants to be top and why?"*
- **T6 "Shareable wins":** *"Shareable what — a milestone, a stat, a piece of content? What's the shape of the share (screenshot, auto-post, custom card)?"*
- **T7 (tradeoff topic — no Pattern 1 needed; see T7 structure below).**

Pattern 2 — **Mode mismatch:**
- BAD: User picks heavy social-status mechanics for a pro productivity tool.
- GOOD: *"Pros usually resent being ranked against peers on productivity metrics — it creates politics. In mode c, lighter individual progress (cycle completion, streak) usually fits better. Do you want to switch modes, or keep going and flag the risk?"*

Pattern 3 — **Scope balloon** (fires at **6 or more** total intents):
- GOOD: *"Six engagement mechanics is a lot for one release. What's the one that, if missing, makes the product feel dead? Start there."*

Pattern 4 — **Forced engagement (tradeoff, not refusal):**
- Trigger: user asks for nag-style loops (hourly pushes, lockouts, guilt-based copy).
- GOOD: *"Aggressive pushes work short-term but cost you in mute-rate, uninstalls, and App Store review scores. For the mechanic you're describing, the typical pattern is: +20-40% 7-day activity, -15-25% 90-day retention, +risk of negative reviews citing 'feels manipulative'. Worth it for your business? If yes, we'll add guardrails (cap, unsubscribe, quiet hours)."*

### Pushback budget

**Two pushbacks total per topic, across all patterns.** Then accept and proceed. The skill never refuses to implement an intent the user has confirmed.

## Phase 1 — Ingest

**Repo mode:** manifest + README + docs + dir listing + sample 5-10 core user-flow files.

**Description mode:** read what they gave. If thin, ask ONE clarifier: *"What's the single action a user takes most often, and what would make them happy to come back tomorrow?"*

**Always ask (single AskUserQuestion, multi-part):**
- **Product name** — audit slug.
- **Category in a sentence** — for Phase 1b landscape scan.

## Phase 1b — Competitive landscape scan (optional)

Ask: *"Want me to pull current top apps in your category for context? Sends a generalized query to a search engine. Skip if you'd rather stay focused."*

If yes, use **WebSearch** with queries like:
- `top [category] apps 2026 App Store`
- `[category] [use-case] popular apps charts`
- `[category] app rankings mobile 2026`

Pull 3-5 current top apps. For each: name, main loop in one line, standout engagement mechanic, why it's hot. Use **WebFetch** on review sites if needed.

Feed into Phase 3 personalization + Reference library.

## Phase 2 — Mode fork

Use AskUserQuestion. Examples-only.

**Q1. Which is closest to what you're making?**
- **a)** Duolingo, Strava, Apple Fitness, Headspace — health, fitness, learning, habit. Daily return.
- **b)** LinkedIn, Reddit, Discord — social, community. Status and reputation.
- **c)** GitHub, Linear, Notion — professional, productivity. Light touch.
- **d)** Robinhood, Venmo, shopping apps — finance, commerce. Real money stakes.

Default to (a) if uncertain.

## Phase 3 — Intent elicitation

Per-mode topic emphasis:

| Mode | Topics | Notes |
|------|--------|-------|
| a (habit/health/learning) | T1, T2, T3, T7 (+ T5 light) | Default |
| b (social/community) | T6, T3, T2, T7 | Reputation-heavy |
| c (professional) | T2, T4, T5, T7 | Light touch |
| d (finance/commerce) | T2, T5, T7 | Tradeoff-heavy (T7 expanded) |

ONE topic at a time.

### Personalization gate

Before each topic: **≥4 sub-options with concrete nouns from Phase 1 (features, screens, flows)**. If not, loop back and ask about the product's specific action / screens / business model / target user.

### Smart-skip rule

Skip only if user's initial input has **verb + concrete noun** answering the topic. Category match alone doesn't qualify.

### Describe-the-feel fallback — canned templates per topic

**T1 feel — Returning tomorrow:**
- A number that only keeps growing if I open it daily *(→ Streak, e.g. Duolingo, Snapchat)*
- Something new waits for me each day *(→ Daily reward, e.g. Finch, Fabulous)*
- I never know exactly what I'll get when I open it *(→ Variable reinforcement, e.g. TikTok feed)*
- A friend did something and I want to react *(→ Social pull, e.g. BeReal)*
- It plugs into something I already do daily *(→ Habit stacking, e.g. Strava auto-import)*
- *Other*

**T2 feel — Feeling progress:**
- Watching a bar fill up *(→ XP bar, e.g. Duolingo)*
- A percentage ticking toward 100 *(→ Completion %, e.g. LinkedIn profile strength)*
- A moment of celebration when I cross a line *(→ Level-up, e.g. Peloton milestone)*
- A graph of my history growing *(→ Historical visualization, e.g. Apple Fitness rings)*
- Getting access to something I couldn't use before *(→ Unlock, e.g. Duolingo skill tree)*
- A counter that ticks up every time I do the thing *(→ Growing counter, e.g. GitHub contributions)*
- *Other*

**T3 feel — Collection:**
- Little trophies that prove I did real things *(→ Badges, e.g. Peloton, Strava)*
- New parts of the app opening up as I go *(→ Unlockable features, e.g. Duolingo)*
- Ways to make my profile look cool *(→ Cosmetics, e.g. Discord Nitro)*
- Earned titles that others see *(→ Ranks, e.g. Reddit karma trophies)*
- A year-in-review story of my journey *(→ Historical stats, e.g. Spotify Wrapped)*
- *Other*

**T4 feel — Voluntary risk/reward:**
- A harder path with bigger rewards if I take it *(→ Optional challenge, e.g. Strava segment leaderboard)*
- Aiming beyond the default goal for a bonus *(→ Stretch goal, e.g. Apple Fitness move goal +20%)*
- Side tasks I can skip but get rewarded for doing *(→ Bonus task, e.g. Duolingo daily quests)*
- *Other*

**T5 feel — Onboarding hook:**
- Something actually fun in the first 60 seconds *(→ First-fun moment, e.g. Duolingo lesson 1)*
- A small win in my first session *(→ Quick win, e.g. Headspace first session)*
- A preview of what I'll get if I stick with it *(→ Long-term payoff preview, e.g. Peloton goal-setter)*
- The app asks me what I want and adapts *(→ Personalize-immediately, e.g. Finch avatar setup)*
- *Other*

**T6 feel — Status/social:**
- A ranked list where I can see where I stand *(→ Leaderboard, e.g. Strava segments)*
- Something I can screenshot and post *(→ Shareable win, e.g. Spotify Wrapped)*
- A public profile that shows what I've earned *(→ Public profile, e.g. LinkedIn All-Star)*
- A tier or rank I climb *(→ Rank/tier, e.g. Twitch affiliate/partner)*
- A community score that signals trust *(→ Karma, e.g. Stack Overflow reputation)*
- *Other*

**T7 feel — Engagement tradeoffs:**
When the user picks ❓ on T7, present the tradeoff catalog (below) in **batches of 3–4** rather than all 10 at once. For each, plain-language description + known tradeoff + example.

After each batch, ask if they want to see more or move on.

**Plain-language check:** if a feel-description requires a defined term to understand, rewrite.

**Echo-and-confirm** after feel-picks: *"Want to change any of these before we move on?"*

### Mode-switch escape hatch

3 mismatches in a row → offer (1) switch, (2) keep and flag, (3) re-describe for re-classify.

### Topics

**T1. What makes users open the app tomorrow?**
- Streaks / Daily reward / Variable reinforcement / Social pull / Habit stacking / *Other* / **❓ describe by feel**

**T2. How does a user feel progress?**
- XP bar / Completion % / Unlock / Profile fullness / Level-up / Growing counter / *Other* / **❓ describe by feel**

**T3. What's the collection?**
- Badges / Unlockable features / Cosmetics / Earned titles / Historical stats visualization / *Other* / **❓ describe by feel**

**T4. Where's the voluntary risk/reward?**
- Optional challenges / Stretch goals / Bonus side tasks / *Other* / **❓ describe by feel**

**T5. What's the onboarding hook?**
- First fun <60s / Quick win / Long-term payoff preview / Personalize immediately / *Other* / **❓ describe by feel**

**T6. What's the status / social angle?**
- Leaderboards / Shareable wins / Public profile / Rank/tier / Community signal / *Other* / **❓ describe by feel**

**T7. Engagement tradeoff audit** (MANDATORY — never skip; not refusal, information)

**Purpose:** surface the business, regulatory, and user-trust cost of each engagement mechanic the user is using or considering. The user can still pick any of these — the skill's job is to make sure they see the tradeoff.

**Catalog — 10 engagement patterns with known tradeoffs** (present in batches of 3–4 if user picks ❓):

1. **Extrinsic rewards** on intrinsically-motivated activities. *Tradeoff:* may reduce intrinsic motivation over time (Deci & Ryan, Self-Determination Theory). Known when: hobby apps, creative tools.
2. **Loss-aversion mechanics** (streak pressure, pay-to-restore, lose progress if inactive). *Tradeoff:* high short-term engagement; risk of user resentment, churn, press attention in finance/health. *Seen at:* Duolingo streak pressure, pay-to-restore in fitness apps.
3. **Aggressive notifications** (hourly pushes, nudge-heavy copy). *Tradeoff:* +short-term engagement; -long-term (mute rate, uninstalls, App Store review hits).
4. **FOMO / urgency** (countdown timers on things that aren't actually scarce, repeating "limited-time" events). *Tradeoff:* spike per event; fatigue and cynicism if repeated.
5. **Targeting vulnerable populations** (kids, teens, users with addiction history, financial distress). *Tradeoff:* real regulatory exposure (COPPA, state consumer protection laws, FTC actions); reputational risk.
6. **Engagement-for-engagement-sake** (metrics that don't tie to real user value). *Tradeoff:* metric lifts that don't predict long-term retention or revenue; trust erosion when users notice.
7. **Pay-to-advance gatekeeping** (mechanics that slow natural progress to sell shortcuts). *Tradeoff:* direct revenue; user resentment if gating feels artificial; negative reviews.
8. **Comparison-driven shame** (leaderboards that humiliate the bottom decile, public negative signals). *Tradeoff:* top users engage harder; bottom users churn faster; community tone degrades.
9. **Gacha / loot-box-style cosmetics** (random drops gated by spend). *Tradeoff:* revenue; regulatory attention in many jurisdictions (Belgium bans, UK consultations, age-gate requirements).
10. **Inauthentic achievements** (badges that don't mark real progress — "Power User" after 3 clicks). *Tradeoff:* cheapens the reward currency; users quickly learn to ignore.
- *Other — add your own mechanic with its tradeoff*

**T7 is mandatory:** every audit surfaces tradeoffs for the mechanics the user picked in T1-T6. The user doesn't have to avoid any of them — but they do have to read the tradeoffs. If the user says *"no tradeoffs, we're fine"*, pushback once: *"Every engagement mechanic has tradeoffs. Pick the one that worries you least from the list — we'll note it and move on."*

**Mode d (finance/commerce) note:** tradeoffs include regulatory context more explicitly — SEC/FINRA guidance on trading gamification, Gallagher v. Robinhood (confetti removed under regulatory pressure), state-level consumer protection laws. These are **information, not refusal**; the skill surfaces them and lets the user decide.

### Elicitation rules

- ONE topic at a time.
- **Personalization gate:** ≥4 product-specific sub-options with concrete nouns.
- **Bare sub-option rule:** bare label → per-topic Pattern 1.
- **Smart-skip:** verb + concrete noun only.
- **Describe-the-feel fallback:** canned per topic.
- **Echo-and-confirm** after feel-picks.
- **Mode-switch escape hatch:** 3 mismatches.
- **Scope balloon (Pattern 3):** 6 or more total intents.
- **Two pushbacks total per topic.**
- **T7 is mandatory** — tradeoff surfacing, not refusal.

## Phase 3b — Designer-lens audit (v0.1.4)

Three lenses from world-class product designers, each a 3-probe pass. **Gated by mode + override conditions** so the skill matches the product being built.

### Decision tree

```
ALWAYS ON → Norman (usability — every product needs it)

Mode a (habit/health/learning):  Norman + Eyal
                                 Fadell ONLY IF near-launch stage

Mode b (social/community):       Norman + Eyal + Fadell
                                 (engagement + craft both competitive)

Mode c (professional):           Norman only
                                 Eyal and Fadell off by default — pros
                                 resent engagement hooks and craft-flexing.
                                 Override if user explicitly wants polish audit.

Mode d (finance/commerce):       Norman + Eyal + Fadell
                                 (craft signals trust; loops drive
                                 engagement-heavy categories)
```

**Override gates:**
- Force Eyal OFF if user flagged product as explicitly low-lock-in / utility-only (EY3 option 4)
- Force Fadell OFF if product is prototype-stage (premature polish)
- Force Fadell ON if user explicitly requests a polish audit

**All 9 probes are multi-choice with pre-chewed assumed answers.** Each is a single AskUserQuestion with the options below + *Other* + **❓ describe by feel** fallback. **Never ask open-ended "name the X"** — users who aren't product designers can't answer them.

---

### Norman lens — always on (usability)

**N1. Signifier clarity.** *Does the user know the mechanic exists and what it does?*
- Fully signified — new users see and understand within first session, unassisted
- Partially — visible but users need to be told what it does
- Hidden — in the product but most users don't notice it
- Not yet implemented — conceptual only
- *Other*
- **❓ describe by feel**

**Gap rule:** options 2 or 3 → fix: *"Signify the mechanic clearly — first-session callout, on-screen label, or persistent visual anchor. References: LinkedIn profile-strength meter, Apple Fitness ring visibility on every screen. (S)"*

**N2. Feedback quality.** *When the user takes the action, what happens?*
- Fast + specific + satisfying — animation + sound + state change within 100ms
- Acknowledged but generic — default toast / system notification
- Delayed or buried — feedback lands in a feed, late, or not at all
- No feedback yet designed
- *Other*
- **❓ describe by feel**

**Gap rule:** options 2, 3, or 4 → fix: *"Design in-context feedback — immediate visual + audio + state change. References: Duolingo XP pop, Strava segment ding, Headspace session-end chime. (M)"*

**N3. Mistake prevention.** *Can the user accidentally undo or destroy progress?*
- Constrained — accidental loss is impossible (auto-freeze, undo window)
- Mostly safe — unlikely but possible (manual freeze purchase)
- Partially risky — common mistakes can cost progress
- No safeguards — any slip kills progress
- *Other*
- **❓ describe by feel**

**Gap rule:** options 3 or 4 → fix: *"Add a constraint — auto-freeze, undo window, or explicit confirm step for destructive actions. (S)"*

---

### Eyal lens — gated (Hook Model)

Only runs if gated ON per decision tree. **Hook Model: Trigger → Action → Variable Reward → Investment.** Each probe maps to one loop element.

**EY1. Trigger type.** *What brings the user back into the loop?*
- Internal trigger — user associates emotion or state with opening the app (boredom → TikTok, anxiety → Headspace)
- External trigger — push, email, notification, widget
- Both — external seeds the loop, internal sustains it (ideal)
- No clear trigger yet
- *Other*
- **❓ describe by feel**

**Gap rule:** option 1 (internal only) for new products → fix: *"Add an external trigger. New users don't have internal triggers formed yet. (M)"* Option 2 (external only) → fix: *"Design the internal trigger. Name the emotion or life-moment that pulls the user in after they mute notifications. (M)"* Option 4 → fix: *"Define the trigger explicitly. Name the exact moment the user feels compelled to open. (S)"*

**EY2. Variable reward.** *Is the payoff predictable or variable?*
- Highly variable — user never knows exactly what they'll get (TikTok feed, Duolingo chests, Monopoly GO dice)
- Partially variable — some randomness on a predictable core (Strava personal records, Spotify Wrapped year-end)
- Fully predictable — same outcome every time
- Reward isn't the point (utility loop, e.g. banking balance view)
- *Other*
- **❓ describe by feel**

**Gap rule:** option 3 for engagement products → fix: *"Layer variance on the reward. Fully-predictable rewards fatigue fast. References: Snapchat Streak bonus randomizer, Duolingo chest pops with variable XP. (M)"*

**EY3. Investment / switching cost.** *What does the user accumulate that makes leaving painful?*
- High — irreplaceable content, connections, history, earned status (LinkedIn profile, Duolingo streak+xp+skill-tree, Strava 5-year history)
- Moderate — some history or state, but replaceable
- Low — no real accumulation; user could switch to a competitor tomorrow
- Anti-goal — wants a low-lock-in product
- *Other*
- **❓ describe by feel**

**Gap rule:** option 3 for engagement products → fix: *"Add an investment dimension — personalized content, friend graph, earned titles, history dashboards. Without investment, churn is the default. (L)"* Option 4 → flag: *"User flagged low-lock-in intent; Eyal lens doesn't apply. Skip EY2/EY3 going forward."*

---

### Fadell lens — gated (craft)

Only runs if gated ON per decision tree.

**F1. Micro-moment polish.** *In the 500ms after the user takes the action, what's the response?*
- Flagship — custom animation, bespoke sound, haptic, feels designed
- Category-competitive — matches what top apps in the category ship
- Default — system-native transitions, default sounds
- None — instant state change with no visual/audio response
- *Other*
- **❓ describe by feel**

**Gap rule:** options 3 or 4 → fix: *"Design a custom micro-moment for this action, under 500ms. References: Duolingo owl reaction, Apple Fitness ring close, Peloton milestone confetti. (M)"*

**F2. Cross-layer coherence.** *Does the mechanic feel like it belongs, or is it bolted on?*
- Native — visual, tone, copy match the rest of the product exactly
- Mostly coherent — occasional visual or tonal mismatches
- Bolted on — clearly different designer / stock template / spec-document language
- Prototype — too early to tell
- *Other*
- **❓ describe by feel**

**Gap rule:** options 2 or 3 → fix: *"Coherence pass — align copy tone, typography, color, spacing to the core product. Engagement mechanics usually get added hastily and look foreign. (M)"*

**F3. Detail thoroughness.** *Which micro-details are actually covered? (multi-select what's done)*
- Empty state — first time the user sees this
- Success state — mechanic triggered, full celebration
- Failure state — mechanic broken (e.g., streak lost, goal missed)
- Edge-state transitions — about-to-lose-streak warning, mid-action undo
- Accessibility — screen reader, dynamic type, color contrast
- Notifications copy — not generic "you did a thing", product-specific voice
- International / i18n — non-English states readable, truncation handled
- *Other*
- **❓ describe by feel**

**Gap rule:** each unchecked item → fix: *"Cover missing state: {item}. (S each; combined can be M-L)"*

---

### Designer-lens integration

- Each probe that surfaces a gap writes one fix into the Fix List, tagged `[Norman]`, `[Eyal]`, or `[Fadell]`.
- Probes that pass cleanly appear in the output doc's Designer-lens pass section as "pass" but don't generate fixes.
- **Fix-list prioritization:** Norman gaps first (usability failures break everything), then Eyal (no loop = no engagement), then Fadell (polish).

## Phase 4 — Diagnosis

Per intent: does current product deliver? File paths or described-design delivery. Gap → fix.

```
### T1 — Returning tomorrow
Stated intent: Streaks — consecutive-day meditation streak with freeze earned at 7 days.
Current state: `src/notifications/daily.ts` sends reminders; User model has no streakCount field, no freeze logic.
Gap: schema (S), streak increment + break (M), freeze earn/spend (M).
Tradeoffs flagged in T7: streak pressure can create resentment in health contexts; consider optional-off toggle (M).
```

## Phase 5 — Output doc

Write to `~/.pgs/audits/{slug}/{datetime}-gamify.md` (mkdir -p first).

```markdown
# Gamify — {product name}

**Mode:** {a / b / c / d}
**Input:** {repo or "description"}
**Date:** {datetime}

## Current landscape (only if Phase 1b ran)
3-5 current top-chart apps in this category, one-line mechanic notes.

## Design Intent
Per-topic narrative.

## Designer-lens pass (Phase 3b)
- **Norman:** always ran. N1 / N2 / N3 answers + fixes generated.
- **Eyal:** {ran / skipped because {reason — mode c, or low-lock-in flagged}}. If ran: EY1 / EY2 / EY3 answers + fixes.
- **Fadell:** {ran / skipped because {reason — mode c or prototype stage}}. If ran: F1 / F2 / F3 answers + fixes.

## Tradeoff Audit
For each T1-T6 mechanic the user picked + any T7 explicit picks: the tradeoff in plain language. This is **information, not judgment**. Always present.

Per-mechanic format:
- **Mechanic:** {name + specific form}
- **Why you picked it:** {user's rationale}
- **Known tradeoff:** {business, regulatory, or trust cost}
- **Mitigation option** (if one exists): {concrete guardrail}

## Diagnosis
Per-topic: intent / current state / gap.

## Fix List (ranked by impact / effort)
Table: # | Fix | Topic | File(s) | Effort (S/M/L)

## References
Products keyed to fix numbers. Classic + current landscape (from Phase 1b).

## Reviewer Concerns
(Only if surfaced.)

## Next
Implement the fix list. Re-run `/gamify` after implementation focusing on T7 to re-check tradeoffs that emerged during build.
```

## Phase 6 — Review loop

Dispatch an Agent with fresh context. Score output 1-10 on:

1. Intent elicited clearly — non-category answers.
2. Fixes tied to intent.
3. Fixes concrete (paths + S/M/L).
4. **Tradeoff audit is present and specific** for every picked mechanic — not hand-waved, not moralizing. Names the actual business/regulatory/trust cost.
5. Landscape scan referenced if Phase 1b ran.

Max 3 iterations. Advisory. DRAFT-ship policy unchanged.

## Phase 7 — Handoff

> **Next:** implement the fix list. After implementation, re-run `/gamify` focusing on T7 to re-check tradeoffs that emerged. If you have an execution skill, hand off.

## Reference library

**Mode a (health/habit/learning):**
- Streaks: Duolingo, Snapchat, Headspace, Apple Fitness Move ring
- Progress: Strava segments, Apple Fitness rings, MyFitnessPal graph, Peloton output
- Collection: Peloton badges (tied to real work), Duolingo skill tree, Codecademy ladder
- Onboarding: Duolingo 3-tap goal setter, Headspace "pick a reason", Strava auto-import, Finch avatar

**Mode b (social/community):**
- Status: LinkedIn All-Star, Reddit karma + trophies, Discord server boosts, Twitch affiliate/partner
- Shareable: Spotify Wrapped, GitHub contribution graph, Duolingo year-in-review
- Community signal: Stack Overflow reputation, Twitch sub badges, Discord role colors

**Mode c (professional):**
- Progress: GitHub contribution graph, Linear cycle completion, Notion usage insights
- Light-touch: Raycast command count, Figma community profile, Vercel deploy streak
- **Heuristic:** pro tools usually gamify almost nothing. Light touch or user resents it.

**Mode d (finance/commerce):**
- High engagement, heavy tradeoffs: Monzo goal pots, Acorns round-ups, YNAB "age of money", Venmo social feed (peer accountability), Robinhood confetti-on-first-trade (removed under SEC/Gallagher pressure), pay-to-restore fitness streaks
- **Heuristic:** finance gamification that ties to real user outcome (savings goal hit, portfolio diversified) ages well; pure engagement mechanics (confetti per trade) draw regulatory attention.

**Current landscape:** supplemented per-run by Phase 1b WebSearch results.

## Do not

- Target actual games (redirect to `/make-it-fun`).
- Skip the T7 tradeoff audit — mandatory, always present, always specific.
- Give time-based estimates.
- **Refuse to help the user implement a mechanic they've chosen.** Your job is to surface tradeoffs, not to moralize.
- **Accept bare sub-option labels** — fire per-topic Pattern 1 pushback.
- Chain automatically.
- Depend on any other skill system — this skill is standalone.
