# Tempting Fortune · Moonlit Arcade

This kit contains artwork only. The buttons have no labels and the icons have no assigned actions. The menu layout, gameplay and card art are outside this set.

[View the sprite and type proof](menu-assets.png). The large [balcony backdrop](assets/backdrops/moonlit-balcony.png) and [three-moon title](assets/brand/tempting-fortune-lunar.png) are separate PNGs. Keep the title on its own layer so the two pieces can scale independently.

## Moon token

The full moon above the title echoes the token’s face. The crescent to the left of the lettering and the amethyst jewel beneath it reappear together on the reverse.

| Side | Full illustration | Menu icon |
| --- | --- | --- |
| Heads · full moon and eye | [941 × 941](assets/currency/token-heads.png) | [20 × 20](assets/icons/token-heads.png) |
| Tails · crescent and diamond | [941 × 941](assets/currency/token-tails.png) | [20 × 20](assets/icons/token-tails.png) |

The two small sprites share the same rim and were drawn at native size. Use the matching atlas keys `icons/token-heads` and `icons/token-tails`. The original [single-sided token](assets/icons/token.png) and [wordmark](assets/brand/tempting-fortune.png) are included for comparison. The gold credit coin is unchanged.

## Artwork

| Files under assets/ | Contents | Native size |
| --- | --- | --- |
| backdrops | Violet night sky and balcony | 706 × 1254 |
| brand | Three-moon wordmark and original wordmark | 1226 × 722 and 1331 × 665 |
| buttons | Brass, violet and square. Each comes in idle, pressed, focused and disabled states. | 126 × 36 or 36 × 36 |
| icons | 16 transparent symbols, including the two token faces and original token | 20 × 20 |
| currency | Stack of gold coins and two moon token illustrations | 41 × 32 and 941 × 941 |
| frames | Solid panel and open center rim | 126 × 74 |
| ornaments | Brass crest, divider, two star pendants and two lamp states | Various |
| loading | Empty track, brass and jade fills, eight-frame sparkle strip | 125 × 15 track, 99 × 5 fills, 17 × 17 per sparkle |
| type | Moonlit Arcade TrueType and bitmap font files | 7-pixel letter height at 8 px |

## Using the artwork

- Standalone sprites and the matching `menu-atlas.png` share native pixel sizes. Use nearest-neighbor sampling and whole-number scale factors for the small art.
- `menu-atlas.json` uses a top-left origin. The `stretch` array is left, top, right, bottom with exclusive end coordinates. The `padding` array gives the four insets in the same order. The palette is in `palette.json`.
- For Android, the 13 files under `assets/android/drawable-nodpi/` are uncompiled nine-patch sources. Keep the outer marker pixels intact for Android resource compilation. Use the regular PNGs elsewhere. Stretch the wide buttons and loading rail horizontally, and panels in both directions. Preserve the aspect ratio of the square buttons.
- For the original loading rail, place a fill 13 pixels from the left and 5 from the top. Crop the fill from its right edge to show partial progress. Read the sparkle strip left to right. Frame eight is transparent.
- The font has 56 drawn glyphs including space and eight symbols. Lowercase Latin letters map to capitals in the TTF. Use uppercase with the bitmap version. The TTF is sharpest at multiples of 8 physical pixels. Use a separate text font for paragraphs and missing characters.

## Editing

Run `node visuals/build.cjs` from the project root with Node 22 or newer to regenerate the small assets, font, atlas, Android patches and proof sheet. No packages are required. The illustrated PNGs are separate exports. The lunar pixel variant retains its original 1635 × 962 grid. The build leaves them intact. Edit the glyphs in `src/font.cjs`, icons in `src/icons.cjs` and `src/lunar-token.cjs` and control artwork in `src/art.cjs`.