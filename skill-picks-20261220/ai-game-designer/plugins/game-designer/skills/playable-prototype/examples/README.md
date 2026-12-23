# Examples: eight prototypes built with this workflow

Each was built from a showcase session's design documents
(`showcase/` in the repository), using this skill's structure and test contract.
Play them at **https://bunhine0452.github.io/ai-game-designer/games/**. The source is in `games/`
in the repository.

| Prototype | Built from | What it demonstrates |
|---|---|---|
| [Kite Post](https://bunhine0452.github.io/ai-game-designer/games/kite-post/) | 3D art direction (metrics, camera, budgets) + 8 checked deliveries + beat sheet | three.js with the simulation kept separate from rendering; a planning autopilot that flies every delivery inside its target time; draw-call and triangle budgets tested; WebGL screenshots headless |
| [Dot Gardener](https://bunhine0452.github.io/ai-game-designer/games/dot-gardener/) | pixel art direction (27 colours, 16 px) + six-room plan + curve v3 | Integer-scaled 320×180, palette-only sprites and text, dithered darkness, bloom palette swap; a breadth-first solver proving every room, every seed and both endings |
| [Monster Farm](https://bunhine0452.github.io/ai-game-designer/games/monster-farm/) | one-page GDD (greybox scope: 6×6 field, 3 monsters, 3 days) + revised day curve | Scoping to the design's own "cheapest test"; pillars as mechanics (no failure, only detours); KO/EN UI |
| [Tidecaller](https://bunhine0452.github.io/ai-game-designer/games/tidecaller/) | final v3 card pool (24 cards, verbatim CSV) + run curve | The presentation bar: illustrated sea scene, a diegetic tide pole, hover previews tested against the real play (240/240), event playback, and title, map, reward and end screens |
| [Hoshiyobi Island](https://bunhine0452.github.io/ai-game-designer/games/hoshiyobi-island/) | v2 gacha config + monetization review | A rates plaque one tap away and the exact chance at the point of decision; Monte Carlo vs exact math in tests; ethics findings turned into UI; faces with a temperament instead of one sticker face |
| [Low Tide](https://bunhine0452.github.io/ai-game-designer/games/low-tide/) | revised beat list + accessibility checklist | Beat list as room order; BFS bot through locked doors; captions with direction, reduced flashing |
| [Garden Guardians](https://bunhine0452.github.io/ai-game-designer/games/garden-guardians/) | rebalanced tower cost table | Balance probe at the real starting money; the negative-first-frame bug that blanked its screenshot (`prototype-structure.md`, rule 13) |
| [Stardust Mine](https://bunhine0452.github.io/ai-game-designer/games/stardust-mine/) | economy model + prestige plan | Event-precise time; offline settlement tested against stepped simulation; demo speed moved into the console menu as "Time warp" |

Every one also clears the anti-slop checklist (`references/anti-slop.md`): a title screen with the
logo set in its world and a game menu, one menu button plus Esc, provenance on a Credits screen,
and type chosen from the setting.

## End to end: `/game-designer:prototype` on a new one-pager

`from-one-pager/` holds a 20-line design the command had never seen (`one-pager.md`), the game it
built unattended (`moth-lantern.html`) and its report (`report.md`). 32 of 33 self-tests pass; the
failing anti-fun test is a real design flaw (the oil jar can strand a player for up to 175 s), left
failing and explained rather than tuned away.

## Before and after: `/game-designer:polish`

`polish/before.html` is a deliberately generic first draft of a small lamp-lighting game: a
landing-page title, an emoji toolbar, designer notes on screen. `polish/after.html` is what the
`/game-designer:polish` command made of it without changing a rule: a quarterboard sign by the
lighthouse with a menu of verbs, caged lamps in a bay, a paper tally, a log-book manual and a pause
menu behind one button and Esc. `slop_audit.py` reports 4 FAIL and 6 WARN for the first and none for
the second.

Run their tests locally:

```bash
python3 plugins/game-designer/skills/playable-prototype/scripts/check.py games/ --title
python3 plugins/game-designer/skills/playable-prototype/scripts/slop_audit.py games/
```
