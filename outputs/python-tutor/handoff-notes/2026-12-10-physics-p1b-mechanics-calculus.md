# Physics P1b: Motion, Forces and Conservation rewritten calculus-first

**Goal.** The 11 lesson parts of the first three Mechanics chapters teach through calculus and linear algebra: derivative and integral for kinematics, F = dp/dt, drag as a separable ODE, the line integral and F = −∇U, impulse and the rocket equation; rotation of axes, projections on an orthonormal basis, R(ωt) for circular motion and rotating frames, the collision map diag(1, −e) in the mass-weighted basis. Spec: `research/roadmap-plan/physics-p1-specs.md` (PR 133).

**In place.**
- `public/physics-motion.mjs`, `physics-forces.mjs`, `physics-conservation.mjs`: every part keeps its ID and route, keeps its checkpoint (same question, same key), and gains calculus and linear-algebra paragraphs, new `math` lines, and 1 to 3 new Pyodide experiments in `teaching.experiment`. `foundations: [...]` on each part lists the algebra problems that serve as "missing a step?" refreshers.
- `public/physics-mechanics-hard.mjs`: 24 Python-graded problems (`level: 'core'`; rung `setup`, `tool` or `verify`; `gateway: true` on the two hard problems that open each chapter, exported as `gateways`). 22 are `symbolicProblem` tasks with named slips; two verdict tasks use plain cases. Six map a slip to a `phys.*` belief.
- The 90 algebra problems (80 coached and 10 Python) carry `level: 'foundation'`; the Practice index lists core problems first and labels the shelf.
- `physicsMathNeeds` links all 11 parts to the `mp-calc-*` and `mp-lin-*` lessons.
- Six new items in the chapter ideas checks (`physics-quiz-extra.mjs`, appended after the existing items so no keyed slot moves); the three ideas forms are version 2. Lesson-note keys updated.

**Evidence.** `tests/physics-mechanics-hard.test.mjs` (solution passes, starter fails, every named slip is classified, 17 closed forms cross-checked against independent integration or differentiation). Full suite on this branch, `node --test --test-concurrency=4 tests/*.test.mjs`.

**Resume with.** P1c sims attach by part: drag lives in `physics-contact`, orbits and energy in `physics-energy`, collisions in `physics-impulse`. The gateway mechanism (tested out after two unhinted passes) is data only (`gateways`); the UI that uses it is not built.
