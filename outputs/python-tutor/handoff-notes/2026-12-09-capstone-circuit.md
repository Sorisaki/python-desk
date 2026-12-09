# Cross-course capstone 2: a circuit simulator

- **Goal:** the second capstone in [the capstone plan](../../../research/roadmap-plan/cross-course-capstones.md). The learner writes SPICE in miniature: they read a netlist, stamp Kirchhoff's current law into a matrix, solve it by elimination, find nodes with no path to ground, and step a capacitor through time. The coordinator asked for this in the capstones thread on 2026-12-09, after the owner chose capstones as a focus. There is no issue.
- **In place:**
  - [capstone-circuit.mjs](../public/capstone-circuit.mjs) holds the five milestones and the capstone page content.
    - Three are optional Physics tasks on the circuits unit: `physics-circuit-parse`, `physics-circuit-stamp` and `physics-circuit-rc`.
    - Two are optional Maths tasks: `math-circuit-solve` (modified nodal analysis with partial pivoting, objective `math-elimination`) and `math-circuit-floating` (graph search, objective `math-graphs`).
  - Wiring:
    - `capstones.mjs`: registry, journeys (physics, linear, calculus) and shelves (physics, math). The milestone sentence now names whichever courses a capstone uses.
    - `physics-course.mjs` and `math-model.mjs`: banks.
    - `course-art.mjs`: the `circuit` cover.
    - The Physics shelf in `learn.mjs`.
    - `start.mjs`: the module.
- **Evidence:**
  - [capstones.test.mjs](../tests/capstones.test.mjs) checks every circuit answer against Kirchhoff's current law, the source voltages and a power balance, without the reference solver. It also checks the RC values against the update factors 1 − h/RC and 1/(1 + h/RC), against the exact curve, and that halving h roughly halves the error.
  - In Pyodide, every solution passes and every starter fails. Eight plausible mistakes are refused, among them eliminating without row swaps and counting a current source as a path to ground.
  - [capstones.spec.mjs](../../../browser-tests/capstones.spec.mjs) grades one Physics and one Maths milestone in the browser and sees both results on the capstone page.
- **Not verified:** the SPICE2 and MNA papers were checked as catalogue records online, not read. Not tried by a learner yet.
- **Resume with:** capstone 3, the physics engine, after physics batch B5.
