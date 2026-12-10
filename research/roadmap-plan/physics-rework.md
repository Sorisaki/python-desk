# Physics course rework: plan

- **Issue:** #103 (`agent:claude`), continued by this plan. Physics prose and worked problems shipped in PR #104; this plan supersedes the rest of that scope.
- **Status:** Approved 2026-12-09 (PR #106 merged). Revised 2026-12-10 for advanced learners: see [section 0b](#0b-revision-2026-12-10-advanced-and-returning-learners-mitharvard-target). Revised the same day: see [section 0](#0-revision-2026-12-09-opus-review), which replaces the batch table and order below. Batch 1 is built on `claude/project-thread-phawop`.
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

## 0b. Revision, 2026-12-10: advanced and returning learners (MIT/Harvard target)

Jordan's new standing target (2026-12-10): the course should serve someone who has met the material before, or an advanced student, and give "ivy-league" comprehension. The problems should be hard, and the learner should feel supported by lessons and a personalised tutor. Going through it should feel equivalent to an MIT or Harvard course. This section changes the plan; sections 0 to 6 stay as the record.

### What the course is today, against the real syllabi

The live course is algebra-based, 10 chapters, 36 parts, 90 coached problems and 54 catalogued misconceptions. The open syllabi it must be measured against (fetched 2026-12-10): [MIT 8.01SC](https://www.ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/syllabus) (calculus-based; 18.01 is a corequisite), [MIT 8.02](https://web.mit.edu/8.02t/www/coursedocs/current/topics.htm) topic list, and [Harvard Physics 15a](https://qrd.college.harvard.edu/?p=523) (Math 1b level calculus, with some multivariable ideas, plus relativity, fluids, gravitation and experimental methods). MIT 8.03SC is in the catalog (`mit-8.03sc`).

| Topic in MIT 8.01 / 8.02 / 8.03 or Harvard 15a | In the course today |
| --- | --- |
| Kinematics, Newton's laws, circular motion, work and energy, impulse | Yes, algebra-based. No calculus derivations. |
| Drag, constraints and continuous systems, rocket (variable mass) | No (drag appears only in the planned B3 sim) |
| Collision theory (2D, centre-of-mass frame) | 1D only |
| **Rotation, angular momentum, rolling, moment of inertia** | **Missing.** Statics (torque) only. |
| **Gravitation, central forces, orbits** | **Missing** (planned only as a B3 sim) |
| Fictitious forces, fluids, special relativity (Harvard 15a) | Missing |
| Oscillators: SHM | Yes. **Damped and driven, resonance, coupled modes: missing.** |
| Waves: pulses, superposition, standing waves, beats, Doppler | Yes. **Wave equation, dispersion, reflection and transmission, Fourier: missing.** |
| Coulomb, field, potential, capacitance | Yes. **Gauss's law, continuous charge, dielectrics: missing.** |
| DC circuits, RC | Yes. **Inductors, RL and RLC, AC circuits: missing.** |
| Magnetic force, sources, Faraday and Lenz | Qualitative. **Biot-Savart, Ampère's law, inductance: missing.** |
| EM waves | Qualitative. **Maxwell's equations, wave energy, interference and diffraction: missing.** |
| Experimental methods, error analysis, programming | Python bridges only. |

So the honest answer is that the course is a strong on-ramp, not yet an MIT or Harvard course. About a third of the 8.01, 8.02 and 8.03 topic lists are absent, and everything that exists stops before calculus.

### Four changes

1. **Three levels, one ecosystem.** Every chapter gets three levels that share one set of misconception tags, problems, tutor evidence and review schedule: **Core** (today's algebra-based lessons, the on-ramp), **Depth** (the calculus-based version: F = dp/dt, work as a line integral, Gauss and Ampère in integral form, derivations from first principles) and **Qualifying** (exam-style problems). A learner who has seen the material starts at Qualifying and falls back only where they miss. This needs a `level` field on a part and on a problem; the visuals thread owns how the page shows it.
2. **Test out, then support on demand.** Each chapter opens with a gateway: two hard problems and a short explanation prompt. Passing both with no hints marks the Core level as tested out and puts Depth next. Missing one names the sub-skill (from the misconception tags and the wrong-answer fingerprint), links the one lesson that repairs it, and returns the learner to the problem. Hints are never bought with a loss of credit, only recorded, as today.
3. **Hard problems that teach.** New rung `qualifying`: multi-principle, symbolic, with required limiting-case and dimension checks. The answer is a Python function of the parameters, graded at random parameter points in Pyodide, which is how the Python course already grades. A wrong answer is classified by which check it fails: wrong dimensions, wrong limit (for example it does not reduce to the right answer when the mass goes to infinity), a factor of two or a sign error (the ratio to the correct value is constant), or a missing term. Each class is a named tutor hint and a tag on the shared learner model. This is the "personalised tutor" for physics: it explains why this answer is wrong in the way it is wrong.
4. **Close the topic gaps, in a stated order.** New chapters, each with the full ecosystem (lessons, diagnostics, coached problems, qualifying problems, tags): (a) rotation, angular momentum and rolling; (b) Gauss's law and continuous charge; (c) Ampère, Biot-Savart and inductance; (d) damped, driven and coupled oscillators; (e) gravitation and orbits; (f) Maxwell's equations, EM wave energy and interference; (g) fluids, fictitious forces and special relativity last. The order follows what is missing from the core of 8.01 and 8.02 first.

### Dependencies to flag

- **Maths.** The Maths course today teaches numerical calculus (signed accumulation, Euler steps), not analytic calculus. The Depth level needs derivatives and integrals of standard functions, separable and linear first-order ODEs (drag, RC), constant-coefficient second-order ODEs (oscillators), and vector calculus (line and surface integrals, divergence and curl for Maxwell). Per the lesson standard, prerequisites are taught before the topic, so this needs a "Calculus for physics" strand in Maths, built before or alongside Depth. I will check `roadmap-prerequisites.mjs` for what is already there and write the dependency into the plan before building.
- **Exam mode (mastery thread).** Qualifying problems are the natural content for timed, no-hints mock exams written to the OCW topic lists.
- **Visuals thread.** A `level` toggle and a gateway page need their layout; I send the data shape.

### Revised batches (replaces the section 0 table from B3 on)

| Batch | What changes |
| --- | --- |
| **A0. Plan, coverage matrix, calculus dependency** (this PR) | The table above, the three levels, the Maths dependency, the order of new chapters. |
| **A1. Symbolic grading and error classes** | A grader for function answers, with dimension, limit and ratio checks and named wrong-answer classes. Tests with a plausible wrong answer per class. Everything below depends on it. |
| **A2. Qualifying sets for the 10 existing chapters** (3 PRs by strand) | About 6 per chapter on the Core ideas, written to need two or three principles each, with limiting-case checks. |
| **A3. Gateways and routing** | Test-out opening for each chapter, wired to the tutor so a miss links one lesson. |
| **B3. Pyodide simulations** (as planned) | Upgraded: add RK4 beside Euler and show error scaling with step size, energy drift and orbit precession as the step grows. These are the computational-physics skills MIT expects, and they land with the gravitation and oscillator chapters. |
| **A4. Depth layer, Mechanics** then **E and M** | Calculus-based parts for existing chapters, after the Maths strand exists. |
| **A5. New chapters** in the order (a) to (g) above | One chapter per PR. |
| **B4, B5, B7, B8** | Unchanged in purpose. B5 (estimation, dimensional analysis, order of magnitude) moves up, because MIT problem sets rely on it. B6 belongs to the visuals thread. |

### Textbook comparison, updated

The course-equivalence claim is measurable only in parts. What each PR can show: topic coverage against the OCW lists in the table (target: every 8.01SC, 8.02 and 8.03 topic present, tracked per PR), problem difficulty (qualifying problems cite the principles and checks they need), and tutor specificity (each wrong answer named). What no PR can show is that a learner reaches MIT-level comprehension: that needs Jordan's own timed results on mock exams, and the plan treats those results as the real test.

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
