/* THE RUN: joins the rules (abiit.js, above) to the coins and the board. No page code in here.
   g is everything that is saved about coins and the current run. g.s is the rules' own state.
   Every move goes through play(), and the rules decide what is allowed. */
const coinNames = ['Tolcen', 'Alum', 'Oric', 'Lün', 'Lat'], POINTS = Abiit.RULES.pointsPerCoin, lanes = [0, 1, 2, 3], roman = ['I', 'II', 'III', 'IV'];
let g = newGame();
function newGame() {
  return {wallet: 0, purse: [0, 0, 0, 0, 0], kind: 0, tokens: 0, runs: 0, live: false, free: false, stake: 0, paid: 0, how: '', spin: 0, delta: 0,
    s: null, reels: [null, null, null, null], hooks: [null, null, null, null]};
}
// Coins. Each kind is worth 5 of the one before. Tolcen are kept in g.wallet, 10 points each; the other kinds in g.purse[1] to [4].
function held(k) { return k ? g.purse[k] || 0 : Math.floor(g.wallet / POINTS); }
function give(k, n) { if (k) g.purse[k] = (g.purse[k] || 0) + n; else g.wallet += n * POINTS; }
// up = 5 of kind k for 1 of the next, down = 1 of kind k for 5 of the one below. Between runs only.
function exchange(k, up) {
  const j = up ? k + 1 : k - 1;
  if (g.live || !coinNames[k] || !coinNames[j] || held(k) < (up ? 5 : 1)) return false;
  give(k, up ? -5 : -1); give(j, up ? 1 : 5); return true;
}
// Prices. worth = one coin of kind k in Tolcen. A price can be paid with any coins you have: makeUp() exchanges just enough to hold n of kind k.
const worth = k => 5 ** k, allCoins = () => coinNames.reduce((t, _, k) => t + held(k) * worth(k), 0);
function makeUp(k, n) {
  if (g.live || allCoins() < n * worth(k)) return false;
  const small = () => coinNames.slice(0, k + 1).reduce((t, _, j) => t + held(j) * worth(j), 0);
  while (small() < n * worth(k)) { let j = k + 1; while (!held(j)) j++; for (; j > k; j--) exchange(j, false); }   // break a bigger coin, change stays yours
  const up = (j, m) => { while (held(j) < m) { up(j - 1, 5); exchange(j - 1, true); } };                         // or join smaller ones
  up(k, n); return true;
}
const coinWord = n => n + ' ' + coinNames[g.kind || 0];
const moves = () => g.live && g.s ? Abiit.moves(g.s) : [];
// What the Coffin card says, as rules for abiit.js
// c.slots: the five spots, each null or the name of a switch in Abiit.RULES
const slotRules = ['lowPage', 'orthodox', 'pagan', 'bleedingHands', 'crosswife', 'blindBitch', 'peasants', 'bedfellows', 'hangSort', 'ogre', 'paragon'];
function coffinRules(c) { const r = {invertedShare: c.inversions ? Abiit.RULES.invertedShare : 0}; slotRules.forEach(k => { r[k] = c.slots.includes(k); }); return r; }

// free = a practice run: same rules, no coins in or out
function begin(coins, k, free, coffin) {
  if (g.live || (!free && held(k) < coins)) return false;
  if (!free) give(k, -coins);
  Object.assign(g, newGame(), {wallet: g.wallet, purse: g.purse, tokens: g.tokens, runs: g.runs + 1, kind: k, free, stake: coins, live: true,
    s: Abiit.newRun({coins, rules: coffinRules(coffin)})});
  return true;
}
function finish(how, coins) {
  g.live = false; g.how = how; g.paid = coins;
  if (coins && !g.free) give(g.kind, coins);
}
// hook: which Gallows the player chose, 0 to 3. The card later drops into the reel under it.
function play(m, hook) {
  const before = g.s, s = g.s = Abiit.apply(before, m.type === 'hang' ? {...m, hook} : m);
  g.delta = s.pot - before.pot;
  if (m.type === 'draw') {
    g.spin++;
    g.reels = s.table.map(c => c && {c, went: ''});  // null: that reel has no cards left
  }
  if (m.type === 'claim') { g.reels[m.card].went = 'lot'; g.took = m.card; }
  if (m.type === 'pass') g.reels.forEach(r => { if (r) r.went = r.went || 'pot'; });
  if (m.type === 'flip') g.reels[m.card].c = s.table[m.card];
  g.hooks = lanes.map(h => (s.gallows.find(c => c.hook === h) || {id: null}).id);   // a stack keeps its hook for several rounds, and the Ogre hangs cards by himself
  if (s.phase === 'over') finish(s.result.how, s.result.coins);
}
function fold() { g.s.phase = 'over'; g.s.result = {how: 'fold', coins: 0}; finish('fold', 0); }
