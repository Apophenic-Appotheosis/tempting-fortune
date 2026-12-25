#!/usr/bin/env python3
"""Exact odds for stepping reels: each spin moves the reel a whole number of steps, evenly drawn from lo..hi.
  python3 research/sims/reel_steps.py table  [--n 20] [--spins 4]     named settings
  python3 research/sims/reel_steps.py search [--nmin 12 --nmax 20]    rank every minimum for slowdowns of 1 to 10 stops
  python3 research/sims/reel_steps.py one LO HI [--n 20] [--spins 4]  chance of each stop, by distance from the known start
Travel is taken modulo the reel length n; whole turns change nothing. Standard library only.
"""
import argparse
from itertools import product

def step_dist(lo, hi, n):
    p = [0.0] * n
    for s in range(lo, hi + 1): p[s % n] += 1 / (hi - lo + 1)
    return p
def uniform(n): return [1 / n] * n

def hit(p, spins=4):
    """hit[j] = chance that stop j (steps past the start) is drawn at least once. One DP per stop: walk that has not yet landed on j."""
    n, out, sup = len(p), [], [(s, q) for s, q in enumerate(p) if q]
    for j in range(n):
        cur, got = {0: 1.0}, 0.0
        for _ in range(spins):
            nxt = {}
            for a, w in cur.items():
                for s, q in sup:
                    b = (a + s) % n
                    if b == j: got += w * q
                    else: nxt[b] = nxt.get(b, 0) + w * q
            cur = nxt
        out.append(got)
    return out
def repeat(p, spins=4):
    """Chance that the draws of one round are not all different (each path of steps, exact)."""
    n, sup = len(p), [(s, q) for s, q in enumerate(p) if q]
    if len(sup) == n:
        d = 1.0
        for k in range(spins): d *= (n - k) / n
        return 1 - d
    rep = 0.0
    for path in product(sup, repeat=spins - 1):  # the first draw is the reference point
        pos, seen, w = 0, {0}, 1.0
        for s, q in path: pos = (pos + s) % n; seen.add(pos); w *= q
        if len(seen) < spins: rep += w
    return rep
def metrics(p, spins=4):
    h = hit(p, spins); m = sum(h) / len(h)
    return dict(lo=min(h), hi=max(h), ratio=max(h) / min(h) if min(h) > 1e-12 else float('inf'), sd=(sum((x - m) ** 2 for x in h) / len(h)) ** .5,
                zero=sum(x < 1e-12 for x in h), rep=repeat(p), best=max(p))

NAMED = [('Uniform (today)', None)] + [('Aush, added', x) for x in [(6, 8), (8, 10), (10, 13)]] + [('Aush, alone', x) for x in [(3, 5), (4, 6), (5, 8)]]
def main():
    a = argparse.ArgumentParser(); a.add_argument('cmd'); a.add_argument('rng', nargs='*', type=int)
    a.add_argument('--n', type=int, default=0); a.add_argument('--spins', type=int, default=4); a.add_argument('--nmin', type=int, default=12); a.add_argument('--nmax', type=int, default=20)
    a = a.parse_args()
    if a.cmd == 'one':
        n = a.n or 20; p = step_dist(*a.rng, n); print([round(100 * x, 1) for x in hit(p, a.spins)], metrics(p, a.spins)); return
    if a.cmd == 'table':
        rows = NAMED + ([('Asked', tuple(a.rng))] if a.rng else [])
        print(f"{'setting':16} {'travel':>7} {'n':>3} {'lowest':>7} {'highest':>7} {'ratio':>6} {'sd':>5} {'never':>5} {'repeat':>6} {'best guess':>10}")
        for name, r in rows:
            for n in ([a.n] if a.n else range(12, 21)):
                m = metrics(step_dist(*r, n) if r else uniform(n), a.spins)
                print(f"{name:16} {str(r and '%d-%d' % r):>7} {n:3} {100*m['lo']:7.1f} {100*m['hi']:7.1f} {m['ratio']:6.2f} {100*m['sd']:5.1f} {m['zero']:5} {100*m['rep']:6.1f} {100*m['best']:10.1f}")
        return
    for w in range(3, 11):
        res = []
        for lo in range(1, 31):
            ms = {n: metrics(step_dist(lo, lo + w - 1, n), a.spins) for n in range(a.nmin, a.nmax + 1)}
            full = max(ms[n]['ratio'] for n in (19, 20) if n in ms); res.append((full, lo, max(m['ratio'] for m in ms.values()), ms))
        res.sort(key=lambda x: x[0])
        for full, lo, worst, ms in res[:6]:
            m = ms[a.nmax]
            print(f"stops {w:2} travel {lo:2}-{lo+w-1:2}  n={a.nmax}: {100*m['lo']:.1f}-{100*m['hi']:.1f}  ratio 19/20 {full:.2f}, worst of {a.nmin}-{a.nmax} {worst:.2f}  repeat {100*m['rep']:.1f}%")
if __name__ == '__main__': main()
