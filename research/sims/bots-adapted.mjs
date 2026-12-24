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
export function adapted(name) {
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
      rows.push([j.p, 1, j.stake, s, r.outcome, r.prize, r.spins, r.moves, r.moonTokens, 0, 0, 0, r.error ? 'error' : ''].join(','))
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
  fs.writeFileSync(f, 'player,target,stake,seed,outcome,prize,spins,moves,moonTokens,firstWinSpin,winSpins,closeSpins,error\n' + out.sort(cmp).join('\n') + '\n')
  console.log(out.length + ' runs -> ' + f)
}
