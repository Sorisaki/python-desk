# Domain Grounding Guide: Mathematics Foundations & Quantitative Spread

- **Domains:** `pure-math`, `statistics`, `algorithms`
- **Course links:** `math`, `python`
- **Coverage matrix:** [python-desk-knowledge-coverage.md](../../research/python-desk-knowledge-coverage.md)
- **Updated:** `2026-12-06`

## Scope & audience

Governs three live strands of the `math` track—**Linear Algebra** (`math-linear`: 7 blocks), **Numerical Calculus** (`math-calculus`: 7 blocks), and **Discrete Mathematics & Measurement Spread** (`math-discrete`: 14 blocks, including `math-binary-representation`, `math-bitwise`, `math-measurement-spread`, and `math-proof-contradiction`)—together with their Python readiness diagnostics, `math-book-*` extensions, and cross-course Physics bridges. (The fourth strand, `math-number-theory`, is governed by [number-theory-cryptography.md](number-theory-cryptography.md).)

Target learners are Python programmers building geometric, numerical, discrete-proof, and quantitative-comparison fluency without requiring symbolic-proof or multivariable prerequisites upfront. Rigor boundaries: 2D/3D linear algebra follows `interactive-linear-algebra` and `fcla-beezer`; single-variable calculus and numerical methods follow `active-calculus-single`, `openstax-calculus`, `fncbook-py`, and online `driscoll-braun-fnc`; discrete structures, binary arithmetic, and proofs follow `levin-discrete-math`, `book-of-proof`, `mit-6.042j`, `mit-6.004`, `open-data-structures`, and `erickson-algorithms`; skewed timing spread (`math-measurement-spread`, `FINDINGS.md` #19) follows `think-stats-3e`, `openintro-ims`, and `openstax-statistics-2e`. Commercial/paywalled texts remain uninspected wishlist references.

## Catalog sources

| Catalog ID | Role in this strand | Access / redistribution | Local TOC focus |
| --- | --- | --- | --- |
| `interactive-linear-algebra` | Primary linear algebra geometry, composition, determinants, eigenpairs, least squares | `open` / `remixable` | Vectors, transformations, determinants, inverses, eigenvalues, least squares |
| `fcla-beezer` | Theorem statements, counterexamples, rank-nullity, and orthogonality rigor | `open` / `remixable` | Matrix algebra & vector spaces (PreTeXt `src/`) |
| `active-calculus-single` | Preview-before-formalise calculus: secants, tangents, FTC accumulation, Euler | `open` / `remixable` | Sec. 1.1, 1.8, 5.2, 7.2 (`source/`) |
| `openstax-calculus` | Standard calculus definitions, integration, and Newton's method reference | `open` / `remixable` | Vol. 1 derivatives, integrals, Newton's method |
| `fncbook-py` | Clean numerical Python algorithms (finite differences, trapezoid, Newton, IVP) | `open` / `remixable` | `fncbook/` reference functions (MIT code; uses NumPy/SciPy outside app) |
| `driscoll-braun-fnc` | Numerical conditioning, order of accuracy, rootfinding, and IVP stability | `personal-free` / `read-only` | Online chapters paired with `fncbook-py` |
| `scientific-python-lectures` | Floating-point cancellation caveats, numerical linear algebra, quadrature | `open` / `remixable` | Numerical computing & floating-point notes |
| `levin-discrete-math` | Primary discrete math: logic, counting, induction, recurrences, modular, graphs | `open` / `remixable` | Propositional logic, counting, induction, recurrences, graphs |
| `book-of-proof` | Contrapositive, contradiction, smallest-counterexample, and negation rules | `open` / `quote-verbatim` | Ch. 6 contradiction (`NoDerivatives`: quote only) |
| `mit-6.042j` | Induction, invariants, partial orders, DAGs, and graph correctness proofs | `open` / `remixable` | Induction, digraphs, partial orders |
| `mit-6.004` | Binary two's complement arithmetic, bitwise operations, and finite-state machines | `open` / `remixable` | Representation & FSM units |
| `open-data-structures` | Algorithmic cost recurrences and BFS / topological ordering invariants | `open` / `remixable` | Graph traversal & recurrence costs |
| `erickson-algorithms` | Recurrence solving, loop invariants, and topological-sort correctness | `open` / `remixable` | Recurrences & DAGs |
| `think-stats-3e` | Skewed timing distributions, medians, percentiles, IQR, heavy tails | `open` / `remixable` | `chap02`, `chap04`, `chap05`, `chap08` (`FINDINGS.md` #19) |
| `openintro-ims` | Robust median/IQR vs. mean/SD, symmetric sampling variability caveat | `open` / `remixable` | `foundations-errors.qmd` (L449 caveat), `explore-numerical` (`FINDINGS.md` #19) |
| `openstax-statistics-2e` | Quartiles, outlier fences, descriptive spread, and sampling variability | `open` / `remixable` | Descriptive statistics modules |
| `tall-vinner-1981-concept-image` | Concept image vs. formal concept definition conflict on edge cases | `open` / `read-only` | Limits/continuity edge-case findings (`FINDINGS.md` #28) |
| `gick-holyoak-1983-analogical-transfer` | Schema induction across paired analogies (invariant ↔ induction, rate ↔ area) | `open` / `read-only` | Experiment 4 transfer bounds (`FINDINGS.md` #17) |
| `crouch-2004-demonstrations` | Locked-in prediction before visual/table reveal | `open` / `read-only` | Predict vs. observe outcomes (`FINDINGS.md` #15, #26) |
| `paas-2020-clt` | Spatial/temporal integration of tables, equations, and plots | `open` / `read-only` | Split-attention & guidance fading (`FINDINGS.md` #24) |
| `mckenna-2018-mcq-vs-crq` | Formative 3-option checks vs. independent Python/proof mastery gates | `open` / `read-only` | MCQ vs. CRQ findings (`FINDINGS.md` #20) |
| `lee-2025-cs-distractors` | Misconception-grounded distractor plausibility | `open` / `read-only` | Distractor plausibility (`FINDINGS.md` #20) |
| `jsxgraph-docs` | Draggable vector, secant, and tangent geometry toolkit candidate | `open` / `remixable` | `llms.txt`, refcard (MIT dual licence) |
| `katex-docs` | Offline synchronous math typesetting (account for `start.mjs` CSP) | `open` / `remixable` | Offline rendering & CSP docs (`FINDINGS.md` #30) |
| `z3-docs` | Authoring-time Boolean/bit-vector equivalence verification candidate | `open` / `remixable` | SMT bit-vector & Boolean docs |
| `typst-docs` | Build-time printable formula/reference-sheet generation candidate | `open` / `remixable` | Typesetting reference |
| `boyd-vandenberghe-vmls` | Applied vectors, norms, QR, and least-squares data fitting | `personal-free` / `read-only` | Online personal PDF (not stored locally) |
| `strang-linear-algebra-6e` | Four fundamental subspaces, SVD, and positive-definite intuition | `restricted` / `read-only` | Uninspected / wishlist |
| `clrs-4e` | Master Theorem, recurrences, and graph-order proofs | `restricted` / `read-only` | Uninspected / wishlist |
| `sierpinska-2000-linear-algebra` | Geometric vs. arithmetic vs. structural thinking modes in linear algebra | `restricted` / `read-only` | Abstract only / wishlist |
| `sfard-1991-reification` | Process-to-object reification barrier (sums/matrices as functions/objects) | `restricted` / `read-only` | Abstract only / wishlist |
| `carlson-2002-covariation` | Five covariational reasoning actions for rate and accumulation | `restricted` / `read-only` | Abstract only / wishlist |

## Canonical notation & conventions

- **Linear algebra (`math-linear`):**
  - Store $2 \times 2$ matrices row-major in Python (`[[a, b], [c, d]]`), applying rules to column vectors on the right: "rule $A$ then rule $B$" evaluates $B(Av) = (BA)v$ (`math-compose-order`). Shape $m \times n$ reads $n$ inputs and emits $m$ outputs; $AB$ requires $\operatorname{cols}(A) = \operatorname{rows}(B)$.
  - Dot product $u \cdot v = \sum u_i v_i$ yields a **scalar**; $u \cdot v = 0$ defines perpendicularity even when $u, v \neq 0$.
  - $\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc$ gives signed area scale of the unit square (positive preserves anticlockwise turn $e_1 \to e_2$, negative reverses orientation, $0$ flattens onto a line or origin).
  - Normal equations $A^\mathsf{T} A u = A^\mathsf{T} b$ select $u$ making residual $r = b - Au$ orthogonal to every column of $A$ ($\sum r_i = 0$ and $\sum x_i r_i = 0$ for lines).
- **Numerical calculus (`math-calculus`):**
  - Signed average rate $(s(t_1) - s(t_0)) / (t_1 - t_0)$ preserves sign (`later - earlier`); forward secant $(s(t + h) - s(t))/h$ requires $h \neq 0$ (and floating-point cancellation limits arbitrarily tiny $h$).
  - Signed accumulation via left rectangles or trapezoids $(t_{i+1} - t_i)(v_i + v_{i+1})/2$ yields net signed displacement, distinct from unsigned distance when $v(t)$ crosses zero (`math-signed-accumulation`).
  - First-order Euler $y_{n+1} = y_n + h \cdot \text{rate}(t_n, y_n)$ vs. second-order trapezoid; Newton step $t_{n+1} = t_n - f(t_n)/f'(t_n)$ vs. bisection bracketing.
- **Discrete & spread (`math-discrete`):**
  - Logic: $\neg p, p \land q, p \lor q, p \rightarrow q$ correspond to Python `not`, `and`, `or`, `(not p) or q`; implication $p \rightarrow q$ is vacuously `True` whenever $p$ is `False`.
  - Fixed-width bits: $n$-bit unsigned covers $[0, 2^n - 1]$ and two's complement covers $[-2^{n-1}, 2^{n-1} - 1]$; both share addition modulo $2^n$ (`x % 2**n`) and differ only at wrap boundaries ($255 \to 0$ vs. $127 \to -128$). Bitwise `&`, `|`, `^`, `~`, `<<`, `>>` operate bit-by-bit, unlike logical `and`/`or` (`12 & 10 == 8` vs. `12 and 10 == 10`).
  - Robust timing summary (`math-measurement-spread`, `FINDINGS.md` #19): lock one explicit quartile rule—median-of-halves excluding the middle value when $n$ is odd (`s[:n//2]` and `s[len(s)-n//2:]`)—so Q1, Q3, IQR ($Q_3 - Q_1$), and Tukey fences $[Q_1 - 1.5\,\text{IQR},\ Q_3 + 1.5\,\text{IQR}]$ are unambiguous; investigate flagged outliers rather than silently dropping them.
- **Ambiguity traps:**
  - **"Average"** (`PEDAGOGY-EVIDENCE.md`): arithmetic mean of repeated timings ($\text{ms}$) vs. average velocity ($\Delta s / \Delta t$, units $\text{m}/\text{s}$).
  - **"Order"**: composition order $(BA)v$, sorted order, topological partial order, vs. first/second-order convergence ($O(h)$ vs. $O(h^2)$).
  - **Stdlib-only Python:** Numerical exercises run in pure Python 3.14 (`math`, `sorted`, slicing, `round(..., 6)`) without pandas/NumPy/SciPy (`FINDINGS.md` #19, #30).

## Core theorems, hypotheses & edge cases

1. **Non-commutativity, invertibility & eigenpairs (`math-linear`):** Matrix composition does not commute ($HS \neq SH$, exposed only by inputs with nonzero off-axis components, e.g., `(1, 3)` vs. `(1, 0)`). Inverse $(HS)^{-1} = S^{-1}H^{-1}$ reverses order and exists iff $\det A \neq 0$; nonzero entries do not prevent $\det = 0$ (`[[1, 2], [2, 4]]`). Real eigenvalues require $(\operatorname{tr} A)^2 - 4\det A \ge 0$ (quarter rotation $\lambda^2 + 1 = 0$ has none). Least squares fails when all $x_i$ coincide ($n\sum x^2 - (\sum x)^2 = 0$), and $\sum r_i = 0$ alone never determines the best line (any line through $(\bar{x}, \bar{y})$ satisfies it).
2. **Smoothness, bracketing & convergence hypotheses (`math-calculus`):**
   - Average rate is undefined when $\Delta t = 0$ (`average_velocity` returns `None`).
   - Tangent approximation error scales as $O(h^2)$ only where $s$ is smooth; corners (e.g., $|t|$) break left/right secant agreement.
   - Bisection requires continuity and opposite endpoint signs $f(lo) \cdot f(hi) < 0$ (misses even-multiplicity tangent roots like $t^2 = 0$); Newton's quadratic convergence fails if $f'(t) = 0$ (`t = 0` for $t^2 - 2$) or steps jump far from the root.
   - Euler error accumulates as $O(h)$ and systematically undershoots convex accelerating growth (`y' = y` stays below $e$).
3. **Proof, invariant & finite-state boundaries (`math-discrete`):**
   - Finite examples never prove universal claims: $n^2 + n + 41$ produces primes for $n = 0..39$ and fails at $n = 40$ ($41^2 = 1681$). Induction requires both base case and arbitrary-$k$ step (never assume $P(k+1)$). Contradiction proofs must negate quantifiers accurately and state minimal hypotheses (`gcd(p, q) = 1` for $\sqrt{2}$).
   - Loop correctness needs initialization + maintenance **plus** strict progress (`lo = mid + 1`, not `lo = mid`).
   - An FSM rejects on any missing transition (`event not in step.get(state, {})`) regardless of trailing symbols, and finite states cannot recognize unbounded balancing languages like equal counts of `0`s and `1`s.
   - Kahn's topological sort produces an order of length $< |V|$ **iff** the directed graph contains a cycle (`math-topological-order`).
4. **Symmetric vs. skewed timing spread (`math-measurement-spread`, `FINDINGS.md` #19):** On right-skewed browser timings with occasional GC/OS spikes (`[11, 11, 12, 12, 12, 12, 13, 13, 30]`), a single fast run or arithmetic mean (`14.0`) misleads; median (`12`) and IQR (`1.5`) reveal central tendency and spread without erasing the `30` ms tail. Conversely, on clean symmetric normal distributions (`openintro-ims`), the sample mean has lower sampling variance than the sample median—pair a skewed sample with a symmetric sample so learners see *when* each summary earns its keep, and note that small median differences relative to IQRs still require sample-size-aware tests before claiming significance.

## Misconceptions & exercise calibration

- **Concept image overriding concept definition (`tall-vinner-1981-concept-image`, `FINDINGS.md` #28):** Learners' intuitive concept images ("nonzero matrices have inverses", "sum of residuals zero means best fit", "every curve has one tangent", "40 examples prove a formula", "if-then with false premise feels false", "one fast timing proves a speedup") contradict formal definitions on edge cases. Always juxtapose canonical prototypes with explicit degenerate/boundary cases (`det = 0`, `n = 40`, `f'(0) = 0`, vacuous truth `implies(False, False)`, stored `0` in dicts, empty/single-point intervals).
- **Analogical encoding & limits (`gick-holyoak-1983-analogical-transfer`, `FINDINGS.md` #17, `PEDAGOGY-EVIDENCE.md`):** Pairing structurally isomorphic cases (loop invariant ↔ mathematical induction; left-rectangle sum ↔ Euler on $v(t)$; rate ↔ accumulation; median/IQR vs. average rate) doubles schema transfer when lessons explicitly mark where the analogy ends (e.g., Euler's rate depends on $y$, not only $t$; average rate has time in the denominator while mean timing does not).
- **Predict-before-reveal & integrated layout (`crouch-2004-demonstrations`, `paas-2020-clt`, `FINDINGS.md` #15, #24, #26):** Require row/value predictions in trace tables (`(lo, hi, mid)`, residuals, truth tables, Q1/Q3 fences) prior to reveal, keeping equations, tables, and visual plots visually adjacent.
- **Misconception-grounded distractors (`mckenna-2018-mcq-vs-crq`, `lee-2025-cs-distractors`, `FINDINGS.md` #20):** In 3-option diagnostic checks, tie each distractor to a known slip (`PQ` vs. `QP`, `ad + bc` vs. `ad - bc`, reading `p -> q` as `p and q`, C++ negative `%` vs. Python `%`, forgetting the `1.5 * IQR` fence or deleting flagged outliers), reserving stdlib-Python labs and applications as mastery proof.
- **Canonical progression curve:** Concrete motivating puzzle / skewed trace / coordinate task with locked prediction → state table or geometric notional model → formal invariant/equation → hypothesis-breaking counterexample (`det = 0`, `(1, 0)` hiding order reversal, `n = 40`, outlier spike) → Python diagnostic & transfer application.

## Hosted vs. local authoring checklist

- **Hosted-safe checks:** Verify all numerical formulas, `round(..., 6)` / `isclose(..., rel_tol=1e-9, abs_tol=1e-9)` boundaries, quartile slices, and counterexamples in Python (`node --test outputs/python-tutor/tests/math.test.mjs outputs/python-tutor/tests/math-book.test.mjs`); verify catalog IDs with `node library/tools/verify-library.mjs --schema-only`.
- **Local-vault verification:** When a local vault is present, run `node library/tools/index-toc.mjs --domain pure-math,statistics` and inspect targeted sections via `extract-section.mjs` in `interactive-linear-algebra`, `fcla-beezer`, `active-calculus-single`, `levin-discrete-math`, `think-stats-3e`, and `openintro-ims`. Quote `book-of-proof` verbatim only (`NoDerivatives`), and flag uninspected commercial/wishlist works (`strang-linear-algebra-6e`, `boyd-vandenberghe-vmls`, `clrs-4e`, `sierpinska-2000-linear-algebra`, `sfard-1991-reification`, `carlson-2002-covariation`) in review notes.
