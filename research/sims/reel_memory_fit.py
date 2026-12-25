#!/usr/bin/env python3
"""Fits the value table for reel-memory.mjs: expected final payout when the lever is pulled, by coins staked, spin, lead, Pot and offer.
  python3 research/sims/reel_memory_fit.py lab-kit/reports/rm-train-pulls.csv lab-kit/reports/rm-table.json     (needs numpy and scikit-learn)
Payouts over 1,000 points count as 1,000 here, so that one freak run can't bend the table."""
import json, sys
import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor as H
D = np.loadtxt(sys.argv[1], delimiter=',', skiprows=1)
leads = [-1000,-500,-200,-100,-60,-40,-30,-24,-20,-16,-13,-10,-8,-6,-4,-2,0,2,4,6,8,10,13,16,20,25,30,40,60,100,200,500]
pots = [0,5,10,15,20,25,30,35,40,45,50,60,70,80,100,130,170,250,400,700,1200,2500]
out = {'leads': leads, 'pots': pots}
for s in (10, 20, 30, 40):
    d = D[D[:,0] == s]; X, y = d[:,[1,2,3,4]], np.minimum(d[:,5], 1000)
    m = H(max_iter=150, learning_rate=.05, max_leaf_nodes=12, min_samples_leaf=300, l2_regularization=10, monotonic_cst=[0,1,0,0], random_state=0).fit(X, y)
    G = np.array([[sp,l,p,h] for sp in range(20) for h in (0,1) for l in leads for p in pots], float)
    out[s] = np.maximum(m.predict(G), 0).round(2).reshape(20, 2, len(leads), len(pots)).tolist()
    print(s, len(d), 'mean paid', y.mean().round(2), 'R2', round(m.score(X, y), 3))
json.dump(out, open(sys.argv[2], 'w'))
