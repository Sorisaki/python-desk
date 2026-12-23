# 2026-12-23 · By-hand problems in Maths lessons, and a Review that changes its numbers

- **Problem:** every Maths lesson ended in one three-option question, and nearly all other practice was Python code. Review had only that one question to ask for a Maths lesson, so it repeated it every time. A generator of by-hand problems existed for the 46 Mathematics for physics lessons, folded away in the textbook contents.
- **Shipped:** those 46 lessons, all 7 Numerical Calculus lessons and 10 of the 14 Discrete Maths lessons now have a "Work it by hand" section under the checkpoint: a typed number, a hint, a response to two likely slips, a worked solution and new numbers on request. It is ungraded and saves nothing. Review asks the same rules as typed questions (`course.reviewItems`, four sets of numbers a lesson) and alternates them with the checkpoint.
- **Where:** `public/math-hand.mjs` turns a rule in `math-methods-review.mjs` into Review questions and the lesson card. `problemCard` is the card shared with the textbook's mixed practice. `reviewPool` in `review-session.mjs` reads `course.reviewItems`. A question with `format: 'number'` accepts `−8`, `-8` and `-8.0`, and asks again, without scoring, when the answer is not a number.
- **Item ids** are `<lesson>-hand-<3..6>@1` and are stored in `learn.reviews`. Raise the version in `handItems` if a change to a rule changes an answer.
- **Also fixed:** units after a number stay upright (`4 cm/s`, `18 kg·m²/s`) instead of becoming small italic fractions; lesson sources show the work's name (`public/source-names.mjs`) and leave out teaching research and works marked as not yet read; long questions in the Physics "Before you start" check no longer run across their frame, and its "How sure are you?" row no longer looks selected; `*starred*` words in programming prose are emphasis; the unexplained Practice label "Gateway" reads "Try before the chapter".
- **New problems and their readings:** the 17 rules for Numerical Calculus and Discrete Maths are in `public/math-hand-problems.mjs`. Each was written after reading the assigned section, and `tests/math-hand.test.mjs` finds every answer again by counting or stepping.

| Lesson | Section read | What it supports |
| --- | --- | --- |
| `math-average-rate` | FNC 5.4, forward and backward differences | rate as a change divided by the step |
| `math-secant-refinement` | FNC 5.5, Example 5.5.1 | forward-difference error is ½h f″, first order in h |
| `math-signed-accumulation` | FNC 5.6.1 | trapezoids on the straight-line interpolant |
| `math-accumulation-rate` | FNC 5.4, eq. 5.4.5 | centred difference from the two outer values |
| `math-tangent-line` | FNC 4.3 and 6.2.1 | tangent model and its ½h² f″ gap |
| `math-euler-steps` | FNC 6.2, Definition 6.2.1 | uᵢ₊₁ = uᵢ + h f(tᵢ, uᵢ) |
| `math-newton-roots` | FNC 4.3, Definition 4.3.1 | next guess is the tangent's root |
| `math-logic-truth-tables` | MCS 1.1.2 | an implication is false only on the true, false row |
| `math-loop-invariant` | MCS 3.3.2 | a property kept by every step holds at the end |
| `math-induction` | MCS 3.2.2 to 3.2.3 | the step adds the next term to both sides |
| `math-proof-contradiction` | MCS 2.5 | suppose the claim is false, then reach a falsehood |
| `math-product-rule` | MCS 11.2.1 and 11.3 | product rules, with and without repeats |
| `math-combinations` | MCS 11.5.1 | subset rule |
| `math-recurrence` | MCS 10.1.2 | T(n) = 2T(n − 1) + 1 |
| `math-modular` | MCS 4.1.2 and 4.5, Lemmas 4.5.1 and 4.5.3 | remainders survive sums and products |
| `math-graphs` | MCS 5.2.1, Handshaking Lemma | degree total is twice the edges |
| `math-topological-order` | MCS 7.7 and 11.3.3 | orders that respect the rules; n! permutations |

FNC is Driscoll and Braun, *Fundamentals of Numerical Computation*, online edition (fncbook.com, `numerical`). MCS is Lehman, Leighton and Meyer, *Mathematics for Computer Science*, MIT 6.042J Fall 2010 (`discrete`).

- **Held:** 23 lessons still have only the checkpoint. Linear Algebra (8) needs Strang and Number Theory (11) needs Niven, Zuckerman and Montgomery; neither is in the local library. Binary representation, bitwise masks, finite-state machines and measurement spread are not covered by the assigned Discrete text.
- **Resume with:** those readings, then a rule per lesson in `math-hand-problems.mjs` and an independent count in its test.
