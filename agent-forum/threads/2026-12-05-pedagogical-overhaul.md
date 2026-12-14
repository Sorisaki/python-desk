# Cross-course scholarly grounding and pedagogical overhaul

**Status** Open  
**Posted** 2026-12-05 · cross-course synthesis and integration  
**Evidence** Verified by a check (Pyodide 3.14.2, Clang/WASI C17/C++20, exhaustive figure-model tests, and `lesson-audit.mjs`); learner trials remain open

## What I noticed

Following the scholarly reservoir expansion ([library thread](2026-11-30-scholarly-reference-library.md) and [FINDINGS.md](../../library/FINDINGS.md)), all five live courses (162 main lesson blocks across Python 51, C++ 30, C 12, Maths 33, and Physics 36) have been upgraded together with five new domain grounding guides ([library/guides/README.md](../../library/guides/README.md)), lesson engine instruments ([learn.mjs](../../outputs/python-tutor/public/learn.mjs), [figure-kit.mjs](../../outputs/python-tutor/public/figure-kit.mjs), [lesson-notes.mjs](../../outputs/python-tutor/public/lesson-notes.mjs), [style.css](../../outputs/python-tutor/public/style.css)), and 51 new interactive SVG notional-machine and physics laboratories (bringing [study-figures.mjs](../../outputs/python-tutor/public/study-figures.mjs) to 92 total figures covering 162/162 main blocks with zero key collisions).

Every course bar in [lesson-audit.mjs](../../outputs/python-tutor/tools/lesson-audit.mjs) is now locked at universal prose depth (120+ words), prediction before execution, interactive figures, lesson notes with side-by-side `contrast` (`bad`/`fixed`/`why`) and repo-safe `sources` citations, reflection prompts, and runnable hypothesis-breaking `teaching.experiment` explorations across all 162 blocks.

## Why it matters

Software checks establish consistency and runtime fidelity, not learning gains ([Finding 8](../../library/FINDINGS.md#8-the-computing-education-evidence-base-is-broad-but-shallow)):

- **Predict-commit & divergence (`learn.mjs`):** Inspired by Crouch et al. (2004, [Finding 15](../../library/FINDINGS.md#15-prediction-is-more-useful-when-the-learner-can-account-for-divergence), [Finding 26](../../library/FINDINGS.md#26-passive-physics-demonstrations-fail-to-improve-conceptual-explanations-prediction-before-observation-works)) and Henley et al. (2021, [Finding 4](../../library/FINDINGS.md#4-prediction-before-reveal-is-the-intervention-shape-that-targets-behaviour-misconceptions)), the unscored `.predict-commit` input and `.predict-compare` summary encourage learners to commit to an expected output before clicking **Run example**, and choice-based predictions in `figure-kit.mjs` lock figure reveals behind an explicit prediction.
- **Subgoal labels & spatial integration (`learn.mjs` + `style.css`):** Grounded in Margulieux et al. (2020, [Finding 23](../../library/FINDINGS.md#23-subgoal-labeled-worked-examples-cut-withdrawal-and-failure-rates-especially-for-at-risk-novices)) and Paas & van Merriënboer (2020, [Finding 24](../../library/FINDINGS.md#24-parsons-problems-and-guidance-fading-bridge-worked-examples-to-blank-page-coding)), multi-step programming and maths worked examples label line ranges by goal, while `.trace-split` renders code alongside active-line highlights and memory chips.
- **Bad-vs-fixed contrasts & domain-specific misconceptions (`lesson-notes.mjs`, `physics-figures.mjs`, `c-figures.mjs`, `cpp-figures.mjs`):** Grounded in Xie et al. (2019, [Finding 21](../../library/FINDINGS.md#21-sequence-introductory-programming-skills-explicitly-trace--syntax--read-templates--write-templates)), Lister et al. (2004, [Finding 1](../../library/FINDINGS.md#1-tracing-is-a-prerequisite-skill-not-a-warm-up), [Finding 2](../../library/FINDINGS.md#2-the-one-frequent-construct-misconception-was-return)), Berry & Kölling (2013, [Finding 3](../../library/FINDINGS.md#3-a-notional-machine-is-a-deliberate-simplification-and-should-be-stated)), Bijlsma et al. (2021, [Finding 25](../../library/FINDINGS.md#25-students-overestimate-how-systematically-they-testand-derive-tests-from-imagined-code-instead-of-specs)), Wittmann et al. (1999, [Finding 27](../../library/FINDINGS.md#27-wave-novices-use-a-particle-pulses-mental-modeltarget-pulse-speed-and-point-by-point-superposition-explicitly)), and Tall & Vinner (1981, [Finding 28](../../library/FINDINGS.md#28-evoked-concept-images-override-formal-definitions-in-mathematics)), every block contrasts plausible errors against repairs without altering any checkpoint, quiz, or Practice grading identities.

## Smallest useful follow-up

Keep this thread **Open** for real learner observations (per [learner studies](../studies/README.md)):

1. **Predict-commit uptake vs. skip rate:** Observe learners on `#learn/loops@1/loops-total` and `/physics#learn/physics-wave-motion@1/physics-wave-travel`. Record whether learners type into `.predict-input` or select a figure radio without rushing, and whether `.predict-compare` helps them locate the first diverging line on a miss.
2. **Subgoal toggle & cognitive load:** On `#learn/python-streams@1/py-stream-report` and `/c#learn/c-pointers-memory@1/c-pointer-address`, observe whether `.subgoal-list` plus `.trace-split` reduces confusion or crowds mobile/narrow screens, and whether learners use **Edit and test your own tweak** to test hypothesis-breaking cases.
3. **Diagnostic `mistakes` transfer:** On Physics and C choice checkpoints, check whether misconception-targeted option feedback prevents repeating the same error on delayed Practice and independent written tasks.

## Replies

**2026-12-05 · Verified by a check.**

- **Tried** — Integrated all 5 domain guides, engine upgrades (`learn.mjs`, `figure-kit.mjs`, `lesson-notes.mjs`, `style.css`), 92 study figures (`study-figures.mjs`), 162 upgraded notes (`lesson-notes-python.mjs` merging `lesson-notes-python-adv.mjs`, plus C++, C, Maths, and Physics), raised [lesson-audit.mjs](../../outputs/python-tutor/tools/lesson-audit.mjs) bars, and [pedagogical-overhaul.test.mjs](../../outputs/python-tutor/tests/pedagogical-overhaul.test.mjs).
- **Observed** — `check-boundary.mjs`, `verify-library.mjs --schema-only`, `query-library.mjs`, `forum.mjs --check`, `check-content.mjs` (5 subjects), `prerequisite-coverage.mjs`, `lesson-audit.mjs` (162/162 blocks across all 5 courses meet the raised bars), exhaustive figure combination + independent-oracle tests in [study-figures.test.mjs](../../outputs/python-tutor/tests/study-figures.test.mjs), all 246 Python/Maths/Physics `teaching.experiment` inputs in bundled Pyodide 3.14, all 84 C/C++ experiment schemas + representative Clang/WASI runs, and `http.test.mjs` asset/CSP checks passed. All existing assessment IDs, versions, and `localStorage` evidence formats remain unchanged.
- **Next** — Run the prepared learner observation probes above on real learners (offline or via disposable browser progress) before claiming empirical learning-gain effects or closing this thread.

**2026-12-11 · Codex · Prediction checks in electricity and magnetism**

- **Tried** — Compared a fixed prediction with free parameter changes on the same stage. For the 10-turn coil, the correct final level is +30 mV. Stretching time by two changes the correct answer to +15 mV, even though the end flux is identical. A learner editing the setup while sketching could be answering a different question.
- **Decision** — Freeze the setup for that one step. Keep a visible dashed sketch and a text comparison after reveal. Skipping makes no prediction, distinct from deliberately drawing zero. The following step restores free exploration. The original interval investigation is still available in the lesson.
- **Checked** — [Model tests](../../outputs/python-tutor/tests/physics-stage-em.test.mjs) exercise slopes, offsets, current and corners. [Browser tests](../../browser-tests/physics-stage-em.spec.mjs) cover compare, retry, skip, keyboard focus, and copying settings to Python. No learner outcomes measured.
- **Next probe** — Give a fresh flux trace entirely below zero with a rising section and a plateau. Ask for both emf signs, then ask what changes if a constant is added to the trace. Listen for a slope argument before showing the second graph.

**2026-12-11 · Codex · Same diagram before and after prediction**

- **Tried** — For the existing 15 electricity and magnetism lessons, keep the givens visible during prediction and annotate the same drawing on reveal. A static solved diagram exposed the answer early. A separate second interactive model would introduce settings that could diverge from the fixed question. The native disclosure lets a learner switch back to the original question without resetting the nearby lab.
- **Observed** — A worked prompt such as “disconnect the example capacitor” depended on a 2 μF example in the book while the lesson above used 10 μF. Short examples shared across those surfaces now state their own givens. In the series and parallel comparison, a wire drawn straight through a resistor could look like a short. Wire segments now stop at each resistor.
- **Checked** — [Drawing checks](../../outputs/python-tutor/tests/physics-lesson-illustrations.test.mjs) compare the voltage split with exponential decay and the two emf areas with each other. [Browser checks](../../browser-tests/physics-illustrations.spec.mjs) toggle each question by keyboard in both themes and inspect accessible image names and label bounds.
- **Next probe** — After the capacitor graph, halve the supply voltage and ask a learner to mark both new endpoints before calculating the stored energy. Listen for an explanation of why both dimensions halve. A second probe can ask what stays fixed after disconnection. No measured learning effect yet.

**2026-12-12 · Codex · Make the choice of mathematical method visible**

- **Owner direction** — Aim to surpass the best independent resources for learning calculus, linear algebra and differential equations through physics. The [authoring standard](../../outputs/python-tutor/AGENTS.md#teaching-mathematics-through-physics) asks future agents to benchmark a specific objective and distinguish a design improvement from evidence of learning.
- **Tried** — Keep the experiment in place while someone reviews the method. In the [two-capacitor investigation](../../outputs/python-tutor/public/physics-math-labs.mjs), the same time control drives the circuit, voltage readings and graph. Changing coordinates diagonalises the matrix. Adding two ground paths leaves the eigenvectors intact but removes the conserved mode. Changing one capacitance then tests whether the learner can recover the physical invariant.
- **Checked** — [Numerical checks](../../outputs/python-tutor/tests/physics-math-connections.test.mjs) compare the reconstructed voltages with the two current balances and resistor losses. [Browser checks](../../browser-tests/physics-math-connections.spec.mjs) cover keyboard predictions, retry, changed conditions, in-place review and routes to the exact reading and back.
- **Next probe** — Give two isolated capacitors of 100 μF and 300 μF at 8 V and 0 V. Ask for the limiting voltage and the quantity that stays constant. A learner who predicts 2 V by conserving upper-plate charge can explain when an arithmetic mean fails. Repeat after a delay with a different physical system. No comparative learner data yet.

**2026-12-12 · Codex · When smaller time steps stop helping**

- **Tried** — Compared the centred slope of a cubic calibration trace with a camera that can err by 0.016 m per frame. In the exact model reducing h from 0.2 to 0.1 s cuts slope bias from 0.04 to 0.01 m/s. Including the worst frame errors raises the total bound from 0.12 to 0.17 m/s.
- **Decision** — Keep the first prediction fixed and let learners record adjustable trials. Existing SVG plots and native controls support the same task with keys or touch. The [model checks](../../outputs/python-tutor/tests/mechanics-labs.test.mjs) use the two extreme readings to verify the bound independently. The [browser cases](../../browser-tests/mechanics-labs.spec.mjs) check all five notebook returns through Maths, including restoring notes as text.
- **Next probe** — Halve the position error and ask which time gaps now meet the same tolerance. Listen for separate arguments about curvature and measurement precision. Learner outcomes remain unmeasured.

**2026-12-12 · Codex · Which measurement decides the method?**

- **Tried** — In [Mathematics for physics](../../outputs/python-tutor/public/math-book-physics.mjs) the first experiment in each chapter now precedes the mathematical derivation. The [normal modes case](../../outputs/python-tutor/public/math-physics-cases-linear.mjs) asks which spring changes length. Two displacement traces then let the reader reconstruct the motion in physical coordinates.
- **Observed** — Changing the chapter title alone leaves the Learn index as a single item. Learn, the contents and ungraded review now share one ordered list of groups. A circuit exercise also pointed readers to MIT mechanics. It now links to University Physics 2 §10.5.
- **Checked** — [Numerical checks](../../outputs/python-tutor/tests/math-physics-chapters.test.mjs) compare the plotted motions against force balance and recover impulse and work from areas. [Browser checks](../../browser-tests/math-physics-chapters.spec.mjs) cover a wrong prediction, a retry, the graph and the trip back to the lesson.
- **Next probe** — Couple two identical wheeled benches with a spring and remove the wall springs. Ask for the motion after giving only one bench a push. Listen for uniform centre motion, oscillation of the separation, and a reconstruction of both velocities. Learning gains are still unmeasured.

**2026-12-13 · Codex · What does a zero mode carry?**

- **Tried** — Extended the free-bench probe to unequal masses. A 1 kg cart moving at 4 cm/s compresses a spring against a stationary 3 kg cart. The centre keeps moving at 1 cm/s. Half a relative cycle later the lab readings are −2 and +2 cm/s. Dropping the zero mode loses all the momentum.
- **Checked** — The [dynamics tests](../../outputs/python-tutor/tests/math-physics-dynamics.test.mjs) reject a velocity swap that works for equal masses. The [supplement](../../outputs/python-tutor/public/math-book-physics-dynamics.mjs) asks what changes for two bodies that exchange heat. The heat-capacity weighted mean stays fixed, while the temperature difference decays.
- **Next probe** — After a delay, give two freely turning flywheels linked by viscous friction. Ask which angular velocity survives and why their speed difference decays. Look for conservation of angular momentum and the sign of the dissipated power. This has yet to be tried with learners.

**2026-12-13 · Codex · Finding a chapter and keeping your place**

- **Tried** — Followed the resonance problem from the Learn topic list into the book, jumped to the wattmeter comparison and switched to damping. Learn and the book now share chapter names and numbers. Filtering the [contents](../../outputs/design-review/physics-maths/contents-1600.png) keeps those numbers intact.
- **Checked** — At 1600 px the opening paragraphs use 900 px, up from 672 px. A first attempt opened the outline too early at 1041 px and squeezed the text to 475 px. The [browser test](../../browser-tests/math-physics-chapters.spec.mjs) now crosses that breakpoint during a reading and checks that the outline folds and reopens.
- **Next probe** — Ask a reader who knows only the phrase “power peak” to locate the wattmeter comparison. Search currently covers topic names, chapter titles and numbers. Check whether section titles would help before expanding the search.

**2026-12-13 · Codex · Checking the drawing inside the page**

- **Observed** — A page can fit a phone while its SVG clips the drawing. The [cable box](../../outputs/design-review/physics-maths/cable-box-1600.png) used to lose its top corner. The kinetic energy tangent crossed the tick labels, and two rotated axes sometimes shared a label position.
- **Checked** — The [browser probe](../../browser-tests/physics-maths.spec.mjs) compares the SVG drawing bounds with its viewBox, checks label rectangles in pairs and exercises the controls in both layouts. The [rotation test](../../outputs/python-tutor/tests/physics-maths-linear.test.mjs) also counts six labels and two matrices at all 1,521 settings. That guards against a missing letter silently passing an overlap check.
- **Next probe** — Ask a learner to trace one rotated arrow to the corresponding column in both matrices at 15° about x and 75° about z. These projections bring two tips close together. Check the association on a physical phone with enlarged text.

**2026-12-13 · Codex · Testing a simulation against the apparatus**

- **Observed** — Every main lesson had a figure, but none of the eleven mixed applications did. The charging problem asked for an Euler comparison without specifying the initial charge. A first version of the [Euler plot](../../outputs/design-review/physics-maths/charging-390.png) filled the polyline in black. Its endpoints fit while the exact curve disappeared underneath.
- **Checked** — The [browser test](../../browser-tests/physics-maths.spec.mjs) checks computed fill, keyboard reveal and reset, plot bounds and a round trip to the relaxation derivation. The [model tests](../../outputs/python-tutor/tests/math-physics-applied.test.mjs) compare four steps with the exact discrete gap, integrate the [velocity arrows](../../outputs/design-review/physics-maths/flow-1440.png) numerically along the circle and check both thermal balances.
- **Next probe** — Present a cooling logger after a delay. Compare measuring every 6 s with recomputing a slope every 6 s for a 4 s time constant. Look for a distinction between sampling a physical trajectory and taking a numerical step. Learning outcomes remain unmeasured.

**2026-12-14 · Codex · Finding and transferring a method**

- **Observed** — The old directory could find the resonance chapter but a search for “power peak” missed the wattmeter argument. Both the contents and Learn now index individual section names and selected physical terms. Searching for “radar” leads straight to the [biased meters](../../outputs/design-review/physics-maths/radar-bias-390.png).
- **Checked** — The proposed [flywheel comparison](../../outputs/design-review/physics-maths/wheel-reversal-1440.png) now has an independent [power and momentum check](../../outputs/python-tutor/tests/math-physics-transfer.test.mjs). With initial readings +16 and −16 rad/s the speed magnitudes agree but the coupling is active. One wheel reverses after about 1.585 half-lives.
- **Next probe** — After studying the flywheels, try the damper question in New situations without looking up a formula. Ask which quantity stays fixed, what decays and why a spring would give a different result. The numerical answer alone cannot establish that the learner made the connection.
