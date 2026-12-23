"""Closest colour pairs in the suit palette, as seen with normal vision and three simulated colour-vision deficiencies.

python3 research/sims/palette_cvd.py   (OKLab distance; under about 0.07 is hard to tell apart without another cue)
Edit C to test a new palette. Machado et al. 2009 matrices at full severity, applied in linear RGB.
"""
import math
M={'deutan':[[.367,.861,-.228],[.280,.673,.047],[-.012,.043,.969]],'protan':[[.152,1.053,-.205],[.115,.786,.099],[-.004,-.048,1.052]],'tritan':[[1.256,-.077,-.179],[-.078,.931,.148],[.005,.691,.304]]}
C=dict(Swords='#c3def4',Staves='#dab7ff',Cups='#93e0cf',Pentacles='#ffdc83',Major='#ffbfa2',Inverted='#ffa6ac')
lin=lambda v:v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def lab(r,g,b):
    l=.4122*r+.5363*g+.0815*b;m=.2119*r+.6807*g+.1074*b;s=.0883*r+.2817*g+.6300*b
    l,m,s=[max(0,x)**(1/3) for x in(l,m,s)]
    return .2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s
for k in [None,*M]:
    o={}
    for n,h in C.items():
        v=[lin(int(h[i:i+2],16)/255) for i in(1,3,5)]
        if k:v=[min(1,max(0,sum(a*b for a,b in zip(r,v)))) for r in M[k]]
        o[n]=lab(*v)
    d=sorted((math.dist(o[a],o[b]),a,b) for a in o for b in o if a<b)
    print(k or 'normal',[(round(x,3),a,b) for x,a,b in d[:3]])
