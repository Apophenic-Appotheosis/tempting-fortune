#!/usr/bin/env python3
"""Statistics on batch.mjs output. Python 3 standard library only, nothing to install.

  python3 research/sims/stats.py summary  lab-kit/reports/baseline-1000.csv
  python3 research/sims/stats.py compare  A.csv B.csv        # same players, stakes and seeds, paired by seed
  python3 research/sims/stats.py wallet   lab-kit/reports/baseline-1000.csv [--runs-per-day 5 --days 30]
  python3 research/sims/stats.py feel     lab-kit/reports/baseline-1000.csv
  python3 research/sims/stats.py selftest

Rates carry Wilson 95% intervals; returns and differences carry percentile bootstrap intervals (seeded).
"Prize" is the gross payout and includes the stake, because the stake opens the Pot.
"""
import argparse, collections, csv, math, random, statistics as st, sys

TOKEN = 10  # credits per Moon token

def load(path):
    rows = collections.OrderedDict()
    with open(path, newline='') as f:
        for r in csv.DictReader(f):
            for k in ('stake', 'seed', 'prize', 'spins', 'moves', 'moonTokens', 'firstWinSpin', 'winSpins', 'closeSpins', 'maxPot'):
                r[k] = int(float(r[k]))
            rows.setdefault((r['player'], r['target'], r['stake']), []).append(r)
    return rows

def wilson(k, n, z=1.96):
    if not n: return (0.0, 0.0)
    p = k / n; d = 1 + z*z/n; c = (p + z*z/(2*n)) / d
    h = z * math.sqrt(p*(1-p)/n + z*z/(4*n*n)) / d
    return max(0.0, c-h), min(1.0, c+h)

def boot(xs, reps=1000, seed=7):
    rng = random.Random(seed); n = len(xs)
    ms = sorted(sum(rng.choices(xs, k=n)) / n for _ in range(reps))
    return ms[int(.025*reps)], ms[int(.975*reps)-1]

pc = lambda x: f'{100*x:.1f}%'
rng_ = lambda a: f'{100*a[0]:.0f}–{100*a[1]:.0f}'
q = lambda xs, p: sorted(xs)[min(len(xs)-1, int(p*len(xs)))]

def summary(path):
    print('| Player | Target | Stake | Runs | Return (95%) | + tokens | Net win (95%) | Avg win | Median win | ≥20× (95%) | p99 / max | Bust | Last call loss | Top 1% share | Tokens | Spins |')
    print('|' + ' --- |'*16)
    for (p, t, s), rs in load(path).items():
        n = len(rs); x = [r['prize']/s for r in rs]; wins = [v for v in x if v > 1]; sm = sum(v >= 20 for v in x)
        tok = sum(r['moonTokens'] for r in rs)/n; pz = sorted((r['prize'] for r in rs), reverse=True)
        share = sum(pz[:max(1, n//100)])/sum(pz) if sum(pz) else 0
        o = collections.Counter(r['outcome'] for r in rs)
        print(f"| {p} | ×{t} | {s} | {n} | {pc(st.mean(x))} ({rng_(boot(x))}) | {pc(st.mean(x)+tok*TOKEN/s)} | {pc(len(wins)/n)} ({rng_(wilson(len(wins), n))}) | "
              f"{st.mean(wins) if wins else 0:.1f}× | {st.median(wins) if wins else 0:.1f}× | {pc(sm/n)} ({100*wilson(sm,n)[0]:.1f}–{100*wilson(sm,n)[1]:.1f}) | {q(pz,.99)} / {pz[0]} | "
              f"{pc(o['Bust']/n)} | {pc(o['Last call loss']/n)} | {pc(share)} | {tok:.2f} | {st.mean(r['spins'] for r in rs):.1f} |")

def compare(a, b):
    A, B = load(a), load(b)
    print('| Player | Target | Stake | Pairs | Return A | Return B | B − A (95%) | Clear? |'); print('|' + ' --- |'*8)
    for k in A:
        if k not in B: continue
        bs = {r['seed']: r for r in B[k]}; pairs = [(r['prize']/k[2], bs[r['seed']]['prize']/k[2]) for r in A[k] if r['seed'] in bs]
        if not pairs: continue
        d = [y-x for x, y in pairs]; ci = boot(d)
        print(f"| {k[0]} | ×{k[1]} | {k[2]} | {len(d)} | {pc(st.mean(x for x,_ in pairs))} | {pc(st.mean(y for _,y in pairs))} | {100*st.mean(d):+.1f} pts ({100*ci[0]:+.0f} to {100*ci[1]:+.0f}) | {'yes' if ci[0]*ci[1] > 0 else 'no clear difference'} |")

def wallet(path, per_day, days, players=2000, seed=11):
    """Resamples whole runs. Wallet 30; daily 10; a run that leaves under 10 gets the rescue 10 (game code, finish())."""
    print(f'{players} simulated players, {per_day} runs a day for {days} days, always the same stake when affordable (else 10).')
    print('| Player | Stake | Median wallet end | p10 / p90 | Rescues per 100 runs | Free credits per run | Runs losing real credits |'); print('|' + ' --- |'*7)
    R = load(path)
    for (p, t, s), rs in R.items():
        if t != '1': continue
        small = R.get((p, t, 10), rs) ; rng = random.Random(seed); ends = []; resc = free = paid = total = 0
        for _ in range(players):
            w = 30
            for d in range(days):
                if d: w += 10; free += 10
                for _ in range(per_day):
                    src, stake = (rs, s) if w >= s else (small, 10)
                    r = rng.choice(src); b = w; w += r['prize'] - stake + r['moonTokens']*TOKEN; total += 1
                    if w < 10: w += 10; resc += 1; free += 10
                    paid += w < b
            ends.append(w)
        print(f"| {p} | {s} | {st.median(ends):.0f} | {q(ends,.1)} / {q(ends,.9)} | {100*resc/total:.0f} | {free/total:.1f} | {pc(paid/total)} |")

def feel(path):
    """What the run is like: when the first chance to cash out comes, close losses, dry runs."""
    print('| Player | Stake | Runs offered a cash-out | First offer, median spin | Spins within 5 points, per run | Runs that paid under the stake | Longest losing streak in 20 runs, median |'); print('|' + ' --- |'*7)
    for (p, t, s), rs in load(path).items():
        n = len(rs); f = [r['firstWinSpin'] for r in rs if r['firstWinSpin'] > 0]; rng = random.Random(3); streaks = []
        for _ in range(1000):
            best = cur = 0
            for r in rng.choices(rs, k=20):
                cur = 0 if r['prize'] > s else cur+1; best = max(best, cur)
            streaks.append(best)
        print(f"| {p} | {s} | {pc(len(f)/n)} | {st.median(f) if f else '-'} | {st.mean(r['closeSpins'] for r in rs):.1f} | {pc(sum(0 < r['prize'] < s for r in rs)/n)} | {st.median(streaks):.0f} |")

def selftest():
    lo, hi = wilson(33, 100); assert abs(lo-.2456) < .001 and abs(hi-.4270) < .001, (lo, hi)
    rng = random.Random(1); hit = 0
    for i in range(200):
        a = boot([rng.random() for _ in range(100)], 300, i); hit += a[0] <= .5 <= a[1]
    assert .88 <= hit/200 <= .99, hit/200
    print('selftest ok · bootstrap coverage', hit/200)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=['summary', 'compare', 'wallet', 'feel', 'selftest']); ap.add_argument('files', nargs='*')
    ap.add_argument('--runs-per-day', type=int, default=5); ap.add_argument('--days', type=int, default=30)
    a = ap.parse_args()
    if a.cmd == 'selftest': selftest()
    elif a.cmd == 'compare': compare(*a.files[:2])
    elif a.cmd == 'wallet': wallet(a.files[0], a.runs_per_day, a.days)
    else: globals()[a.cmd](a.files[0])
