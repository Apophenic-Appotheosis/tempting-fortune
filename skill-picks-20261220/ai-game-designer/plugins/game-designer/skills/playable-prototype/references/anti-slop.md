# Not looking AI-generated

All eight showcase games passed their self-tests and the presentation bar, and players still
called them "AI slop". The art was fine. The tells were in everything around the art: the
title screen, the chrome, the copy and the type. A generated game reads as generated when it
borrows the defaults of a **web page** (landing page, dashboard, settings app) instead of
making the decisions a **game** makes. This file lists the tells we found, why each one reads
as machine-made, and what replaced it in the rebuilt games.

Run `scripts/slop_audit.py` on every prototype. It catches the copy and CSS tells; the layout
tells below still need a look at the screenshots.

## Why it happens

A model that builds a game UI from scratch reaches for the most common UI it has seen, and
that is the web: hero sections, cards, pills, toggles, tooltips with stats. Each choice is
reasonable alone. Together they say "nobody decided anything". Players can't name the
pattern, but they notice it in seconds. The fix is not more polish. It is replacing each
default with a choice that only this game would make.

What others have measured and catalogued points the same way:

- **Convergence on the median.** With nothing to anchor it, a model returns the statistical
  middle of what it saw; framework demo defaults (an indigo button, Inter, three cards) were
  copied into countless tutorials and became "what modern looks like" [F3][F5][F7].
- **Writing has the same pull.** Model text uses markdown about 12× as often as people,
  stock phrases 12×, em dashes 10×, triads 4× and "not just X but Y" 3× [F1]. Editors list
  puffery ("vibrant", "nestled"), "serves as" instead of "is", significance inflation
  ("a testament to"), negative parallelism and title case [F2][F8].
- **Tells count in combination.** Inter, dark mode or a card is fine alone; three or four
  defaults together read as generated [F4][F6]. Flat vector illustration got the same verdict
  ("generic, soulless") because it is cheap to mass-produce, not because flat is bad [F9].
- **Players judge games by the same signals.** Steam and itch.io complaints about "slop" name
  inconsistent style, textures that don't tile, uncanny lighting and UI that looks unplayed
  [F11]. The label is also thrown at games with no AI in them [F10], so the goal is craft that
  reads as deliberate, not passing a detector.

## What a strong model still does unaided

We gave two fresh sessions of the same model one request: "Make the title screen and pause menu for
my browser puzzle game *Tidewatch*, where you keep a storm lighthouse burning through the night."
Without this skill the result was competent (a painted lighthouse, rain, a serif title, a menu of
verbs), and still carried four tells: a spaced-caps kicker ("A STORM-NIGHT PUZZLE"), a one-line
tagline, a keyboard cheat sheet joined by middle dots, and "v0.1" in the corner. With the skill, the
lighthouse beam lit the title, the menu spoke in the keeper's voice ("Light the lamp", "Notice to
keepers"), and none of the four appeared. Expect these four even from good first drafts; they are
the last web habits to go, so check for them by name.

## The tells and their replacements

### 1. A landing page instead of a title screen

**Tell.** Eyebrow kicker in tracked caps ("A ROGUELIKE DECKBUILDER"), a huge gradient-filled
headline, a one-line value proposition, a primary button plus a ghost button, and a footer
credit line. That is a SaaS hero section.

**Instead.** A title screen is a place in the world with a logo and a menu.
- The logo is drawn into the world: Tidecaller's name sits on the horizon and the sea
  reflects it; Hoshiyobi's hangs as a vertical shrine scroll; Stardust Mine is stencilled on
  a riveted hull plate; Kite Post is an airmail postcard; Low Tide is the last typed page of
  the keeper's log.
- The menu is a vertical list of verbs in the world's voice ("Set sail", "Go down to the
  tower"), with a cursor that belongs to the world (a diamond, a star, a `>` caret), keyboard
  focus on the first item, and items for How to play, Settings or Language, Credits, Leave.
- No tagline. If the player needs a sentence, the first scene says it.

### 2. App chrome instead of a game HUD

**Tell.** A top bar with the game's name in the corner, status pills, and a row of identical
rounded icon buttons (speed, pause, language, mute, help). Frosted-glass side panels.
iOS-style toggles. Six games out of eight had the same top-right button row.

**Instead.**
- The game's name is not in the HUD. Players know what they are playing.
- One menu button (and Esc) opens a pause menu that holds sound, language, speed, help and
  quit. Only the controls you touch every minute stay on screen (End turn, Sleep, wave speed
  in a tower defense).
- Panels are made of the world's materials: a lacquered offering stand, a riveted console,
  a wooden sign, a seed packet, paper. No `backdrop-filter`. Square off widgets that should
  feel physical (a rocker switch, not a phone toggle).

### 3. Designer notes printed for the player

**Tell.** The design's rationale and spreadsheet on screen: "Offline time counts 100%. No
ads, no paid speed-ups, no daily chores."; "This chapter takes 49.0 min of production at
1×"; "cost 200 × 1.18^(L−1) from the economy design"; "DEMO SPEED"; "Greybox question:";
"showcase session 06" in a footer. The game is explaining itself to its designer.

**Instead.**
- Virtues are shown, not claimed. If nothing can be bought, there is simply no shop.
- Pacing numbers and formulas stay in the design doc and the self-tests.
- Provenance goes on a Credits screen, written as a sentence.
- Developer controls become diegetic or move into the pause menu (Stardust's demo speed is
  now "Time warp" in the console menu).
- Playtest questions are phrased in the fiction ("Farm diary: did you move your monsters
  around on day two?").

**Transparency is still a pillar.** Gacha odds must stay one tap away and truthful
(`../balance-economy` and `design-review` ethics). Hoshiyobi keeps a "Rates" plaque by the
altar that opens the full table, and the pity counter and exact chance at the point of
decision. What went away is the wall of percentages around them.

### 4. Machine-written copy

**Tell.**
- Middle-dot chains: "Chapter 2 · Glass Dunes · 1 research core · Output ×2". Kite Post had
  56 of them. This is the single clearest tell.
- Tricolon slogans: "Five planets. Exponential rigs. One signal to follow home."
- Bilingual stacking: every name with its translation underneath ("Pea Sprout / Brote
  Guisante", "Hoshiyobi Island 星喚びの島 · STAR SUMMON").
- Em dashes as the default joint between clauses.

**Instead.** Use layout (a line break, a column, an icon, a bold label) or a real sentence
with a comma or a colon. Show the active language only; the language switch lives in the
menu. A logo in its original script is art and may stay.

### 5. The default type and colour

**Tell.** Fraunces + Outfit, Space Grotesk, Inter, IBM Plex Sans, Cormorant Garamond,
Nunito. Gradient-filled headlines (`background-clip: text`). Navy background with a cyan
glow and a mint gradient button (three of eight games shared it).

**Instead.** Pick type the way you pick a prop: from the setting's era, material and
culture. Tidecaller uses IM Fell (old sea charts), Hoshiyobi Shippori Mincho (shrine
plaques), Stardust Mine Saira Stencil and Chakra Petch (mining-company stencils), Low Tide
Special Elite (a typewriter log) with Atkinson Hyperlegible for its many captions, Garden
Guardians Grandstander and Mali (a seed catalogue). Check the display face's numerals: old-
style figures made Tidecaller's cost "1" read as "I", so numbers use the UI face. Colour the
title with the world's light (a moon glow, a printed ink, a painted stencil), not a gradient.

### 6. System emoji next to drawn art

**Tell.** 🌅 🥕 ✨ 📦 in headings and lists, rendered in the OS emoji style beside hand-drawn
SVG creatures.

**Instead.** Draw the handful of icons you need in the game's outline style (Monster Farm now
has a sprout, paw, sparkle, footprints, carrot and crate in its own line weight). Text
glyphs such as ★ ◆ ▼ are fine.

### 7. One sticker face for the whole cast

**Tell.** Every creature uses the same `eyes()` + `blush()` + `smile()` helpers, so a roster
of sixteen reads as one face in sixteen colours.

**Instead.** Give faces a temperament: sleepy arcs, dot eyes, fierce brows with a flat
mouth, wide eyes, uneven eyes. Blush only where it suits. The silhouette rule
(`assets-and-feel.md`) applies to faces too.

### 8. Dashboard summaries

**Tell.** End screens and reports as a grid of rounded stat cards with tiny uppercase labels.

**Instead.** Write the summary like an artifact of the world: Tidecaller's run reads as a
ship's log with dotted leaders; Monster Farm's report is a letter; Kite Post's results are
stamps on a card.

### 9. Card grids, my own included

**Tell.** Rows of equal rounded boxes: "How to play" as a 2×2 grid of cards, end screens as
three stat cards, Stardust Mine's migration dialog as three cards, Kite Post's results as
grey tiles. Generated landing pages use the same "three feature cards" and "hero metric" rows
[F4][F6]. The first fix of Garden Guardians made it again: four cards in a row, an icon above
each label, which is the icon-tile feature row.

**Instead.** Give the information the shape of an object in the world: Tidecaller's manual is
a two-column almanac page; summaries are ledgers with dotted leaders; the migration dialog is
a cargo manifest split by rules; Kite Post's results are stamps pasted on an album page;
Garden Guardians' menu is wooden plant markers pushed into the soil at uneven heights.

### 10. Web motion and web calls to action

**Tell.** "Set out →" and "Migrate to the next planet →" (the landing-page arrow CTA);
glow on every ready button; every panel springing in with overshoot; everything pulsing.

**Instead.** A menu item is just the verb; the cursor says it can be chosen. Keep glow and
pulse for the one thing that is ready or dangerous (Tidecaller's End turn when no plays are
left), and keep overshoot for big moments.

### 11. The HUD on the title screen

**Tell.** The title sits on top of the live HUD: resource pills, a seed panel, a wave
counter. It looks like a modal over an app.

**Instead.** Hide the HUD until play starts. The title shows the world, not the interface.

### 12. Model phrasing in flavour text
<!-- doc-lint: off -->
**Tell.** "A testament to the wind", "nestled in the clouds", "not just a courier, but a
friend", "Not X. Not Y. Just Z.", "journey awaits" [F1][F2][F8].

**Instead.** Characters say specific things in their own voice: "Twenty sacks of flour? Busy
night ahead. Take a roll for the road!"
<!-- doc-lint: on -->

## Craft slips that read as "generated"

- **Blurry pixel text.** Scaling text inside a buffer whose `imageSmoothingEnabled` is on
  undoes the pixel contract. Dot Gardener's title was soft until the buffer turned it off.
- **Mid-word line breaks in CJK titles.** Use `word-break: keep-all` and explicit breaks.
- **A screenshot that never rendered.** Make `?shot=` modes draw at least once without
  waiting for `requestAnimationFrame`; some headless browsers never fire it.

## Checklist (with the presentation bar in `assets-and-feel.md`)

- [ ] Title screen: logo in the world, a menu of verbs, no kicker, tagline, CTA pair or footer.
- [ ] HUD: no game name, one menu button + Esc, every other control earns its place.
- [ ] No designer copy on screen; provenance on a Credits screen.
- [ ] `slop_audit.py` reports no FAIL; every WARN is either fixed or justified (odds tables).
- [ ] Fonts chosen from the setting; numerals legible; no gradient text.
- [ ] No system emoji beside drawn art; faces vary.
- [ ] No grids of rounded boxes for manuals, stats or menus; no arrow CTAs; glow and pulse
      only where something is ready or dangerous; no HUD behind the title.
- [ ] Every screenshot looked at, title screen included.

## Sources

- [F1]–[F11] research and catalogues on the generated look (writing frequencies, design
  pattern catalogues, why models converge, how players use the word "slop");
- [D37] diegetic and non-diegetic interface categories; [D5] TF2 readability and silhouettes;
  [B31] Riot clarity; [C18] odds disclosure rules; [D7] Game Accessibility Guidelines;
  [A30] restraint in juice; [A37] visual embellishment and player experience. Full
  bibliography: `research/SOURCES.md`. The before-and-after cases are this repository's own
  showcase games (`games/`).
