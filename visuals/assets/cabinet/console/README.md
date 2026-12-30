# Tempting Fortune · Console C

The cabinet is a 2103 × 748 transparent stage. Keep its aspect ratio. The coin slot and brass surrounds stay on the fascia. The glass accepts a separate readout. The supplied readout is a static example and can be replaced with live numbers.

Use layers.json for layout in an engine or layers.js to load the same data directly in a browser. Draw the layers in file order. For each sprite, source is the source rectangle [x, y, width, height] within the original PNG. If omitted, use the entire image. Map this rectangle to [x, y, w, h] on the stage. Coordinates start at the upper left. The source rectangles exclude transparent padding so the touch regions stay separate.

| Layer | Motion |
| --- | --- |
| fascia.png | Fixed walnut shelf, glass, brass coin slot and control sockets |
| readout.svg | Optional sample message, set separately from the glass |
| magic.png | Violet cap with inlaid star |
| cash.png | Green Cash Out cap |
| fold.png | Red Fold cap |
| shaft.png | Rotate the upright shaft about its pivot. Shorten its projected length as the handle tips toward the player. |
| knob.png | Follow the free end of the shaft, preserving the circle and highlight. |

## Press and pull

For each cap, use the bottom center as the press origin. The preview compresses its vertical scale to 91.5% and dims it on contact. Release restores its size and color.

The shaft pivot [49, 249] is relative to its placed rectangle. On the stage it sits at [1806, 364]. The resting knob center is [1906, 130]. Rotate the shaft clockwise about 23.14° from upright at rest. Keep the knob separate from the scaling shaft. Only the unrotated shaft is stored in layers.json.

Open Console-C-pixel.html in the export to try the motion. Show controls toggles all overlays. This preview has no game actions, purchases or saves.
