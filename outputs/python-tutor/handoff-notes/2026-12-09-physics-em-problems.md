**Goal:** Physics rework batch 2c: coached problem sets for the four Electricity and magnetism chapters.

**In place:** `public/physics-problems-em.mjs`: 32 written problems (8 per chapter, warm-up → challenge, Picture / Principle / Set up / Check hints) and 4 Python problems (fields on a line with a None at a point charge, parallel resistors with a short circuit, a magnetic force cross product, a sliding-rod generator with energy balance and an R = 0 case). Wired into the Physics bank and `start.mjs`. Practice total in `tests/roadmap-locate.test.mjs` is now 482.

**Evidence:** `node --test tests/physics-problem-sets.test.mjs` 3/3 (all 80 written problems recomputed; all 10 Python problems pass with their solutions and fail with their starters in Pyodide); content check passed.

**Resume with:** batch 3, Pyodide simulations (drag, spring, RC, orbit) per `research/roadmap-plan/physics-rework.md` section 0.
