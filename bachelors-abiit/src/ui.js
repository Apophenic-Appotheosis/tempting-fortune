
(function () {
  "use strict";

  /* ======================================================================
     DATA. Text marked "Placeholder" is editable filler.
     ====================================================================== */
  var SAVE_KEY = "temptingFortune.abiit.save.v1", OLD_KEY = "temptingFortune.prototype.save.v1";   // the old key belongs to the builds with rules v0.7.4: read once for its coins, never written
  var NEW_PLAYER = false;        // true: a new save starts with no inversions, no wallet and no Coffin card. "build.py --new-player" sets it and gives that copy its own save. Waits for Aush's yes before it goes in the normal game
  var ALPHA = false;             // true: the alpha, "build.py --alpha". Starts like NEW_PLAYER, with its own save name. Never change that name: players would lose their coins
  if (ALPHA) { NEW_PLAYER = true; SAVE_KEY = OLD_KEY = "temptingFortune.alpha.save.v1"; }
  else if (NEW_PLAYER) { SAVE_KEY += ".newplayer"; OLD_KEY = SAVE_KEY; }
  var UNTOLD = "This fortune hasn't been told yet.";   // the alpha shows this until a fortune is written
  var STARTER_TOCENS = 3, DAILY_TOCENS = 1, POINTS_PER_TOCEN = POINTS;
  var GIFT_NOTE = "Welcome to Tempting Fortune. Enjoy the moonlit cabinet, and may fortune be tempting.";
  var GIFT_FROM = "Tempting Fortune";

  /* ---------- ART: put your images here, e.g. "major-10": "art/wheel.png" ---------- */
__ART__
  };

  /* WHICH PICTURE EACH ARCANA USES. Change a name on the right and build again.
     king-, queen- and knight- (swords, staves, cups, pentacles) are the finished court cards, free now that a suit stops at the Page.
     majorcard-09 is the finished Hermit. major-00 to major-21 are the placeholder stickers. */
  var ARCANA_ART = {
    Bard: "major-00",            // lute
    Father: "king-staves",
    Mother: "queen-cups",
    Lady: "queen-swords",
    Lord: "king-swords",
    Mystic: "majorcard-09",      // the Hermit
    Mistress: "major-06",        // heart
    Ferryman: "major-13",        // skull
    Mercenary: "knight-pentacles",
    Seer: "major-02",            // crescent moon
    Fate: "major-10",            // wheel
    Hangman: "major-12",         // hourglass
    Barister: "major-11",        // scales
    Cyclops: "major-16",         // tower
    Festival: "major-19",        // sun
    Beast: "major-08",           // paw
    Army: "major-07",            // horseshoe
    Muse: "major-17",            // star
    Witch: "major-18",           // full moon
    Warlock: "major-15",         // trident
    Judge: "major-20",           // trumpet
    Lass: "major-21"             // globe in a wreath
  };
  /* The deck's four suits and the finished suit art they use */
  var SUIT_ART = { daggers: "swords", rods: "staves", cups: "cups", coins: "pentacles" };

  /* READINGS: Aush writes these. Key = the card's id: "daggers-7", "cups-1" (a Page is 1), "arcana-seer". No entry shows "No reading written yet." */
  var READINGS = {};

  var SUIT_DEFS = [
    { suit: "daggers", name: "Daggers", side: "Groom", with: "Daggers and Rods" }, { suit: "rods", name: "Rods", side: "Groom", with: "Daggers and Rods" },
    { suit: "cups", name: "Cups", side: "Bride", with: "Cups and Coins" }, { suit: "coins", name: "Coins", side: "Bride", with: "Cups and Coins" }];
  function suitRules(s) { return "One of the " + s.side + "'s suits: 0, the Page, worth 1, and 2 to 10. It goes in an empty space, or on top of " + s.with + " of the same size or bigger. The space is then worth this card. Inverted, it counts as minus."; }
  function arcanaRules(n, name) {
    if (name === "Bard") return "The Groom. Worth 0. Inverted or not, he is still worth 0. He goes in an empty space, or on any Daggers and Rods, whatever they add up to. The space is then worth 0, and only the Lass can go on him.";
    if (name === "Lass") return "The Bride. Worth 22. She goes on the Bard, whatever is under him, and they become the Bride and Groom. Or she goes on Cups and Coins whose sizes add up to 22 or more, as the Spinster. The space is then worth 22, and nothing goes on top of her. Inverted she is the Cross Wife, and counts as minus 22.";
    return "Worth " + n + ". It can't go in an empty space. It goes on cards whose sizes add up to " + n + " or more, and the space is then worth " + n + ". No other card can go on top of it. Inverted, it counts as minus.";
  }
  var SUITS = SUIT_DEFS.map(function (s) {
    return { id: "suit-" + s.suit, category: "suit", suit: s.suit, name: s.name, face: "surface-" + SUIT_ART[s.suit], fortune: ALPHA ? UNTOLD : "Placeholder fortune for " + s.name + ". Write the suit's Fortune text here.", rules: suitRules(s), placeholder: !ALPHA };
  });
  var ARCANA = Abiit.deck().filter(function (c) { return c.suit === "arcana"; }).map(function (c) {
    return { id: c.id, category: "arcana", name: c.name, size: c.size, face: "arcana-" + c.name + "#" + c.size, fortune: ALPHA ? UNTOLD : "Placeholder fortune for the " + c.name + ".", rules: arcanaRules(c.size, c.name), placeholder: !ALPHA };
  });
  var CARDS = SUITS.concat(ARCANA), BY_ID = {};
  CARDS.forEach(function (c) { BY_ID[c.id] = c; });

  var ROUNDS = Abiit.RULES.rounds, ROUND = Abiit.RULES.draws, MAX = ROUNDS * ROUND;
  var RULES = {
    basic: [
      "This machine plays Bachelors Abiit, the one-player game from Rem.",
      "Your coins fill the Pot, 10 each. Your Lot starts empty. Get the Lot above the Pot.",
      "Pull the lever for four cards. Claim as many as you like, one at a time, wherever they fit in your Lot. A claimed card stays where you put it.",
      "When you are done, pull again. The cards you left go to the Pot, then four new ones come.",
      "An inverted card counts as minus, in the Pot and in the Lot.",
      "Lot above Pot: you are Made, and you can cash out. Pot above Lot: you are Soft. Equal: you are Hitched.",
      "Four draws make a round. End a round Soft and you lose. There are five rounds, and the Pot carries over.",
      "If the Pot falls to 0 or less you are Bankrupt, and the run is over.",
      "Coins are free and can never be bought."
    ],
    lot: [
      "Your Lot has four spaces. Each space is worth its top card.",
      "Sorting: put a card on another card of the same side, if it is the same size or smaller. Daggers and Rods are the Groom's side. Cups and Coins are the Bride's.",
      "Arcana go on top of cards whose sizes add up to the Arcana's value or more. Nothing goes on an Arcana, so that space is closed until you hang it.",
      "The Groom and Bride have their own rule. The Bard, worth 0, goes in an empty space or on any Daggers and Rods, and only the Lass can go on him.",
      "The Lass, worth 22, goes on the Bard whatever is under him, or on Cups and Coins adding up to 22 or more. On the Bard they are the Bride and Groom. On her own she is the Spinster. Inverted she is the Cross Wife, minus 22.",
      "Touch a card and every space it fits shows the Pot and Lot you would have if you stopped there, like 18/25. Pot first, then Lot.",
      "If nothing fits, hang a card to make room, or pull and let them go to the Pot."
    ],
    gallows: [
      "Hang the top card of a space to make room. There are four Gallows.",
      "A hung card still counts in your Lot until the round ends. When the next round starts it leaves the Lot, counts in the Pot, and drops into the reel under its hook.",
      "An inverted card lowers the Pot when it falls. That can help you, or bankrupt you."
    ],
    points: [
      "Cashing out pays 1 coin for every full 10 points in the Pot. Example: Pot 34, Lot 35, collect 3 coins.",
      "You can cash out whenever you are Made. Cards still on the reels go to the Pot first, and that counts.",
      "Hitched at the end of a round: you can't cash out, but you play on. Hitched after round five, you get your coins back.",
      "An early win on a small Pot is called a Wooden Leg."
    ],
    stakes: [
      "Tap Coin on the console. Pick one kind of coin, then put in 1 to 4. You pay once, at the start of a run.",
      "There are five coins: " + coinNames.join(", ") + ". Each is worth 5 of the one before. Exchange them in your Wallet between runs.",
      "Out of coins? There is a free Tolcen every day.",
      "Coins have no real-world value."
    ]
  };
  /* The Coffin card: Inversions is printed on it, and it has five spots for rules bought at the Prize Booth. Locked during a run. */
  var SPOTS = 5, INVERSIONS = "Half the deck, 33 cards, starts inverted and counts as minus. Off, the Pot hardly ever shrinks, so cash out early.";
  /* THE PRIZE BOOTH. price is in coins of that kind (0 = Tolcen). rule = the switch in abiit.js it puts on the card.
     Names, hints and pictures are Aush's trinkets (/mnt/project-files/trinkets/). Which one carries which rule, and every price, is Claude's pick. The rule names are Aush's. A new rule goes here, in slotRules in game.js, and as a switch in abiit.js. */
  var PRIZES = [
    { id: "wallet", name: "Your Own Wallet", price: 5, kind: 0, hint: "Found it. Tap it if you don't believe us.", art: "trinket-wallet" },
    { id: "magic", name: "Magic Button", price: 1, kind: 2, hint: "Fell off. Or was it taken?", art: "console-magic", text: "It goes back in the hole on the machine. Press it to open the Coffin." },
    { id: "secondCoffin", name: "Second Coffin", price: 2, kind: 2, hint: "One was never going to be enough.", art: "prize-second-coffin", text: "Another card, with five more spots for rules." },
    { id: "lowPage", name: "1 Up", price: 3, kind: 0, hint: "A cat's collar tag.", art: "trinket-1-up", rule: "Page is 1 or 11", text: "A Page you claim counts as 11 where that fits, and as 1 where it doesn't. Left for the Pot it counts as 1. An inverted Page is always -1." },
    { id: "orthodox", name: "Tinfoil Halo", price: 4, kind: 0, hint: "From a school play.", art: "trinket-tinfoil-halo", rule: "Orthodox", text: "You can keep adding to a sort with an Arcana in it, as long as the next card is lower than the one on top." },
    { id: "pagan", name: "Bottled Tuesday", price: 8, kind: 0, hint: "Keep the cork in.", art: "trinket-bottled-tuesday", rule: "Pagan", text: "Each space starts with a Page, one of every suit, worth 1. A Page never hangs. Any card of its suit can go on the bare Page, and only that suit builds on it. Arcana go on as always." },
    { id: "bleedingHands", name: "1 Sciss", price: 3, kind: 0, hint: "Just the one.", art: "trinket-1-sciss", rule: "Bleeding Hands", text: "Cards that drop from the Gallows count in the Pot, then leave the game. They don't go back to the reels." },
    { id: "crosswife", name: "Family Jewels", price: 6, kind: 0, hint: "Gold dice on a string.", art: "trinket-family-jewels", rule: "Crosswife", text: "The Cross Wife turns upright when she and the Bard join, whichever comes first. You can hang the Bard from under her, and then she turns inverted." },
    { id: "blindBitch", name: "Good Glass Eye", price: 4, kind: 0, hint: "It's seen things.", art: "trinket-good-glass-eye", rule: "Blind Bitch", text: "Cards are dealt face down and count as " + Abiit.RULES.downWorth + ". Tap one to turn it over, " + (Abiit.RULES.flipsPerDraw < 4 ? Abiit.RULES.flipsPerDraw + " a pull" : "as many as you like") + ". You can't claim a card that is face down." },
    { id: "peasants", name: "Tolcen on a String", price: 7, kind: 0, hint: "Comes back out.", art: "trinket-tolcen-on-a-string", rule: "Peasants", text: "While a card hangs, its value is out of the Pot. It goes back in when the card drops. You can't hang a card that would leave the Pot at 0 or less." },
    { id: "bedfellows", name: "Cloned Hamster", price: 4, kind: 0, hint: "Two of the same one.", art: "trinket-cloned-hamster", rule: "Strange Bedfellows", text: "The Mistress, Ferryman and Mercenary add the value of the card they sit on. On an inverted card, that is a minus." },
    { id: "hangSort", name: "Stolen Plug", price: 6, kind: 0, hint: "Don't ask whose.", art: "trinket-stolen-plug", rule: "Hanging the Sort", text: "The whole sort hangs on one Gallows, still worth its top card. Each round its bottom card drops into the Pot, so that Gallows stays busy." },
    { id: "ogre", name: "Golden Cap", price: 5, kind: 0, hint: "Somebody's.", art: "trinket-golden-cap", rule: "Ogre", text: "The " + Abiit.RULES.ogreName + " is the Ogre. He is worth the highest value in his sort. Every spin he sends the card under him to the Gallows." },
    { id: "paragon", name: "Bottle Cap Medal of Honor", price: 5, kind: 0, hint: "For bravery, probably.", art: "trinket-bottle-cap-medal-of-honor", rule: "Paragon", text: "The Muse (Cups), Witch (Coins), Warlock (Daggers) and Judge (Rods) can go in an empty space." }
  ];
  /* Not for sale until Aush says which card the Ogre is (ogreName in abiit.js). Anyone who already bought it gets the coins back, see loadSave(). */
  var NOT_YET = PRIZES.filter(function (p) { return p.id === "ogre" && !Abiit.RULES.ogreName; });
  PRIZES = PRIZES.filter(function (p) { return NOT_YET.indexOf(p) < 0; });
  function prize(id) { return PRIZES.filter(function (p) { return p.id === id; })[0]; }
  var BOARD_PARTS = [
    { id: "menu", name: "Menu Button", text: "Opens the pause menu: Resume, Prize Booth, Rules, Settings, Main Menu." },
    { id: "turn", name: "Message Bar", text: "Shows the draw you are on out of " + MAX + ", what just happened and what to do next. Tap it to see how your Pot and Lot add up." },
    { id: "help", name: "Rules Button", text: "Opens Rules Basic without leaving your game." },
    { id: "pot", name: "Pot", text: "Your coins, plus every card you didn't claim. This is what cashing out pays. At 0 or less you are Bankrupt." },
    { id: "lot", name: "Lot", text: "The top card of each of your spaces, plus the cards on the Gallows. It has to beat the Pot." },
    { id: "tally", name: "Round Strip", text: "The round, a mark for each of its four draws, and how far you are Made or Soft. With a card hanging it also shows the Pot and Lot the next round starts with." },
    { id: "gallows", name: "Gallows", text: "Four places to hang cards from your Lot. When the next round starts they count in the Pot and drop into the reel below." },
    { id: "reels", name: "Reels", text: "Each reel stops on one card. Only the middle row counts. A card you leave stays on its reel, a card you claim leaves a gap. Touch a card to see where it fits." },
    { id: "spread", name: "Your Lot", text: "Your four card spaces. Touch a card here to hang it." },
    { id: "coffin", name: "Magic Button", text: "A hole with loose wires, until you win the button back at the Prize Booth. Then it opens the Coffin card, where the rules in play are written." },
    { id: "stake", name: "Coin Panel", text: "Before a run, tap it to pick a coin and drop 1 to 4 of it in the slot. It is locked once the run starts." },
    { id: "fold", name: "Fold Button", text: "Gives up the run and the Pot. It asks first." },
    { id: "spin", name: "Spin Lever", text: "Counts the cards you left into the Pot and turns the reels. How long you hold it nudges them a step or two. After round five it jams, and you cash out." },
    { id: "cash", name: "Cash Out Button", text: "Lights up when your Lot beats the Pot." }
  ];
  var HOWTO = [
    { title: "Beat the Pot", text: "Your coins fill the Pot. Pull the lever for four cards and claim any that fit into your Lot. The ones you leave go to the Pot." },
    { title: "Look before you claim", text: "Touch a card to see the Pot and Lot on every space it fits, if you stopped there. Red means stopping there ends the run." },
    { title: "Cash out or pull again", text: "When your Lot is above the Pot you can cash out, or push your luck. Be above it after every fourth draw, or you lose." }
  ];
  var TUTORIAL = [
    "Tap Coin to pick your coin and how many.",
    "Pull the lever for four cards.",
    "Touch a card, then touch a lit space to claim it. Or drag it there. Claim as many as you like.",
    "Touch a card in your Lot, then a Gallows, to hang it and make room.",
    "Pull again when you are done: what you left goes to the Pot. When your Lot beats it, you can cash out.",
    "The corner buttons open the menu and the rules at any time. Your run is kept."
  ];

  var TITLES = {
    splash: "Splash", loader: "Loader", welcome: "Welcome / Gift Note", starter: "Starter Tolcen Grant", howto: "Quick How-to-Play",
    mainMenu: "Main Menu", introduction: "Introduction", tutorial: "Tutorial", rulesBasic: "Rules Basic", rulesAdvanced: "Rules Advanced",
    cardsHub: "The Cards", suitsList: "Suits", arcanaList: "Arcana", cardDetail: "Card",
    boardInspector: "The Board", points: "Cashing Out", stakes: "Coins", lotRules: "The Lot", gallowsRules: "The Gallows", coffin: "Coffin",
    wallet: "Wallet", walletHistory: "History", settings: "Settings", about: "About / Gift Note", cabinet: "Cabinet", trinkets: "Prize Booth", exited: "Exited"
  };

  /* ======================================================================
     SAVE
     ====================================================================== */
  /* Five spots on the first Coffin card, five more on the second */
  function spots() { return owns("secondCoffin") ? SPOTS * 2 : SPOTS; }
  function fitSlots() { var a = save.coffin.slots, n = spots(); if (a.length === n) return; a = a.slice(0, n); while (a.length < n) a.push(null); save.coffin.slots = a; }
  /* never ask for more coins than you have */
  function fitStake() { save.stake = Math.max(1, Math.min(save.stake, have(save.kind))); }
  function noSlots() { var a = []; while (a.length < SPOTS) a.push(null); return a; }
  /* A player from before the Prize Booth: the wallet and the two rules they could already use are theirs. */
  function oldHand() { return { wallet: true, have: ["lowPage", "hangSort"] }; }
  /* Rules that were renamed or joined on 2026-12-26. A save that has the old one keeps the new one. */
  var RENAMED = { wholeSort: "hangSort", rightsHer: "crosswife", hangHim: "crosswife" };
  function nowCalled(list) { return list.map(function (k) { return RENAMED[k] || k; }).map(function (k, i, a) { return k && a.indexOf(k) < i ? null : k; }); }
  function owns(id) { return id === "wallet" ? save.booth.wallet : save.booth.have.indexOf(id) >= 0; }
  function defaultSave() {
    return { version: 1, firstRunDone: false, starterClaimed: false, themeOn: true, stake: 2, kind: 0, game: null, lastDailyClaim: null, history: [],
      coffin: { inversions: !NEW_PLAYER, slots: noSlots() },
      booth: NEW_PLAYER ? { wallet: false, have: [] } : oldHand(),
      settings: { master: 80, sfx: 80, music: 60, mute: false, reducedMotion: false, highContrast: false, haptics: true, reelBlur: true, reverseReels: false, lofi: true, machineTalk: true, tableView: false } };
  }
  var save = defaultSave();
  function validSave(o) {
    return o && typeof o === "object" && o.version === 1 && Array.isArray(o.history) && o.settings && typeof o.settings === "object";
  }
  function loadSave() {
    var raw = null, old = false;
    try { raw = localStorage.getItem(SAVE_KEY); if (raw === null) { raw = localStorage.getItem(OLD_KEY); old = true; } } catch (e) {}
    if (raw === null) { save = defaultSave(); adoptGame(); return "fresh"; }
    try {
      var p = JSON.parse(raw);
      if (!validSave(p)) throw new Error("bad");
      if (old) p = fromOldRules(p);
      save = Object.assign(defaultSave(), p);
      save.settings = Object.assign(defaultSave().settings, p.settings || {});
      save.booth = p.booth ? { wallet: p.booth.wallet, have: nowCalled(p.booth.have).filter(Boolean) } : oldHand();
      var back = NOT_YET.filter(function (q) { return owns(q.id); });
      save.booth.have = save.booth.have.filter(function (k) { return !back.some(function (q) { return q.id === k; }); });
      var c = p.coffin || {}; save.coffin = { inversions: c.inversions !== false, slots: noSlots() }; fitSlots();
      nowCalled(c.slots || ["lowPage", "wholeSort"].filter(function (k) { return c[k]; })).slice(0, spots()).forEach(function (k, i) { if (k && owns(k)) save.coffin.slots[i] = k; });   // before the booth, a rule was a switch named on the card
      if (!p.themeOn) { save.themeOn = true; save.settings.music = Math.max(save.settings.music, defaultSave().settings.music); }   // once: older builds had a Music slider that did nothing, so its old value must not silence the theme
      adoptGame(); back.forEach(function (q) { give(q.kind, q.price); });
      return "ok";
    } catch (e) { save = defaultSave(); adoptGame(); return old ? "fresh" : "corrupt"; }
  }
  /* A save from the v0.7.4 builds: keep the coins and settings. A run in progress can't carry over, so its coins come back. */
  function fromOldRules(p) {
    var o = p.game || {}, n = newGame(), k = o.kind || 0;
    n.wallet = o.wallet || 0; n.purse = o.purse || n.purse; n.tokens = o.tokens || 0;
    if (o.live && !o.free) { var c = Math.round((o.stake || 0) / POINTS); if (k) n.purse[k] += c; else n.wallet += c * POINTS; }
    p.game = n; delete p.runStart; return p;
  }
  /* ---------- the game's state (g) lives inside this save ---------- */
  function adoptGame() {
    g = Object.assign(newGame(), save.game || {});
    if (g.free) Object.assign(g, newGame(), { wallet: g.wallet, purse: g.purse, tokens: g.tokens, runs: g.runs, kind: g.kind });   // a practice run from an older build: it cost nothing, so it just ends
    delete g.free; delete save.free; if (!g.live && have(save.kind)) fitStake();
    if (g.s && !g.s.reels && !g.live) { g.s = null; g.reels = newGame().reels; }                    // the last board of an older build
    if (g.live && g.s && g.s.rules && !("hangSort" in g.s.rules)) {     // a run from before the ten rules: it goes on, unless it uses a rule that has changed
      if (Object.keys(RENAMED).some(function (k) { return g.s.rules[k]; })) g.s.reels = null;
      else { g.s.rules = Object.assign({}, Abiit.RULES, g.s.rules); g.s.discard = []; g.s.flips = 0; }
    }
    if (g.live) try { if (!g.s.reels || !g.s.rules.reelSizes || /-11","suit":"\w+","name":"Page"/.test(JSON.stringify(g.s)) || JSON.stringify(g.s).indexOf('"name":"Lass","size":10') >= 0) throw 0; if (!Abiit.moves(g.s).length) throw 0; } catch (e) { give(g.kind, g.stake); g.live = false; g.s = null; g.reels = newGame().reels; g.hooks = newGame().hooks; }   // a run this build can't read: coins back
    sel = null;
  }
  function points() { return g.wallet; }
  function tocens() { return held(0); }
  function have(k) { return held(k); }
  function purseText() { return coinNames.map(function (n, k) { return !k || have(k) ? have(k) + " " + n : ""; }).filter(Boolean).join(", "); }
  function realRunLive() { return !!g.live; }
  function addPoints(n) { g.wallet += n; }
  var BUST_HOLD = 1400, holdTimer = 0;           // the same wait every time, whatever was lost
  function endPanel() {
    if (panel === "result" || holdTimer) return;
    var won = wonCoins();
    if (still() || !(won || g.how === "bankrupt" || g.how === "soft")) { panel = "result"; return; }
    holdTimer = setTimeout(openEnd, won ? payTime(won) + 900 : BUST_HOLD);   // a win is counted out first, then left alone for a moment
  }
  /* coins paid by a run that ended above its stake, else 0 */
  function wonCoins() { return !g.live && g.s && g.paid > g.stake ? g.paid : 0; }
  function payTime(n) { return Math.min(120 * n, 3300); }     // 120 ms a coin, 3.3 s at most
  var drained = -1;                              // the run whose Pot has been paid out: it stays at 0
  function payOut(n) {
    var from = g.s.pot, run = drained = g.runs, t0 = performance.now(), all = payTime(n), last = -1;
    (function count() {
      if (g.live || g.runs !== run || !holdTimer) return;
      var k = Math.min(n, Math.floor((performance.now() - t0) / all * n)), m = document.querySelector(".tf-msg > span"), b = document.querySelector('[data-slot="cabinet.pot"] b');
      if (k !== last && m && b) { last = k; m.textContent = "Paid " + (k < n ? k : coinWord(n)); b.textContent = Math.round(from * (1 - k / n)); }
      if (k < n) requestAnimationFrame(count);
    })();
  }
  function openEnd() {
    clearTimeout(holdTimer); holdTimer = 0; if (g.live) return;
    panel = "result"; letRest(); if (!current() || current().id !== "cabinet") return;
    var m = document.querySelector(".tf-msg"), text = m && m.textContent, kind = m && m.className.replace("tf-msg", "").trim(), rest = bar.queue;
    render(); if (text) { clearTimeout(bar.timer); paintBar(text, kind); bar.queue = rest; bar.timer = setTimeout(nextBar, 1300); }   // the redraw must not wipe the reason off the bar
  }
  function writeSave() { save.game = g; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
  function logEvent(kind, amount, note) {
    save.history.unshift({ t: Date.now(), kind: kind, amount: amount, note: note || "" });
    if (save.history.length > 50) save.history.length = 50;
  }
  function applySettings() { snd("settings", save.settings);
    document.body.classList.toggle("lofi", save.settings.lofi !== false); document.body.classList.toggle("reduced-motion", !!save.settings.reducedMotion);
    document.body.classList.toggle("high-contrast", !!save.settings.highContrast);
  }

  var DAY = 24 * 60 * 60 * 1000;
  function dailyReady() { return !save.lastDailyClaim || Date.now() - save.lastDailyClaim >= DAY; }
  function dailyRemaining() { return dailyReady() ? 0 : Math.max(0, DAY - (Date.now() - save.lastDailyClaim)); }
  function fmt(ms) {
    var s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return p(h) + ":" + p(m) + ":" + p(x);
  }
  function claimDaily() {
    if (!dailyReady()) return false;
    addPoints(DAILY_TOCENS * POINTS_PER_TOCEN); save.lastDailyClaim = Date.now();
    logEvent("daily", DAILY_TOCENS, "Daily free Tolcen"); writeSave();
    return true;
  }

  /* ======================================================================
     HELPERS
     ====================================================================== */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }
  // A plain link-style control. attrs: extra attribute string.
  function link(label, action, slot, arg, attrs) {
    return '<a href="#" role="button" data-action="' + action + '" data-slot="' + slot + '"' +
      (arg != null ? ' data-arg="' + esc(arg) + '"' : "") + (attrs || "") + ">" + label + "</a>";
  }
  function item(html, slot) { return '<li' + (slot ? ' data-slot="' + slot + '"' : "") + ">" + html + "</li>"; }
  function list(items, cls) { return '<ul class="list' + (cls ? " " + cls : "") + '">' + items.join("") + "</ul>"; }
  function backLink() { return link("&larr; Back", "back", "nav.back", null, ' class="nav-back"'); }
  function ph(flag) { return flag ? ' <span class="tag">placeholder</span>' : ""; }
  /* Before you own the Coffin card nothing can be inverted, so the rules don't mention it yet. */
  function plain(t) { return owns("wallet") ? t : (t.match(/[^.!?]+[.!?]*\s*/g) || [t]).filter(function (x) { return !/inver|bankrupt|cross wife/i.test(x); }).join("").trim(); }
  function paras(arr) { return arr.map(plain).filter(Boolean).map(function (t) { return "<p>" + esc(t) + ph(/^Placeholder/.test(t)) + "</p>"; }).join(""); }
  var toastEl = document.getElementById("toast");
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { toastEl.hidden = true; }, 2200);
  }

  /* ======================================================================
     SCREEN STACK + OVERLAYS
     ====================================================================== */
  var stack = [];     // [{ id, params, label }]
  var overlays = [];  // [{ kind, params }]
  var ignorePop = 0;
  var stage = document.getElementById("stage");
  var overlayRoot = document.getElementById("overlay-root");
  var pathEl = document.getElementById("path");

  function current() { return stack[stack.length - 1]; }
  function labelFor(id, params) {
    if (id === "cardDetail" && params && BY_ID[params.id]) return BY_ID[params.id].name;
    return TITLES[id] || id;
  }
  function pushHistory() { try { history.pushState({ naked: 1 }, ""); } catch (e) {} }
  /* Takes back one pushHistory(). The browser does it a moment later, so a second call before then, or one with nothing of ours left, could leave the page: those are skipped. */
  var backAt = 0;
  function popHistory() {
    if (ignorePop && performance.now() - backAt > 1000) ignorePop = 0;       // the browser dropped that one
    if (ignorePop || !history.state || !history.state.naked) return;
    ignorePop++; backAt = performance.now(); history.back();
  }
  function push(id, params) { stack.push({ id: id, params: params || {} }); pushHistory(); render(); }
  function replace(id, params) { stack[stack.length - 1] = { id: id, params: params || {} }; render(); }
  function resetTo(id, params) { stack = [{ id: id, params: params || {} }]; overlays = []; render(); }
  function openOverlay(kind, params) { overlays.push({ kind: kind, params: params || {} }); pushHistory(); renderOverlays(); renderPath(); }
  function closeOverlayWithHistory() {
    if (!overlays.length) return;
    overlays.pop(); popHistory();
    renderOverlays(); renderPath();
  }

  function goBack(fromPop) {
    if (overlays.length) {
      overlays.pop();
      if (!fromPop) popHistory();
      renderOverlays(); renderPath();
      return;
    }
    var top = current();
    if (!top || top.id === "splash" || top.id === "loader") return;
    if (top.id === "exited") { resetTo("mainMenu"); return; }
    if (stack.length === 1 || top.id === "mainMenu") {
      if (!fromPop) popHistory();
      openOverlay("confirmExit");
      return;
    }
    stack.pop();
    if (!fromPop) popHistory();
    render();
  }
  window.addEventListener("popstate", function () {
    if (ignorePop > 0) { ignorePop--; return; }
    goBack(true);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") goBack(false); });

  function renderPath() {
    var parts = stack.map(function (s) { return esc(labelFor(s.id, s.params)); });
    overlays.forEach(function (o) {
      var n = { confirmExit: "Confirm Exit", confirmReset: "Confirm Reset", saveError: "Save Error", pause: "Pause Menu",
        outOfTocens: "Out of Tolcen", inspectPart: "Part Description", confirmFold: "Confirm Fold", confirmStart: "Confirm Stake", bought: "Prize", pickRule: "Pick a Rule" }[o.kind] || o.kind;
      if (o.kind === "inspectPart") { var bp = BOARD_PARTS.filter(function (b) { return b.id === o.params.id; })[0]; if (bp) n = bp.name; }
      parts.push(esc(n));
    });
    pathEl.innerHTML = "Path: " + parts.map(function (p, i) { return i === parts.length - 1 ? "<b>" + p + "</b>" : p; }).join(" &gt; ");
  }

  /* ======================================================================
     SCREENS (each returns plain flow markup)
     ====================================================================== */
  var S = {};
  function screenOpen(id) { return '<section class="screen" data-screen="' + id + '">'; }

  S.splash = function () {
    return screenOpen("splash") + '<h1 data-slot="splash.title">Tempting Fortune</h1>' +
      '<p class="muted" data-slot="splash.subtitle"></p>' +
      list([item(link("Tap to begin", "skipSplash", "splash.skip"))]) + "</section>";
  };
  S.loader = function () {
    return screenOpen("loader") + '<h1 data-slot="loader.title">Loading...</h1>' +
      '<p data-slot="loader.status">Checking saved game</p>' +
      '<p class="label" hidden data-slot="loader.test">Test hook: ' + link("Simulate corrupt save", "simulateCorrupt", "loader.simulateCorrupt") + "</p></section>";
  };
  S.welcome = function () {
    return screenOpen("welcome") + "<h1>Welcome</h1>" +
      '<div class="box" data-slot="welcome.giftNote"><p><i>' + esc(GIFT_NOTE) + '</i></p><p class="muted">- ' + esc(GIFT_FROM) + "</p>" +
      "<p>Each coin you stake puts " + POINTS_PER_TOCEN + " points in the Pot.</p>" +
      '<p class="small muted">A free offline game, just for entertainment. Coins can never be bought and have no real-world value. No ads, no outside links.</p></div>' +
      list([item(link("Continue &rarr;", "push", "welcome.continue", "starter"))]) + "</section>";
  };
  S.starter = function () {
    var claimed = save.starterClaimed;
    return screenOpen("starter") + backLink() + "<h1>Starter Tolcen</h1>" +
      '<div class="box" data-slot="starter.grant"><p><b>' + (claimed ? tocens() : STARTER_TOCENS) + "</b> Tolcen to start you off</p>" +
      "<p>Win more coins while you play, or claim " + DAILY_TOCENS + " free Tolcen once every day from the " + purse()[0] + ".</p>" +
      "<p>Each coin you stake puts " + POINTS_PER_TOCEN + " points in the Pot.</p></div>" +
      list([item(link(claimed ? "Continue &rarr;" : "Claim &rarr;", "claimStarter", "starter.claim"))]) + "</section>";
  };
  S.howto = function (p) {
    var i = p.step || 0, c = HOWTO[i], last = i === HOWTO.length - 1;
    return screenOpen("howto") + backLink() + "<h1>Quick How-to-Play</h1>" +
      '<p class="label" data-slot="howto.step">Step ' + (i + 1) + " of " + HOWTO.length + "</p>" +
      '<div class="box" data-slot="howto.card"><h2>' + esc(c.title) + "</h2><p>" + esc(c.text) + ph(/^Placeholder/.test(c.text)) + "</p></div>" +
      list([
        last ? item(link("Start Playing &rarr;", "finishFirstRun", "howto.startPlaying", "play")) : item(link("Next &rarr;", "howtoNext", "howto.next")),
        item(link("Skip", "finishFirstRun", "howto.skip"))
      ]) + "</section>";
  };
  S.mainMenu = function () {
    var active = realRunLive();
    return screenOpen("mainMenu") + "<h1>Tempting Fortune</h1>" +
      list([
        item(link(active ? "Resume" : "Play", "enterCabinet", "main.play")),
        item(link("Introduction", "push", "main.introduction", "introduction")),
        item(link("Rules", "push", "main.rules", "rulesBasic")),
        item(link("Prize Booth", "push", "main.booth", "trinkets")),
        owns("wallet") ? item(link("Wallet", "push", "main.wallet", "wallet")) : "",
        item(link("Settings", "push", "main.settings", "settings")),
        item(link("Exit", "overlay", "main.exit", "confirmExit"))
      ]) +
      '<p data-slot="main.status">Coins: ' + link(purseText(), "push", "main.tocenChip", purse()[1]) +
      (dailyReady() ? ' <span class="muted">- Daily Tolcen ready</span>' : "") + "</p></section>";
  };
  S.introduction = function () {
    return screenOpen("introduction") + backLink() + "<h1>Introduction</h1>" +
      "<p>New to Tempting Fortune? Read the rules or take the guided tutorial.</p>" +
      list([
        item(link("Rules", "push", "introduction.rules", "rulesBasic")),
        item(link("Tutorial", "push", "introduction.tutorial", "tutorial"))
      ]) + "</section>";
  };
  S.tutorial = function () {
    return screenOpen("tutorial") + backLink() + "<h1>Tutorial</h1>" +
      '<ol class="list" data-slot="tutorial.steps">' + TUTORIAL.map(function (t) { return "<li>" + esc(t) + ph(/^Placeholder/.test(t)) + "</li>"; }).join("") + "</ol>" +
      list([
        item(link("Try It in the Cabinet", "enterCabinet", "tutorial.tryCabinet")),
        item(link("Read the Rules", "push", "tutorial.rules", "rulesBasic")),
        item(link("Skip", "back", "tutorial.skip")),
        item(link("Finish", "back", "tutorial.finish"))
      ]) + "</section>";
  };
  S.rulesBasic = function () {
    return screenOpen("rulesBasic") + backLink() + "<h1>Rules Basic</h1>" +
      '<div class="box" data-slot="rulesBasic.text">' + paras(RULES.basic) + "</div>" +
      list([item(link("Rules Advanced &rarr;", "push", "rulesBasic.advanced", "rulesAdvanced"))]) + "</section>";
  };
  S.rulesAdvanced = function () {
    return screenOpen("rulesAdvanced") + backLink() + "<h1>Rules Advanced</h1><p class=\"muted\">Pick a topic to read the details.</p>" +
      list([
        item(link("The Cards", "push", "rulesAdvanced.cards", "cardsHub")),
        item(link("The Board", "push", "rulesAdvanced.board", "boardInspector")),
        item(link("The Lot", "push", "rulesAdvanced.lot", "lotRules")),
        item(link("The Gallows", "push", "rulesAdvanced.gallows", "gallowsRules")),
        item(link("Cashing Out", "push", "rulesAdvanced.points", "points")),
        item(link("Coins", "push", "rulesAdvanced.stakes", "stakes")),
        item(link("The Coffin", "push", "rulesAdvanced.coffin", "coffin"))
      ]) + "</section>";
  };
  S.cardsHub = function () {
    return screenOpen("cardsHub") + backLink() + "<h1>The Cards</h1><p class=\"muted\">A Loterea deck: 66 cards. Four suits of 11, and 22 Arcana.</p>" +
      list([
        item(link("Suits (" + SUITS.length + ")", "push", "cards.suits", "suitsList")),
        item(link("Arcana (" + ARCANA.length + ")", "push", "cards.arcana", "arcanaList"))
      ]) + "</section>";
  };
  function cardList(id, title, arr, slotPrefix) {
    return screenOpen(id) + backLink() + "<h1>" + title + "</h1>" +
      list(arr.map(function (c, i) {
        return item(link(esc(c.name + (c.size != null ? " - " + c.size : "")), "card", slotPrefix + "." + c.id, c.id), slotPrefix + ".item" + (i + 1));
      })) + "</section>";
  }
  S.suitsList = function () { return cardList("suitsList", "Suits", SUITS, "suits"); };
  S.arcanaList = function () { return cardList("arcanaList", "Arcana (22)", ARCANA, "arcana"); };

  function siblings(c) { return c.category === "suit" ? SUITS : ARCANA; }
  S.cardDetail = function (p) {
    var c = BY_ID[p.id];
    var pic = c && '<img class="bigface" alt="" src="' + faceURL(c.face) + '">';
    if (!c) return screenOpen("cardDetail") + backLink() + "<p>Card not found.</p></section>";
    var tab = p.tab || "fortune";
    var sib = siblings(c), idx = sib.indexOf(c);
    var prev = sib[(idx - 1 + sib.length) % sib.length], next = sib[(idx + 1) % sib.length];
    var rulesTag = "";
    return screenOpen("cardDetail") + backLink() + "<h1>" + esc(c.name) + "</h1>" + pic +
      '<p class="label" data-slot="cardDetail.category">' + esc(c.category === "suit" ? "Suit" : "Arcana") +
      " - " + (idx + 1) + "/" + sib.length + "</p>" +
      list([
        item(tab === "fortune" ? "<b>[Fortune]</b>" : link("Fortune", "detailTab", "cardDetail.tabFortune", "fortune")),
        item(tab === "rules" ? "<b>[Rules]</b>" : link("Rules", "detailTab", "cardDetail.tabRules", "rules"))
      ], "inline") +
      '<div class="box" data-slot="cardDetail.text" data-part="' + tab + '"><p>' + esc(tab === "fortune" ? c.fortune : plain(c.rules)) +
      (tab === "fortune" ? ph(c.placeholder) : rulesTag) + "</p></div>" +
      list([
        item(link("&larr; Prev: " + esc(prev.name), "detailGo", "cardDetail.prev", prev.id)),
        item(link("Next: " + esc(next.name) + " &rarr;", "detailGo", "cardDetail.next", next.id))
      ]) + "</section>";
  };

  function guide(id, title, arr, extra) {
    return screenOpen(id) + backLink() + "<h1>" + title + "</h1>" +
      '<div class="box" data-slot="' + id + '.text">' + paras(arr) + "</div>" + (extra || "") + "</section>";
  }
  /* The rules on your Coffin that change what a rules page says */
  function changed(ids) {
    var on = ids.filter(onCard).map(prize);
    return on.length ? '<div class="box" data-slot="rules.changed"><p><b>Your Coffin changes this:</b></p>' + on.map(function (p) { return "<p><b>" + esc(p.rule) + ".</b> " + esc(p.text) + "</p>"; }).join("") + "</div>" : "";
  }
  S.points = function () { return guide("points", "Cashing Out", RULES.points); };
  S.stakes = function () { return guide("stakes", "Coins", RULES.stakes); };
  S.lotRules = function () { return guide("lotRules", "The Lot", RULES.lot, changed(["lowPage", "orthodox", "pagan", "crosswife", "bedfellows", "ogre", "paragon"])); };
  S.gallowsRules = function () { return guide("gallowsRules", "The Gallows", RULES.gallows, changed(["pagan", "bleedingHands", "crosswife", "peasants", "hangSort", "ogre"])); };

  /* Board inspector: every cabinet region, with what it does */
  S.boardInspector = function () {
    return screenOpen("boardInspector") + backLink() + "<h1>The Board</h1>" +
      '<p class="label" data-slot="board.hint">Pick a board part to read what it does.</p>' +
      '<ul class="list" data-slot="board.parts">' + BOARD_PARTS.map(function (b, i) {
        return '<li class="board-part" data-board-part="' + b.id + '" data-slot="board.part.' + b.id + '">' +
          link((i + 1) + ". " + esc(b.name), "inspectPart", "board.link." + b.id, b.id) + "</li>";
      }).join("") + "</ul>" +
      list([item(link("Close Inspector", "back", "board.close"))]) + "</section>";
  };

  /* Pending: coin types and trinkets are proposals, not rules yet */
  /* Lowest to highest, each worth 5 of the one below. The last two are paper notes. */
  var COINS = [["tolcen", "Tolcen", "The token coin"], ["alum", "Alum", "5 Tolcen"], ["oric", "Oric", "5 Alum, or 25 Tolcen"],
    ["lun", "L\u00fcn", "5 Oric, or 125 Tolcen"], ["lat", "Lat", "5 L\u00fcn, or 625 Tolcen"]];
  function coinBox() {
    var busyNow = realRunLive();
    return '<div class="box" data-slot="wallet.coins" data-board-part="coins">' +
      '<ul class="coins">' + COINS.map(function (c, i) {
        var up = i < 4 && have(i) >= 5, down = i && have(i) > 0;
        return '<li class="board-part" data-slot="wallet.coin.' + c[0] + '" data-art="coin.' + c[0] + '"><span class="coin-pic" aria-hidden="true"></span><span><b>' + c[1] + "</b><br>" + c[2] + "</span><b class=\"count\">" + have(i) + "</b>" +
          (busyNow || !(up || down) ? "" : '<span class="swap">' + (up ? link("5 for 1 " + COINS[i + 1][1], "exchange", "wallet.up." + i, i + ",up") : "") + (down ? link("1 for 5 " + COINS[i - 1][1], "exchange", "wallet.down." + i, i + ",down") : "") + "</span>") + "</li>";
      }).join("") + "</ul>" + (busyNow ? '<p class="muted">Coins can be exchanged between runs.</p>' : "") + "</div>";
  }
  /* Where your coins are: the Prize Booth counter until you buy your wallet back, then the Wallet. */
  function purse() { return owns("wallet") ? ["Wallet", "wallet"] : ["Prize Booth", "trinkets"]; }
  function priceText(p) { return p.price + " " + coinNames[p.kind] + (p.kind ? " (" + p.price * worth(p.kind) + " Tolcen)" : ""); }
  function onCard(id) { return save.coffin.slots.indexOf(id) >= 0; }
  function canBuy(p) { return !owns(p.id) && (p.id === "wallet" || owns("wallet")); }
  function picOf(p, cls) { return '<img alt=""' + (cls ? ' class="' + cls + '"' : "") + ' src="' + ART[p.art] + '">'; }
  function prizeHTML(p) {
    var mine = owns(p.id), short = p.price * worth(p.kind) - allCoins(), slot = "booth." + p.id;
    return '<li class="prize' + (mine ? " mine" : "") + '" data-slot="' + slot + '"><span class="pic">' + picOf(p) + "</span>" +
      "<div><b>" + esc(p.name) + "</b>" + (p.hint ? "<p>" + esc(p.hint) + "</p>" : "") + (p.rule ? "<p><strong>Rule: " + esc(p.rule) + ".</strong> " + esc(p.text) + "</p>" : p.text ? "<p>" + esc(p.text) + "</p>" : "") + "</div>" +
      (mine ? p.id === "wallet" ? link("Yours. Open it", "push", slot + ".open", "wallet", ' class="buy"') : !p.rule ? link("Yours. Open the Coffin", "push", slot + ".open", "coffin", ' class="buy"') : link(onCard(p.id) ? "Yours. On the Coffin" : "Yours. Put it on the Coffin", "push", slot + ".open", "coffin", ' class="buy"')
        : realRunLive() ? '<span class="buy no">' + priceText(p) + "</span>" : short > 0 ? '<span class="buy no">' + priceText(p) + ". " + short + (p.kind ? " Tolcen" : "") + " more to go</span>" : link("Buy for " + priceText(p), "buy", slot + ".buy", p.id, ' class="buy yes"')) + "</li>";
  }
  S.trinkets = function () {
    var w = owns("wallet"), rules = PRIZES.slice(1), left = rules.some(function (p) { return !owns(p.id); });
    return screenOpen("trinkets") + backLink() + '<h1>Prize Booth</h1><div class="booth"><div class="awning" aria-hidden="true"></div>' +
      '<p class="purse" data-slot="booth.coins">You have <b>' + purseText() + "</b></p>" +
      '<ul class="shelf">' + (w ? rules : PRIZES.slice(0, 1)).map(prizeHTML).join("") + (w ? prizeHTML(PRIZES[0]) : "") + "</ul>" +
      (w ? "" : '<p class="note">The rest of the prizes come out once you have your wallet.</p>') +
      (realRunLive() ? '<p class="note">The booth sells between runs.</p>' : "") + "</div>" +
      '<div class="box" data-slot="booth.daily">' + dailyBlock() + "</div>" +
      (w && left ? list([item(link("Exchange Coins", "push", "booth.wallet", "wallet"))]) : "") +
      '<p class="muted">Prizes cost in-game coins only. Coins are free and can never be bought.</p></section>';
  };

  /* Wallet */
  function dailyBlock() {
    if (dailyReady()) return "<p>Your daily free Tolcen is ready.</p>" + list([item(link("Claim Daily Tolcen", "claimDaily", "wallet.claimDaily"))]);
    return '<p class="muted">Next free Tolcen in <span class="countdown" data-countdown>' + fmt(dailyRemaining()) + "</span></p>";
  }
  S.wallet = function () {
    return screenOpen("wallet") + backLink() + "<h1>Wallet</h1>" +
      '<div class="box" data-slot="wallet.daily">' + dailyBlock() + "</div>" +
      coinBox() +
      list([item(link("Prize Booth", "push", "wallet.trinkets", "trinkets")), item(link("The Coffin", "push", "wallet.coffin", "coffin")), item(link("History", "push", "wallet.history", "walletHistory"))]) +
      '<p class="muted">Coins are free: earned on wins or claimed once daily. They cannot be bought and have no real-world value.</p></section>';
  };
  S.walletHistory = function () {
    var rows = save.history.length ? save.history.map(function (h, i) {
      return item(esc(h.note || h.kind) + " <b>" + (h.amount > 0 ? "+" : "") + h.amount + '</b> <span class="label">' + esc(new Date(h.t).toLocaleString()) + "</span>", "history.row" + (i + 1));
    }) : [item('<span class="muted">No history yet.</span>')];
    return screenOpen("walletHistory") + backLink() + "<h1>History</h1>" + list(rows) + "</section>";
  };

  /* The Coffin card: set before a run and locked while one is going */
  function coffinCard() {
    var locked = !!g.live, c = save.coffin, off = locked ? ' aria-disabled="true"' : "", spare = PRIZES.some(function (p) { return p.rule && owns(p.id) && !onCard(p.id); });
    var foot = '<p class="foot">' + (locked ? "Agreed. Locked until this run ends." : "Agreed when you pull the lever, then locked until the run ends.") + "</p>";
    function spot(k, i) {
      var p = k && prize(k);
      return '<button type="button" class="rule spot' + (p ? " full" : "") + '" data-action="coffinSpot" data-arg="' + i + '" data-slot="coffin.spot.' + (i + 1) + '"' + off + ">" + (p ? picOf(p, "trinket") : "") + "<b>" + (p ? esc(p.rule) : "Empty spot") + "</b><i>" + (locked ? "" : p ? "Take off" : spare ? "Add" : "") + "</i>" + (p ? "<small>" + esc(p.text) + "</small>" : "") + "</button>";
    }
    return '<div class="coffin' + (locked ? " locked" : "") + '" data-slot="settings.coffin"><h2>Coffin</h2><p class="motto">Quod non affixum Abiit<br><small>What is not affixed is given</small></p>' +
      '<button type="button" class="rule" role="switch" aria-checked="' + !!c.inversions + '" data-action="toggleCoffin" data-slot="coffin.inversions"' + off + "><b>Inversions</b><i>" + (c.inversions ? "On" : "Off") + "</i><small>" + esc(INVERSIONS) + "</small></button>" +
      c.slots.slice(0, SPOTS).map(spot).join("") + foot + "</div>" +
      (c.slots.length > SPOTS ? '<div class="coffin' + (locked ? " locked" : "") + '" data-slot="coffin.second"><h2>Second Coffin</h2>' + c.slots.slice(SPOTS).map(function (k, i) { return spot(k, i + SPOTS); }).join("") + foot + "</div>" : "");
  }
  S.coffin = function () {
    return screenOpen("coffin") + backLink() + "<h1>The Coffin</h1>" + (owns("wallet") ? coffinCard() + list([item(link("Prize Booth", "push", "coffin.booth", "trinkets"))])
      : '<div class="box" data-slot="coffin.none"><p>Nothing here. A card goes in this slot.</p><p>You had one once, in your wallet.</p></div>' + list([item(link("Prize Booth", "push", "coffin.booth", "trinkets"))])) + "</section>";
  };
  /* Settings */
  function slider(key, label) {
    return '<li class="setting" data-slot="settings.' + key + '"><label for="set-' + key + '">' + label + '</label>' +
      '<input type="range" id="set-' + key + '" min="0" max="100" step="5" value="' + save.settings[key] + '" data-setting="' + key + '">' +
      '<output data-out="' + key + '">' + save.settings[key] + "%</output></li>";
  }
  function toggle(key, label) {
    var on = !!save.settings[key];
    return '<li class="setting" data-slot="settings.' + key + '"><span>' + label + ':</span> ' +
      link(on ? "[ON]" : "[OFF]", "toggleSetting", "settings.toggle." + key, key, ' aria-pressed="' + on + '"') + "</li>";
  }
  S.settings = function () {
    return screenOpen("settings") + backLink() + "<h1>Settings</h1>" + (owns("wallet") ? coffinCard() : "") +
      '<h2 data-slot="settings.audioHeading">Audio</h2>' +
      '<ul class="list">' + slider("master", "Master") + slider("sfx", "Sound FX") + slider("music", "Music") + toggle("mute", "Mute All") + "</ul>" +
      '<p class="label" data-slot="settings.audioNote">Your theme plays on the menus and fades out when a game starts.</p>' +
      '<h2 data-slot="settings.comfortHeading">Comfort &amp; Display</h2>' +
      '<ul class="list">' + toggle("reducedMotion", "Reduced Motion / No Flash") + toggle("highContrast", "High-Contrast Suits") + toggle("haptics", "Haptics") + "</ul>" +      '<h2 data-slot="settings.screenHeading">Screen &amp; Machine</h2><ul class="list">' + toggle("tableView", "Table View (best sideways)") + toggle("lofi", "Lo-fi Screen") + toggle("machineTalk", "Machine Talk") + "</ul>" +
      '<h2 data-slot="settings.reelsHeading">Reels</h2><ul class="list">' + toggle("reelBlur", "Reel Blur") + toggle("reverseReels", "Reverse Reels") + '</ul><p class="muted">These change how the reels look, never your odds.</p>' +
      '<h2 data-slot="settings.dataHeading">Data &amp; About</h2>' +
      list([
        item(link("About / Gift Note", "push", "settings.about", "about")),
        item(link("Reset Game Data", "overlay", "settings.reset", "confirmReset"))
      ]) + '<p class="muted">Saves are stored only on this device.</p></section>';
  };
  S.about = function () {
    return screenOpen("about") + backLink() + "<h1>About / Gift Note</h1>" +
      '<div class="box" data-slot="about.giftNote"><p><i>' + esc(GIFT_NOTE) + '</i></p><p class="muted">- ' + esc(GIFT_FROM) + "</p>" +
      '<p>Free offline entertainment. No ads, no purchases, no outside links.</p><p class="label" data-slot="about.version">' + (ALPHA ? "Alpha" : "Prototype") + ' - version 0.5, Bachelors Abiit rules</p></div></section>';
  };
  S.exited = function () {
    return screenOpen("exited") + "<h1>Exited</h1><div class=\"box\" data-slot=\"exited.message\"><p>Your game is saved. You can close this window or tab now.</p></div>" +
      list([item(link("Back to Game", "returnFromExit", "exited.back"))]) + "</section>";
  };

  /* ======================================================================
     CABINET: Upperdeck layout with Console C. Draws the current run (g and g.s, see game.js).
     ====================================================================== */
  function two(n) { return String(n).padStart(2, "0"); }
  function artKeys() { return Object.keys(ART); }
  var ICONS = {"main.play": "play", "main.introduction": "training", "main.rules": "book", "main.booth": "ticket", "main.wallet": "wallet", "main.settings": "gear", "main.exit": "home"};
  function dress(root) {
    Object.keys(ICONS).forEach(function (k) { var a = root.querySelector('a[data-slot="' + k + '"]'); if (a) a.insertAdjacentHTML("afterbegin", '<img class="ico" alt="" src="' + ART["icon-" + ICONS[k]] + '">'); });
    if (root.querySelector(".tf-lane")) { restDrums(); setLever(0); afterBoard(); }
  }
  function boardOn() { return !!g.s; }   // the last board stays up after a run ends

  /* ---------- card faces, built from the kit: frame + number, portrait, or sticker. The art is only placed, never changed. ---------- */
  var IMG = {}, FACE = {};
  function loadArt() {
    var css = "@font-face{font-family:Arcade;src:url(" + ART.font + ")}@font-face{font-family:Marker;src:url(" + ART.marker + ")}:root{" + Object.keys(ART).filter(function (k) { return /^(backdrop|wordmark|cabinet|console|button|frame|tape|reel|cloth|machine|world|bulb|table|icon-token)/.test(k); })
      .map(function (k) { return "--a-" + k + ":url(\"" + ART[k] + "\");"; }).join("") + "}";
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var keys = Object.keys(ART).filter(function (k) { return /^(card-back|surface|page|knight|queen|king|number|major)-?/.test(k); });
    return Promise.all(keys.map(function (k) {
      return new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = ok; i.src = ART[k]; IMG[k] = i; });
    }).concat(document.fonts ? [document.fonts.load("16px Arcade"), document.fonts.load("16px Marker")] : [])).catch(function () {});
  }
  function isPage(c) { return c.suit !== "arcana" && c.name === "Page"; }
  function faceKey(c) {
    if (c.suit === "arcana") return "arcana-" + c.name + "#" + c.size;
    return isPage(c) ? "page-" + SUIT_ART[c.suit] : "surface-" + SUIT_ART[c.suit] + "#" + c.size;
  }
  // 224 x 352 canvas, twice the kit's native 112 x 176
  function face(key) {
    if (FACE[key]) return FACE[key];
    var cv = document.createElement("canvas"); cv.width = 224; cv.height = 352;
    var x = cv.getContext("2d"), p = key.split("#"), base = p[0], n = p[1];
    x.imageSmoothingEnabled = false;
    function put(k, a, b, w, h) { if (IMG[k] && IMG[k].naturalWidth) x.drawImage(IMG[k], a, b, w, h); }
    if (/^arcana-/.test(base)) {
      var pic = ARCANA_ART[base.slice(7)] || "surface-major";
      if (!/^major-/.test(pic)) { put(pic, 0, 0, 224, 352); return (FACE[key] = cv); }     // a finished card
      put("surface-major", 0, 0, 224, 352);
      x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#ffd66a"; x.font = "20px Arcade"; x.fillText(n, 182, 42);
      put(pic, 32, 80, 160, 192);
      return (FACE[key] = cv);
    }
    put(base, 0, 0, 224, 352);
    if (n != null) put("number-" + n, 48, 112, 128, 128);
    return (FACE[key] = cv);
  }
  function faceURL(key) { var f = face(key); return f.url || (f.url = f.toDataURL()); }
  var TURNED = {};
  function drumTile(c) {
    var k = c ? faceKey(c) : "card-back", f = face(k);
    if (!c || !c.inv) return f;
    if (TURNED[k]) return TURNED[k];
    var t = document.createElement("canvas"); t.width = 224; t.height = 352;
    var x = t.getContext("2d"); x.translate(224, 352); x.rotate(Math.PI); x.drawImage(f, 0, 0);
    return (TURNED[k] = t);
  }
  /* reel animation: drum.js from the reel pack, unchanged */
// Collapse only the vertical axis. Cache three averaged rows per card so the
// fast phase costs one texture read per lane, even on a low-end phone.
function streakTexture(cards,makeCanvas){
 let source=makeCanvas(176,276*cards.length)
 const ctx=source.getContext('2d')
 ctx.fillStyle='#261526'
 ctx.fillRect(0,0,source.width,source.height)
 cards.forEach((tile,i)=>ctx.drawImage(tile,0,276*i))
 for(const rows of [138,69,35,18,9,5,3]){
  const next=makeCanvas(176,rows*cards.length)
  next.getContext('2d').drawImage(source,0,0,next.width,next.height)
  source=next
 }
 const loop=makeCanvas(176,source.height*2)
 const g=loop.getContext('2d')
 g.drawImage(source,0,0)
 g.drawImage(source,0,source.height)
 return loop
}

function spinFrame(canvas,strip,lane,ms,streak){
 const elapsed=ms-500,duration=1400+260*lane
 const t=Math.min(1,Math.max(0,elapsed/duration))
 // The opaque streak covers the handoff to any landing index. No need to
 // traverse the intervening cards. Index zero is the requested result.
 const u=Math.min(1,Math.max(0,elapsed/245))
 const opacity=1-u*u*(3-2*u)
 const remaining=6*(1-t)**2.2
 if(opacity<1)paintDrum(canvas,strip,remaining)
 if(opacity>0){
  const ctx=canvas.getContext('2d')
  if(opacity===1)ctx.clearRect(0,0,200,620)
  const travel=elapsed<0?elapsed*.019:6-remaining
  const period=streak.height/2
  const offset=((lane*4.3-travel*3)%period+period)%period
  ctx.save()
  ctx.globalAlpha=opacity
  ctx.imageSmoothingEnabled=true
  // Interpolate across the internal repeat, away from the outer texture edges.
  ctx.drawImage(streak,12,-(offset+1)*80,176,streak.height*80)
  ctx.restore()
 }
 return t<1
}

// One drum. The scoring card lies flat and whole, in its true shape. The cards above and below roll away behind the frame.
function paintDrum(cv, tiles, position) {
 const x=cv.getContext('2d'),W=cv.width,H=cv.height,{ch,pitch,mid}=reelSpot(W,H),cw=ch*7/11,half=pitch/2,R=Math.max((H/2-half)*1.15,ch*.45)
 x.clearRect(0,0,W,H);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high'
 const roll=s=>{const a=Math.abs(s);return mid+Math.sign(s)*(a<=half?a:half+R*Math.sin(Math.min(Math.PI/2,(a-half)/R)))}
 const n=tiles.length,base=Math.round(position)
 for(let i=base-2;i<=base+2;i++){
  const tile=tiles[(i%n+n)%n],top=(i-position)*pitch-ch/2
  if(!tile||top>half+R*1.6||top+ch<-half-R*1.6)continue
  if(top>=-half&&top+ch<=half){x.drawImage(tile,Math.round((W-cw)/2),Math.round(mid+top),Math.round(cw),Math.round(ch));continue}
  const step=tile.height/32
  for(let k=0;k<32;k++){   // shared whole-pixel edges keep the strips seamless
   const a=Math.round(roll(top+ch*k/32)),b=Math.round(roll(top+ch*(k+1)/32));if(b<=a)continue
   const far=Math.max(0,(Math.abs((a+b)/2-mid)-half)/R),w=Math.round(cw*(1-.07*far*far))
   x.drawImage(tile,0,k*step,tile.width,step,Math.round((W-w)/2),a,w,b-a)
  }
 }
}


  /* ======================================================================
     MESSAGE BAR, LIGHTS AND SOUND HOOKS
     Bar order: urgent, then what just happened, then where you stand, then the machine.
     ====================================================================== */
  /* THE MACHINE'S LINES: drafts, not signed off by Aush. Edit or delete freely; [] keeps it quiet for that moment. */
  var TALK = {
    slow: ["Take your time. I do.", "Still here.", "Thinking? Good.", "So what are you doing later?", "You have a soft hand", "(. _ .)", "(' - ')"],
    keepWeak: ["Keeping that one. Noted.", "You must see something."],
    keepStrong: ["Hm.", "I was using that."],
    potUp: ["The Pot's doing well.", "Don't mind the Pot.", "It was hungry.", "Hue hue hue"],
    potDown: ["It was fine where it was.", "Phew"],
    full: ["Someone's been busy.", "Quite the collection."],
    farBehind: [":)", "Bankr- oh nevermind"],
    roundFive: ["Round five. Who knew."],
    bigCash: ["-_-"],
    loss: ["I liked your cards. I've got them now.", "I didn't touch a thing. Go back and look.", "You built all that for me?"],
    lossFull: "That was a nice spread. Was.", lossJam: "Mine was bigger.", lossBust: "You emptied me out. Now neither of us eats.",
    lossFold: "I hadn't even started.", lossAhead: "You were over. I saw it. So did you."
  };
  var TALK_GAP = 5, TALK_CHANCE = .5;          // at most one line every 5 spins, and only half the chances are taken

  /* Sound: every call is optional, so the game plays the same with no sound file */
  function snd(fn) { var t = window.TFSound; if (t && t[fn]) try { t[fn].apply(t, [].slice.call(arguments, 1)); } catch (e) {} }

  var bar = { queue: [], timer: 0, idle: 0, base: "", urgent: false }, prev = null, lastTalk = -9, lossLine = "", reached = false;
  function pickOne(a) { a = [].concat(a || []); return a.length ? a[Math.floor(Math.random() * a.length)] : ""; }
  function paintBar(text, kind) {
    var el = document.querySelector(".tf-msg"); if (!el) return;
    el.className = "tf-msg " + (kind || "");
    var s = el.firstElementChild; s.textContent = text; s.className = "";
    clearInterval(bar.pages); bar.hold = 0;
    var over = s.scrollWidth - el.clientWidth;
    if (over > 2) { s.className = "tight"; over = s.scrollWidth - el.clientWidth; }
    if (over > 2) {
      if (still()) {                             // no crawl with reduced motion: long text is shown in parts, at full size
        var parts = [""], at = 0;
        text.split(" ").forEach(function (w) { var k = parts.length - 1, t = (parts[k] + " " + w).trim(); s.textContent = t; if (parts[k] && s.scrollWidth > el.clientWidth + 2) parts.push(w); else parts[k] = t; });
        s.textContent = parts[0]; bar.hold = parts.length * 1800;
        bar.pages = setInterval(function () { if (!s.isConnected) return clearInterval(bar.pages); s.textContent = parts[at = (at + 1) % parts.length]; }, 1800);
      }
      else { s.style.setProperty("--run", -over - 6 + "px"); s.style.setProperty("--t", Math.max(2.4, over / 40 + 1.6) + "s"); s.className = "tight crawl"; }
    }
  }
  function nextBar() {
    clearTimeout(bar.timer);
    var e = bar.queue.shift();
    if (!e) { paintBar(bar.base, bar.urgent ? "urgent" : ""); return; }
    paintBar(e[0], e[1]); if (e[1] === "talk") snd("play", "say");
    bar.timer = setTimeout(nextBar, Math.max(bar.hold, e[2] || 0, e[1] === "talk" ? 3000 : Math.max(1300, e[0].length * 70)));
  }
  function wantsTalk() { return save.settings.machineTalk !== false; }
  function talk(key) {
    if (!wantsTalk() || g.spin - lastTalk < TALK_GAP || Math.random() > TALK_CHANCE) return null;
    var t = pickOne(key); if (!t) return null;
    lastTalk = g.spin; return [t, "talk"];
  }
  function lossTalk(reason) {
    if (!wantsTalk() || save.lossRun > 3) return "";
    var o;
    if (reached && reason !== "bankrupt") o = [TALK.lossAhead];
    else if (reason === "fold") o = [TALK.lossFold];
    else if (reason === "bankrupt") o = [TALK.lossBust];
    else o = TALK.loss.concat(TALK.lossJam, g.s.lot.every(function (x) { return x.length; }) ? TALK.lossFull : []);
    if (o.length < 2) o = o.concat(TALK.loss);
    o = o.filter(function (x) { return x && x !== save.lastLoss; });
    return (save.lastLoss = (reached && o[0] === TALK.lossAhead ? o[0] : pickOne(o)) || "");
  }
  function potNow() { return boardOn() ? g.s.pot : save.stake * POINTS; }
  function lotNow() { return boardOn() ? Abiit.lot(g.s) : 0; }
  function snapshot(cs) {
    return { live: !!g.live, spin: g.spin, runs: g.runs, round: g.s ? g.s.round : 0, phase: g.s ? g.s.phase : "", pot: potNow(), lot: lotNow(), at: preview() || { pot: potNow(), lot: lotNow() },
      cards: g.s ? g.s.lot.reduce(function (t, x) { return t + x.length; }, 0) : 0, hung: g.s ? g.s.gallows.length : 0 };
  }
  /* The sound script compares the board with last time and plays what changed. It only needs to know where each card is. */
  var heardLot = null;      // while you are still claiming, the Lot's own sounds wait: it can't be ahead before the rest is in the Pot
  function soundBoard(now, cs) {
    function c(x) { return x.down ? { id: x.id, s: 0, r: -1, inv: false } : { id: x.id, s: x.suit === "arcana" ? 4 : 0, r: -1, inv: x.inv }; }
    var s = g.s, claim = s.phase === "claim"; if (!claim || heardLot === null) heardLot = now.lot;
    snd("board", { g: { runs: g.runs, live: g.live, spin: g.spin, pot: now.pot, stake: g.stake * POINTS, hand: [].concat.apply([], s.lot).map(c), hang: [].concat.apply([], s.gallows.map(Abiit.onHook)).map(c), draw: claim ? s.table.filter(Boolean).map(c) : [] },
      pot: now.pot, lot: heardLot, live: now.live, jam: !!(cs && cs.jam) });
  }
  /* Runs after every draw of the cabinet: works out what changed, then drives the bar, lights, numbers and sound */
  function afterBoard() {
    var cs = g.live ? controlState() : null, now = snapshot(cs), was = prev, ev = [], line = null; prev = now;
    var head = headline(cs); bar.base = head[0]; bar.urgent = !!head[1];
    var ahead = cs && cs.ahead, sameRun = was && was.runs === now.runs;
    if (now.live && !sameRun) { reached = false; lastTalk = -2; lossLine = ""; }
    if (now.live && ahead) reached = true;
    if (now.live && was && now.spin !== was.spin) {                          // the reels just stopped
      if (still() && fell) ev.push([fell, "score"]);
      if (still() && roundLine()) ev.push([roundLine(), ""]);
      if (ate) ev.push([ate, "event"]);
      if (!cs.stuck) line = g.s.round === ROUNDS && g.s.draw === 1 ? talk(TALK.roundFive) : now.pot > 100 && now.pot > now.lot * 4 ? talk(TALK.farBehind) : null;
    } else if (now.live && sameRun) {
      var d = now.pot - was.pot;
      if (now.round !== was.round) ev.push(["The Gallows fall: " + (d < 0 ? "" : "+") + d, d < 0 ? "blow" : "event"]);
      else if (d) ev.push([(d < 0 ? "" : "+") + d + " to the Pot", "score"]);
      if (now.phase === "roundEnd" && was.phase !== "roundEnd" && !cs.jam) ev.push(["Round " + now.round + " done", "event"]);
      if (now.cards > was.cards && !ahead) {
        var c = g.reels[g.took], v = c ? Abiit.value(c.c) : 0;
        line = g.s.lot.every(function (x) { return x.length; }) ? talk(TALK.full) : v >= 9 ? talk(TALK.keepStrong) : v <= 3 ? talk(TALK.keepWeak) : null;
      }
      if (!line && !ahead && d) line = d >= 20 ? talk(TALK.potUp) : d < 0 ? talk(TALK.potDown) : null;
    }
    if (ahead || (cs && cs.jam)) ev = ev.filter(function (e) { return /^(The Gallows|Round)/.test(e[0]); }).slice(0, 1);   // Made doesn't wait behind small news
    if (line) ev.push(line);
    if (was && was.live && !now.live) {
      endedAt = Date.now();
      ev = endRun();
      var say1 = document.querySelector(".sheet h2 + p"); if (lossLine && say1 && !document.querySelector(".loss-line")) say1.insertAdjacentHTML("afterend", '<p class="loss-line">' + esc(lossLine) + "</p>");
    }
    if (!was || !now.live || ev.length || was.pot !== now.pot || was.lot !== now.lot || bar.said !== bar.base) { bar.queue = sel ? [] : ev.slice(0, 4); }
    else bar.queue = [];
    bar.said = bar.base; nextBar();
    clearTimeout(bar.idle);
    if (now.live && !ahead) bar.idle = setTimeout(function () {
      if (!current() || current().id !== "cabinet" || overlays.length || rolling || !g.live || document.hidden || sel) return;
      var t = talk(TALK.slow); if (t) { bar.queue = [t]; nextBar(); }
    }, 22000);
    if (was && !preview()) { tick("pot", was.pot, now.pot); tick("lot", was.lot, now.lot); }
    if (was && !still()) turnArrow(was.at, now.at);
    lights(cs, now);
    snd("settings", save.settings);
    if (boardOn() && !opening) soundBoard(now, cs);
  }
  function roundLine() { return g.live && g.spin > 1 && g.s.draw === 1 && g.s.phase === "claim" ? "Round " + g.s.round + " of " + ROUNDS : ""; }
  /* the words for how a run ended */
  var ENDING = { soft: ["Soft", "Your Lot was under the Pot when the round ended."], bankrupt: ["Bankrupt", "The Pot fell to 0 or less."],
    hitched: ["Hitched", "A tie after round five. Your coins come back."], fold: ["Folded", "You gave up the run."] };
  function endRun() {
    snd("end", { reason: g.how, paid: g.paid * POINTS, stake: g.stake * POINTS });
    lossLine = "";
    var gain = g.paid - g.stake;
    if (gain > 0) { save.lossRun = 0; celebrate(g.paid / g.stake); var counted = !still(); if (counted) requestAnimationFrame(function () { payOut(g.paid); });
      return [["Paid " + coinWord(g.paid), "event", counted ? payTime(g.paid) + 1200 : 0]].concat(wantsTalk() && g.paid >= g.stake * 5 && Math.random() < .3 ? [[pickOne(TALK.bigCash), "talk"]] : []); }
    if (gain < 0) save.lossRun = (save.lossRun || 0) + 1;
    lossLine = g.paid ? "" : lossTalk(g.how); writeSave();
    return [[g.paid ? coinWord(g.paid) + " back of " + g.stake : g.how === "settled" ? "The Pot was too small to pay" : ENDING[g.how][0] + (g.how === "fold" ? "" : ". " + ENDING[g.how][1]), "urgent"]].concat(lossLine ? [[lossLine, "talk"]] : []);
  }
  function turnArrow(a, b) {
    var el = document.querySelector(".tf-arrow"), way = function (x) { return "rotate(" + (x.pot === x.lot ? -90 : x.pot > x.lot ? 180 : 0) + "deg)"; };
    if (el && way(a) !== way(b)) el.animate([{ transform: way(a) }, { transform: way(b) }], { duration: 400, easing: "steps(8)" });
  }
  /* numbers roll up like an old counter */
  function tick(id, a, b) {
    var el = document.querySelector('[data-slot="cabinet.' + id + '"] b');
    if (!el || a === b || still()) return;
    var t0 = performance.now(), n = Math.min(12, Math.abs(b - a)), last = -1;
    el.textContent = a;
    (function f() {
      if (!el.isConnected) return;
      var k = Math.min(n, Math.floor((performance.now() - t0) / 45));
      if (k !== last) { last = k; el.textContent = Math.round(a + (b - a) * k / n); }
      if (k < n) requestAnimationFrame(f);
    })();
  }
  /* lights: the pattern follows the state of the run */
  var partyUntil = 0, partyBig = false, partyTimer = 0, deadAt = 0;
  function lights(cs, now) {
    var el = document.querySelector(".tfc"); if (!el) return;
    var party = performance.now() < partyUntil;
    el.dataset.lights = party ? "win" : !now.live ? (lostRun() && (panel === "result" || holdTimer) ? "dead" : "idle") : cs.jam || (g.s.phase === "roundEnd" && g.s.gallows.length && Abiit.afterGallows(g.s).bankrupt) ? "urgent" : cs.ahead ? "ahead" : "play";
    el.toggleAttribute("data-big", party && partyBig && !now.live);
    el.style.setProperty("--clock", -(performance.now() / 1000 % 60) + "s");
    if (el.dataset.lights !== "dead") deadAt = 0; else { deadAt = deadAt || performance.now(); el.style.setProperty("--gone", deadAt - performance.now() + "ms"); }   // a redraw must not light them again
  }
  function celebrate(times) {
    var ms = Math.max(Math.min(5200, 2200 + times * 200), wonCoins() ? payTime(wonCoins()) + 1500 : 0);
    partyUntil = performance.now() + ms; partyBig = times >= 5; clearTimeout(partyTimer);
    partyTimer = setTimeout(function () { var el = document.querySelector(".tfc"); if (el && el.dataset.lights === "win") el.dataset.lights = g.live ? "play" : "idle"; }, ms);
    if (still()) return;
    var box = document.createElement("div"); box.className = "tf-rain"; box.setAttribute("aria-hidden", "true");
    for (var i = 0, n = Math.min(40, 10 + Math.round(times * 4)); i < n; i++) {
      var c = document.createElement("i"); c.style.cssText = "left:" + Math.floor(Math.random() * 94) + "%;animation-delay:" + (Math.random() * ms / 2200).toFixed(2) + "s"; box.appendChild(c);
    }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, ms + 1800);
  }
  /* taps */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-action],.sheet button"); if (!b) return;
    var a = b.getAttribute("data-action");
    if (!a || a === "spin" || a === "cashOut" || a === "hangHere" || a === "claimHere") return;   // the sound script hears those from the board itself
    snd("play", a === "setStake" || a === "setKind" || a === "exchange" || a === "buy" ? "coin" : a === "pickCard" ? "select" : b.getAttribute("data-slot") === "cabinet.magic" ? "magic" : "tap");
  }, true);


  /* ---------- reels ---------- */
  var opening = false, rolling = null, panel = null;
  /* Mechanical reels. What you see is the real reel: Abiit.travel() says how many places each one goes, and the card it stops on is the draw.
     Seconds at speed, then seconds slowing down (Aush: 2 and 4). Later reels stop a moment later, so you hear four stops. */
  var AT_SPEED = 2, SLOWING = 4, STAGGER = .2;
  function reelDir() { return save.settings.reverseReels ? 1 : -1; }
  function strip(i) {
    var back = face("card-back"), r = g.reels[i];
    if (!boardOn() || !g.reels.some(Boolean)) return [back, back, null, null, null, back];
    if (blind(g.s) && r && !r.c.down && !r.went) return [drumTile(r.c), ringTile(g.s, i, reelDir()), null, null, null, ringTile(g.s, i, -reelDir())];   // turned over
    var under = reelDir() < 0 ? -1 : 1;          // the reel moves on to its next place: from above, or from below when reversed
    return [r && ringTile(g.s, i, 0), ringTile(g.s, i, under), null, null, null, ringTile(g.s, i, -under)];     // a claimed card has left its reel. A hung one may have dropped into its place
  }
  /* The card k places on from where reel i stands. An empty place shows nothing. */
  function blind(s) { return !!s && s.rules.blindBitch; }     // every card on the reels is face down
  function ringTile(s, i, k) { var r = s.reels[i], n = r.places.length, c = r.places[((r.at + k) % n + n) % n]; return c ? blind(s) ? face("card-back") : drumTile(c) : null; }
  function lanesEls() { return Array.from(document.querySelectorAll(".tf-lane canvas")); }
  function restDrums() {
    lanesEls().forEach(function (cv, i) {
      sizeReel(cv); paintReel(cv, strip(i), 0);
    });
  }
  window.addEventListener("resize", function () { if (current() && current().id === "cabinet" && !rolling) restDrums(); });
  function still() { return save.settings.reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches; }
  /* trips: what Abiit.travel() said for each reel before this draw. fresh: the reels still showed card backs. */
  function roll(trips, fresh, done) {
    var cvs = lanesEls(), blur = save.settings.reelBlur !== false, streak = null, dir = reelDir();
    if (blur) streak = streakTexture(["swords", "cups", "pentacles", "staves"].map(function (s, i) { return face("surface-" + s + "#" + (3 + i * 2)); }).concat([face("card-back"), face("page-cups"), face("page-pentacles")]),
      function (w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; });
    var plans = cvs.map(function (_, i) {
      var trip = trips[i], steps = trip.steps, n = steps + 3, tiles = [], from = dir < 0 ? steps : 3, back = face("card-back");
      if (!steps) return null;                                                                                  // no cards left on this reel
      for (var k = 0; k < n; k++) { var j = k < n - 1 && (dir < 0 || k < 2) ? k : k - n; tiles.push(ringTile(g.s, i, dir < 0 ? -j : j)); }   // the reel's own cards, counted back from where it stops
      if (fresh) tiles[from] = tiles[from + 1] = tiles[from - 1] = back;
      // At full speed for AT_SPEED seconds, then slower and slower. ease is set so the speed doesn't jump where the brake comes on.
      var v = trip.run / AT_SPEED, end = AT_SPEED + SLOWING + STAGGER * i;
      return { tiles: tiles, dir: dir, steps: steps, run: trip.run, slow: trip.slow, v: v, end: end, ease: trip.slow ? Math.min(3, Math.max(1.6, v * (end - AT_SPEED) / trip.slow)) : 1, major: g.reels[i].c.suit === "arcana" && !g.reels[i].c.down ? g.reels[i].c : null };
    });
    roll.last = plans;
    snd("reels", plans);
    var t0 = performance.now(), me = rolling = { skip: false };
    document.querySelector(".tfc").classList.add("rolling");
    document.querySelectorAll(".tfc .sheet").forEach(function (s) { s.remove(); });
    var turn = document.querySelector(".tfc .turn"); if (turn) turn.textContent = g.spin + "/" + MAX;
    if (g.spin > 1) { clearTimeout(bar.timer); bar.queue = []; paintBar(roundLine() || fell, roundLine() ? "" : "score"); }   // "Pull again" is wrong while the reels turn
    cvs.forEach(function (cv, i) { cv.parentElement.classList.toggle("held", !plans[i]); });
    function end() { if (rolling !== me) return; rolling = null; letRest(); done(); }
    function drawLane(cv, p, i, sec) {
      var cruise = p.run / p.v, u = Math.min(1, Math.max(0, (sec - cruise) / (p.end - cruise)));
      var gone = sec < cruise ? sec * p.v : p.run + p.slow * (1 - Math.pow(1 - u, p.ease)), now = p.v * Math.pow(1 - u, p.ease - 1);
      paintReel(cv, p.tiles, -p.dir * (p.steps - Math.min(p.steps, gone)));
      if (!streak) return;
      var fog = Math.min(1, sec / .1) * Math.max(0, Math.min(1, (now - 5) / 4)); if (fog <= 0) return;
      var x = cv.getContext("2d"), period = streak.height / 2, off = ((i * 4.3 + p.dir * gone * 3) % period + period) % period;
      x.save(); x.globalAlpha = fog; x.imageSmoothingEnabled = true;
      var z = cv.height / 620, sw = reelSpot(cv.width, cv.height).ch * 7 / 11;
      x.drawImage(streak, (cv.width - sw) / 2, -(off + 1) * 80 * z, sw, streak.height * 80 * z); x.restore();
    }
    (function frame(now) {
      if (rolling !== me) return;
      if (me.skip || !cvs[0].isConnected) { snd("reelsStop"); return end(); }
      var sec = Math.max(0, now - t0) / 1000, moving = false;
      var step = Math.floor(sec * 30); if (step === me.step) { requestAnimationFrame(frame); return; } me.step = step;   // 30 pictures a second, like an old handheld
      cvs.forEach(function (cv, i) { var p = plans[i]; if (!p || p.done) return; drawLane(cv, p, i, sec); if (sec < p.end) moving = true; else { p.done = true; cv.parentElement.classList.toggle("mj", !!p.major); cv.parentElement.classList.add("lit"); } });
      if (moving) requestAnimationFrame(frame); else setTimeout(end, 160);
    })(t0);
  }
  /* ---------- moves ---------- */
  var sel = null;        // the touched card: ["reel", 0 to 3] or ["lot", 0 to 3]
  var ate = "";          // what the Ogre hung on the last pull
  var fell = "";         // what the last pull sent to the Pot, for the message bar
  /* What a move would do, if you were done after it: the cards still on the reels go to the Pot.
     It is the moves themselves, played on a copy, so it can't disagree with the game. */
  function look(m) {
    var a = stopped(Abiit.apply(g.s, m)), how = a.phase === "over" && m.type !== "settle" ? a.result.how : "";
    return { move: m, after: a, pot: a.pot, lot: Abiit.lot(a), dead: how === "bankrupt" || how === "soft" ? how : "" };
  }
  function stopped(s) { return s.phase === "claim" ? Abiit.apply(s, { type: "pass" }) : s; }
  function noneClaimed() { return g.s.table.every(Boolean); }
  function claimTo(card, space) { return moves().filter(function (m) { return m.type === "claim" && m.card === card && m.space === space; })[0]; }
  function claims(card) { return moves().filter(function (m) { return m.type === "claim" && m.card === card; }); }
  /* sel[2]: the Groom is touched, not the Bride on top of him. Only with the rule Crosswife. */
  function hangFrom(space) { var him = !!(sel && sel[0] === "lot" && sel[1] === space && sel[2]); return moves().filter(function (m) { return m.type === "hang" && m.space === space && !!m.groom === him; })[0]; }
  function canTakeHim() { return !!sel && sel[0] === "lot" && moves().some(function (m) { return m.groom && m.space === sel[1]; }); }
  function can(type) { return moves().filter(function (m) { return m.type === type; })[0]; }
  function canFlip(card) { return moves().filter(function (m) { return m.type === "flip" && (card == null || m.card === card); })[0]; }
  function touched() { return !g.live || !sel ? null : sel[0] === "reel" ? (g.s.phase === "claim" && g.s.table[sel[1]] && !g.s.table[sel[1]].down ? g.s.table[sel[1]] : null) : Abiit.clone(g.s.lot[sel[1]]).slice(0, sel[2] ? -1 : undefined).pop(); }
  /* The move the Pot and Lot are previewing: where the touched card would go first, or being done now */
  function preview() {
    if (!g.live) return null;
    var stop = can("pass") ? look(can("pass")) : null;
    if (!sel) return stop;
    if (sel[0] === "lot") return hangFrom(sel[1]) ? look(hangFrom(sel[1])) : stop;
    var c = claims(sel[1]), empty = c.filter(function (m) { return !g.s.lot[m.space].length; })[0];
    return empty || c.length === 1 ? look(empty || c[0]) : stop;
  }
  function doMove(m, hook) {
    if (!m || rolling) return;
    play(m, hook); sel = null; panel = null; settled();
  }
  /* after any move: save, and open the end-of-run sheet when the run is over */
  function settled() {
    if (!g.live) { logEvent("run", g.paid - g.stake, coinNames[g.kind] + ", run with " + g.stake + " staked"); if (have(save.kind)) fitStake(); letRest(); endPanel(); }
    writeSave(); render();
  }
  /* How long the lever was held, in thousandths of a second: far too fine to aim. abiit.js turns it into 0, 1 or 2 steps.
     A press with no real hold time (keyboard, VoiceOver, switch control) takes the clock instead. */
  var downAt = 0, heldFor = null;
  document.addEventListener("pointerdown", function (e) { downAt = e.timeStamp; heldFor = null; }, true);
  document.addEventListener("pointerup", function (e) { heldFor = e.timeStamp - downAt; }, true);
  document.addEventListener("keydown", function (e) { heldFor = null; skipPress = false; if (e.repeat && (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest('[data-action="spin"]')) e.preventDefault(); }, true);   // a held key is one pull
  function leverNudge() { var ms = heldFor === null || heldFor < 10 ? performance.now() : heldFor; heldFor = null; return Math.max(0, Math.floor(ms)); }
  /* The coins you put in fall through the slot, one by one. They fall when you pick how many, or at the pull if you didn't pick again. */
  var inSlot = false;
  function dropCoins() {
    var el = document.querySelector(".tf-slot"), n = save.stake;
    inSlot = true; snd("play", "coin"); if (!el || still()) return;
    var b = el.getBoundingClientRect(), size = Math.min(24, b.width * .5), box = document.createElement("div");
    document.querySelectorAll(".tf-falling").forEach(function (x) { x.remove(); });
    box.className = "tf-falling kind-" + save.kind; box.setAttribute("aria-hidden", "true");
    box.style.cssText = "left:" + b.left + "px;width:" + b.width + "px;top:" + (b.top + b.height * .6 - size * 1.7) + "px;height:" + size * 1.7 + "px;--s:" + size + "px";
    for (var i = 0; i < n; i++) box.insertAdjacentHTML("beforeend", '<img alt="" src="' + ART["icon-token"] + '" style="animation-delay:' + i * 170 + 'ms">');
    document.getElementById("app").appendChild(box); setTimeout(function () { box.remove(); }, n * 170 + 500);
  }
  /* One pull is final, so a double tap or an impatient tap must not become a second one. For a moment after the reels stop, or a run or round ends, the lever does nothing. */
  var REST = 600, restedAt = -REST, skipPress = false;      // skipPress: this press began while the reels turned, so it only stopped them
  function letRest() { restedAt = performance.now(); }
  function steady() { return !rolling && performance.now() - restedAt >= REST; }
  function pullLever() {
    if (!steady()) return;
    var nudge = leverNudge();
    if (holdTimer) return openEnd();             // a pull during the wait only opens the sheet
    snd("play", "lever");
    if (!g.live) {
      if (have(save.kind) < save.stake) { openOverlay("outOfTocens"); return; }
      if (!begin(save.stake, save.kind, save.coffin)) return;
      sel = null; panel = null; reached = false; drained = -1; lossLine = ""; prev = null;
      opening = true; try { render(); } finally { opening = false; }
      if (!inSlot) dropCoins(); inSlot = false;
      paintBar(coinWord(g.stake) + " in", "event");
    }
    if (!controlState().canSpin) return;
    var next = can("next"), done = can("pass"); fell = "";
    if (done) {                                  // you are done: the rest goes to the Pot, then the reels turn
      play(done); sel = null; panel = null;
      if (!can("draw")) { letRest(); return settled(); }      // the round or the run is over
      if (g.reels.some(function (r) { return r && r.went === "pot"; })) fell = (g.delta < 0 ? "" : "+") + g.delta + " to the Pot";
      render();
    }
    if (next) {
      var hung = g.hooks.slice();
      if (hung.some(Boolean)) {                  // the cards fall first, so you see the new Pot before you pull again
        play(next); sel = null; panel = null; writeSave();
        if (still()) { letRest(); settled(); return; }
        dropHung(); var me = rolling = { skip: false };
        setTimeout(function () { if (rolling === me) rolling = null; letRest(); settled(); }, 380);
        return;
      }
      play(next);
    }
    var fresh = !g.reels.some(Boolean), trips = lanes.map(function (i) { return Abiit.travel(g.s, i, nudge); });
    sel = null; panel = null;
    var hungBefore = g.s.gallows.length;
    play({ type: "draw", nudge: nudge }); writeSave();
    ate = g.s.gallows.slice(hungBefore).map(function (c) { return "The Ogre hangs the " + cardName(c); }).join(". ");
    if (still()) { letRest(); render(); return; }
    roll(trips, fresh, render);
  }

  /* ---------- pieces ---------- */
  function signed(c) { return String(Abiit.value(c)); }
  function stackWorth(sp) { return Abiit.worth(sp, g.s.rules); }          // what a space or a Gallows counts for
  function cardWorth(c, sp) { return sp && sp[sp.length - 1].id === c.id ? String(stackWorth(sp)) : signed(c); }
  function cardName(c, sp) { return c.suit === "arcana" ? Abiit.called(c, sp) : (isPage(c) ? "Page" : c.size) + " of " + BY_ID["suit-" + c.suit].name; }
  function plate(c, sp) { var n = cardWorth(c, sp), t = c.down ? "Down " + n : c.suit === "arcana" ? Abiit.called(c, sp) + " " + n : isPage(c) ? c.name + " " + signed(c) : c.inv ? signed(c) : ""; return t ? '<span class="plate' + (t.length > 13 ? " two" : "") + (n < 0 ? " minus" : "") + '">' + t + "</span>" : ""; }
  function faceHTML(c) { return '<span class="face' + (c.inv ? " inv" : "") + '"><img alt="" src="' + faceURL(faceKey(c)) + '">'; }
  function cardLabel(c, where, sp) { return c.down ? esc(where + ": face down, counts as " + signed(c) + (canFlip() ? ". Tap to turn it over" : "")) : esc(where + ": " + cardName(c, sp) + (c.inv ? ", inverted" : "") + ", worth " + cardWorth(c, sp)); }
  function cardBtn(zone, i, slot, cls, body, label) {
    var on = sel && sel[0] === zone && sel[1] === i;
    return '<button type="button" class="' + cls + (on ? " sel" : "") + '" data-action="pickCard" data-arg="' + zone + "," + i + '" data-slot="cabinet.card.' + slot + '" data-card-slot="' + slot + '" aria-pressed="' + !!on + '" aria-label="' + label + '">' + body + "</button>";
  }
  function toTag(m) { var v = look(m); return '<span class="to' + (v.dead ? " dead" : v.lot > v.pot ? " made" : "") + '">' + v.pot + "/" + v.lot + "</span>"; }
  function hook(i) {
    var id = g.hooks[i], c = id && g.s.gallows.filter(function (x) { return x.id === id; })[0], slot = "gallows-" + (i + 1);
    if (c) {
      var st = Abiit.onHook(c), w = stackWorth(st), many = st.length > 1;
      return '<div class="tf-hook' + (many ? " stack" : "") + '" data-card-slot="' + slot + '" role="img" aria-label="' + cardLabel(c, "Gallows " + roman[i], st) + (many ? ", " + st.length + " cards. Next to drop: " + esc(cardName(st[0])) : "") + '">' + faceHTML(c) + (many ? '<span class="holds">' + st.length + " cards</span>" : "") + '<span class="plate' + (w < 0 ? " minus" : "") + '">' + w + "</span></span></div>";
    }
    if (sel && sel[0] === "lot" && hangFrom(sel[1])) return '<button type="button" class="tf-hook target" data-action="hangHere" data-arg="' + i + '" data-slot="cabinet.hang.' + slot + '" data-card-slot="' + slot + '" aria-label="Hang on ' + roman[i] + '"></button>';
    return '<div class="tf-hook" data-card-slot="' + slot + '"></div>';
  }
  function lane(i) {
    var r = boardOn() && g.reels[i], slot = "reel-2-" + (i + 1), claim = r && !r.went && g.live && g.s.phase === "claim";
    return '<div class="tf-lane' + (r && r.c.suit === "arcana" && !r.c.down && r.went !== "lot" ? " mj" : "") + '" data-slot="cabinet.reel' + (i + 1) + '"><canvas width="200" height="620" aria-hidden="true"></canvas><i class="lamp" style="--l:' + i + '" aria-hidden="true"></i>' +
      '<span data-card-slot="reel-1-' + (i + 1) + '"></span><span data-card-slot="reel-3-' + (i + 1) + '"></span>' +
      (claim ? cardBtn("reel", i, slot, claims(i).length || canFlip(i) ? "" : "nofit", plate(r.c), cardLabel(r.c, "Reel " + roman[i]))
        : '<span class="gone" data-card-slot="' + slot + '">' + (r && r.went === "pot" ? '<span class="plate">Pot ' + (Abiit.value(r.c) < 0 ? "" : "+") + signed(r.c) + "</span>" : "") + "</span>") + "</div>";
  }
  /* The Bride and Groom are touched and he can be hung: a button on their space changes which of the two you take. */
  function himHTML() { return canTakeHim() ? '<button type="button" class="tf-him at' + sel[1] + '" data-action="takeHim" data-slot="cabinet.takeHim">' + (sel[2] ? "Take her" : "Take him") + "</button>" : ""; }
  /* Your Lot: four spaces. A space the touched card fits shows the Pot/Lot it would give. */
  function table() {
    return (boardOn() ? g.s.lot : [[], [], [], []]).map(function (sp, i) {
      var c = sp[sp.length - 1], slot = "spread-" + (i + 1), m = sel && sel[0] === "reel" ? claimTo(sel[1], i) : null;
      var sizes = sp.reduce(function (t, x) { return t + x.size; }, 0), cls = "tf-seat" + (c ? "" : " empty") + (sp.length > 1 ? " stack" : "");
      var body = c ? faceHTML(c) + plate(c, sp) + (sp.length > 1 ? '<span class="holds">' + sp.length + " cards" + (c.suit === "arcana" ? "" : ", " + sizes) + "</span>" : "") + "</span>" : "";
      if (m) return '<button type="button" class="' + cls + ' target" data-action="claimHere" data-arg="' + i + '" data-slot="cabinet.place.' + slot + '" data-card-slot="' + slot + '" aria-label="Claim it for space ' + (i + 1) + '">' + body + toTag(m) + "</button>";
      if (c && g.live) return cardBtn("lot", i, slot, cls, body, cardLabel(c, "Lot, space " + (i + 1), sp) + (sp.length > 1 ? ", " + sp.length + " cards with sizes adding up to " + sizes : ""));
      return '<div class="' + cls + '" data-card-slot="' + slot + '">' + body + "</div>";
    }).join("") + himHTML();
  }

  function controlState() {
    var s = g.s, end = stopped(s), cash = Abiit.moves(end).some(function (m) { return m.type === "settle"; }), pay = Abiit.pays(end), jam = s.phase === "roundEnd" && s.round === ROUNDS;
    return { jam: jam, canCash: cash, pay: pay, ahead: cash && pay > g.stake, stuck: !!can("pass") && noneClaimed() && !can("claim") && !canFlip(), canSpin: s.phase === "draw" || s.phase === "claim" || (s.phase === "roundEnd" && !jam) };
  }
  function gap(p, l) { return l === p ? "Hitched" : (l > p ? "Made by " : "Soft by ") + Math.abs(l - p); }
  /* the message bar's resting line, and whether it is a warning */
  function headline(cs) {
    if (!g.live) return [have(save.kind) < save.stake ? "Put in a coin" : "Pull for " + save.stake + " " + coinNames[save.kind], ""];
    var v = preview(), c = touched(), s = g.s, fall = s.gallows.length ? Abiit.afterGallows(s) : null;
    if (sel && sel[0] === "reel" && c) {
      if (claims(sel[1]).length) return ["Tap a lit space", ""];
      return ["Needs " + needs(c), ""];
    }
    if (sel && sel[0] === "lot") {
      if (!hangFrom(sel[1])) return [noHang(sel[1]), ""];
      var f = Abiit.afterGallows(v.after);
      var hangIt = ["Tap a Gallows to hang " + (canTakeHim() ? sel[2] ? "him" : "her" : s.rules.hangSort ? "the sort" : "it"), ""];
      return s.round < ROUNDS && f.bankrupt ? ["Next round this would Bankrupt you", " urgent"] : hangIt;
    }
    if (cs.stuck) return v.dead ? ["Nothing fits. Pull and " + (v.dead === "soft" ? "you lose" : "go Bankrupt"), " urgent"] : ["Nothing fits. Hang one, or pull", ""];
    if (s.phase === "claim" && noneClaimed() && v.dead && can("claim")) return [v.dead === "soft" ? "Claim, or you lose" : "Claim, or go Bankrupt", " urgent"];
    if (s.phase === "claim" && noneClaimed()) return [can("claim") ? "Claim any that fit" : "Tap a card to turn it over", ""];
    var pay = cs.ahead ? "Pays " + coinWord(cs.pay) : cs.pay === g.stake ? "Pays your " + g.stake + " back" : "Pays " + cs.pay + " of your " + g.stake;
    if (s.phase === "claim") return v.dead ? [v.dead === "soft" ? "Stop now and you lose" : "Stop now: Bankrupt", " urgent"] : [cs.canCash ? "Made! " + pay : can("claim") || canFlip() ? "Claim more, or pull" : "Pull when you are done", ""];
    if (cs.jam) return ["Round five done. " + pay, " urgent"];
    if (s.phase === "roundEnd" && fall && fall.bankrupt) return ["Next round the Gallows bankrupt you", " urgent"];
    return cs.canCash ? ["Made! " + pay, ""] : [gap(s.pot, Abiit.lot(s)) + ". Pull again", ""];
  }
  /* Why the touched space can't hang */
  function noHang(space) {
    var s = g.s, sp = s.lot[space];
    return s.phase === "roundEnd" ? "Hang cards before the round ends" : s.gallows.length >= s.rules.gallows ? "The Gallows are full" : !Abiit.hangable(sp, s.rules).length ? "A Page never hangs" : "That would leave nothing in the Pot";
  }
  /* What a card needs to be claimed, with the rules in play */
  function needs(c) {
    var o = g.s.rules, suit = Abiit.PARAGON[c.name], n = sizeNeeded(c), male = Abiit.SIDE[c.suit] === "groom";
    if (Abiit.isBard(c)) return o.pagan ? "Daggers or Rods" : "an empty space, or a Dagger or Rod";
    if (Abiit.isLass(c)) return "the Bard, or Cups and Coins adding up to 22";
    if (c.suit === "arcana") return (o.paragon && suit ? o.pagan ? "a bare Page of " + BY_ID["suit-" + suit].name + ", or " : "an empty space, or " : "") + "cards adding up to " + c.size + (o.orthodox ? ", or a higher Arcana" : "");
    if (o.pagan) return "a bare Page of " + BY_ID["suit-" + c.suit].name + ", or " + n + " or more on top";
    return "an empty space, or a " + (male ? "Dagger or Rod" : "Cup or Coin") + " of " + n + "+";
  }
  function sizeNeeded(c) { return g.s.rules.lowPage && isPage(c) ? 1 : c.size; }
  function btnLink(label, action, slot, ok, cls, arg) {
    return '<button type="button" class="' + (cls || "") + '" data-action="' + action + '" data-slot="' + slot + '"' + (arg != null ? ' data-arg="' + arg + '"' : "") + (ok ? "" : " disabled") + ">" + label + "</button>";
  }
  function coinSheet() {
    var k = save.kind || 0, h = '<div class="coin-head"><h2>Your coins</h2>' + btnLink("Done", "panel", "cabinet.sheetClose", true) + '</div><div class="bar kinds">';
    coinNames.forEach(function (n, i) { if (i && !have(i) && i !== k) return; h += btnLink("<span>" + n + "</span><span>x" + have(i) + "</span>", "setKind", "cabinet.kind." + i, true, i === k ? "main" : "", i); });
    h += "</div><p>" + (have(k) ? "How many? Each puts " + POINTS_PER_TOCEN + " in the Pot." : "You have no " + coinNames[k] + ".") + "</p><div class=\"bar stakes\">";
    [1, 2, 3, 4].forEach(function (n) { h += btnLink(String(n), "setStake", "cabinet.stake." + n, have(k) >= n, n === save.stake ? "main" : "", n); });
    h += "</div><div class=\"bar pair\">" + btnLink(owns("wallet") ? "Exchange" : "Prize Booth", "openWallet", "cabinet.exchange", true) + btnLink("Main Menu", "toMainMenu", "cabinet.coinMenu", true) + "</div>";
    return h;
  }
  function lostRun() { return !g.live && !!g.s && g.paid < g.stake; }
  function resultHTML() {
    var s = g.s, won = wonCoins(), title = won ? "+" + coinWord(won - g.stake) : g.how === "settled" ? "Cashed out" : ENDING[g.how][0], leg = g.how === "settled" && s.round === 1 && s.pot <= g.stake * POINTS;
    return "<h2>" + title + "</h2><p>" + (g.how === "settled" ? "Paid " + coinWord(g.paid) + "." + (leg ? " An early win on a small Pot: a Wooden Leg." : "") : ENDING[g.how][1]) +
      " Pot " + s.pot + ", Lot " + Abiit.lot(s) + ".</p>" + (lossLine ? '<p class="loss-line">' + esc(lossLine) + "</p>" : "") +
      '<div class="bar">' + btnLink("Close", "panel", "cabinet.sheetClose", true) + btnLink("Play again", "spin", "cabinet.again", true, "main") + btnLink("Main Menu", "toMainMenu", "cabinet.resultMenu", true) + "</div>";
  }
  /* The sums, written out: tap the message bar */
  function sumsHTML(cs) {
    var s = g.s, parts = s.lot.filter(function (x) { return x.length; }).map(stackWorth), hung = s.gallows.map(function (x) { return stackWorth(Abiit.onHook(x)); });
    var end = stopped(s), left = s.phase === "claim" ? s.table.filter(Boolean).map(signed) : [], fall = s.gallows.length && s.round < ROUNDS ? Abiit.afterGallows(end) : null;
    return "<h2>Round " + s.round + " of " + ROUNDS + "</h2><p>" + (left.length ? "If you stop now: " : "") + gap(end.pot, Abiit.lot(end)) + ". Pot <b>" + end.pot + "</b>, Lot <b>" + Abiit.lot(end) + "</b>.</p>" +
      (left.length ? "<p>That Pot is " + s.pot + " now, plus the cards you left: " + left.join(", ") + ".</p>" : "") +
      "<p>Your spaces: " + (parts.join(", ") || "empty") + (hung.length ? ". Hanging: " + hung.join(", ") : "") + ".</p>" +
      (fall ? "<p>Next round starts at Pot <b>" + fall.pot + "</b>, Lot <b>" + fall.lot + "</b>" + (fall.bankrupt ? ": Bankrupt" : "") + ".</p>" : "") +
      (cs.canCash ? "<p>Cashing out pays " + coinWord(cs.pay) + " for your " + g.stake + ".</p>" : "") +
      '<div class="bar">' + btnLink("Close", "panel", "cabinet.sheetClose", true) + "</div>";
  }
  function sheetHTML(cs) {
    if (!g.live) return panel === "result" && g.s ? resultHTML() : panel === "coin" ? coinSheet() : "";
    return panel === "log" ? sumsHTML(cs) : "";
  }
  /* Round, draws done, and where you stand. With a card on the Gallows, also what the next round starts with. */
  function tally() {
    var s = g.live && g.s, v = preview(), done = !s ? 0 : s.phase === "claim" ? s.draw : s.phase === "draw" ? s.draw - 1 : ROUND, after = v && !v.dead ? v.after : s, pips = "", fall = null;
    for (var i = 0; i < ROUND; i++) pips += "<i" + (i < done ? ' class="on"' : "") + "></i>";
    if (s && after.gallows.length && s.round < ROUNDS) fall = Abiit.afterGallows(after);
    var p = v ? v.pot : potNow(), l = v ? v.lot : lotNow();
    return { round: s ? s.round : 0, pips: pips, fall: fall, gap: s ? (v && v.dead === "bankrupt" ? "Bankrupt" : gap(p, l)) : "", state: !s ? "" : v && v.dead ? "dead" : l > p ? "made" : "soft", by: Math.abs(l - p), pre: !!v };
  }
  function tallyHTML() {
    var t = tally();
    return '<div class="tf-tally' + (t.pre ? " pre" : "") + '" data-board-part="tally" data-slot="cabinet.tally">' + (t.round ? '<span class="rd' + (t.fall ? " short" : "") + '">Round ' + t.round + "/" + ROUNDS + '</span><span class="pips" aria-hidden="true">' + t.pips + "</span>" : "<span>Bachelors Abiit</span>") +
      (t.fall ? '<span class="fall' + (t.fall.bankrupt ? " dead" : "") + '">Next ' + (t.fall.bankrupt ? "dead" : t.fall.pot + "/" + t.fall.lot) + "</span>" : "") + (t.gap ? '<b class="' + t.state + '">' + t.gap + "</b>" : "") + "</div>";
  }
  /* A total, or while previewing: the old number small and the new one in gold */
  function meterHTML(was, v, k) { var n = v ? v[k] : was; return n === was ? "<b>" + was + "</b>" : "<small class=\"old\">" + was + "</small><b class=\"new" + (v.dead === "bankrupt" && k === "pot" ? " dead" : "") + "\">" + n + "</b>"; }
  function capHTML(id, slot, action, ok, label, cls) {
    var l = CONSOLE[id];
    return '<button type="button" class="cap ' + id + (cls || "") + '" style="' + l + '" data-action="' + action + '" data-slot="' + slot + '" aria-label="' + label + '"' + (ok ? "" : " disabled") + '><img alt="" src="' + ART["console-" + id] + '"></button>';
  }
  function place(x, y, w, h) { return "left:" + x / 21.03 + "%;top:" + y / 7.48 + "%;width:" + w / 21.03 + "%;height:" + h / 7.48 + "%"; }
  var CONSOLE = { magic: place(587, 241, 235, 194), cash: place(920, 191, 620, 181), fold: place(919, 391, 623, 184), shaft: place(1757, 115, 98, 274), knob: place(1795, 19, 222, 222), coin: place(150, 190, 390, 400), hole: place(64 * 2103 / 260, 22 * 748 / 92, 48 * 2103 / 260, 40 * 748 / 92) };

  function rail(side) { return '<div class="tf-rail' + side + '" aria-hidden="true"></div>'; }
  function corner(side, action, arg, slot, label, body) {
    return '<button type="button" class="tf-corner ' + side + '" data-board-part="' + (side === "l" ? "menu" : "help") + '" data-action="' + action + '" data-arg="' + arg + '" data-slot="' + slot + '" aria-label="' + label + '"><span>' + body + "</span></button>";
  }
  /* Your Own Wallet, once bought: tap it on the board to open the Wallet (Aush, 2026-12-24) */
  function walletBtn() { return owns("wallet") ? '<button type="button" class="tf-wallet" data-action="openWallet" data-slot="cabinet.wallet" aria-label="Your Own Wallet. Opens the Wallet"><img alt="" src="' + ART["trinket-wallet"] + '"></button>' : ""; }
  /* ======================================================================
     TABLE VIEW (Settings > Table View): the same board laid out flat, without the cabinet.
     Same data-slot names as the cabinet, so rules, bar, lights and sound work the same in both.
     ====================================================================== */
  /* A phone on its side is too short for the cabinet, so it always gets the table. */
  function sideways() { return window.innerWidth > window.innerHeight * 1.2; }
  function flat() { return !!save.settings.tableView || (sideways() && window.innerHeight < 500); }
  function wide() { return flat() && sideways(); }
  function viewName() { return !flat() ? "cabinet" : wide() ? "wide" : "upright"; }
  /* Where the scoring card sits in a reel, in the same units as W and H */
  function reelSpot(W, H) {
    if (!flat()) { var c0 = Math.min(H * .69, W * .95 * 11 / 7); return { ch: c0, pitch: c0 * 1.05, mid: H / 2 }; }   // cabinet: cards nearly touch at the sides, only slices above and below
    if (!wide()) { var c1 = Math.min(H * .62, W * .97 * 11 / 7); return { ch: c1, pitch: c1 * 1.04, mid: H / 2 }; }   // upright: one whole row, with the edges of the cards above and below
    var ch = Math.min(H * .985, W * .97 * 11 / 7); return { ch: ch, pitch: Math.max(ch * 1.03, (H + ch) / 2 + 1), mid: H / 2 };   // sideways: only the scoring row, 1 x 4
  }
  /* One flat reel: no curve. Same arguments as paintDrum. */
  function paintFlat(cv, tiles, position) {
    var x = cv.getContext("2d"), W = cv.width, H = cv.height, at = reelSpot(W, H), pitch = at.pitch, ch = at.ch, cw = ch * 7 / 11, n = tiles.length, base = Math.round(position);
    x.clearRect(0, 0, W, H); x.imageSmoothingEnabled = true;
    for (var i = base - 2; i <= base + 2; i++) {
      var t = tiles[(i % n + n) % n], y = at.mid + (i - position) * pitch - ch / 2;
      if (t && y < H && y + ch > 0) x.drawImage(t, Math.round((W - cw) / 2), Math.round(y), Math.round(cw), Math.round(ch));
    }
  }
  function paintReel(cv, tiles, position) { (flat() ? paintFlat : paintDrum)(cv, tiles, position); }
  function sizeReel(cv) {
    var box = cv.parentElement, r = Math.min(3, window.devicePixelRatio || 1), w = Math.round(box.clientWidth * r), h = Math.round(box.clientHeight * r);
    var at = reelSpot(box.clientWidth, box.clientHeight), g1 = box.parentElement.style, tall = !flat() ? at.ch : wide() ? box.clientHeight : at.pitch;
    g1.setProperty("--rt", at.mid - tall / 2 + "px"); g1.setProperty("--rh", tall + "px"); g1.setProperty("--rw", at.ch * 7 / 11 + "px");
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  function flatScreen(v) {
    var cs = v.cs, live = v.live, kind = (live ? g.kind : save.kind) || 0, stake = live ? g.stake : save.stake;
    var can = live && cs.canCash, pay = can ? cs.pay + " " + coinNames[kind] : "", v0 = v.look, t = tally();
    function key(id, slot, action, arg, ok, body, label) {
      return '<button type="button" class="tb-key ' + id + '" data-action="' + action + '"' + (arg ? ' data-arg="' + arg + '"' : "") + ' data-slot="' + slot + '" aria-label="' + esc(label) + '"' + (ok ? "" : " disabled") + ">" + body + "</button>";
    }
    function meter(id, label, n) {
      return '<div class="tf-meter tb-num ' + id + (String(v0 ? v0[id] : n).length > 3 || (v0 && v0[id] !== n) ? " long" : "") + '" role="group" aria-label="' + label + '" data-board-part="' + id + '" data-slot="cabinet.' + id + '"><small>' + label + "</small>" + meterHTML(n, v0, id) + "</div>";
    }
    function chip(id, label, val, cls) {
      return '<div class="tb-chip ' + cls + (val.length > 3 ? " long" : "") + '" data-board-part="tally" data-slot="cabinet.' + id + '" data-state="' + (live ? "open" : "closed") + '"><small>' + label + "</small><span>" + val + "</span></div>";
    }
    var W = wide(), strip = W && (save.stripOpen !== false || !live || cs.jam || (can && cs.ahead));
    var gear = corner("l", "overlay", "pause", "cabinet.menu", "Menu", '<img alt="" src="' + ART["icon-gear"] + '">');
    var book = corner("r", "push", "rulesBasic", "cabinet.help", "Rules", '<img alt="" src="' + ART["icon-book"] + '">');
    var pot = meter("pot", "Pot", v.pot), lotBox = meter("lot", "Lot", v.lot);
    var wheel = chip("standing", !t.state ? "Lot" : t.gap === "Bankrupt" ? "Pot" : t.gap === "Hitched" ? "Tie" : t.gap.slice(0, 4), !t.state ? "-" : t.gap === "Bankrupt" ? "dead" : String(t.by), t.state);
    var world = t.fall ? chip("next", "Next", t.fall.bankrupt ? "dead" : t.fall.pot + "/" + t.fall.lot, t.fall.bankrupt ? "dead" : "") : chip("round", "Round", live ? t.round + "/" + ROUNDS : "-", "");
    var hooks = '<div class="four tf-hooks" data-board-part="gallows" data-slot="cabinet.gallows">' + lanes.map(hook).join("") + "</div>";
    var glass = '<div class="four tf-glass" data-board-part="reels" data-slot="cabinet.reels">' + lanes.map(lane).join("") + "</div>";
    var bar = '<button type="button" class="tf-bar" data-board-part="turn" data-action="panel" data-arg="log" data-slot="cabinet.readout" aria-label="Messages. ' + esc(v.head[0]) + '"><span class="turn">' + (live ? g.spin + "/" + MAX : "") + '</span><span class="tf-msg' + v.head[1] + '"><span>' + esc(v.head[0]) + "</span></span></button>";
    if (owns("wallet")) bar = '<div class="tb-line">' + bar + walletBtn() + "</div>";
    var spread = '<div class="tf-table' + '" data-board-part="spread" data-slot="cabinet.spread">' + table() + "</div>";
    var coinKey = key("coin", "cabinet.stake", "panel", "coin", true, '<span class="tf-slot">' + "</span>Coin", "Coin. Stake " + stake + " " + coinNames[kind] + ". Tap to change.");
    if (live) coinKey = coinKey.replace("<button", '<button aria-disabled="true"');
    var magicKey = !owns("magic") ? key("magic gone", "cabinet.magic", "hole", "", true, '<img class="wires" alt="" src="' + ART["console-hole-key"] + '">Magic', "A hole with loose wires. The Magic Button is at the Prize Booth") : key("magic", "cabinet.magic", "push", "coffin", true, '<img class="star" alt="" src="' + ART["icon-star"] + '">Coffin', "Coffin card, the rules in play");
    var foldKey = key("fold", "cabinet.fold", "askFold", "", live && !cs.jam, "Fold", "Fold");
    var cashKey = key("cash" + (can && (cs.ahead || cs.jam) ? " ready" : ""), "cabinet.cashOut", "cashOut", "", can, ("Cash Out") + (pay ? "<small>" + pay + "</small>" : ""), ("Cash Out") + (pay ? ", pays " + pay : ""));
    var spinKey = key("spin", "cabinet.spin", "spin", "", !live || cs.canSpin, "Spin", live ? "Spin" : "Start run and spin");
    var open = '<div class="tfc flat' + (W ? " wide" + (strip ? "" : " tucked") : "") + (live && cs.canCash ? " over" : "") + '" data-slot="cabinet.board">';
    var body = !W ? '<div class="tb-rows"><div class="tb-top" data-slot="cabinet.meters">' + gear + pot + wheel + world + lotBox + book + "</div>" + hooks + glass + bar + spread +
        '<div class="tb-keys" data-slot="cabinet.controls">' + coinKey + magicKey + foldKey + cashKey + spinKey + "</div></div>"
      : '<div class="tb-wide">' + glass + hooks + spread +
        '<div class="tb-strip" data-slot="cabinet.controls">' + key("tuck", "cabinet.strip", "toggleStrip", "", live && !(can && cs.ahead) && !cs.jam, strip ? "Hide" : "Buttons", strip ? "Hide the buttons" : "Show Fold, Cash Out and Coffin") +
        (strip ? (live ? magicKey : coinKey) + foldKey + cashKey : "") + spinKey + "</div>" +
        '<div class="tb-top" data-slot="cabinet.meters">' + gear + pot + lotBox + bar + wheel + world + book + "</div></div>";
    return screenOpen("cabinet") + open + body +
      '<div class="tf-glow"></div>' +
      (v.sheet ? '<div class="sheet' + (!g.live && panel === "coin" ? " coin" : "") + '" data-board-part="actions" data-slot="cabinet.actions"' + ">" + v.sheet + "</div>" : "") + "</div></section>";
  }

  /* turning the phone redraws the board in the layout that fits */
  var viewWas = "";
  window.addEventListener("resize", function () {
    if (!current() || current().id !== "cabinet") return;
    var now = viewName(); if (now === viewWas) return;
    if (rolling) rolling.skip = true; else render();
  });

  S.cabinet = function () {
    var live = !!g.live, cs = live ? controlState() : null, head = headline(cs), v = preview();
    var pot = !live && g.s && drained === g.runs ? 0 : potNow(), l = lotNow(), sheet = sheetHTML(cs), showPot = v ? v.pot : pot, showLot = v ? v.lot : l;
    viewWas = viewName();
    if (flat()) return flatScreen({ cs: cs, live: live, pot: pot, lot: l, look: v, head: head, sheet: sheet });
    function meter(id, label, was) { var n = v ? v[id] : was; return '<div class="tf-meter ' + id + (String(n).length > 3 ? " long" : "") + '" role="group" aria-label="' + label + '" data-board-part="' + id + '" data-slot="cabinet.' + id + '">' + meterHTML(was, v, id) + "</div>"; }
    return screenOpen("cabinet") + '<div class="tfc" data-slot="cabinet.board"><div class="tf-rows"><div class="tf-cloth"></div><div class="tf-wood"></div>' + rail("") + rail(" r") +
      '<div class="tf-top" data-slot="cabinet.meters"><img class="tf-arrow" alt="" src="' + ART["cabinet-arrow"] + '" style="transform:rotate(' + (showPot === showLot ? -90 : showPot > showLot ? 180 : 0) + 'deg)">' +
      meter("pot", "Pot", pot) + '<div class="tf-wheel" aria-hidden="true"><span class="tf-shut"><img alt="" src="' + ART["cabinet-shutter"] + '"></span></div>' + meter("lot", "Lot", l) + "</div>" +
      '<div class="four tf-hooks" data-board-part="gallows" data-slot="cabinet.gallows">' + lanes.map(hook).join("") + "</div>" +
      '<div class="four tf-glass" data-board-part="reels" data-slot="cabinet.reels">' + lanes.map(lane).join("") + "</div>" + tallyHTML() +
      '<div class="tf-console" data-slot="cabinet.controls"><button type="button" class="tf-bar" data-board-part="turn" data-action="panel" data-arg="log" data-slot="cabinet.readout" aria-label="Messages. ' + esc(head[0]) + '"><span class="turn">' + (live ? g.spin + "/" + MAX : "") + '</span><span class="tf-msg' + head[1] + '"><span>' + esc(head[0]) + "</span></span></button>" +
      '<button type="button" style="' + CONSOLE.coin + '" data-board-part="stake" data-action="panel" data-arg="coin" data-slot="cabinet.stake" aria-label="Coin. ' + save.stake + " " + coinNames[save.kind] + '. Tap to change."' + (live ? ' aria-disabled="true"' : "") + '><span class="tf-slot">' + "</span></button>" +
(owns("magic") ? capHTML("magic", "cabinet.magic", "push", true, "Magic Button. Opens the Coffin card, the rules in play", "").replace("data-slot", 'data-arg="coffin" data-slot')
        : capHTML("hole", "cabinet.magic", "hole", true, "A hole with loose wires. The Magic Button is at the Prize Booth", "")) +
      capHTML("cash", "cabinet.cashOut", "cashOut", live && cs.canCash, "Cash Out", live && cs.canCash && (cs.ahead || cs.jam) ? " ready" : "") +
      capHTML("fold", "cabinet.fold", "askFold", live && !cs.jam, "Fold") +
      '<button type="button" class="tf-lever shaft" tabindex="-1" aria-hidden="true" style="' + CONSOLE.shaft + ';transform-origin:50% 91%" data-slot="cabinet.shaft"' + (live && !cs.canSpin ? " disabled" : "") + '><img alt="" src="' + ART["console-shaft"] + '"></button>' +
      '<button type="button" class="tf-lever knob" style="' + CONSOLE.knob + '" data-board-part="spin" data-action="spin" data-slot="cabinet.spin" aria-label="' + (live ? "Spin" : "Start run and spin") + '"' + (live && !cs.canSpin ? " disabled" : "") + '><img alt="" src="' + ART["console-knob"] + '"></button>' +
      '<button type="button" style="' + place(1640, 380, 380, 310) + '" data-action="spin" tabindex="-1" aria-hidden="true" data-slot="cabinet.spinPlate"' + (live && !cs.canSpin ? " disabled" : "") + "></button></div>" + '<div class="tf-base" aria-hidden="true"></div>' +
      '<div class="four tf-table" data-board-part="spread" data-slot="cabinet.spread">' + table() + '</div></div><div class="tf-glow"></div>' +
      corner("l", "overlay", "pause", "cabinet.menu", "Menu", '<img alt="" src="' + ART["icon-gear"] + '">') + corner("r", "push", "rulesBasic", "cabinet.help", "Rules", '<img alt="" src="' + ART["icon-book"] + '">') + walletBtn() +
      (sheet ? '<div class="sheet' + (!g.live && panel === "coin" ? " coin" : "") + '" data-board-part="actions" data-slot="cabinet.actions">' + sheet + "</div>" : "") + "</div></section>";
  };

  /* ======================================================================
     From Aush's World-Table study: tap a selected card again to turn it over, or drag it to its place.
     ====================================================================== */
  var PAGES = ["Face", "Hint", "Description", "Back"];   // Aush, 2026-12-25: face, hint, description, blank back, face
  function sideCards(c) { return Abiit.SIDE[c.suit] === "groom" ? "Dagger or Rod" : "Cup or Coin"; }
  /* The description: what this very card does now. Arcana effects are not in the game yet, so only what the card really does is said. */
  function cardRules(c) {
    var o = g.s.rules, arc = c.suit === "arcana", low = !arc && isPage(c) && o.lowPage, page = low && sel[0] === "reel", h = [], sp = sel[0] === "lot" && !sel[2] ? g.s.lot[sel[1]] : null;
    var suit = Abiit.PARAGON[c.name], own = suit && o.paragon, friend = o.bedfellows && Abiit.BEDFELLOWS.indexOf(c.name) >= 0, ogre = o.ogre && c.name === o.ogreName, over = o.orthodox ? "Only lower cards go on top." : "Nothing goes on top.";
    function p(t) { h.push("<p>" + t + "</p>"); }
    h.push('<p class="big">Worth ' + (page ? (c.inv ? "-1" : "11 or 1") : cardWorth(c, sp)) + "</p>");
    if (c.inv && c.size) p(Abiit.isLass(c) ? "Inverted, the Lass is the Cross Wife and counts as minus." : "Inverted, so it counts as minus. It is placed by its size, " + (page ? 1 : c.size) + ".");
    if (Abiit.isBard(c)) { p("The Groom. Goes " + (o.pagan ? "" : "in an empty space, or ") + "on any Dagger or Rod."); p("The space is then worth 0, and only the Lass can go on him."); if (o.crosswife) p("Or he joins the Cross Wife. She turns upright and the space is worth 22."); }
    else if (Abiit.isLass(c)) {
      p("Goes on the Bard, whatever is under him" + (!c.inv ? ": the Bride and Groom." : o.crosswife ? ". That turns her upright, worth 22." : "."));
      p("Or on Cups and Coins adding up to 22 or more" + (c.inv ? "." : ": the Spinster."));
      p("The space is then worth " + signed(c) + (c.inv && o.crosswife && sel[0] === "reel" ? " there" : "") + ". " + (o.orthodox ? "Only lower cards go on a Spinster or Cross Wife." : "Nothing goes on top."));
    } else if (arc) {
      p((own ? o.pagan ? "Paragon: goes on a bare Page of " + BY_ID["suit-" + suit].name + ". Or" : "Paragon of " + BY_ID["suit-" + suit].name + ": can start a space. Or" : "Can't start a space. Goes") + " on cards adding up to " + c.size + " or more.");
      if (o.orthodox) p("Orthodox: or on a sort with an Arcana, if the top card is higher than " + c.size + ".");
      if (friend) p("Strange Bedfellows: adds the value of the card it sits on.");
      if (ogre) p("The Ogre: worth the highest value in his sort" + (c.inv ? ", as a minus" : "") + ". Every spin the card under him goes to the Gallows.");
      p((friend || ogre ? "" : "The space is then worth " + signed(c) + ". ") + over);
    } else {
      p(Abiit.SIDE[c.suit] === "groom" ? "The Groom's side: Daggers and Rods." : "The Bride's side: Cups and Coins.");
      if (o.pagan) p(isPage(c) ? "Pagan: this Page never hangs. Any of the " + BY_ID["suit-" + c.suit].name + " can go on it, and Arcana." : "Pagan: goes on the bare Page of " + BY_ID["suit-" + c.suit].name + ", or on that sort if the top card is " + sizeNeeded(c) + " or more.");
      else p("Goes in an empty space, or on a " + sideCards(c) + " of " + sizeNeeded(c) + " or more.");
      if (o.orthodox) p("Orthodox: with an Arcana in the sort, the top card must be higher than " + sizeNeeded(c) + ".");
      if (page && !c.inv) p("11 where that fits, 1 where it doesn't.");
    }
    return h.join("");
  }
  /* The hint: every place it can go now, with the Pot and Lot each gives. */
  function positions(c) {
    if (sel[0] === "reel") return claims(sel[1]).map(function (m) {
      var under = g.s.lot[m.space][g.s.lot[m.space].length - 1];
      return { m: m, name: "Space " + (m.space + 1) + (under ? ", on " + (under.suit === "arcana" ? "the " : "") + cardName(under) : ", empty") + (Abiit.isBard(c) && Abiit.isLass(under) ? ": Bride and Groom" : Abiit.isLass(c) && (!c.inv || (g.s.rules.crosswife && Abiit.isBard(under))) ? ": " + (Abiit.isBard(under) ? "Bride and Groom" : "Spinster") : "") };
    });
    var m = hangFrom(sel[1]);
    return m ? lanes.filter(function (i) { return !g.hooks[i]; }).map(function (i) { return { m: m, hook: i, name: "Gallows " + roman[i] }; }) : [];
  }
  function whyNone(c) {
    if (sel[0] === "lot") return noHang(sel[1]) + ".";
    return (Abiit.isBard(c) ? "He needs " : Abiit.isLass(c) ? "She needs " : "It needs ") + needs(c) + ".";
  }
  function openExam() {
    var c = touched(), home = document.querySelector(".tfc"); if (!c || !home) return;
    var turn = 0, box = document.createElement("div"), spots = positions(c), title = cardName(c, sel[0] === "lot" && !sel[2] ? g.s.lot[sel[1]] : null);      // turn counts every flip, so something can wait further on
    box.className = "tf-exam"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Look at " + title);
    function spotHTML(x, i) {
      var v = look(x.m);
      return '<button type="button" class="' + (v.dead ? "dead" : v.lot > v.pot ? "made" : "") + '" data-move="' + i + '"><span>' + esc(x.name) + "</span><b>" + v.pot + "<i>/</i>" + v.lot + "</b></button>";
    }
    function body(p) {
      var hung = sel[0] === "lot" && spots.length && g.s.round < ROUNDS ? Abiit.afterGallows(look(spots[0].m).after) : null;
      if (p === 1) return '<div class="ink moves">' + (spots.length ? '<p class="big">Try it here</p><small>Pot/Lot if you stop there</small><div class="spots">' + spots.map(spotHTML).join("") + "</div>" +
        (hung ? "<small>Next round: " + (hung.bankrupt ? "Bankrupt" : hung.pot + "/" + hung.lot) + "</small>" : "") : '<p class="big">Nowhere now</p><p>' + whyNone(c) + "</p>") + "</div>";
      if (p === 2) return '<div class="about">' + cardRules(c) + (READINGS[c.id] ? '<p class="reading">' + esc(READINGS[c.id]) + "</p>" : "") + "</div>";
      return "";                                                                                // the face, and the blank back
    }
    function show() {
      var p = turn % 4;
      box.innerHTML = '<header><b>' + esc(title) + (c.inv && !Abiit.isLass(c) ? " (inverted)" : "") + '</b><button type="button" data-exam="x" data-slot="exam.close" aria-label="Close">x</button></header>' +
        '<div class="view" data-exam="flip" data-page="' + PAGES[p] + '">' + (p % 2 ? '<span class="face"><img alt="" src="' + faceURL("card-back") + '"></span>' : faceHTML(c) + "</span>") + body(p) + "</div>" +
        '<footer><button type="button" data-exam="prev" data-slot="exam.prev" aria-label="Flip back to ' + PAGES[(p + 3) % 4] + '">&lt;</button><span aria-live="polite">' + PAGES[p] + " " + (p + 1) + '/4</span><button type="button" data-exam="flip" data-slot="exam.flip">Flip</button></footer>';
    }
    /* the card turns: away to the edge, then round to the other side */
    var turning = null;
    function flip(way) {
      function swing(a, b, ms, ease) { return box.querySelector(".view").animate([{ transform: "perspective(900px) rotateY(" + a + "deg)" }, { transform: "perspective(900px) rotateY(" + b + "deg)" }], { duration: ms, easing: ease }); }
      function land() { turn = way < 0 ? (turn ? turn - 1 : 3) : turn + 1; show(); var f = box.querySelector('[data-slot="exam.' + (way < 0 ? "prev" : "flip") + '"]'); if (f) f.focus(); }
      if (turning) { var t = turning; turning = null; t(); }                                   // a second tap mid-turn: finish the first one now
      if (still()) return land();
      var mine = turning = land;
      swing(0, 90 * way, 130, "ease-in").onfinish = function () { if (turning !== mine) return; turning = null; land(); swing(-90 * way, 0, 190, "ease-out"); };
    }
    box.addEventListener("click", function (e) {
      var go = e.target.closest("[data-move]");
      if (go) {
        e.stopPropagation(); var i = Number(go.getAttribute("data-move"));
        doMove(spots[i].m, spots[i].hook); return;                                      // the board redraws, which closes this
      }
      var b = e.target.closest("[data-exam]"); if (!b) return; e.stopPropagation();
      var k = b.getAttribute("data-exam"); snd("play", k === "x" ? "tap" : "flip");
      if (k === "x") { box.remove(); return; }
      if (e.target.closest(".moves")) return;                                                 // a near miss on the list is not a flip
      flip(k === "prev" ? -1 : 1);
    });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); box.remove(); } });
    show(); home.appendChild(box); box.querySelector('[data-slot="exam.flip"]').focus();
  }
  /* the hung cards slip down behind the reels */
  function dropHung() {
    document.querySelectorAll(".tf-hook:not(.stack) .face").forEach(function (f) { f.animate([{ transform: "translateY(0)" }, { transform: "translateY(110%)", opacity: 0 }], { duration: 380, fill: "forwards" }); });
  }
  var drag = null, slid = false;   // slid: this touch was a drag, so ignore the click the phone may send after it
  document.addEventListener("pointerdown", function () { slid = false; }, true);
  function dragEnd(m, hook, keep) {
    var d = drag; drag = null; if (!d || !d.ghost) return;
    d.ghost.remove(); justPulled = Date.now(); slid = true;
    if (m) { doMove(m, hook); return; }
    if (!keep) sel = null;
    render();
  }
  function dragOff() { dragEnd(null); document.querySelectorAll(".tf-ghost").forEach(function (x) { x.remove(); }); }   // right click, lost pointer, window switched away: the card goes back
  document.addEventListener("pointerdown", function (e) {
    if (drag && e.isPrimary) dragOff();
    if (rolling || !g.live || !e.isPrimary || e.button) return;
    var b = e.target.closest('.tfc [data-action="pickCard"]'); if (!b || e.target.closest(".tf-exam")) return;
    var p = b.getAttribute("data-arg").split(","); drag = { z: p[0], i: Number(p[1]), x: e.clientX, y: e.clientY };
  });
  document.addEventListener("pointermove", function (e) {
    if (!drag || !e.isPrimary) return;
    if (e.pointerType === "mouse" && e.buttons !== 1) { dragOff(); return; }
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 12) return;
      sel = [drag.z, drag.i]; panel = null; var c = touched();
      if (!c) { drag = null; sel = null; return; }
      // Light the places it fits without redrawing the board: a redraw would drop the touch.
      document.querySelectorAll(".tf-hook").forEach(function (h, i) { h.classList.toggle("target", drag.z === "lot" && !!hangFrom(drag.i) && !g.hooks[i]); });
      document.querySelectorAll(".tf-seat").forEach(function (h, i) {
        var m = drag.z === "reel" && claimTo(drag.i, i), old = h.querySelector(".to"); if (old) old.remove();
        h.classList.toggle("target", !!m); if (m) h.insertAdjacentHTML("beforeend", toTag(m));
      });
      drag.ghost = document.createElement("div"); drag.ghost.className = "tf-ghost"; drag.ghost.innerHTML = faceHTML(c) + "</span>"; document.body.appendChild(drag.ghost);
      snd("play", "select");
    }
    drag.ghost.style.left = e.clientX + "px"; drag.ghost.style.top = e.clientY + "px";
  });
  document.addEventListener("pointerup", function (e) {
    if (!drag || !drag.ghost) { drag = null; return; }
    var at = document.elementFromPoint(e.clientX, e.clientY), h = at && at.closest(".tf-hook"), s = at && at.closest(".tf-seat"), m = null, i = -1;
    if (h && drag.z === "lot") { i = Array.prototype.indexOf.call(document.querySelectorAll(".tf-hook"), h); m = hangFrom(drag.i); }
    if (s && drag.z === "reel") m = claimTo(drag.i, Number(s.getAttribute("data-card-slot").slice(7)) - 1);
    var near = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 40;     // a tap that slid a little still picks the card
    drag.ghost.remove(); setTimeout(function () { dragEnd(m, i, near); }, 0);   // redraw only after the touch is over: removing a card mid-touch can swallow the next tap
  });
  document.addEventListener("pointercancel", dragOff);
  window.addEventListener("blur", dragOff);
  document.addEventListener("contextmenu", function (e) { if (drag || (e.target.closest && e.target.closest(".tfc"))) e.preventDefault(); if (drag) dragOff(); });

  /* ---------- the lever: tap it or pull it down ---------- */
  function setLever(t) {
    var s = document.querySelector(".tf-lever.shaft"), k = document.querySelector(".tf-lever.knob");
    if (!s || !k) return;
    var dx = 100, dy = -234, r = Math.hypot(dx, dy), x = dx + r * .04 * Math.sin(Math.PI * t), y = dy + 351 * t;
    s.style.transform = "rotate(" + Math.atan2(x, -y) + "rad) scaleY(" + Math.hypot(x, y) / r + ")";
    k.style.transform = "translate(" + (x - dx) / 2.22 + "%," + (y - dy) / 2.22 + "%)";
  }
  function swingLever(then) {
    if (still()) return then();
    var t0 = performance.now(); then();
    (function f(now) { var t = (now - t0) / 520; if (t >= 1) return setLever(0); setLever(Math.sin(Math.PI * Math.max(0, t))); requestAnimationFrame(f); })(t0);
  }
  var pullStart = null, justPulled = 0, endedAt = 0;   // endedAt: a double tap on Cash Out must not start a new run
  document.addEventListener("pointerdown", function (e) {
    skipPress = !!rolling;
    if (rolling) { rolling.skip = true; justPulled = Date.now(); return; }
    var k = e.target.closest(".tf-lever"); if (!k || k.disabled || !e.isPrimary) return;
    pullStart = { y: e.clientY, len: document.querySelector(".tf-console").clientHeight * .47, t: 0 };
    try { k.setPointerCapture(e.pointerId); } catch (x) {}
  });
  document.addEventListener("pointermove", function (e) { if (!pullStart || !e.isPrimary) return; pullStart.t = Math.max(0, Math.min(1, (e.clientY - pullStart.y) / pullStart.len)); setLever(pullStart.t); });
  document.addEventListener("pointerup", function () {
    if (!pullStart) return; var t = pullStart.t; pullStart = null;
    if (t > .08) { justPulled = Date.now(); if (t > .55 || t < .25) pullLever(); setLever(0); }   // a short slip counts as a tap
  });
  document.addEventListener("pointercancel", function () { pullStart = null; setLever(0); });

  /* ======================================================================
     OVERLAYS (sheets at the bottom of the phone screen)
     ====================================================================== */
  var O = {};
  function overlayBox(kind, title, body, actions) {
    return '<div class="overlay" role="dialog" aria-label="' + esc(title) + '" data-overlay="' + kind + '"><h2>' + title + "</h2>" + body +
      (actions ? list(actions, "inline") : "") + "</div>";
  }
  O.confirmExit = function () {
    return overlayBox("confirmExit", "Exit Tempting Fortune?", "<p>Your progress is saved on this device.</p>", [
      item(link("Stay", "closeOverlay", "confirmExit.stay")), item(link("Exit", "exitApp", "confirmExit.exit"))]);
  };
  O.confirmReset = function () {
    return overlayBox("confirmReset", "Reset Game Data?", "<p>This deletes your coins, history, settings and current run on this device, and starts again from the Welcome gift card.</p>", [
      item(link("Cancel", "closeOverlay", "confirmReset.cancel")), item(link("Confirm Reset", "confirmReset", "confirmReset.confirm"))]);
  };
  O.saveError = function () {
    return overlayBox("saveError", "Save Error", "<p>Your saved game could not be read. You can reset the save and continue.</p>", [
      item(link("Reset &amp; Continue", "resetCorrupt", "saveError.reset"))]);
  };
  O.pause = function () {
    return overlayBox("pause", "Paused", "", [
      item(link("Resume", "closeOverlay", "pause.resume")),
      item(link(purse()[0], "pauseTo", "pause.wallet", purse()[1])),
      item(link("Rules", "pauseTo", "pause.rules", "rulesBasic")),
      item(link("Settings", "pauseTo", "pause.settings", "settings")),
      item(link("Main Menu", "toMainMenu", "pause.mainMenu"))]);
  };
  O.bought = function (o) {
    var p = prize(o.id);
    if (p.id === "wallet") return overlayBox("bought", "It's your wallet", '<img class="won" alt="" src="' + ART[p.art] + '"><p>There is a card inside: the Coffin. One rule is already written on it.</p><p><b>Inversions.</b> Half the deck turns upside down and counts as minus. It is on from your next run. You can switch it off on the card.</p><p>The card has five empty spots for more rules.</p>', [
      item(link("Look at the Coffin", "pauseTo", "bought.coffin", "coffin")), item(link("Close", "closeOverlay", "bought.close"))]);
    if (!p.rule) return overlayBox("bought", esc(p.name), picOf(p, "won") + "<p>" + esc(p.text) + "</p><p>You have " + purseText() + " left.</p>", [
      item(link("Look at the Coffin", "pauseTo", "bought.coffin", "coffin")), item(link("Close", "closeOverlay", "bought.close"))]);
    return overlayBox("bought", esc(p.name), picOf(p, "won") + "<p>It comes with a rule: <b>" + esc(p.rule) + ".</b> " + esc(p.text) + "</p><p>It only counts once it is on the Coffin.</p>", [
      item(link("Put it on the Coffin", "placeRule", "bought.place", p.id)), item(link("Not now", "closeOverlay", "bought.close"))]);
  };
  O.pickRule = function (o) {
    return overlayBox("pickRule", "Pick a rule", "", PRIZES.filter(function (p) { return p.rule && owns(p.id) && !onCard(p.id); }).map(function (p) { return item(link(picOf(p, "pick") + esc(p.rule), "placeRule", "pickRule." + p.id, p.id + "," + o.spot)); })
      .concat([item(link("Close", "closeOverlay", "pickRule.close"))]));
  };
  O.confirmFold = function () {
    return overlayBox("confirmFold", "Fold this run?", "<p>You lose your coins and the Pot of " + g.s.pot + ".</p>", [
      item(link("Keep playing", "closeOverlay", "confirmFold.stay")), item(link("Fold", "fold", "confirmFold.fold"))]);
  };
  O.outOfTocens = function () {
    var can = dailyReady();
    return overlayBox("outOfTocens", "Not Enough Coins", "<p>You have " + purseText() + ". Stake less, or pick another coin. " + (can ? "Your daily free Tolcen is ready.</p>"
      : '</p><p class="muted">Next free Tolcen in <span class="countdown" data-countdown>' + fmt(dailyRemaining()) + "</span></p>"),
      (can ? [item(link("Claim Free Tolcen", "claimDailyCabinet", "outOfTocens.claim"))] : []).concat([
        item(link("Change Coins", "changeCoins", "outOfTocens.change")),
        item(link("Close", "closeOverlay", "outOfTocens.close")), item(link("Main Menu", "toMainMenu", "outOfTocens.mainMenu"))]));
  };
  O.inspectPart = function (p) {
    var b = BOARD_PARTS.filter(function (x) { return x.id === p.id; })[0];
    var n = BOARD_PARTS.indexOf(b) + 1;
    return '<div class="overlay" role="dialog" data-overlay="inspectPart" data-board-part="' + b.id + '"><h2>' + n + ". " + esc(b.name) + "</h2><p>" +
      esc(plain(b.text)) + ph(/^Placeholder/.test(b.text)) + "</p>" + list([item(link("Close", "closeOverlay", "inspectPart.close"))]) + "</div>";
  };

  /* ======================================================================
     RENDER
     ====================================================================== */
  var shown = null;
  function render() {
    var top = current();
    if (!top) return;
    var keep = document.activeElement && stage.contains(document.activeElement) ? document.activeElement.getAttribute("data-slot") : null;
    fitSlots(); if (top.id !== "cabinet") document.querySelectorAll(".tf-falling").forEach(function (x) { x.remove(); });
    stage.innerHTML = (S[top.id] || S.mainMenu)(top.params || {});
    document.body.setAttribute("data-current-screen", top.id);
    snd("music", top.id !== "exited" && !stack.some(function (s) { return s.id === "cabinet"; }));
    if (shown !== top) { window.scrollTo(0, 0); shown = top; }
    dress(stage);
    if (keep) { var back = stage.querySelector('[data-slot="' + keep + '"]'); if (back) back.focus({ preventScroll: true }); }
    renderOverlays();
    renderPath();
  }
  function renderOverlays() {
    overlayRoot.innerHTML = overlays.map(function (o) { return (O[o.kind] || function () { return ""; })(o.params); }).join("");
    dress(overlayRoot);
    document.body.classList.toggle("has-overlay", overlays.length > 0);
    stage.inert = overlays.length > 0;
    if (overlays.length) { var first = overlayRoot.lastElementChild.querySelector("[data-action]"); if (first) first.focus({ preventScroll: true }); }
    document.querySelectorAll(".board-part").forEach(function (li) { li.classList.remove("selected"); });
    overlays.forEach(function (o) {
      if (o.kind === "inspectPart") {
        var li = document.querySelector('.board-part[data-board-part="' + o.params.id + '"]');
        if (li) li.classList.add("selected");
      }
    });
  }

  setInterval(function () {
    document.querySelectorAll("[data-countdown]").forEach(function (el) { el.textContent = fmt(dailyRemaining()); });
    if (dailyReady() && current() && (current().id === "wallet" || current().id === "trinkets") && document.querySelector("[data-countdown]") && !overlays.length) render();
    if (dailyReady() && overlays.length && overlays[overlays.length - 1].kind === "outOfTocens" && overlayRoot.querySelector("[data-countdown]")) renderOverlays();
  }, 1000);

  /* ======================================================================
     BOOT
     ====================================================================== */
  var splashTimer = null, simulateCorrupt = false;
  function startSplash() {
    resetTo("splash");
    clearTimeout(splashTimer);
  }
  function startLoader() {
    clearTimeout(splashTimer);
    if (!current() || current().id !== "splash" || current().leaving) return;
    current().leaving = true;
    var status = loadSave(), wait = splashTimer = setTimeout(function () { replace("loader"); }, 500);   // the loading screen shows only if loading really takes a while
    if (simulateCorrupt) { status = "corrupt"; simulateCorrupt = false; }
    applySettings();
    ART_READY.then(function () {
      clearTimeout(wait);
      if (!current() || (current().id !== "loader" && current().id !== "splash")) return;
      if (status === "corrupt") { openOverlay("saveError"); return; }
      if (save.firstRunDone) resetTo("mainMenu"); else resetTo("welcome");
    });
  }

  document.addEventListener("click", function (e) { if (current() && current().id === "splash" && !e.target.closest("[data-action]")) startLoader(); });   // anywhere on the opening screen

  function enterCabinet() {
    if (current() && current().id === "cabinet") return;
    if (!stack.some(function (s) { return s.id === "mainMenu"; })) stack = [{ id: "mainMenu", params: {} }];
    push("cabinet");
  }

  /* ======================================================================
     ACTIONS
     ====================================================================== */
  var A = {
    skipSplash: function () { startLoader(); },
    simulateCorrupt: function () { simulateCorrupt = true; toast("Next load will show the Save Error prompt"); 
      try { localStorage.setItem(SAVE_KEY, "{corrupt"); } catch (e) {} },
    back: function () { goBack(false); },
    push: function (arg) { push(arg); },
    overlay: function (arg) { openOverlay(arg); },
    closeOverlay: function () { closeOverlayWithHistory(); },
    card: function (arg) { push("cardDetail", { id: arg, tab: "fortune" }); },
    detailTab: function (arg) { current().params.tab = arg; render(); },
    detailGo: function (arg) { current().params = { id: arg, tab: current().params.tab || "fortune" }; render(); },
    howtoNext: function () { current().params.step = (current().params.step || 0) + 1; render(); },
    claimStarter: function () {
      if (!save.starterClaimed) {
        save.starterClaimed = true; addPoints(STARTER_TOCENS * POINTS_PER_TOCEN);
        logEvent("starter", STARTER_TOCENS, "Starter Tolcen grant"); writeSave();
      }
      push("howto", { step: 0 });
    },
    finishFirstRun: function (arg) {
      save.firstRunDone = true; writeSave();
      resetTo("mainMenu");
      if (arg === "play") enterCabinet();
    },
    enterCabinet: function () { enterCabinet(); },
    claimDaily: function () { if (claimDaily()) { render(); toast("Daily free Tolcen claimed"); } },
    claimDailyCabinet: function () { if (claimDaily()) { closeOverlayWithHistory(); render(); toast("Daily free Tolcen claimed"); } },
    toggleSetting: function (arg) { save.settings[arg] = !save.settings[arg]; writeSave(); applySettings(); render(); },
    confirmReset: function () {
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      save = defaultSave(); adoptGame(); writeSave(); applySettings(); overlays = [];
      startSplash();
    },
    resetCorrupt: function () {
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      save = defaultSave(); adoptGame(); writeSave(); overlays = []; resetTo("welcome");
    },
    exitApp: function () { writeSave(); overlays = []; resetTo("exited"); try { window.close(); } catch (e) {} },
    returnFromExit: function () { resetTo("mainMenu"); },
    toMainMenu: function () { writeSave(); overlays = []; resetTo("mainMenu"); },
    pauseTo: function (arg) { closeOverlayWithHistory(); push(arg); },
    toggleStrip: function () { save.stripOpen = save.stripOpen === false; writeSave(); render(); },
    toggleCoffin: function () {
      if (g.live) { toast("Locked until this run ends"); return; }
      save.coffin.inversions = !save.coffin.inversions; writeSave(); render();
    },
    /* a full spot gives its rule back, an empty one asks which rule to put there */
    coffinSpot: function (arg) {
      var i = Number(arg);
      if (g.live) { toast("Locked until this run ends"); return; }
      if (save.coffin.slots[i]) { save.coffin.slots[i] = null; writeSave(); render(); return; }
      if (PRIZES.some(function (p) { return p.rule && owns(p.id) && !onCard(p.id); })) openOverlay("pickRule", { spot: i });
      else toast("Rules for this spot come from the Prize Booth");
    },
    placeRule: function (arg) {
      var p = arg.split(","), i = p.length > 1 ? Number(p[1]) : save.coffin.slots.indexOf(null), here = current().id === "coffin" || current().id === "settings";
      closeOverlayWithHistory();
      if (g.live || i < 0 || !owns(p[0]) || onCard(p[0])) return;
      save.coffin.slots[i] = p[0]; writeSave(); if (here) render(); else push("coffin");
    },
    buy: function (id) {
      var p = prize(id);
      if (!p || g.live || !canBuy(p) || !makeUp(p.kind, p.price)) return;
      give(p.kind, -p.price);
      if (id === "wallet") { save.booth.wallet = true; save.coffin.inversions = true; } else save.booth.have.push(id);
      fitStake();
      logEvent("prize", -p.price, coinNames[p.kind] + ", " + p.name); writeSave(); render(); openOverlay("bought", { id: id });
    },
    takeHim: function () { if (!canTakeHim()) return; sel = [sel[0], sel[1], !sel[2]]; render(); },
    setStake: function (n) { save.stake = Number(n); g.s = null; panel = null; writeSave(); render(); dropCoins(); },
    changeCoins: function () { closeOverlayWithHistory(); panel = "coin"; render(); },
    hole: function () { toast("Just wires. The button is at the Prize Booth"); },
    setKind: function (k) { inSlot = false; save.kind = Number(k); fitStake(); g.s = null; writeSave(); render(); },
    openWallet: function () { if (rolling) return; panel = null; push(purse()[1]); },
    exchange: function (arg) { var p = arg.split(","); if (exchange(Number(p[0]), p[1] === "up")) { fitStake(); writeSave(); render(); toast("You have " + purseText()); } },
    spin: function (arg, el) { if (skipPress || !steady() || Date.now() - justPulled < 350 || (el && el.getAttribute("data-slot") === "cabinet.again" && Date.now() - endedAt < 600)) return; swingLever(pullLever); },
    cashOut: function () {
      if (rolling || !g.live || !controlState().canCash) return;
      if (can("pass")) play(can("pass"));         // the cards you left go to the Pot first
      doMove(can("settle"));
    },
    askFold: function () { openOverlay("confirmFold"); },
    fold: function () { closeOverlayWithHistory(); if (!g.live) return; fold(); sel = null; panel = null; settled(); },
    panel: function (arg) {
      if (arg === "coin" && g.live) { toast(coinWord(g.stake) + " in" + ". The slot opens when this run ends"); return; }
      if (arg === "coin" && holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }     // asked for before the end sheet came up: the coins win
      if (arg === "log" && !g.live) { if (g.s) panel = "result"; render(); return; }
      sel = null; panel = arg && arg !== panel ? arg : null; render();
    },
    pickCard: function (arg) {
      if (!g.live || slid) return;
      var p = arg.split(","), i = Number(p[1]);
      if (p[0] === "reel" && g.s.table[i] && g.s.table[i].down) {           // Blind Bitch: a tap turns it over
        if (canFlip(i)) { snd("play", "flip"); doMove(canFlip(i)); } else toast("No more flips this pull");
        return;
      }
      if (sel && sel[0] === p[0] && sel[1] === i) { openExam(); return; }
      sel = [p[0], i]; panel = null; render();
    },
    claimHere: function (arg) { if (!slid && sel) doMove(claimTo(sel[1], Number(arg))); },
    hangHere: function (arg) { if (!slid && sel) doMove(hangFrom(sel[1]), Number(arg)); },
    inspectPart: function (arg) { openOverlay("inspectPart", { id: arg }); }
  };

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-action]");
    if (!el) return;
    ev.preventDefault();
    var fn = A[el.getAttribute("data-action")];
    if (fn) fn(el.getAttribute("data-arg"), el);
  });
  document.addEventListener("input", function (ev) {
    var el = ev.target;
    if (el && el.dataset && el.dataset.setting) {
      save.settings[el.dataset.setting] = Number(el.value); snd("settings", save.settings);
      var out = document.querySelector('[data-out="' + el.dataset.setting + '"]');
      if (out) out.textContent = el.value + "%";
      writeSave();
    }
  });

  // Test / inspection hook
  window.NAKED = {
    get stack() { return stack.map(function (s) { return s.id; }); },
    get overlays() { return overlays.map(function (o) { return o.kind; }); },
    get save() { return save; },
    setTocens: function (n) { g.wallet = n * POINTS_PER_TOCEN; writeSave(); render(); },
    render: render, preview: preview, get sel() { return sel; }, get steady() { return steady(); }, noRest: function () { restedAt = -REST; skipPress = false; justPulled = 0; },
    artKeys: artKeys, prizes: PRIZES, brandNew: function () { save.coffin = { inversions: false, slots: noSlots() }; save.booth = { wallet: false, have: [] }; }
  };

  document.addEventListener("touchstart", function () {}, { passive: true });   // iPhones only show pressed buttons when this exists
  var ART_READY = loadArt();
  startSplash();
})();
