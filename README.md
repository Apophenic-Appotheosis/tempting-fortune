# Tempting Fortune v0.5.4

A virtual slot-machine arcade cabinet built on tarot cards. Play-credit only: no real money.

Extract the archive before opening index.html in a modern browser. The HTML file is the complete published game source, including inline CSS, JavaScript and SVG artwork. No installation, network, API keys or build step is required.

Quick-Rules.pdf is a one-page 5 × 7 inch player reference. Print at actual size or fit to a larger sheet.

## Review

Use a fresh browser profile for isolated testing. The game uses localStorage key arcanaV5 when available. Browser restrictions on local files can prevent persistence. No player save is included.

Start with Practice · Drive All or Jackpot · Final Moon Phase. The Major Arcana and World practice menus let you explore individual results. The live game starts when you select a stake.

Review targets include payout settlement, Moon timing, Ragnarok, card movement, wallet persistence across tabs and readability. The current prototype is a play-credit game. There is no payment service.

Known limitations include a potential stale-save overwrite with concurrent tabs and a practice hint that can remain after defeating Death. The source preserves the published version for review.

## Test lab

`lab-kit/` plays the game without a screen: a bug hunter and an economy simulator. It needs Node 20 or newer. From `lab-kit/`, run `npm test`. See [lab-kit/README.md](lab-kit/README.md).
