// Runs the real Tempting Fortune game code with no browser.
// The game's <script> is loaded unchanged into a Node vm context with a seeded
// random number generator and a stub page, so every result here comes from
// the same rules the player sees.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
// The game sits in ../game/ in the lab folder, or two folders up when the lab
// is kept as lab-kit/ inside the published game folder.
export const DEFAULT_GAME = [path.join(here, '..', 'game', 'index.html'), path.join(here, '..', '..', 'index.html')]
  .find(p => fs.existsSync(p)) || path.join(here, '..', 'game', 'index.html')

// Small, fast seeded generator (mulberry32). Its whole state is one number,
// so a snapshot can save and restore it.
export function makeRng(seed = 1) {
  const r = { state: seed >>> 0 }
  r.next = () => {
    let t = (r.state = (r.state + 0x6d2b79f5) >>> 0)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  r.int = n => Math.floor(r.next() * n)
  r.pick = a => a[r.int(a.length)]
  return r
}

const BUTTON = /<button([^>]*?)onclick="([^"]*)"([^>]*)>/g

// Buttons that leave the run, open practice modes, or only close a menu.
const SKIP = [
  /^saveGame/, /^practice\(/, /^jackpotTrial/, /^moonTrial/, /^worldPractice/,
  /finish\('Exit'\)/, /^sel=null;render\(\)$/, /^g\.tokens--/, /^start\(/, /^exchange\(/, /^pickKind\(/, /^redeemMoon\(/,
]
const FOLD = [/^note='Fold/, /finish\('Fold'\)/, /^note='';render\(\)$/]

export class Engine {
  // store: a shared object to act as localStorage (two engines sharing one store
  // behave like two browser tabs). Without it, saves go nowhere, so snapshots
  // and restores in the bots never collide with a saved game.
  // now: the clock in milliseconds, for daily-credit checks.
  // bankroll: wallet to start with; null keeps whatever the save holds.
  // tune: overrides for the game's TUNE settings, e.g. { moonRunCap: 6 }.
  constructor({ game = DEFAULT_GAME, seed = 1, fastRender = true, store = null, now = 1766188800000, bankroll = 1e9, tune = null } = {}) {
    const htmlText = fs.readFileSync(game, 'utf8')
    const m = htmlText.match(/<script>([\s\S]*)<\/script>/)
    if (!m) throw new Error('No <script> block found in ' + game)
    this.source = m[1]
    this.version = (htmlText.match(/v(\d+\.\d+\.\d+)/) || [])[1] || 'unknown'
    this.rng = makeRng(seed)
    const app = { innerHTML: '' }
    this.app = app
    const sandbox = {
      document: {
        getElementById: () => app,
        querySelectorAll: () => [],
        documentElement: { cloneNode: () => ({ querySelector: () => ({}), outerHTML: '' }) },
        createElement: () => ({ click() {} }),
      },
      localStorage: store || Object.defineProperty({}, 'arcanaV5', { get() {}, set() {} }),
      structuredClone,
      console,
    }
    this.ctx = vm.createContext(sandbox)
    // Seeded randomness and a fixed clock before the game script runs.
    vm.runInContext('Math.random = __rand; Date.now = () => ' + Number(now), Object.assign(this.ctx, { __rand: () => this.rng.next() }))
    if (tune) this.ctx.TUNE_OVERRIDE = tune
    vm.runInContext(this.source, this.ctx, { filename: 'tempting-fortune.js' })
    this.tune = this.exec("typeof TUNE === 'object' ? JSON.parse(JSON.stringify(TUNE, (k, v) => v === Infinity ? 'none' : v)) : null")
    this.exec('__fullRender = render')
    if (fastRender) this.exec('render = function(){ normalizePair(); capPot() }')
    if (bankroll != null) this.exec('g.wallet = ' + Number(bankroll))
  }

  exec(code) { return vm.runInContext(code, this.ctx) }
  get g() { return this.exec('g') }

  // The page as a player would see it right now.
  html() { this.exec('__fullRender()'); return this.app.innerHTML }

  buttons(htmlText = this.html()) {
    const out = []
    for (const m of htmlText.matchAll(BUTTON)) {
      if (/\sdisabled/.test(m[1] + m[3])) continue
      out.push(m[2])
    }
    return out
  }

  // Every move the player could make from here, as the exact onclick code the
  // page would run. Cards are opened one at a time to list their menus.
  legalActions({ fold = false } = {}) {
    const keep = code => !SKIP.some(r => r.test(code)) && (fold || !FOLD.some(r => r.test(code)))
    const base = this.buttons()
    const picks = base.filter(c => c.startsWith('pick('))
    const top = base.filter(c => !c.startsWith('pick(') && keep(c))
    const seen = new Set(top)
    const moves = [...top]
    if (!this.exec('g.choice')) {
      for (const p of picks) {
        this.exec(p)
        for (const c of this.buttons()) {
          if (c.startsWith('pick(') || seen.has(c) || !keep(c)) continue
          moves.push(p + ';' + c)
        }
        this.exec('sel=null')
      }
    }
    return moves
  }

  // Exact in-memory copy (keeps shared card objects shared) plus RNG state.
  snapshot() {
    return { g: this.exec('structuredClone(g)'), sel: this.exec('sel'), note: this.exec('note'), rng: this.rng.state }
  }
  restore(s) {
    this.ctx.__snap = structuredClone(s.g)
    this.exec('g = __snap; delete globalThis.__snap')
    this.ctx.__sel = s.sel; this.ctx.__note = s.note
    this.exec('sel = __sel; note = __note')
    this.rng.state = s.rng
  }

  // What the browser does on reload: JSON save, then the game's own load step.
  reloadFromSave() {
    this.exec('g = JSON.parse(JSON.stringify(g)); if(g.live)g.draw=g.draw.map((c,i)=>c?g.reels[i].find(x=>x.id===c.id)||null:null)')
  }

  newRun(stake, seed) {
    if (seed != null) this.rng.state = seed >>> 0
    this.exec('g.live=false; g.practice=false; g.wallet=1e9; g.tokens=0') // tokens per run, not piled up across runs
    this.exec(`start(${stake})`)
    return this.status()
  }

  // Start from one of the game's own practice setups (rare cards, jackpot, Death).
  startScenario(code, seed) {
    if (seed != null) this.rng.state = seed >>> 0
    this.exec('g.live=false; g.practice=false; g.wallet=1e9; g.tokens=0') // tokens per run, not piled up across runs
    this.exec(code)
    return this.status()
  }

  status() {
    return this.exec(`({live:!!g.live, pot:g.pot, lot:g.live?lot():0, spin:g.spin, win:g.live?checkWin():false,
      jammed:jammed(), choice:!!g.choice, jackpot:jackpot(), endAt:g.endAt||0, earned:g.earned||0,
      note, dead:(g.dead||[]).length, devilEmperor:g.live&&all().some(c=>ma(c,15))&&all().some(c=>ma(c,4))})`)
  }

  // Rule checks that should always hold. Returns a list of problems.
  audit() {
    return this.exec(`(() => {
      const out = []
      if (!g.live) return out
      const num = (x, what) => { if (typeof x !== 'number' || !Number.isFinite(x)) out.push(what + ' is ' + x) }
      num(g.pot, 'Pot'); num(lot(), 'Lot'); num(spinScore(), 'Spin score')
      if (g.pot < 0) out.push('Pot below zero while live')
      const seen = new Map()
      const zones = {hand:g.hand, pair:g.pair, hang:g.hang, sky:g.sky, dead:g.dead, wheel:g.w.extra, away:g.away||[],
        tenant:[g.tenant], waiting:[g.waiting], omen:[g.omen]}
      g.reels.forEach((r,i) => zones['reel '+roman[i]] = r)
      for (const [z, arr] of Object.entries(zones)) for (const c of arr) {
        if (!c || c.copy) continue
        if (seen.has(c.id)) out.push('Card in two places · ' + (c.s===4?maj[c.r]:'suit card') + ' · ' + seen.get(c.id) + ' + ' + z)
        else seen.set(c.id, z)
      }
      for (let id = 0; id < 78; id++) if (!seen.has(id)) {
        const c = g.draw.find(x => x && x.id === id)
        out.push(c ? 'Drawn card missing from its reel · ' + name(c) : 'Card lost from the game · id ' + id)
      }
      g.draw.forEach((c,i) => { if (c && !g.reels[i].includes(c) && seen.has(c.id)) out.push('Draw ' + roman[i] + ' not on its own reel · ' + (c.s===4?maj[c.r]:'suit card') + ' sits on ' + seen.get(c.id)) })
      for (const c of deck()) num(value(c), 'Value of ' + (c.s===4?maj[c.r]:'a suit card'))
      if (g.hand.length < 4 || g.hand.length > 5) out.push('Spread has ' + g.hand.length + ' slots')
      if (typeof MAX_SPINS === 'number' && !g.practice && g.spin > MAX_SPINS) out.push('Run past the spin limit · spin ' + g.spin)
      if (typeof MOON_RUN_CAP === 'number' && !g.practice && (g.earned || 0) > MOON_RUN_CAP) out.push('Moon tokens over the run cap · ' + g.earned)
      if (typeof TOKEN_HOLD_CAP === 'number' && g.tokens > TOKEN_HOLD_CAP) out.push('Tokens over the hold cap · ' + g.tokens)
      return out
    })()`)
  }
}

// Every practice setup the game offers, as the code its buttons run.
export const SCENARIOS = [
  ...Array.from({ length: 22 }, (_, r) => [`practice(${r},false)`, `practice(${r},true)`]).flat(),
  'practice(13,false,true)', 'practice(13,true,true)', 'jackpotTrial()', 'jackpotTrial(true)', 'moonTrial()',
  ...Array.from({ length: 20 }, (_, n) => [`worldPractice(0,${n + 1})`, `worldPractice(1,${n + 1})`]).flat(),
]

// How a run ended, from the game's own end message.
export function outcomeOf(note) {
  if (note.startsWith('Practice ended')) return 'Practice · ' + note.split(' · ')[1]
  for (const tag of ['Ragnarok', 'Last call']) if (note.startsWith(tag)) return tag + (prizeOf(note) > 0 ? ' win' : ' loss')
  return note.split(' · ')[0]
}
export function prizeOf(note) {
  // v0.5.4 says "N credits won"; v0.6.0 says "won" only above the stake and "back" otherwise.
  // v0.7.0 pays coins of the kind staked: "3 Tolcen won". Counted here as 10 points each, like the stake.
  const m = note.match(/(\d+) (credits|Tolcen|Alum|Oric|Lün|Lat) (?:won|back)/)
  return m ? Number(m[1]) * (m[2] === 'credits' ? 1 : 10) : 0
}
