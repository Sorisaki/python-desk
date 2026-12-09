# Linear algebra gap block: solve n equations by elimination

- **Goal:** fill the `math-elimination` gap named in [the capstone plan](../../../research/roadmap-plan/cross-course-capstones.md). Capstone 2, the circuit simulator, solves nodal equations with three or more unknowns, and the Linear Algebra strand only solved 2 × 2 systems. Requested in the capstones thread on 2026-12-09; there is no issue.
- **In place:**
  - Block `math-elimination` in [math-linear.mjs](../public/math-linear.mjs), between the inverse and eigenvector blocks. It covers row operations, the multiplier, back substitution, a zero pivot and a swap, a tiny pivot and partial pivoting, and how a final row 0 = c or 0 = 0 diagnoses no solution or many.
  - Lesson note in [lesson-notes-math.mjs](../public/lesson-notes-math.mjs). A linear `starts` entry in [math-guides.mjs](../public/math-guides.mjs). A reading section in the linear strand.
  - Book chapter `elimChapter` and Practice task `math-book-linear-eliminate` (`solve(a, b)` with partial pivoting; seven cases, two singular) in [math-book-linear.mjs](../public/math-book-linear.mjs), wired into the bank in `math-model.mjs`.
  - Figure `eliminate` in [math-figures.mjs](../public/math-figures.mjs): four 3 × 3 systems (unique, zero first pivot, contradiction, repeated equation) stepped one row operation at a time.
- **Evidence:**
  - `node tools/lesson-audit.mjs --lesson math-elimination`: every required math feature is ok (the quiz is optional for maths and absent).
  - `node tools/check-content.mjs`: passes.
  - [math-elimination.test.mjs](../tests/math-elimination.test.mjs) substitutes each figure solution and each Practice answer back into the original equations.
  - Every example and experiment output was produced by the bundled Pyodide (`math-book.test.mjs`).
  - The figure is driven by keyboard in [maths-tranche-figures.spec.mjs](../../../browser-tests/maths-tranche-figures.spec.mjs).
  - Count changes: roadmap-locate 392 → 393, math-book runs 75 → 77, block counts 168 → 169.
- **Not verified:** section numbers of the cited sources were checked online only.
- **Resume with:** capstone 2 milestones in a new `capstone-circuit.mjs`, registered in `capstones.mjs`.
