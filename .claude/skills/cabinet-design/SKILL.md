---
name: cabinet-design
description: Skill book for tf-designer - layout, readability, pixel art, colour, tarot imagery, effects and sound direction for the Tempting Fortune cabinet, with the checks to run. Use for any visual, UI, art or audio-direction work on the game.
---

# Cabinet design

Measurements, specs and the tarot table: `research/dossiers/design.md`.

## Order of importance
1. **Can they read it?** Pot, Lot and the gap, at arm's length, by a 65-year-old.
2. **Do they know what to do?** One main action, legal moves lit, kept cards marked as kept.
3. **Is it one world?** One pixel size, one palette, one emblem per Major.
4. **Does it pay off?** Spectacle in proportion to net gain.

## Rules
- Text 14 px or more on phones, 4.5:1 contrast. Spin and Cash out 48 px or more; everything else 44 px, 8 px apart.
- Colour never carries meaning alone. Inverted = shape + position + colour.
- One pixel density, integer scaling, nearest neighbour, whole-pixel movement, stepped animation.
- No flash over 3 a second. Reduced motion gives a still version with the same information.
- Reveals run at the same pace whatever the result. Nothing celebrates at or below the stake.
- Card meaning follows tarot tradition. Avoid prophecy about the player and avoid living religions.

## Look at the game
Playwright is on the cloud machine; on a PC, open `index.html` in a browser at 390×844. In the page, `g.wallet=100;start(10);render()` starts a run and `go()` spins. Screenshot the home screen, mid-run, a card selected, and each ending. Mock-ups go in `lab-kit/reports/variants/`.

## Checks to run
```bash
P=skill-picks-20261220/ai-game-designer/plugins/game-designer/skills/gdd-art-direction
python3 research/sims/palette_cvd.py                                   # closest colours, normal and colour-blind
python3 $P/scripts/palette_ramp.py check "#hex #hex ..."               # value gaps, near-duplicates
python3 $P/scripts/palette_ramp.py ramp --base "#ffdc83" --steps 4     # hue-shifted ramp
python3 $P/scripts/pixel_audit.py audit sprite.png                     # stray pixels, mixed grid
```

## Effects: pixelfx
Copy the pack out first so renders don't land in the repo: `cp -r skill-picks-20261220/pixelfx /tmp/pixelfx && cd /tmp/pixelfx`.
`node tools/list.mjs coin` finds effects; `node tools/render.mjs pickups/coin-spin --sheet` writes a contact sheet to look at plus a sprite sheet and JSON. No `npm install` needed. Don't run `npm run gallery` on a shared network (it listens on every interface) and don't install its publishing tool.

## Pack material, read in place
- `skill-picks-20261220/skill.color-expert/SKILL.md`, then `references/INDEX.md` for one topic at a time (`techniques/pixel-art-color-palettes.md`, `techniques/apca-myndex-contrast.md`). CC BY 4.0: credit it if you republish its text.
- `gdd-art-direction/references/`: `pixel-art-direction.md`, `pixel-art-craft.md`, `audio-direction.md`, `accessibility.md`.
- `claude-tarot-skill/tarot-reflection/references/card_meanings.md` for card meanings.
