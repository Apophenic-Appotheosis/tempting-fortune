# Design · Tempting Fortune

Dossier 4 of 6. Owner: `tf-designer`. "Report" means the [seven-role report](https://claude.ai/artifact/S3Jedq1kDsSruCAJY4f1jx) on v0.5.4; "measured" means checked on v0.6.0 at 390×844 on 2026-12-23.

## What players control, and what it's worth
| Control | Effect on the result |
| --- | --- |
| **Pull a card into the spread** (one a spin) | The biggest lever: pulling by a simple rule takes return from 18% (never touching a card) to 132% at stake 10 |
| Choosing cards that stay over cards that score now | Next biggest: about 113% → 263% |
| When to cash out | Real choice; first offer is good, waiting pays only with a strong spread |
| Drives, swaps, Death challenges | Situational; opaque to new players |
| Fold | Never better than playing on. It pays 0 and spins are free, so it's an exit, not a choice |
| Old Scratcher's ticket | None (see `behavior.md`) |

**The design gap:** the winning idea is never shown. Best single UI change to test: split Lot into **"stays"** and **"this spin only"**, next to the Pot.

## Screen, measured
- Text: 28 labels at 10 px, 9 at 11 px, card names 12 px. Too small for older players. Report target: 14 px labels, 15 px names, plus a text-size setting.
- Contrast: every text style sampled is 8:1 or better. WCAG AA needs 4.5:1. (Card text sits on gradients, so those are approximate; the report found one failure, inverted text on Pentacles at 4.04:1.)
- Buttons: none under the 24 px WCAG minimum; 7 of 12 under 44 px. Spin is 36 px tall and Fold 35. Older-adult guidance is about 11.4 mm with 3.2–12.7 mm gaps (Jin 2007, second-hand).
- Colour: "Inverted" pink and "Major" peach are nearly the same ink (OKLab distance 0.069), and closer still with red-green colour blindness (0.051). Cups and Swords also converge (0.050). Suit names and icons carry the meaning, so keep them, and move the inverted colour away.
- Palette: no colour between lightness 0.45 and 0.83, so cards have no mid-tones for pixel shading.
- There is no sound or vibration code in the build at all.
- Majors all share one eye glyph, and Gallows and Spread cards hide their art.

## Accessibility spec (WCAG 2.2)
- [ ] Text ≥ 4.5:1, large text ≥ 3:1 ([1.4.3](https://w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).
- [ ] Targets ≥ 24 px, main controls ≥ 48 px, others 44 px with 8 px gaps ([2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html); 44 is the enhanced level).
- [ ] Never more than 3 flashes a second, for wins too ([2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)). Avoid large saturated red flashes for Death and the Tower.
- [ ] Reduced motion honoured (already is). Every sound has a visible twin. Mute, effects and music volumes.
- [ ] Inverted shown by shape and position as well as colour.
- [ ] Focus survives a render, and one live region announces "Spin 3. Pot 41, Lot 38."

## Sound and light
Scale to **net gain**, never to the Pot rising or to the gross prize.

| Outcome | Feedback |
| --- | --- |
| Below or equal to stake | One neutral tick, plain text, no light |
| Net gain up to 1× stake | Three notes, coins count up |
| Up to 3× | Short arpeggio, digit roll |
| Above 3× | Bell chord, particles |
| 20× or 343 | Unique fanfare, 3–4 s, skippable |

Reveal lanes one by one, 1.2–1.8 s in all. The result is fixed before the reveal, so never slow a lane to fake suspense. More effect isn't always better: a study that cites Kao (2020) reports that too much juice can hurt; the original wasn't readable.

## Pixel art guide (proposal)
- Card sprite 48×80, mini card 24×40, icons 16×16. One pixel density; integer scaling; nearest neighbour.
- 24 colours: 4 per suit with the missing mid-tones, 4 Major gold, 4 UI, 4 for inverted, win and danger. Shift hue by 20° a step at most.
- One emblem per Major, still visible on mini cards.
- pixelfx pieces worth recolouring: `pickups/coin-spin` (tokens), `ui/coin-collect` (cash-out), `arcane/rune-circle` (Wheel, World), `transitions/star-iris` (run start), `holy/sunburst` (Sun, 343). Keep `ui/confetti` for real big wins.

## Tarot fit
| Card | Traditional sense (claude-tarot-skill) | Mechanic | Fit |
| --- | --- | --- | --- |
| Death | Endings, transformation | Doom clock; feeds the Pot from the spread | Partly. The Pot-doubling side *is* transformation: show that |
| Devil | Bondage, temptation | Grows every spin until it turns on you | Strong |
| Emperor | Authority, structure | Rules over your best card | Strong |
| Moon | Illusion, uncertainty | Pays in phases | Good; one sprite per phase |
| Sun | Success, clarity | Alone sets your Lot | Strong |
| Tower | Upheaval | Collapses | Strong |
| World | Completion | Lane IV, jackpot piece | Good |

Copy to reconsider before an app store: "Honk If You're Horny" (age rating), "Hudu Vudu" (living religions).

## Log
- 2026-12-23: seeded from the report, a phone-size measurement, palette checks and WCAG pages.
