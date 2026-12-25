# Tempting Fortune v0.7.4

A virtual slot-machine arcade cabinet built on tarot cards. Play-credit only: no real money.

Extract the archive before opening index.html in a modern browser. The HTML file is the complete published game source, including inline CSS, JavaScript and SVG artwork. No installation, network, API keys or build step is required.

Quick-Rules.pdf is a one-page 5 × 7 inch player reference. Print at actual size or fit to a larger sheet.

## Review

Use a fresh browser profile for isolated testing. The game uses localStorage key arcanaV5 when available. Browser restrictions on local files can prevent persistence. No player save is included.

Start with Practice · Drive All or Jackpot · Final Moon Phase. The Major Arcana and World practice menus let you explore individual results. The live game starts when you select a stake.

Review targets include payout settlement, Moon timing, Ragnarok, card movement, wallet persistence across tabs and readability. The current prototype is a play-credit game. There is no payment service.

Known limitations include a practice hint that can remain after defeating Death.

## What changed in v0.7

The standard coin rules. Trinkets are not in yet.

- **Coins:** Tolcen, Alum, Oric, Lün and Lat, each worth 5 of the one before. Stake 1 to 4 of one kind. Each coin puts 10 points in the Pot, and a cash-out pays 1 coin of that kind per full 10 points. Exchange 5 for 1 either way between runs. You begin with 3 Tolcen and get 1 a day; 5 Moon tokens trade for 1 Tolcen. There is no rescue coin.
- **Practice run:** a full run with the normal rules, no coins in or out.
- **Fortune draw:** each run opens with a number from 1 to 240. Each coin staked is one winning number, and a hit pays 25 coins at once.
- **Devil and Emperor** both upright in the spread: a cash-out pays twice the Lot, up to 2,000 points.
- **Reels** travel a set number of steps from where they stopped, instead of drawing a card at random. Ranges are provisional.
- **Pot:** every spin adds its whole score, up or down. There is no limit on how fast it grows, so Pots can run away.
- **Inverted cards:** each run deals a third of every group upside down: 13 of the 40 suit cards (1 to 10), 5 of the 16 courts and 7 of the 22 Majors. Which ones is chance.
- **Hidden cards:** each card has a 1 in 5 chance of being dealt face down (was 1 in 10), about 16 of 78. A hidden card scores nothing until you reveal it.
- A face-down Major no longer shows its rule text when tapped.

Everything tunable is in the `TUNE` block at the top of the script.

## What changed in v0.6.0

Phase 1 fairness and free-credit fixes:

- A run lasts at most 20 spins: 5 rounds of 4. After spin 20 the lever jams for final management, and **Last call** settles the run like Ragnarok (Lot above Pot pays the Pot, otherwise nothing).
- Cashing out for less than your stake is no longer called a win. The button reads "Take back X of Y" and the result says how much of the stake was lost.
- A jackpot cash-out pays the 343 it shows, not the current Pot.
- The daily 10 credits are paid once per new day. Moving the device clock back and forward no longer pays again, and missed days are not paid in arrears.
- A second tab can no longer overwrite a newer save. Each save carries a revision number; a stale tab takes the newer game instead of overwriting it, and tabs refresh on focus or when another tab saves.
- Payout numbers live in one `TUNE` settings block at the top of the script (stakes, token value, daily credit, Moon payouts, Death timers, jackpot, spin limit, optional Moon token caps). Token caps are off by default: the plan is to make tokens worth spending rather than to limit them.

## Test lab

`lab-kit/` plays the game without a screen: a bug hunter and an economy simulator. It needs Node 20 or newer. From `lab-kit/`, run `npm test`. See [lab-kit/README.md](lab-kit/README.md).
