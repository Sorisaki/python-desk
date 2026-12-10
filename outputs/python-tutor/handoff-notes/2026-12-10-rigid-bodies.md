# 2026-12-10: Physics P1a, the Rigid bodies chapter

Claude, thread "Redesign the Physics course". New chapter `physics-rigid-bodies` (after Torque and static equilibrium, same Mechanics topic):

- Parts `physics-rotation`, `physics-inertia`, `physics-angular-momentum`, `physics-spin-axes` (`public/physics-rigid-bodies.mjs`). Rotation kinematics and rolling, the moment of inertia as an integral with the parallel-axis theorem, τ = dL/dt with rolling energy, and the inertia tensor with principal axes and free spin (Euler's equations integrated in a runnable check).
- Four new beliefs `phys.rolling-contact-moves`, `phys.inertia-ignores-axis`, `phys.spin-needs-torque`, `phys.l-parallel-omega` (58 phys.* entries, all ready), 3 chapter diagnostics, an ideas-check form `physics-rigid-bodies-ideas` (3 items), 3 quiz items, a model comparison on `physics-inertia`, lesson notes and four figures.
- 8 coached problems and one Python problem (`physics-code-angular-momentum`); `physics-rod-release` is the chapter's fresh independent problem.
- `physicsMathNeeds` now maps the four parts to the Mathematics for physics lessons (`mp-calc-*`, `mp-lin-*`).
- `placeLabels` in `roadmap-course-sky.mjs` searches wider offsets, because an eleventh Physics chapter label did not fit. Pins updated: 11 Physics chapters, 187 blocks, 58 phys.* entries.
