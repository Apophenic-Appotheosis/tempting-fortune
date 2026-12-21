#!/usr/bin/env node
// Bug hunter: plays random games, checks the rules after every move, and also
// checks that saving and reloading the page leaves the game unchanged.
// Every problem is saved with its seed and moves so it can be replayed exactly.
//   node lab/fuzz.mjs --runs 300
//   node lab/fuzz.mjs --replay reports/fuzz-XXXX.json --case 1
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Engine, DEFAULT_GAME, SCENARIOS } from './engine.mjs'
import { PLAYERS, playRun } from './players.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(' ') || 'true'] }))
const game = args.game || DEFAULT_GAME

// Group problems that differ only in card names or numbers.
const kind = msg => msg.replace(/ · .*$/, '').replace(/\d+/g, '#')

if (args.replay) {
  const report = JSON.parse(fs.readFileSync(args.replay, 'utf8'))
  const c = report.cases[Number(args.case || 1) - 1]
  if (!c) { console.error('No such case'); process.exit(2) }
  console.log(`Replaying case: ${c.problem}\n${c.setup ? 'setup ' + c.setup + ' · ' : ''}seed ${c.seed} · stake ${c.stake} · ${c.trace.length} moves\n`)
  const e = new Engine({ game })
  if (c.setup) e.startScenario(c.setup, c.seed); else e.newRun(c.stake, c.seed)
  c.trace.forEach((code, i) => {
    const before = e.status()
    let err = null
    try { e.exec(code) } catch (x) { err = x }
    const s = e.status(), probs = err ? [String(err.message)] : e.audit()
    const mark = i + 1 === c.step ? '  ◀ problem here' : ''
    console.log(`${String(i + 1).padStart(4)}  spin ${String(before.spin).padStart(2)}  Pot ${String(s.pot).padStart(4)}  Lot ${String(s.lot).padStart(4)}  ${code}${mark}`)
    if (probs.length) console.log('        ' + probs.join('\n        '))
    if (args.verbose || i + 1 === c.step) console.log('        events: ' + e.exec('g.events.join(" · ")'))
  })
  process.exit(0)
}

const runs = Number(args.runs || 300), seed0 = Number(args.seed || 1000), reloadEvery = Number(args.reloadEvery || 5)
const e = new Engine({ game })
const cases = new Map()
let steps = 0
const t0 = Date.now()

// Same random player as the simulator, with checks after every move.
const checker = {
  name: 'random+checks',
  next(eng, st, stake, o, r, mem) {
    mem.n = (mem.n || 0) + 1
    // Every few moves, compare the live game with a save-and-reload of it.
    if (st.live && mem.n % reloadEvery === 0) {
      const snap = eng.snapshot()
      const a = eng.status()
      eng.reloadFromSave()
      const b = eng.status(), extra = eng.audit()
      eng.restore(snap)
      const diff = ['pot', 'lot', 'win', 'jackpot'].filter(k => a[k] !== b[k]).map(k => `${k} ${a[k]}→${b[k]}`)
      if (diff.length) mem.reload = 'Reload changes the game · ' + diff.join(', ')
      else if (extra.length) mem.reload = 'Reload breaks a rule · ' + extra[0]
    }
    // Practice setups start rich, so keep playing them instead of cashing out at once.
    return PLAYERS.random.next(eng, st, stake, { ...o, target: mem.setup ? 50 : 1 + r.int(4) }, r, mem)
  },
}

for (let k = 0; k < runs; k++) {
  const seed = seed0 + k, stake = [10, 20, 30][k % 3]
  // Every other run starts from a practice setup so rare cards get exercised.
  const setup = k % 2 ? SCENARIOS[Math.floor(k / 2) % SCENARIOS.length] : null
  const mem = { setup }
  const rec = playRun(e, { ...checker, next: (eng, st, s, o, r) => checker.next(eng, st, s, o, r, mem) }, { stake, seed, audit: true, trace: true, setup })
  steps += rec.steps
  const found = []
  if (rec.error) found.push({ problem: 'Crash · ' + rec.error.message, step: rec.error.step, detail: rec.error.stack })
  for (const p of rec.problems) found.push({ problem: p.p, step: p.step })
  if (mem.reload) found.push({ problem: mem.reload, step: rec.steps })
  if (rec.outcome === 'Timeout') found.push({ problem: 'Run never ended · ' + rec.steps + ' moves', step: rec.steps })
  for (const f of found) {
    const key = kind(f.problem)
    const c = cases.get(key)
    if (c) { c.count++; if (f.step < c.step) Object.assign(c, { ...f, setup, seed, stake, trace: rec.trace.slice(0, f.step) }) }
    else cases.set(key, { ...f, key, count: 1, setup, seed, stake, trace: rec.trace.slice(0, f.step) })
  }
  if ((k + 1) % 50 === 0) process.stderr.write(`  ${k + 1}/${runs} runs · ${cases.size} kinds of problem\n`)
}

const list = [...cases.values()].sort((a, b) => b.count - a.count)
const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
const file = path.join(here, '..', 'reports', `fuzz-${stamp}.json`)
fs.mkdirSync(path.dirname(file), { recursive: true })
fs.writeFileSync(file, JSON.stringify({ version: e.version, runs, seed0, steps, cases: list }, null, 1))
console.log(`# Tempting Fortune bug hunt\n\nGame v${e.version} · ${runs} random runs · ${steps} moves · ${((Date.now() - t0) / 1000).toFixed(1)}s\n`)
if (!list.length) console.log('No problems found.')
else {
  console.log('| # | Problem | Runs hit | Shortest repro |\n| --- | --- | --- | --- |')
  list.forEach((c, i) => console.log(`| ${i + 1} | ${c.problem.replace(/\|/g, '/')} | ${c.count} | ${c.setup || 'stake ' + c.stake}, seed ${c.seed}, ${c.trace.length} moves |`))
  console.log(`\nReplay one: node lab/fuzz.mjs --replay ${path.relative(path.join(here, '..'), file).replace(/\\/g, '/')} --case 1`)
}
console.error(`Saved ${path.relative(path.join(here, '..'), file)}`)
process.exitCode = list.some(c => c.problem.startsWith('Crash')) ? 1 : 0
