#!/usr/bin/env node
// Economy simulator: plays many runs with each bot and reports the payout numbers.
//   node lab/sim.mjs --runs 2000 --players passive,greedy --stakes 10,20,30 --target 1
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Engine, DEFAULT_GAME } from './engine.mjs'
import { PLAYERS, playRun } from './players.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const args = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(' ') || 'true'] }))
const runs = Number(args.runs || 1000)
const players = (args.players || 'passive,greedy').split(',')
const stakes = (args.stakes || '10,20,30').split(',').map(Number)
const targets = (args.target || '1').split(',').map(Number)
const seed0 = Number(args.seed || 1)
const maxSpins = Number(args.maxSpins || 30), giveUpAt = Number(args.giveUpAt || 40)
const game = args.game || DEFAULT_GAME
const TOKEN = 10 // credits per Moon token

const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-'
const q = (xs, p) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))] }

function summarize(recs) {
  const n = recs.length, stake = recs.reduce((t, r) => t + r.stake, 0)
  const prize = recs.reduce((t, r) => t + r.prize, 0), tokens = recs.reduce((t, r) => t + r.moonTokens, 0)
  const count = o => recs.filter(r => r.outcome === o).length
  const prizes = recs.map(r => r.prize)
  return {
    runs: n,
    rtp: prize / stake, rtpWithTokens: (prize + tokens * TOKEN) / stake,
    winRate: recs.filter(r => r.prize > 0).length / n,
    cashOut: count('Cash out') / n, bust: count('Bust') / n, fold: count('Fold') / n,
    ragnarokWin: count('Ragnarok win') / n, ragnarokLoss: count('Ragnarok loss') / n,
    lastCallWin: count('Last call win') / n, lastCallLoss: count('Last call loss') / n,
    belowStake: recs.filter(r => r.prize > 0 && r.prize < r.stake).length / n,
    timeout: count('Timeout') / n, errors: count('Error') / n,
    jackpot: recs.filter(r => r.jackpot).length / n, deathSeen: recs.filter(r => r.ragnarok).length / n,
    avgSpins: recs.reduce((t, r) => t + r.spins, 0) / n, avgMoves: recs.reduce((t, r) => t + r.moves, 0) / n,
    prizeMedian: q(prizes, 0.5), prizeP90: q(prizes, 0.9), prizeMax: Math.max(...prizes),
    tokensPerRun: tokens / n,
  }
}

const e = new Engine({ game })
const results = [], all = []
const t0 = Date.now()
for (const p of players) {
  const player = PLAYERS[p]
  if (!player) { console.error('Unknown player ' + p + '. Choose from ' + Object.keys(PLAYERS).join(', ')); process.exit(2) }
  for (const target of targets) for (const stake of stakes) {
    const recs = []
    for (let k = 0; k < runs; k++) {
      const rec = playRun(e, player, { stake, seed: seed0 + k, target, maxSpins, giveUpAt })
      delete rec.trace; delete rec.problems
      recs.push(rec)
    }
    const s = { player: p, stake, target, ...summarize(recs) }
    results.push(s); all.push(...recs.map(r => ({ ...r, target })))
    process.stderr.write(`  ${p} · stake ${stake} · target ×${target} · RTP ${(s.rtp * 100).toFixed(1)}%\n`)
  }
}
const secs = ((Date.now() - t0) / 1000).toFixed(1)

const head = ['Player', 'Stake', 'Target', 'Runs', 'Return', '+ Moon', 'Win', 'Bust', 'Fold', 'Ragnarok W/L', 'Last call W/L', 'Below stake', 'Jackpot', 'Spins', 'Moves', 'Prize p50/p90/max', 'Errors']
const rows = results.map(s => [s.player, s.stake, '×' + s.target, s.runs, pct(s.rtp, 1), pct(s.rtpWithTokens, 1), pct(s.winRate, 1), pct(s.bust, 1), pct(s.fold, 1),
  pct(s.ragnarokWin, 1) + ' / ' + pct(s.ragnarokLoss, 1), pct(s.lastCallWin, 1) + ' / ' + pct(s.lastCallLoss, 1), pct(s.belowStake, 1), pct(s.jackpot, 1), s.avgSpins.toFixed(1), s.avgMoves.toFixed(1),
  `${s.prizeMedian} / ${s.prizeP90} / ${s.prizeMax}`, pct(s.errors + s.timeout, 1)])
const md = [
  `# Tempting Fortune economy run`,
  ``,
  `Game v${e.version} · ${runs} runs per row · seeds ${seed0}–${seed0 + runs - 1} · ${secs}s · Moon token = ${TOKEN} credits`,
  ``,
  '| ' + head.join(' | ') + ' |', '| ' + head.map(() => '---').join(' | ') + ' |',
  ...rows.map(r => '| ' + r.join(' | ') + ' |'),
  ``,
  `**Return** is credits paid out ÷ credits staked (the house keeps the rest). **+ Moon** counts Moon tokens at ${TOKEN} credits.`,
  `**Fold** means the bot gave up after ${giveUpAt} spins without a win. **Last call** is the end of the final spin (v0.6.0 caps a run at 20 spins). **Below stake** is how often a cash-out paid back less than the stake. **Target** ×1 cashes out at the first chance with the Pot at least the stake; higher targets press on for a bigger Pot.`,
  ``,
  ...players.map(p => `- **${p}**: ${PLAYERS[p].about}`),
].join('\n')

console.log(md)
const out = path.join(here, '..', 'reports')
fs.mkdirSync(out, { recursive: true })
const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
fs.writeFileSync(path.join(out, `sim-${stamp}.md`), md + '\n')
fs.writeFileSync(path.join(out, `sim-${stamp}.json`), JSON.stringify({ version: e.version, runs, seed0, maxSpins, results }, null, 1))
fs.writeFileSync(path.join(out, `sim-${stamp}-runs.csv`), ['player,target,stake,seed,outcome,prize,spins,moves,moonTokens,jackpot,ragnarok,dead']
  .concat(all.map(r => [r.player, r.target, r.stake, r.seed, r.outcome, r.prize, r.spins, r.moves, r.moonTokens, r.jackpot, r.ragnarok, r.dead].join(','))).join('\n') + '\n')
console.error(`\nSaved reports/sim-${stamp}.md, .json and -runs.csv`)
