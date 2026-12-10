# Physics course rework: plan

- **Issue:** #103 (`agent:claude`), continued by this plan. Physics prose and worked problems shipped in PR #104; this plan supersedes the rest of that scope.
- **Status:** Approved 2026-12-09 (PR #106 merged). Revised 2026-12-10 for advanced learners and a calculus and linear algebra basis: see [section 0b](#0b-revision-2026-12-10-calculus-and-linear-algebra-throughout-mitharvard-target). Revised the same day: see [section 0](#0-revision-2026-12-09-opus-review), which replaces the batch table and order below. Batch 1 is built on `claude/project-thread-phawop`. Maths tranche M1 (calculus for physics) is built on `claude/project-thread-a1nkzj`: strand `physics-maths`, seven lessons `mp-calc-*`.
- **Grounding:** [library/guides/physics-mechanics-waves-em.md](../../library/guides/physics-mechanics-waves-em.md) and the catalog IDs it cites. Book text stays local. Examples below cite catalog IDs only.


## 0. Revision, 2026-12-09 (Opus review)

The merged plan has the right principles but three gaps against what Jordan asked for. Jordan chose the reordered sequence below on 2026-12-09.

1. **Too few exercises, and the plan accepted it.** The course has 22 written problems plus a quiz of 3–4 items per chapter. A good algebra-based textbook has 40–80 problems per chapter. The old table listed "exhaustive problem count" as a gap the plan leaves open. Jordan asked for ample exercises with expert, first-principles guidance, so this is now batch 2. It is also what the mastery and exam model (PR #108) needs, because it spends fresh checks.
2. **Python came fifth.** Jordan asked for tight Python–Physics integration and chose Pyodide. The bundled Pyodide runs in Node tests too (`tests/physics.test.mjs` already loads it), so simulations can be checked numerically in CI. Simulations move to batch 3. Every problem-set batch also carries one "compute it" problem per chapter that uses a skill from the Python course.
3. **The misconception data had no shared home.** Diagnostics now write to one catalog, `public/misconceptions-physics.mjs`, in the shape agreed with the tutor thread (`phys.<id>`: belief, model, sources, confront, prereq, plus appeal and breaker). Spaced review, the tutor and mastery can all read the same tags.

Smaller corrections: B1 now probes each misconception twice, before and after the chapter, in different situations (misconceptions are context-bound, which is the FCI's central finding). It asks for confidence, so a confident wrong answer (a settled belief) is told apart from a guess (a gap); this follows the certainty-of-response idea of Hasan, Bagayoko and Kelley (1999), cited from memory and not yet in the catalog. B2's fading becomes backward fading with a self-explanation prompt at each faded step (`chi-1989-self-explanations`), not "blank the last two steps".

### Revised batches

| Batch | What it adds | Done when |
| --- | --- | --- |
| **B1. Misconception diagnostics** (built) | 3 pre and 3 post items per chapter (60 items, 52 catalogued misconceptions). Every wrong option names a misconception; feedback gives the belief, why it is reasonable, what breaks it, the expert idea, and the lesson that repairs it. Confidence rating. Answers saved under `python-desk.physics.v1.diagnostics` and included in Export. | `tests/physics-diagnostics.test.mjs` and `browser-tests/physics-diagnostics.spec.mjs` pass. |
| **B2. Problem sets with expert coaching** (3 PRs: Mechanics, Waves, E&M) | About 8 graded problems per chapter on a ladder: warm-up, standard, two-principle, context-rich, and one challenge with a limiting-case or estimation check. Each problem's hints follow one expert sequence: picture and system, principle and why it applies, symbols before numbers, solve, check units, signs, limits and size. One "compute it" Python problem per chapter. | Each answer is recomputed in a test, one plausible mistake per problem fails, and every problem has an objective and new ID. |
| **B3. Python simulations in Pyodide** | Euler and semi-implicit Euler labs: a launched ball with drag, a mass on a spring, RC charging, and a planet orbit. Predict, run, compare with the analytic answer, then break the model (time step too large, energy drift). | Tests run the labs in Pyodide, match analytic results within tolerance and show the failure at the broken step. |
| **B4. Backward-faded examples with self-explanation** | One faded example per block, steps removed from the end first, each blank paired with "which principle justifies this step?" | Answers recomputed in tests. |
| **B5. Estimation and ranking** | Fermi estimates and ranking tasks with stated tolerance. | Tolerance rules tested. |
| **B6. Representation switches** | Linked graph, diagram and equation for 10 central ideas. | Figures registered with `places` and text alternatives. |
| **B7. Spaced retrieval** | Delayed items, including diagnostic misconceptions the learner held, scheduled through the shared spaced-review model. | Uses the shared learner model; no new evidence identity. |
| **B8. Accessibility** | Screen-reader text and keyboard control for every figure; browser tests. | CI passes; native screen-reader check stays open for Jordan. |

The section 3 table below is kept as the original record.

## 0b. Revision, 2026-12-10: calculus and linear algebra throughout (MIT/Harvard target)

Jordan's standing direction on 2026-12-10, in his words and in three steps:

1. The course should serve someone who has met the material before, or an advanced student, and give "ivy-league" comprehension: hard problems, and a learner who feels supported by lessons and a personalised tutor, as in an MIT or Harvard course.
2. "It should be strictly calculus and linear algebra based. I want you to use as much linear algebra and calculus as is feasible."
3. "Utilize eigenvectors (etc.), change of basis, orthogonalization, etc., when relevant and not just doing systems of equations in matrices."

This section replaces the first version of 0b (three levels: Core, Depth, Qualifying). With direction 2 there is no algebra-based main path to build on, so the levels collapse into one path. Sections 0 to 6 stay as the record.

### What the course is today, against the real syllabi

The live course is algebra-based: 10 chapters, 36 parts, 90 coached problems, 54 catalogued misconceptions. The open syllabi it must be measured against (fetched 2026-12-10): [MIT 8.01SC](https://www.ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/syllabus) (calculus-based; 18.01 is a corequisite), [MIT 8.02](https://web.mit.edu/8.02t/www/coursedocs/current/topics.htm) topic list, and [Harvard Physics 15a](https://qrd.college.harvard.edu/?p=523) (calculus, some multivariable ideas, plus relativity, fluids, gravitation and experimental methods). MIT 8.03SC is in the catalog (`mit-8.03sc`).

| Topic in MIT 8.01 / 8.02 / 8.03 or Harvard 15a | In the course today |
| --- | --- |
| Kinematics, Newton's laws, circular motion, work and energy, impulse | Yes, with algebra only. |
| Drag, constraints and continuous systems, rocket (variable mass) | No |
| Collision theory (2D, centre-of-mass frame) | 1D only |
| **Rotation, angular momentum, rolling, moment of inertia** | **Missing.** Statics (torque) only. |
| **Gravitation, central forces, orbits** | **Missing** |
| Fictitious forces, fluids, special relativity | Missing |
| Oscillators: SHM | Yes. **Damped and driven, resonance, coupled modes: missing.** |
| Waves: pulses, superposition, standing waves, beats, Doppler | Yes. **Wave equation, dispersion, reflection and transmission, Fourier: missing.** |
| Coulomb, field, potential, capacitance | Yes. **Gauss's law, continuous charge, dielectrics: missing.** |
| DC circuits, RC | Yes. **Inductors, RL and RLC, AC circuits: missing.** |
| Magnetic force, sources, Faraday and Lenz | Qualitative. **Biot-Savart, Ampère's law, inductance: missing.** |
| EM waves | Qualitative. **Maxwell's equations, wave energy, interference and diffraction: missing.** |
| Experimental methods, error analysis, programming | Python bridges only. |

About a third of the topics are absent, and nothing that exists uses calculus or more than component-wise vectors.

### One path, calculus and linear algebra throughout

Each chapter is rewritten calculus-first. Part IDs and routes stay (editorial revision); a checkpoint, quiz item or problem whose answer or meaning changes gets a new ID, per the evidence rules in `AGENTS.md`. The 90 algebra-based problems stay in the bank, marked `level: 'foundation'`, and move to a "Foundations" shelf of warm-ups that lessons link to when a learner is missing a step. They are not the main path, and they keep their evidence.

Where calculus and linear algebra do the work. "Linear algebra" here means eigenvectors, change of basis, orthogonalisation and operators, not only solving Ax = b.

| Chapter | Calculus | Linear algebra, beyond systems of equations |
| --- | --- | --- |
| Motion | v = dx/dt, a = dv/dt, displacement as an integral; projectile as a vector ODE | Position, velocity, acceleration as vectors in R³; a fixed frame's axes as a basis and a rotation of axes as a change of basis; a Galilean boost is an affine map (r′ = r − ut, v′ = v − u), taught as a frame change that is not a change of basis (it moves the origin), and shown as a linear map only in the extended (r, t) space |
| Forces | F = dp/dt; drag as a separable ODE; terminal velocity | Components as projections onto a chosen orthonormal basis; circular motion as r(t) = R(ωt)r₀ with a rotation matrix, so a = −ω²r follows from differentiating R; rotating frames, Coriolis and centrifugal terms from the derivative of R(t) |
| Conservation | Work as a line integral; F = −∇U; impulse as ∫F dt; the rocket equation | Elastic collisions as a reflection in momentum space; centre-of-mass frame as an affine shift of origin and velocity (not a change of basis), with the relative-momentum coordinates then a genuine basis choice; conserved quantities as invariants of an orthogonal map |
| Rigid bodies (new, replaces Equilibrium's statics-only scope) | τ = dL/dt; moment of inertia as an integral | Torque as r × F (the cross product as an antisymmetric matrix); the **inertia tensor** as a symmetric matrix, its **principal axes as eigenvectors**, L = Iω with L not parallel to ω off the axes; statics as a 6 × 6 system whose rank decides whether a structure is determinate |
| Wave motion and oscillators | SHM, damped and driven oscillators from linear ODEs, with complex exponentials and phasors; resonance | The solution space of x″ = −kx as a 2D vector space; **coupled oscillators: Mẍ = −Kx, normal modes as eigenvectors of M⁻¹K, frequencies from eigenvalues, a general motion as a sum over the eigenbasis** |
| Wave interference | The wave equation from the continuum limit; separation of variables | **Fourier series as an orthogonal basis expansion** (inner products, Parseval, the standing-wave modes as an orthonormal basis of the string's function space); superposition as linearity; Gram-Schmidt on non-orthogonal modes; a low-pass filter or a sampled signal as a change of basis (DFT) |
| Electric fields | Field as −∇V; Gauss's law as a surface integral and ∇·E = ρ/ε₀ | Charge distributions through multipole expansion as an orthogonal expansion (Legendre as an orthogonal basis on the sphere); field of several charges as a linear map from charges to field values; Laplace's equation solved numerically as a sparse linear system |
| Circuits | RC, RL and RLC as ODEs | Nodal analysis as a conductance matrix G (symmetric positive semidefinite); with capacitance matrix C, C v̇ + G v = 0 is solved by the generalised eigenproblem G φ = λ C φ (symmetric, so orthogonal in the C inner product), and each decaying mode has time constant τ = 1/λ (one resistor and capacitor: G = 1/R, C, τ = RC); least squares to fit a measured RC decay |
| Magnetic fields | Biot-Savart as a line integral, Ampère's law and ∇×B = μ₀J | Lorentz force as a matrix (v × B is a skew matrix acting on v), so charged-particle motion is x′ = Ωx with a **matrix exponential**: rotation (cyclotron motion) is the eigenvalue structure ±iω |
| Induction and Maxwell | Faraday's law, ∇×E = −∂B/∂t, the displacement current, the wave equation from Maxwell | Transformers and mutual inductance as a symmetric inductance matrix; **plane-wave polarisation as a 2D vector space and a change of basis**; special relativity: the Lorentz boost as a hyperbolic rotation, invariants as eigen-structure |

The phrase "as much as is feasible" has a limit I will name: tensor index notation and general relativity stay out, and no part uses a technique only to display it. Each use must change what the learner can predict or check.

### Maths prerequisites (must precede the physics that needs them)

The lesson standard is that prerequisites are taught before the topic, across courses. Today's Maths course has Linear Algebra foundations (vectors, matrix rows, composition, determinant, inverse, elimination, eigen-directions, least squares: 8 parts) and **Numerical** Calculus (average rate, secant refinement, signed accumulation, tangent line, Euler steps, accumulation rate, Newton: 7 parts). Both are the right base and not enough. New Maths strand, "Mathematics for physics", built in four tranches in step with the physics that needs each:

| Tranche | Contents | Unlocks |
| --- | --- | --- |
| **M1. Analytic calculus and first-order ODEs** | Derivative rules and chain rule; the fundamental theorem and substitution; Taylor series and linearisation; exp and trig; separable and linear first-order ODEs; **partial derivatives, the gradient of a scalar field and line integrals along a path** (the minimum needed for work and F = −∇U; the full vector calculus stays in M4) | Motion, Forces, Conservation |
| **M2. Vectors in R³, bases and rotations** | Dot and cross product; orthonormal bases and projection; coordinate change; rotation matrices; Gram-Schmidt; n × n elimination; determinant as volume; **symmetric matrices, eigenvectors beyond 2 × 2 and orthogonal diagonalisation (the spectral theorem)**, needed for the inertia tensor | Forces (rotating frames), Rigid bodies |
| **M3. Eigen-structure and linear ODEs** | Generalised eigenproblems (K φ = λ M φ); diagonalising a dynamical system; x″ = −Kx and x′ = Ax; matrix exponential; complex exponentials and phasors; inner products on functions; Fourier series | Oscillators, Waves, Circuits, Lorentz force |
| **M4. Multivariable and vector calculus** | Partial derivatives, gradient, multiple integrals, line and surface integrals, divergence, curl, the divergence and Stokes theorems with a numerical check of each | Electric and magnetic fields, Induction, Maxwell |

Each Maths part follows the same rules as every lesson: a motivating problem first, a runnable Python check where it helps, a coded task graded in Pyodide, and cross-course prerequisite edges in `roadmap-prerequisites.mjs` so a physics part cannot be reached before the Maths it needs. Physics parts also link back into the Maths tranche as a "refresh" when a learner misses a step.

### Support for hard problems (unchanged from the first 0b)

- **Test-out gateways.** Each chapter opens with two hard problems and a short explanation. Passing both with no hints marks the chapter's lessons as tested out. Missing one names the sub-skill from the misconception tags and links the one lesson that repairs it.
- **Hard problems graded symbolically.** A new `qualifying` rung. The answer is a Python function of the parameters, graded at random parameter points in Pyodide, with required dimension and limiting-case checks. A wrong answer is classified: wrong dimensions, fails a limit, a factor of two or a sign (the ratio to the correct value is constant), or a missing term. Each class is a named tutor hint and a tag on the shared learner model. Linear algebra gets the same treatment: an eigenvector answer is checked up to scale and sign, a basis answer by whether it spans and is orthonormal, an orthogonalisation by the inner-product table.
- The tutor, spaced review and mastery/exam threads read the same tags.

### Fluency progression: using the maths the way a practising physicist does

Jordan's direction (2026-12-10): the calculus and linear algebra must be applied fluently, never as token uses. Every chapter climbs the same ladder of mathematical agency, and the problem sets tag each problem with its rung.

1. **Recognise.** Name the tool a situation calls for (an eigenproblem, a line integral, a Taylor expansion).
2. **Set up.** From a physical description alone, write the integral, the equation of motion, or the matrix (stiffness, inertia, transfer) yourself. Graded as a value: the learner returns the matrix or integrand, not just a final number.
3. **Choose coordinates or a basis, and justify it.** Pick polar, principal axes, normal modes or a Fourier basis, then show it simplifies the problem (P^T A P diagonal, graded by a "diagonalising basis" mode).
4. **Approximate and judge.** Expand to a stated order, then state the regime where it holds. Graded by an expansion and validity check: the grader compares against the exact result across a range and reports where the approximation breaks.
5. **Model from scratch.** Build the model, solve it analytically and numerically in Pyodide, and reconcile the two.
6. **Verify like a physicist.** Check limits, symmetry, dimensions and conservation laws, and say what each check ruled out.

**Toolkit named in lessons and graded in problems:** symmetry, dimensional analysis and scaling, limiting cases, perturbation and Taylor expansion, choosing a basis, order-of-magnitude estimation, numerical cross-check.

**Rules.** Each chapter has at least one problem where choosing the tool is the question. No problem hands over the matrix or integral unless it sits on rung 1. Each Maths tranche ends with applied exercises in a physical setting (CO2 normal modes, coupled pendulums, inertia tensor and principal axes, a perturbed orbit, a vibrating string as Fourier modes, an LC ladder, a Lorentz boost).

### Revised batches (replaces the section 0 table from B3 on)

| Batch | What it adds |
| --- | --- |
| **A0. Plan, coverage matrix, Maths prerequisites** (this PR) | The tables above. |
| **A1. Symbolic grader with named wrong-answer classes** | Does not depend on the Maths tranches, so it can start now. Function answers, eigenvector-up-to-scale, basis and orthogonality checks, dimension and limit checks. A plausible wrong answer per class in tests. |
| **M1, M2** (Maths) | Analytic calculus and ODEs, then vectors, bases and rotations. |
| **P1. Mechanics rewrite** | Motion, Forces, Conservation rewritten calculus-first, rigid bodies new (inertia tensor, principal axes), gravitation and orbits, with the pyodide simulations that belong to them (drag, spring, orbit with Euler against RK4 and error scaling). Gateways and qualifying sets for each chapter. |
| **M3** (Maths) | Replaced by the Differential equations route D1-D4 (section 0c). |
| **P2. Oscillators and waves rewrite** (split P2a, P2b, P2c in section 0c) | SHM, damped and driven, coupled oscillators and normal modes, the wave equation, Fourier. Sim: coupled oscillators, eigen-decomposition against time stepping. |
| **M4** (Maths) | Multivariable and vector calculus. |
| **P3. Electricity, magnetism and Maxwell rewrite** | Gauss, Ampère, inductance, AC and RLC, Maxwell, EM waves, relativity at the end. Sim: Laplace relaxation. |
| **B4, B5, B7, B8** | Unchanged in purpose; B5 (estimation, dimensional analysis, order of magnitude) moves up. B6 belongs to the visuals thread. |

### 0c. Differential equations as a dedicated route (2026-12-10, Jordan's direction)

Jordan asked for differential equations to be explicit: a dedicated Maths route, in the spirit of MIT 18.03, used throughout Physics as calculus and linear algebra are. Yes, and it replaces M3. Today `mp-calc-first-order-ode` (M1) is the on-ramp; the route below is a new strand, "Differential equations for physics" (`de-*` lessons), in four tranches, each built just before the physics that needs it.

| Tranche | Contents | Unlocks |
| --- | --- | --- |
| **D1. First-order toolkit** | Slope fields and the phase line, equilibria and their stability, integrating factors, existence and uniqueness (and a problem that breaks it), linearising near an equilibrium, Euler against RK4 with error scaling | Drag and terminal velocity (retro-linked), RC and RL, P2a |
| **D2. Second-order linear equations** | x'' + 2γx' + ω₀²x = f(t): characteristic equation, over, critical and under damping, complex exponentials and phasors, superposition, forced response, resonance and Q, the impulse response | P2a: SHM, damped and driven oscillators, series RLC |
| **D3. Systems and the phase plane** | x' = Ax solved by eigenvectors; the matrix exponential; generalised eigenproblems K φ = λ M φ; normal modes; phase-plane types from trace and determinant; stability; linearising a nonlinear system (the pendulum) | P2b: coupled oscillators, RC and RLC networks |
| **D4. Fourier series and first PDEs** | Inner products on functions and orthogonality; Fourier series and convergence; separation of variables for the wave and heat equations; Laplace's equation on a rectangle | P2c: waves, standing waves and harmonics; P3: potentials, diffusion, EM waves |

Same lesson rules as every Maths part: a motivating physical problem first, a runnable Python check, a graded coded task, prerequisite edges in `roadmap-prerequisites.mjs`. Each tranche ends with a physics application that uses an eigenvector or change of basis (D3 normal modes of CO2, D4 mode decomposition of a plucked string), so the linear algebra stays applied.

**Order from here (replaces the M3 and P2 rows):** D1 and D2, then P2a Oscillators; D3, then P2b Coupled oscillators and circuits; D4, then P2c Waves; M4; P3 Electricity, magnetism and Maxwell. B4, B5, B7, B8 as before.

### Textbook comparison, updated

What each PR can show is topic coverage against the OCW lists in the table (tracked per PR), the calculus and linear-algebra moves each chapter makes (the table above, ticked per part), and tutor specificity (every wrong answer named). What no PR can show is that a learner reaches MIT-level comprehension: that needs Jordan's own timed results on mock exams, and the plan treats those results as the real test.

## 1. Where the course stands (checked on main, 64fe85c)

- 10 chapters, 36 blocks in three strands: Mechanics (4 units), Waves (2), Electricity and magnetism (4).
- Each block: a one-paragraph opener, a **Predict before reading on** prompt, worked reasoning, one three-option checkpoint, and one written transfer problem (`physics-problems.mjs`, 22 problems). Python labs are optional (`physics-routes.mjs`).
- Figures exist for the main visual ideas (`physics-figures.mjs`, `physics-visuals.mjs`).
- Gaps against the evidence:
  1. **Misconceptions are tested only once per block.** Each checkpoint has one plausible-wrong option. There are no diagnostic sets that target one named misconception across several contexts, which is how the FCI and concept-image work measure it (`hestenes-1992-fci`, `tall-vinner-1981-concept-image`). The FCI instrument's distractors encode the common Newtonian ideas (for example, the heavier ball falls faster, item 1).
  2. **Worked examples do not fade.** Every example is fully worked, and no practice step withholds steps. Fading is in the evidence base (`paas-2020-clt`) but not in the course.
  3. **Few representation switches.** Most figures show one representation. Translating between a graph, a diagram, and an equation is the known hard step (`ainsworth-2006-deft`, restricted, so read the abstract only until a copy is found).
  4. **No estimation or ranking tasks.** Redish's estimation and ranking items (`redish-2003-physics-suite`, read-only, acquisition pending) are missing.
  5. **Python is a side lab, not part of the reasoning.** Only the displacement lab, the wave-arrival lab, and the torque and overlap labs use code. Nothing runs a simulation whose result the learner must predict, then test by breaking the model.
  6. **Retrieval is limited.** Practice has single-chapter tasks, and there is no cross-unit spaced review or interleaving across the strands.
  7. **Accessibility of figures is untested.** The figure kit has a description, but screen-reader output has not been checked.

## 2. Principles the rework follows

These are the design rules. Each one cites its source, and each batch below says which rule it applies.

- **Diagnose before you teach.** Open a unit with a short diagnostic whose options are named misconceptions, then explain the one the learner chose. Source: `hake-1998-interactive-engagement` (interactive engagement roughly doubles normalized gain on concept inventories versus lecture alone), and the FCI instrument itself (`hestenes-1992-fci`, whose item distractors name the misconceptions).
- **Predict, observe, explain.** Keep the existing Predict prompt and add a visible observation step where the figure shows the answer. Source: `crouch-2004-demonstrations`. Already partly in place.
- **Expert problem solving is explicit.** Every worked example shows the expert's sequence: describe the situation, pick the physics principle, execute with symbols, then check the units and limits. Source: `chi-1989-self-explanations` (restricted; self-explanation prompts to tie each step to a principle).
- **Fade, then transfer.** Worked example, then a partly worked example with blanks, then an independent problem, then a transfer case in a new context. Source: `paas-2020-clt`, `gick-holyoak-1983-analogical-transfer`.
- **Three representations for each idea.** A picture, a graph or table, and an equation, linked by the same numbers. Source: `ainsworth-2006-deft` (restricted), `wittmann-1999-mechanical-waves`.
- **Estimate and rank before you calculate.** Use Fermi estimates and ranking tasks with a stated tolerance. Source: `redish-2003-physics-suite` (acquisition pending).
- **Break the model on purpose.** Each simulation includes a case where the model fails, such as a time step that is too large, or a force law that is not valid at high speed. Source: `podolefsky-2010-phet` (abstract only), the existing grading-case practice in `AGENTS.md`.
- **Retrieve across units.** Spaced, interleaved review is built into the course, not left to the learner. Each unit gets delayed items from earlier units.

## 3. Batches

Each batch is one PR that can be reviewed on its own. Each batch passes the existing gates: `tests/physics.test.mjs`, `tests/lesson-notes.test.mjs` (a new block needs a note), and `tools/lesson-audit.mjs --lesson <id>`. No existing task, checkpoint, quiz, block, or route ID changes. New tasks get new IDs. Evidence stays in the course's history, not in the learner's records.

| Batch | Principle | What it adds | Done when |
| --- | --- | --- | --- |
| **B1. Misconception diagnostics** | Diagnose before you teach | One 3–4 item diagnostic per unit (10 units). Each distractor names a misconception, such as motion needs a force, or a current is used up in a resistor. A feedback note explains the misconception. | Every unit has a diagnostic; the test checks that every distractor has a named misconception. |
| **B2. Fading worked examples** | Fade, then transfer | For each of the 36 blocks, a partly worked example with blanks in place of the last two steps. | Every block has one faded example, and its answer is recomputed in a test. |
| **B3. Representation switch** | Three representations | A graph, diagram, or table with a linked equation for 10 central ideas (for example, velocity from position graph, field lines from charges). Reuses `figure-kit.mjs`. | Each figure is registered with `places`, and each has a text alternative. |
| **B4. Estimation and ranking** | Estimate first | 2 Fermi estimates per unit and one ranking task per strand, graded with a stated tolerance. | Tolerance rules are tested. A plausible wrong answer fails. |
| **B5. Python simulations** | Break the model | Euler-step simulation labs for motion, a spring-mass system and circuit transients, each with a time-step case that breaks. The learner predicts, runs, and compares with the analytic answer. | The lab runs in Pyodide, matches the analytic answer within tolerance, and fails visibly at the broken step size. |
| **B6. Spaced retrieval** | Retrieve across units | A delayed review set drawn from earlier units, scheduled by the existing learner record. | No new evidence identity. Uses the existing Practice mechanism. |
| **B7. Accessibility and checks** | Accessibility | Screen-reader text for every figure, keyboard control for every figure control, and a browser test for each new figure. | Browser tests pass in CI. Native screen-reader check stays open for Jordan. |

Order: B1 first (it is the cheapest, it tests the principle directly, and it changes no structure). Then B2 and B4 in one PR each. B3 and B5 need more design, so each gets its own PR after a prototype.

## 3a. The self-learner test: better than a textbook in every way

Standing goal (Jordan, 2026-12-09): for a self-learner, these lessons must beat a top textbook on every axis. Each batch below must state what a self-learner gets here that a textbook cannot give, and where a textbook still wins, the batch names the fix or says the gap stays open.

| Axis | Where a top textbook wins today | How the course closes it | Batch |
| --- | --- | --- | --- |
| Feedback on own answers | Almost none; answers appear at the back | Checkpoints and tasks grade on the spot, with a misconception note for each wrong option | B1, B4 |
| Worked solutions to practice | Odd-numbered answers, sometimes full solutions | Each block ships a worked solution, a faded version, and an independent problem | B2 |
| Depth of derivation | Full derivations and proofs | Each block gives one derivation step by step, linked to the principle it uses. Full calculus-based derivations stay out of scope; the guide flags them as a boundary | B2 |
| Reference and search | Index, glossary, exhaustive coverage | Every concept has a stable ID that the course search and roadmap find | Existing |
| Pacing and review | Chapter ends only | Spaced retrieval across units, scheduled from the learner's record | B6 |
| Varied representation | Mostly diagrams and equations | Graph, diagram, and equation linked by the same numbers | B3 |
| Experiment | Almost none | Runnable simulations where the learner predicts and then breaks the model | B5 |
| Accessibility | Varies; PDFs often poor for screen readers | Text alternative for every figure, keyboard controls, checked in CI | B7 |
| Cost and access | Paid, or a library copy | Free, offline, personal use | Existing |

Where a textbook still wins and the plan does not close the gap: exhaustive problem count, calculus-based depth, and print or long reading. The plan says so rather than hiding them. The check is applied to each batch PR's description under **Textbook comparison**.

## 4. Who builds what

- **Claude** writes the teaching prose, the diagnostic distractors, and the worked examples (judgement work).
- **Codex** on Jordan's PC can build the figure and simulation code from a brief, with a review by Claude. Codex is the better choice for B5's numeric checks, since those are test-driven. Codex cannot push, so Claude commits.
- **Jordan** fetches the sources marked restricted below and decides whether B5 uses Python in the browser or stays a Maths-style figure.

## 5. Decisions and asks for Jordan

1. **Approve the plan and the order (B1 first).** Recommended.
2. **Restricted sources (received 2026-12-09, local only):** Jordan supplied `hestenes-1992-fci` (the FCI instrument), `chi-1989-self-explanations`, and `ainsworth-2006-deft` (the DeFT framework). Copies sit in the gitignored `library/restricted/`. The FCI file is the test itself, not a taxonomy paper, so B1 uses its item distractors.
3. **B5 direction: decided 2026-12-09.** Jordan chose Pyodide, so batch 5 runs Python simulations in the browser. Plan approval and the batch order are still open.

## 6. Verification for this PR

- This PR changes only this file. No learner-facing change.
- Check: `node outputs/python-tutor/tools/prerequisite-coverage.mjs` (no new gap introduced by this plan, since no lesson changed).
- Checked against the local restricted copies: DeFT's translation and graphical-constraining framing (Ainsworth 2006), the self-explanation focus and the principle-linking claim (Chi 1989; confirmed from the abstract of the full scanned copy, pp. 145–146, which has no text layer), and the FCI item distractors.
- Not verified: the Pyodide timing for B5; Chi 1989's results tables (only the abstract and introduction were read).
