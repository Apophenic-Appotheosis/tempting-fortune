// Bachelors Abiit, the plain core game. Rules only: no page, no sound, no pictures.
// Works in a browser (window.Abiit) and in Node (require). See HANDOFF.md.
//
//   let s = Abiit.newRun({coins: 2, rules: {orthodox: true}});
//   while (s.phase !== 'over') s = Abiit.apply(s, pickOne(Abiit.moves(s)));
//
// A state is plain JSON. apply() returns a new state and never changes the one it was given,
// so a preview is just apply() on a move nobody has made yet, and can't disagree with the game.
(function (root) {
'use strict';

// Everything that is still a choice sits here.
const RULES = {
  rounds: 5, draws: 4, deal: 4, spaces: 4, gallows: 4,
  potPerCoin: 10, minCoins: 1, maxCoins: 4, pointsPerCoin: 10,
  invertedShare: 0.5,            // set once, at the start of the run
  evenFlips: true,               // true: exactly that share of the deck (33 of 66), spread over the reels. false: every card flips its own coin
  suitSizes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // 1 is the Page (Aush, 2026-12-27: "the pages have value 1 in this version")
  // Variants Aush named, off unless a Coffin turns them on. How they work in detail is our reading.
  lowPage: false,                // the Page is 1 or 11: a claimed Page is 11 where that fits, else 1. Inverted it is always -1. Left on the reels, or dealt by Pagan, it is 1
  // THE COFFIN RULES, Aush 2026-12-25 23:03 (words: end of abiit-rules/RULES-from-aush.md). Picks and clashes: handoff/coffin-rules/HANDOFF.md.
  orthodox: false,               // a sort with an Arcana in it can go on, as long as the next card is lower than the one on top
  pagan: false,                  // each space starts with a Page, upright, that never hangs. Any card of its suit goes on the bare Page, and only its suit builds on it, and Arcana
  bleedingHands: false,          // cards that drop from the Gallows are out of the run (s.discard)
  crosswife: false,              // the Cross Wife and the Bard joining turns her upright, and hanging the Groom inverts her
  blindBitch: false,             // cards are dealt face down, count as downWorth, and can't be claimed until turned over
  peasants: false,               // a card's value is out of the Pot while it hangs
  bedfellows: false,             // Mistress, Ferryman and Mercenary add the value of the card they sit on
  hangSort: false,               // hanging takes the whole sort. Each round its bottom card drops, so the hook stays busy
  ogre: false,                   // the Ogre is worth the highest value in his sort. Every spin he hangs the card under him
  paragon: false,                // the four in PARAGON can be played in an empty space
  ogreName: '',                  // which Arcana is the Ogre. Empty until Aush says: he is NOT the Beast (2026-12-27). While it is empty the rule does nothing, and the booth doesn't sell it
  // Guesses waiting for Aush's answer. Each one is only this line.
  flipsPerDraw: 4, downWorth: 7, // blindBitch: how many cards a pull may be turned over. 1 is the meaner version
  peasantsReturn: 1,             // peasants: what drops back is the value times this. 2 = what was taken out, and the usual drop on top
  // The mechanical reels, Aush 2026-12-25. Places on each reel, steps on top of one full turn, and what flip one adds.
  reelSizes: [17, 16, 16, 17], reelSteps: [3, 3, 3, 3], flipSteps: 2,
  nudges: 3,                     // the lever adds 0, 1 or 2 steps to every reel. 1 = the lever never changes anything
  dropUnderHook: true,           // a hung card drops into the reel under its hook. false: back to the place it came from
};

const PARAGON = {Muse: 'cups', Witch: 'coins', Warlock: 'daggers', Judge: 'rods'};   // "the king" read as the Warlock
const BEDFELLOWS = ['Mistress', 'Ferryman', 'Mercenary'];
const SIDE = {daggers: 'groom', rods: 'groom', cups: 'bride', coins: 'bride', arcana: 'arcana'};

// Values from Aush's list, top to bottom. The effects are not built. The Bard and the Lass have their own rule, see fits().
const ARCANA = [['Bard', 0], ['Father', 1], ['Mother', 2], ['Lady', 3], ['Lord', 4], ['Mystic', 5],
  ['Mistress', 6], ['Ferryman', 6], ['Mercenary', 6], ['Seer', 10], ['Fate', 10], ['Hangman', 0],
  ['Barister', 1], ['Cyclops', 1], ['Festival', 5], ['Beast', 6], ['Army', 10], ['Muse', 15],
  ['Witch', 15], ['Warlock', 20], ['Judge', 20], ['Lass', 22]];

function deck() {
  const cards = [];
  for (const suit of ['daggers', 'rods', 'cups', 'coins'])
    for (const size of RULES.suitSizes)
      cards.push({id: suit + '-' + size, suit, name: size === 1 ? 'Page' : String(size), size, inv: false});
  for (const [name, size] of ARCANA)
    cards.push({id: 'arcana-' + name.toLowerCase(), suit: 'arcana', name, size, inv: false});
  return cards;
}

const clone = s => JSON.parse(JSON.stringify(s));
const value = card => card.down ? RULES.downWorth : card.inv ? 0 - card.size : card.size;
const sum = cards => cards.reduce((t, c) => t + value(c), 0);
const top = space => space[space.length - 1];
// What a stack of cards counts for, in a space or on a hook. Always its top card; two rules let that card look at the ones below.
// Signs are kept: a Mistress on an inverted 10 is 6 - 10. An inverted Ogre is minus the highest.
function worth(stack, rules = RULES) {
  const card = top(stack);
  if (!card) return 0;
  if (rules.bedfellows && stack.length > 1 && BEDFELLOWS.includes(card.name)) return value(card) + value(stack[stack.length - 2]);
  if (rules.ogre && card.name === rules.ogreName) return (card.inv ? -1 : 1) * Math.max(card.size, ...stack.slice(0, -1).map(value));
  return value(card);
}
// A hook holds one card, and with hangSort the cards below it as card.under, bottom card first. onHook() is that stack.
const onHook = card => [...(card.under || []), card];
const hung = s => s.gallows.reduce((t, card) => t + worth(onHook(card), s.rules), 0);
const pot = s => s.pot;
const lot = s => s.lot.reduce((t, space) => t + worth(space, s.rules), 0) + hung(s);
const standing = (p, l) => l > p ? 'made' : l < p ? 'soft' : 'hitched';
const pays = s => Math.floor(s.pot / s.rules.pointsPerCoin);

// The random number lives in the state, so one seed always gives the same run.
function random(s) {
  s.rng = (s.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// THE REELS. The 66 cards are split over four reels once, at the start of a run: 17, 16, 16 and 17 places.
// The Bard is always somewhere on reel 1 and the Lass on reel 4. Nothing is shuffled after that.
//   s.reels[i] = {at, places, flips}
//   places: the ring. A card, or null where a card was taken out. A card on a reel knows its place (card.reel, card.place).
//   at: the place on the scoring row. flips: three coin flips, thrown at the start of the run and kept.
function fillReels(s) {
  const cards = deck(), n = s.rules.deal, own = {'arcana-bard': 0, 'arcana-lass': n - 1};
  if (!s.rules.evenFlips) for (const card of cards) card.inv = random(s) < s.rules.invertedShare;
  const rest = cards.filter(c => !(c.id in own));
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random(s) * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  s.reels = Array.from({length: n}, (_, reel) => {
    const size = s.rules.reelSizes[reel], first = cards.find(c => own[c.id] === reel);
    const places = rest.splice(0, size - (first ? 1 : 0));
    if (first) places.splice(Math.floor(random(s) * size), 0, first);
    places.forEach((c, place) => { c.reel = reel; c.place = place; });
    return {at: 0, places, flips: [0, 1, 2].map(() => random(s) < 0.5)};
  });
  if (s.rules.pagan) ['daggers', 'rods', 'cups', 'coins'].forEach((suit, space) => {   // the four Pages leave a gap each, and are always upright
    const page = cards.find(c => c.suit === suit && isPage(c));
    page.inv = false; s.reels[page.reel].places[page.place] = null; s.lot[space] = [page];
  });
  if (s.rules.evenFlips) invertEvenly(s, Math.round(onReels(s).length * s.rules.invertedShare));
}
// Exactly `total` cards start inverted: 8 on each reel, and the odd one on reel 1 or 4, which are a card longer. Which cards is chance.
function invertEvenly(s, total) {
  const mix = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random(s) * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const share = s.reels.map(r => r.places.filter(Boolean).length * s.rules.invertedShare), many = share.map(Math.floor);
  const order = mix(s.reels.map((_, i) => i)).sort((a, b) => (share[b] - many[b]) - (share[a] - many[a]));
  for (let left = total - many.reduce((a, b) => a + b), k = 0; left > 0; left--, k++) many[order[k]]++;
  s.reels.forEach((r, i) => mix(r.places.filter(Boolean)).slice(0, many[i]).forEach(c => { c.inv = true; }));
}
// How far reel i travels on the next pull. No random number in here: it follows from the cards on the reel, its flips and the lever.
// nudge: a whole number from the lever, 0 or more (the page counts how many thousandths of a second it was held). The same one for all four reels.
// A step is one place. Only places with a card on them are "valid" and get counted.
//   At speed: one full turn, plus the reel's own steps, plus 2 if flip one says so, plus the nudge: 0, 1 or 2.
//   Slowing:  half the valid places just passed, rounded, again and again, until it passed 1 (stop) or 3 (flip two: stop, or roll over one more).
//   The bar:  flip three, the brake catches before it (stay) or after it (one more). An empty place can't be caught, so it slides on to the next card.
// Returns {run, slow, steps, at, parts}; at is the place it stops on, or -1 if the reel has no cards left. Every rule about distance is here and nowhere else.
function travel(s, i, nudge = 0) {
  const reel = s.reels[i], size = reel.places.length, [longer, over, after] = reel.flips, parts = [];
  if (!reel.places.some(Boolean)) return {run: 0, slow: 0, steps: 0, at: -1, parts};
  let steps = 0;
  const card = () => reel.places[(reel.at + steps) % size];
  const go = n => { let valid = 0; for (let k = 0; k < n; k++) { steps++; if (card()) valid++; } parts.push(n); return valid; };
  let valid = go(size + s.rules.reelSteps[i] + (longer ? s.rules.flipSteps : 0) + nudge % (s.rules.nudges || 1));
  const run = steps;
  while (valid > 1 && valid !== 3) valid = go(Math.round(valid / 2));
  if (valid === 3 && over) go(1);
  if (after) go(1);
  while (!card()) go(1);
  return {run, slow: steps - run, steps, at: (reel.at + steps) % size, parts};
}
// Drops a card onto reel i where it stands: into the first empty place from there on, or as an extra place if the reel is full.
function dropOn(s, i, card) {
  const {places, at} = s.reels[i], n = places.length;
  let place = n;
  for (let k = n - 1; k >= 0; k--) if (!places[(at + k) % n]) place = (at + k) % n;
  places[place] = card; card.reel = i; card.place = place;
}
const onReels = s => s.reels.flatMap(r => r.places.filter(Boolean));

function newRun({coins = 2, seed = Math.floor(Math.random() * 4294967296), rules = {}} = {}) {
  const r = {...RULES, ...rules};
  if (!Number.isInteger(coins) || coins < r.minCoins || coins > r.maxCoins)
    throw new Error('A run takes ' + r.minCoins + ' to ' + r.maxCoins + ' coins');
  const s = {rules: r, rng: seed | 0, coins, pot: coins * r.potPerCoin, round: 1, draw: 1, phase: 'draw',
    reels: [], table: [], lot: Array.from({length: r.spaces}, () => []), gallows: [], discard: [], flips: 0, result: null};
  fillReels(s);
  return s;
}

// phase 'draw': ready to draw. 'claim': cards are face up; claim any number, one after another, then 'pass' says you
// are done and the rest go to the Pot. s.table is a copy of the card each reel stopped on. A claimed card leaves null in s.table, so the others keep their number. 'roundEnd': the check is passed. 'over': finished.
const isPage = card => card.suit !== 'arcana' && card.name === 'Page';
const hasArcana = space => space.some(c => c.suit === 'arcana');
// Whose sort a space is: 'groom', 'bride', or '' when nothing in it says (then either may go on).
function sideOf(space) {
  for (const c of space) {
    if (c.suit !== 'arcana') return SIDE[c.suit];
    if (isBard(c)) return 'groom';
    if (isLass(c)) return 'bride';
  }
  return space.length && PARAGON[space[0].name] ? SIDE[PARAGON[space[0].name]] : '';
}
// Can a suit card of this size go on the space?
function sits(size, card, space, rules) {
  if (!space.length) return true;
  if (rules.pagan && space[0].suit !== card.suit) return false;
  if (rules.pagan && space.length === 1) return true;      // "any card of their suit can be played on that spot to seed the sort"
  if (sideOf(space) && sideOf(space) !== SIDE[card.suit]) return false;
  if (!hasArcana(space)) return size <= top(space).size;
  return rules.orthodox && size < top(space).size && !isBard(top(space)) && !isPair(space);
}
// The size a card takes on when it is claimed. Only a Page under the "1 or 11" variant ever changes.
function sizeOn(card, space, rules) {
  if (!rules.lowPage || !isPage(card)) return card.size;
  return card.inv || !sits(11, card, space, rules) ? 1 : 11;
}
// THE GROOM AND BRIDE, a core rule (Aush, 2026-12-25 22:01). Bard = Groom, worth 0. Lass = Bride, worth 22.
//   The Bard goes in an empty space or on any male sort, whatever it adds up to. Only the Lass can go on him.
//   The Lass goes on the Bard, whatever is under him, or on a female sort whose sizes add up to 22 or more.
// crosswife changes it: the Cross Wife turns upright when she goes on the Bard. He may also go to a space with her on top:
//   he slips in under her, she turns upright, and the space is worth 22.
//   {type: 'hang', space, groom: true} takes him from under her. She stays, inverted. With hangSort the pair hangs together, and she turns too.
const isBard = card => !!card && card.suit === 'arcana' && card.name === 'Bard';
const isLass = card => !!card && card.suit === 'arcana' && card.name === 'Lass';
const isPair = space => isLass(top(space)) && isBard(space[space.length - 2]);
// What a card is called. space: the space it is on top of, if it is in one.
function called(card, space) {
  if (!isLass(card)) return card.name;
  if (card.inv) return 'Cross Wife';
  const under = space && space[space.length - 2];
  return !under ? 'Lass' : isBard(under) ? 'Bride and Groom' : 'Spinster';
}
function fits(card, space, rules) {
  if (card.down) return false;
  const on = top(space), closed = isBard(on) || isPair(space);     // nothing but the Lass goes on the Bard, and nothing on the pair
  if (isBard(card)) {
    if (!space.length || (rules.crosswife && isLass(on) && on.inv && !isPair(space))) return true;
    return sideOf(space) === 'groom' && !closed && (rules.orthodox || !hasArcana(space));
  }
  if (isLass(card) && isBard(on)) return true;
  if (isLass(card) && sideOf(space) !== 'bride') return false;
  if (card.suit !== 'arcana') return sits(sizeOn(card, space, rules), card, space, rules);
  if (rules.paragon && PARAGON[card.name]) {
    if (!space.length) return true;
    if (rules.pagan && space.length === 1 && space[0].suit === PARAGON[card.name]) return true;   // no space is ever empty then: the bare Page of that suit will do
  }
  if (!space.length || closed) return false;
  if (hasArcana(space)) return rules.orthodox && card.size < on.size;
  return sizes(space) >= card.size;
}
const sizes = space => space.reduce((t, c) => t + c.size, 0);
// What hanging takes from a space, bottom card first. Empty = nothing there can hang. Under Pagan the Page always stays.
function hangable(space, rules, groom) {
  const free = space.slice(rules.pagan ? 1 : 0);
  return groom ? free.slice(-2, -1) : rules.hangSort ? free : free.slice(-1);
}
// Peasants: hanging takes the cards' value out of the Pot. A hanging that would leave nothing in the Pot is not allowed.
const canHang = (s, cards) => cards.length > 0 && s.gallows.length < s.rules.gallows && (!s.rules.peasants || s.pot - sum(cards) > 0);
function hangCards(s, cards, wish) {
  const card = cards[cards.length - 1], free = [...Array(s.rules.gallows).keys()].filter(h => !s.gallows.some(c => c.hook === h));
  if (s.rules.peasants) s.pot -= sum(cards);
  if (cards.length > 1) card.under = cards.slice(0, -1);
  card.hook = free.includes(wish) ? wish : free[0];
  s.gallows.push(card);
}
// The Ogre's card for the next spin: the one under him, if he is on top. null if there is none, it can't hang, or the Gallows are full.
function ogreTakes(s, space) {
  if (!s.rules.ogre || !space.length || top(space).name !== s.rules.ogreName) return null;
  const cards = hangable(space, s.rules, true);
  return canHang(s, cards) ? cards[0] : null;
}

// What would hang, as it would look once hung: with crosswife and hangSort the Bride turns as her Groom goes up.
const turned = (space, rules) => hangable(space, rules).map(c => rules.crosswife && rules.hangSort && isPair(space) && isLass(c) ? {...c, inv: true} : c);
function moves(s) {
  const list = [];
  const made = standing(s.pot, lot(s)) === 'made';
  if (s.phase === 'claim') {
    s.table.forEach((c, card) => s.lot.forEach((sp, space) => { if (c && fits(c, sp, s.rules)) list.push({type: 'claim', card, space}); }));
    list.push({type: 'pass'});
  }
  if (s.phase === 'draw') list.push({type: 'draw'});
  if (s.phase === 'claim' && s.flips < s.rules.flipsPerDraw) s.table.forEach((c, card) => { if (c && c.down) list.push({type: 'flip', card}); });
  if (s.phase === 'draw' || s.phase === 'claim')
    s.lot.forEach((sp, space) => {
      if (canHang(s, turned(sp, s.rules))) list.push({type: 'hang', space});
      if (s.rules.crosswife && !s.rules.hangSort && isPair(sp) && canHang(s, hangable(sp, s.rules, true))) list.push({type: 'hang', space, groom: true});
    });
  if ((s.phase === 'draw' || s.phase === 'roundEnd') && made) list.push({type: 'settle'});
  if (s.phase === 'roundEnd' && s.round < s.rules.rounds) list.push({type: 'next'});
  return list;
}
const same = (a, b) => a.type === b.type && a.card === b.card && a.space === b.space && !a.groom === !b.groom;

function end(s, how, coins) { s.phase = 'over'; s.result = {how, coins}; }

function endDraw(s, added) {
  s.pot += sum(added);           // the cards themselves stay on their reels, where they are
  s.table = [];
  if (s.pot <= 0) return end(s, 'bankrupt', 0);
  if (s.draw < s.rules.draws) { s.draw++; s.phase = 'draw'; return; }
  const now = standing(s.pot, lot(s));
  if (now === 'soft') return end(s, 'soft', 0);
  if (now === 'hitched' && s.round === s.rules.rounds) return end(s, 'hitched', s.coins);
  s.phase = 'roundEnd';
}

function apply(before, move) {
  if (!moves(before).some(m => same(m, move))) throw new Error('Not allowed now: ' + JSON.stringify(move));
  const s = clone(before);
  if (move.type === 'draw') {
    const nudge = move.nudge || 0;   // part of the move, so a run can be replayed
    if (!Number.isInteger(nudge) || nudge < 0) throw new Error('A nudge is a whole number, 0 or more');
    s.lot.forEach((space, i) => {     // the Ogre, before the reels move
      const card = ogreTakes(s, space);
      if (card) { space.splice(space.length - 2, 1); hangCards(s, [card], i); }
    });
    s.flips = 0;
    s.table = s.reels.map((reel, i) => {
      const {at} = travel(s, i, nudge);
      if (at < 0) return null;
      reel.at = at;
      return s.rules.blindBitch ? {...reel.places[at], down: true} : clone(reel.places[at]);
    });
    s.phase = 'claim';
  } else if (move.type === 'flip') {
    delete s.table[move.card].down;
    s.flips++;
  } else if (move.type === 'claim') {
    const card = s.table[move.card], space = s.lot[move.space];
    card.size = sizeOn(card, space, s.rules);
    if (isBard(card) && isLass(top(space))) space.splice(-1, 0, card); else space.push(card);
    if (s.rules.crosswife && isPair(space)) top(space).inv = false;
    s.table[move.card] = null;
    s.reels[move.card].places[s.reels[move.card].at] = null;   // it leaves its reel: an empty place
  } else if (move.type === 'pass') {
    endDraw(s, s.table.filter(Boolean));
  } else if (move.type === 'hang') {
    const space = s.lot[move.space];
    if (s.rules.crosswife && isPair(space) && (move.groom || s.rules.hangSort)) top(space).inv = true;
    const cards = hangable(space, s.rules, move.groom);
    space.splice(space.indexOf(cards[0]), cards.length);
    hangCards(s, cards, move.hook);   // move.hook is the player's pick; without one, the first free hook
  } else if (move.type === 'settle') {
    end(s, 'settled', pays(s));
  } else if (move.type === 'next') {
    const falls = falling(s);
    s.pot += backInPot(s, falls);
    s.gallows = s.gallows.filter(card => (card.under || []).length);      // the last card of a stack frees its hook
    for (const card of s.gallows) { card.under.shift(); if (!card.under.length) delete card.under; }
    for (const card of falls) {
      const hook = card.hook;
      delete card.hook;
      if (isPage(card)) card.size = 1;
      if (s.rules.bleedingHands) s.discard.push(card);
      else if (s.rules.dropUnderHook) dropOn(s, hook, card); else s.reels[card.reel].places[card.place] = card;
    }
    s.round++; s.draw = 1; s.phase = 'draw';
    if (s.pot <= 0) end(s, 'bankrupt', 0);
  }
  return s;
}

// The cards that drop at the top of the next round: the bottom card of every hook. Each one knows its hook.
const falling = s => s.gallows.map((card, i) => Object.assign(onHook(card)[0], {hook: card.hook ?? i}));
const backInPot = (s, cards) => sum(cards) * (s.rules.peasants ? s.rules.peasantsReturn : 1);
// Where the totals land once they have dropped.
function afterGallows(s) {
  const p = s.pot + backInPot(s, s.gallows.map(card => onHook(card)[0]));
  const stays = s.gallows.reduce((t, card) => t + worth(onHook(card).slice(1), s.rules), 0);
  return {pot: p, lot: lot(s) - hung(s) + stays, bankrupt: p <= 0};
}

const api = {RULES, SIDE, deck, fits, travel, dropOn, onReels, newRun, moves, apply, clone, value, worth, pot, lot, pays, isBard, isLass, isPair, called, PARAGON, BEDFELLOWS, sideOf, onHook, hangable, ogreTakes,
  standing: s => standing(s.pot, lot(s)), afterGallows};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Abiit = api;
})(typeof window !== 'undefined' ? window : globalThis);
