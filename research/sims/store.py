#!/usr/bin/env python3
"""Wallets with a trinket store open. A design study: the store isn't in the game.
  python3 research/sims/store.py --base A.csv --lucky B.csv [--days 60] [--runs 2] [--start 3] [--prices 0,1,2,3,5] [--last 5]
A and B come from bots-adapted.mjs on the same seeds, B with the lucky shuffle on. Needs numpy; wealth in Tolcen.
Store rule: every coin has its own shelf. A trinket costs P coins of its kind, covers the next --last runs, and works only on
runs staked in that kind of coin or a smaller one. One at a time. Price 0 = no store.
Player: stakes N coins of the biggest kind that leaves them 10 runs' worth, else 1 Tolcen. Buys whenever they have no trinket and
would still have 5 runs' worth left. Real people won't buy every time, so this shows the store at its strongest."""
import argparse, csv
import numpy as np
COIN = np.array([1, 5, 25, 125, 625])

def load(f):
    d = {}
    for r in csv.DictReader(open(f)):
        d.setdefault((r['player'], int(r['stake']) // 10), []).append((round((float(r['prize']) - float(r['drawPoints'])) / 10), int(r['moonTokens'])))
    return {k: np.array(v) for k, v in d.items()}

def play(base, lucky, n, price, a, rng):
    N = a.wallets; W = np.full(N, a.start, np.int64); moon = np.zeros(N, np.int64); left = np.zeros(N, int); kind = np.zeros(N, int)
    spent = np.zeros(N); bought = np.zeros(N, int); dry = np.zeros(N); lat = np.zeros(N, bool); staked = back = 0.; runs = covered = 0; out = {}
    for day in range(1, a.days + 1):
        W += 1; short = np.zeros(N, bool)
        for _ in range(a.runs):
            can = W >= 1; short |= ~can
            i = np.clip(np.searchsorted(COIN * n * 10, W, 'right') - 1, -1, 4); D = np.where(i < 0, 1, COIN[np.maximum(i, 0)]); m = np.where(i < 0, 1, n); i = np.maximum(i, 0)
            if price:
                buy = can & (left == 0) & (W - price * D >= 5 * m * D); W -= price * D * buy; spent += price * D * buy; bought += buy
                left = np.where(buy, a.last, left); kind = np.where(buy, i, kind)
            on = can & (left > 0) & (i <= kind); left -= on
            paid = np.zeros(N, np.int64); mt = np.zeros(N, np.int64)
            for c in {1, n}:
                for tab, use in ((base, False), (lucky, True)):
                    q = can & (m == c) & (on == use)
                    if q.any(): x = tab[c][rng.integers(0, len(tab[c]), q.sum())]; paid[q], mt[q] = x[:, 0], x[:, 1]
            hit = can & (rng.random(N) < m / 240); gain = D * paid + 25 * D * hit
            moon += mt; t = moon // 5; moon -= 5 * t
            W += gain + t - D * m * can; staked += float((D * m * can).sum()); back += float((gain + t).sum()); runs += can.sum(); covered += on.sum()
            lat |= i == 4; assert W.min() >= 0
        dry += short
        if day in (14, 60, 365, a.days): out[day] = W.copy()
    return out, dry / a.days, bought, spent, staked, back, covered / runs, lat

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--base', required=True); p.add_argument('--lucky', required=True); p.add_argument('--players', default='coinsimple,coin0-m15-m5-x')
    p.add_argument('--coins', default='1,4'); p.add_argument('--prices', default='0,1,2,3,5'); p.add_argument('--last', type=int, default=5)
    for k, v in (('days', 60), ('runs', 2), ('start', 3), ('wallets', 10000), ('seed', 1)): p.add_argument('--' + k, type=int, default=v)
    a = p.parse_args(); A, B = load(a.base), load(a.lucky)
    print(f'{a.days} days, {a.runs} runs a day, start {a.start} Tolcen, a trinket lasts {a.last} runs')
    print('| Player | Coins | Price | ' + 'Median (10-90%) wallet by day | Dry days | Trinkets bought | Spent on them (mean) | Return per 100 staked, trinkets included | Ever staked Lat |\n|' + ' --- |' * 9)
    for who in a.players.split(','):
        for n in map(int, a.coins.split(',')):
            b, l = ({c: T[who, c] for c in {1, n}} for T in (A, B))
            for price in map(int, a.prices.split(',')):
                o, dry, bought, spent, st, bk, cov, lat = play(b, l, n, price, a, np.random.default_rng(a.seed))
                w = ' · '.join(f'd{d}: {np.median(x):.0f} ({np.percentile(x, 10):.0f}-{np.percentile(x, 90):.0f})' for d, x in o.items())
                print(f'| {who} | {n} | {price or "no store"} | {w} | {100 * dry.mean():.0f}% | {np.median(bought):.0f} | {spent.mean():.0f} | {100 * (bk - spent.sum()) / st:.0f} | {100 * lat.mean():.1f}% |')
if __name__ == '__main__': main()
