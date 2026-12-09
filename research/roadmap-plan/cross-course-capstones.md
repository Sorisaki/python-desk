# Cross-course capstones (plan)

Status: proposal, 2026-12-09. No learner-visible change in this PR. Each capstone becomes its own build PR after Jordan picks it.

## Why capstones

A capstone joins two or more courses in one project a learner can run and check. It unlocks only when every prerequisite block is live, so the roadmap never promises a project the learner cannot yet do. Each capstone lists its needs in the same form as `public/roadmap-prerequisites.mjs`: live block IDs, live courses, or a named gap.

## Proposed set

| # | Capstone | Courses joined | Status today | What the learner builds |
|---|---|---|---|---|
| 1 | Bit-level checksum over packed records | Maths (binary, bitwise), C | **Ready now** | A Python reference and a C version of one checksum over fixed-width records. Both must give the same answers on shared test vectors. The learner sees where an unsigned value wraps, and times the two versions with repeated runs summarised by median and spread. |
| 2 | Toy RSA in Python, then C | Number theory (Parts D and E), Maths (binary), C | Blocked: Part E (Diffie-Hellman, RSA build) is not merged | Python: key generation, encryption and decryption on small primes, then a break by factoring. C: the same modular exponentiation in fixed-width integers, showing overflow and why the modulus must fit the type. |
| 3 | Physics engine with numerical methods | Physics, Maths (calculus, linear algebra) | Blocked: physics batch 5 (Pyodide simulations) is not built | A 2D projectile and elastic-collision engine. Learner compares Euler and midpoint steps, changes the step size, and watches energy drift. Vectors and matrices come from linear algebra; the step rule comes from numerical calculus. |
| 4 | SQL over the learner's own study data | SQL (new), Python | Blocked: no SQL course and no SQL runtime | Queries over an export of the learner's own progress. Needs a bundled SQLite-to-WASM build, which is a new dependency and needs Jordan's approval first. |

## Recommendation

Build capstone 1 first. It is the only one whose prerequisites are all live on main (`math-binary-representation`, `math-bitwise`, C chapters 1 to 3). Capstone 2 follows once Part E merges, since its prerequisites are only one block away. Capstone 3 follows physics batch 5, and coordinates with the physics rework plan in PR 106. Capstone 4 waits for Jordan's decision on the SQL runtime.

## Build rules for each capstone

- One PR per capstone, with its own module, tests and a roadmap-locate entry.
- The capstone must pass `node tools/prerequisite-coverage.mjs` before it is marked live, and it must not be listed before its prerequisites.
- Every example output is computed with the real runner before it is written into a lesson. Cross-language outputs are checked on both sides.
- Lesson prose is original and cites repo-safe IDs only. Book text stays in the local library.
- Each capstone adds a Textbook comparison section (what a top text does and where this one goes further), as the physics plan requires.

## Coordination

- Number Theory (Part E): thread "Build cross-course capstone projects" must not touch `math-number-theory-powers.mjs` or the Part E block list. Capstone 2 waits for that thread.
- Physics rework (PR 106): capstone 3 uses Pyodide simulations from batch 5. Coordinate with that plan before starting.
- Shell and Git, and Python Desk's SQL plans, are not part of this set.

## Open decisions for Jordan

1. Which capstone to build first (recommended: capstone 1).
2. Whether to approve a bundled SQLite WASM runtime for capstone 4.
3. Whether capstone 3 should wait for physics batch 5 or start on its numerical-methods lessons in parallel.

## Verification for this plan

- `node tools/prerequisite-coverage.mjs` on main at ec7265f: the C area reports live with 6 of 6 needs met, which backs the "ready now" status of capstone 1. The physics and Number Theory prerequisites are not in that tool yet, so their status comes from the thread notes, not from the tool.
- Not yet verified: that every block ID a capstone will need exists under its final name. Each build PR must check this with the tool before the capstone is marked live.
- No code changed; tests are not affected.
