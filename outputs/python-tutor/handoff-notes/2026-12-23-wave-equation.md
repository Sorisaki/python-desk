# 2026-12-23: Physics P2c, the Wave equation chapter

**Goal:** A learner who has met travelling waves and coupled masses can derive the string equation from forces, predict what a junction reflects, split a pluck into its modes, and say why long swell arrives first.

**In place:** Chapter `physics-wave-equation` (Wave mechanics, after Interference) in [physics-wave-equation.mjs](../public/physics-wave-equation.mjs).
- Parts `physics-string-equation`, `physics-reflect-transmit`, `physics-string-fourier`, `physics-dispersion`, with eight Python experiments and four figures (`physStringSplit`, `physJunction`, `physPluck`, `physWaveGroup`).
- Four beliefs, three diagnostics, five ideas-check items, three quiz items, eight coached problems, one Python problem and the independent task `physics-junction-echo`.
- [Maths paths](../public/physics-math-paths.mjs) link the four parts to the differential equations route. The older parts `physics-wave-superpose`, `physics-wave-nodes` and `physics-wave-sound` now link to `de-wave-separation`, `de-fourier-series` and `de-fourier-complex` too.
- Two covers drawn as vector art in the dashboard palette. They are flatter than the painted covers beside them, and can be replaced by files with the same names.
- Curves with only the `study-first` or `study-second` class were filled black in the page. One rule in [style.css](../public/style.css) fixes the new figures and three shipped oscillator figures. Render a figure with the app's stylesheet when checking it, because a stand-in stylesheet hid this.

**Evidence:** `browser-tests/physics-wave-equation.spec.mjs` opens every part at 390 px. The Node suites for Physics, Practice, the roadmap and startup pass, and the experiments are rerun in Pyodide.

**Resume with:** M4 vector calculus, then P3 Electricity and magnetism. The matched cable end in `physics-reflect-transmit` is the place to pick up for transmission lines.
