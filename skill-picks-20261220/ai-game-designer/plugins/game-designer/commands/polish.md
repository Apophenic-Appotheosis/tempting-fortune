---
description: Make an existing browser prototype stop looking AI-generated (title, HUD, copy, type), with before and after checks
argument-hint: "[path to a prototype folder or index.html]"
disable-model-invocation: true
---

Polish the prototype at: $ARGUMENTS

Use the `playable-prototype` skill, especially `references/anti-slop.md` and the swaps table in
its SKILL.md. Keep every rule and number of the game as it is; this pass changes presentation
only.

1. **Measure first.** Run `scripts/slop_audit.py` on the file and `scripts/check.py --title --sheet`
   on its folder. Open the contact sheet and both screenshots. If the page has no `?shot=title`
   state or no error hook, add them first (see the templates).
2. **List the tells you see**, in this order: title screen (landing-page layout, tagline, gradient
   text, two buttons, credit footer), HUD (game name, icon-button row, glass panels), copy (designer
   notes, formulas, middle-dot chains, bilingual labels, model phrasing), type and colour (stock
   fonts, glow everywhere), components (card grids, pills, phone toggles, arrow buttons), art
   (system emoji, one face for every character, a checkerboard floor).
3. **Fix them from the game's own world:** the logo drawn into a scene with a menu of verbs and a
   cursor; one menu button plus Esc for a pause menu; credits on a Credits screen; type and panel
   materials chosen from the setting. Change one screen at a time and re-run step 1 after each.
4. **Play it in a real browser** (a browser tool, or `scripts/play.py` with real clicks and keys): title, start, Esc pause, every
   menu item, back to the title. Fix anything that opens behind another layer or can't be closed.
5. **Report** a before/after table (tell, fix, where), the audit counts before and after, the
   self-test result, and the paths of the new screenshots and contact sheet.

If no path was given, ask for the prototype to polish and stop.
