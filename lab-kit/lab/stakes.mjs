#!/usr/bin/env node
// Stake idea study: tries proposed stake perks without changing the game.
// Each idea is game code run right after the stake is placed (or a lab-only
// patch, for the champion multiplier), then the bots play it out.
//   node lab/stakes.mjs --runs 300 --players random,greedy
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Engine, DEFAULT_GAME } from './engine.mjs'
import { PLAYERS, playRun } from './players.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(' ') || 'true'] }))
const runs = Number(args.runs || 300), seed0 = Number(args.seed || 1)
const players = (args.players || 'random,greedy').split(',')
const game = args.game || DEFAULT_GAME

// Perks as game code. A card is taken from the reels at random with the game's own seeded rand.
const MINOR = "(()=>{let a=g.reels.flat().filter(c=>c.s<4);callCard(a[rand(a.length)],'hand',0)})()"
const MAJOR = "(()=>{let a=g.reels.flat().filter(c=>c.s===4);callCard(a[rand(a.length)],'hand',0)})()"
const SLOT5 = 'g.hand.push(null)'
const lotTimes = k => `if(!globalThis.__lot){globalThis.__lot=lot;lot=function(){return __lot()*${k}}}`

const IDEAS = [
  { group: 'Today (optional bigger stake, no perk)', rows: [[10, null], [20, null], [30, null]] },
  { group: 'Idea 1 · s20 starts with a minor, s30 with a major', rows: [[20, MINOR], [30, MAJOR]] },
  { group: 'Idea 2 · 5th spread slot', rows: [[10, SLOT5], [20, SLOT5], [30, SLOT5]] },
  { group: 'Shop combo · s30 = 5th slot + a major', rows: [[30, SLOT5 + ';' + MAJOR]] },
  { group: 'Champion bracket · stake 100, Lot multiplied (lab patch)', rows: [[100, null], [100, null, 2], [100, null, 3]] },
]

const pct = x => (100 * x).toFixed(1) + '%'
const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))] }
function summarize(recs) {
  const n = recs.length, staked = recs.reduce((t, r) => t + r.stake, 0), paid = recs.reduce((t, r) => t + r.prize, 0)
  const wins = recs.filter(r => r.prize > r.stake)
  return {
    rtp: paid / staked, netWin: wins.length / n,
    avgWinX: wins.length ? wins.reduce((t, r) => t + r.prize / r.stake, 0) / wins.length : 0,
    smash: recs.filter(r => r.prize >= 20 * r.stake).length / n,
    p99: q(recs.map(r => r.prize), 0.99), max: Math.max(...recs.map(r => r.prize)),
    bust: recs.filter(r => r.outcome === 'Bust').length / n,
    tokens: recs.reduce((t, r) => t + r.moonTokens, 0) / n,
    spins: recs.reduce((t, r) => t + r.spins, 0) / n,
    errors: recs.filter(r => r.outcome === 'Error' || r.outcome === 'Timeout').length / n,
  }
}

const t0 = Date.now(), lines = [], data = []
let version = ''
for (const idea of IDEAS) {
  lines.push(`### ${idea.group}`, '', '| Bot | Stake | Perk | Return | Net win | Avg win | ≥20× | p99 / max prize | Bust | Tokens/run | Spins |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
  for (const [stake, perk, mult] of idea.rows) for (const p of players) {
    const e = new Engine({ game }) // fresh game per row so lab patches never leak
    version = e.version
    if (mult) e.exec(lotTimes(mult))
    const recs = []
    for (let k = 0; k < runs; k++) recs.push(playRun(e, PLAYERS[p], { stake, seed: seed0 + k, after: perk }))
    const s = summarize(recs)
    const label = mult ? `Lot ×${mult}` : perk === null ? 'none' : perk === MINOR ? 'minor' : perk === MAJOR ? 'major' : perk === SLOT5 ? '5th slot' : '5th slot + major'
    data.push({ group: idea.group, stake, perk: label, player: p, ...s })
    lines.push(`| ${p} | ${stake} | ${label} | ${pct(s.rtp)} | ${pct(s.netWin)} | ${s.avgWinX ? s.avgWinX.toFixed(1) + '×' : '-'} | ${pct(s.smash)} | ${s.p99} / ${s.max} | ${pct(s.bust)} | ${s.tokens.toFixed(1)} | ${s.spins.toFixed(1)} |`)
    process.stderr.write(`  ${idea.group.slice(0, 30)} · ${p} · ${stake} · ${label} · return ${pct(s.rtp)} · win ${pct(s.netWin)}\n`)
  }
  lines.push('')
}
const md = [
  `# Stake idea study`, '',
  `Game v${version} · ${runs} runs per row · seeds ${seed0}–${seed0 + runs - 1} · ${((Date.now() - t0) / 1000).toFixed(0)}s`, '',
  `Targets: win about 1 run in 3, a typical win about 2.5× the stake, a slow drain (return a little under 100%), and a smash (20× or more) once in a while.`, '',
  `**Return** = prize money ÷ stakes. **Net win** = prize above the stake. **Avg win** = average prize of net wins as a multiple of the stake. **≥20×** = smash wins.`,
  `Bots: **random** stands in for a casual player, **greedy** for a skilled one. Perk cards are drawn at random; a player who picks their card would do better.`, '',
  ...lines,
].join('\n')
console.log(md)
const out = path.join(here, '..', 'reports'); fs.mkdirSync(out, { recursive: true })
const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
fs.writeFileSync(path.join(out, `stakes-${stamp}.md`), md + '\n')
fs.writeFileSync(path.join(out, `stakes-${stamp}.json`), JSON.stringify({ version, runs, seed0, data }, null, 1))
console.error(`Saved reports/stakes-${stamp}.md and .json`)
