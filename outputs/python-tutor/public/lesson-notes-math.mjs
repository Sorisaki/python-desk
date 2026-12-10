import { physicsNotes } from './math-physics-parts.mjs'
// Maths lesson notes, keyed by block ID. See lesson-notes.mjs for the fields.
export const mathNotes = {
  // Linear Algebra
  'math-vector-arithmetic': {
    key: 'A vector is a **change**, not a place. Add vectors part by part, scale by multiplying every part, and take a dot product by multiplying matching parts and adding: (a₁, a₂)·(b₁, b₂) = a₁b₁ + a₂b₂.',
    terms: [['vector', 'an ordered pair (or list) of numbers describing a move'], ['scalar', 'a single number that scales a vector'], ['dot product', 'one number from two vectors; it is zero exactly when they are perpendicular (for nonzero vectors)']],
    pitfall: 'Treating the dot product as a vector. (2, 1)·(1, −2) is the single number 0, not (2, −2). Multiply matching parts, then **add** them.',
    contrast: {
      bad: 'a, b = [2, 1], [1, -2]\ndot = [a[0] * b[0], a[1] * b[1]]  # [2, -2] (a pair!)',
      fixed: 'a, b = [2, 1], [1, -2]\ndot = a[0] * b[0] + a[1] * b[1]    # 0 (scalar)',
      why: 'Multiplying components without summing leaves a pair `[2, -2]`. The dot product **adds** matching products into one scalar (`0` for perpendicular nonzero vectors).'
    },
    sources: ['`interactive-linear-algebra` (vectors & dot products)', '`fcla-beezer` (vector operations)', '`tall-vinner-1981-concept-image`']
  },
  'math-matrix-rows': {
    key: 'An m × n matrix reads n input coordinates and produces m outputs. Each **row** dotted with the input gives one output coordinate.',
    terms: [['shape', 'rows × columns, written m × n'], ['column vector', 'the input coordinates stacked vertically']],
    pitfall: 'Reading the shape backwards. A 3 × 2 matrix has **3 rows** (3 outputs) and **2 columns** (2 inputs), so it accepts 2-coordinate vectors only.',
    contrast: {
      bad: 'm = [[2, 1], [0, -1], [1, 1]]  # 3 x 2 matrix\nv = [4, 3, 1]                  # 3 inputs -> shape mismatch!',
      fixed: 'm = [[2, 1], [0, -1], [1, 1]]  # 3 rows -> 3 outputs\nv = [4, 3]                     # 2 columns -> 2 inputs\nout = [r[0]*v[0] + r[1]*v[1] for r in m]  # [11, -3, 7]',
      why: 'An `m × n` shape specifies `m` rows (output slots) and `n` columns (weights per row); feeding `3` coordinates to `2`-column rows breaks the input contract.'
    },
    sources: ['`interactive-linear-algebra` (matrix transformations)', '`fcla-beezer` (matrix-vector product)']
  },
  'math-compose-order': {
    key: '"Apply S, then H" is H(Sv) = (HS)v: the matrix applied **first** sits on the **right**. In general HS ≠ SH, so order matters.',
    terms: [['composition', 'doing one transformation after another'], ['matrix product AB', 'defined when A has as many columns as B has rows']],
    pitfall: 'Writing the product in reading order, SH, for "S then H". Matrices act on the vector to their right, so the first rule must be written closest to v.',
    contrast: {
      bad: 'v = [1, 0]  # axis vector hides shear order!\nout = apply(s, apply(h, v))  # [2, 0] == H(S([1, 0]))',
      fixed: 'v = [1, 3]  # nonzero y exposes order reversal\nout = apply(h, apply(s, v))  # [5, 3], whereas S(H(v)) = [8, 3]',
      why: 'Under column-vector notation, applying `S` then `H` is `H(Sv) = (HS)v`, with the first rule on the **right**; axis-aligned `[1, 0]` hides non-commutativity because `y = 0` disables the shear.'
    },
    sources: ['`interactive-linear-algebra` (matrix multiplication & composition)', '`fcla-beezer` (matrix products)', '`tall-vinner-1981-concept-image`']
  },
  'math-determinant-area': {
    key: 'det [[a, b], [c, d]] = ad − bc is the factor by which the matrix scales **every** area; a negative sign means orientation flips, and 0 means the plane is flattened onto a line.',
    terms: [['determinant', 'the signed area scale factor of a square matrix'], ['orientation', 'whether a turn from e₁ to e₂ stays anticlockwise']],
    pitfall: 'Computing ad + bc or ab − cd. Multiply down the **main diagonal**, then subtract the product of the other diagonal: ad − bc.',
    contrast: {
      bad: 'm = [[2, 6], [1, 3]]  # all entries nonzero\nwrong = m[0][0] * m[1][1] + m[0][1] * m[1][0]  # 12',
      fixed: 'm = [[2, 6], [1, 3]]  # column 2 == 3 * column 1\ndet = m[0][0] * m[1][1] - m[0][1] * m[1][0]    # 0 (collapsed)',
      why: 'The determinant `ad - bc` subtracts the off-diagonal product; nonzero entries never prevent collapse when columns are proportional (`det == 0`).'
    },
    sources: ['`interactive-linear-algebra` (determinants & volumes)', '`fcla-beezer` (determinants)', '`tall-vinner-1981-concept-image`']
  },
  'math-inverse-undo': {
    key: 'A⁻¹ undoes A, so A⁻¹A = I. For a 2 × 2 matrix, swap a and d, negate b and c, and divide by det A, which must not be 0. To undo HS, undo H first: (HS)⁻¹ = S⁻¹H⁻¹.',
    terms: [['identity I', 'the matrix that changes nothing, [[1, 0], [0, 1]]'], ['singular', 'a matrix with determinant 0, which has no inverse']],
    pitfall: 'Writing (HS)⁻¹ = H⁻¹S⁻¹. The last rule applied must be undone first, like taking off shoes before socks, so the order reverses.',
    contrast: {
      bad: 'w = apply(h, apply(s, [1, 3]))\nbad = apply(h_inv, apply(s_inv, w))  # [-0.5, 3.0], wrong order!',
      fixed: 'if det(m) != 0:\n    v = apply(s_inv, apply(h_inv, w))  # [1.0, 3.0]',
      why: 'Because `H` acted last in `H(Sv)`, `H⁻¹` must undo first (`(HS)⁻¹ = S⁻¹H⁻¹`), and inversion exists **only** when `det != 0`.'
    },
    sources: ['`interactive-linear-algebra` (matrix inverses)', '`fcla-beezer` (invertibility)', '`tall-vinner-1981-concept-image`']
  },
  'math-eigen-directions': {
    key: 'An **eigenvector** is a nonzero arrow whose direction the matrix keeps: Av = λv. The eigenvalues are the solutions of det(A − λI) = 0.',
    terms: [['eigenvalue λ', 'the stretch factor along an eigenvector'], ['characteristic equation', 'λ² − (a + d)λ + (ad − bc) = 0 for a 2 × 2 matrix'], ['power iteration', 'repeating A to line a vector up with the largest eigenvalue\'s direction']],
    pitfall: 'Counting the zero vector as an eigenvector. A0 = λ0 for every λ, so it says nothing; eigenvectors must be nonzero. Also check direction: if Av is a negative multiple of v, it is still an eigenvector, with a negative λ.',
    contrast: {
      bad: 'v = [0, 0]  # A*[0, 0] == lam*[0, 0] for every matrix and lam!',
      fixed: 'flat = [[1, 2], [2, 4]]\nv = [2, -1]  # nonzero; Av == [0, 0] == 0 * v (eigenvalue 0)',
      why: 'Eigenvectors must be **nonzero**: `[0, 0]` has no direction, rotations like `[[0, -1], [1, 0]]` keep zero real directions, and `λ = 0` occurs on nonzero flattened vectors whenever `det == 0`.'
    },
    sources: ['`interactive-linear-algebra` (characteristic polynomial & eigenvalues)', '`fcla-beezer` (eigenvalues)', '`tall-vinner-1981-concept-image`']
  },
  'math-elimination': {
    key: 'Replacing a row by itself **minus a multiple of another row** never changes the solutions. Use it to clear every entry below each pivot, then solve the triangular system from the bottom up.',
    terms: [['pivot', 'the entry you divide by to clear the entries below it'], ['back substitution', 'solving the last equation first, then each earlier one with the later unknowns known'], ['partial pivoting', 'swapping in the row with the largest entry in the pivot column before each step']],
    pitfall: 'Dividing by whatever pivot happens to be in place. A pivot of 0 stops the algorithm, and a tiny one gives a huge multiplier that rounding turns into a wrong answer. **Swap in the largest entry first.**',
    contrast: {
      bad: 'factor = rows[i][k] / rows[k][k]  # rows[k][k] may be 0 or 1e-20',
      fixed: 'best = max(range(k, n), key=lambda i: abs(rows[i][k]))\nrows[k], rows[best] = rows[best], rows[k]\nfactor = rows[i][k] / rows[k][k]  # |factor| <= 1',
      why: 'With the largest available pivot every multiplier has size at most 1, so rounding errors are not magnified. If the largest is 0, the matrix is **singular**.'
    },
    sources: ['`interactive-linear-algebra` (row reduction)', '`fcla-beezer` (reduced row-echelon form)', '`boyd-vandenberghe-vmls` (solving linear equations)']
  },
  'math-least-squares': {
    key: 'When Au = b has no solution, least squares picks the u that makes the residual r = b − Au **perpendicular to every column** of A. That gives the normal equations AᵀAu = Aᵀb.',
    terms: [['residual', 'how far each reading is from the fitted value'], ['projection', 'the closest point to b that A can reach, namely Au'], ['normal equations', 'AᵀAu = Aᵀb']],
    pitfall: 'Minimising the plain sum of residuals. Positive and negative misses cancel, so many bad lines have residual sum 0. Least squares minimises the sum of **squared** residuals.',
    contrast: {
      bad: 'xs, ys = [0, 1, 2], [0, 3, 3]\nr = [y - 2.0 for y in ys]  # flat y=2 gives sum(r) = 0, sum(r^2) = 6',
      fixed: 'det = n * sxx - sx * sx    # requires distinct x values (det != 0)\nc, m = (sxx * sy - sx * sxy) / det, (n * sxy - sx * sy) / det  # sum(r^2) = 1.5',
      why: 'Any line through `(mean(x), mean(y))` satisfies `sum(r) == 0`; least squares requires `r` perpendicular to **both** `[1, ..., 1]` and `xs` (`sum(x * r) == 0`) with `det != 0`.'
    },
    sources: ['`interactive-linear-algebra` (least squares & projections)', '`fcla-beezer` (orthogonality)', '`boyd-vandenberghe-vmls` (least squares fitting)']
  },

  // Numerical Calculus
  'math-average-rate': {
    key: 'Average rate = change in output ÷ change in input = (s(b) − s(a)) / (b − a), the slope of the straight line joining the two points.',
    terms: [['average velocity', 'displacement divided by elapsed time'], ['function s(t)', 'a rule giving one output for each input']],
    pitfall: 'Subtracting in opposite orders, (s(b) − s(a)) / (a − b), which flips the sign. Use **later minus earlier** on top and bottom.',
    contrast: {
      bad: 'def avg_vel(t0, s0, t1, s1):\n    return (s1 - s0) / (t0 - t1)  # flipped sign; crashes if t1 == t0',
      fixed: 'def avg_vel(t0, s0, t1, s1):\n    if t1 == t0:\n        return None\n    return (s1 - s0) / (t1 - t0)',
      why: 'Opposite subtraction orders invert the velocity sign, and `t1 == t0` makes average velocity **undefined** rather than `0`.'
    },
    sources: ['`active-calculus-single` (§1.1 velocity)', '`openstax-calculus` (rate of change)', '`tall-vinner-1981-concept-image`']
  },
  'math-secant-refinement': {
    key: 'The slope at a single instant is the value the secant slopes **approach** as the interval shrinks. For s(t) = t² at t = 2, the secant slope is 4 + h, which approaches 4.',
    terms: [['secant', 'a line through two points of a graph'], ['limit', 'the value an expression approaches as h approaches 0']],
    pitfall: 'Setting h = 0 straight away. The quotient becomes 0/0, which has no value. Simplify first, then let h shrink.',
    contrast: {
      bad: 'slope = ((2 + 1e-16) ** 2 - 4) / 1e-16  # 0.0 from float rounding!',
      fixed: 'left = (s(t) - s(t - h)) / h\nright = (s(t + h) - s(t)) / h  # must agree as h shrinks',
      why: 'Tiny `h = 1e-16` suffers floating-point cancellation (`2 + 1e-16 == 2.0`), and a corner like `|t - 2|` keeps left slope `-1` and right slope `+1` so no limit exists.'
    },
    sources: ['`active-calculus-single` (§1.1 instantaneous velocity)', '`openstax-calculus` (limits & derivatives)', '`scientific-python-lectures` (floating-point accuracy)', '`tall-vinner-1981-concept-image`']
  },
  'math-signed-accumulation': {
    key: 'Displacement is the **signed** area under a velocity graph: area below the axis counts as negative. A trapezoid strip contributes width × average of its two heights.',
    terms: [['signed area', 'area above the axis counted positive, below counted negative'], ['trapezoid rule', 'join samples with straight segments and add the strip areas']],
    pitfall: 'Taking absolute values to "make the areas positive". That measures distance travelled, not displacement. Keep the signs unless the question asks for distance.',
    contrast: {
      bad: 'disp = sum(abs(u + v) / 2 for (_, u), (_, v) in zip(pts, pts[1:]))',
      fixed: 'disp = sum((t1 - t0) * (u + v) / 2 for (t0, u), (t1, v) in zip(pts, pts[1:]))',
      why: 'Replacing signed heights with `abs()` turns net displacement into distance, and omitting `(t1 - t0)` weights unequal intervals wrongly.'
    },
    sources: ['`active-calculus-single` (signed area & accumulation)', '`openstax-calculus` (definite integrals)', '`fncbook-py` (trapezoid rule)']
  },
  'math-tangent-line': {
    key: 'Near a point, the tangent line predicts f(a + h) ≈ f(a) + f′(a)·h: start where you are, then add rate × step. The error shrinks like h², so halving the step quarters it.',
    terms: [['tangent line', 'the straight line through a point with the curve\'s slope there'], ['linear approximation', 'using the tangent line to estimate nearby values']],
    pitfall: 'Trusting the tangent line far from the point. The error grows like h², so a step ten times larger has an error a hundred times larger.',
    contrast: {
      bad: 'pred = f(2) + df(2) * 10.0  # gap grows as h^2: 100 m error at h = 10!',
      fixed: 'pred = f(2) + df(2) * 0.25  # gap is 0.0625 m; flips sign on 8 - t^2',
      why: 'Linear approximation error scales quadratically (`O(h²)`), and upward vs downward curvature determines whether the tangent underestimates (`t²`) or overshoots (`8 - t²`).'
    },
    sources: ['`active-calculus-single` (§1.8 tangent line approximation)', '`openstax-calculus` (linear approximation)', '`tall-vinner-1981-concept-image`']
  },
  'math-euler-steps': {
    key: 'Euler\'s method repeats short tangent-line steps: **y_next = y + h × rate(y)**, recomputing the rate at each new value.',
    terms: [['differential equation', 'a rule that gives the rate of change, such as dy/dt = y'], ['step size h', 'how far each Euler step moves in time']],
    pitfall: 'Reusing the starting rate for every step. The rate depends on the current value, so it must be recomputed after each step.',
    contrast: {
      bad: 'rate = y  # frozen outside the loop!\nfor _ in range(steps):\n    y = y + h * rate',
      fixed: 'for _ in range(steps):\n    rate = y  # recompute from current y; use small h for stability\n    y = y + h * rate',
      why: 'Freezing `rate` reduces `y\' = y` to a straight line (`y = 2.0`), while an oversized step `h` on fast decay (`y\' = -3y`) overshoots past zero.'
    },
    sources: ['`active-calculus-single` (§7.2 Euler’s method)', '`fncbook-py` (Euler solver)', '`driscoll-braun-fnc` (IVP stability)']
  },
  'math-accumulation-rate': {
    key: '**Fundamental theorem of calculus:** a running total of a rate grows at exactly that rate. Adding up v gives position; the slope of the running total gives v back.',
    terms: [['accumulation function A(t)', 'the signed area from a fixed start up to t'], ['fundamental theorem', 'the rate of change of A(t) is the rate being accumulated']],
    pitfall: 'Thinking the slope of the total depends on the whole history. Only the newest thin strip changes the total, so its rate depends only on v at that moment.',
    contrast: {
      bad: 'rate_at_peak = A(3)  # reads accumulated size (4.5) instead of slope!',
      fixed: 'rate_at_peak = (A(3 + h) - A(3)) / h  # approaches v(3) = 0',
      why: 'By the Fundamental Theorem of Calculus, the derivative of `A(t)` equals the **current** rate `v(t)`—even at a large total (`4.5 m`) where `v(3) == 0`.'
    },
    sources: ['`active-calculus-single` (§5.2 Second FTC)', '`openstax-calculus` (Fundamental Theorem of Calculus)', '`gick-holyoak-1983-analogical-transfer`']
  },
  'math-newton-roots': {
    key: '**Bisection** keeps a bracket with a sign change and halves it each step: slow but certain. **Newton\'s method** jumps to where the tangent line hits zero, t − f(t)/f′(t): very fast near the root, but it can fail far away.',
    terms: [['root', 'an input where f is zero'], ['bracket', 'an interval whose ends give opposite signs'], ['Newton step', 't_next = t − f(t) / f′(t)']],
    pitfall: 'Using Newton\'s method where f′(t) is zero or tiny. The step divides by it and shoots far away. Keep a bisection bracket as a fallback.',
    contrast: {
      bad: 't = t - f(t) / df(t)  # ZeroDivisionError at flat slope f\'(0) == 0!',
      fixed: 'if abs(df(t)) < 1e-12 and f(lo) * f(hi) <= 0:\n    mid = (lo + hi) / 2\nelse:\n    t = t - f(t) / df(t)',
      why: 'Newton divides by `f\'(t)` and fails at flat tangents (`t = 0`), while bisection requires opposite-sign endpoints `f(lo) * f(hi) < 0` (missing even-multiplicity tangent roots like `(t - 1)²`).'
    },
    sources: ['`openstax-calculus` (Newton’s method)', '`fncbook-py` (Newton & bisection)', '`driscoll-braun-fnc` (rootfinding)', '`tall-vinner-1981-concept-image`']
  },

  // Discrete Mathematics
  'math-logic-truth-tables': {
    key: 'A truth table lists **every** combination of inputs; n propositions need 2ⁿ rows. "p or q" is true when at least one is true, including both.',
    terms: [['proposition', 'a statement that is either true or false'], ['connective', 'an operator such as ¬ (not), ∧ (and), ∨ (or)']],
    pitfall: 'Reading "or" as "exactly one". In logic and in Python, p ∨ q is also true when both are true; "exactly one" is a different connective (exclusive or).',
    contrast: {
      bad: 'implies_bug = p and q\ndemorgan_bug = (not p) and (not q)  # not equivalent to not (p and q)',
      fixed: 'implies_ok = (not p) or q\ndemorgan_ok = (not p) or (not q)    # matches not (p and q) on all 4 rows',
      why: 'An implication `p -> q` is **vacuously true** whenever `p` is `False` (not `p and q`), and negating `p and q` flips `and` to `or` across every row.'
    },
    sources: ['`levin-discrete-math` (propositional logic)', '`mit-6.042j` (propositions & equivalence)', '`tall-vinner-1981-concept-image`']
  },
  'math-loop-invariant': {
    key: 'An invariant is a fact true **before** the first pass and **after** every pass. Combined with the reason the loop stopped, it proves what the loop computed.',
    terms: [['loop invariant', 'a statement about the variables that every pass preserves'], ['termination', 'a reason the loop must stop, such as a shrinking interval']],
    pitfall: 'Checking the invariant only at the end. You must show it holds initially and that one arbitrary pass keeps it; otherwise the final claim is unsupported.',
    contrast: {
      bad: 'if items[mid] < target:\n    lo = mid       # invariant holds, yet loops forever when hi == lo + 1!',
      fixed: 'if items[mid] < target:\n    lo = mid + 1   # maintains invariant AND guarantees strict progress',
      why: 'Maintaining the invariant is not enough without termination: when `hi = lo + 1`, `mid == lo`, so `lo = mid` stalls forever while `lo = mid + 1` strictly shrinks `hi - lo`.'
    },
    sources: ['`mit-6.042j` (invariants)', '`erickson-algorithms` (loop invariants & binary search)', '`open-data-structures`']
  },
  'math-state-machine': {
    key: 'A finite-state machine remembers **only its current state**. Each input symbol moves it by a fixed rule, and the input is accepted if it ends in an accepting state.',
    terms: [['state', 'everything the machine remembers'], ['transition', 'the rule (state, symbol) → next state'], ['accepting state', 'a state that means "yes" when the input ends there']],
    pitfall: 'Giving the machine a counter. A two-state parity checker never knows how many 1s it has seen, only whether the number is even or odd.',
    contrast: {
      bad: 'for sym in events:\n    state = step[state].get(sym, state)  # ignores missing transitions\n    if state in accepting: return True   # accepts early!',
      fixed: 'for sym in events:\n    if sym not in step.get(state, {}): return False\n    state = step[state][sym]\nreturn state in accepting',
      why: 'Missing transitions must **reject** rather than skipping ahead, and acceptance depends **only** on the state after reading the final symbol.'
    },
    sources: ['`mit-6.004` (finite-state machines)', '`mit-6.042j` (state machines)', '`levin-discrete-math`']
  },
  'math-product-rule': {
    key: '**Product rule:** if an outcome is built in stages and stage i always offers kᵢ choices, there are k₁ × k₂ × … × kₙ outcomes.',
    pitfall: 'Adding the stage counts instead of multiplying them. Two shirts and three hats give 2 × 3 = 6 outfits, not 5: every shirt pairs with every hat. Add only when the outcome comes from **one** stage or **another**, not from both.',
    contrast: {
      bad: 'outfits = len(shirts) + len(hats)          # adds independent choices (5)\ninc_pairs = 10 * 9                         # multiplies dependent stages!',
      fixed: 'outfits = len(shirts) * len(hats)          # 2 * 3 = 6\ninc_pairs = sum(9 - a for a in range(10))  # sums 9+8+...+0 = 45',
      why: 'Multiply when every first choice yields the same number of next choices; when later counts depend on earlier picks (such as `b > a`), sum disjoint cases.'
    },
    sources: ['`levin-discrete-math` (additive & multiplicative principles)', '`mit-6.042j` (counting)']
  },
  'math-induction': {
    key: 'Prove P(1), then prove "if P(k) then P(k + 1)" for an arbitrary k. Together they establish P(n) for every n ≥ 1, like dominoes.',
    terms: [['base case', 'the first value, checked directly'], ['inductive hypothesis', 'the assumption that P(k) holds'], ['inductive step', 'showing P(k) implies P(k + 1)']],
    pitfall: 'Assuming what you want to prove. In the inductive step you may use P(k), but you must **derive** P(k + 1) from it; checking many examples is evidence, not proof.',
    contrast: {
      bad: '# Passes 40 values n = 0..39, so concludes formula is always prime\nall_prime = all(is_prime(n * n + n + 41) for n in range(40))',
      fixed: '# n = 40 yields 1681 = 41 * 41; universal claims need base + arbitrary step\nn = 40; counterexample = n * n + n + 41  # 1681 (composite!)',
      why: 'Finite checks never prove a universal quantifier (`n² + n + 41` breaks at `n = 40`), and an inductive step without a verified base case propagates false claims forever.'
    },
    sources: ['`levin-discrete-math` (induction)', '`mit-6.042j` (induction)', '`tall-vinner-1981-concept-image`']
  },
  'math-combinations': {
    key: 'C(n, k) = n(n − 1)…(n − k + 1) / k!: count ordered choices, then divide by the k! orders of each group. Pascal\'s rule C(n, k) = C(n − 1, k − 1) + C(n − 1, k) builds every row from the one above.',
    terms: [['combination', 'a selection where order does not matter'], ['permutation', 'an arrangement where order does matter'], ['k!', 'k × (k − 1) × … × 1, the orderings of k items']],
    pitfall: 'Forgetting to divide by k!. Counting a team of 3 from 5 as 5 × 4 × 3 = 60 counts each team 6 times. Ask: does swapping two chosen items give a different outcome?',
    contrast: {
      bad: 'teams = 5 * 4 * 3                 # 60 ordered podiums, not unordered teams!',
      fixed: 'teams = (5 * 4 * 3) // (3 * 2 * 1)  # 10; C(5, 0) = 1, C(5, 6) = 0',
      why: 'Ordered multiplication counts every `k`-subset `k!` times; divide by `k!` for unordered selections, and note `C(n, 0) = 1` (the empty set) and `C(n, k) = 0` when `k > n`.'
    },
    sources: ['`levin-discrete-math` (combinations & Pascal’s triangle)', '`mit-6.042j` (binomial coefficients)']
  },
  'math-modular': {
    key: 'a mod m is the remainder r with 0 ≤ r < m. You may **reduce early**: (a + b) mod m and (a × b) mod m depend only on a mod m and b mod m.',
    terms: [['modulus', 'the number you divide by, m'], ['congruent', 'a ≡ b (mod m) when m divides a − b']],
    pitfall: 'Assuming every language agrees on negative remainders. Python\'s `-8 % 3` is 1 (the result takes the divisor\'s sign); in C++ the same expression gives −2 (the dividend\'s sign). Check which rule your language uses before reducing negative numbers.',
    contrast: {
      bad: '# Cancels 2 from 2*3 == 2*9 (mod 12) directly modulo 12\nsame = (3 % 12) == (9 % 12)   # False!',
      fixed: '# Divide modulus by gcd(2, 12) = 2; Python keeps 0 <= a % m < m\nsame = (3 % 6) == (9 % 6)     # True; (-8) % 3 == 1 (C++ gives -2)',
      why: 'Cancellation holds modulo `m / gcd(c, m)`, not modulo `m`, when `gcd(c, m) > 1`, and Python floors `%` onto `[0, m - 1]` unlike C++ truncation toward zero.'
    },
    sources: ['`levin-discrete-math` (modular arithmetic)', '`mit-6.042j` (modular arithmetic & pigeonhole)', '`shoup-ntb-2e` (Ch. 2 congruences)']
  },
  'math-recurrence': {
    key: 'A recurrence defines each term from earlier ones. **Unroll** it to guess a closed form, then **prove** the guess by induction.',
    terms: [['recurrence', 'a rule such as M(n) = 2M(n − 1) + 1'], ['closed form', 'a formula that computes a term directly, such as 2ⁿ − 1']],
    pitfall: 'Trusting a pattern after a few terms. A guess that fits 1, 3, 7, 15 still needs an inductive proof that it satisfies both the start value and the rule.',
    contrast: {
      bad: '# Applies 2^n - 1 to M(n) = 2M(n - 1) + 1 when M(1) = 2\nwrong_m3 = 2 ** 3 - 1          # 7, but M(3) is 11!',
      fixed: '# Base case M(1) = 2 selects 3 * 2^(n - 1) - 1\nm3 = 3 * (2 ** (3 - 1)) - 1    # 11 (proved from base + step)',
      why: 'The recurrence relation governs only the step; changing the **base value** changes the closed form, and induction is needed to prove both match for all `n`.'
    },
    sources: ['`levin-discrete-math` (recurrence relations)', '`erickson-algorithms` (recurrences)', '`open-data-structures` (cost recurrences)']
  },
  'math-graphs': {
    key: 'A graph is vertices joined by edges. In an undirected graph the degrees add up to **twice** the number of edges (the handshake lemma). Breadth-first search finds fewest-edge distances.',
    terms: [['vertex', 'a node of the graph'], ['degree', 'the number of edges meeting a vertex'], ['adjacency list', 'each vertex mapped to its neighbours']],
    pitfall: 'Counting edges as the degree total. Each edge has two ends and is counted at both, so divide the degree total by 2.',
    contrast: {
      bad: 'v = queue.pop()                               # LIFO stack (DFS), not shortest edges!\nedges = sum(len(ns) for ns in adj.values())   # counts every edge twice!',
      fixed: 'v = queue.pop(0)                              # FIFO queue explores layer by layer\nedges = sum(len(ns) for ns in adj.values()) // 2',
      why: 'Popping from the back (`pop()`) follows deep paths instead of shortest-edge layers, and undirected adjacency lists record each edge at both endpoints (`sum(deg) = 2|E|`).'
    },
    sources: ['`levin-discrete-math` (graphs & handshake lemma)', '`open-data-structures` (BFS traversal)', '`mit-6.042j` (graphs)']
  },
  'math-topological-order': {
    key: 'A topological order lists tasks so that every edge u → v points forward. It exists **exactly when** the dependency graph has no directed cycle.',
    terms: [['partial order', 'a "comes before" relation that is irreflexive and transitive, with some pairs unordered'], ['directed cycle', 'a path of edges that returns to its start'], ['in-degree', 'how many prerequisites a task still waits on']],
    pitfall: 'Expecting a single correct order. Tasks with no rule between them can go either way, so there are often several valid orders, and none at all when there is a cycle.',
    contrast: {
      bad: 'indeg = {v: 0 for v in adj}  # skips sink nodes omitted from adj keys\n...\nreturn order                 # returns partial order on a cycle!',
      fixed: 'nodes = set(adj) | {w for ws in adj.values() for w in ws}\n...\nreturn order if len(order) == len(nodes) else None',
      why: 'Sink-only tasks must be included in `nodes`, and Kahn’s algorithm succeeds **iff** `len(order) == len(nodes)`—a shorter output proves a directed cycle stalled the queue.'
    },
    sources: ['`mit-6.042j` (DAGs & partial orders)', '`erickson-algorithms` (topological sort)', '`open-data-structures`']
  },
  'math-binary-representation': {
    key: 'n bits hold 2ⁿ patterns, so fixed-width arithmetic is arithmetic **modulo 2ⁿ**. Two’s complement reads a pattern with leading bit 1 as its unsigned value minus 2ⁿ.',
    terms: [['bit', 'a binary digit, 0 or 1'], ['byte', '8 bits, holding 0 to 255 unsigned or −128 to 127 signed'], ['two’s complement', 'the signed reading in which −x is stored as the pattern of 2ⁿ − x'], ['overflow', 'a result outside the range, which keeps only its low n bits']],
    pitfall: 'Expecting the machine to stop or report an error at the top of the range. Fixed-width values wrap around silently, and Python hides this because its own integers never overflow.',
    contrast: {
      bad: 'u = x % (2 ** width)\nsigned_bug = u - 2 ** width if x < 0 else u   # misses 128 wrapping to -128!',
      fixed: 'u = x % (2 ** width)\nsigned = u - 2 ** width if u >= 2 ** (width - 1) else u',
      why: 'Fixed-width hardware wraps modulo `2ⁿ` silently; two’s complement sign depends on the **stored pattern’s leading bit** (`u >= 2ⁿ⁻¹`), not the original mathematical sign of `x`.'
    },
    sources: ['`mit-6.004` (two’s complement representation)', '`tall-vinner-1981-concept-image`']
  },
  'math-bitwise': {
    key: 'Bitwise operators apply a truth table to **each bit position** on its own. A mask marks positions: `| mask` sets them, `& ~mask` clears them, `^ mask` flips them and `& mask` tests them. `<< k` and `>> k` multiply and divide by 2ᵏ.',
    terms: [['mask', 'a number chosen for where its 1s are'], ['flag', 'one bit that records a yes-or-no setting'], ['exclusive or', '^, which is 1 where two bits differ'], ['field', 'a run of neighbouring bits that holds a small number']],
    pitfall: 'Writing `x & mask == 0` in C. Python reads it as `(x & mask) == 0`, but in C `==` binds tighter than `&`, so it means `x & (mask == 0)`. Put the parentheses in yourself in both languages.',
    contrast: {
      bad: 'shared = 12 and 10       # 10 (logical and!), not 8\ncleared = mode ^ WRITE   # flips WRITE ON if it started off!',
      fixed: 'shared = 12 & 10         # 8 (bitwise column-by-column)\ncleared = mode & ~WRITE  # idempotently forces WRITE bit to 0',
      why: 'Logical `and` treats integers as truthy booleans and returns `10`, while `^` toggles instead of clearing; use `&` for masks and `& ~mask` to force a bit to `0`.'
    },
    sources: ['`mit-6.004` (bitwise operators & masks)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'math-measurement-spread': {
    key: 'One timing is one draw from a spread. Summarise repeated runs with the **median** and the **interquartile range**, which one extreme run barely moves, and judge the size of a difference between two versions against their spreads. Whether a difference is real also depends on how many runs there are, which needs a test.',
    terms: [['median', 'the middle value of the sorted runs, or the average of the two middle values'], ['quartiles', 'Q1 and Q3, here the medians of the lower and upper halves of the sorted runs'], ['IQR', 'Q3 − Q1, the width of the middle half of the runs'], ['robust', 'barely changed by a few extreme values'], ['outlier fence', 'Q1 − 1.5 × IQR or Q3 + 1.5 × IQR; runs beyond it are flagged']],
    pitfall: 'Deleting the runs the rule flags and reporting what is left. A flag asks why a run was different; it does not say the run was wrong. Report how many runs were flagged, and keep them unless you find a cause that does not apply to real use.',
    contrast: {
      bad: 'med_bug = runs[len(runs) // 2]                   # unsorted arrival order!\nclean = [x for x in runs if x <= q3 + 1.5 * iqr]  # deletes real spikes',
      fixed: 's = sorted(runs)\nmed = s[len(s) // 2]\nflagged = [x for x in s if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]',
      why: 'Always `sorted()` before slicing medians/quartiles, use median + IQR on skewed timing tails (noting the mean has lower sampling variance on clean symmetric data), and **report** flagged runs rather than dropping them.'
    },
    sources: ['`think-stats-3e` (Ch. 2, Ch. 4–5 skewed distributions)', '`openintro-ims` (foundations-errors.qmd & explore-numerical)', '`openstax-statistics-2e` (quartiles & outlier fences)']
  },
  'math-proof-contradiction': {
    key: 'To prove a statement by contradiction, **assume its negation** and derive something impossible. Valid steps cannot lead from a true assumption to a falsehood, so the negation was false. The smallest-counterexample form takes the least case where a claim fails and shows it cannot fail there.',
    terms: [['negation', 'the statement that is true exactly when the original is false'], ['contradiction', 'a statement together with its opposite, such as “p is even” and “p is odd”'], ['well-ordering principle', 'every non-empty set of positive whole numbers has a smallest member'], ['irrational', 'not equal to any fraction p/q of whole numbers']],
    pitfall: 'Writing the wrong negation. The negation of “every n has property P” is “**some** n lacks P”, not “no n has P”. A contradiction reached from the wrong assumption proves nothing about the original statement.',
    contrast: {
      bad: '# Assumes composite k = 4 divides p^2 => 4 divides p (fails for √4)\np = 6\n(p * p) % 4 == 0, p % 4 == 0  # True, False!',
      fixed: '# √2 proof assumes gcd(p, q) = 1 and uses prime 2: 2 | p^2 => 2 | p\n# Both p and q become even, contradicting gcd(p, q) = 1',
      why: 'Proofs by contradiction require the exact negation and minimal hypothesis (`gcd(p, q) = 1`); `k ∣ p² => k ∣ p` holds for prime `k = 2` and fails for composite `k = 4`.'
    },
    sources: ['`book-of-proof` (Ch. 6 contradiction)', '`levin-discrete-math` (proof by contradiction)', '`mit-6.042j` (well-ordering & irrationality)']
  },
  // Number Theory and Cryptography
  'nt-divisibility': {
    key: 'a ∣ b means b = k × a for some whole number k. It is a **statement**, not a number. A common divisor of a and b divides every combination a·x + b·y, and divisors pair up around √n.',
    terms: [['a ∣ b', 'a divides b: b is a whole-number multiple of a'], ['divisor pair', 'd and n / d, two divisors whose product is n'], ['math.isqrt(n)', 'the largest whole number whose square is at most n']],
    pitfall: 'Reading a ∣ b as the fraction a ÷ b. 3 ∣ 12 is true because 12 = 4 × 3; 12 ∣ 3 is false. The divisor goes on the left.',
    contrast: {
      bad: 'def divides_bug(a, b):\n    return a % b == 0  # reversed order & crashes when b == 0 or a == 0\npairs_bug = [d for d in range(1, math.isqrt(36)) if 36 % d == 0]',
      fixed: 'def divides(a, b):\n    return (b == 0) if a == 0 else (b % a == 0)\npairs = [(d, 36 // d) for d in range(1, math.isqrt(36) + 1) if 36 % d == 0]',
      why: 'In `a ∣ b`, `a` is the divisor on the left; guard `a == 0` before `%` (`0 ∣ 0` is `True`, `0 ∣ 7` is `False`), and include `math.isqrt(n)` (`+ 1`) so perfect-square roots like `6 × 6` are not missed.'
    },
    sources: ['`shoup-ntb-2e` (Ch. 1 divisibility)', '`stein-ent` (Ch. 1 divisibility)', '`mit-6.042j` (Ch. 9 divisibility)', '`zazkis-campbell-1996-divisibility`']
  },
  'nt-gcd-euclid': {
    key: 'gcd(a, b) = gcd(b, a mod b), because both pairs have the same common divisors. Repeat until the second number is 0; the first is the gcd. Consecutive **Fibonacci numbers** are the slowest case.',
    terms: [['gcd(a, b)', 'the greatest common divisor of a and b'], ['coprime', 'having gcd 1'], ['simultaneous assignment', 'a, b = b, a % b, which works out the right side before changing either name']],
    pitfall: 'Writing the update as two lines, a = b and then b = a % b. The second line sees the new a, so b becomes 0 at once and the loop returns the wrong number.',
    contrast: {
      bad: 'while b:\n    a = b\n    b = a % b   # a is already b, so b becomes 0 -> returns 105!',
      fixed: 'while b:\n    a, b = b, a % b  # reads old a and b before rebinding both',
      why: 'Sequential assignment overwrites `a` before `a % b` runs; simultaneous assignment preserves old `a`, and Fibonacci pairs `(Fₖ₊₁, Fₖ)`—not sheer size—force the most steps.'
    },
    sources: ['`shoup-ntb-2e` (Ch. 4 Euclid’s algorithm)', '`stein-ent` (Ch. 1 gcd & Euclid)', '`mit-6.042j` (Ch. 9 gcd)', '`tall-vinner-1981-concept-image`']
  },
  'nt-bezout': {
    key: 'Extended Euclid keeps rows (r, s, t) with r = a·s + b·t, and ends with **gcd(a, b) = a·s + b·t**. The combinations of a and b are exactly the multiples of their gcd, and lcm(a, b) = a·b / gcd(a, b).',
    terms: [['Bézout’s identity', 'gcd(a, b) = a·s + b·t for some whole numbers s and t'], ['Bézout coefficients', 'the s and t in that identity'], ['lcm(a, b)', 'the least common multiple of a and b']],
    pitfall: 'Reading the answer from the last row. That row has r = 0; the gcd and its coefficients are in the row just before it.',
    contrast: {
      bad: '# Reads final zero row `new = (0, 5, -12)` or assumes 252x + 105y = 50 solves\ng, s, t = new  # 252*5 + 105*(-12) == 0, not gcd 21!',
      fixed: '# Stop when new[0] == 0 and read `old`; solvable iff c % g == 0\ng, s, t = old  # (21, -2, 5); shifting by (5, -12) gives (3, -7)',
      why: 'Once `new[0] == 0`, `old` holds `(gcd, s, t)`; Bézout pairs are never unique, often include negative signs, and `ax + by = c` has integer solutions **iff** `gcd(a, b) ∣ c`.'
    },
    sources: ['`shoup-ntb-2e` (Ch. 4 extended Euclid)', '`stein-ent` (Ch. 1 Bézout & linear Diophantine)', '`mit-6.042j` (Ch. 9 Bézout)']
  },
  'nt-primes': {
    key: 'A prime has exactly two positive divisors, so **1 is not prime**. Trial division up to √n decides primality. Euclid’s proof: the product of any list of primes, plus 1, has a prime factor missing from the list. The sieve crosses out multiples from p × p and stops once p × p > N.',
    terms: [['prime', 'a whole number p ≥ 2 whose only positive divisors are 1 and p'], ['composite', 'a whole number n ≥ 2 that is a product a × b of two smaller ones'], ['sieve of Eratosthenes', 'crossing out the multiples of each prime in turn, leaving only primes']],
    pitfall: 'Thinking Euclid’s product plus 1 must itself be prime. 2 × 3 × 5 × 7 × 11 × 13 + 1 = 30031 = 59 × 509: the proof only needs a prime factor that is not on the list.',
    contrast: {
      bad: '# Treats 1 as prime or assumes Euclid N + 1 must itself be prime\nis_prime = [False] + [True] * N     # marks 1 as True!\n# 2*3*5*7*11*13 + 1 = 30031 (not prime: 59 * 509)',
      fixed: 'is_prime = [False, False] + [True] * (N - 1)  # 1 is a unit, never prime\n# 30031 has prime factors 59 and 509, both missing from 2..13',
      why: 'Counting `1` as prime destroys unique factorisation; Euclid’s proof needs only **a prime divisor** of `p₁⋯pₖ + 1` missing from the list (`30031 = 59 × 509`), and odd composites like `91 = 7 × 13` are caught by `d <= isqrt(n)`.'
    },
    sources: ['`shoup-ntb-2e` (Ch. 1 primes & Euclid)', '`stein-ent` (Ch. 1 primes & sieve)', '`zazkis-liljedahl-2004-primes`', '`tall-vinner-1981-concept-image`']
  },
  'nt-factorization': {
    key: '**Euclid’s lemma**: if a prime p divides a × b, it divides a or b. It makes the factorisation of every n ≥ 2 into primes **unique** apart from order. gcd takes the smaller exponent of each prime, lcm the larger.',
    terms: [['Euclid’s lemma', 'p prime and p ∣ a × b imply p ∣ a or p ∣ b'], ['unique factorisation', 'every n ≥ 2 is a product of primes in exactly one way, apart from order'], ['prime number theorem', 'about x / ln x primes are at most x']],
    pitfall: 'Forgetting the last prime in trial division. When the loop stops because d × d > n, any n left above 1 is a prime factor and must be added.',
    contrast: {
      bad: 'while d * d <= n:\n    while n % d == 0:\n        found.append(d); n //= d\n    d += 1\nreturn found  # drops 509 from 30031 and returns [] for prime 97!',
      fixed: 'while d * d <= n:\n    while n % d == 0:\n        found.append(d); n //= d\n    d += 1\nif n > 1:\n    found.append(n)  # appends leftover prime factor',
      why: 'Euclid’s lemma holds because a prime cannot split between `a` and `b` (unlike composite `6 ∣ 4 × 9`); stopping trial division at `d² > n` leaves any remaining `n > 1` as a prime factor.'
    },
    sources: ['`shoup-ntb-2e` (Ch. 1 unique factorisation)', '`stein-ent` (Ch. 1 fundamental theorem of arithmetic)', '`mit-18.781` (factorisation)', '`tall-vinner-1981-concept-image`']
  },
  'nt-residues': {
    key: 'The remainders 0 to m − 1 form **ℤ/mℤ**: add or multiply, then reduce mod m. A shift cipher adds a key k in ℤ/26ℤ to each letter, so it has only **26 keys**, and two shifts make one.',
    terms: [['ℤ/mℤ', 'the remainders 0 to m − 1 with addition and multiplication mod m'], ['shift cipher', 'encrypting letter x as (x + k) mod 26'], ['frequency analysis', 'matching the commonest ciphertext letters with the commonest letters of the language']],
    pitfall: 'Thinking that encrypting twice, or a bigger-looking key, adds security. Shifts by 3 and then 10 are one shift by 13, still one of the 26 keys an attacker tries.',
    contrast: {
      bad: 'out += chr(ord(ch) + k)       # runs past Z: chr(90 + 3) is "]"',
      fixed: 'out += chr((ord(ch) - 65 + k) % 26 + 65)  # wraps Z back to C',
      why: 'The cipher lives in ℤ/26ℤ: subtract `65` to get 0 to 25, add the key, reduce with `% 26`, then add `65` back. Python’s `%` also keeps negative keys in range.'
    },
    sources: ['`hoffstein-pipher-silverman-1e` (§1.1 simple substitution ciphers)', '`hoffstein-pipher-silverman-1e` (§1.3 modular arithmetic)', '`crisman-ntic` (congruences)']
  },
  'nt-inverse': {
    key: 'a has an **inverse** mod m, a number s with a·s ≡ 1, exactly when **gcd(a, m) = 1**. Extended Euclid finds it, and `pow(a, -1, m)` raises `ValueError` when it does not exist. A number sharing a factor with m is a zero divisor.',
    terms: [['inverse mod m', 'a number s with a·s ≡ 1 (mod m)'], ['unit', 'a number with an inverse mod m'], ['zero divisor', 'a nonzero a with a·b ≡ 0 for some nonzero b'], ['affine cipher', 'encrypting x as a·x + b mod 26, with a a unit']],
    pitfall: 'Dividing mod m as if it were a fraction. 1/7 is not an element of ℤ/26ℤ; dividing by 7 means multiplying by 15, and 13 cannot be divided by at all, since 13 × 2 ≡ 0.',
    contrast: {
      bad: 'x = 3 / 7 % 26      # 0.428..., not a residue',
      fixed: 'x = pow(7, -1, 26) * 3 % 26   # 15 × 3 = 45 ≡ 19, and 7 × 19 ≡ 3',
      why: 'Division in ℤ/mℤ is multiplication by an inverse. `pow(a, -1, m)` finds it with extended Euclid when `gcd(a, m) = 1`, and raises `ValueError` otherwise.'
    },
    sources: ['`hoffstein-pipher-silverman-1e` (§1.3 modular arithmetic)', '`shoup-ntb-2e` (Ch. 2 congruences)', '`crisman-ntic` (linear congruences)']
  },
  'nt-crt': {
    key: 'For pairwise coprime moduli with product M, any remainders belong to **exactly one x from 0 to M − 1**. Build it from pieces N·s, where N = M / m and s is the inverse of N mod m. If moduli share a factor, a solution exists exactly when the remainders agree modulo d = gcd(m₁, m₂).',
    terms: [['Chinese Remainder Theorem', 'coprime moduli: one x mod M for each choice of remainders'], ['pairwise coprime', 'every two of the numbers have gcd 1'], ['piece for m', 'a number that is 1 mod m and 0 mod the other moduli']],
    pitfall: 'Applying the theorem to moduli that share a factor. x ≡ 1 (mod 4) and x ≡ 2 (mod 6) have no common solution, because one makes x odd and the other even.',
    contrast: {
      bad: 'M = 4 * 6\nx = sum(r * (M // m) * pow(M // m, -1, m) for r, m in [(1, 4), (2, 6)])  # ValueError: 6 has no inverse mod 4',
      fixed: 'import math\nassert math.gcd(4, 6) != 1   # check coprime moduli first\n# x ≡ 1 (mod 4) is odd, x ≡ 2 (mod 6) is even: no solution',
      why: 'The construction needs `M // m` to be a unit mod `m`, which holds only for pairwise coprime moduli. With a shared factor, a solution exists exactly when the remainders agree modulo the gcd of the moduli, and then it is unique modulo the lcm.'
    },
    sources: ['`hoffstein-pipher-silverman-1e` (§2.8 Chinese remainder theorem)', '`shoup-ntb-2e` (Ch. 2 Chinese remainder theorem)', '`crisman-ntic` (Chinese Remainder Theorem)']
  },
  'nt-fast-power': {
    key: 'Write n in binary and square the base once per bit, multiplying it into the result on each 1 bit. About **2 log₂ n** multiplications replace n − 1, and reducing mod m after each step keeps every number below m².',
    terms: [['square-and-multiply', 'the binary method: one squaring per bit of the exponent, and a multiplication for each 1 bit'], ['binary digits', 'the bits of n, read from the lowest bit up']],
    pitfall: 'Computing `a ** n` and only then taking `% m`. The exact power of 7 with exponent 128 already has over a hundred digits, and real exponents are far larger.',
    contrast: {
      bad: 'print(7 ** 128 % 13)   # builds a 109-digit integer first',
      fixed: 'print(pow(7, 128, 13))   # reduces during the computation',
      why: 'Both lines print 3, but the first one builds the whole power before reducing it. `pow(a, n, m)` and the square-and-multiply loop keep every intermediate number below m².'
    },
    sources: ['`shoup-ntb-2e` (Ch. 3 repeated squaring)', '`hoffstein-pipher-silverman-1e` (fast exponentiation; section to check locally)']
  },
  'nt-fermat-euler': {
    key: 'For a prime p and a not divisible by p, a^(p−1) ≡ 1 (mod p). For any m with gcd(a, m) = 1, a^φ(m) ≡ 1 (mod m), where **φ(m)** counts the units. Both follow from multiplying all the units together and cancelling.',
    terms: [['order of a', 'the least k ≥ 1 with a^k ≡ 1 (mod m)'], ['φ(m)', 'the number of a from 1 to m with gcd(a, m) = 1'], ['unit', 'a number with an inverse mod m']],
    pitfall: 'Applying a^(p−1) ≡ 1 when p divides a, or when the modulus is not prime. 14⁶ ≡ 0 (mod 7), and 2⁴ ≡ 4 (mod 12), so the power is not 1.',
    contrast: {
      bad: 'assert pow(14, 6, 7) == 1   # "Fermat says a^(p-1) is 1"',
      fixed: 'assert pow(14, 6, 7) == 0   # 14 is a multiple of 7, so Fermat does not apply',
      why: 'Fermat needs p not to divide a. A multiple of p has no inverse mod p, and its powers are all 0 mod p.'
    },
    sources: ['`shoup-ntb-2e` (Ch. 2 Fermat and Euler theorems)', '`hoffstein-pipher-silverman-1e` (Euler’s phi function; section to check locally)']
  },
  'nt-primality': {
    key: 'The **Fermat test** rejects a composite n when some base fails, but Carmichael numbers such as 561 pass every coprime base. **Miller–Rabin** also checks square roots of 1, rejects 561 with base 2, and with the first 13 primes as bases is deterministic below 3.317 × 10²⁴.',
    terms: [['Carmichael number', 'a composite n with a^(n−1) ≡ 1 (mod n) for every base a coprime to n'], ['witness', 'a base that proves n is composite under Miller–Rabin'], ['probable prime', 'a number that passes a test a composite could also pass']],
    pitfall: 'Treating "passed the test" as proof of primality. Only a witness proves compositeness, and one passing base proves nothing.',
    contrast: {
      bad: 'def is_prime(n):\n    return pow(2, n - 1, n) == 1   # 561 passes, and 561 is composite',
      fixed: 'def is_prime(n):\n    # after trial division by the fixed bases:\n    return all(miller_rabin(n, a) for a in BASES)',
      why: 'Miller–Rabin splits n − 1 = 2^s · d and checks the square roots of 1 that a prime cannot have. Its fixed base list is exact below 3.317 × 10²⁴.'
    },
    sources: ['`shoup-ntb-2e` (Ch. 10 primality testing)', '`hoffstein-pipher-silverman-1e` (primality testing; section to check locally)', 'Sorenson and Webster (2015), the 13-base bound (not in the local library; verify before quoting)']
  },
  // Mathematics for physics (lessons are listed in math-physics-calc-*.mjs and math-physics-linear.mjs)
  ...physicsNotes
}
