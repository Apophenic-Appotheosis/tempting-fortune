# Coins, trinkets and a mean economy · Skinner · 2026-12-24 · v0.6.0

## Question
Aush's direction (`reports/2026-12-24-coins-luck-frame.md`): trinkets sold only as "lucky", a 5-to-1 coin ladder, and a slightly mean economy. What makes each one fun and honest? Does the evidence support "players value what they can't maintain"?

## Method
- Read the frame, `assumptions.md`, `behavior.md`, `sources.md`, my two earlier notes, and the wallet, daily credit, rescue and practice code in `index.html`.
- Opened new sources, listed at the end with how much I could read. Pages were read through a tool that answers questions about the text, so check the original before quoting a number elsewhere.
- No simulations. Labels: **[E]** evidence, **[C]** read in code, **[A]** arithmetic, **[I]** my inference. *Working* thresholds are mine. Streak figures assume Aush's target of 1 win in 3 and independent runs; the real rate must come from `tf-statistician`.

## Short answer
| Idea | Verdict | Main condition |
| --- | --- | --- |
| Trinkets sold as "lucky" | **Good with changes** | The luck is measured, and the shop says it is small, that the method is secret, and that you can still lose |
| Coin ladder | **Good with changes** | Every stake shows its worth in tolcen; changing coins is free both ways and never automatic |
| A little mean | **Good with changes** | At zero coins there is still a full practice run, and every loss shows what beat you |
| "They value what they can't maintain" | **Partly supported** | Rare and hard-won: yes. Taken away: not shown, and one close test points the other way |

Nothing here crosses the line as directed. Three details would, if built carelessly: published odds that quietly ignore trinkets, a trinket offer after a loss, and coins that merge upward by themselves.

## 1. Trinkets

### When "lucky" is honest
1. **It works.** Over many paired shuffles, the same player does better with it than without it, and the interval excludes zero. If a retune removes the effect, the word goes too.
2. **It works every time it's active.** Screening skips brutal shuffles on every covered run.
3. **It is blind.** Same seed and same trinket give the same shuffle, whatever the wallet, stake, run count or losing streak.
4. **It stops at the first spin.** Nothing in a run changes because of a trinket.
5. **The secret is admitted.** "We won't say how" is honest. Silence that lets the player think it's only decoration, or a sure thing, isn't.
6. **The price is honest.** The frame wants it to cost a bit more than it returns for a skilled player. If it also loses coins for casual players, "lucky" is true of the cards and false of the wallet. Say it's for fun, not profit.

**The published odds need a label.** The frame says trinkets never change published odds. But a trinket with a real effect does change how often its owner wins. Both hold only if the odds are headed **"Without a trinket"**, with the line "A trinket makes these a little better." The rule should read: *trinkets never change the odds shown for ordinary runs.* RTS 3 asks for rules on how features behave, and says how to state a return where skill matters [E, rule; doesn't bind us].

### Exact wording
**Shop:**
> **Lucky Coin** · A little lucky. Lasts 3 runs.
> The luck is real, but small. How it works is our secret.
> You can still lose, and most runs do. Buy it for fun, not for profit.

**While active, in one fixed place away from the stake buttons:** "Lucky Coin · 2 runs left"

**Rules text:** "Trinkets are chosen before a run and never change a run once it starts. They don't know whether you've been winning or losing. No run is ever due."

"Most runs do" and "not for profit" must match the measured numbers, or be changed.

**Never say:** "Your luck is about to change", "You're due", "Lucky streak", "Your Lucky Coin paid off!", "Unlucky? Try a trinket".

### Strength in words
Yes. "Lucky" alone invites people to imagine a big effect; "a little lucky" corrects that and gives nothing away.
- Start with **one** strength.
- Add "lucky" and "very lucky" only if their measured effects are in that order with intervals that don't overlap.
- Don't add numbers in the shop. They would end the mystery Aush wants, and the words do the honest work. [I]

### Keeping it optional
- Tune every mark in the frame **with no trinket**. If casual return only reaches 70% with one, it's a tax.
- One active at a time. No stacking, no auto-renew.
- It can't be bought if that leaves less than one coin to play with.
- Never offered on a result screen, at zero coins or on the stake screen. It lives in its own shop.
- No clock expiry, limited stock or "last chance".
- *Pass:* 6 of 8 testers say you can do fine without one (*working*).

### Not feeding "luck is due"
- Across five experiments (over 12,000 people, coin tosses) chance successes made people more hopeful and more willing to take risks, chance failures made them more cautious, and failure had the larger effect (Roberts 2025) [E, medium for us: coin tosses, not a game]. People read luck as a trait.
- Students made to feel personally lucky staked more: about 6.4–7.1 tokens against 2.8–3.9 (Wohl & Enzle 2003; 30 and 100 students, hypothetical tokens) [E, low]. A later study failed to replicate a related finding by the same authors, that people hand choices to a lucky person (107, 68 and 74 students) [E, low].
- "Lucky" words don't improve performance: two replications of the lucky golf ball study (124 and 111 people) found d = 0.05 against the original 0.83 [E, high]. So the label alone does nothing. The effect has to be in the shuffle.
- So never credit a win to the trinket or blame a loss on its absence, and never show wins "with" and "without".

### How long it lasts
**Several runs; start at 3 (*working*).**
- One run ties the trinket to one result, which breeds superstition, and makes buying a chore before every run. [I]
- Three still often disappoint: at 1 win in 3, about **30%** of three-run trinkets see no win [A]. The shop text has to prepare people for that.
- Count runs, not days. Practice runs don't use it up.

### A free first trinket
**Good, with conditions.** It teaches the feature and softens the first runs in the open, unlike the dropped hidden buff.
- Everyone gets the same one at the first start, never as a reaction to losing.
- The player chooses when to use it.
- It says what happens next: "A gift. A little lucky for 3 runs. After that, the cards are back to normal." Otherwise early play misrepresents the game.
- One only. A second gift after a bad streak would be history-based help.

## 2. Coin ladder

### Will people misjudge the stake?
**Probably some will. The direction isn't certain.**
- With unfamiliar currencies, people lean on the face number and adjust too little for the rate: they overspend when a small number stands for more, and underspend when a big number stands for less (Raghubir & Srivastava 2002) [E, medium, abstract only]. "1 loon" is a very small number.
- Pulling the other way, people part with one large note less readily than the same sum in small notes (Raghubir & Srivastava 2009) [E, medium, abstract only]. A later paper suggests part of that is people matching the note to the price (Reutskaja 2020; mostly hypothetical choices) [E, medium]. This one helps Aush: a pent may feel worth guarding.
- **Our design adds its own trap.** Pot 10 looks identical for a tolcen and a loon, though the loon stakes 125 times as much. [A]

| Coin | Worth in tolcen | Days of daily coins, if one tolcen a day [A] |
| --- | --- | --- |
| Tolcen | 1 | 1 |
| Pent | 5 | 5 |
| Tithe | 25 | 25 |
| Loon | 125 | 125 |

One lost loon run is four months of daily coins. That is the biggest sting in the whole plan.

### Showing value plainly
UK rules allow tokens only with the matching value clearly visible and the conversion displayed (RTS 2A) [E, rule]. Do the same with tolcen as the base:
> **Stake 1 pent** (worth 5 tolcen)
> Pot starts at 10. Every 10 points pays 1 pent.
> You have 1 pent and 3 tolcen (worth 8 tolcen).

- Results use the same form: "Lost 1 pent (5 tolcen)."
- Each coin has its own shape as well as colour and size.
- **Never show pennies or a currency sign.** "About a penny" is fiction, and a cash figure would make it look like money.
- **Rounding needs a rule.** Pot 27 pays 2 coins, 3 coins or 2.7? If it rounds down, say so before the cash-out: "27 points pays 2 pents." A Pot of 14 on a one-coin stake then pays 1 coin: break-even, no celebration.

### Moving up and losing
- **Change is free, both ways, at any time, and never automatic.** If 5 tolcen merged by themselves, the player would be pushed to a higher stake without choosing it.
- **Don't make up the best deal.** Going from 4 tolcen (Pot 40) to 1 pent (Pot 10) costs one more tolcen and resets the Pot to its easiest size. If that is clearly better value, the game pays people to climb. The frame's 15-point mark covers this; it matters more than any wording.
- **Before a tithe or loon run**, one plain confirmation: "This stakes 25 tolcen, most of what you have." Two equal buttons.
- **After losing:** state the loss, what's left and what it buys: "Lost 1 pent. You have 3 tolcen, enough for 3 one-coin runs." No coin preselected, no "win it back", no loan, no prompt to change up.
- **Keep the memory, not the coin.** "First pent" stays in a record after the pent is gone. See section 4.

*Tests:* 7 of 8 can say how many tolcen 1 tithe is after two minutes; 7 of 8 can say which risks more, 4 tolcen or 1 pent; no one calls 1 loon "a small bet" (*working*).

## 3. A little mean

### When losing is fun and when it only stings
| Fun | Only stings |
| --- | --- |
| The player sees a mistake they could fix | The Pot ran away and nothing would have helped |
| The loss was expected and the price was clear | The game hinted at a win, or hid the odds |
| It happened at a real decision: one more spin, or cash out | It was settled on spin 2, with 18 to go |
| There is something to try next | The day is over and nothing is left to do |

- Players who blamed themselves rated a game higher than those who blamed its difficulty: 4.9 against 3.9 of 10, p < .016 (Juul 2009; 85 self-selected, mostly male players, one prototype) [E, low–medium].
- In interviews, failure frustrated when it meant no progress, unfair situations or meaningless choices, and less when players expected it (Ballou & Deterding 2023; 12 players) [E, low for size, useful for causes].
- In about 262,000 players of a casual competitive game, losing went with leaving. The effect of losses in a row depended on level (Kang 2024) [E, medium, abstract only: other game, against people].

So "mean" works when the loss is **legible, expected and partly theirs**. The runaway Pot is the main threat: Aush says it ends most runs. Every result should show what beat you: "Pot 64, your Lot 41. The Pot passed you on spin 7." Show the same line after wins, so it isn't a losing-streak nudge.

### Zero coins
**What the code does now [C]:**
- `finish()` (line 361) gives 10 credits whenever the wallet drops below 10. "No other rescue" means removing it.
- `practice()` (line 709) deals **staged boards** starting at Pot 80, and `lastCall()` (line 550) skips practice, so it has no 20-spin end. It teaches cards; it isn't a run.
- The daily credit is checked **only when the page loads** (lines 12–14), and the day changes at midnight UTC. With the rescue gone, someone who leaves the page open gets no coin until they reload.

**Why it matters:** at 1 win in 3, a player on their last coin is finished for the day about 2 times in 3 [A]. On one coin a day, the median day is a single lost run.

**What they should get:** a **full practice run**. Same rules, same 20 spins, same ordinary odds, one-coin Pot, no trinket. It pays no coins and sets no records. Unlimited, and open to everyone all the time, not just at zero.
> No coins left. You get another one tomorrow.
> [Practice run] [Stop for today]

Equal buttons. No countdown, shop, loan, notification or watch-to-earn. The word "Practice" stays on screen for the whole run, and a practice win gets a quieter result: "Practice win. No coins paid."

**Option for Aush:** let missed daily coins wait, up to 5. It still pays one a day, so it's no more generous than turning up daily, and it removes the "come today or lose it" pull.

### Early losing streaks
At 1 win in 3 [A]:
| Starting coins, one coin a run | Chance a new player loses them all without a win |
| --- | --- |
| 3 | 30% |
| 5 | 13% |
| 8 | 4% |

- **Start with 5 tolcen**, given as loose tolcen so nobody opens with a one-pent bet, plus the free trinket. Everyone gets the same.
- In a randomised test on about 575,000 new players of a football game, bigger starting balances raised day-1 and day-7 return, and the larger group also made bigger purchases (Živić 2017; company data, company authors) [E, medium]. A generous start didn't make currency feel worthless.
- **Say it up front:** "Most runs lose. A good one makes up for a few." Expected losses frustrate less.
- **Teach.** Suggest one practice run before the first coin. Skippable.
- **Never** soften the odds after a streak or guarantee an early win.
- *Warning sign:* 2 or more of 8 new testers say after three losses that nothing they did mattered (*working*).

## 4. "Players value what they can't maintain more than what they can"

| Effect | What the evidence shows | Supports the claim? |
| --- | --- | --- |
| **Loss aversion** | Mean 1.955 across 607 estimates: losses weigh about twice as much as gains (Brown 2024) [E, high on average]. For small amounts it vanished: a $6 win against a $6 loss was taken about 51% of the time (Zeif & Yechiam 2022; about 2,000 people, mostly hypothetical) [E, medium] | **No.** It says losing hurts, not that the lost thing is loved more. For play coins it may be weak |
| **Endowment** | People ask more to give up what they hold. Causes disputed: one study ties it to beliefs about price (Achtypi 2020), another removed it in exchanges by letting people taste the chocolate (McGranaghan & Otto 2022) [E, medium]. In RuneScape, 28% of novices swapped a given item, against 79% of the most experienced (Munro 2008; 90 players, working paper) [E, low–medium] | **Partly.** It needs people to **hold** the thing. It may fade with experience |
| **Scarcity** | Raises value and intention to buy across 416 effects in 131 studies (Barton 2022, abstract only) [E, high that it exists]. Cookies that had **just become** scarce were rated above always-scarce ones, but **taste didn't change** (Worchel 1975; 134 women students) [E, low–medium] | **Yes, for rarity.** The closest support Aush has. Rare looks precious; it doesn't make play more enjoyable |
| **IKEA** | People pay more for what they built **and finished**: $1.46 against $0.59 for builders stopped before the end. When their Lego was taken apart, the premium was no longer significant (Norton 2012; 39 and 118 people) [E, medium; a 2017 conceptual replication supports the basic effect] | **Against.** Effort adds value when the result is completed and kept |

**How far it goes.** The evidence supports **"players value coins that are rare and hard-won."** It doesn't show **"players value coins more because they keep losing them."** None of these studies tests a coin that is repeatedly won and lost in a free game, so this is a judgement from neighbouring evidence.

**What that means for pents:**
- Rarity is a fair tool. Keep pents scarce and losable.
- Let players *hold* one for a while. If nearly every pent vanishes in the next run, there's no time to care about it.
- Make getting one feel finished: a small moment, and "First pent" kept in a record. The coin can go; the achievement can't. That gives Aush the bite without wiping out the effort.
- *Ask the statistician:* how many runs does a casual player's first pent last?

## Aush's test, applied
| Feature | More fun | Only pulls back, or only stings |
| --- | --- | --- |
| Trinket mystery | Guessing, ritual, talk between players | Offers after losses, expiry by clock, credit for wins |
| Coin ladder | A visible climb, rare coins worth guarding | Hidden value, automatic merging, a better deal for climbing |
| Losing often | Legible losses, rare big wins | A runaway Pot with no answer |
| One coin a day | Makes a coin matter | Missed coins lost, countdowns, nothing to do at zero |

## Playtest G3 (staged builds, 8 adults, 2 over 60, free to stop)
Tell testers the boards and wallets are staged. Pass marks are *working*.

| Show or ask | Pass |
| --- | --- |
| Trinket text: "What does this do?" | 7 of 8: "a bit luckier, not guaranteed". 0 of 8: "I'll win" |
| "Will you end up with more coins by buying it?" | At most 2 of 8 say yes |
| Three losses with a trinket: "Is the next run more likely to win?" | 7 of 8 say no |
| "Is a trinket needed to do well?" | 6 of 8 say no |
| "Which risks more, 4 tolcen or 1 pent?" | 7 of 8 correct |
| After a lost pent: "What did you lose, and what's left?" | 7 of 8 correct |
| After each loss: "What beat you? Could you have changed it?" | Most name a cause; follow up every "nothing" |
| Zero-coin screen: "What can you do now?" | 8 of 8 find practice and stop |
| "Did you want to keep playing, or feel you had to?" | Every "had to" is followed up |

Eight people find wording problems. They can't show rates or long-term habit.

## Recommendations
| P | Change | Expected effect | How to verify | Ethical line |
| --- | --- | --- | --- | --- |
| P1 | Full practice run before the rescue is removed | Zero coins isn't a dead end | G3; code check that nothing is paid or recorded | Passes |
| P1 | Head the published odds "Without a trinket" | Trinkets and odds are both true | Paired runs with and without | Needed to pass |
| P1 | Tolcen worth beside every stake, prize and loss; free manual change | Stakes read correctly | G3 | Needed to pass |
| P2 | One trinket, "a little lucky", 3 runs, wording above | Fun mystery, honest claim | Measured effect plus G3 | Passes with conditions |
| P2 | "What beat you" line on every result | Losses teach | G3 | Passes |
| P2 | Start with 5 tolcen and one gift trinket | Fewer new players broke before a win | Statistician, then G3 | Passes if the same for all |
| P2 | Daily coin checked while the page is open; local midnight | No missed coins | Clock test | Passes |
| P3 | Missed coins wait, up to 5; "First pent" record | Less pull, more pride | Aush decides | Passes |

## Red flags
1. Published odds that don't mention trinkets.
2. A trinket offered after a loss or at zero coins, or credited with a win.
3. The marks being met only with a trinket on.
4. Pot 10 looking the same for a tolcen and a loon.
5. The rescue removed while practice is only staged boards.
6. A penny sign anywhere. If coins are ever sold or paid out, every verdict here lapses.

## For others
- **`tf-statistician`:** the trinket's effect for `simple` and skilled bots, paired by seed; its net cost for both; share of 3-run trinkets with no win; the return lost to rounding; 4 tolcen against 1 pent; how long a first pent lasts; days at zero; chance of losing 5 starting tolcen with no win at the real win rate.
- **`tf-theorist`:** can a player restart, reload or change seed until the shuffle looks good? Is it best to save trinkets for high coins? If so, a cheap trinket on a loon run is a bargain, because its price is fixed while its value scales with the coin.
- **`tf-designer`:** coin shapes, the tolcen line, the zero-coin screen, the word "Practice" on screen all run.
- **`tf-orchestrator`:** which coin do Moon tokens pay in? They are a second income today and are kept on a bust. Add the sources below. I wrote only this note, as asked, so `behavior.md` and `playtesting.md` aren't updated. My 23 December note leaned on the rescue; the daily coin plus practice now has to do that job.

## New sources (opened 2026-12-24)
| Source | Tier | Read | Setting |
| --- | --- | --- | --- |
| [Brown, Imai, Vieider & Camerer (2024), *J Econ Lit* 62:485–516](https://www.aeaweb.org/doi/10.1257/jel.20221698) | A | Abstract only | Meta-analysis, 607 estimates, 150 articles |
| [Zeif & Yechiam (2022), *Judgm Decis Mak* 17:1015–1042](https://dlab.sauder.ubc.ca/sjdm/journal/22/220414/jdm220414.html) | A | Page | Online adults, mostly hypothetical |
| [Achtypi et al. (2020), *Decision* 8:16–35](https://pmc.ncbi.nlm.nih.gov/articles/PMC7983076) | A | Most of page | 13-study meta-analysis, three lab experiments |
| [McGranaghan & Otto (2022), *J Risk Uncertain* 65:83–104](https://pmc.ncbi.nlm.nih.gov/articles/PMC9200560) | A | Page | Lab, chocolate; the control effect largely failed to appear in one follow-up |
| [Munro & Ferreira De Sousa (2008), MPRA 8977](https://mpra.ub.uni-muenchen.de/8977/1/MPRA_paper_8977.pdf) | A–B, working paper | Page | 90 and 30 RuneScape players; field experiment |
| [Barton, Zlatevska & Oppewal (2022), *J Retailing* 98:741–758](https://ideas.repec.org/a/eee/jouret/v98y2022i4p741-758.html) | A | Abstract only | Meta-analysis, 131 studies |
| [Worchel, Lee & Adewole (1975), *JPSP*](https://uni-muenster.de/imperia/md/content/psyifp/aeechterhoff/vorlesungkommunikation/worchelleeeta_suppdemanobjval_jpsp1975.pdf) | A | Page | 134 and 66 women students; lab |
| [Norton, Mochon & Ariely (2012), author version](https://dash.harvard.edu/bitstream/handle/1/12136084/norton%20mochon%20ariely%20third%20round[1].pdf) | A | Page | 39 to 118 people an experiment; lab |
| [The IKEA Effect: A Conceptual Replication (2017), *J Marketing Behavior* 2:307–312](https://epub.ub.uni-muenchen.de/96111/) | A | Abstract only | Sample not shown |
| [Raghubir & Srivastava (2002), *J Consum Res* 29:335–347](https://econpapers.repec.org/RePEc:oup:jconrs:v:29:y:2002:i:3:p:335-47) | A | Abstract only | Six studies, foreign currencies |
| [Raghubir & Srivastava (2009), *J Consum Res* 36:701–713](https://ideas.repec.org/a/oup/jconrs/v36y2009i4p701-713.html) | A | Abstract only | Three studies, cash |
| [Reutskaja et al. (2020), *Front Psychol* 11:552888](https://www.frontiersin.org/articles/10.3389/fpsyg.2020.552888/full) | A | Most of page | Field and online |
| [UKGC RTS 2](https://www.gamblingcommission.gov.uk/standards/remote-gambling-and-software-technical-standards/rts-2-displaying-transactions), [RTS 3](https://www.gamblingcommission.gov.uk/standards/remote-gambling-and-software-technical-standards/rts-3-rules-game-descriptions-and-the-likelihood-of-winning) | A | Page | Licensed real-money games; don't bind us |
| [Roberts, Hastie & Todorov (2025), *PNAS Nexus* 4:pgaf237](https://pmc.ncbi.nlm.nih.gov/articles/PMC12378910) | A | Most of page | Over 12,000 people, coin tosses |
| [Wohl & Enzle (2003), *J Exp Soc Psychol* 39:184–191](https://ucalgary.scholaris.ca/server/api/core/bitstreams/7db8530f-484e-45ce-9e30-1e639b5c94bd/content) | A | Page | 30 and 100 students, hypothetical tokens |
| [Lucky proxy study, Jagiellonian University (2023)](https://link.springer.com/article/10.1007/s10899-023-10228-9) | A | Page; authors not shown | 107, 68 and 74 students |
| [Calin-Jageman & Caldwell (2014), *Social Psychology*](https://econtent.hogrefe.com/doi/full/10.1027/1864-9335/a000190) | A | Page | 124 and 111 people, golf putting |
| [Juul (2009), Fear of Failing?](https://jesperjuul.net/text/fearoffailing/) | A–B | Page | 85 online players, one prototype |
| [Ballou & Deterding (2023), CHI PLAY](https://selfdeterminationtheory.org/wp-content/uploads/2024/01/2023_BallouDeterding_IJustWanted.pdf) | A | Page | 12 interviews |
| [Kang, Suh & Kim (2024), *Heliyon* 10:e24891](https://doaj.org/article/2c3b45519be74b72972980c47ee096d9) | A | Abstract only | About 262,000 players; observational |
| [Živić et al. (2017), *PLoS ONE* 12:e0186407](https://pmc.ncbi.nlm.nih.gov/articles/PMC5646808/) | A | Page | About 575,000 new players; randomised, company data |

## Risks and open questions
- I found no study of a truthful but unexplained "lucky" item. The wording rests on inference and needs G3.
- Little of this evidence comes from free games with worthless coins. Real effects may be smaller.
- The streak and zero-coin figures move with the real win rate.
