#!/usr/bin/env node
// Rule checks for the phase 1 fixes. Each check sets up one situation in the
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
  return !/won/.test(note) && /12 credits back/.test(note) && /lost 18 of your 30 stake/.test(note) || note
})

check('Cash-out above the stake says won and shows the gain', () => {
  const e = fresh()
  e.newRun(10, 7)
  e.exec("g.pot = 25; finish('Cash out')")
  const note = e.exec('note')
  return /25 credits won · \+15 over your 10 stake/.test(note) || note
})

check('Jackpot cash-out pays the 343 shown, not the Pot', () => {
  const e = fresh()
  e.exec('jackpotTrial(); driveAll(); g.practice = false; g.stake = 30; g.pot = 200; g.wallet = 0')
  if (!e.exec('jackpot()')) return 'jackpot not active after Drive All'
  e.exec('cash()')
  const w = e.exec('g.wallet'), note = e.exec('note')
  return w === 343 || `wallet ${w} · ${note}`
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
