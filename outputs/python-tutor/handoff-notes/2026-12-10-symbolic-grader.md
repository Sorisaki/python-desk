# 2026-12-10: Symbolic grader with named wrong-answer classes (batch A1)

Claude, thread "Redesign the Physics course". Adds a `judge` key to Python function test cases in `runtime/harness.mjs`.

- Modes: `value` (number, with named slips), `direction` (eigenvector up to scale and sign), `orthonormal` (a basis judged on orthonormality and span, so any valid basis passes).
- A miss is classified: zero, sign, factor, factor-sign, a named slip from `others`, other, and for vectors wrong-size, wrong-count, other-direction, not-orthogonal, not-normalised, wrong-span.
- The result row gains `diagnosis`, `category` (`answer-<class>`, which the learner model already reads), `hint` and an optional `misconception` tag. `caseDetail` gains `hint` and `diagnosis`; the practice feedback shows the hint as "Try this".
- `public/physics-symbolic.mjs` `symbolicProblem({...})` builds cases at three or more parameter points from a JavaScript reference. No existing problem uses it yet; cases without `judge` behave exactly as before.
- Tests: `tests/physics-symbolic.test.mjs`.
