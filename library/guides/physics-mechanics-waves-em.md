# Domain Grounding Guide: Physics — Mechanics, Waves & Electromagnetism

- **Domains:** `physics`
- **Course links:** `physics`
- **Coverage matrix:** [python-desk-knowledge-coverage.md](../../research/python-desk-knowledge-coverage.md)
- **Updated:** `2026-12-06`

## Scope & audience

Governs all 10 live chapters (36 parts/blocks) of the algebra-based `physics` course across three strands:
1. **Mechanics:** `physics-motion` (4 parts), `physics-forces` (4 parts), `physics-conservation` (3 parts), `physics-equilibrium` (4 parts).
2. **Wave mechanics:** `physics-wave-motion` (3 parts), `physics-wave-interference` (3 parts).
3. **Electricity & magnetism:** `physics-electric-fields` (4 parts), `physics-circuits` (4 parts), `physics-magnetic-fields` (3 parts), `physics-induction` (4 parts).

Target learners can complete chapters, visual investigations, checkpoints, and written multi-quantity transfer problems (`physics-problems.mjs`) without writing Python, while optional Python and Maths bridges (`physics-routes.mjs`) connect displacement integration, vector components, torques, wave arrival/superposition, parallel circuits, RC Euler decay, and Faraday flux slopes. Rigor boundaries: algebra-based exposition and derivations follow `openstax-college-physics-2e` plus MIT OCW notes (`mit-8.01sc`, `mit-8.02t`, `mit-8.03sc`), cross-checked against `openstax-university-physics` for calculus-based limits (line/flux integrals, wave PDE, Maxwell links) without requiring multivariable calculus from learners. Unacquired/paywalled references (`redish-2003-physics-suite`, `hestenes-1992-fci`, `rangkuti-2022-pulse`, `podolefsky-2010-phet`, `taylor-classical-mechanics`, `griffiths-electrodynamics-5e`) remain marked as uninspected.

## Catalog sources

| Catalog ID | Role in this strand | Access / redistribution | Local TOC focus |
| --- | --- | --- | --- |
| `openstax-college-physics-2e` | Primary algebra-based authority across all 10 live chapters | `open` / `remixable` | Kinematics, Newton's laws, energy/momentum, waves, E&M, induction |
| `openstax-university-physics` | Calculus-based boundary & Maths-bridge cross-check | `open` / `remixable` | Vols. 1–3 vectors, work/flux integrals, wave PDE, Maxwell |
| `mit-8.01sc` | Dourmashkin FBD methodology, impulse-momentum, torque & equilibrium | `open` / `remixable` | Mechanics chapter PDFs (Ch. 8, Ch. 15, equilibrium) |
| `mit-8.02t` | TEAL E&M visualisations, DC Kirchhoff loops, magnetic force, Faraday | `open` / `remixable` | Ch. 2, Ch. 7, Ch. 8, Ch. 10 notes & visual guides |
| `mit-8.03sc` | Travelling waves, reflection, fixed-end normal modes, interference | `open` / `remixable` | Georgi Ch. 5 & Ch. 8, Lecture 9 standing modes |
| `crouch-2004-demonstrations` | Empirical justification for locked-in Predict before visual reveal | `open` / `read-only` | Table I (Predict vs. Observe, `FINDINGS.md` #15, #26) |
| `hake-1998-interactive-engagement` | Macro FCI interactive-engagement vs. traditional normalized gain `<g>` | `open` / `read-only` | §III & §VIII 62-course survey (`FINDINGS.md` #26) |
| `wittmann-1999-mechanical-waves` | "Particle Pulses Mental Model", pulse speed, point-by-point superposition | `open` / `read-only` | pp. 1–6 & mental-model summary (`FINDINGS.md` #27) |
| `tall-vinner-1981-concept-image` | Concept images overriding formal definitions (field lines, peak $v=0$, $\Phi$ vs. $\mathcal{E}$) | `open` / `read-only` | Cognitive conflict framework (`FINDINGS.md` #28) |
| `gick-holyoak-1983-analogical-transfer` | Paired-analogy schema transfer + model-assumption boundary checks | `open` / `read-only` | Experiment 4 (`FINDINGS.md` #17) |
| `think-stats-3e` | Measurement uncertainty, repeated readings, and resolution vs. accuracy | `open` / `remixable` | Measurement error & summary spread |
| `paas-2020-clt` | Integrated FBD/table/graph layout avoiding spatial split attention | `open` / `read-only` | Split-attention & fading (`FINDINGS.md` #24) |
| `scenerystack-docs` | PhET Parallel DOM (PDOM) accessibility & linked-control patterns | `open` / `remixable` | Accessibility & PDOM architecture docs (`FINDINGS.md` #30) |
| `katex-docs` | Offline math rendering and CSP constraints for equations | `open` / `remixable` | Offline typesetting & CSP notes (`FINDINGS.md` #30) |
| `rangkuti-2022-pulse` | Snapshot graph-as-path confusion and particle-speed ranking gaps | `open` / `remixable` | Abstract only (`acquired: false` via APS 403) |
| `podolefsky-2010-phet` | Implicit simulation affordances for engaged wave exploration | `open` / `remixable` | Abstract only (`acquired: false` via APS 403) |
| `redish-2003-physics-suite` | Resources model, estimation/ranking/translation thinking problems | `personal-free` / `read-only` | Not read (`acquired: false` on PhysPort) |
| `hestenes-1992-fci` | Newtonian mechanics misconception taxonomy (impetus, motion-implies-force) | `restricted` / `read-only` | Abstract only / wishlist |
| `chi-1989-self-explanations` | Worked-example self-explanation linking steps to physics principles | `restricted` / `read-only` | Abstract only / wishlist |
| `ainsworth-2006-deft` | Multiple-representation translation costs (snapshot vs. time history) | `restricted` / `read-only` | Abstract only / wishlist |
| `carlson-2002-covariation` | Covariational coordination in kinematics and flux-rate graphs | `restricted` / `read-only` | Abstract only / wishlist |
| `taylor-classical-mechanics` | Upper-division oscillations, coupled modes, and conservation rigor | `restricted` / `read-only` | Uninspected / wishlist |
| `griffiths-electrodynamics-5e` | Upper-division field, potential, boundary, and Maxwell subtlety check | `restricted` / `read-only` | Uninspected / wishlist |

## Canonical notation & conventions

- **Units & approximations:** Base SI units (`m`, `s`, `kg`, `C`, `A`, `V`, `Ω`, `T`, `Wb`, `Hz`, `N`, `J`, `W`), explicit unit conversion ratios (`1 μWb/ms = 1 mV`, `1 μC = 10⁻⁶ C`), and explicit statement whenever near-Earth gravity uses $g = 10\text{ m/s}^2$ for mental-arithmetic clarity vs. $9.8\text{ m/s}^2$. Distinguish instrument display resolution from physical measurement accuracy (`physics-measure`).
- **Coordinate frames & sign locks:**
  - Planar mechanics & circuits: $+x$ rightward, $+y$ upward; counterclockwise torque $\tau = r_x F_y - r_y F_x$ positive throughout `physics-equilibrium`.
  - Right-handed 3D frame (`physics-magnetic-fields`): right $\times$ up $=$ out of page; right $\times$ into page $=$ up; Lorentz force $\mathbf{F} = q(\mathbf{v} \times \mathbf{B})$ reverses for negative charge $q < 0$.
  - Electromagnetic induction (`physics-induction`): choose the outward normal $\hat{\mathbf{n}}$ from the page so positive $\Phi = B A \cos\theta$ points out of the page ($\theta$ measured strictly from the **normal**, never from the loop plane) and positive induced emf $\mathcal{E} = -N\Delta\Phi/\Delta t$ runs counterclockwise viewed face-on.
  - Circuits (`physics-circuits`): conventional current follows positive charge direction; resistor drop along assumed current direction is $-IR$ in Kirchhoff loops; a negative solved current reverses physical flow relative to the drawn arrow.
- **Ambiguity & representation traps:**
  - **Position–time graph vs. spatial rail drawing** (`physics-graphs`), and **wave spatial snapshot** $y(x, t_0)$ vs. **single-sensor time history** $y(x_0, t)$ (`physics-wave-travel`).
  - **Distance vs. displacement** ($\Delta x = x_{\text{final}} - x_{\text{initial}}$) and **speed vs. signed velocity**.
  - **Potential $V$ (J/C, scalar) vs. potential energy $U = qV$ (J, charge-dependent) vs. electric field $\mathbf{E}$ (N/C, vector):** zero $\mathbf{E}$ (e.g., midpoint of equal `+` charges) does not imply $V = 0$; zero $V$ (midpoint of `+q` and `-q`) does not imply $\mathbf{E} = \mathbf{0}$.
  - **Units `N·m`:** equals `J` (joule) for scalar dot-product work $W = \mathbf{F} \cdot \Delta\mathbf{r}$, whereas torque $\tau = r \times F$ stays written in `N·m` and is never called joules (`physics-moments`).

## Core theorems, hypotheses & edge cases

1. **Kinematics, forces & circular motion (`physics-motion`, `physics-forces`):**
   - Constant-acceleration formulas ($v = v_0 + a\Delta t$, $x = x_0 + v_0\Delta t + \frac{1}{2}a\Delta t^2$) apply **only** over intervals with constant acceleration prior to collisions; at a vertical projectile's peak, $v_y = 0$ while $a_y = -g \neq 0$.
   - Every arrow on a free-body diagram must belong to an external agent acting *on the chosen system*; Newton's third-law partners act on different bodies (`physics-system`), and "centripetal force" is a net radial *requirement* ($mv^2/r$) supplied by real interactions (static friction, tension, normal), never an extra outward or separate arrow (`physics-circular`).
   - Static friction obeys $0 \le |f_s| \le \mu_s N$ (equals applied force up to slip threshold, **not** always $\mu_s N$); kinetic friction obeys $|f_k| \approx \mu_k N$; normal force $N$ differs from $mg$ whenever vertical tension, inclines, or vertical acceleration are present.
2. **Conservation & static equilibrium (`physics-conservation`, `physics-equilibrium`):**
   - Perpendicular forces (normal force on an ideal slide, magnetic force $q\mathbf{v} \times \mathbf{B}$) do zero work.
   - Mechanical energy conservation $\Delta K + \Delta U_g = 0$ holds only when dissipative/non-conservative work is zero (drag/friction transfers mechanical energy to internal thermal energy while total energy remains conserved).
   - Linear momentum conservation ($\mathbf{p}_{\text{initial}} = \mathbf{p}_{\text{final}}$) requires negligible net external impulse during brief contact; inelastic/latching collisions conserve momentum while losing translational kinetic energy (`physics-impulse`).
   - Zero net force ($\Sigma \mathbf{F} = 0$) does **not** imply zero net torque ($\Sigma \tau = 0$, e.g., a force couple). Choosing a pivot eliminates forces whose lines of action pass through that pivot ($d_\perp = 0$).
3. **Oscillations & waves (`physics-wave-motion`, `physics-wave-interference`):**
   - Ideal SHM period $T = 2\pi\sqrt{m/k}$ is independent of amplitude only in the undamped Hooke's-law regime ($F = -kx$).
   - Across a medium boundary (light-to-heavy string, air-to-water sound), the **source sets frequency $f$**, the **medium sets wave speed $v$** (e.g., $\sqrt{S/\mu}$), and **wavelength $\lambda = v/f$ adjusts** (`physics-wave-travel`, `physics-wave-sound`).
   - Linear superposition adds signed displacements point-by-point; at exact destructive overlap of opposite pulses, string displacement is momentarily flat everywhere while kinetic energy is nonzero and both pulses emerge unchanged afterward (`physics-wave-superpose`).
   - Standing-wave nodes remain zero for *all* $t$, distinct from an instant when the entire mode crosses equilibrium; fixed-fixed boundaries allow $L = n\lambda_n / 2$, whereas one free end shifts allowed modes (`physics-wave-nodes`).
4. **Electricity, circuits, magnetism & induction (`physics-electric-fields`..`physics-induction`):**
   - An ideal voltage source fixes $\Delta V$, **not** source current: adding parallel branches drops equivalent resistance and increases source current (`physics-resistor-network`). Steady DC current is identical upstream and downstream of a resistor; resistors dissipate energy, not charge (`physics-current-voltage`).
   - Charging capacitor $C$ to $V$ through any ideal $R$ stores $\frac{1}{2}CV^2$ while the battery supplies $CV^2$ (half dissipated in $R$); disconnecting preserves $Q$ while keeping connected preserves $\Delta V$. RC charging/discharging has time constant $\tau = RC$ ($63\%$ gained / $37\%$ remaining at $t = \tau$).
   - Magnetic force does zero work ($\mathbf{F} \perp \mathbf{v}$); uniform perpendicular $\mathbf{B}$ curves particles into circles of radius $r = mv/(|q|B)$ without altering speed.
   - Faraday/Lenz emf $\mathcal{E} = -N\Delta\Phi/\Delta t$ requires **changing** flux: large steady flux yields zero emf, and ideal transformers require AC (DC gives no sustained secondary emf). In vacuum, all electromagnetic waves share speed $c$ with $|E| = c|B|$.

## Misconceptions & exercise calibration

- **Mandatory prediction before demonstration (`crouch-2004-demonstrations`, `hake-1998-interactive-engagement`, `FINDINGS.md` #15, #26):** Passive viewing gives conceptual explanations no better than no demo (24% vs. 22%, $p = 0.64$), whereas requiring a prediction lifts explanations and interactive engagement doubles normalized FCI gain ($\langle g\rangle = 0.48$ vs. $0.23$). Every Physics animation or graph investigation (`pulseViews`, `parallelState`, `beamState`, `emfChoices`) must lock in a learner prediction *before* revealing the curve/readings and prompt conceptual reasoning separately from numerical outputs.
- **Wave "Particle Pulses Mental Model" (`wittmann-1999-mechanical-waves`, `FINDINGS.md` #27):** Novices expect a harder/faster hand flick to propel a pulse faster down a string, confuse medium speed with particle speed, and think colliding pulses collide at peaks or vanish on cancellation. Calibrate `physics-wave-travel` with fixed-string speed invariants and `physics-wave-superpose` with *asymmetric* overlapping pulses summed point-by-point (`combined_snapshot`) plus kinetic-energy reflection at flat cancellation.
- **Concept-image conflicts across Mechanics & E&M (`tall-vinner-1981-concept-image`, `hestenes-1992-fci`, `FINDINGS.md` #28):** Confront "higher on position graph = faster", "motion implies force / peak $v=0 \implies a=0$", "static friction always equals $\mu_s N$", "field lines are particle trajectories", "current is consumed after a resistor", "zero $\mathbf{E} \implies V = 0$", "flux angle measured from the loop plane", and "strong constant magnet induces steady emf".
- **Cross-course transfer with model limits (`gick-holyoak-1983-analogical-transfer`, `FINDINGS.md` #17):** Pair physics laws with their Maths/Python counterparts (`physics-samples` ↔ `math-signed-accumulation`, `flux-rate` ↔ `math-average-rate`, `physics-capacitor-time` ↔ `math-euler-steps`, `conservation` ↔ `loop invariant`), explicitly naming the physical assumptions (ideal wires, negligible drag/external impulse, Hooke's law, piecewise-linear velocity between logs).
- **Spatial integration & accessibility (`paas-2020-clt`, `scenerystack-docs`, `FINDINGS.md` #24, #30):** Keep tables, vector components, and accessible text tables integrated right beside SVG schematics/plots so screen-reader and sighted learners inspect identical physical state without split attention.
- **Canonical progression curve:** Predict-before-reading-on physical anomaly → locked visual investigation or component/flux table → formal law with explicit scope hypotheses → hypothesis-breaking discriminator (drag, friction threshold, steady-flux plateau, reversed test charge, open branch) → quantitative multi-output transfer task (`physics-problems.mjs`) + optional Python/Maths bridge.

## Hosted vs. local authoring checklist

- **Hosted-safe checks:** Verify every Physics checkpoint, numeric tolerance, multi-value problem, and Python lab fixture with `node --test outputs/python-tutor/tests/physics.test.mjs outputs/python-tutor/tests/field-studies.test.mjs` and `node outputs/python-tutor/tools/check-content.mjs`; verify catalog IDs with `node library/tools/verify-library.mjs --schema-only`.
- **Local-vault verification:** When a local vault is present, run `node library/tools/index-toc.mjs --domain physics` and check derivations, sign conventions, and problem parameters via `extract-section.mjs` in `openstax-college-physics-2e`, `openstax-university-physics`, `mit-8.01sc`, `mit-8.02t`, and `mit-8.03sc`. Note `rangkuti-2022-pulse`, `podolefsky-2010-phet`, `redish-2003-physics-suite`, `hestenes-1992-fci`, `taylor-classical-mechanics`, and `griffiths-electrodynamics-5e` as unacquired / wishlist items requiring local browser download or personal copy before deep verification.
