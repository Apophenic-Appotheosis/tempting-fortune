#!/usr/bin/env python3
"""Tables for reel-memory.mjs output. Needs numpy.
  python3 research/sims/reel_memory_stats.py lab-kit/reports/rm-*.csv
  --vs blind,coin0-m99-m15-x   bots to compare every other bot with, on the same seeds
  --stakes 10,30,40            leave out a stake, e.g. to pool two versions of the game that differ only at 2 coins
It skips *-pulls.csv, and reads *-forecast.csv and *-choices.csv when they sit beside a named file.
Return = cash-outs + 2 points a Moon token, over the stake, + 10.4 for the Fortune draw at its exact value (drawn prizes are taken out run by run).
"All" averages the stakes deal by deal. Intervals are 95%, from the spread between deals (seeds)."""
import argparse, csv, os
from collections import Counter, defaultdict
import numpy as np

a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('files', nargs='+'); a.add_argument('--vs', default='blind,coin0-m99-m15-x'); a.add_argument('--stakes')
a = a.parse_args()
ORDER = ['coinsimple', 'casual5', 'casual5any', 'coin0-m15-m5-x', 'coin0-m99-m15-x', 'digit3', 'hurried', 'person', 'moves', 'cash', 'blind', 'human', 'window', 'roll', 'full']
only = {int(s) for s in a.stakes.split(',')} if a.stakes else None
RETURN, CAPPED, BACK, PROFIT, NOTHING, BIG, SPINS = range(7)
T, forecast, choices, errors = defaultdict(dict), defaultdict(list), [], 0
for f in a.files:
    if f.endswith(('-forecast.csv', '-pulls.csv', '-choices.csv')): continue
    for r in csv.DictReader(open(f)):
        s = int(r['stake'])
        if only and s not in only: continue
        if r['error']: errors += 1; continue
        cash, moon = float(r['prize']) - float(r['drawPoints']), 2 * float(r['moonTokens'])
        T[r['player'], s][int(r['seed'])] = (100 * (cash + moon) / s + 10.4, 100 * (min(cash, 5 * s) + moon) / s + 10.4, 100 * (cash >= s), 100 * (cash > s), 100 * (cash == 0), 100 * (cash >= 200), float(r['spins']), cash / s)
    for kind in ('forecast', 'choices'):
        g = f'{f[:-4]}-{kind}.csv'
        if os.path.exists(g):
            for r in csv.DictReader(open(g)):
                if kind == 'forecast': forecast[r['player']].append([float(r[k]) for k in ('spin', 'pTrue', 'pBest', 'pUnknown')])
                elif not only or int(r['stake']) in only: choices.append(r)
S = sorted({k[1] for k in T}); P = sorted({k[0] for k in T}, key=lambda p: (ORDER.index(p) if p in ORDER else 99, p))
if errors: print(errors, 'runs with errors left out\n')

def deals(p, i):  # one column per stake, then the average over the stakes for deals played at all of them
    cols = [{k: v[i] for k, v in T[p, s].items()} for s in S]; both = set.intersection(*map(set, cols))
    return cols + [{k: np.mean([c[k] for c in cols]) for k in both}]
def ci(x): x = np.array(list(x)); return f'{x.mean():.1f} ±{1.96 * x.std(ddof=1) / len(x) ** .5:.1f}' if len(x) > 1 else '-'
def gap(x, y): return ci(x[k] - y[k] for k in x.keys() & y.keys())
def table(title, rows, last='All'):
    print(f'\n{title}\n| Bot | ' + ' | '.join(f'{s // 10} coin{"s" * (s > 10)}' for s in S) + f' | {last} |\n' + '| --- ' * (len(S) + 2) + '|')
    for name, cells in rows: print(f'| {name} | ' + ' | '.join(cells) + ' |')

table('Return, %', [(f'{p} ({len(deals(p, 0)[-1])} deals)', [ci(c.values()) for c in deals(p, RETURN)]) for p in P])
for i, name in ((RETURN, 'Return'), (CAPPED, 'Return with cash-outs capped at 5 times the stake (steadier, because a few huge wins cannot swing it)'), (BACK, 'Stake back or better')):
    for b in a.vs.split(','):
        if b in P: table(f'{name}: difference from {b} on the same deals, points', [(p, [gap(x, y) for x, y in zip(deals(p, i), deals(b, i))]) for p in P if p != b])
for i, name in ((CAPPED, 'Return with cash-outs capped at 5 times the stake, %'), (BACK, 'Stake back or better, %'), (PROFIT, 'In profit, %'), (NOTHING, 'Lost everything, %'), (BIG, 'Cash-out of 200 points or more, %'), (SPINS, 'Spins played')):
    table(name, [(p, [f'{np.mean(list(c.values())):.1f}' for c in deals(p, i)]) for p in P])
STEPS = ((0, 0, 'nothing'), (.001, .999, 'part'), (1, 1, 'stake back'), (1.001, 1.999, 'under 2x'), (2, 4.999, '2x to 5x'), (5, 999, '5x and up'))
print('\nWhere the return comes from: share of runs, and points of return they add (draw and Moon left out)')
for s in S:
    print(f'\n| {s // 10} coin{"s" * (s > 10)} | ' + ' | '.join(n for *_, n in STEPS) + ' |\n' + '| --- ' * (len(STEPS) + 1) + '|')
    for p in P:
        x = np.array([v[7] for v in T[p, s].values()])
        print(f'| {p} | ' + ' | '.join(f'{100 * m.mean():.0f}%, {100 * x[m].sum() / len(x):.0f}' for m in ((x >= lo) & (x <= hi) for lo, hi, _ in STEPS)) + ' |')
if forecast:
    print('\nForecast of the next card: chance the player gave the card that came up / best single guess / chance on cards they could not name\n| Bot | spins 2 to 5 | 6 to 10 | 11 to 20 |\n| --- | --- | --- | --- |')
    for p in P:
        if p in forecast:
            x = np.array(forecast[p]); print(f'| {p} | ' + ' | '.join(' / '.join(f'{100 * v:.0f}%' for v in x[(x[:, 0] >= lo) & (x[:, 0] <= hi)][:, 1:].mean(0)) for lo, hi in ((2, 5), (6, 10), (11, 20))) + ' |')
if choices:
    kind = lambda c: c.split(':')[0]
    print(f'\nWhat blind did where the old bot would have done something else ({len(choices)} choices). "Offer" is the cash-out on the table.\n| Offer | Choices | Same kind of choice | Most common differences |\n| --- | --- | --- | --- |')
    for o, name in (('none', 'none'), ('under', 'less than the stake'), ('even', 'the stake'), ('profit', 'a profit')):
        x = [r for r in choices if r['offer'] == o]
        if not x: continue
        c = Counter((kind(r['old']), kind(r['did'])) for r in x); n = len(x)
        print(f'| {name} | {n} | {100 * sum(v for k, v in c.items() if k[0] == k[1]) / n:.0f}% | ' + ', '.join(f'{k[0]} became {k[1]} {100 * v / n:.0f}%' for k, v in c.most_common() if k[0] != k[1] and v / n > .03) + ' |')
