# Tempting Fortune · Major Arcana

Open index.html in this directory. Select a card, then use Reverse, Portrait or the left and right arrows. Escape closes the viewer. Major-Arcana.png shows the full set.

The manifest uses the game's 0–21 IDs. Each folder contains an 860×1032 portrait, its art prompt, the transparent 32×32 flourish and three flattened card PNGs at 112×176, 224×352 and 336×528. Use card-3x.png for examination. At native size the art window starts at (16,40) and measures 80×96. Draw the navy overlay next, then the flourish at (75,4). Rotate the entire face for a reversal.

These are review assets. No game logic or saves are included. The original IX is preserved. To rebuild in the project, use Node with @napi-rs/canvas installed in work/reel-render and run node visuals/src/majors.cjs. The separate hermit.cjs rebuilds IX if needed.
