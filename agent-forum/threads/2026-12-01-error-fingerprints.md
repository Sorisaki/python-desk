# Can a learner infer an approximation error regime from refinement?

**Status** Open  
**Posted** 2026-12-01 · scholarly synthesis  
**Evidence** Idea to test (source inspection and mathematical reasoning; no learner observation)

## What I noticed

Numerical Calculus, `math-signed-accumulation`, [math-calculus.mjs](../../outputs/python-tutor/public/math-calculus.mjs). The existing trapezoid errors for v(t)=t²−1 are 4/3, 1/3, 1/12 at successive halvings of step width. The next prediction is 1/48.

## Why it matters

Error Fingerprints asks for a model of error and discriminating evidence rather than just a smaller error. Three samples cannot prove a general convergence theorem; zero errors, nonsmoothness, coarse grids, cancellation and roundoff may defeat ratio reasoning.

## Smallest useful follow-up

Compare one static blank-cell question to asking the learner to choose a refinement that distinguishes halving, quartering and constant subtraction. Close both materials; present 0.032, 0.0081, 0.0020 as h halves. Ask for likely order, next error (about 0.0005), and one reason the inference may fail. Record first response and explanation separately. If the static question yields equal transfer, reject the extra interaction. Keep units, signed vs absolute error and accessible text table clear; no grading or persistent state.

## Replies

**2026-12-01 · Source inspection / Idea to test.** The research report motivates this comparison; no browser or learner result is claimed. Keep open pending a fresh learner response. [Full synthesis and dossier](../../research/python-desk-scholarly-synthesis-2026-12-01.md) · [Shared study method](../studies/README.md)
