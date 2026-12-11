# Differential equations route: build specs for D1 to D4

Plan: [physics-rework.md section 0c](physics-rework.md). Each tranche is one new "part" of the Mathematics for physics strand, built the way M1 (`math-physics-calc-*.mjs`) and M2 (`math-physics-linear.mjs`) were: a part object `{ blocks, reading, notes, guides, starts, figures }` merged in `outputs/python-tutor/public/math-physics-parts.mjs`. Lesson ids are `de-<tranche>-<topic>`. Copy the M1 structure (see commit 6f03edb for the file list: part module, `math-book-physics-*.mjs` chapters, `math-figures-physics-*.mjs` figures, lesson notes in `lesson-notes-math.mjs`, `math-guides.mjs`, start.mjs allowlist, pins in `tests/math-book.test.mjs`, `pedagogical-overhaul`, `study-figures`, `roadmap-locate`).

Every lesson follows the standing rules: a motivating physical problem first, a runnable Python check (Pyodide, pure Python, `import math` only), a graded coded task with a fixture for a plausible wrong method, a figure, a lesson note, and a prerequisite edge in `roadmap-prerequisites.mjs`. Each tranche ends with a physical application that uses an eigenvector, a basis or an orthogonality idea. Source grounding: run `node library/tools/query-library.mjs --domain differential-equations` (or maths) and check `library/FINDINGS.md`; syllabus anchor MIT 18.03 (OCW). Original prose and problems only.

## D1. First-order toolkit (5 lessons)
1. `de-slope-field`: drag and RC charging as slope fields; follow a solution by hand and by a loop; the phase line.
2. `de-equilibria`: equilibria and stability from the sign of f(y); terminal velocity and a logistic pendulum-free example; linearising at an equilibrium with the derivative f'(y*).
3. `de-integrating-factor`: y' + p(t)y = q(t); an RC circuit driven by a ramp and a sinusoid.
4. `de-uniqueness`: existence and uniqueness; a problem that breaks it (y' = 2√|y|), and what it means for a model.
5. `de-euler-rk4`: Euler against midpoint and RK4, error scaling in the step (order 1, 2, 4), a stiff case where a big step blows up. Reuse the P1c sim idea but stay pure Maths.
Application: a falling body with quadratic drag; the learner chooses the tool.

## D2. Second-order linear equations (6 lessons)
1. `de-char-eq`: x'' + bx' + kx = 0 and the characteristic equation; solution space is two-dimensional (a basis of solutions; Wronskian).
2. `de-damping`: over, critical and under damping from the roots; envelope and quality factor Q.
3. `de-complex-exp`: complex exponentials and phasors; Euler's formula; amplitude and phase from a complex amplitude.
4. `de-forced`: x'' + 2γx' + ω₀²x = F cos ωt, particular plus homogeneous; steady state by complex amplitude; transient decay.
5. `de-resonance`: amplitude and phase against ω, Q, bandwidth; the undamped case and beating.
6. `de-impulse`: impulse response and superposition (convolution as a sum of delayed responses).
Application: series RLC against a damped spring as the same equation (the analogy table), with tasks that compute the response from data.

## D3. Systems and the phase plane (6 lessons)
1. `de-system-eig`: x' = Ax by eigenvectors; change of basis decouples the system; real distinct eigenvalues.
2. `de-complex-eig`: complex eigenvalues (spirals and centres), and the second-order equation written as a first-order system.
3. `de-matrix-exp`: the matrix exponential via diagonalisation and as a power series check; repeated eigenvalues and shear.
4. `de-phase-plane`: classify by trace and determinant (node, saddle, spiral, centre); stability.
5. `de-linearise`: linearising a nonlinear system at a fixed point; the pendulum and a competing-species or Lotka-Volterra case; where linearisation fails.
6. `de-generalised-eig`: K φ = λ M φ for mass-spring chains and RC networks; orthogonality in the M inner product; normal modes.
Application: normal modes of a three-mass chain and of CO2; coded task returns the mode shapes and frequencies, graded up to scale (the A1 `judge` direction mode in `public/physics-symbolic.mjs`).

## D4. Fourier series and first PDEs (6 lessons)
1. `de-function-inner-product`: functions as vectors; inner product, orthogonality of sin and cos on an interval; projection.
2. `de-fourier-series`: coefficients as projections; square and triangle waves; partial sums; Gibbs overshoot; convergence rate.
3. `de-fourier-complex`: complex form; discrete Fourier transform from a sampled signal (loop version, no numpy); aliasing.
4. `de-wave-separation`: separation of variables for the string, standing waves as eigenfunctions of d²/dx² with fixed ends; a plucked string as a Fourier expansion.
5. `de-heat`: separation for the heat equation on a rod; decay rates n²π²α/L²; explicit finite-difference check and its stability limit.
6. `de-laplace`: Laplace's equation on a rectangle by separation; a numerical relaxation check.
Application: mode decomposition of a plucked string and the decay of a heated rod, each expressed as a change of basis into eigenfunctions.

## Cross-course edges
- `physicsMathNeeds` in `roadmap-prerequisites.mjs` gains the `de-*` ids each Physics part needs (P2a needs D1 lessons 1 and 5 and all of D2; P2b needs D3; P2c needs D4; circuits parts need D1 lesson 3 and D2 lesson 4). Retro-link drag (Forces) to `de-equilibria` and `de-euler-rk4` as refreshers.
- Course art, constellation placement and the `courseNote` in `math-physics.mjs` mention the new strand part.

## Conflict hygiene
Parallel threads share `math-physics-parts.mjs`, `math-guides.mjs`, `lesson-notes-math.mjs`, `start.mjs`, and the count pins. Put your part in its own files, add one line to each shared file, merge main before each push, and re-derive pins from the actual counts after merging.
