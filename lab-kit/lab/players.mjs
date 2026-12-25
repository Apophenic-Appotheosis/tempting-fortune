// Bot players. Each one picks the next onclick code to run.
// They stand in for kinds of real players, so the simulator can measure how
// much skill changes the payout.
import { makeRng, outcomeOf, prizeOf } from './engine.mjs'

const SPIN = 'go()', CASH = 'cash()'

// Options shared by every player.
//   target:  cash out once the Pot is at least target × stake (1 = first chance)
//   maxSpins: stop pressing on after this many spins and take any win
function wantsCash(st, stake, o) {
  return st.win && (st.pot >= o.target * stake || st.spin >= o.maxSpins)
}

// Never manages cards. Spins, cashes out at the first allowed chance.
export const passive = {
  name: 'passive',
  about: 'Never touches a card. Spins until Lot beats Pot, then cashes out.',
  next(e, st, stake, o) {
    if (st.choice) return 'g.choice=false;render()'
    if (st.jammed || wantsCash(st, stake, o)) return CASH
    return SPIN
  },
}

// Presses buttons at random, like a first-time player mashing the screen.
export const random = {
  name: 'random',
  about: 'Picks any legal button at random. Cashes out when the target is met.',
  next(e, st, stake, o, r) {
    if (st.jammed && !st.choice && r.next() < 0.5) return CASH
    if (!st.choice && wantsCash(st, stake, o)) return CASH
    const moves = e.legalActions().filter(m => m !== CASH)
    if (!moves.length) return st.jammed ? CASH : SPIN
    if (!st.jammed && moves.includes(SPIN) && r.next() < 0.35) return SPIN
    return r.pick(moves)
  },
}

// Tries every legal card move one step ahead and keeps the best for Lot − Pot.
export const greedy = {
  name: 'greedy',
  about: 'Looks one move ahead and plays whatever most improves Lot − Pot. Up to 6 moves per spin.',
  next(e, st, stake, o, r, mem) {
    if (st.spin !== mem.spin) { mem.spin = st.spin; mem.used = 0 }
    if (!st.jammed && wantsCash(st, stake, o)) return CASH
    const moves = e.legalActions().filter(m => m !== CASH && m !== SPIN)
    let best = null, bestScore = st.lot - st.pot
    if (mem.used < 6) {
      const snap = e.snapshot()
      for (const m of moves) {
        let score
        try {
          e.exec(m)
          const s = e.status()
          score = !s.live ? (prizeOf(s.note) > 0 ? 1e6 : -1e6) : s.lot - s.pot + (s.choice ? 0 : 0)
        } catch { score = -1e9 }
        e.restore(snap)
        if (score > bestScore) { bestScore = score; best = m }
      }
    }
    if (st.choice) return best || 'g.choice=false;render()'
    if (best) { mem.used++; return best }
    if (st.jammed) return CASH
    return SPIN
  },
}

export const PLAYERS = { passive, random, greedy }

// Plays one run to the end and returns what happened.
export function playRun(e, player, { stake, seed, target = 1, maxSpins = 30, giveUpAt = 40, maxSteps = 3000, audit = false, trace = false, setup = null, after = null }) {
  const r = makeRng(seed ^ 0x5bd1e995)
  const opts = { target, maxSpins }
  const mem = {}
  if (setup) e.startScenario(setup, seed); else e.newRun(stake, seed)
  // after: game code run once the run has started, e.g. a stake perk the study is testing.
  if (after) e.exec(after)
  const rec = { setup, seed, stake, player: player.name, steps: 0, moves: 0, jackpot: false, ragnarok: false, devilEmperor: false, problems: [], error: null, trace: trace ? [] : null }
  let st = e.status()
  while (st.live && rec.steps < maxSteps) {
    // A real player walks away eventually. Past giveUpAt spins with no win, fold.
    const code = !st.jammed && !st.choice && !st.win && st.spin >= giveUpAt
      ? "finish('Fold');render()"
      : player.next(e, st, stake, opts, r, mem)
    if (rec.trace) rec.trace.push(code)
    rec.steps++
    if (code !== SPIN && code !== CASH) rec.moves++
    try { e.exec(code) } catch (err) {
      rec.error = { message: String(err && err.message || err), code, step: rec.steps, stack: String(err && err.stack || '').split('\n').slice(0, 4).join(' | ') }
      break
    }
    st = e.status()
    if (st.jackpot) rec.jackpot = true
    if (st.endAt) rec.ragnarok = true
    if (st.devilEmperor) rec.devilEmperor = true
    if (audit && st.live) for (const p of e.audit()) rec.problems.push({ p, step: rec.steps, code })
    // A stuck run: the same spin for too long with nothing left to press.
    if (code === CASH && st.live && !st.jammed && !st.win) break
  }
  if (st.live) {
    rec.outcome = rec.error ? 'Error' : 'Timeout'
    rec.prize = 0
  } else {
    rec.outcome = outcomeOf(st.note)
    // The Fortune draw (v0.7.0) pays when the run starts, so it isn't in the end note.
    rec.prize = prizeOf(st.note) + 10 * e.exec('g.fortune ? g.fortune.coins : 0')
  }
  rec.spins = e.exec('g.spin')
  rec.moonTokens = e.exec('g.earned||0')
  rec.dead = e.exec('(g.dead||[]).length')
  return rec
}
