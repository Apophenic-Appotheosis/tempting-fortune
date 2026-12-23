I built Moth & Lantern as one HTML file at `moth-lantern.html`. 32 of 33 self-tests pass, and the slop audit is clean (0 fail, 0 warn). The one failing test is a real design problem, not a code bug, so I left it failing. I couldn't play it by mouse: no browser tool was available in this session, so the only checks are headless.

**What it tests:** the one-pager's riskiest assumption, that placing light instead of steering moths feels satisfying rather than frustrating. It has three nights of 180 s each. Night 2 adds wind and night 3 adds a rival stall with a bright glare.

**The failing test: the oil jar can get stuck.** In 32 of 36 bot nights, the jar sits below 3 oil with dark stalls left for more than 45 s. The worst case is 175 s, almost the whole night. The jar reaches 1 or 2 oil, the lanterns already hung can't reach the remaining stalls, and with lanterns at 3 oil you can't hang another. With pillar 3 ("no fail state"), that becomes a long wait with nothing to do, which is exactly the frustration the prototype is meant to rule out. I added "Wait for dawn" to the pause menu so testers can skip ahead, but I didn't change any of the design's numbers. Possible fixes for the design, none built: take a lantern down for some oil back, a slow oil drip, or starting with 12 oil.

**Where the numbers came from:**
- **Copied exactly from one-pager.md (v1):** grid 9×6, 7 stalls, start oil 10, lantern cost 3, reach 2.5 tiles, a moth every 4 s from the left edge, moth speed 1.2 tiles/s, +1 coin and +2 oil per lit stall, dawn at 180 s, three nights, wind 0.3 tiles/s.
- **Checked by fidelity tests:** 45 moths per night, 1.200 tiles/s, wind adds exactly 0.300 tiles/s of drop, dawn at 180.00 s, reach cuts off between 2.45 and 2.55 tiles.

**Placeholders and my interpretations (not in the one-pager):**
- Touch distances: a moth catches a flame within 0.25 tiles, a glowing moth lights a stall within 0.45, the glare catches a moth within 0.3.
- "Out-light it": lanterns within 1.5 tiles of each other shine together (brightness is the number of lanterns in the group). The glare shines like 2 lanterns and reaches 2.5 tiles.
- The idle moth flight: a moth with no light in reach flies right with a small wobble.
- I hand-placed the stall layout for each night so every tester sees the same nights.
- I read "moths carry light" as: a moth must touch a flame before it can light a stall. It then flies to the next flame it hasn't visited, or drifts on.
- I read 10 oil as the start of every night, and night 3 keeps night 2's wind.

**Bot results (12 seeds per night):**

| Bot | Night 1 | Night 2 | Night 3 |
|---|---|---|---|
| Planner (lantern just left of each stall) | 5.9 | 5.4 | 3.0 |
| Random placement | 2.3 | 2.5 | 1.3 |
| All lanterns at the woods' edge | 5.2 | 3.0 | 2.4 |
| Hang nothing | 0 | 0 | 0 |

Figures are mean stalls lit out of 7.

- **Night 2:** the planner reached the design's bar of 5 of 7 in 11 of 12 seeds (range 2 to 7), and 2 of 12 runs were one-sided.
- **Night 3:** the glare takes 41 of 45 moths from the planner. A bot that first hangs three lanterns together by the glare loses 0 moths but lights only 1.8 stalls. So out-lighting works, at a real oil cost.

**How to play:** open `moth-lantern.html` in a browser.
- Click an empty square to hang a lantern, or use the arrow keys and press Space.
- Esc or the ≡ tag opens the pause menu: pace, sound, captions, reduce flashing, notes, wait for dawn, restart, quit.
- `?test=1` runs the self-tests. Screenshots are in `screenshots/`. I looked at both and moved the title's moon off the rope lanterns.

**Next playtest question:** on night 2, does the tester light at least 5 of 7 stalls without spending more than 30 s stuck below 3 oil? And on the end screen, do they choose "One more night"? The answer is saved in the browser's local storage under `moth-lantern-diary`. Pass if both hold for at least 4 of 5 testers. If testers keep getting stuck, fix the oil economy before tuning anything else.
