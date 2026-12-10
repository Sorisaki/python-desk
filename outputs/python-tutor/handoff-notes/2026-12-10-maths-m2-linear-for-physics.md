# 2026-12-10: Mathematics for physics, tranche M2 (linear algebra)

Claude, thread "Build Maths M2: linear algebra for physics". Fills the M2 half of the `physics-maths` strand that tranche M1 created.

- **Goal:** seven lessons (`mp-lin-dot-cross`, `-orthonormal`, `-rotation`, `-gram-schmidt`, `-elimination`, `-symmetric`, `-principal-axes`) that take the Physics course from 3D vectors to the inertia tensor and its principal axes, using bases, orthogonalisation and the spectral theorem non-trivially.
- **In place:** `public/math-physics-linear.mjs` (blocks, readings, notes, code explainers, starts), `public/math-figures-physics-linear.mjs` (7 figures), `public/math-book-physics-linear.mjs` (7 chapters, 3 applied parts, 7 optional Practice tasks). Tasks `top_axis` and `middle_moment` use the A1 symbolic grader and name the slips (smallest/middle axis, diagonal-middle moment). `start.mjs` allows the figure module. Counts bumped: math-book runs 119, blocks and figures 183, roadmap-locate 508.
- **Evidence:** every lesson, experiment, guide and book example prints the observed text under the bundled Pyodide; figure models checked against independent calculations; solutions pass and plausible wrong answers are diagnosed (`tests/physics-maths-linear.test.mjs`).
- **Resume with:** Physics P1 (Mechanics) can point at the `mp-lin-*` ids. Section numbers in the sources are chapter-level and flagged "to check locally"; Taylor ch. 10, Strang and a numerical linear algebra text are not in the local library.
