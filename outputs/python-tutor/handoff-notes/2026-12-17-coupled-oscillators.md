# 2026-12-17: Physics P2b, the Coupled oscillators chapter

**Goal:** A learner who can solve one oscillator can predict, decompose and bound the motion of coupled ones: find normal modes from K φ = ω² M φ, split any start with the mass-weighted projection, recognise the zero mode of a free molecule, and see where a chain of masses stops being a string.

**In place:** Chapter `physics-coupled-oscillators` (Wave mechanics, after Oscillators) in `public/physics-coupled-oscillators.mjs`.
- Parts `physics-two-masses`, `physics-mode-expansion`, `physics-molecule-modes`, `physics-chain-limit`. Each runs prediction, model, two experiments with outputs produced by running the code, a worked example, a check and a history margin. The generalised eigenproblem and the mass-weighted product are linked to `de-system-eig`, `de-generalised-eig` and `mp-dyn-modes` instead of being derived again; the chapter applies them to physical systems.
- Four beliefs `phys.coupled-keeps-own-frequency`, `phys.mode-plain-dot`, `phys.free-body-all-modes-vibrate`, `phys.chain-harmonics-exact` (66 phys.* entries, all ready to be named), 3 diagnostics, an ideas form of 6 items, 3 chapter quiz items, a model comparison on `physics-two-masses`, four lesson notes and four figures (`physTwoMasses`, `physModeProjection`, `physMoleculeModes`, `physChainModes`).
- 8 coached problems and one Python problem (`physics-code-mode-amplitudes`); `physics-mode-amplitudes` is the fresh independent problem. They are `core` level, so the Foundations-shelf test skips this chapter.
- `physics-math-paths.mjs` gains four paths with `de-system-eig`, `de-generalised-eig` and `mp-dyn-modes` links. Pins: 13 Physics chapters, 227 blocks, 66 phys.* entries, practice total 611.

**Evidence:** run from `outputs/python-tutor`: `node --test` on physics, physics-coupled-oscillators, physics-oscillators, physics-problem-sets, physics-diagnostics, diagnose-physics, physics-math-connections, pedagogical-overhaul (re-runs every experiment in Pyodide), study-figures, roadmap-locate, lesson-notes and the other Physics suites: all pass. `node tools/check-content.mjs`: "Content checks passed for 5 subjects". The four figures were rendered and inspected.

**Resume with:** P2c Waves. It needs `de-function-inner-product`, `de-fourier-series`, `de-wave-separation` from D4, and the retro-links from the existing wave parts into `physicsMathNeeds` (not added yet). The chain's dispersion relation `ω = 2√(k/m) sin(θ/2)` is where P2c should pick up. Circuit RLC and RC networks (the electrical analogue of this chapter) remain for P3.
