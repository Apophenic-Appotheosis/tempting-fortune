#!/usr/bin/env node
// Prints one run spin by spin, to explain a big win or a strange result.
//   node research/sims/trace.mjs rider0 10 230      (player, stake, seed)
//   node research/sims/trace.mjs --cards builder 10 300    which cards sit in the spread or Gallows when runs win
import { Engine } from '../../lab-kit/lab/engine.mjs'
import { PLAYERS, playRun } from '../../lab-kit/lab/players.mjs'
import { RESEARCH_BOTS, makeRider } from './bots.mjs'
const bot = p => PLAYERS[p] || RESEARCH_BOTS[p] || makeRider(Number(p.replace('rider', '')))
const BOARD = "g.hand.concat(g.hang).map((c,i)=>c&&active(c)?(i<g.hand.length?'S:':'G:')+name(c)+(c.inv?'↓':'↑')+value(c):null).filter(Boolean)"
class T extends Engine { status() { const s = super.status(); if (this.log && s.live) this.log[s.spin] = { ...s, board: this.exec(BOARD).join(', ') }; return s } }
const a = process.argv.slice(2)
if (a[0] !== '--cards') {
  const e = new T(); e.log = []
  const r = playRun(e, bot(a[0]), { stake: +a[1], seed: +a[2] })
  e.log.forEach((s, i) => s && console.log(`spin ${i} · Pot ${s.pot} · Lot ${s.lot}${s.win ? ' · can cash' : ''} · ${s.board}`))
  console.log(r.outcome, r.prize)
} else {
  const [, p, stake, runs] = a, e = new T(), n = {}, prize = {}, seen = {}
  let wins = 0
  for (let seed = 1; seed <= +runs; seed++) {
    e.log = []; const r = playRun(e, bot(p), { stake: +stake, seed }), last = e.log.filter(Boolean).at(-1); if (!last) continue
    const won = r.prize > +stake; wins += won
    for (const c of new Set(last.board.split(', ').filter(Boolean).map(x => x.replace(/-?\d+$/, '').replace(/^([SG]:)(?:Ace|\d+|Page|Knight|Queen|King) /, '$1suit ')))) {
      seen[c] = (seen[c] || 0) + 1; if (won) { n[c] = (n[c] || 0) + 1; prize[c] = (prize[c] || 0) + r.prize } }
  }
  console.log(`${p} · stake ${stake} · ${runs} runs · ${wins} net wins\n| Card on the board at the end | Runs | Net win | Avg prize when won |\n| --- | --- | --- | --- |`)
  Object.keys(seen).filter(c => seen[c] >= 8).sort((x, y) => (n[y] || 0) / seen[y] - (n[x] || 0) / seen[x]).forEach(c => console.log(`| ${c} | ${seen[c]} | ${Math.round(100 * (n[c] || 0) / seen[c])}% | ${n[c] ? Math.round(prize[c] / n[c]) : '-'} |`))
}
