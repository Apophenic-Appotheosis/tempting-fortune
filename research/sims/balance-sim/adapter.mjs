// balance-sim adapter for Tempting Fortune: each "stage" is a stake. The rules are the game's own, through lab/engine.mjs.
//   node skill-picks-20261220/balance-sim/scripts/runner.mjs --adapter research/sims/balance-sim/adapter.mjs --runs 100 --personas random,smart --out lab-kit/reports/bs
//   node skill-picks-20261220/balance-sim/scripts/analyze.mjs --logs lab-kit/reports/bs --targets research/sims/balance-sim/targets.json
// "win" here means the prize beats the stake. No clone(), so the optimizer persona is not available.
import { Engine, prizeOf } from '../../../lab-kit/lab/engine.mjs'
import { builder } from '../bots.mjs'
import { makeRng } from '../../../lab-kit/lab/engine.mjs'

export default {
  stages: [10, 20, 30],
  create({ stage, seed, emit, params }) {
    const e = new Engine({ tune: params && Object.keys(params).length ? params : null })
    e.newRun(Number(stage), seed)
    let steps = 0
    const g = {
      e, stage: Number(stage), rng: makeRng(seed ^ 0x5bd1e995), mem: {},
      legalActions() { const m = e.legalActions(); return (m.length ? m : [e.status().jammed ? 'cash()' : 'go()']).map(code => ({ type: code })) },
      step(a) { steps++; e.exec(a.type); emit('move', { code: a.type }) },
      isDone() { return !e.status().live || steps > 1500 },
      time() { return e.exec('g.spin') },
      result() {
        const s = e.status(), prize = s.live ? 0 : prizeOf(s.note)
        return { win: prize > Number(stage), hpLeft: Math.max(0, prize - Number(stage)), hpMax: Number(stage), time: s.spin, deaths: 0, income: prize, resources: { tokens: s.earned } }
      },
    }
    return g
  },
  policy(game) { return { type: builder.next(game.e, game.e.status(), game.stage, { target: 1, maxSpins: 30 }, game.rng, game.mem) } },
}
