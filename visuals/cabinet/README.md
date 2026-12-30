# Tempting Fortune · Active play

Portrait is the default. The phone is the cabinet. Keep the entire board in reach without scrolling or tilting the phone.

[Open the Upperdeck interaction study](upperdeck.html). The sample boards demonstrate placement, selection and examination. Spin cycles examples. Scores are fixed and the controls never spend credits. [Earlier layout study](index.html) retains the original comparison.

## Revised cabinet · Upperdeck, Console and Table

This layout replaces the earlier space budget and action strip below. Use the old rule notes for edge cases.

* **Upperdeck, roughly 20%.** Round the wood into an arch with sky behind it. Keep Pot on the red left and Lot on the green right. The black arrow points at the larger value. On a tie it rests upright and cash-out stays locked. Keep the strip visible over the ornamental shutter. The shutter drops to show only the result of Wheel or Woe. Give its distinct modifier, risk and respin controls a temporary Console menu.
* **Gallows, roughly 5%.** Four white outlines on a thin adjustable wooden plate. Tape hangs the card down into the top near miss only. Let a released card slip behind the reel lip in its lane when it returns. Preserve lane-sized hit areas.
* **Reels, roughly 33%.** Preserve the four complete faces. Compress the upper and lower glimpses into the curve. The implied drum diameter stays constant regardless of card count.
* **World and Console.** The horizontal World reel sits above the Console, directly below the main reels. Its XXI shutter drops behind the Console. Both shutters work independently without moving the board. The Table uses yellow outlines on a purple velvet cloth.
* **Table and buffers, remainder.** Lay four foreshortened positions on violet cloth. The fifth is a normal ordered slot laid across another card. Top left means upright, top right means inverted. Keep exposed ends selectable and keep the Chariot companion separate. The study uses position two as the crossing point. Adjust sky, side rails, Gallows and cloth first when fitting different phones.

### Console plan · Option C

[Pixel art and animation preview](console-preview.html) · [Console layer guide](../assets/cabinet/console/README.md). The isolated preview tests each button and the lever without starting a game.

[Selected static layout](console-C-angled.svg) · [Original C](console-C.svg). From left to right, use the coin slot, Magic, Cash Out above Fold, then the tilted lever. Widen the walnut shelf from 338 units at the back to 356 at the front. Project all the mounts, cap tops, inscriptions and the coin opening onto that same plane. Preserve the depth of the raised parts and the round silhouette of the knob. The lip sits above the World shutter.

The 360 × 128 artboard is a visual study. Allow extra depth for the stacked controls when fitting the cabinet. Aim for two separate 48 dp touch targets with a dead band between them. Compress the near misses and trim first. Keep Wallet off the Console. The [earlier moving study](console-plan.svg) demonstrates only the message crawl.

| Part | Width in dp | Behavior |
| --- | ---: | --- |
| Brass coin slot | 88 | Show the chosen stake before starting. No accidental spending during play. |
| Purple Magic | 56 | Small 32 dp cap with a larger hit area. Offer a choice of effects when needed. Keep Moon and World counts distinct. |
| Cash Out above Fold | 120 | Green upper cap shows the lock or payout. Confirm the recessed red Fold below. At Last Call or Ragnarok disable Fold and offer the final verdict even at zero. |
| Tilted knob and Spin base | 72 | Tap or pull down. Lock both during resolution. Retain the base when zoom hides the shaft and knob. |

Keep placement on the board. Reserve a small pause and settings control on the cabinet trim outside the action row. Keep the plate, button caps, lamps, readouts, lever shaft and knob separate for animation.

### Message bar and currency

Run a slim, full-width strip of smoked glass behind the lever. Let the knob overlap the far right. Keep fixed prompts clear of it. Use segmented alarm-clock lettering with red-orange scores, amber stakes, mint turn info and violet events. Defer lighting and flashing. Give the machine a mischievous voice in idle lines, keeping payout and loss messages accurate.

Pents (Pentacles) are in-game points. Keep Pot and Lot on the Upperdeck. Show Pents fixed or scrolling in the rear message bar. Cycle through scoring cards and contributions, stake with its denomination glyph, player info, round, spin and Table move availability. Use “To Table” as a possible player-facing label for Pull to avoid confusion with pulling the lever.

Give required choices and urgent warnings priority over event flashes, then resume the scoring readout. Flash WHEEL OR WOE, JACK POT, WAXING, FULL or WANING. Reserve BANKRUPT for a confirmed outcome. Later, design a custom display font and occasional idle lines such as “Oh so close”, “You have a soft hand”, “BANKR- oh nevermind”, “So what are you doing later?”, “PHEW”, “HUE HUE HUE”, “(. _ .)” and “(' - ')”.

Wallet coins fund the buy-in and stake. Pay out in the denomination used for that game. Keep these separate from Pents and from Moon and World effect tokens.

| Wallet denomination | Copper equivalent | Stake display |
| --- | ---: | --- |
| Copper Tolcen | 1 | 1–4 followed by copper glyph |
| Silver Tithe | 5 | 1–4 followed by silver glyph |
| Gold Loon | 25 | 1–4 followed by gold glyph |

Five Copper Tolcens start a 1 Tithe game, with payouts in Tithes. Five Tithes equal 1 Loon. The glyphs, starting wallet amount and payout conversion are still to be designed. These are design notes only.

### Reel motion and settings (planned)

* **Motion blur.** Let players switch off the half-second high-speed blur independently of spin speed. Long moves should still finish promptly with blur off. Test skipping intermediate frames while preserving the final approach.
* **Staggered spins.** Offer players a choice between staggered and synchronized spins. Use timing offsets so all four reels settle at nearly identical speeds.
* **Direction.** Let players choose upward or downward travel for each reel.

Each reel has a fixed circular list and remembers its last stop. For each spin, pick a random step count across the full loop and advance from that stop in the chosen direction, wrapping around as needed. Show the actual neighboring cards above and below the draw. Choose the stop independently of blur, timing and frame rate so a short animation can still reach every position.

### Select and examine

Tap a visible face once to pulse it and light valid targets. Tap a target or drag directly to place. A second tap on the selected face opens Examine over 90% of the screen. Keep Exit at upper right, returning to the same selection. Turning pages never changes gameplay orientation or reveals hidden information.

Cycle through the front, marker rules on the back, the front with a tarot meaning, and the back with actionable positions. Optional repeat-loop gags can replace flavor content. Preserve the real rules, available targets and Exit. The study includes a fortune cookie on the third cycle.

## Earlier space study and rule reference

## The board comes first

Put the four Gallows directly over the four main reel windows. Keep those eight centers locked together. Give the Spread a separate shelf below the draw. A fifth Spread position should never pull the Gallows out of alignment. Mount the lever on the lower control deck so reel IV keeps the same width as the others.

Use the World wreath to frame the whole machine. Split its sides into slim brass and violet rails with the angel and eagle at the top, bull and lion at the foot. Use the top binding to hold the Wheel dial and the lower binding to hold the World drum. Keep leaves, ribbons, bulbs and corner figures outside card faces. The study reserves the trim, with final relief art still to draw.

### Portrait space budget

These are proposed dimensions in dp for **360 × 740 of usable space** after device insets. Extend the cabinet artwork under system areas. Keep card targets and actions within the safe area. The outer cap and foot take 8 each. The left and right rails take 16 each.

| From top to bottom | Height | What stays visible |
| --- | ---: | --- |
| Wheel or Woe | 94 | Separate modifier hook, dial, Woe count, next roll or respins |
| Lot and Pot | 65 | Two equal meters, round, spin and eligibility |
| Gallows I–IV | 109 | Four fixed targets, orientation, duration or remaining power |
| Main reels | 159 | Four full current cards, shaded neighbors, lock markers |
| Spread | 116 | Four or five ordered slots, companion indicator and Pull availability |
| Actions and warnings | 51 | Selection, legal moves, choice prompt or urgent countdown |
| Control deck | 65 | Fold, payout or final decision, Spin and side lever |
| World mini-reel | 65 | XXI alignment, number, outcome name and World token count |

The 328-wide playfield gives each reel 82 dp. An approximately 76 × 120 face keeps the 112 × 176 asset ratio and leaves room for thin, inactive peeks. Only the middle card of each reel is drawn. Mark this band with arrows outside the cards. Keep the neighboring images dim, silent to screen readers and impossible to select.

On shorter devices, trim peeks, empty trim and spacing first. If necessary reduce the Gallows and Spread art to compact identity plaques while retaining all positions. Aim for at least 48 × 48 dp per touch target. The visible lever knob can be smaller than its hit area. Keep the score, selection strip, main cards and final decision visible. Inspect a card at larger scale for its description and full numeric value.

## What changes during a turn

1. **Spin.** A tap on Spin or a tap or downward pull on the lever sends one spin request. Latch both controls together until the game has resolved. Locked reels hold. Display the signed spin change separately from the current Lot. Keep round and spin limits driven by the game.
2. **Select.** Tapping a card does not spend a move. Show its orientation, mutable value, score contribution and legal verbs in the action strip. A hidden card offers Reveal. Reveal can change the Pot as well as the Lot. The description can expand temporarily and close without changing the board.
3. **Move.** Pull normally takes a draw to the first empty Spread slot once per spin. Respect bonus pulls and exceptions. Drive starts on a reel. Push starts in the Spread. After a verb, outline every legal target on the board and show Cancel. A different lane may be valid. Keep the source marked, including during planned Chariot moves. No drag is required.
4. **Decide.** Read Lot and Pot from the rules after each move. Lot must strictly exceed Pot. Show the shortfall as Pot − Lot + 1 on integer scores. A tie needs one point. Cash Out pays the Pot under ordinary rules. Show the actual payout and distinguish a partial return from a win over stake. Confirm Fold. Pot at or below zero busts.

Always preserve empty positions. Cups, Lovers and Pentacle groups depend on neighbors. Show an inverted Pentacle lock with a Pull hint. Show the Hanged Man's separate lock with its round and next consequence. Keep the Sun restricted to the middle two lanes. An active hanging Sun overrides ordinary Lot scoring.

## Two independent bonus mechanisms

**Wheel or Woe · top.** Keep the dial housing even when dormant. When the Wheel is drawn, indicate the scheduled roll. Show its result and changing Woe count from the game, since inserted cards can change the pool. Its last result can change the Wheel card's value. Avoid presenting it as a separate cash award.

- Give the Wheel its own small hook outside Gallows I–IV. Distinguish Hang above Wheel, Drop into Wheel and Hang Wheel. Offer Release for an occupied modifier hook.
- A held, pinned or loaded Wheel can roll at the round boundary. Upright pinned allows up to three extra respins a round. Each adds Woe. Inverted pinned turns a card instead. Woe closes the mechanism. Keep the board stationary.

**The World · bottom.** The original XXI in the Spread automatically rolls 1–20 each spin. Show upright or inverted, the number and the outcome title. Tap to read a long effect. Even results 2–18 grant World tokens. A token can place a World copy at an empty Gallows. A hanging World can respin that lane alone. Keep the token control when XXI leaves the Spread. Track Moon tokens separately.

The two mechanisms can be active together. Each owns its display. Only the one being managed takes over the action strip. An automatic result must never move the controls beneath a finger.

## Crowded and final states

| Rule event | Space and behavior |
| --- | --- |
| World 17 upright | Fit the fifth and final Spread slot across the existing shelf. |
| World 5 upright | Show Lovers tucked with Chariot, marked ×2. Tapping the stack offers both cards individually. There can be six cards in five slots. |
| Star, Moon, Sun and World drawn | Offer Drive All, explicitly warning that occupied Gallows will be replaced. The jackpot still needs a manual cash-out. A 343 tie stays locked. |
| Moon, Tower or Death active | Attach the phase, collapse threshold or countdown to the affected card. Give a terminal countdown priority in the warning strip. Show banked Moon rewards at risk before ending a run. |
| Fool, Old Scratcher or unusual World choices | Reuse the strip and a temporary choice panel. The Fool blocks spin and cash-out until a Page is chosen or skipped. Six scratch tickets only appear when needed. Keep all legal board destinations visible when targeting. |
| Last Call or Ragnarok | Jam the lever and Spin, remove Fold, and retain final card management. Show the current payout or zero before the manual verdict. Ragnarok takes priority if both deadlines coincide. |

## Scope and sources

**First build** uses portrait lock, no tilt switching, full borders, lever and a tap equivalent. **Optional zoom** hides the outer rails and lever, reuses the width for the cards and retains Spin. **Optional landscape** is a manual Settings choice only. Keep the three board rows together and move the score and controls to a side console. Preserve selection, locks, turn and timers across any view change.

This plan uses [Quick Rules](../../Quick-Rules.pdf), [local v0.5.4](../../index.html) and the local v0.6.0 snapshot at `origin/casino-7` commit `0d2ea39`. The examples assume the latter's five rounds of four spins. The published build has no ordinary 20-spin Last Call. Treat limits and payout tuning as data.

For review, the v0.6.0 source defines score and payout at lines 73–110 and 347–362, World and tokens at 238–308, card movement at 421–448, settlement at 549–575, Wheel at 614–655 and controls at 673–738. The planning files are independent of both game builds.
