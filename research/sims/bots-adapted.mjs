#!/usr/bin/env node
// Bots that adapt to the skill-gap rule variants, plus a small runner (batch.mjs only knows bots.mjs).
//   node research/sims/bots-adapted.mjs --game lab-kit/reports/variants/<v>.html --players patient3-0,simpleride --stakes 10,20,30 --runs 200 --seed 30001 --jobs 2 --name x
// patientH-R : builder that values kept cards as they will stand H spins from now (the Devil grows),
//              and after a win keeps spinning while kept cards beat the Pot by more than R ("m8" = -8, "x" = cash at once).
// simpleride : the casual 'simple' rule, except it keeps spinning while kept cards beat the Pot or the Pot is below the stake.
// All of them refuse to cash out below the stake while spins remain, as builder does.
// Fair: no planning with hidden cards or tickets, and trial moves run on a scrambled random stream.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { Engine, prizeOf } from '../../lab-kit/lab/engine.mjs'
import { playRun } from '../../lab-kit/lab/players.mjs'
import { simple } from './bots.mjs'

const SPIN = 'go()', CASH = 'cash()'
const KEPT = '(g.live ? lot() - (jackpot() || suspended(19) ? 0 : score(g.draw)) : 0)'
const later = h => h ? `(()=>{let s=g.spin;g.spin+=${h};let k=${KEPT};g.spin=s;return k})()` : KEPT
const UNKNOWN = /'Reveal'|^scratch\(/

export function patient(h, ride) {
  const measure = (e, s) => s.live ? e.exec(later(h)) - s.pot + 0.01 * (s.lot - s.pot) : prizeOf(s.note) > 0 ? 1e6 : -1e6
  return {
    name: `patient${h}-${ride == null ? 'x' : ride}`,
    next(e, st, stake, o, r, mem) {
      if (st.spin !== mem.spin) { mem.spin = st.spin; mem.used = 0 }
      const more = () => !st.jammed && !st.jackpot && (st.pot < stake || ride != null && e.exec(KEPT) - st.pot > ride)
      if (!st.choice && st.win && !st.jammed && !more()) return CASH
      const snap = e.snapshot(), fin = st.jammed
      let best = null, top = fin ? st.lot - st.pot : measure(e, st), win = null
      if (mem.used < 8) for (const m of e.legalActions().filter(m => m !== CASH && m !== SPIN && !UNKNOWN.test(m))) {
        let v
        try {
          e.rng.state = (snap.rng ^ (0x9e3779b9 + r.int(1e9))) >>> 0
          e.exec(m)
          const s = e.status()
          v = fin && s.live ? s.lot - s.pot : measure(e, s)
          if (!st.win && s.live && s.win && !s.choice && (!win || s.pot > win.pot)) win = { m, pot: s.pot }
        } catch { v = -1e9 }
        e.restore(snap)
        if (v > top + 1e-9) { top = v; best = m }
      }
      if (win && ride == null && win.pot >= stake) { mem.used++; return win.m }
      if (st.choice) return best || 'g.choice=false;render()'
      if (best) { mem.used++; return best }
      return st.jammed ? CASH : SPIN
    },
  }
}
export const simpleride = {
  name: 'simpleride',
  next(e, st, stake, ...rest) {
    const ride = st.win && !st.jammed && !st.choice && !st.jackpot && (st.pot < stake || e.exec(KEPT) > st.pot)
    return simple.next(e, ride ? { ...st, win: false } : st, stake, ...rest)
  },
}
// Smash chasers for the big-win variants (research/sims/variants/big-*.patch). They read only published rules (TUNE).
// chasedraw   : farms the Fortune card: builder that cashes at the first Pot above the stake, never at a tie.
// chasesimple : the casual rule with the same stop, to farm it without skill.
// chaseN      : hunts the card combination (comboPairs or cel): values each target card it keeps at 200 points and
//               spins on until the combination is complete. Without N or more targets kept, it cashes at the first net win.
//               chase0 never settles for less before the lever jams.
const TARGETS = `(()=>{let up=r=>g.hand.some(c=>ma(c,r)&&!c.inv),kept=[...g.hand,...g.hang]
  if(TUNE.combo)return Math.max(0,...TUNE.comboPairs.map(p=>p.filter(up).length))
  if(TUNE.cel)return [17,18,19,21].filter(r=>kept.some(c=>ma(c,r))).length
  return 0})()`
const DONE = "g.live&&!!(jackpot()||TUNE.combo&&combo())"
const netWinOnly = bot => ({ next: (e, st, stake, ...rest) => bot.next(e, st.win && !st.jammed && st.pot <= stake && !st.jackpot ? { ...st, win: false } : st, stake, ...rest) })
export const chasedraw = { ...netWinOnly(patient(0, null)), name: 'chasedraw' }
export const chasesimple = { ...netWinOnly(simple), name: 'chasesimple' }
// chasehold   : chase1 that, once the pair is complete, keeps spinning to the last spin of the round (the Devil can only flip
//               when a round turns), for rules where the pair pays the Lot or frees the Pot. chasehold20 rides to the jam.
export function chaser(need, hold = 0) {
  const stay = (e, st) => hold && !st.jammed && !st.jackpot && e.exec(DONE) && (hold === 20 || st.spin % 4 !== 0)
  return {
    name: 'chase' + need,
    next(e, st, stake, o, r, mem) {
      if (st.spin !== mem.spin) { mem.spin = st.spin; mem.used = 0 }
      if (st.win && !st.choice && !stay(e, st) && (st.jammed || e.exec(DONE) || need && st.pot > stake && e.exec(TARGETS) < need)) return CASH
      const worth = s => !s.live ? (prizeOf(s.note) > 0 ? 1e6 : -1e6) : (e.exec(DONE) && s.win ? 1e5 : 0) + 200 * e.exec(TARGETS) + e.exec(KEPT) - s.pot + 0.01 * (s.lot - s.pot)
      const snap = e.snapshot()
      let best = null, top = worth(st)
      if (mem.used < 8) for (const m of e.legalActions().filter(m => m !== CASH && m !== SPIN && !UNKNOWN.test(m))) {
        let v
        try { e.rng.state = (snap.rng ^ (0x9e3779b9 + r.int(1e9))) >>> 0; e.exec(m); v = worth(e.status()) } catch { v = -1e9 }
        e.restore(snap)
        if (v > top + 1e-9) { top = v; best = m }
      }
      if (st.choice) return best || 'g.choice=false;render()'
      if (best) { mem.used++; return best }
      return st.jammed ? CASH : SPIN
    },
  }
}
// ablH-R:tag  : ablation bots for "what does a skilled player exploit?". abl0-x is builder, abl6-m15 is patient6-m15, each with ONE habit removed.
//   max1..max3 never holds more than N spread cards by choice; noswap never takes a card out of the spread; nohang never hangs a card;
//   noturn never turns a card face; now judges only this spin's Lot - Pot (no thought for kept cards); onlypull may only pull;
//   noc4, noc15, ... never moves that Major into the spread or Gallows; nopent/nosw/nowa/nocu the same for a suit; noq for Queens; noace for Aces.
//   reveal turns every hidden drawn or kept card up first (an added habit, not a removed one). Tags join with "+".
const HELD = `({hand:g.hand.filter(Boolean).map(c=>[c.id,c.hidden?9:c.s,c.r]),hang:g.hang.filter(Boolean).map(c=>[c.id,c.hidden?9:c.s,c.r])})`
const SUIT = { nosw: 0, nowa: 1, nocu: 2, nopent: 3 }
function blocker(tags) {
  const rules = tags.map(t => {
    if (/^max\d$/.test(t)) return (a, b) => b.hand.length > a.hand.length && b.hand.length > +t[3]
    if (t === 'noswap') return (a, b) => a.hand.some(c => !b.hand.some(x => x[0] === c[0]))
    if (t === 'nohang') return (a, b) => b.hang.some(c => !a.hang.some(x => x[0] === c[0]))
    if (t === 'noturn') return (a, b, m) => /'(Turn|Use)'|chooseHudu/.test(m)
    if (t === 'onlypull') return (a, b, m) => !/'Pull'/.test(m) && !/choice|prompt/.test(m)
    const card = /^noc\d+$/.test(t) ? c => c[1] === 4 && c[2] === +t.slice(3) : t in SUIT ? c => c[1] === SUIT[t] : t === 'noq' ? c => c[1] < 4 && c[2] === 13 : t === 'noace' ? c => c[1] < 4 && c[2] === 14 : null
    return card && ((a, b) => [...b.hand, ...b.hang].some(c => card(c) && ![...a.hand, ...a.hang].some(x => x[0] === c[0])))
  }).filter(Boolean)
  return rules.length ? (a, b, m) => rules.some(f => f(a, b, m)) : null
}
// Coin rules: payouts are whole coins, so bots read the payout, not the Pot. coinPaid is defined by research/sims/variants/coins.patch.
const PAID = '(g.live?(typeof coinPaid==="function"?coinPaid():g.pot):0)'
// Shared one-move planner. stop(e, st, stake) says whether to take the offer now. good(paid, stake) says which wins are worth a move.
function planner({ name, h = 0, tags = [], stop, good }) {
  const moon = tags.includes('moon'), block = blocker(tags), now = tags.includes('now'), reveal = tags.includes('reveal')
  const shield = tags.includes('shield'), dodge = tags.includes('dodge')
  const measure = (e, s) => !s.live ? (prizeOf(s.note) > 0 ? 1e6 : -1e6) : (moon ? 20 * s.earned + (e.exec(MOONLEFT) ? 200 : 0) : 0) + base(e, s)
    + (shield && s.win ? 8 : 0) + (dodge && !s.win && !s.jammed && e.exec(KEPT) - s.pot > 3 ? 30 : 0)
  const base = (e, s) => now ? s.lot - s.pot : e.exec(later(h)) - s.pot + 0.01 * (s.lot - s.pot)
  return {
    name,
    next(e, st, stake, o, r, mem) {
      if (st.spin !== mem.spin) { mem.spin = st.spin; mem.used = 0 }
      if (!st.choice && st.win && !st.jammed && stop(e, st, stake)) return CASH
      const all = e.legalActions()
      if (reveal && !st.choice) { const m = all.find(m => /^pick\('(draw|hand)'.*'Reveal'/.test(m)); if (m) return m }
      const snap = e.snapshot(), fin = st.jammed, a = block && e.exec(HELD)
      let best = null, top = fin ? st.lot - st.pot : measure(e, st), win = null
      if (mem.used < 8) for (const m of all.filter(m => m !== CASH && m !== SPIN && !UNKNOWN.test(m))) {
        let v
        try {
          e.rng.state = (snap.rng ^ (0x9e3779b9 + r.int(1e9))) >>> 0
          e.exec(m)
          const s = e.status()
          if (block && s.live && block(a, e.exec(HELD), m)) { e.restore(snap); continue }
          v = fin && s.live ? s.lot - s.pot : measure(e, s)
          if (good && !st.win && s.live && s.win && !s.choice && good(e.exec(PAID), stake) && (!win || s.pot > win.pot)) win = { m, pot: s.pot }
        } catch { v = -1e9 }
        e.restore(snap)
        if (v > top + 1e-9) { top = v; best = m }
      }
      if (win) { mem.used++; return win.m }
      if (st.choice) return best || 'g.choice=false;render()'
      if (best) { mem.used++; return best }
      return st.jammed ? CASH : SPIN
    },
  }
}
const num = x => x === 'x' ? null : Number(x.replace('m', '-'))
// Points the Pot may gain in one spin. Builds without a growth limit (v0.7.4 on): a whole coin is always in reach.
const REACH = '(typeof baseCap==="function"?baseCap(g.stake):TUNE.potCap??10)'
function ablation(name) {
  const m = name.match(/^abl(\d+)-(x|m?\d+)(?::([\w+]+))?$/)
  if (!m) return null
  const ride = num(m[2])
  return planner({ name, h: +m[1], tags: (m[3] || '').split('+').filter(Boolean),
    stop: (e, st, stake) => st.jackpot || !(st.pot < stake || ride != null && e.exec(KEPT) - st.pot > ride),
    good: ride == null ? (paid, stake) => paid >= stake : null })
}
// Coin bots (research/sims/variants/coins.patch). A payout that rounds down to the stake is a break-even, not a profit.
//   coinsimple : the casual rule; spins on at a break-even, cashes at the first real profit. coinfirst: same cards, takes the first offer of any size.
//   coinH-B-N-W[:tags] : builder/patient. At a break-even it spins on while kept cards lead the Pot by more than B. In profit it spins on only
//                when the next coin is one spin away and the lead is over N, or the lead is over W. "x" = never spin on there.
//   For coins4 (the Pot limit holds only on spins pulled with a cash-out on offer): tag shield likes ending a spin with an offer lit, to keep the limit on;
//                tag dodge does the opposite: when kept cards lead, it tries to hide the offer so the Pot grows freely and pays more.
//   tag moon: hangs the Moon when it can and waits for it to finish paying tokens before cashing out. tag farmN: also turns wins down until spin N while the Moon has paid nothing.
const MOONLEFT = '(()=>{let m=g.live&&suspended(18);return !!m&&!m.copy&&(m.phase||0)<3&&(g.earned||0)<MOON_RUN_CAP})()'
export const coinsimple = { name: 'coinsimple', next: (e, st, stake, ...rest) => simple.next(e, st.win && !st.jammed && !st.jackpot && e.exec(PAID) <= stake ? { ...st, win: false } : st, stake, ...rest) }
export const coinfirst = { name: 'coinfirst', next: (...a) => simple.next(...a) }
function coinpro(name) {
  const m = name.match(/^coin(\d+)-(x|m?\d+)-(x|m?\d+)-(x|m?\d+)(?::([\w+]+))?$/)
  if (!m) return null
  const [be, near, wide] = [m[2], m[3], m[4]].map(num), tags = (m[5] || '').split('+').filter(Boolean)
  const farm = +(tags.find(t => /^farm\d+$/.test(t)) || 'farm0').slice(4), moon = tags.includes('moon')
  return planner({ name, h: +m[1], tags,
    stop: (e, st, stake) => {
      if (st.jackpot) return true
      if (moon && st.spin < 19 && e.exec(MOONLEFT) || !st.earned && st.spin < farm) return false
      const lead = e.exec(KEPT) - st.pot, paid = e.exec(PAID)
      if (paid < stake) return false
      if (paid === stake) return be == null || lead <= be
      return !(wide != null && lead > wide || near != null && lead > near && 10 - st.pot % 10 <= e.exec(REACH))
    },
    good: (paid, stake) => be == null ? paid >= stake : paid > stake })
}
export function adapted(name) {
  if (name.startsWith('abl')) return ablation(name)
  if (name === 'coinsimple') return coinsimple
  if (name === 'coinfirst') return coinfirst
  if (/^coin\d/.test(name)) return coinpro(name)
  if (name === 'simple') return simple
  if (name === 'simpleride') return simpleride
  if (name === 'chasedraw') return chasedraw
  if (name === 'chasesimple') return chasesimple
  if (name === 'chasehold') return chaser(1, 4)
  if (name === 'chasehold20') return chaser(1, 20)
  if (/^chase\d$/.test(name)) return chaser(+name[5])
  const m = name.match(/^patient(\d+)-(x|m?\d+)$/)
  return m ? patient(+m[1], m[2] === 'x' ? null : Number(m[2].replace('m', '-'))) : null
}

if (!isMainThread) {
  const { game, tune } = workerData, e = new Engine({ game, tune })
  parentPort.on('message', j => {
    if (!j) return process.exit(0)
    const rows = []
    for (let s = j.from; s < j.to; s++) {
      const r = playRun(e, adapted(j.p), { stake: j.stake, seed: s })
      rows.push([j.p, 1, j.stake, s, r.outcome, r.prize, r.spins, r.moves, r.moonTokens, 10 * e.exec('g.fortune?.coins || 0'), e.exec('g.pot'), 0, r.error ? 'error' : ''].join(','))
    }
    parentPort.postMessage(rows)
  })
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = {}
  for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].slice(2)] = process.argv[i + 1]
  const from = +(a.seed || 1), to = from + +(a.runs || 200), jobs = [], out = []
  for (const p of a.players.split(',')) {
    if (!adapted(p)) { console.error('Unknown player ' + p); process.exit(2) }
    for (const stake of (a.stakes || '10,20,30').split(',').map(Number))
      for (let s = from; s < to; s += 25) jobs.push({ p, stake, from: s, to: Math.min(to, s + 25) })
  }
  await Promise.all(Array.from({ length: +(a.jobs || 2) }, () => new Promise((ok, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { game: path.resolve(a.game), tune: a.tune ? JSON.parse(a.tune) : null } })
    const feed = () => w.postMessage(jobs.shift() || null)
    w.on('message', r => { out.push(...r); feed() }); w.on('error', bad); w.on('exit', ok); feed()
  })))
  const cmp = (x, y) => { const p = x.split(','), q = y.split(','); return p[0].localeCompare(q[0]) || p[2] - q[2] || p[3] - q[3] }
  const f = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../lab-kit/reports', (a.name || 'adapted') + '.csv')
  fs.writeFileSync(f, 'player,target,stake,seed,outcome,prize,spins,moves,moonTokens,drawPoints,endPot,closeSpins,error\n' + out.sort(cmp).join('\n') + '\n')
  console.log(out.length + ' runs -> ' + f)
}
