**Goal:** Physics lessons become a lab bench instead of a wall of text. PR 1 stages the Motion chapter: every block has a linked stage (scene, graphs and a live MathML equation on one clock), and two hands-on labs plus a chapter opener push it past a static figure.

**In place:** `public/physics-stage.mjs` (engine: SVG and MathML helpers, `stageMarkup`, `bindStage`, Python footer); `public/physics-stages-motion.mjs` (pure models plus four stage definitions, checked against the lesson numbers); `public/physics-stages.mjs` (registry keyed by block id); `public/physics-stage-labs.mjs` (Be the cart graph matching, Draw the velocity, Web Audio tone); `public/physics-stage-opener.mjs` (canvas chapter opener); `public/physics-stage.css` (`--q-*` quantity colours, bench layout at 72rem, phone tabs); `physics-ui.mjs` and `learn.mjs` mount it and fold the old figures into "Explore further"; `start.mjs` allowlist; `index.html` stylesheet link.

**Rules kept:** CSP `style-src 'self'` (no inline styles; MathML colour by class); the physics diagnostic sections and `beforeLesson`/`afterLesson` calls untouched; checkpoint answers are not shown by any stage control; reduced motion jumps the clock and shows the opener's final frame.

**Contract for sims (B3):** quantity ids and colours are the `--q-*` tokens; a stage definition is `{id, title, legend, initial, clock, controls, steps, predict, python, view, sonify, labs}`.

**Not done:** the other nine chapters; mounting `physicsSims` (B3) inside the stage; B6 representation switches; screen-reader pass; 3D field view for Electricity and magnetism (concept only).

**Resume with:** `node --test tests/physics-stage.test.mjs tests/physics-stage-labs.test.mjs` (12 pass), then stage the next chapter by adding a `physics-stages-<chapter>.mjs` and spreading it into `physicsStages`.

**2026-12-09, Forces chapter added (same PR):** `public/physics-art.mjs` (illustration kit: wood, cardboard, rope, worker, road, felt, magnified contact inset; colours via `art-*` classes and gradient stops), `public/physics-stages-forces.mjs` (four illustrated stages: system choice with third-law partners, tilted rope with rotatable axes and angle sweep, push-until-it-slips with friction graph, car on a curve with Δv construction and grip limit), `public/physics-stage-labs-forces.mjs` (labs: build the free-body diagram with a reason for every wrong arrow, keep it sliding in real time, cut the string after a prediction), a Forces chapter opener, and two engine features in `physics-stage.mjs`: `range` controls and **Explain it back** (`def.explain = {prompt, expert, ideas}`; unscored, nothing stored). Tests: `tests/physics-stage-forces.test.mjs`, Forces case in `browser-tests/physics-stage.spec.mjs`.

## 2026-12-10 addendum: history strips and Forces polish

- `public/physics-history.mjs` adds one history strip per staged part (all of Motion and Forces). Each opens the lesson with the historical puzzle, one paragraph of story and an "On the bench" link to the stage. The rest of the story, any **Contested** note, and the sources sit behind one disclosure. A small timeline shows where this idea sits among the course's other strips. `learn.mjs` calls the new `physicsUI.story(chapter, block)` before the diagnostic.
- Source rule: each strip names a primary source (a text, facsimile or edition) and at least one scholarly secondary source. Every one is a URL opened while the strip was written, and quotations come only from those pages. None of these sources are in `library/catalog.mjs` yet. `tests/physics-history.test.mjs` checks the sources, checks that no strip repeats a sentence of the part's textbook `margin`, checks the contested flags, and checks the markup (no inline styles).
- Forces polish: free-body labels now sit outside the system loop, with faint leaders, and use two lines on phones. The lasso label moves above the loop. Partner labels are now marked "(partner)" on desktop. The "1 kg book" tag hides while forces show, and the push label sits below the floor. In the opener, the Earth and table pair labels no longer sit on the table.
- Later chapters: add entries to `physicsHistory`. `bench` is optional for parts without a stage.

## 2026-12-10 addendum: Energy chapter, built on calculus and linear algebra (Jordan's direction)

- `public/physics-stages-energy.mjs` adds three stages:
  - **Work along a path**: the line integral ∫F·dr. The scene shows chords Δrᵢ with an N-slice Riemann sum that converges to the integral, and splits F into (F·T̂)T̂ + F⊥ by orthogonal projection. Three force fields (a constant pull with friction, a rope, a spring to a peg) run over three paths, so path independence and its failure are visible.
  - **Energy landscape and phase space**: a bead on a wire, integrated in arc length (s̈ = −g dy/ds − bṡ). U(s) carries an energy line and −dU/ds. The phase portrait has energy level sets, and the Jacobian is linearised at each equilibrium: centres with ±iω, saddles with ±λ and their eigenvectors. Explicit and semi-implicit Euler can be compared to show energy drift. Friction is tuned by bisection so the bead leaves at 8 m/s, which is the lesson's 540 J.
  - **Impulse and the collision map**: J = ∫F dt as the area under F(t), with p(t) as its running integral. Two carts give v′ = Mv, shown in three bases: plain velocities, mass-weighted u = Dv (energy is a circle and M is symmetric) and the orthonormal eigenbasis (n̂, n̂⊥), where M = diag(1, −e).
- Engine: `mml.vec/hat/int/sum/d/partial/matrix/col` helpers. Controls accept `when(state)`, and the controls redraw after a select changes, with focus returned to that select. The equation box is focusable and scrolls sideways on phones.
- History strips for the three parts: Coriolis (work), du Châtelet and ’s Gravesande (vis viva, with a contested note) and Wren and Newton (collisions). There is also a chapter opener: a bead in a valley, an energy bar and a phase loop.
- Tests: `tests/physics-stage-energy.test.mjs` (9). It checks the lesson numbers, Riemann convergence, path independence, J v = λ v, the similarity D M D⁻¹, the eigenvalues 1 and −e, and integrator drift. It is backed by a browser case.

## 2026-12-10 addendum: calculus and linear algebra in Motion and Forces

- Throw stage: new step "A tangent is a limit of secants" with a `h` range (shown only with the tangent on). The secant slope is v(t) − gh/2, so the error is visibly linear in h. The area step now writes y(t) as ∫₀ᵗ(v₀ − gs) ds.
- Crate stage: tilted axes show F′ = Rᵀ(φ)F with the numeric rotation matrix and RᵀR = I ⇒ |F| unchanged; the level-axes view shows da/dθ = (T/m)(μ cos θ − sin θ) with a tangent on the angle sweep, level at tan θ = μ. The phone layout breaks the matrix row in two.
- Curve stage: r(t) = R(ωt)r₀, ṙ = ωJr, a = ω²J²r = −ω²r with J the quarter-turn matrix (hidden once the grip runs out).
- Engine: `mml.dot` (ẋ, ẍ) and `mml.sp`. Matrix brackets are drawn by CSS (`.stage-mat`) because without a bundled math font a stretchy `<mo>[` stays one line tall; vectors get `.stage-vec` (bold upright) because Chromium ignores `mathvariant="bold"`. `mml.t` keeps outer spaces as no-break spaces, since MathML trims them.

## 2026-12-10 addendum: Oscillations and travelling waves chapter

- `public/physics-stages-oscillations.mjs` (allowlisted in `start.mjs`, spread into `physicsStages`):
  - `physics-repeat-motion`: a phasor z = A e^(i(ωt+φ)) whose shadow is the lesson's cart (+4, 0, −4, 0, +4 cm); velocity phasor iωz; trace over two periods; (x, v/ω) phase plane showing that a cycle returns the whole state. The prediction (2 s and 3 s) freezes the picture at 1 s.
  - `physics-spring-motion`: the lesson's 0.50 kg on 50 N/m (T ≈ 0.63 s). Exact solution X(t) = e^(At)X₀ per regime (free, under, critical at b = 10 kg/s, over). Phase plane with the field AX and, when real, the eigenvector lines; an eigenvalue plane with equal axes showing the root locus (circle of radius ω₀, then the real axis).
  - `physics-wave-travel`: N beads (2, 3, 8, 40) on a 12 m string, wave speed 4 m/s. Modes are K's orthonormal eigenvectors (sampled sines), ω_k = 2ω₀ sin(kπ/2(N+1)); the motion is the exact modal sum, with coordinates by projection. Starts: pull one bead (beats), a single mode, or a right-moving pulse that reaches the marked bead at 9 m at 1.5 s.
- History strips: Galileo's pendulum (Viviani's lamp flagged as contested), Hooke's anagram and "Vt tensio sic vis", and Lagrange's beaded string within the vibrating-string controversy (contested).
- Equation rows use `line(phone, …, BR, …)` so long rows break on phones.
- Tests: `tests/physics-stage-oscillations.test.mjs` (4: the lesson numbers, the exact solution against RK4 in every regime, K φ = λ φ with orthonormality, and pulse arrival) plus a browser case.

## Addendum 2026-12-10: Interference chapter

- `public/physics-stages-interference.mjs` (allowlisted in `start.mjs`, spread into `physics-stages.mjs`) stages the three Interference parts:
  - `physics-wave-superpose`: two pulses with d'Alembert's solution; string velocity arrows, energy densities ½μy_t² and ½Ty_x² with integrals, a space-time waterfall. The first-order system ∂/∂t(u, w) = vA ∂/∂x(u, w), A = [[0,1],[1,0]], whose eigenvectors (1, ∓1) are the right and left movers. The prediction is the kinetic share at full overlap (100% inverted, 0% upright).
  - `physics-wave-nodes`: the 0.65 m, 110 Hz guitar string as eigenfunctions of −d²/dx²; exact Fourier coefficients of the pluck, a Parseval error, the light touch that removes odd modes, and a Basis view comparing sines, raw polynomials sᵏ(1 − s) (coefficients drift, Gram cosines ≈ 0.9) and Gram–Schmidt polynomials (identity Gram matrix, but not modes).
  - `physics-wave-sound`: beats as a product identity, a 20 ms zoom, the spectrum of a T ms window with its DFT bins (resolution 1/T), and Doppler wavefronts with f_obs = f dτ/dt.
- Engine: `def.listen(state) → { label, tones }` adds a Listen button (Web Audio sine tones, decaying for the plucked string, sequential for a passing source). The live region announces the label, including when audio is unavailable. New `.st-fine` CSS class: a thin solid line.
- History strips: Young 1801 (Bakerian lecture), Noble, Pigot, Wallis and Sauveur (paper riders and nodes), Doppler 1842 and Buys Ballot 1845.
- Tests: `tests/physics-stage-interference.test.mjs` (5) and a browser case in `browser-tests/physics-stage.spec.mjs`. Screenshots are in `/mnt/project-files/physics-visuals/interference/`.
- Not verified: how the Listen sound comes out on real speakers (headless Chromium only checks the announced label), and screen-reader output.

## 2026-12-10: legible prose equations

- `public/math-typeset.mjs` turns plain Unicode maths into MathML: real fractions (the atom runs touching a slash; a slash inside brackets stays inline), sub/superscripts, √, `[[a, b], [c, d]]` matrices, upright function names and words, sign minus. Stage text marks maths with `$…$` (`richText` → `proseWithMath`); lesson `part.math` lines go through `equationLine`, which sets a prose label ("Series:") and prose tail ("for a constant force") as text so long lines wrap.
- Tests: `node --test tests/math-typeset.test.mjs` (checks every `$` pair in stage text and every lesson equation line). Not verified: Windows fonts (Cambria Math should give stretchy radicals the Linux sandbox lacks), screen reader reading of the MathML.
