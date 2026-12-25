#!/usr/bin/env python3
"""Two-week wallets under the standard coin rules (v0.7.x), with a ledger of where coins come from and go.
  python3 research/sims/wallets.py --csv lab-kit/reports/eco-1.csv,lab-kit/reports/eco-n.csv [--days 14] [--runs 5] [--attend 1]
Needs numpy and CSVs from bots-adapted.mjs at stakes 10 to 40. `ladder.py` is the older model (coins2 rules, trinkets).

Rules modelled: start 3 Tolcen, 1 more on each day the game is opened, no rescue. A run stakes 1-4 coins of one kind and pays
whole coins of that kind. 5 Moon tokens = 1 Tolcen, whatever kind was staked. Fortune draw: 25 coins of the kind staked, chance n/240.
A new player always opens the game on day 1. A dry day is an opened day that ends before all the wanted runs are played.
The exchange is free both ways, so only total wealth matters; it is counted in Tolcen.
Method: each run is drawn at random from real lab runs; the draw's own prizes are taken out of those and added back at exact odds.
Policies (what to stake):
  one      1 Tolcen every run
  two      2 Tolcen, or what is left
  four     4 Tolcen, or what is left
  up       1 of the biggest coin they own the value of
  careful  the biggest legal stake up to 10% of wealth, never under 1 Tolcen
  chase    1 Tolcen; after a profit or a draw hit, 1 of the biggest coin they can afford, until a run loses"""
import argparse, csv
import numpy as np

COIN = np.array([1, 5, 25, 125, 625])
STAKES = np.array(sorted((d * n, d, n) for d in COIN for n in (1, 2, 3, 4)))
POLICIES = ('one', 'two', 'four', 'up', 'careful', 'chase')

def load(files):
    d = {}
    for f in files.split(','):
        for r in csv.DictReader(open(f)):
            if r['error']: raise SystemExit(f'{f}: run {r["seed"]} has an error')
            coins = (float(r['prize']) - float(r['drawPoints'])) / 10
            if coins < 0 or coins != int(coins): raise SystemExit(f'{f}: seed {r["seed"]} pays {coins} coins')
            d.setdefault(r['player'], {}).setdefault(int(r['stake']) // 10, []).append((int(coins), int(r['moonTokens'])))
    return {p: {n: np.array(v) for n, v in t.items()} for p, t in d.items()}

def play(tab, policy, a, rng, N):
    W = np.full(N, a.start, np.int64); moon = np.zeros(N, np.int64); hot = np.zeros(N, bool)
    led = dict.fromkeys(('start', 'daily', 'cashout', 'draw', 'moon', 'staked'), 0.0); led['start'] = float(W.sum())
    path = [W.copy()]; peak = W.copy(); played = np.zeros((a.days, N), int); busted = np.zeros((a.days, N), bool); opened = np.zeros((a.days, N), bool)
    hits = np.zeros(N, int); biggest = np.zeros(N, np.int64)
    for day in range(a.days):
        here = (rng.random(N) < a.attend) | (day == 0); opened[day] = here
        W += a.daily * here; peak = np.maximum(peak, W); led['daily'] += a.daily * here.sum()
        for _ in range(a.runs):
            can = here & (W >= 1)
            if policy == 'one': D, n = np.ones(N, int), np.ones(N, int)
            elif policy in ('two', 'four'): D, n = np.ones(N, int), np.clip(W, 1, 2 if policy == 'two' else 4)
            elif policy == 'careful':
                i = np.clip(np.searchsorted(STAKES[:, 0] * 10, W, 'right') - 1, 0, len(STAKES) - 1); D, n = STAKES[i, 1], STAKES[i, 2]
            else:
                big = COIN[np.clip(np.searchsorted(COIN, W, 'right') - 1, 0, 4)]
                D, n = (big if policy == 'up' else np.where(hot, big, 1)), np.ones(N, int)
            paid = np.zeros(N, np.int64); mt = np.zeros(N, np.int64)
            for c in (1, 2, 3, 4):
                m = can & (n == c)
                if m.any(): x = tab[c][rng.integers(0, len(tab[c]), m.sum())]; paid[m], mt[m] = x[:, 0], x[:, 1]
            hit = can & (rng.random(N) < n / a.drawdeck) & a.draw
            stake, back, luck = D * n * can, D * paid, D * a.drawcoins * hit
            moon += mt; turn = moon // a.moon; moon -= a.moon * turn
            W += back + luck + turn - stake; peak = np.maximum(peak, W); biggest = np.maximum(biggest, back + luck); hits += hit
            hot = np.where(can, back + luck > stake, hot)
            played[day] += can
            for k, v in (('staked', stake), ('cashout', back), ('draw', luck), ('moon', turn)): led[k] += float(v.sum())
        busted[day] = here & (played[day] < a.runs)
        path.append(W.copy())
    assert W.min() >= 0 and abs(led['start'] + led['daily'] + led['cashout'] + led['draw'] + led['moon'] - led['staked'] - W.sum()) < 1e-6
    return dict(path=np.array(path), peak=peak, played=played, busted=busted, opened=opened, hits=hits, biggest=biggest, led=led)

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--csv', required=True); p.add_argument('--players', default=''); p.add_argument('--policies', default=','.join(POLICIES))
    p.add_argument('--days', type=int, default=14); p.add_argument('--runs', type=int, default=5, help='runs wanted a day (assumption)')
    p.add_argument('--attend', type=float, default=1, help='chance the game is opened on a day'); p.add_argument('--wallets', type=int, default=20000)
    p.add_argument('--start', type=int, default=3); p.add_argument('--daily', type=int, default=1); p.add_argument('--nodraw', dest='draw', action='store_false')
    p.add_argument('--drawcoins', type=int, default=25); p.add_argument('--drawdeck', type=int, default=240); p.add_argument('--moon', type=int, default=5, help='Moon tokens per Tolcen')
    p.add_argument('--boot', type=int, default=0, help='resample the lab runs this many times for a 95%% interval'); p.add_argument('--seed', type=int, default=1)
    a = p.parse_args(); data = load(a.csv)
    print(f'{a.days} days, {a.runs} runs wanted a day, opened {a.attend:.0%} of days, {a.wallets} wallets, start {a.start}, daily {a.daily}, draw {f"{a.drawcoins} coins at 1 in {a.drawdeck}" if a.draw else "OFF"}, {a.moon} Moon tokens a Tolcen. Wealth in Tolcen.\n')
    print('| Player | Stakes | Median wallet (p10-p90), last day | Mean | Runs played per opened day | Median first dry day | Days that run dry | At 0 at the end | Worst 10%: dry days in a row | Ever worth an Oric (25) / a Lün (125) | Per 100 staked: cash-outs, draw, Moon | Coins per 100 in: start+daily / draw |')
    print('|' + ' --- |' * 12)
    for who in (a.players.split(',') if a.players else data):
        for pol in a.policies.split(','):
            r = play(data[who], pol, a, np.random.default_rng(a.seed), a.wallets); w = r['path'][-1]; L = r['led']
            seen = r['opened'].sum(); first = np.where(r['busted'].any(0), r['busted'].argmax(0) + 1, a.days + 1); streak = run = np.zeros(a.wallets, int)
            for b, o in zip(r['busted'], r['opened']):  # a day away neither ends a dry spell nor adds to it
                run = np.where(b, run + 1, np.where(o, 0, run)); streak = np.maximum(streak, run)
            new = L['start'] + L['daily'] + L['draw'] + L['moon']
            boot = ''
            if a.boot:
                rng = np.random.default_rng(a.seed + 1); q = []
                for _ in range(a.boot):
                    t = {n: v[rng.integers(0, len(v), len(v))] for n, v in data[who].items()}
                    z = play(t, pol, a, rng, 4000); q.append((np.median(z['path'][-1]), 100 * z['busted'].sum() / z['opened'].sum()))
                lo, hi = np.percentile(q, [2.5, 97.5], 0); boot = f' [median {lo[0]:.0f}-{hi[0]:.0f}, dry {lo[1]:.0f}-{hi[1]:.0f}%]'
            print(f"| {who} | {pol} | {np.median(w):.0f} ({np.percentile(w, 10):.0f}-{np.percentile(w, 90):.0f}){boot} | {w.mean():.1f} | {r['played'].sum() / seen:.1f} | {np.median(first) if np.median(first) <= a.days else 'none'} | {100 * r['busted'].sum() / seen:.0f}% | {100 * (w == 0).mean():.0f}% | {np.percentile(streak, 90):.0f} | "
                  f"{100 * (r['peak'] >= 25).mean():.0f} / {100 * (r['peak'] >= 125).mean():.1f}% | {100 * L['cashout'] / L['staked']:.0f}, {100 * L['draw'] / L['staked']:.0f}, {100 * L['moon'] / L['staked']:.1f} | {100 * (L['start'] + L['daily']) / new:.0f} / {100 * L['draw'] / new:.0f} |", flush=True)
            print('  by day: ' + ' '.join(f'{int(np.median(x))}' for x in r['path']) + f" · any draw hit {100 * (r['hits'] > 0).mean():.0f}% · median without a hit {np.median(w[r['hits'] == 0]):.0f}, with one {np.median(w[r['hits'] > 0]) if (r['hits'] > 0).any() else 0:.0f} · opened days with 0 or 1 run {100 * ((r['played'] <= 1) & r['opened']).sum() / seen:.0f}% · coins staked a run {L['staked'] / r['played'].sum():.2f} · Tolcen in a wallet from the draw {L['draw'] / a.wallets:.1f}")
if __name__ == '__main__': main()
