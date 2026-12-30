# Tempting Fortune work journal

What got done on the game, Dec 21 to 28, 2026. Each entry ends with its current step.

**The DJ-TFR numbers are provisional.** They haven't been checked against the main journal yet, so they may change. `journal.jsonl` holds the same entries in the journal's own format: a tag line, then one line of JSON.

## DJ-TFR-0012 (provisional): Seven research roles looked at the old game, then the skill edge got measured
2026-12-21

Had Claude run seven research subagents over the old game (v0.5.4): economist, theorist, accessibility, interaction, audiovisual, playtester and art director, all into one report. They said the stakes were unfair, some losses looked like wins, there were three credit leaks, and the jackpot paid the current Pot instead of 343. I set runs at 20 spins, 5 rounds of 4. I also said no to one Claude playing all the parts, I wanted real agents with their own skills. On Dec 24 the team looked at why skilled play overpays: a win adds about the same coins at any stake, so small bets pay best. The strongest bot got back about 325% (plus or minus 61) at 1 coin and 154% (plus or minus 18) at 4. Three trial fixes, none of them limit the Pot. No bugs found. I parked it.

**Current step:** finished and parked. The rules it measured got replaced on Dec 25.

**Open questions**

- Is any of this already in DJ-TFR-0003 to 0011? The team's repo files are on GitHub, so part of it may be.

## DJ-TFR-0013 (provisional): Wireframe turned into the playable cabinet
2026-12-24 20:31

Took the wireframe and got it corrected to the real game: 4x3 reels, a 4 card spread, the Pot, the Lot, the World spinner and Wheel or Woe. Put my cabinet, card and menu art in it. Coins are Tolcen, Alum, Oric, Lün and Lat, each worth 5 of the one before. The statistician agent worked out step ranges for the reels (6 to 15 on the first up to 9 to 19 on the last). Blur can be turned off, reverse is a setting, and players don't get to control reel speed. Put runaway Pots back. Added Table View for a sideways phone. Split it into plain source files with a build script so it can be rebuilt.

**Current step:** finished. This is the build everything after sits on.

## DJ-TFR-0014 (provisional): 25 trinkets drawn, named and priced
2026-12-24 23:59

Got pictures for 25 trinkets, then went through and renamed or swapped a lot of them: Light-Up Key Chain, Cloned Hamster, Chick Magnet, Your Own Wallet, Tolcen on a String, Hairy's Morning Oyster, 1 Sciss, Reluctant Egg and so on. Each one then got a price from 1 to 10, a hint and an effect in a store plan. Those effects were for the old rules. Twelve of the pictures ended up on prizes in the new game, that's in its own entry.

**Current step:** finished. Effects for the ones not in the booth are parked until the new rules settle.

**Next**

- Decide what the leftover trinkets do under the new rules

**Open questions**

- Should trinkets priced 7 and up last 10 runs?

## DJ-TFR-0015 (provisional): Look, feel and phone pass on the old rules
2026-12-25 01:14

Had the prototype playtested at phone sizes: bigger text, forgiving taps, and a message bar that says the next step. The skinner and designer agents ranked six feel problems. Losses got fixed so every one has an ending and the game doesn't say "You were over" when I wasn't. Then a polish pass on lights, color and animation. That one went sideways: my cards were already pixelated and got pixelated again. A lot was lost in translation and some usage was wasted by misunderstandings. We got it sorted: ring of lights gone, my World Table demo set as the target look, original Queens, Knights and Pages back, cards land where I drop them, stuck card fixed. Also got 22 placeholder stickers for the Majors until the real art is commissioned.

**Current step:** finished. The Major stickers are placeholders, waiting on commissioned art.

**Next**

- Commission the Major Arcana art

## DJ-TFR-0016 (provisional): The machine's voice, and no drawn host
2026-12-25 15:16

Worked out how the machine talks. Started with Old Scratcher as the villain, then a fortune teller Lady Luck, then dropped any drawn host. The cards are the characters and the game itself is the personality, kind of like Jimbo in Balatro. Got a voice guide and a list of lines, picked Voice 1, then went through and edited the lines myself. Ten losing lines are down and 13 idle lines are drafted.

**Current step:** waiting on me to OK the last lines. They aren't in the game yet.

**Next**

- Decide on the three lines Claude flagged
- Shorten the 7 of 153 lines that don't fit on one row
- Put the lines in the game

**Open questions**

- Do I drop these three: "just clear the apps cache you big baby", "dont stop now", "press your luck?"

## DJ-TFR-0017 (provisional): Simplified to Bachelors Abiit, plain core game built
2026-12-25 15:27

Decided the only way to finish on time with a balanced game is to simplify. Sent in the Bachelors Abiit rules and the Rem lore and answered the open questions. Claude's first test bot played carelessly and called the rules broken, and I had to correct that. Then got a plain page with just the core game: touch a card and see the Pot/Lot for every space it fits. My worked example came out right at 7/25, 22/8 and 14/28. Played it, and in the context of a slot game it's kinda perfect, very volatile. Had an inversions switch added to try it with them off. With one claim a draw, off was almost impossible: a simple test player lost all 4,000 of its 2 coin runs in round one.

**Current step:** finished. These rules replace the old v0.7.4 ones.

## DJ-TFR-0018 (provisional): Cheater box for testing
2026-12-25 16:31

Got a separate test copy of the game with a green TEST button, so I can pick the next cards, fill the Lot and Gallows, set the Pot, round and coins, or jump to any ending. First version was for the old rules, so it got rebuilt for Abiit. The normal game and its coins aren't touched. It turned up a payout problem: under the rules that day the Lot topped out at 114, so the most anyone could cash out was 11 coins, whatever they bet. The once in a while 200 to 300 smash can't happen like that.

**Current step:** tool is finished. The payout problem is still open.

**Next**

- Fix payouts so a big smash is possible

**Open questions**

- Claude offered to test a few payout rules. Do I want that?
- Does the 11 coin ceiling still hold with the ten Coffin rules on? It wasn't rechecked in what I have.

## DJ-TFR-0019 (provisional): Game Boy sounds and my theme song
2026-12-25 16:43

Got 38 lo-fi Game Boy sounds made in code, plus a page to test them on. I sent detailed notes and those became pack 2: new lever chord, Pot and Lot swapped, the wah wahhh on a fold, the Ragnarok heartbeat, off-key misses. They went into the prototype, and that pass also fixed five timing slips, a first pull loss that was silent and a bug that closed the page. The skinner agent then tuned levels so losses sit quieter than wins. My theme song became a 39 second jackpot tune, a short big win and a 46 second menu loop. Later I couldn't hear it on the menu, turned out it was way too quiet and started late, so it's about 13 dB louder now and plays from the first tap until a game starts.

**Current step:** finished, except me picking the card flip sound and checking the levels by ear.

**Next**

- Pick card flip A, B or C
- Listen to the before and after levels

**Open questions**

- Card flip sound: A, B or C?

## DJ-TFR-0020 (provisional): New rules in the cabinet, machine art and card menu
2026-12-25 16:46

The Abiit rules went into the full cabinet with a Coffin card in settings that locks during a run. Moves that end the run show red. I picked the pixel look for the machine from a before and after, and the whole machine got converted to match. The cards weren't touched. Then the UI fixes: starting a game goes indoors to the purple cloth table, bigger cards, brass and wood match the pixels. For the card menu I asked for red marker and flips: face, hint, description, blank back, face. Tried a hand holding the card, didn't like it, took it out. Visuals are on point.

**Current step:** finished, waiting on my card readings and the full Arcana effects.

**Next**

- Write the 66 card readings
- Send the full Arcana effects column

**Open questions**

- Does "hint" mean where the card can go? That was Claude's guess.

## DJ-TFR-0021 (provisional): Claim as many cards as fit
2026-12-25 17:11

No inversions was very very hard, not really a friendly design. So I changed it: players can add as many cards to the Lot as they want, so long as the spaces are valid. Whatever's left goes to the Pot on the next pull. In test runs with inversions off and 2 coins, cashing out after round one went from almost never to about 50 to 65% of runs. Going on to round two drops it to about 12%, so off is a grab and run game. With inversions on it gets past round one about 75% of the time, but most wins still pay less than the bet. Played it, this is awesome.

**Current step:** finished. Payout balance is still open.

**Next**

- Balance payouts

**Open questions**

- Should a placed card be undoable? Right now it isn't.

## DJ-TFR-0022 (provisional): Real mechanical reels instead of a shuffled deck
2026-12-25 22:02

The game was a shuffled deck dressed up as a slot, so I laid out how a real mechanical one works and had it built. Four reels, 17, 16, 16 and 17 cards, no reshuffle. Each pull is one full turn +3, then it slows by halves, with stored coin flips and a brake that catches before or after the bar. Where it stops is the card you get. Bard always starts on reel 1 and Lass on reel 4. Inversions felt heavy, so every run now starts with exactly 33 of 66 inverted. The 16 card reels could get stuck on the same few cards, so I sent it to the statistician agent. The real rule is that steps and card count can't share a divisor, so +3 alone doesn't do it. How long you hold the lever now nudges the reels 0, 1 or 2 steps, and that's what unsticks them. Hung cards drop into the reel under their hook. Badly stuck reels went from about 1 run in 4 to practically none. 79% of test runs get past round one, about the same as before.

**Current step:** finished, with one decision left on repeats.

**Open questions**

- Should a reel about to stop on the same card again roll on to the next one? The same card came up 3 or more times in a row in 26% of long runs.
- Should every Major count as 10 in the Pot but its own small value in my Lot? That's how I remembered it, the game uses the same value in both.

## DJ-TFR-0023 (provisional): Groom and Bride is a core rule
2026-12-25 22:18

Added the keystone rule of Bachelor. The groom (Bard) is worth 0 and goes on any male sort or an empty space. The bride (Lass) is worth 22 and goes on a female sort worth 22 or more, or on the Bard no matter what. On a female sort she's the Spinster, on the Bard they're the Bride and Groom, inverted she's the Cross Wife. In 2,500 test runs at 2 coins, going bankrupt in round one went from 13% to 16%, and being doomed on the first pull went from 2.0% to 2.6%. Weddings are rare, about 1 run in 75 by the end of round one.

**Current step:** finished.

## DJ-TFR-0024 (provisional): Prize booth, wallet and Coffin card
2026-12-25 22:32

I don't want rule bloat, so players buy trinkets that add rules and learn as they go. New players start with the basics and no inversions. They buy their own wallet back from the prize booth, and the Coffin card is inside with inversions already on it and room for 5 more rules. Each rule trinket adds one rule to put in a spot. The wallet costs 5 Tolcen, about 1 or 2 runs for a careful test player. There's a free Tolcen every day so nobody gets stuck. Problem found: with inversions off, a 1 coin bet pays back about 2.7 coins, because payouts follow the Pot and not the bet. That makes every prize cheap.

**Current step:** finished. The 1 coin payout is an open balance bug.

**Next**

- Fix 1 coin bets with inversions off

**Open questions**

- The prices are Claude's drafts. Do I want to change them?

## DJ-TFR-0025 (provisional): Ten Coffin rules
2026-12-25 23:37

Wrote ten more rules for the Coffin card: Orthodox, Pagan, Bleeding Hands, Crosswife, Blind Bitch, Peasants, Strange Bedfellows, Hanging the Sort, Ogre and Paragon. All ten got built and tested, alone and in the strong pairs. The bot said Pagan was far too strong, Blind Bitch with only one flip a pull lost all 2,500 runs so flips stay free, and Hanging the Sort did worse than no rule. The Pagan number was wrong because the Page rule was misread, fixed on Dec 27 in its own entry.

**Current step:** built, waiting for me to play them and settle the guesses.

**Next**

- Play the ten rules

**Open questions**

- How does a face down card get revealed in Blind Bitch? Free flips is a guess.
- Peasants: when the card drops, does the Pot get just its value back? That's the guess.
- Keep or drop "Page is 1 or 11"?

## DJ-TFR-0026 (provisional): Prize pictures, coin slots, Magic Button, no safety nets
2026-12-26 00:33

Called it enough for an alpha. My prize pictures went on the rule trinkets, like Family Jewels for Crosswife and Golden Cap for Ogre. The coin slots were kinda not working: tokens were covering the slot, the bet buttons were cut off sideways, and it could ask for 2 coins when I had 1. All fixed. The Magic Button is now a prize for 1 Oric, and until it's bought there's a hole with wires poking out. A second Coffin card is a prize too, it adds five more rule spots. Then I had the safety nets taken out: Practice mode and the warning that made you pull twice. One pull is final. The lever ignores taps for about half a second after the reels stop, so a double tap can't end a run by accident.

**Current step:** finished.

**Next**

- Decide what the Magic Button really does

**Open questions**

- What does the Magic Button do in the end? For now it opens the Coffin card.
- Is 2 Oric right for the second Coffin card?
- Should "Fold this run?" go too?

## DJ-TFR-0027 (provisional): Android alpha app, versions 1 to 3
2026-12-27 11:12

Got the game wrapped as an Android app with gradlew. Three versions in one night, Dec 26: the first at 00:06, the second at 00:17 with the coin slot fix and new prizes, the third at 00:38 without the safety nets. Each one installs over the last and is built to keep the save. Testing was the slow part. The Android 14 emulator crashed on any web page, GitHub's Android 15 one worked, then the close and reopen step failed. I skipped trying it on an emulator at home and said I'd use a real phone. I ran the GitHub test again on Dec 27 and it passed every step, including a run surviving the app being fully closed. Merged PR 13 into rodeo, which also put the new game on GitHub for the first time.

**Current step:** finished on the emulated phone, waiting on a try on a real one.

**Next**

- Install it on a real phone and play

**Open questions**

- The phone test can still fail now and then from tapping too early. Fix it or leave it?

## DJ-TFR-0028 (provisional): Pagan Pages, the Ogre and the zero cards, app version 4
2026-12-27 18:09

Sorted out some card values. The first try made Pages worth 1 everywhere, which wasn't what I meant. Pages are only worth 1 when playing Pagan, because you start with them, but they still stack like an 11. Otherwise a Page is 11. The 0 cards stay, a 0 means the Pot doesn't jump that turn. I was mixed up about the Ogre: Ogre is the playstyle and Beast is the card it uses. In Pagan an Arcana worth up to 11, like the Seer, can go straight on a bare Page. Pagan is fair now with inversions on, about 0.50 back per coin against 0.54 with no rule. With them off, a 1 coin bet still gets back about 2.6, or 3.5 with Pagan. App version 4 has this and passed the emulated phone test. Merged PR 14. On Dec 28 I settled that a hung sort counts just its top card, same as it's built.

**Current step:** finished, waiting on version 4 being played on a real phone.

**Next**

- Play version 4 on a real phone
- Fix 1 coin bets with inversions off

## DJ-TFR-0029 (provisional): New game is on main, where Tempting Fortune stands
2026-12-28 14:37

Merged rodeo into main with PR 15, so the new game and the Android app are on main. Right after that I merged PR 9 into rodeo, which is the economist agent's wallet rerun and the trinket store study, both for the old rules. So rodeo is one merge ahead of main and there are no open pull requests. That's the last of the build work up to now.

**Current step:** waiting on me: play app version 4 on a real phone, then decide on payouts.

**Next**

- Play app version 4 on a real phone
- Decide on payouts: most wins pay less than the bet with inversions on, 1 coin pays too much with them off
- Bring PR 9 over to main next time rodeo is merged
- Write the 66 card readings and send the Arcana effects
- Work out a way to play on iPhone
