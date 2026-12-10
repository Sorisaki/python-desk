# Physics P1: specs for the parallel threads (P1b and P1c)

Written 2026-12-10 by the Physics thread. Parent plan: [physics-rework.md](physics-rework.md) sections 0b (one path, fluency ladder, support for hard problems) and "Revised batches". P1a (new Rigid bodies chapter and the mp-lin-* wiring) is done in the Physics thread, so do not touch `physics-equilibrium.mjs`, `physics-problems-mechanics.mjs` Rigid bodies rows, or the Rigid bodies sims.

## Shared rules (both threads)

- Read `AGENTS.md`, `outputs/python-tutor/AGENTS.md` (Lesson & Exercise Authoring) and the plan sections above first. Run `node library/tools/query-library.mjs --domain physics` before drafting lesson prose; cite repo-safe IDs only; never commit restricted sources.
- Maths available on main (strand `physics-maths`, skill `math-physics`): `mp-calc-derivative-rules`, `-ftc-substitution`, `-taylor`, `-exp-trig`, `-first-order-ode`, `-gradient`, `-line-integral`, and `mp-lin-dot-cross`, `-orthonormal`, `-rotation`, `-gram-schmidt`, `-elimination`, `-symmetric`, `-principal-axes`. Link them with `physicsMathNeeds` in `public/roadmap-prerequisites.mjs` (its test checks every key is a Physics lesson and every value a real lesson). Do not teach again what those lessons teach; link and use it.
- Part IDs and routes stay. A checkpoint, quiz item or problem whose answer or meaning changes gets a new ID (evidence rules in AGENTS.md). The 90 algebra problems stay, marked `level: 'foundation'`, on a Foundations shelf.
- Hard problems use `symbolicProblem()` from `public/physics-symbolic.mjs` with the harness `judge` key (modes value, direction, orthonormal). Give each a named-slip table (`others`, `messages`, `tags`) built from the real misconceptions in `public/misconceptions-physics.mjs`. Keep `phys.*` tag coverage at 54 of 54 ready (`tests/diagnose-physics.test.mjs`); add items rather than remove tags.
- Every chapter gets: two gateway problems, one problem where choosing the tool is the question (fluency ladder rung 3), and one verify-like-a-physicist problem (limits, dimensions, symmetry or conservation).
- Another thread owns page layout, the shared stage component, colour language, MathML and `physics-history.mjs`. Do not edit those. Tell it when you add a part that needs a figure.
- PR body: template headings plus a Textbook comparison section. Run focused tests only (`node --test` on the files you touch, plus `tests/physics*.test.mjs` and `tests/diagnose-physics.test.mjs`); CI runs the rest. New public modules go in the `start.mjs` allowlist. Post a standalone review-request comment (Codex) with the Claude Code footer after each push.

## P1b: rewrite Motion, Forces and Conservation calculus-first

Files: `public/physics-motion.mjs` (4 parts), `physics-forces.mjs` (4), `physics-conservation.mjs` (3), their problem rows in `physics-problems-mechanics.mjs`, quiz items, `physics-quiz-extra.mjs`, checkpoints, and `physicsMathNeeds`.

Content (from plan section 0b):

| Chapter | Calculus | Linear algebra |
| --- | --- | --- |
| Motion | v = dx/dt, a = dv/dt, displacement as an integral; projectile as a vector ODE | r, v, a as vectors in R³; fixed-frame axes as a basis, rotation of axes as a change of basis; Galilean boost as an affine map (r′ = r − ut, v′ = v − u), explicitly not a change of basis |
| Forces | F = dp/dt; drag as a separable ODE; terminal velocity | Components as projections on an orthonormal basis; circular motion as r(t) = R(ωt)r₀, so a = −ω²r by differentiating R; rotating frames, Coriolis and centrifugal terms from dR/dt |
| Conservation | Work as a line integral; F = −∇U; impulse as ∫F dt; rocket equation | Elastic collision as a reflection in mass-weighted momentum space (see the Energy stage in `physics-stages-energy.mjs`: M = diag(1, −e) in the eigenbasis); centre-of-mass frame as an affine shift; conserved quantities as invariants of an orthogonal map |

Acceptance:
1. Every lesson part keeps its ID and route but opens on a motivating problem, then the calculus or linear algebra, then a Python check where it helps. Prose follows the lesson-authoring rules (concrete run before formalising, scaffolded exercises).
2. Each of the 11 parts has at least one problem at rung 2 (set up the integral, equation of motion or matrix yourself, graded as a returned value or function) and the chapter has the three required problems above. At least 3 use `symbolicProblem` with named slips.
3. Foundation shelf: existing algebra problems tagged `level: 'foundation'`, linked from lessons as "missing a step?" refreshers; no evidence lost.
4. `physicsMathNeeds` extended to the new links; tests pass.
5. Tutor tags: new wrong-answer classes map to `phys.*` ids; add quiz items only with one distractor per belief and keyed answers spread over all slots.
6. Textbook comparison against MIT 8.01SC and a Kleppner-level text, saying what a self-learner gets here that the book does not give (named-slip feedback, runnable checks, gateways).

Out of scope: simulations (P1c), Rigid bodies (P1a), history strips and figures (visuals thread).

## P1c: Pyodide simulations for Mechanics (B3)

New files: `public/physics-sims.mjs` (data), `public/physics-sim-ui.mjs` (small fallback panel until the stage component hosts it), `tests/physics-sims.test.mjs`. Contract (already agreed with the visuals thread): `physicsSims` entries `{ id, title, chapter, part, python, params, quantities, model?, breakIt }`; the Python defines `simulate(**params) -> { t, series, events }`. Quantity ids: position, velocity, acceleration, force, momentum, kinetic, potential, thermal, energy, charge, current, voltage, efield, bfield, displacement, time. The bundle has no numpy, so sims are pure Python (`import math` only in graded code; simulation code runs in Pyodide and may use the standard library). Pyodide runs in Node tests, so CI checks every sim.

Required sims (Mechanics):
1. **Drag**: linear and quadratic drag, terminal velocity; compare the simulated v(t) with the analytic 1 − e^(−t/τ) solution. `breakIt`: raise the time step until Euler diverges or ignore drag and see the predicted range fail.
2. **Spring**: Hooke, with a nonlinear stiffness knob; compare with the small-oscillation Taylor model and show where the harmonic approximation fails (period depends on amplitude).
3. **Orbit**: inverse-square gravity in 2D; Euler against RK4 against velocity-Verlet, with energy and angular-momentum drift plotted and the error scaling measured (log error against step size gives the order). `breakIt`: Euler spirals out; the learner sees why symplectic methods exist.
4. **Collision**: 1D and 2D collision with restitution e; conserved quantities as checks, ties to the eigenbasis picture.

Acceptance: each sim has a test that (a) runs `simulate` with defaults and checks conserved or analytic quantities within stated tolerances, (b) checks `events` (e.g. apex, impact), (c) checks the `breakIt` setting really breaks the named property. Each sim ships with two or three problems that read the sim ("predict, run, explain") through `physics-problems-mechanics.mjs`, and the fallback panel renders series as an accessible table plus a simple chart with a text summary. Quantity ids must match the list above. Wave and E&M sims come later and are out of scope.

Coordinate with P1b by part: sims attach to parts via `part`, so use existing part IDs (`physics-acceleration`, `physics-circular`, `physics-energy`, `physics-impulse`, `physics-spring-motion`).
