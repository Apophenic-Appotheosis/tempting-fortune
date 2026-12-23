// Research bots for strategy questions the lab's own bots can't answer.
// Same interface as lab-kit/lab/players.mjs: next(engine, status, stake, options, rng, memory) -> onclick code.
// They read the game through the engine and never change its rules.
import { prizeOf } from '../../lab-kit/lab/engine.mjs'

const SPIN = 'go()', CASH = 'cash()'

// What the player keeps for the next spin. The draw is replaced every spin and its score is added
// to the Pot, so next spin's Lot - Pot is about (Lot without the draw) - Pot.
const KEPT = '(g.live ? lot() - (jackpot() || suspended(19) ? 0 : score(g.draw)) : 0)'
const MOON = '(()=>{let m=g.live&&suspended(18);return m&&!m.copy?{phase:m.phase||0,inv:!!m.inv}:null})()'

// Moves whose result a person can't see before pressing: turning a face-down card, scratching a ticket.
// Fair bots never plan with them. All other trial moves run on a scrambled random stream, so a bot
// can't read the next random number. (The lab's greedy bot does both: it tries a move, sees the real
// result, and undoes it. "greedyfair" below is the same bot without that.)
const UNKNOWN = /'Reveal'|^scratch\(/

// Looks one move ahead like greedy, with a different idea of "better".
//   build: weigh the cards that stay on the board, not only this spin's Lot.
//   moon:  value Moon tokens and keep a hanging Moon until it has paid.
//   ride:  after Lot beats Pot, keep spinning while the kept cards beat the Pot by this many points.
function lookahead({ name, about, build = false, moon = false, farm = false, ride = null, maxMoves = 8, peek = false }) {
  const measure = (e, s) => {
    if (!s.live) return (prizeOf(s.note) > 0 ? 1e6 : -1e6)
    let v = build ? e.exec(KEPT) - s.pot + 0.01 * (s.lot - s.pot) : s.lot - s.pot
    if (moon) { const m = e.exec(MOON); v += 20 * s.earned + (m && m.phase < 3 ? 200 : 0) }
    return v
  }
  return {
    name, about,
    next(e, st, stake, o, r, mem) {
      if (st.spin !== mem.spin) { mem.spin = st.spin; mem.used = 0 }
      const wantsMore = () => {
        if (st.jammed || st.jackpot) return false
        if (st.spin >= o.maxSpins) return false
        if (moon) { const m = e.exec(MOON); if (m && m.phase < 3 && st.spin + 1 < 20) return true }
        // farm: turn wins down until the Moon has paid something, or spin 17.
        if (farm && !st.earned && st.spin < 17) return true
        if (ride != null) return e.exec(KEPT) - st.pot > ride
        return st.pot < o.target * stake
      }
      if (!st.choice && st.win && !st.jammed && !wantsMore()) return CASH
      const moves = e.legalActions().filter(m => m !== CASH && m !== SPIN)
        .filter(m => peek || !UNKNOWN.test(m))
      const snap = e.snapshot()
      // On the last spin (or when a win is one move away) only this spin's Lot matters.
      const final = st.jammed
      let best = null, bestScore = final ? st.lot - st.pot : measure(e, st), winMove = null
      if (mem.used < maxMoves) for (const m of moves) {
        let score
        try {
          if (!peek) e.rng.state = (snap.rng ^ (0x9e3779b9 + r.int(1e9))) >>> 0
          e.exec(m)
          const s = e.status()
          score = final ? (s.live ? s.lot - s.pot : prizeOf(s.note) > 0 ? 1e6 : -1e6) : measure(e, s)
          if (!st.win && s.live && s.win && !s.choice && (!winMove || s.pot > winMove.pot)) winMove = { m, pot: s.pot }
        } catch { score = -1e9 }
        e.restore(snap)
        if (score > bestScore + 1e-9) { bestScore = score; best = m }
      }
      if (winMove && ride == null && !moon && winMove.pot >= o.target * stake) { mem.used++; return winMove.m }
      if (st.choice) return best || 'g.choice=false;render()'
      if (best) { mem.used++; return best }
      return st.jammed ? CASH : SPIN
    },
  }
}

export const builder = lookahead({ name: 'builder', build: true, about: 'Fills the spread with cards that keep scoring; cashes out at the first win.' })
export const rider = lookahead({ name: 'rider', build: true, ride: 15, about: 'Builder that keeps spinning while its kept cards beat the Pot by more than 15.' })
export const moonseeker = lookahead({ name: 'moonseeker', build: true, moon: true, about: 'Builder that hangs the Moon and waits for its tokens before cashing out.' })
export const moonfarmer = lookahead({ name: 'moonfarmer', build: true, moon: true, farm: true, about: 'Moonseeker that turns wins down until the Moon has paid, or spin 17.' })

// A rule a person could follow with no arithmetic: once a spin, pull the highest upright card (5 or more)
// into the spread; cash out as soon as it is offered.
export const simple = {
  name: 'simple', about: 'Pulls the highest upright drawn card worth 5+ into the spread each spin; cashes out at the first win.',
  next(e, st, stake) {
    if (st.choice) return 'g.choice=false;render()'
    if (st.win || st.jammed) return CASH
    const pulls = e.legalActions().filter(m => /^pick\('draw',\d\);.*'Pull'/.test(m)).map(m => {
      const i = Number(m.match(/'draw',(\d)/)[1])
      return { m, v: e.exec(`(c=>c&&!c.hidden&&!c.inv?value(c):0)(g.draw[${i}])`) }
    }).filter(x => x.v >= 5).sort((a, b) => b.v - a.v)
    return pulls.length ? pulls[0].m : SPIN
  },
}
export const greedyfair = lookahead({ name: 'greedyfair', maxMoves: 6, about: 'The lab greedy idea (best Lot - Pot this spin) without seeing hidden cards or future randomness.' })
export const builderpeek = lookahead({ name: 'builderpeek', build: true, peek: true, about: 'Builder that sees hidden cards and random results before moving. Only for measuring how much peeking is worth.' })
export const RESEARCH_BOTS = { greedyfair, builderpeek, builder, rider, moonseeker, moonfarmer, simple }
export const makeRider = ride => lookahead({ name: 'rider' + ride, build: true, ride, about: 'Rides while kept cards beat the Pot by more than ' + ride })
