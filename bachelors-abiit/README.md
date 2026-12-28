# Bachelors Abiit: the game the app shows

- `src/`: the sources. `abiit.js` is the rules only, `game.js` joins them to coins and reels, `ui.js` is the screens.
- `tempting-fortune-alpha.html`: the finished alpha page, everything in one file. The Android app packs it.
- `build.py`: `python3 build.py --alpha tempting-fortune-alpha.html` makes that page again. Without `--alpha` it makes the full build in `out/`.
- `tests/`: `node --test tests/rules/rules.test.js tests/rules/coffin-rules.test.js` for the rules. The others play the page in a browser and need Playwright. Build the page they open first with `python3 build.py`.
