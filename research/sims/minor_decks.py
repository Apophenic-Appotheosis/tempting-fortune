#!/usr/bin/env python3
"""Tables for minor-decks.mjs (statistician, 2026-12-25). Needs numpy.
  python3 research/sims/minor_decks.py pot  lab-kit/reports/minors-pot.csv [more pot files]
  python3 research/sims/minor_decks.py play lab-kit/reports/minors-casual.csv [more play files]
Differences are paired by seed. Means: mean +/- 1.96 standard errors. Middles and percentiles: bootstrap over seeds, 1,000 resamples.
Returns include the exact 10.4 points of the Fortune draw, which was switched off in the runs."""
import csv, sys
import numpy as np
rng = np.random.default_rng(1)
ints = lambda s: [int(float(x)) for x in s.split('|')]
MARKS = [4, 8, 12, 16, 20]

def ci(x):
    x = np.asarray(x, float)
    return x.mean(), 1.96 * x.std(ddof=1) / np.sqrt(len(x)) if len(x) > 1 else float('nan')
def boot(x, y, f, n=1000):
    """Paired bootstrap of f(y) - f(x)."""
    k = len(x); i = rng.integers(0, k, (n, k)); d = [f(y[j]) - f(x[j]) for j in i]
    return f(y) - f(x), np.percentile(d, 2.5), np.percentile(d, 97.5)

def path(start, d):
    """Pot after each of 20 spins from the running total; 0 from the bust on."""
    p = start + np.cumsum(d, 1); dead = np.maximum.accumulate(p <= 0, 1)
    return np.where(dead, 0, p)

def pot(files):
    rows = [r for f in files for r in csv.DictReader(open(f))]
    cells = {}
    for r in rows: cells.setdefault((r['deck'], r['arm'], r['stake']), {})[int(r['seed'])] = r
    data = {}
    for key, c in cells.items():
        deck, arm, stake = key; seeds = sorted(c)
        if stake == 'all':
            D = np.array([ints(c[s]['delta']) for s in seeds]); H = np.array([ints(c[s]['drawnHidden']) for s in seeds])
            B = np.array([ints(c[s]['heldBack']) for s in seeds]); K = np.array([ints(c[s]['stuck']) for s in seeds])
            data[deck, arm] = dict(seeds=seeds, D=D, H=H, B=B, K=K, inv=np.array([int(c[s]['inverted']) for s in seeds]), P={n: path(n, D) for n in (10, 40)})
        else:
            fill = lambda s: (lambda p: p + [p[-1]] * (20 - len(p)))(ints(c[s]['pot']))
            P = np.array([fill(s) for s in seeds]); d = np.concatenate([ints(c[s]['delta']) for s in seeds])
            end = [c[s]['end'] for s in seeds]
            data.setdefault((deck, arm), dict(P={}, end={}, d={}))
            data[deck, arm]['P'][int(stake)] = P; data[deck, arm]['end'][int(stake)] = end; data[deck, arm]['d'][int(stake)] = d
    for (deck, arm), x in data.items():
        if 'D' in x:
            D = x['D']; m, h = ci(D.mean(1)); f, fh = ci(D[:, 0]); e1, _ = ci(D[:, :4].mean(1)); e5, _ = ci(D[:, 16:].mean(1))
            print(f"\n{deck} {arm}  runs {len(D)}  inverted/run mean {x['inv'].mean():.2f} sd {x['inv'].std():.2f}")
            print(f"  points a spin {m:.2f} +/-{h:.2f}  sd {D.std():.1f}  5th {np.percentile(D,5):.0f}  95th {np.percentile(D,95):.0f}  below zero {100*(D<0).mean():.1f}%  first spin {f:.2f}+/-{fh:.2f}  spins 1-4 {e1:.2f}  17-20 {e5:.2f}")
            print(f"  face down {x['H'].mean():.3f}/spin  held back {ci(x['B'].mean(1))[0]:.2f}+/-{ci(x['B'].mean(1))[1]:.2f}  stuck reels at 4,8,12,16,20: {[round(float(x['K'][:, k-1].mean()), 2) for k in MARKS]}  20-spin total sd {D.sum(1).std():.1f}")
        for n, P in sorted(x['P'].items()):
            q = [tuple(int(v) for v in np.percentile(P[:, k-1], [50, 10, 90])) for k in MARKS]
            bust = (P[:, -1] <= 0) if 'D' in x else np.array([e == 'bust' for e in x['end'][n]])
            peak = P.max(1)
            extra = '' if 'D' in x else f"  stopped early by Death {100*np.mean([e=='death' for e in x['end'][n]]):.0f}%  points a spin {x['d'][n].mean():.1f} sd {x['d'][n].std():.1f} 5th {np.percentile(x['d'][n],5):.0f} 95th {np.percentile(x['d'][n],95):.0f}"
            print(f"  start {n}: median (10th-90th) at 4,8,12,16,20: " + '  '.join(f'{a} ({b}-{c})' for a, b, c in q) + f"  bust {100*bust.mean():.1f}%  reach100 {100*(peak>=100).mean():.1f}%  reach200 {100*(peak>=200).mean():.1f}%  runs {len(P)}{extra}")
    print('\nPAIRED DIFFERENCES (second minus first), 95%')
    for deck in ('suit', 'minor'):
        for a, b in (('A', 'B'), ('C', 'D'), ('A', 'C'), ('B', 'D'), ('A', 'D'), ('D', 'E40'), ('D', 'E45'), ('D', 'E50')):
            if (deck, a) not in data or (deck, b) not in data or 'D' not in data[deck, a]: continue
            x, y = data[deck, a], data[deck, b]; s = sorted(set(x['seeds']) & set(y['seeds']))
            i = np.searchsorted(x['seeds'], s); j = np.searchsorted(y['seeds'], s)
            m, h = ci(y['D'][j].mean(1) - x['D'][i].mean(1)); out = f'{deck} {b}-{a} n={len(s)}  points a spin {m:+.2f}+/-{h:.2f}'
            for n in (10, 40):
                P, Q = x['P'][n][i], y['P'][n][j]
                med = boot(P[:, -1], Q[:, -1], np.median); p90 = boot(P[:, -1], Q[:, -1], lambda v: np.percentile(v, 90))
                r1 = ci(100.0 * ((Q.max(1) >= 100).astype(float) - (P.max(1) >= 100))); r2 = ci(100.0 * ((Q.max(1) >= 200).astype(float) - (P.max(1) >= 200))); bu = ci(100.0 * ((Q[:, -1] <= 0).astype(float) - (P[:, -1] <= 0)))
                out += f'\n    start {n}: spin20 median {med[0]:+.0f} ({med[1]:+.0f} to {med[2]:+.0f})  90th {p90[0]:+.0f} ({p90[1]:+.0f} to {p90[2]:+.0f})  reach100 {r1[0]:+.1f}+/-{r1[1]:.1f}  reach200 {r2[0]:+.1f}+/-{r2[1]:.1f}  bust {bu[0]:+.1f}+/-{bu[1]:.1f}'
            print(out)
    print('\nAVERAGE EFFECT OF ONE CHANGE, 95%: points a spin; then for 1 and 4 coins: middle and 90th pct at spin 20, reach 200, bust')
    for deck in ('suit', 'minor'):
        if any((deck, a) not in data for a in 'ABCD') or any(data[deck, a]['seeds'] != data[deck, 'A']['seeds'] for a in 'BCD'): continue
        for label, plus, minus in (('even deal (B, D against A, C)', 'BD', 'AC'), ('hidden 1 in 5 (C, D against A, B)', 'CD', 'AB')):
            both = lambda f: sum(f(data[deck, a]) for a in plus) / len(plus) - sum(f(data[deck, a]) for a in minus) / len(minus)
            m, h = ci(both(lambda x: x['D'].mean(1))); out = [f'{m:+.2f}+/-{h:.2f}']
            for n in (10, 40):
                I = rng.integers(0, len(data[deck, 'A']['seeds']), (400, len(data[deck, 'A']['seeds'])))
                for q in (50, 90):
                    b = [both(lambda x: np.percentile(x['P'][n][i, 19], q)) for i in I]
                    out.append(f"{both(lambda x: np.percentile(x['P'][n][:, 19], q)):+.0f} ({np.percentile(b, 2.5):+.0f} to {np.percentile(b, 97.5):+.0f})")
                for f in (lambda x: 100.0 * (x['P'][n].max(1) >= 200), lambda x: 100.0 * (x['P'][n][:, -1] <= 0)):
                    m, h = ci(both(f)); out.append(f'{m:+.1f}+/-{h:.1f}')
            print(deck, label, ' | '.join(out))

def play(files):
    cells = {}
    for f in files:
        for r in csv.DictReader(open(f)): cells.setdefault((r['deck'], r['player'], int(r['stake']), r['arm']), {})[int(r['seed'])] = r
    num = lambda r, k: float(r[k]) if r[k] != '' else np.nan
    ret = lambda r: 100 * float(r['prize']) / float(r['stake']) + 10.4
    for key in sorted(cells):
        c = cells[key]; R = list(c.values()); stake = key[2]; n = len(R)
        m, h = ci([ret(r) for r in R]); offer = ci([100.0 * (r['offerSpin'] != '0') for r in R]); back = ci([100.0 * (float(r['prize']) >= stake) for r in R]); prof = 100 * np.mean([float(r['prize']) > stake for r in R])
        paid = np.array([float(r['prize']) for r in R if float(r['prize']) > 0]); bust = 100 * np.mean([r['outcome'] == 'Bust' for r in R])
        runaway = 100 * np.mean([float(r['prize']) == 0 and float(r['maxPot']) >= 100 for r in R]); err = sum(r['error'] != '' for r in R)
        leads = []
        for k in (4, 8, 12):
            v = np.array([num(r, f'lead{k}') for r in R]); going = ~np.isnan(v); p = np.array([num(r, f'pot{k}') for r in R])[going]; l = np.array([num(r, f'lot{k}') for r in R])[going]
            leads.append(f'{np.median(v[going]):+.0f} (Pot {np.median(p):.0f}, Lot {np.median(l):.0f}, {100*going.mean():.0f}% going)' if going.any() else '-')
        print(f"{key[0]} {key[1]} {stake//10}c {key[3]} n={n}  return {m:.0f}+/-{h:.0f}  offer ever {offer[0]:.0f}+/-{offer[1]:.0f}%  back {back[0]:.0f}+/-{back[1]:.0f}%  profit {prof:.0f}%  bust {bust:.0f}%  paid median {np.median(paid) if len(paid) else 0:.0f} 95th {np.percentile(paid,95) if len(paid) else 0:.0f} max {paid.max() if len(paid) else 0:.0f}  spins {np.mean([float(r['spins']) for r in R]):.1f}  lost with Pot 100+ {runaway:.0f}%  maxPot 95th {np.percentile([float(r['maxPot']) for r in R],95):.0f}  hidden/spin {np.mean([float(r['hiddenPerSpin']) for r in R]):.2f}  lead 4/8/12: {' / '.join(leads)}  errors {err}")
    print('\nPAIRED DIFFERENCES, 95%. even = (B+D)-(A+C) halved, hidden = (C+D)-(A+B) halved')
    for deck, player, stake in sorted({k[:3] for k in cells}):
        g = {a: cells.get((deck, player, stake, a)) for a in 'ABCD'}
        def line(label, plus, minus):
            if any(not g[a] for a in plus + minus): return
            s = sorted(set.intersection(*[set(g[a]) for a in plus + minus]))
            def d(f): return ci([sum(f(g[a][x]) for a in plus) / len(plus) - sum(f(g[a][x]) for a in minus) / len(minus) for x in s])
            both = lambda k: [sum(num(g[a][x], k) for a in plus) / len(plus) - sum(num(g[a][x], k) for a in minus) / len(minus) for x in s if not any(np.isnan(num(g[a][x], k)) for a in plus + minus)]
            r, o, b = d(ret), d(lambda r: 100.0 * (r['offerSpin'] != '0')), d(lambda r: 100.0 * (float(r['prize']) >= stake)); L = [(ci(both(f'{w}4')), len(both(f'{w}4'))) for w in ('pot', 'lot', 'lead')]
            print(f"{deck} {player} {stake//10}c {label} n={len(s)}  return {r[0]:+.0f}+/-{r[1]:.0f}  offer {o[0]:+.0f}+/-{o[1]:.0f}  back {b[0]:+.0f}+/-{b[1]:.0f}  at spin 4 (n={L[0][1]}): Pot {L[0][0][0]:+.1f}+/-{L[0][0][1]:.1f} Lot {L[1][0][0]:+.1f}+/-{L[1][0][1]:.1f} lead {L[2][0][0]:+.1f}+/-{L[2][0][1]:.1f}")
        line('even  ', 'BD', 'AC'); line('hidden', 'CD', 'AB'); line('D-A   ', 'D', 'A'); line('D-B   ', 'D', 'B')
    # The same, averaged over every deck and stake: one number a seed.
    measures = {'return': ret, 'offer': lambda r: 100.0 * (r['offerSpin'] != '0'), 'Pot 4': lambda r: num(r, 'pot4'), 'Lot 4': lambda r: num(r, 'lot4'), 'lead 4': lambda r: num(r, 'lead4')}
    def pooled(label, pairs):
        for k, f in measures.items():
            by = {}
            for plus, minus in pairs:
                for x in set.intersection(*[set(c) for c in plus + minus]):
                    v = sum(f(c[x]) for c in plus) / len(plus) - sum(f(c[x]) for c in minus) / len(minus)
                    if not np.isnan(v): by.setdefault(x, []).append(v)
            if len(by) > 1: m, h = ci([np.mean(v) for v in by.values()]); print(f'{label} {k} {m:+.1f}+/-{h:.1f} seeds {len(by)}')
    groups = sorted({k[:3] for k in cells})
    for player in sorted({g[1] for g in groups}):
        full = [g for g in groups if g[1] == player and all(g + (a,) in cells for a in 'ABCD')]
        for label, plus, minus in (('even', 'BD', 'AC'), ('hidden', 'CD', 'AB')): pooled(f'ALL {player} {label}', [([cells[g + (a,)] for a in plus], [cells[g + (a,)] for a in minus]) for g in full])
        for arm in 'BD': pooled(f'ALL {player} {arm} turning cards over minus not', [([cells[g[0], player + ':reveal', g[2], arm]], [cells[g + (arm,)]]) for g in groups if g[1] == player and (g[0], player + ':reveal', g[2], arm) in cells and g + (arm,) in cells])
    # Turning face-down cards over against leaving them, same bot, same seeds.
    for deck, player, stake, arm in sorted(cells):
        o = cells.get((deck, player + ':reveal', stake, arm))
        if not o: continue
        c = cells[deck, player, stake, arm]; s = sorted(set(c) & set(o))
        r = ci([ret(o[x]) - ret(c[x]) for x in s]); b = ci([100.0 * ((float(o[x]['prize']) >= stake) - (float(c[x]['prize']) >= stake)) for x in s]); f = ci([100.0 * ((o[x]['offerSpin'] != '0') - (c[x]['offerSpin'] != '0')) for x in s])
        print(f'{deck} {player} {stake//10}c {arm} reveal minus not n={len(s)}  return {r[0]:+.0f}+/-{r[1]:.0f}  offer {f[0]:+.0f}+/-{f[1]:.0f}  back {b[0]:+.0f}+/-{b[1]:.0f}')

if __name__ == '__main__':
    {'pot': pot, 'play': play}[sys.argv[1]](sys.argv[2:])
