#!/usr/bin/env node
// Rule checks for the phase 1 fixes and the v0.7.0 coin rules. Each check sets up one situation in the
// real game code and confirms the rule holds. Exit code 1 if any fail.
//   node lab/checks.mjs
import { Engine, DEFAULT_GAME } from './engine.mjs'

const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(' ') || 'true'] }))
const game = args.game || DEFAULT_GAME
const DAY = 86400000, T0 = 1766188800000
const results = []
function check(name, fn) {
  try { const r = fn(); results.push({ name, ok: r === true, detail: r === true ? '' : String(r) }) }
  catch (err) { results.push({ name, ok: false, detail: 'Crash · ' + (err && err.message || err) }) }
}
const fresh = (o = {}) => new Engine({ game, ...o })
// A tab with real saving: full render writes the save, as the page does.
const tab = (store, now, seed = 1) => new Engine({ game, store, now, seed, bankroll: null })

check('Cash-out below the stake is not called a win', () => {
  const e = fresh()
  e.newRun(30, 7)
  e.exec("g.pot = 12; lot = () => 99; finish('Cash out')")
  const note = e.exec('note')
  return !/won/.test(note) && /1 Tolcen back/.test(note) && /lost 2 of your 3/.test(note) || note
})

check('Cash-out above the stake says won and shows the gain', () => {
  const e = fresh()
  e.newRun(10, 7)
  e.exec("g.pot = 25; finish('Cash out')")
  const note = e.exec('note')
  return /2 Tolcen won · \+1 over your 1/.test(note) || note
})

check('Jackpot cash-out pays the 343 shown (34 coins), not the Pot', () => {
  const e = fresh()
  e.exec('jackpotTrial(); driveAll(); g.practice = false; g.free = false; g.stake = 30; g.pot = 200; g.wallet = 0')
  if (!e.exec('jackpot()')) return 'jackpot not active after Drive All'
  e.exec('cash()')
  const w = e.exec('g.wallet'), note = e.exec('note')
  return w === 340 || `wallet ${w} · ${note}`
})

check('Daily credit: winding the clock back and forward pays once', () => {
  const store = {}
  let e = tab(store, T0)            // first visit: +10
  e.exec('g.wallet = 30; __fullRender()')
  e = tab(store, T0 + 5 * DAY)      // clock pushed 5 days ahead: +10, not +50
  const ahead = e.exec('g.wallet'); e.exec('__fullRender()')
  e = tab(store, T0)                // clock set back: nothing
  const back = e.exec('g.wallet'); e.exec('__fullRender()')
  e = tab(store, T0 + 5 * DAY)      // forward again to the same day: nothing
  const again = e.exec('g.wallet'); e.exec('__fullRender()')
  e = tab(store, T0 + 6 * DAY)      // a real new day: +10
  const next = e.exec('g.wallet')
  return (ahead === 40 && back === 40 && again === 40 && next === 50) || `wallets ${ahead}, ${back}, ${again}, ${next}`
})

check('Two tabs cannot spend the same credits', () => {
  const store = {}
  const a = tab(store, T0, 1); a.exec('g.wallet = 30; __fullRender()')
  const b = tab(store, T0, 2)
  b.exec('start(30); __fullRender()')           // tab B stakes everything
  a.exec('start(30); __fullRender()')           // stale tab A tries the same 30
  const deck = e => e.exec('JSON.stringify(g.reels.map(r => r.map(c => c.id)))')
  const saved = JSON.parse(store.arcanaV5)
  // Only one run may exist: tab A must have taken tab B's run instead of dealing its own.
  return (deck(a) === deck(b) && saved.runs === 1 && saved.wallet === 0) || `tab A dealt its own run from the same credits (saved runs ${saved.runs}, wallet ${saved.wallet})`
})

check('A run ends at spin 20: lever jams, Last call settles it', () => {
  const e = fresh()
  e.newRun(10, 11)
  let guard = 0
  while (e.exec('g.live') && !e.exec('jammed()') && guard++ < 100) e.exec('g.endAt = 0; g.pot = 1e6; go()')
  if (!e.exec('g.live')) return 'run ended early (bust) at spin ' + e.exec('g.spin') + ' · try another seed'
  const spin = e.exec('g.spin')
  e.exec('go()')
  const after = e.exec('g.spin')
  e.exec('cash()')
  const live = e.exec('g.live'), note = e.exec('note')
  return (spin === 20 && after === 20 && !live && note.startsWith('Last call')) || `jam at ${spin}, after go ${after}, live ${live}, note ${note}`
})

check('Coins: staked and paid in the same kind, whole coins only', () => {
  const e = fresh({ bankroll: 0 })
  e.exec('g.purse = [0, 0, 3, 0, 0]; TUNE.drawCards = [0, 0, 0, 0]; start(20, 2)')
  const after = e.exec('g.purse[2]')
  e.exec("g.pot = 57; finish('Cash out')")
  const now = e.exec('g.purse[2]'), w = e.exec('g.wallet')
  return after === 1 && now === 6 && w === 0 || `Oric ${after} then ${now}, wallet ${w}`
})

check('Coins: nothing can be staked or exchanged that is not held', () => {
  const e = fresh({ bankroll: 40 })
  const bad = e.exec('[exchange(0, true), exchange(1, false), exchange(0, false), exchange(4, true)].some(Boolean)')
  e.exec('start(10, 1)'); const live = e.exec('!!g.live')
  e.exec('g.wallet = 50'); const up = e.exec('exchange(0, true)'), mid = e.exec('[g.wallet, g.purse[1]].join()')
  const down = e.exec('exchange(1, false)'), end = e.exec('[g.wallet, g.purse[1]].join()')
  return !bad && !live && up && down && mid === '0,1' && end === '50,0' || JSON.stringify({ bad, live, up, mid, down, end })
})

check('Fortune: drawn once at the start, paid at once, at the stated odds', () => {
  const e = fresh(); let hits = 0, wrong = 0
  for (let s = 1; s <= 6000; s++) {
    e.exec('g.live = false; g.wallet = 40'); e.rng.state = s; e.exec('start(40)')
    const f = e.exec('g.fortune'), w = e.exec('g.wallet'); hits += f.hit
    if (f.hit !== (f.n <= 4) || w !== (f.hit ? 250 : 0)) wrong++
  }
  return !wrong && hits > 60 && hits < 145 || `${hits} hits in 6000 (100 expected), ${wrong} paid wrong`
})

check('Practice run: a full run that never touches coins or records', () => {
  const e = fresh({ bankroll: 0 }), keep = () => e.exec('JSON.stringify([g.wallet, g.purse, g.tokens, g.best, g.runs])')
  const before = keep()
  e.exec('start(40, 0, true)'); const live = e.exec('g.live && g.fortune === null')
  e.exec("coins(3); g.pot = 200; finish('Cash out')")
  return live && keep() === before && /^Practice run/.test(e.exec('note')) || `${before} -> ${keep()} · ${e.exec('note')}`
})

check('A v0.6.0 save opens, with its run still playable', () => {
  const store = {}, e = tab(store, T0); e.exec('g.wallet = 30; start(20); spin(); __fullRender()')
  const old = JSON.parse(store.arcanaV5)
  for (const k of ['purse', 'kind', 'free', 'fortune', 'pos', 'half', 'trip', 'at', 'ring', 'raw']) delete old[k]
  store.arcanaV5 = JSON.stringify(old)
  const b = tab(store, T0); b.exec('g.choice = false; spin(); __fullRender()')
  return b.exec('g.spin') === 2 && b.audit().length === 0 && b.exec('Number.isFinite(g.pot)') || `spin ${b.exec('g.spin')} ${b.audit()}`
})

check('A face-down Major gives nothing away when tapped', () => {
  const e = new Engine({ game, fastRender: false })
  e.newRun(10, 3); e.exec('spin()')
  for (let r = 0; r < 22; r++) {
    e.exec(`g.draw[0]={id:999,s:4,r:${r},base:1,v:1,inv:false,hidden:true,home:0};sel=['draw',0]`)
    const html = e.exec('actions()')
    if (e.exec(`[maj[${r}],rules[${r}]||'Scoring only']`).some(x => html.includes(x))) return 'Major ' + r + ' leaks'
  }
  return true
})

check('The Pot grows 2 a spin while leading and 3 while behind at one coin, 3 and 4 at two, 4 above that; no limit behind from round 2', () => {
  const e = fresh(), caps = n => { e.newRun(n, 3); return e.exec('[capAt(1,true,10), capAt(1,false,10), capAt(2,true,10), capAt(2,false,10) >= 900].join()') }
  const one = caps(10), two = caps(20), rest = [30, 40].map(caps)
  return one === '2,3,2,true' && two === '3,4,3,true' && rest.every(c => c === '4,4,4,true') || `1 coin ${one}; 2 coins ${two}; more coins ${rest.join(' / ')}`
})

check('Moon tokens are uncapped by default', () => {
  const e = fresh()
  e.newRun(10, 3)
  e.exec('g.tokens = 0; coins(30); coins(30)')
  const earned = e.exec('g.earned')
  return earned === 60 || `earned ${earned}`
})

check('Moon caps work when tuned on (6 a run, 20 held)', () => {
  const e = fresh({ tune: { moonRunCap: 6, tokenHoldCap: 20 } })
  e.newRun(10, 3)
  e.exec('g.tokens = 0; coins(4); coins(4); coins(4)')
  const earned = e.exec('g.earned')
  e.exec('g.tokens = 18; g.earned = 0; coins(5)')
  const tokens = e.exec('g.tokens')
  return (earned === 6 && tokens === 20) || `earned ${earned}, tokens ${tokens}`
})

const v = fresh().version
console.log(`# Tempting Fortune rule checks\n\nGame v${v}\n`)
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : '\n      ' + r.detail}`)
const failed = results.filter(r => !r.ok).length
console.log(`\n${results.length - failed} of ${results.length} passed`)
process.exitCode = failed ? 1 : 0
