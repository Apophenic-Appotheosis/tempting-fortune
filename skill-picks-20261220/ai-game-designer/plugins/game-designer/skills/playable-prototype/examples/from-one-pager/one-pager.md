# Moth & Lantern — one-page design (v1)

**Fantasy:** You are a night-market lantern maker. Moths drift in from the dark; you place paper
lanterns so the moths carry light to stalls before the market opens.

**Core loop (one night = one level, ~3 min):** place a lantern (costs oil) → moths drift toward the
brightest light within reach → a moth that touches a dark stall lights it (+1 coin, +2 oil back) →
buy the next lantern. Night ends at dawn (180 s) or when all stalls are lit.

**Pillars:** 1. *Light is the only tool* (no direct control of moths). 2. *Every lantern is a trade-off*
(oil is scarce). 3. *Calm, not twitchy* (no fail state; dawn just ends the night).

**Numbers:** grid 9×6; 7 stalls per night; start oil 10; lantern cost 3 oil; lantern reach 2.5 tiles;
moths spawn every 4 s from the left edge, speed 1.2 tiles/s; a lit stall returns 2 oil.
Three nights: night 2 adds wind (moths drift down 0.3 tiles/s), night 3 adds a rival bright stall
that steals moths unless you out-light it.

**Riskiest assumption:** indirect control (placing light, not steering moths) feels satisfying, not
frustrating. **Cheapest test:** three nights; pass if a tester lights ≥5 of 7 stalls on night 2 and
says they wanted to try "one more night".
