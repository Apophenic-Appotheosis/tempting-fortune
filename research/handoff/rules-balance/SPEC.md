# Spec: game rules and balance

What must hold for the rules of Tempting Fortune. Quotes are Aush's own words. Where the text and the code disagree, `index.html` wins. Change this file only when Aush decides something.

## Standing rulings

- **No limit on Pot growth** (Aush, 2026-12-24, 10:45 PM): not while the player leads, not while behind, not in any round. "no no not good undo the pot can score when it scores, if we need to work in run away pot control increase the liklyhood of inversion"
  - Inverting more cards is the only approved control on runaway Pots. Explain any other idea to Aush in plain words before building it.
- **A third of each group inverted** (Aush, 10:48 PM): "1 in 3 should be plenty... hmm is that for all cards? myabe try 1/3suit cards 1/3 upper hand and 1/3 majors too how many run it by the statistician have them run a projection for 1-10s and minor arcana its harder to guess what will happen with major thats why we need the pt"
  - Built as an exact count every run: 13 of 40 suit cards (1 to 10), 5 of 16 courts (our reading of "upper hand"), 7 of 22 Majors. The Majors are to be judged by playtest ("pt"), not by bots.
- **Hidden cards doubled** (Aush, 10:49 PM): "double it". Each card has its own 1 in 5 chance of being dealt face down, was 1 in 10.

## Targets, in Aush's words

- "It's a slot machine we can't give up big wins we have to find a different way to balance it"
- "runaway pots are important to the game mechanic thats why theres a limited number of rounds but as long as the players have a slow drain and windfall experience with a reasonable skill curve its fine"
- "There is a skill curve for people who are willing to learn it I like that but it should be a little reward skill curve with high luck payouts"
- "A skilled player should break even successfully more often"
- "Players need to lose. Especially unskilled it's brutal but it's the only way to manage coin value"
- "What I've been reading suggest that it is better to be a little bit mean in this case"
- "yes we can tinker with luck and trinkets once the standard is nailed down."
- Reels: "that step count should be minimum of 3,3,4,5 a with a slowdown off of between 5 and 3 for th first two and between 4 and 6 on the third and 5 and 8 on the last one this is not a final call ask statistician to find a good range that will evenly distribute the odds on each wheel across a round (what i mean is after 4 spins the cards on a standard reel should all have a pretty even chance of being drawn"
- Reels: "letting players set real speeds is a nonstarter"; "they cant decide whats on any given reel at the start and they cant set how far or fast a reel will travel"; "for the player we can offer this: turn off blur or reverse wheel directions"

## The team's number for each target (ours, not Aush's)

- Casual bot gets back 70 to 90% of its stake, at every number of coins.
- Best skilled bot gets back 90 to 110%, and ideally no bot stays above 100%.
- Skilled return is at most 1.4 times casual.
- Big wins stay: a 25-coin luck win, and wins of 200 points or more.

## Rules as built (v0.7.4)

- A run is 5 rounds of 4 spins. After spin 20 the lever jams and Last call settles it.
- Coins: Tolcen, Alum, Oric, Lün, Lat, each worth 5 of the one before. Stake 1 to 4 of one kind. Each coin puts 10 points in the Pot. A cash-out pays 1 coin of that kind per full 10 points; the rest is lost. Exchange 5 for 1 either way, between runs.
- Begin with 3 Tolcen, 1 more each day. 5 Moon tokens = 1 Tolcen. No rescue coin. A full practice run is free.
- Fortune draw when a run starts: a number from 1 to 240, one winning number per coin staked, 25 coins paid at once.
- Devil and Emperor both upright in the spread: a cash-out pays 2 x Lot, up to 2,000 points. Jackpot pays 343 points (34 coins).
- The Pot starts the player 22 points behind (18 at 4 coins) and takes the whole score of every spin, up or down.
- The deal inverts a third of each group and hides 1 card in 5. Effects that re-deal cards during a run (the Tower, Star, Magician and Wheel) still use 50/50.
- Trinkets, reel breaks and roll over are not built. The tested luck trinket kept the shuffle with the most upright cards; every deal now has the same number, so it needs a new idea.

The numbers, from the `TUNE` block at the top of `index.html`:

```
round:4,rounds:5,stakes:[10,20,30,40],tokenCredits:10,
reelSteps:[[3,3,12],[3,4,13],[4,4,13],[5,4,14]],
behinds:[22,22,22,18],payTop:9999,
inverted:1/3,hidden:1/5,
startCoins:3,dailyCoins:1,moonCoin:5,coinPay:true,coinChange:0,
draw:'start',drawCards:[1,2,3,4],drawDeck:240,drawPrize:250,
combo:'lot',comboPairs:[[15,4]],comboPrize:250,comboMul:2,comboMax:2000,
jackpot:343,deathSpins:6,ignobleDeathSpins:3,
```

`reelSteps` is [minimum, shortest slowdown, longest slowdown] for each reel: 6-15, 7-16, 8-17 and 9-19 steps in total. Provisional: Aush hasn't confirmed them.

## The ethical line

- Free download, no ads, no membership, no purchases. Coins are in-game only.
- No auto-spin or turbo. No refill offers after a bust. No net loss shown or sounded as a win. No rigged near misses.
- Odds never depend on the wallet or on past results. Every choice changes the outcome, and chance is labelled as chance.

## Limits on the work

- Aush decides game changes. Try ideas with `--tune` or as a variant in `lab-kit/reports/variants/`.
- Keep the "Merry Christmas" welcome note.
- Confirm on seeds nobody has used, and compare settings only on the same seeds.
