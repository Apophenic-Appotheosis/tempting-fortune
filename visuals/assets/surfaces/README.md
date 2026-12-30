# Tempting Fortune · Card surfaces

The four surfaces use six shared backgrounds. The preview shows examples only. Numbers, illustrations and descriptions remain independent of the frame.

| Surface | Layers |
| --- | --- |
| Face down | Use back.png for every suit and Major. It looks identical rotated 180°. |
| Value | Use the suit PNG and place the current number above it. |
| Illustration | Place artwork behind the matching PNG in overlays/. The opening clips the corners. |
| Description | Use the same suit or Major PNG as the value face. Replace the number or illustration with the card's description. |

The four suit files include their emblems. Use blank/ for unmarked versions. The navy major.png leaves its upper-right window free for a unique flourish and the center free for artwork. No character art is included.

## Placement

Coordinates use the top left of a 112 × 176 pixel canvas. Multiply by four for the 448 × 704 exports. Display at whole multiples with nearest-neighbor sampling.

- The upper-right symbol is 32 × 32 at (75, 4).
- The 80 × 96 center window starts at (16, 40). The text-safe area starts at (21, 48) and measures 70 × 80. Wrap text to the available width and keep it separate for localization.
- For a single 32 × 32 number sprite, draw at (24, 56) with 2× magnification. The 10 sprite fits the same bounds. For signed values use native size with minus at (28, 72) and value at (52, 72).
- Orientation is independent of the four surfaces. Rotate a completed face once around (56, 88) for inversion. Keep text readable by placing it after rotation if needed.
- surfaces.json maps the six native backgrounds in surfaces.png and lists the content rectangles. The alternate overlays have transparent centers. Individual files and the atlas contain the same backgrounds.

Rebuild in the project with `node visuals/src/surfaces.cjs` after generating the suits and numbers. The source uses the existing project pixel writer, font and suit and number PNGs.