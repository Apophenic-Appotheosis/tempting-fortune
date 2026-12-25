# Skill gap · Designer · 2026-12-23

## Question
What could the screen show so a casual player discovers by themselves that cards which stay carry the Lot, while the draw mostly counts once?

## The rule the screen has to show
From `index.html` v0.6.0:
- Every spin the draw's score goes into the Pot (`settle`, `spinScore`) and into the Lot (`basicLot`). Next spin the old draw leaves the Lot, but its points remain in the Pot.
- The new draw adds the same points to both. So, card powers aside, you are ahead next spin only if **what stays is already bigger than the Pot now**.
- Wording to correct in the brief: spread cards do not "pay every spin". They are counted again in each spin's Lot; they do not add up over spins or pay credits. The mock-up says "stays, counts every spin".
- Exceptions: Death and an inverted Wheel in the spread also change the Pot (`spinScore`). Inverted Pentacles lock their reel, so they remain in the draw (at 0). Hanging upright Pentacles count as staying until they expire.

## Mock-up
`research/notes/mockups/2026-12-23-lot-split.html` (one file, no outside requests). Pictures: `lot-split-1.png`, `-2.png`, `-3.png`, each with one card selected. The page itself opens with nothing selected.

- **Now / Next spin**, side by side, Pot bar over Lot bar on one scale. Lot is solid (stays) plus striped (this spin only). In "Next spin" the stripes are gone and the Pot is not smaller. That is the discovery.
- The same solid and striped squares mark the spread and draw headings and each card's points.
- Selecting a drawn card previews it: a dashed copy in the slot it would take, and both sides recalculated. Nothing moves until Pull. All four cards can be compared; none is recommended.
- Teal is used only when Lot beats Pot now and the Pot is above the stake. The next-spin figure is never teal, because it is a forecast.
- No animation, so reduced motion needs no separate version.

### The three states (real tables, stake 10, produced by the game's code)
| State | Source | Pot | Lot | Stays | This spin only | Next spin, nothing pulled | Card selected in the picture |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 First spin | `simple`, seed 51, spin 1 | 32 | 22 | 0 | 22 | 32 behind | Queen of Swords: stays 11, 21 behind |
| 2 Ahead | `builder`, seed 1135, spin 5 | 29 | 38 | 16 | 22 | 13 behind | Emperor: stays 33, 4 ahead |
| 3 Behind | `simple`, seed 100, spin 5 | 41 | 28 | 20 | 8 | 21 behind | Ace of Pentacles: stays 30, 11 behind |

States were picked by hand from filtered candidates (no hidden cards, few Majors), so they are clearer than an average table. State 3 has no pull that catches the Pot, and the screen says so.

## Measured
**Is the preview true?** At every point where the bot was about to spin or cash out, one real next spin was played from a copy. 300 runs a row, seeds 20001–20300, after the bot's moves.
| Bot, stake | Spins | Exact | Within 3 | Within 10 | Shown ahead, was ahead | Shown behind, was behind |
| --- | --- | --- | --- | --- | --- | --- |
| simple 10 | 2092 | 51% | 69% | 86% | 118/127 (93%) | 1920/1965 (98%) |
| simple 20 | 2885 | 52% | 70% | 87% | 103/107 (96%) | 2735/2778 (98%) |
| simple 30 | 3354 | 53% | 70% | 87% | 83/90 (92%) | 3236/3264 (99%) |
| builder 10 | 1441 | 52% | 65% | 85% | 106/122 (87%) | 1275/1319 (97%) |
| builder 20 | 2158 | 50% | 63% | 84% | 150/173 (87%) | 1935/1985 (97%) |
| builder 30 | 2846 | 48% | 62% | 83% | 164/187 (88%) | 2606/2659 (98%) |

Spins that ended the run at once (23 to 45 a row) are left out. "Ahead" is wrong about 1 time in 8 for `builder`, so the caveat line has to remain. The exact number is right only about half the time.

**The three states**, 2,000 real next spins each: state 1 with the Queen ended ahead 0.8%; state 2 ahead 5.8% with no pull and 94.3% with the Emperor; state 3 ahead 0.8% with the Ace of Pentacles.

**Screen checks**, 27 views (3 states, every card previewed and pulled): each split adds up to the game's Lot; page is exactly 844 px tall at 390 wide with no sideways scroll; smallest text 16 px; smallest target 44 px, main buttons 48 px, gaps 8 px. One request (the file), no script errors. 1280×800 fits with no scroll.

**Contrast** (WCAG AA needs 4.5:1), against the lightest point of each background: body 11.7, secondary 7.7, "ahead" 9.7, gold buttons 9.7, disabled button 7.4, message 11.0, points 15.7, card names 5.5 to 6.8, Upright 5.9 to 7.9. The game's pink "Inverted" on Pentacles is 4.04 and fails; on the dark label used here it is 10.3. Bars against their track: Pot 10.1, stays 14.4; the stripe's own light and dark are 7.0 apart. No colour-blind simulation was run on this page: every colour is backed by a pattern, arrow or word.

## What I think (not measured)
- The Now / Next pair will teach more than the split bar alone, because the player sees the lead vanish before spinning.
- Nothing here shows that people will discover the idea. Bots do not read screens, so only a playtest can say.
- It should lift casual return without touching odds. It may also help skilled players, so it might not close the gap alone.

## Recommendations
| P | Change | Expected effect | How to verify | Ethical line |
| --- | --- | --- | --- | --- |
| P2 | Now / Next pair with the split Lot | Casual players notice stays against Pot | Playtest: after 3 runs ask "what happens to the drawn cards next spin?", with and without it | States facts, shows bad news as plainly as good |
| P2 | Preview on select | Cards chosen for what stays | Log whether pulls raise stays | Must never reveal hidden cards or random results |
| P2 | Dark label behind "Inverted" | Fixes 4.04:1 | Contrast script | None |

## Game code needed
No rule, odds or payout change.
1. `staysLot()`: the Lot with an empty draw. This is what the mock-up used:
   `let d=g.draw; g.draw=blank(); let n=lot(); g.draw=d; return n`
   "This spin only" is `lot()-staysLot()`. It includes points the draw lends to spread cards (King, Queen, Emperor), shown as "draw lends +1".
2. A per-card version of `score(row)` for the points on each card.
3. A preview that runs Pull on a copy of `g`, reads the numbers and restores `g`, `sel` and `note`. It must not save, log or use up random numbers. Leave out Reveal, tickets, the Wheel and anything else random.
4. `render()`: replace the Pot/Lot/Spin/Spread row, add the headings and card points, and show the preview from `actions()`.
5. CSS: 16 px text, 44 and 48 px targets, two columns from 900 px.

## Risks and open questions
- **Height is the main doubt.** 844 px is completely full, including 52 px of mock-up buttons, and a phone browser's own bars take more. The mock-up leaves out wallet, tokens, best, the names above and below each reel, Death, Moon and Wheel panels, the event log and the rules. The real game would scroll or need the Gallows folded when empty.
- Only Pull is previewed. Drives, pushes and hanging Pentacles need the same treatment. Fold, Spin and Cash out are not wired.
- A negative "stays" shows as a number with an empty bar.
- Hanging Sun or a jackpot sets the Lot alone; "the new draw adds the same to both" is then false and the line must change.
- In state 2 the forecast could push a player to spin on or to cash out. It shows both facts and favours neither, but it needs a second opinion.
- The cloud machine has no Georgia font. A wider serif (DejaVu) kept the height at 844 px, but "Inverted" touched the card edge. Check on a real phone.

## For others
- `tf-skinner`: is the next-spin forecast fair when Cash out is on offer? Does "4 ahead" read as a promise?
- `tf-statistician`: 87% to 96% reliability for "ahead" is from 300 runs a row; confirm if it will be quoted.
- Dossier `design.md` was not updated, because this brief allowed no other edits. Suggested log line: "2026-12-23: Lot split mock-up made and checked; inverted label contrast fix found."
