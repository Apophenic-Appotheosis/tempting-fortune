#!/usr/bin/env node
// Runs many lab games in parallel and writes one CSV with extra per-run detail.
//   node research/sims/batch.mjs --name baseline --runs 1000 --players passive,random,greedy --stakes 10,20,30
//   node research/sims/batch.mjs --name s1-minor --stakes 20 --players simple,builder --perk minor
// Options: --perk minor|major|slot5|slot5+major (stake ideas, applied right after the stake is paid) --target 1,2 --seed 1 --jobs 3 --game path --tune JSON (no "--" inside) --out dir
// Output: lab-kit/reports/<name>.csv (gitignored) and <name>.json with the settings. Read it with stats.py.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { Engine, DEFAULT_GAME } from '../../lab-kit/lab/engine.mjs'
import { PLAYERS, playRun } from '../../lab-kit/lab/players.mjs'
import { RESEARCH_BOTS, makeRider } from './bots.mjs'

const card = test => `(()=>{let a=g.reels.flat().filter(c=>${test});callCard(a[rand(a.length)],'hand',0)})()`
const PERKS = { minor: card('c.s<4'), major: card('c.s===4'), slot5: 'g.hand.push(null)' }
const perkCode = p => p ? p.split('+').map(x => PERKS[x]).join(';') : null

const COLS = ['player', 'target', 'stake', 'seed', 'outcome', 'prize', 'spins', 'moves', 'moonTokens', 'jackpot', 'ragnarok', 'devilEmperor',
  'firstWinSpin', 'winSpins', 'closeSpins', 'maxPot', 'endPot', 'endLot', 'potUpSpins', 'error']

// Records Lot and Pot at the end of each spin's management, without touching the lab code.
class TracingEngine extends Engine {
  status() { const s = super.status(); if (this.log && s.live) this.log[s.spin] = { pot: s.pot, lot: s.lot, win: s.win }; return s }
}
const botFor = p => PLAYERS[p] || RESEARCH_BOTS[p] || (/^rider-?\d+$/.test(p) ? makeRider(Number(p.slice(5))) : null)

if (!isMainThread) {
  const { game, tune, perk } = workerData
  const e = new TracingEngine({ game, tune })
  parentPort.on('message', job => {
    if (!job) return process.exit(0)
    const rows = []
    for (let seed = job.from; seed < job.to; seed++) {
      e.log = []
      const r = playRun(e, botFor(job.player), { stake: job.stake, seed, target: job.target, after: perkCode(perk) })
      const log = e.log.filter(Boolean), last = log.at(-1) || {}
      const played = e.log.slice(1).filter(Boolean)
      rows.push([job.player, job.target, job.stake, seed, r.outcome, r.prize, r.spins, r.moves, r.moonTokens, r.jackpot, r.ragnarok, r.devilEmperor,
        e.log.findIndex((x, i) => i && x && x.win), played.filter(x => x.win).length,
        played.filter(x => !x.win && x.pot - x.lot <= 5).length,
        Math.max(job.stake, ...log.map(x => x.pot)), last.pot ?? '', last.lot ?? '',
        e.log.filter((x, i) => i && x && e.log[i - 1] && x.pot > e.log[i - 1].pot).length, r.error ? JSON.stringify(r.error.message).replace(/,/g, ';') : ''].join(','))
    }
    parentPort.postMessage(rows)
  })
} else {
  const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(' ') || 'true'] }))
  const list = (v, d) => (v || d).split(',')
  const runs = Number(args.runs || 1000), seed0 = Number(args.seed || 1), jobsN = Number(args.jobs || Math.max(1, os.cpus().length - 1))
  const players = list(args.players, 'passive,random,greedy'), stakes = list(args.stakes, '10,20,30').map(Number), targets = list(args.target, '1').map(Number)
  for (const p of players) if (!botFor(p)) { console.error('Unknown player ' + p); process.exit(2) }
  const game = args.game ? path.resolve(args.game) : DEFAULT_GAME, tune = args.tune ? JSON.parse(args.tune) : null
  if (args.perk && args.perk.split('+').some(x => !PERKS[x])) { console.error('Unknown perk ' + args.perk); process.exit(2) }
  const jobs = []
  for (const player of players) for (const target of targets) for (const stake of stakes)
    for (let a = seed0; a < seed0 + runs; a += 25) jobs.push({ player, target, stake, from: a, to: Math.min(a + 25, seed0 + runs) })
  const total = jobs.length, rows = [], t0 = Date.now()
  await Promise.all(Array.from({ length: Math.min(jobsN, total) }, () => new Promise((ok, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { game, tune, perk: args.perk } })
    const feed = () => { const j = jobs.shift(); w.postMessage(j || null) }
    w.on('message', r => { rows.push(...r); feed() }); w.on('error', bad); w.on('exit', ok); feed()
  })))
  const key = r => { const c = r.split(','); return [players.indexOf(c[0]), +c[1], +c[2], +c[3]] }
  rows.sort((a, b) => { const x = key(a), y = key(b); for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0 })
  const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(args.out || path.join(here, '..', '..', 'lab-kit', 'reports'))
  fs.mkdirSync(out, { recursive: true })
  const name = args.name || 'batch'
  fs.writeFileSync(path.join(out, name + '.csv'), COLS.join(',') + '\n' + rows.join('\n') + '\n')
  fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ version: new Engine({ game }).version, game, runs, seed0, players, stakes, targets, tune, perk: args.perk || null, seconds: (Date.now() - t0) / 1000 }, null, 1))
  console.log(`${rows.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${path.join(out, name + '.csv')}`)
}
