**Goal:** Physics rework batch 2b: the same coached problem sets for the two Waves chapters.

**In place:** `public/physics-problems-waves.mjs`: 16 written problems (8 per chapter, warm-up → challenge, Picture / Principle / Set up / Check hints) and 2 Python problems (locate an earthquake from a P–S delay, with the equal-speed case returning None; add sampled pulses point by point). Wired into the Physics bank and `start.mjs`. Practice total in `tests/roadmap-locate.test.mjs` is now 437.

**Evidence:** `node --test tests/physics-problem-sets.test.mjs` 3/3 (Mechanics and Waves answers recomputed; Python solutions pass and starters fail in Pyodide); content check passed.

**Resume with:** batch 2c, Electricity and magnetism problem sets, in `physics-problems-em.mjs`.
