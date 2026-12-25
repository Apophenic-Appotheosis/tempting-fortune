#!/usr/bin/env node
// Starting-shuffle study: how much of a run the deal decides, and what a trinket that only picks the deal is worth.
//   node research/sims/luck.mjs --name x --runs 1000 --seed 110001 --players simple,builder --stakes 10 [--game path] [--jobs 2]
//   --replays 40        play each starting deal 40 times with fresh later randomness (runs = number of deals)
//   --pick 3 --score F  deal 3 shuffles, keep the best by the score file F (JSON: {"weights":{feature:points}} per card code, see below)
//   --rejectBelow X --score F   redeal (up to 20 times) while the score is below X
// The game file is never changed. Only start() decides the deal; the later random stream is reseeded, so deal and play are separate.
// CSV: player,stake,seed,replay,prize,base,win,spins,outcome,score,layout
//   base = prize without the Fortune card's 250. layout = 78 hex digits, one a card (suits 0-3 ranks 1-14, then Majors 0-21): reel*4 + inverted*2 + hidden.
// Score weights: "s:r:u" upright, "s:r:v" inverted, "s:r:h" hidden, "s:r:in" on reel 2 or 3 (r=1-14, Majors s=4 r=0-21).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { Engine, DEFAULT_GAME } from '../../lab-kit/lab/engine.mjs'
import { PLAYERS, playRun } from '../../lab-kit/lab/players.mjs'
import { RESEARCH_BOTS } from './bots.mjs'

const mix = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); return (h ^ (h >>> 13)) >>> 0 }
const LAYOUT = `(()=>{let a=Array(78).fill('0');g.reels.forEach((r,i)=>r.forEach(c=>a[c.s<4?c.s*14+c.r-1:56+c.r]=(i*4+c.inv*2+c.hidden*1).toString(16)));return a.join('')})()`
const keyOf = i => i < 56 ? (i / 14 | 0) + ':' + (i % 14 + 1) : '4:' + (i - 56)
export function scoreLayout(l, w) {
  let t = 0
  for (let i = 0; i < 78; i++) { const x = parseInt(l[i], 16), k = keyOf(i), reel = x >> 2; t += (x & 1 ? w[k + ':h'] || 0 : x & 2 ? w[k + ':v'] || 0 : w[k + ':u'] || 0) + (reel === 1 || reel === 2 ? w[k + ':in'] || 0 : 0) }
  return t
}
class LuckEngine extends Engine {
  newRun(stake, seed) {
    const o = this.opt, deal = s => { super.newRun(stake, s); return this.exec(LAYOUT) }
    let best = null, score = 0, dealSeed = seed
    if (o.weights) {
      const tries = o.pick || 20
      for (let k = 0; k < tries; k++) {
        const s = k ? mix(seed, 1000 + k) : seed, v = scoreLayout(deal(s), o.weights)
        if (best === null || v > score) { best = s; score = v }
        if (!o.pick && v >= o.rejectBelow) break
      }
      dealSeed = best
    }
    this.layout = deal(dealSeed); this.score = score
    this.rng.state = mix(seed, 1 + this.replay)
    return this.status()
  }
}
if (!isMainThread) {
  const { game, tune, opt } = workerData, e = new LuckEngine({ game, tune }); e.opt = opt
  parentPort.on('message', j => {
    if (!j) return process.exit(0)
    const rows = []
    for (let seed = j.from; seed < j.to; seed++) for (let k = 0; k < opt.replays; k++) {
      e.replay = k
      const r = playRun(e, RESEARCH_BOTS[j.player] || PLAYERS[j.player], { stake: j.stake, seed })
      const note = e.exec('note'), hit = /Fortune card: [^·]*· \d+ \+ 250/.test(note)
      rows.push([j.player, j.stake, seed, k, r.prize, r.prize - (hit ? 250 : 0), +(r.prize - (hit ? 250 : 0) > j.stake), r.spins, r.error ? 'Error' : r.outcome, e.score.toFixed(4), e.layout].join(','))
    }
    parentPort.postMessage(rows)
  })
} else {
  const a = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(' ') || 'true'] }))
  const game = a.game ? path.resolve(a.game) : DEFAULT_GAME, runs = +(a.runs || 1000), seed0 = +(a.seed || 110001), t0 = Date.now()
  const opt = { replays: +(a.replays || 1), pick: +(a.pick || 0), rejectBelow: a.rejectBelow != null ? +a.rejectBelow : -Infinity, weights: a.score ? JSON.parse(fs.readFileSync(a.score, 'utf8')).weights : null }
  const jobs = []
  for (const player of (a.players || 'simple').split(',')) for (const stake of (a.stakes || '10').split(',').map(Number))
    for (let s = seed0; s < seed0 + runs; s += 10) jobs.push({ player, stake, from: s, to: Math.min(s + 10, seed0 + runs) })
  const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '../../lab-kit/reports', (a.name || 'luck') + '.csv')
  const rows = []
  await Promise.all(Array.from({ length: +(a.jobs || 2) }, () => new Promise((ok, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { game, tune: a.tune ? JSON.parse(a.tune) : null, opt } })
    const feed = () => w.postMessage(jobs.shift() || null)
    w.on('message', r => { rows.push(...r); feed() }); w.on('error', bad); w.on('exit', ok); feed()
  })))
  rows.sort((x, y) => { const p = x.split(','), q = y.split(','); return p[0].localeCompare(q[0]) || p[1] - q[1] || p[2] - q[2] || p[3] - q[3] })
  fs.writeFileSync(out, 'player,stake,seed,replay,prize,base,win,spins,outcome,score,layout\n' + rows.join('\n') + '\n')
  console.log(`${rows.length} runs, ${rows.filter(r => r.includes(',Error,')).length} errors, ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${out}`)
}
