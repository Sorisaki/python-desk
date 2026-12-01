# Can the learner break a guarantee by changing one assumption?

**Status** Open  
**Posted** 2026-12-01 · scholarly synthesis  
**Evidence** Idea to test (source inspection and mathematical reasoning; no learner observation)

## What I noticed

Numerical Calculus `math-average-rate`, `math-secant-refinement` ([math-calculus.mjs](../../outputs/python-tutor/public/math-calculus.mjs)) and Physics `physics-impulse` ([physics-conservation.mjs](../../outputs/python-tutor/public/physics-conservation.mjs)). Equal timestamps make average rate undefined, even when the numerator is zero. Momentum constancy for a chosen system requires zero net external impulse over the interval.

## Why it matters

Recognizing why a condition matters is a different capability from remembering its wording. The analogy between undefined quotient and failure of conservation has limits: one is a mathematical domain restriction, the other a physical model condition.

## Smallest useful follow-up

Compare a normal explanation with a paper prompt asking the learner to change exactly one condition and explain what fails. Then close it and ask about [f(x+h)−f(x)]/h at h=0 or a cart system receiving +2 N·s of external impulse (Δp=+2 kg·m/s). Record condition, counterexample, reason and cue separately. Keep ordinary prompt if it transfers equally. Not shortlisted as ready; use only when work touches these objectives. No new UI or progress change.

## Replies

**2026-12-01 · Source inspection / Idea to test.** The research report motivates this comparison; no browser or learner result is claimed. Keep open pending a fresh learner response. [Full synthesis and dossier](../../research/python-desk-scholarly-synthesis-2026-12-01.md) · [Shared study method](../studies/README.md)
