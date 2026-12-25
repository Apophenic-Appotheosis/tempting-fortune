#!/usr/bin/env node
// Card-order bots: what is it worth to remember the order of the cards on each reel?
//   node research/sims/reel-memory.mjs train --game index.html --runs 4000 --seed 500001 --name rm-train     (then reel_memory_fit.py)
//   node research/sims/reel-memory.mjs play --game index.html --table lab-kit/reports/rm-table.json --players blind,human,window,roll,full --stakes 10,20,30,40 --runs 1000 --seed 300001 --name rm
// All five players are the same planner: the skilled bot coin0-m99-m15-x proposes moves, and the planner checks the best few by
// imagining the next spin many times. They differ only in what they know about the order of the reels:
//   blind  : only the cards on show now (the stop and its two neighbours). The control: any gain here is planning, not memory.
//   window : remembers for the whole run every stop and its two neighbours, without mistakes, and works out how the pieces fit from the step ranges.
//   human  : window with a poor memory: misses some cards as they are shown and forgets some of the rest each spin.
//   roll   : also reads every card that rolls past (blur off, or a slow-motion recording), without mistakes.
//   full   : knows the true order from the start. No player can; it is the ceiling.
// Fair: cards it hasn't placed are dealt at random from the ones it can't place, with random faces, and imagined spins run on a scrambled random stream.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { Engine, prizeOf, makeRng } from '../../lab-kit/lab/engine.mjs'
import { playRun } from '../../lab-kit/lab/players.mjs'
import { adapted } from './bots-adapted.mjs'

const SPIN = 'go()', CASH = 'cash()', BASE = 'coin0-m99-m15-x'
const KEPT = '(g.live ? lot() - (jackpot() || suspended(19) ? 0 : score(g.draw)) : 0)'
const UNKNOWN = /'Reveal'|^scratch\(/
const PARTICLES = 60, HUMAN = { stop: 0.85, near: 0.5, forget: 0.15 }

// ---------- what a player can remember ----------
// Each reel is held as a list of cards in the order they will come up: [next, ..., the one above the stop, the stop], null = not known.
// The stop is on the list only while its card is still on the reel. Several such lists ("guesses") are kept per reel, because three cards
// on show don't say how far the reel rolled.
export class Memory {
  constructor(kind, e, seed) {
    this.kind = kind; this.e = e; this.r = makeRng(seed ^ 0x2545f491); this.faces = new Map(); this.steps = e.exec('TUNE.reelSteps')
    this.hits = []
    const now = this.see(); this.sizes = now.map(x => x.ids.length); this.sets = now.map(x => new Set(x.ids))
    this.guess = now.map(x => [Array(x.ids.length).fill(null)])
  }
  see() { return this.e.exec('__see')() }
  blank(n) { return [Array(n).fill(null)] }
  // Put card id at place k of list a. Returns how likely that was beforehand (0 = contradicts what is known).
  put(a, k, id) {
    if (a[k] === id) return 1
    if (a[k] !== null || a.includes(id)) return 0
    a[k] = id; return 1 / Math.max(1, a.filter(x => x === null).length + 1)
  }
  pickSome(list) {
    const sum = list.reduce((t, x) => t + x.w, 0)
    if (!(sum > 0)) return null
    if (list.length <= PARTICLES) { const m = Math.max(...list.map(x => x.w)); if (list.every(x => x.w === m)) return list.map(x => x.a) }
    const out = []; let u = this.r.next() / PARTICLES, t = 0, k = 0
    for (let i = 0; i < PARTICLES; i++) { const goal = (u + i / PARTICLES) * sum; while (k < list.length - 1 && t + list[k].w < goal) t += list[k++].w; out.push(list[k].a.slice()) }
    return out
  }
  notes(cards) { // which of the shown cards this player takes in
    return cards.filter(c => c && !c.hidden && (this.kind !== 'human' || this.r.next() < (c.stop ? HUMAN.stop : HUMAN.near)))
  }
  rolled(i, ev) {
    const lo = this.steps[i][0] + this.steps[i][1], hi = this.steps[i][0] + this.steps[i][2], n = ev.ids.length
    this.sync(i, ev.ids)
    const G = this.guess[i]
    { // score the forecast before looking: chance given to the card that came up, and to the best single guess
      const p = new Map(); let free = 0
      for (const a of G) for (let s = lo; s <= hi; s++) { const c = a[(s - 1) % n], w = 1 / G.length / (hi - lo + 1); if (c === null) free += w; else p.set(c, (p.get(c) || 0) + w) }
      this.hits.push([ev.spin, i, p.get(ev.id) || 0, Math.max(0, ...p.values()), free])
    }
    const shown = this.notes([{ id: ev.id, hidden: ev.hidden, k: n - 1, stop: true }, { id: ev.up, hidden: ev.upHidden, k: n - 2 }, { id: ev.down, hidden: ev.downHidden, k: 0 }])
    const turn = (a, s) => { const t = (s - 1) % n; return [...a.slice(t + 1), ...a.slice(0, t + 1)] }
    let next = []
    if (this.kind === 'roll') {
      for (const a of G) {
        const b = turn(a, ev.trip); let w = 1
        for (let s = 0; s < Math.min(ev.trip, n); s++) if (!ev.passHidden[s]) w *= this.put(b, (n - 1 - s) % n, ev.pass[s])
        for (const c of shown) w *= this.put(b, c.k, c.id)
        next.push({ a: b, w })
      }
    } else for (const a of G) for (let s = lo; s <= hi; s++) {
      const b = turn(a, s); let w = 1
      for (const c of shown) { w *= this.put(b, c.k, c.id); if (!w) break }
      if (w) next.push({ a: b, w })
    }
    let kept = this.pickSome(next)
    if (!kept) { kept = this.blank(n); for (const c of shown) this.put(kept[0], c.k, c.id) }
    if (this.kind === 'human') { const gone = new Set(); for (const a of kept) for (const c of a) if (c !== null && !gone.has(c) && !gone.has(-1 - c)) gone.add(this.r.next() < HUMAN.forget && !shown.some(x => x.id === c) ? c : -1 - c); for (const a of kept) a.forEach((c, k) => { if (gone.has(c)) a[k] = null }) }
    this.guess[i] = kept
  }
  // Cards that left or joined reel i since the last look. Joining cards slip in at a random place.
  sync(i, ids) {
    const was = this.sets[i], now = new Set(ids), out = [...was].filter(x => !now.has(x)), add = [...now].filter(x => !was.has(x))
    this.sets[i] = now
    if (!out.length && !add.length) return
    if (out.length + add.length > 4) { this.guess[i] = this.blank(ids.length); return }
    let G = this.guess[i]
    if (add.length && G.length < 20) G = Array.from({ length: PARTICLES }, (_, k) => G[k % G.length].slice())
    for (const a of G) {
      for (const x of out) { let k = a.indexOf(x); if (k < 0) { const free = a.flatMap((c, j) => c === null ? [j] : []); k = free.length ? this.r.pick(free) : this.r.int(a.length) } a.splice(k, 1) }
      for (const x of add) a.splice(this.r.int(a.length), 0, this.kind === 'human' && this.r.next() > HUMAN.stop ? null : x)
      while (a.length < ids.length) a.push(null)
      a.length = ids.length
    }
    this.guess[i] = G
  }
  // Bring the memory up to date after a move: rolls first, in order, then cards moved by hand, then what is on show.
  update() {
    const log = this.e.exec('__log.splice(0)'), now = this.see()
    for (const x of now) for (const c of x.show) if (!c.hidden) this.faces.set(c.id, { inv: c.inv, hidden: false })
    if (this.kind === 'full') { for (const i of [0, 1, 2, 3]) { this.guess[i] = [now[i].ahead]; this.sets[i] = new Set(now[i].ids) } return }
    if (this.kind === 'blind') { now.forEach((x, i) => { const a = Array(x.ids.length).fill(null); if (x.rest && !x.rest.hidden) a[a.length - 1] = x.rest.id; if (x.up && !x.up.hidden && a.length > 2) a[a.length - 2] = x.up.id; if (x.down && !x.down.hidden && a.length > 1) a[0] = x.down.id; this.guess[i] = [a]; this.sets[i] = new Set(x.ids) }); return }
    for (const ev of log) {
      for (const [id, inv] of ev.seen) this.faces.set(id, { inv, hidden: false })
      this.rolled(ev.i, ev)
    }
    now.forEach((x, i) => {
      this.sync(i, x.ids)
      if (!x.rest) return
      const n = x.ids.length, must = [[n - 1, x.rest], [n - 2, x.up], [0, x.down]].filter(([k, c]) => c && !c.hidden && k >= 0)
      const ok = this.guess[i].filter(a => must.every(([k, c]) => a[k] === c.id || a[k] === null && !a.includes(c.id)))
      if (ok.length) this.guess[i] = ok
      for (const a of this.guess[i]) for (const [k, c] of must) if (a[k] !== c.id) { const q = a.indexOf(c.id); if (q >= 0) a[q] = a[k]; a[k] = c.id } // the eye wins over the memory
    })
  }
  // One full guess at all four reels, for an imagined spin.
  imagine(real) {
    const used = new Set(), all = new Set(real.flatMap(x => x.ids)), lists = real.map((x, i) => {
      const a = this.guess[i][this.r.int(this.guess[i].length)]
      const b = a.length === x.ids.length ? a.slice() : Array(x.ids.length).fill(null)
      if (x.rest && b[b.length - 1] !== x.rest.id) { const q = b.indexOf(x.rest.id); if (q >= 0) b[q] = b[b.length - 1]; b[b.length - 1] = x.rest.id }
      return b
    })
    for (const x of real) if (x.rest) used.add(x.rest.id)
    lists.forEach((b, i) => b.forEach((c, k) => { if (c === null || real[i].rest && k === b.length - 1) return; if (used.has(c) || !all.has(c)) b[k] = null; else used.add(c) }))
    const pool = [...all].filter(c => !used.has(c)), face = {}
    for (let k = pool.length - 1; k > 0; k--) { const j = this.r.int(k + 1);[pool[k], pool[j]] = [pool[j], pool[k]] }
    lists.forEach((b, i) => b.forEach((c, k) => { if (c === null) b[k] = pool.pop() }))
    if (this.kind !== 'full') for (const id of all) face[id] = this.faces.get(id) && used.has(id) ? this.faces.get(id) : { inv: this.r.int(3) === 0, hidden: this.r.int(10) === 0 }
    return { lists, face }
  }
}

// ---------- code that runs inside the game ----------
const INSIDE = `
__log=[]; __quiet=false;
__see=()=>g.reels.map((r,i)=>{let d=g.draw[i],p=d?r.indexOf(d):-1,n=r.length,v=c=>c&&{id:c.id,inv:!!c.inv,hidden:!!c.hidden},rest=p<0?null:v(d),up=p<0||n<2?null:v(r[(p-1+n)%n]),down=p<0||n<2?null:v(r[(p+1)%n]),ring=g.ring[i]||[],
  ahead=p>=0?[...r.slice(p+1),...r.slice(0,p+1)].map(c=>c.id):(()=>{let id=ring.find(id=>r.some(c=>c.id===id)),k=Math.max(0,r.findIndex(c=>c.id===id));return [...r.slice(k),...r.slice(0,k)].map(c=>c.id)})()
  return {ids:r.map(c=>c.id),rest,up,down,ahead,show:[rest,up,down].filter(Boolean)}});
__roll=sample;
sample=i=>{let before=g.reels[i].map(c=>c.id),c=__roll(i);if(__quiet||!c)return c
  let r=g.reels[i],n=r.length,p=r.indexOf(c),t=g.trip[i],at=k=>r[((p+k)%n+n)%n],pass=[];for(let s=0;s<Math.min(t,n);s++)pass.push(at(-s))
  let shown=[c,at(-1),at(1),...(__reads?pass:[])]
  __log.push({i,spin:g.spin,ids:before,id:c.id,hidden:!!c.hidden,up:at(-1).id,upHidden:!!at(-1).hidden,down:at(1).id,downHidden:!!at(1).hidden,trip:t,pass:pass.map(c=>c.id),passHidden:pass.map(c=>!!c.hidden),seen:shown.filter(c=>!c.hidden).map(c=>[c.id,!!c.inv])})
  return c};
__kept=()=>lot()-(jackpot()||suspended(19)?0:score(g.draw));
__paid=()=>checkWin()?coinPaid():0;
// Value of pulling the lever from here, from the fitted table: points this run is expected to pay in the end.
__post=(lead,win)=>{let near=(xs,v)=>{let k=0;while(k<xs.length-1&&v>=xs[k+1])k++;let f=k<xs.length-1?Math.max(0,Math.min(1,(v-xs[k])/(xs[k+1]-xs[k]))):0;return [k,f]}
  let [a,f]=near(__table.leads,lead),[b,h]=near(__table.pots,g.pot),S=__table[g.stake][Math.min(19,g.spin)][win?1:0],q=(x,y)=>S[Math.min(x,__table.leads.length-1)][Math.min(y,__table.pots.length-1)]
  return (1-f)*(1-h)*q(a,b)+f*(1-h)*q(a+1,b)+(1-f)*h*q(a,b+1)+f*h*q(a+1,b+1)};
// Value of a board just after a spin: cash out, or pull the best card (putting back the spread card worth least if it is full) and go on.
__pre=()=>{if(!g.live)return 0;if(jackpot())return Math.max(__paid(),TUNE.jackpot*.9)
  let jam=jammed(),best=0,sun=suspended(19)
  let look=()=>{let l=lot(),lead=l-(sun?0:score(g.draw))-g.pot,win=l>g.pot,v=win?(TUNE.combo&&combo()?coinPaid():inCoins(g.pot)):0;if(!jam)v=Math.max(v,__post(lead,win||lead>0));if(v>best)best=v};look()
  if(g.pulled)return best
  let j=g.hand.indexOf(null)
  if(j<0){let low=1e9;g.hand.forEach((c,k)=>{if(c.s===4&&(c.r===13||c.r===16))return;let v=active(c)?sign(c)*value(c):0;if(v<low){low=v;j=k}})}
  if(j<0)return best
  let old=g.hand[j]
  for(let i=0;i<4;i++){let c=g.draw[i];if(!active(c)||c.s===4&&(c.r===16||c.r===0))continue
    g.hand[j]=c;g.draw[i]=null;look();g.hand[j]=old;g.draw[i]=c}
  return best};
__try=(base,w,seed)=>{g=structuredClone(base);let by=new Map(g.reels.flat().map(c=>[c.id,c]))
  g.reels=w.lists.map(a=>a.map(id=>by.get(id)));w.lists.forEach((a,i)=>{g.ring[i]=[...a];if(g.draw[i])g.pos[i]=g.reels[i].indexOf(g.draw[i])})
  for(let id in w.face){let c=by.get(+id)||by.get(id);if(c&&!g.draw.includes(c)){c.inv=w.face[id].inv;c.hidden=w.face[id].hidden}}
  __seed(seed);spin();normalizePair();capPot();return __pre()};
`
export function wire(e, table) {
  e.ctx.__seed = s => { e.rng.state = s >>> 0 }; e.ctx.__reads = false
  e.exec(INSIDE)
  if (table) e.exec('__table=' + JSON.stringify(table))
}

// ---------- the planner ----------
const SAMPLES = 16, CANDIDATES = 3
export function planner(kind) {
  const base = adapted(BASE)
  const measure = (e, s) => !s.live ? (prizeOf(s.note) > 0 ? 1e6 : -1e6) : e.exec(KEPT) - s.pot + 0.01 * (s.lot - s.pot)
  return {
    name: kind, memory: null,
    next(e, st, stake, o, r, mem) {
      if (!mem.m) { mem.m = this.memory = new Memory(kind, e, r.int(2 ** 31)); e.ctx.__reads = kind === 'roll' }
      const m = mem.m; m.update()
      if (st.spin === 0 || st.choice || st.jammed || st.jackpot) { e.ctx.__quiet = true; try { return base.next(e, st, stake, o, r, mem) } finally { e.ctx.__quiet = false } }
      if (st.spin !== mem.spin) { mem.spin = st.spin; mem.used = 0 }
      e.ctx.__quiet = true
      const snap = e.snapshot()
      try {
        const opts = [{ m: null, v: measure(e, st), g: snap.g, cash: st.win ? e.exec('coinPaid()') : 0 }]
        if (mem.used < 8) for (const mv of e.legalActions().filter(x => x !== CASH && x !== SPIN && !UNKNOWN.test(x))) {
          try {
            e.rng.state = (snap.rng ^ (0x9e3779b9 + r.int(1e9))) >>> 0
            e.exec(mv); const s = e.status()
            if (s.live) opts.push({ m: mv, v: measure(e, s), g: e.exec('structuredClone(g)'), cash: s.win ? e.exec('coinPaid()') : 0, choice: s.choice })
          } catch { /* a move the game refuses */ }
          e.restore(snap)
        }
        const order = opts.slice().sort((a, b) => b.v - a.v || (a.m === null ? -1 : 1)), stay = opts[0], first = order[0].v > stay.v + 1e-9 ? order[0] : stay
        if (first.choice) { mem.used++; return first.m }
        const short = [...new Set([first, stay, ...order.filter(x => !x.choice)])].slice(0, CANDIDATES)
        for (const x of short) x.q = []
        const real = e.exec('__see')
        const reel0 = m.see(), look = e.exec('__try')
        for (let k = 0; k < SAMPLES; k++) {
          const seed = r.int(2 ** 31), w = m.imagine(reel0)
          for (const x of short) {
            // A move can take the stop off its reel or put a card back: fit the same guess to that board.
            const own = x === stay ? w : refit(w, x, e, real, m)
            let v; try { v = look(x.g, own, seed) } catch { v = 0 }
            x.q.push(v)
          }
        }
        const mean = a => a.reduce((t, v) => t + v, 0) / a.length
        for (const x of short) { x.spin = mean(x.q); x.val = Math.max(x.cash, x.spin) }
        let best = first
        for (const x of short) if (x !== best) {
          const d = x.val - best.val, dq = x.q.map((v, k) => v - best.q[k]), md = mean(dq), se = Math.sqrt(mean(dq.map(v => (v - md) ** 2)) / SAMPLES)
          if (d > (x.cash >= x.spin && best.cash >= best.spin ? 0 : se) + 0.05) best = x
        }
        if (best.m) { mem.used++; return best.m }
        return st.win && best.cash >= best.spin ? CASH : SPIN
      } finally { e.restore(snap); e.ctx.__quiet = false }
    },
  }
}
function refit(w, x, e, see, m) {
  if (!x.real) { e.ctx.__g = x.g; x.real = e.exec('(()=>{let k=g;g=__g;try{return __see()}finally{g=k}})()') }
  const lists = w.lists.map((a, i) => {
    const now = new Set(x.real[i].ids), b = a.filter(c => now.has(c)), had = new Set(b)
    for (const c of x.real[i].ids) if (!had.has(c)) b.splice(m.r.int(b.length + 1), 0, c)
    const rest = x.real[i].rest
    if (rest && b[b.length - 1] !== rest.id) { b.splice(b.indexOf(rest.id), 1); b.push(rest.id) }
    return b
  })
  return { lists, face: w.face }
}

const COLS = 'player,target,stake,seed,outcome,prize,spins,moves,moonTokens,drawPoints,endPot,closeSpins,error'
if (!isMainThread) {
  parentPort.removeAllListeners('message') // bots-adapted.mjs starts its own worker loop when imported here
  const { game, tune, table, mode } = workerData, e = new Engine({ game, tune })
  wire(e, table)
  parentPort.on('message', j => {
    if (!j) return process.exit(0)
    const rows = [], extra = []
    for (let s = j.from; s < j.to; s++) {
      e.exec('__log.length=0;0')
      const bot = mode === 'train' || adapted(j.p) ? adapted(j.p) : planner(j.p), pulls = []
      const spy = mode !== 'train' ? bot : { name: j.p, next: (...a) => { const c = bot.next(...a); if (c === SPIN && a[1].spin) pulls.push(e.exec('[g.spin,__kept()-g.pot,g.pot,checkWin()||__kept()>g.pot?1:0]')); return c } }
      const r = playRun(e, spy, { stake: j.stake, seed: s })
      const drawn = 10 * e.exec('g.fortune?.coins || 0')
      rows.push([j.p, 1, j.stake, s, r.outcome, r.prize, r.spins, r.moves, r.moonTokens, drawn, e.exec('g.pot'), 0, r.error ? 'error ' + r.error.message.replace(/[,\n]/g, ' ') : ''].join(','))
      for (const p of pulls) extra.push([j.stake, ...p, r.prize - drawn].join(','))
      if (bot.memory) for (const h of bot.memory.hits) extra.push([j.p, ...h.map(x => +x.toFixed(4))].join(','))
    }
    parentPort.postMessage({ rows, extra })
  })
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2], a = {}
  for (let i = 3; i < process.argv.length; i += 2) a[process.argv[i].slice(2)] = process.argv[i + 1]
  const from = +(a.seed || 1), to = from + +(a.runs || 200), jobs = [], rows = [], extra = []
  const table = a.table ? JSON.parse(fs.readFileSync(a.table, 'utf8')) : null
  for (let s = from; s < to; s += 10) for (const stake of (a.stakes || '10,20,30,40').split(',').map(Number)) for (const p of (a.players || BASE).split(','))
    jobs.push({ p, stake, from: s, to: Math.min(to, s + 10) })
  await Promise.all(Array.from({ length: +(a.jobs || 4) }, () => new Promise((ok, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { game: path.resolve(a.game || 'index.html'), tune: a.tune ? JSON.parse(a.tune) : null, table, mode } })
    const feed = () => w.postMessage(jobs.shift() || null)
    w.on('message', r => { rows.push(...r.rows); for (const x of r.extra) extra.push(x); feed() }); w.on('error', bad); w.on('exit', ok); feed()
  })))
  const cmp = (x, y) => { const p = x.split(','), q = y.split(','); return p[0].localeCompare(q[0]) || p[2] - q[2] || p[3] - q[3] }
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../lab-kit/reports'), name = a.name || 'rm'
  fs.writeFileSync(path.join(dir, name + '.csv'), COLS + '\n' + rows.sort(cmp).join('\n') + '\n')
  fs.writeFileSync(path.join(dir, name + (mode === 'train' ? '-pulls.csv' : '-forecast.csv')), (mode === 'train' ? 'stake,spin,lead,pot,held,paid' : 'player,spin,reel,pTrue,pBest,pUnknown') + '\n' + extra.join('\n') + '\n')
  console.log(rows.length + ' runs -> ' + name + '.csv, errors ' + rows.filter(r => !r.endsWith(',')).length)
}
