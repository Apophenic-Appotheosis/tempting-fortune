#!/usr/bin/env python3
"""Tables for reel-memory.mjs output.  python3 research/sims/reel_memory_stats.py lab-kit/reports/rm*.csv     (needs numpy; skips *-forecast.csv and *-pulls.csv, reads forecasts beside them)
Return = cash-outs + 2 points a Moon token, over the stake, + 10.4 for the Fortune draw at its exact value (drawn prizes are taken out). 95% intervals from the spread of runs."""
import csv, os, sys
from collections import defaultdict
import numpy as np
R = {}; F = defaultdict(list)
for f in sys.argv[1:]:
    if f.endswith('-forecast.csv') or f.endswith('-pulls.csv'): continue
    for r in csv.DictReader(open(f)):
        if r['error']: print('ERROR', r); continue
        cash = float(r['prize']) - float(r['drawPoints']); s = int(r['stake'])
        R[r['player'], s, int(r['seed'])] = (100 * (cash + 2 * float(r['moonTokens'])) / s + 10.4, cash >= s, cash > s, cash >= 200, float(r['spins']), 100 * (min(cash, 5 * s) + 2 * float(r['moonTokens'])) / s + 10.4)
    g = f[:-4] + '-forecast.csv'
    if os.path.exists(g):
        for r in csv.DictReader(open(g)): F[r['player']].append([float(r[k]) for k in ('spin', 'reel', 'pTrue', 'pBest', 'pUnknown')])
P = list(dict.fromkeys(k[0] for k in R)); S = sorted({k[1] for k in R})
P.sort(key=lambda p: ['coinsimple','coin0-m15-m5-x','coin0-m99-m15-x','blind','human','window','roll','full'].index(p))
col = lambda p, s, i: {k[2]: v[i] for k, v in R.items() if k[0] == p and k[1] == s}
ci = lambda x: f'{np.mean(x):.1f} ±{1.96 * np.std(x, ddof=1) / len(x) ** .5:.1f}'
T = {(p, s): {k[2]: v for k, v in R.items() if k[0] == p and k[1] == s} for p in P for s in S}
def across(p, i): # average over the stakes, seed by seed
    ks = set.intersection(*[set(T[p, s]) for s in S]); return {k: np.mean([T[p, s][k][i] for s in S]) for k in ks}
def gap(a, b): ks = sorted(set(a) & set(b)); return ci([a[k] - b[k] for k in ks]) if len(ks) > 1 else '-'
one = lambda d, i: {k: v[i] for k, v in d.items()}
print('| Player | ' + ' | '.join(f'{s // 10} coin' for s in S) + ' | All | Runs |\n' + '| --- ' * (len(S) + 3) + '|')
for p in P: print(f'| {p} | ' + ' | '.join(ci(list(one(T[p, s], 0).values())) for s in S) + f' | {ci(list(across(p, 0).values()))} | {sum(len(T[p, s]) for s in S)} |')
for i, name in ((0, 'Return'), (5, 'Return with every cash-out capped at 5 times the stake (steadier: a few huge wins cannot swing it)'), (1, 'Stake back or better')):
    print('\n' + name + ', against blind and against coin0-m99-m15-x, same seeds')
    for p in P:
        for b in ('blind', 'coin0-m99-m15-x'):
            if b in P and p != b:
                f = 100 if i == 1 else 1; y = lambda d: {k: f * v for k, v in d.items()}
                print(f'| {p} - {b} | ' + ' | '.join(gap(y(one(T[p, s], i)), y(one(T[b, s], i))) for s in S) + f' | {gap(y(across(p, i)), y(across(b, i)))} |')
for i, name in ((1, 'Stake back or better, %'), (2, 'In profit, %'), (3, 'Cash-out of 200+ points, %'), (4, 'Spins'), (5, 'Capped return, %')):
    print('\n' + name)
    for p in P: print(f'| {p} | ' + ' | '.join(f'{(100 if i < 4 else 1) * np.mean([v[i] for v in T[p, s].values()]):.1f}' for s in S) + ' |')
if F:
    print('\nForecast: chance the player gave the card that came up; best single guess; cards they could not name. By spins 2-5, 6-10, 11-20')
    for p in P:
        if p in F:
            a = np.array(F[p]); print(f'| {p} | ' + ' | '.join(' / '.join(f'{100 * x:.0f}%' for x in a[(a[:, 0] >= lo) & (a[:, 0] <= hi)][:, 2:].mean(0)) for lo, hi in ((2, 5), (6, 10), (11, 20))) + ' |')
