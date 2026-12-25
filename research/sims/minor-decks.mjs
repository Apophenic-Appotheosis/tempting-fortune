#!/usr/bin/env node
// Pot and Lot on smaller decks, four builds paired by seed (statistician, 2026-12-25). No Pot limit in any of them.
//   Pot alone, nobody touches a card:
//     node research/sims/minor-decks.mjs --mode pot --decks suit,minor --arms A,B,C,D --runs 4000 --name minors-pot
//   With a player (any bot from bots-adapted.mjs):
//     node research/sims/minor-decks.mjs --mode play --players coinsimple --stakes 10,40 --runs 1000 --name minors-casual
//   Then: python3 research/sims/minor_decks.py lab-kit/reports/minors-pot.csv lab-kit/reports/minors-*.csv
// Decks: suit = 1 to 10 only (40 cards), minor = plus Page to King (56), full = all 78.
// Arms: A old deal, 1 in 10 hidden. B even deal, 1 in 10. C old deal, 1 in 5. D even deal, 1 in 5 (the build). E40, E45, E50 = D with more inverted.
// A player may name its arms: coin0-m99-m15-x:reveal@BD runs only in B and D.
// --free 1 (pot mode): a reel stuck on an inverted Pentacle rolls on anyway. The game never does this; it shows how much the sticking slows the Pot.
// --minutes N stops handing out work after N minutes. Seeds go round every cell in turn, so all cells stop at about the same seed.
// Minor decks, pot mode: the Pot starts at a million so no run ends early. Spin scores there don't depend on the Pot, so the
// real path at any stake is stake + running total, ending at zero. --check 1 replays real stakes and compares.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fork } from 'node:child_process'
import { Engine } from '../../lab-kit/lab/engine.mjs'
import { playRun } from '../../lab-kit/lab/players.mjs'
import { adapted } from './bots-adapted.mjs'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')
const EACH = path.join(root, 'lab-kit/reports/variants/each.html'), EVEN = path.join(root, 'lab-kit/reports/variants/even.html')
const ARMS = { A: [EACH, { hidden: 0.1 }], B: [EVEN, { hidden: 0.1 }], C: [EACH, { hidden: 0.2 }], D: [EVEN, { hidden: 0.2 }],
  E40: [EVEN, { hidden: 0.2, inverted: 0.4 }], E45: [EVEN, { hidden: 0.2, inverted: 0.45 }], E50: [EVEN, { hidden: 0.2, inverted: 0.5 }] }
const KEEP = { suit: 'c.s<4&&c.r<=10', minor: 'c.s<4', full: '' }
const deal = deck => KEEP[deck] ? `g.reels=g.reels.map(r=>r.filter(c=>${KEEP[deck]}));g.pos=g.reels.map(r=>rand(r.length));g.at=blank();g.ring=blank()` : ''
// What the face-down cards in the draw would add to this spin's score if they were face up.
const HELD = `(()=>{let h=g.draw.filter(c=>c&&c.hidden),a=score(g.draw);h.forEach(c=>c.hidden=false);let b=score(g.draw);h.forEach(c=>c.hidden=true);return [h.length,b-a,g.draw.filter(locked).length]})()`

const engines = {}
// The Fortune draw is pure luck and the same for every arm: it pays 0 here and its exact 10.4 points of return are added in the tables.
const engine = arm => engines[arm] ??= new Engine({ game: ARMS[arm][0], tune: { drawPrize: 0, ...ARMS[arm][1] } })

function potRun({ deck, arm, stake, seed, free }) {
  const e = engine(arm), delta = [], pot = [], hid = [], held = [], stuck = []
  e.newRun(stake || 10, seed)
  if (KEEP[deck]) e.exec(deal(deck))
  const inv = e.exec('g.reels.flat().filter(c=>c.inv).length'), dark = e.exec('g.reels.flat().filter(c=>c.hidden).length')
  if (!stake) e.exec('g.pot=1e6')
  while (e.exec('g.live&&!jammed()')) {
    if (free) e.exec('for(let i of lanes)if(locked(g.draw[i])){track(i);g.draw[i]=null}')
    e.exec('g.choice=false;go()')
    const [d, p, live] = e.exec('[g.delta,g.pot,g.live]')
    delta.push(d); pot.push(p)
    const [h, b, l] = e.exec(HELD); hid.push(h); held.push(b); stuck.push(l)
    if (!live) break
  }
  const end = e.exec("g.live?(deathJam()?'death':'spin20'):'bust'")
  return [deck, arm, stake || 'all', seed, end, inv, dark, delta.join('|'), pot.join('|'), hid.join('|'), held.join('|'), stuck.join('|')].join(',')
}

function play({ deck, arm, stake, seed, player }) {
  const e = engine(arm), bot = adapted(player), lead = {}, lots = {}, pots = {}
  let spin = 0, offer = 0, dark = 0, maxPot = 0, back = 0
  const watch = { name: player, next(e2, st, ...rest) {
    if (st.spin !== spin) { spin = st.spin; dark += e.exec('g.draw.filter(c=>c&&c.hidden).length') }
    maxPot = Math.max(maxPot, st.pot)
    if (st.win && !st.choice) { offer ||= st.spin; if (st.pot >= stake) back ||= st.spin }
    const code = bot.next(e2, st, ...rest)
    if (code === 'go()' || code === 'cash()') { lead[st.spin] = st.lot - st.pot; lots[st.spin] = st.lot; pots[st.spin] = st.pot }
    return code
  } }
  const r = playRun(e, watch, { stake, seed, after: deal(deck) || null })
  const at = o => [4, 8, 12].map(k => o[k] ?? '').join(',')
  return [deck, arm, player, stake, seed, r.outcome, r.prize, r.spins, r.moves, offer, back, at(lead), at(pots), at(lots), maxPot, (dark / Math.max(1, r.spins)).toFixed(3), r.error ? 'error' : ''].join(',')
}

// Child processes, not worker threads: bots-adapted.mjs answers messages itself when it is loaded in a worker thread.
if (process.argv[2] === 'child') {
  process.on('message', jobs => jobs ? process.send(jobs.map(j => process.argv[3] === 'pot' ? potRun(j) : play(j))) : process.exit(0))
} else {
  const a = {}
  for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].slice(2)] = process.argv[i + 1]
  const mode = a.mode || 'pot', from = +(a.seed || 340001), runs = +(a.runs || 200), list = (x, d) => (x || d).split(',')
  if (a.check) {
    // Real stakes, played for real, against stake + running total from the million-point Pot.
    let bad = 0, n = 0
    for (const deck of ['suit', 'minor']) for (const arm of ['A', 'D']) for (let seed = from; seed < from + runs; seed++) for (const stake of [10, 40]) {
      const all = potRun({ deck, arm, stake: 0, seed }).split(',')[7].split('|').map(Number), real = potRun({ deck, arm, stake, seed }).split(',')[8].split('|').map(Number)
      let p = stake; const path = []
      for (const d of all) { p = Math.max(0, p + d); path.push(p); if (!p) break }
      n++; if (path.join() !== real.join()) { bad++; if (bad < 4) console.log('differs', deck, arm, stake, seed, path.join(' '), '/', real.join(' ')) }
    }
    console.log(`check: ${n - bad} of ${n} paths the same`); process.exit(bad ? 1 : 0)
  }
  const cells = []
  for (const deck of list(a.decks, 'suit,minor')) for (const arm of list(a.arms, 'A,B,C,D'))
    if (mode === 'pot') for (const stake of deck === 'full' ? list(a.stakes, '10,40').map(Number) : [0]) cells.push({ deck, arm, stake, free: a.free === '1' })
    else for (const [player, only] of list(a.players, 'coinsimple').map(x => x.split('@'))) if (!only || only.includes(arm)) for (const stake of list(a.stakes, '10,40').map(Number)) cells.push({ deck, arm, player, stake })
  const size = +(a.chunk || (mode === 'pot' ? 50 : 5)), stopAt = Date.now() + 60000 * +(a.minutes || 60), jobs = []
  for (let s = from; s < from + runs; s += size) for (const c of cells) jobs.push(Array.from({ length: Math.min(size, from + runs - s) }, (_, i) => ({ ...c, seed: s + i })))
  const head = mode === 'pot' ? 'deck,arm,stake,seed,end,inverted,hidden,delta,pot,drawnHidden,heldBack,stuck'
    : 'deck,arm,player,stake,seed,outcome,prize,spins,moves,offerSpin,backSpin,lead4,lead8,lead12,pot4,pot8,pot12,lot4,lot8,lot12,maxPot,hiddenPerSpin,error'
  const file = path.join(root, 'lab-kit/reports', (a.name || 'minors-' + mode) + '.csv')
  fs.writeFileSync(file, head + '\n')
  let done = 0
  await Promise.all(Array.from({ length: +(a.jobs || 2) }, () => new Promise((ok, bad) => {
    const w = fork(fileURLToPath(import.meta.url), ['child', mode])
    const feed = () => w.send(Date.now() < stopAt && jobs.shift() || null)
    w.on('message', rows => { done += rows.length; fs.appendFileSync(file, rows.join('\n') + '\n'); feed() }); w.on('error', bad); w.on('exit', ok); feed()
  })))
  console.log(done + ' runs -> ' + file)
}
