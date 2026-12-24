#!/usr/bin/env python3
"""Coin ladder: plays many wallets for N days by resampling real lab runs (coins2 rules).
  python3 research/sims/ladder.py [--days 90] [--players 10000] [--boot 20] [--nodraw]
Needs numpy and the CSVs lab-kit/reports/c2-main-1, c2-main-n, c2-k2-1, c2-k2-m, c2-k2-n (drawPrize 0).
Rules: start 3 tolcen; +1 tolcen each morning; no rescue; up to 5 runs a day; 5 to 1 exchange both ways, free,
so only total wealth matters. A run on n coins of a kind pays whole coins of that kind, a fifth of a coin for each
Moon token, and 25 coins with chance n/240 (added here, exactly). Wealth is held in fifths of a tolcen.
Trinket (best of 2 deals): costs one coin of the next kind down per coin staked, i.e. a fifth of the stake, each run.
If stake plus trinket is too dear for every coin, the run is played without it.
Policies: one = 1 tolcen; four = 4 tolcen, or all they have if fewer; up = 1 of the biggest coin they can afford;
careful = the biggest legal stake up to 10% of wealth, never below 1 tolcen."""
import argparse, csv, os
import numpy as np
REP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lab-kit', 'reports')
COIN = np.array([1, 5, 25, 125])  # tolcen, pent, tithe, loon
WHO = {'casual': 'coinsimple', 'skilled': 'coin0-m15-m5-x'}
STAKES = np.array(sorted((d * n, d, n) for d in COIN for n in (1, 2, 3, 4)))  # value, coin, count; no value repeats

def load(names):
    d = {}
    for f in names:
        for r in csv.DictReader(open(os.path.join(REP, f + '.csv'))):
            d.setdefault((r['player'], int(r['stake']) // 10), []).append((int(r['prize']) // 10, int(r['moonTokens'])))
    return {k: np.array(v) for k, v in d.items()}

def play(tab, tabk, policy, days, N, rng, draw=25, runs=5):
    """tab: outcomes by coins staked without the trinket; tabk: with it, or None."""
    W = np.full(N, 15); peak = W.copy(); bighit = np.zeros(N, bool); out = {}
    short = np.zeros(N); single = np.zeros(N); empty = np.zeros(N); staked = back = 0
    for day in range(1, days + 1):
        W = W + 5; peak = np.maximum(peak, W); empty += W < 5
        for k in range(runs):
            can = W >= 5
            if k == 1: single += ~can
            if k == runs - 1: short += ~can
            tr = np.zeros(N, bool)
            cost = 6 if tabk is not None else 5   # fifths per tolcen staked, trinket included
            if policy == 'one': D, n = np.ones(N, int), np.ones(N, int)
            elif policy == 'four': D, n = np.ones(N, int), np.clip(W // 5, 1, 4)
            elif policy == 'up':
                D, n = COIN[np.clip(np.searchsorted(COIN * cost, W, 'right') - 1, 0, 3)], np.ones(N, int)
            else:
                i = np.clip(np.searchsorted(STAKES[:, 0] * 50, W, 'right') - 1, 0, len(STAKES) - 1); D, n = STAKES[i, 1], STAKES[i, 2]
            if tabk is not None:
                if policy == 'four': n = np.where(W >= 6, np.clip(W // 6, 1, 4), 1)
                tr = can & (W >= 6 * D * n)
            prize = np.zeros(N, int)
            for c in (1, 2, 3, 4):
                for use in (False, True):
                    m = can & (n == c) & (tr == use)
                    if m.any():
                        t = (tabk if use else tab)[c]; x = t[rng.integers(0, len(t), m.sum())]; prize[m] = 5 * x[:, 0] + x[:, 1]
            hit = can & (rng.random(N) < n / 240)
            gain = D * (prize + 5 * draw * hit); fee = D * n * (5 + tr) * can
            staked += fee.sum(); back += (gain * can).sum()
            W = W - fee + gain * can; peak = np.maximum(peak, W); bighit |= hit & (D >= 25)
            assert W.min() >= 0
        if day in (7, 30, 90, days): out[day] = (W / 5, peak / 5)
    return dict(at=out, short=short.mean() / days, single=single.mean() / days, empty=empty.mean() / days, ret=back / staked, bighit=bighit)

def main():
    a = argparse.ArgumentParser(); a.add_argument('--days', type=int, default=90); a.add_argument('--players', type=int, default=10000)
    a.add_argument('--boot', type=int, default=0); a.add_argument('--nodraw', action='store_true'); a.add_argument('--seed', type=int, default=1); a = a.parse_args()
    base, k2 = load(['c2-main-1', 'c2-main-n']), load(['c2-k2-1', 'c2-k2-m', 'c2-k2-n'])
    print('who trinket policy | median (p10-p90) at each day | owned pent/tithe/loon by day 30, 90 | out before 5 runs, 1 run only, 0 runs (share of days) | past 10 loons, of them after a tithe or loon draw | mean | return')
    for who, bot in WHO.items():
        for tk in (False, True):
            for pol in ('one', 'four', 'up', 'careful'):
                T = {c: base[bot, c] for c in (1, 2, 3, 4)}; K = {c: k2[bot, c] for c in (1, 2, 3, 4)} if tk else None
                rng = np.random.default_rng(a.seed); r = play(T, K, pol, a.days, a.players, rng, 0 if a.nodraw else 25)
                s = f"{who:7} {'yes' if tk else 'no ':3} {pol:7} |"
                for d, (w, _) in r['at'].items(): s += f" d{d} {np.median(w):.0f} ({np.percentile(w, 10):.0f}-{np.percentile(w, 90):.0f})"
                for d in (30, 90):
                    if d in r['at']: s += f" | d{d} " + '/'.join(f'{100 * np.mean(r["at"][d][1] >= x):.1f}' for x in (5, 25, 125))
                w, p = r['at'][a.days]; big = p > 1250
                s += f" | {100 * r['short']:.0f}% {100 * r['single']:.0f}% {100 * r['empty']:.0f}% | {100 * big.mean():.2f}% ({int(big.sum())}, {int((big & r['bighit']).sum())}) | {w.mean():.0f} | {100 * r['ret']:.0f}%"
                if a.boot:  # how much the finite set of lab runs moves the answer
                    q = []
                    for _ in range(a.boot):
                        re = lambda t: t and {c: v[rng.integers(0, len(v), len(v))] for c, v in t.items()}
                        z = play(re(T), re(K), pol, a.days, 1000, rng, 0 if a.nodraw else 25)['at'][a.days]
                        q.append((np.median(z[0]), 100 * np.mean(z[1] >= 25), 100 * np.mean(z[1] > 1250)))
                    lo, hi = np.percentile(q, [2.5, 97.5], 0); s += ' | boot median %.0f-%.0f tithe %.0f-%.0f%% past10 %.1f-%.1f%%' % (lo[0], hi[0], lo[1], hi[1], lo[2], hi[2])
                print(s, flush=True)
if __name__ == '__main__': main()
