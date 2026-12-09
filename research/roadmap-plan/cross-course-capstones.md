# Cross-course capstones (plan)

Status: revised 2026-12-09. Capstone 1 (CRC-32) is built; see `public/capstones.mjs` and `public/capstone-crc.mjs`. Capstone 2 (circuit simulator) is built in `public/capstone-circuit.mjs`, after its gap block `math-elimination` (PRs #117 and #118). Each other capstone becomes its own build PR.

This revision replaces the first draft of the same day. The first draft listed four ideas in one line each. Three problems made it too thin to build from:

- The RSA capstone repeated the Number Theory strand project, which already builds and breaks textbook RSA in Python (`number-theory-crypto.md`, Part E).
- The physics engine repeated batch 5 of the physics rework, which already adds Euler labs for motion, a spring and a capacitor (`physics-rework.md`, B5).
- The SQL capstone was marked blocked on a missing runtime, but the app already bundles one (`runtime/sql`, sql.js, used by the SQL pilot in `public/pilots.mjs`). What is missing is a SQL course.

None of the four said what the learner hands in, what the work is checked against, or where it breaks.

## 1. What makes a capstone worth building

A capstone here is a project of four to six graded milestones that needs at least two courses. Each idea below had to pass five tests:

1. **Two courses do real work.** Take either course away and the project fails, not just a variable name.
2. **An independent oracle.** The learner's code is checked against something they did not write: Python's `zlib`, Python's arbitrary-precision `int`, a closed-form solution, or a circuit already solved by hand in the physics course.
3. **A planned break.** One milestone makes the learner predict a failure, trigger it and explain it: an overflow, an unstable step size, a missing ground, a side channel.
4. **A real artefact.** The result is something real software uses (CRC-32 is in every ZIP and PNG file, and SPICE solves circuits with modified nodal analysis), not an invented exercise.
5. **Prerequisites are already taught, or the gap is named.** Every need maps to a live block ID or to a named gap block, in the same form as `public/roadmap-prerequisites.mjs`.

## 2. The set

| # | Capstone | Courses joined | Ready? |
|---|---|---|---|
| 1 | Error-detecting codes: CRC-32 from scratch in Python and C | Discrete (binary, bitwise, modular), Number Theory (residues, primes), C, measurement | **Ready now** |
| 2 | Circuit simulator: nodal analysis and RC transients | Physics (circuits), Linear algebra, Calculus (Euler), Python streams | **Ready now, with one small gap block** (n × n elimination) |
| 3 | Integrators and energy: a small physics engine | Physics (motion, energy, collisions, circular), Calculus, Linear algebra (least squares) | **Ready now on prerequisites.** Best after physics B5 |
| 4 | RSA from bare metal: big integers in C | Number Theory (Parts D and E), Discrete (binary, bitwise), C, measurement | Milestones 1–3 ready now. Milestones 4–6 wait for Part E |
| 5 | SQL over your own study record | SQL, Python, Linear algebra (least squares), measurement | Waits for a SQL course and for the review log of the planned memory system |

### Capstone 1. Error-detecting codes: CRC-32 from scratch

**Why it matters.** Every ZIP, PNG and Ethernet frame carries a CRC-32. This capstone shows why a plain sum is a weak check and makes the learner write the same algorithm the standard library uses.

**Milestones** (built 2026-12-09: five in Maths Practice, four in C Practice)

1. *Python, Adler-32* (`math-crc-adler32`). A plain sum cannot tell `b"ab"` from `b"ba"`, because both give 195. Adler-32 keeps two running sums modulo the prime 65521, and its second sum makes order matter. Oracle: zlib values, such as `0x11E60398` for `"Wikipedia"`.
2. *Python, CRC by long division* (`math-crc-divide`). Divide bit strings using XOR in place of subtraction. Generator `11` turns out to be a parity bit.
3. *Python, CRC-32 bit by bit* (`math-crc32`). Start at `0xFFFFFFFF`, shift right using the reflected generator `0xEDB88320`, and XOR at the end. Oracle: `zlib.crc32`, including the check value `0xCBF43926`.
4. *Python, table-driven* (`math-crc-table`). Build a 256-entry table so that each byte takes 1 lookup instead of 8 steps. It must agree with the bit loop.
5. *Python, measure detection* (`math-crc-detect`). Try every two-bit error in a short message. The sum misses dozens (26 of the 496 for `"Desk"`), while Adler-32 and CRC-32 miss none.
6. *C, worked example* (`c-crc-shift-example`). An `int` register shifts sign bits in from the left; a `uint32_t` shifts in zeros.
7. *C, bit by bit* (`c-crc32-bitwise`). The output must match Python and zlib digit for digit.
8. *C, lookup table* (`c-crc32-table`). Fill the caller's array through a pointer.
9. *C, framed records* (`c-crc-frames`). Check a log in which each line carries the CRC of its payload, and report damaged and malformed lines in one pass.

Change from the first version of this plan: timing comparisons were dropped. Wall-clock timing in the WASI C runner has not been checked, so the table's speed-up is shown by counting steps.

**Prerequisites (all live):** `math-binary-representation`, `math-bitwise`, `math-modular`, `nt-residues`, `math-combinations`, `c-sizes`, `c-pointer-arithmetic`, `c-pointer-params`, `c-strings`, `c-parse-record`, `c-stream-report`.

**New idea taught inside the capstone:** division of bit strings with XOR in place of subtraction. The capstone page works one example by hand (1101 ÷ 1011 leaves 001) before milestone 2.

**Checked (Python 3.14, 2026-12-09):** both oracle values above, the sum collision, Adler-32 catching it, and the linearity property on random 8-byte inputs. `zlib` is compiled into the bundled Pyodide (the `PyInit_zlib`, `crc32` and `adler32` symbols are in `runtime/pyodide.asm.wasm`).

### Capstone 2. Circuit simulator: nodal analysis and RC transients

**Why it matters.** This is SPICE in miniature. The physics course solves circuits by hand with Kirchhoff's laws. Here the learner writes the program that solves any such circuit, and checks it against the circuits they already solved by hand.

**Milestones** (built 2026-12-09: 1, 2 and 5 in Physics Practice, 3 and 4 in Maths Practice. As built, milestone 1 stops at the first bad line and names it; milestone 3 adds voltage sources by modified nodal analysis; milestone 4 is a graph search for nodes with no path to ground, with the determinant argument in its prompt.)

1. *Read a netlist.* Parse lines such as `R1 a b 4` and `V1 a 0 12` into records, reporting malformed lines without stopping (as in the Python stream lessons).
2. *Stamp the conductance matrix.* Each resistor adds `1/R` in a fixed pattern. Kirchhoff's current law at every node becomes one row of `G v = i`.
3. *Solve.* Write Gaussian elimination with partial pivoting. Oracle: the physics course's worked circuit. With 12 V across 1 Ω in series with 4 Ω ∥ 12 Ω, the source supplies 3 A, which splits into 2.25 A and 0.75 A. Check that the power the source delivers equals the power the resistors dissipate.
4. *Break: a floating circuit.* Leave out the ground, or leave a node connected to nothing. The matrix becomes singular, and elimination meets a zero pivot. The learner explains this with the determinant and reports it as a diagnosis, not a crash.
5. *RC transient.* A capacitor at each time step becomes a conductance `C/h` together with a current source (backward Euler). Compare with `V(1 − e^(−t/RC))`. Break: forward Euler on the same circuit oscillates and grows once `h > 2RC`. The learner predicts that threshold from the update factor `1 − h/RC`, then finds it by experiment. This is the learner's first stiff equation.

**Prerequisites:** live: `physics-current-voltage`, `physics-resistor-network`, `physics-kirchhoff`, `physics-capacitor-time`, `math-matrix-rows`, `math-inverse-undo`, `math-determinant-area`, `math-euler-steps`, `py-stream-parse`, `py-stream-recover`. **Gap:** `math-elimination` (row reduction for n unknowns with pivoting). The linear algebra book has a 2 × 2 elimination section but no block on n × n. It fits as a small block in the linear strand and would also serve least squares.

### Capstone 3. Integrators and energy: a small physics engine

**Why it matters.** Every game engine and simulator picks a time-stepping rule, and the wrong one makes energy appear from nowhere. Physics B5 introduces Euler steps inside single units. This capstone builds one engine and runs it on systems from four physics units.

**Milestones**

1. *State and step.* Write a state of position and velocity vectors, and one `step(state, h)` interface. Implement Euler, semi-implicit Euler, velocity Verlet and RK4. Oracle: constant acceleration (`physics-acceleration`), where the closed form is known.
2. *Spring and energy.* Run a mass on a spring. Forward Euler multiplies the energy by `1 + (ωh)²` each step, so it spirals outwards, while Verlet keeps the energy bounded. Break: predict the step size at which Verlet goes unstable (`h > 2/ω`), then find it.
3. *Measure the order.* Halve `h` repeatedly, record the error at a fixed time, and fit a line to log error against log h by least squares (`math-least-squares`). The slopes should come out near 1, 2, 2 and 4. The learner reports the fit, not a guess.
4. *Collisions.* Run elastic head-on collisions. Find the time of impact between steps with the secant method (`math-secant-refinement`), then apply the impulse. Check that momentum and kinetic energy are conserved to a stated tolerance.
5. *Orbit.* A central inward force gives a circular orbit. Euler spirals outwards, Verlet keeps the radius. Check the period against `2πr/v` from `physics-circular`.

**Prerequisites (all live):** `physics-acceleration`, `physics-components`, `physics-spring-motion`, `physics-energy`, `physics-impulse`, `physics-elastic-head-on`, `physics-circular`, `math-vector-arithmetic`, `math-euler-steps`, `math-secant-refinement`, `math-least-squares`. **Sequencing:** build after physics B5 if B5 is close, so the B5 labs become the warm-up. Nothing in it needs B5 code.

### Capstone 4. RSA from bare metal: big integers in C

**Why it matters.** The Number Theory strand project already builds and breaks textbook RSA in Python, where `int` hides all the size. This capstone takes away that cover. The learner writes the big-integer arithmetic in C, and Python is the oracle for every step. It ends with two attacks on implementations, which a Python-only course cannot show.

**Milestones**

1. *Limbs.* Store a 256-bit number as an array of `uint32_t` limbs. Add and subtract with carries, and compare with Python. Break: keep the carry in a `uint32_t` and watch it vanish.
2. *Multiply and reduce.* Schoolbook multiplication with 64-bit partial products, then reduction modulo `n` by shift and subtract.
3. *Fast power.* Square-and-multiply over the bits of the exponent (`nt-fast-power`). Oracle: Python `pow(m, e, n)` on random inputs.
4. *RSA round trip across languages* (needs Part E). Generate keys in Python, encrypt in C, decrypt in Python, and the reverse. Add CRT decryption (`nt-crt`), then count limb multiplications to show it does about a quarter of the work.
5. *Side channel* (needs Part E). Square-and-multiply does an extra multiplication for every 1 bit. Given a trace of S and M operations, recover the private exponent. Fix it with a Montgomery ladder, which does the same operations for every bit, and show that the trace no longer depends on the key.
6. *Fault attack* (needs Part E). Corrupt one half of a CRT signature. Then `gcd(s^e − m, n)` reveals a prime factor. Checked on the 61 × 53 key: a faulty half gives the factor 61.

**Prerequisites:** live: `nt-fast-power`, `nt-crt`, `nt-inverse`, `nt-gcd-euclid`, `math-binary-representation`, `math-bitwise`, `c-sizes`, `c-arrays`, `c-pointer-params`, `c-pointer-arithmetic`, `math-measurement-spread`. **Waiting:** `nt-rsa-build`, `nt-rsa-break` (Part E, being built in the Number Theory thread). Milestones 1–3 could ship first as a "big integers in C" capstone.

### Capstone 5. SQL over your own study record

**Why it matters.** The learner turns their own practice history into a database and asks it real questions: which objectives they keep missing, and how fast they forget. It is the analysis side of the memory system Jordan chose to build next.

**Milestones (outline):** load an export of attempts into SQLite; group accuracy by course and objective; join attempts to the prerequisite graph to find weak foundations; measure recall against days since last review and fit a forgetting curve by least squares on log recall; compare the result with the scheduler's assumptions.

**Waiting on:** a SQL course (the pilot teaches only filtering and one join; this needs `GROUP BY`, `LEFT JOIN`, subqueries and window functions), and the review log of the memory system. The runtime is not a blocker. The SQL engine is read-only by design (one `SELECT` or `WITH` per query), so the import step runs in app code, not in learner SQL.

## 3. Considered and left out

- **Symbolic differentiator** (parse an expression, differentiate it, check by finite differences, feed Newton's method). Strong, but the Python course does not teach recursion or tree data yet, so it would need two gap blocks first.
- **PageRank over the course's own prerequisite graph** (eigenvectors by power iteration). Neat and self-referential, but it adds little that capstones 2 and 3 do not already do with linear algebra, and it needs no physics.
- **SQL as a first capstone.** It cannot come first without a SQL course.

## 4. How every capstone is built

- **Home.** A new `public/capstones.mjs` defines each capstone as one skill with ordered milestones. Each milestone is a Practice task run by the existing Python or C runner, so grades and drafts use the existing learner record. The Journey shows a capstone as locked until every prerequisite is live, and lists the missing blocks.
- **Prerequisites as data.** A `capstonePrerequisites` list in the same form as `areaPrerequisites`. A test checks that every block ID resolves and that no capstone goes live with a gap.
- **Diagnosis hook.** Every milestone lists the blocks it depends on. When a milestone fails, the feedback links back to those blocks. This is the data the planned adaptive tutor needs.
- **Shape of a milestone.** Predict first, build, check against the oracle, then the break step. Hidden tests include edge cases (empty input, a top bit set, a zero pivot, `h` at the stability boundary).
- **Outputs.** Every number in a lesson is computed with the bundled runner before it is written down, in both languages where there are two.
- **Originality.** Prose is original and cites repo-safe IDs only. Run `node library/tools/query-library.mjs` for the domain before drafting.
- **Checks.** `lesson-audit`, `check-content`, the course tests, and a browser test of one milestone in each runner.
- **Textbook comparison.** Each build PR states what this gives a self-learner that a textbook's project chapter does not (an automatic oracle, a planned break, cross-language checks) and where the textbook still wins.

## 5. Recommended order

1. **CRC-32 (capstone 1).** All prerequisites are live, and it is the smallest of the five. It also builds the shared capstone home and the cross-runner checks that the others reuse.
2. **Circuit simulator (capstone 2),** with the `math-elimination` block first. Jordan is focused on physics, and this one joins physics with linear algebra better than anything else here.
3. **Physics engine (capstone 3),** after physics B5.
4. **RSA from bare metal (capstone 4),** milestones 1–3 any time, and the rest once Part E merges.
5. **SQL over study data (capstone 5),** after a SQL course and the memory system.

## 6. Coordination

- **Number Theory thread:** capstone 4 reads Part E's block IDs and must not edit `math-number-theory*.mjs`.
- **Physics rework:** capstones 2 and 3 add no physics blocks. They link back to existing physics blocks and to B5 labs once those exist.
- **Memory system and adaptive tutor:** milestone dependency lists use the same block IDs that those systems will use.

## 7. Verification for this plan

- Every live block ID named above was found in `public/` on main at 385d5c4. Three named IDs are not live yet: `math-elimination` (a proposed gap block) and `nt-rsa-build` and `nt-rsa-break` (Part E).
- Python 3.14 check (2026-12-09): `zlib.crc32(b"123456789") == 0xCBF43926`, `zlib.adler32(b"Wikipedia") == 0x11E60398`, the sum collision on `ab`/`ba`, CRC linearity on random inputs, and the CRT fault attack on p = 61, q = 53, e = 17 returning 61.
- `zlib` symbols are present in the bundled Pyodide. The SQL runtime is `runtime/sql` (sql.js).
- **Not verified:** wall-clock timing inside the WASI C runner. Milestones measure counted operations first for this reason. The stability thresholds (`h > 2RC`, `h > 2/ω`) and the convergence orders are standard results that each build PR checks by running them.
- No code changed. Tests are not affected.
