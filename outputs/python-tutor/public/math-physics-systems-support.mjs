import { sys } from './math-physics-systems-a.mjs'

// Reading, notes, guides and starts for Mathematics for physics, tranche D3. The sources are the ones named in the library
// catalogue where we hold them; the MIT 18.03 course and Strogatz are not in the local library, so their sections are
// flagged for a check before any quotation.
const ila = section => ['Margalit and Rabinoff, Interactive Linear Algebra · ' + section + ' (section to check locally)', 'https://textbooks.math.gatech.edu/ila/']
const ode = section => ['MIT OpenCourseWare 18.03SC Differential Equations · ' + section + ' (not in the local library; section to check)', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/']
const waves = section => ['MIT OpenCourseWare 8.03SC Physics III: Vibrations and Waves · ' + section + ' (unit to check locally)', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/']
const taylor = section => ['John R. Taylor, Classical Mechanics · ' + section + ' (restricted copy, section to check locally)', 'https://uscibooks.aip.org/books/classical-mechanics/']
const fnc = section => ['Driscoll and Braun, Fundamentals of Numerical Computation · ' + section + ' (section to check locally)', 'https://fncbook.com/']

export const sysPractice = {
  [sys.eigen]: 'math-book-de-plate-temperature', [sys.complex]: 'math-book-de-spiral-position',
  [sys.expm]: 'math-book-de-propagate', [sys.plane]: 'math-book-de-classify-point',
  [sys.linearise]: 'math-book-de-coexistence-growth', [sys.modes]: 'math-book-de-slowest-mode'
}

export const sysReading = {
  [sys.eigen]: { heading: 'Solve x′ = Ax with eigenvectors', prose: ['A linear system x′ = Ax has the solution e^{λt}v whenever Av = λv, so each eigenpair gives one motion that keeps its direction and changes only its size. With n independent eigenvectors the general solution is Σ cₖe^{λₖt}vₖ, and the constants are fixed by solving Σ cₖvₖ = x(0).', 'In the basis of eigenvectors, x = Pc turns the system into c′ = Λc, n separate relaxation equations. The eigenvectors of a non-symmetric matrix are not perpendicular, so the constants come from a linear system and not from dot products. Fast modes die first, and every solution lines up with the slowest one.'],
    prompt: 'Solve x′ = Ax for A = [[−3, 1], [1, −3]] and x(0) = (2, 0).',
    answer: 'The characteristic equation λ² + 6λ + 8 = 0 gives λ = −2 with v = (1, 1) and λ = −4 with v = (1, −1). Since (2, 0) = (1, 1) + (1, −1), both coefficients are 1 and x(t) = e^{−2t}(1, 1) + e^{−4t}(1, −1). The matrix is symmetric, so the eigenvectors are perpendicular and the dot-product coefficients would have worked too.',
    source: ode('systems and eigenvalues, real distinct eigenvalues') },
  [sys.complex]: { heading: 'Read spirals and centres from complex eigenvalues', prose: ['Any higher-order equation becomes a first-order system by keeping the derivatives in the state: x″ + 2γx′ + ω₀²x = 0 is z′ = Az for z = (x, x′) and A = [[0, 1], [−ω₀², −2γ]]. The characteristic equation of the matrix is the characteristic equation of the original.', 'A complex pair a ± iω gives two real solutions, the real and imaginary parts of e^{(a+iω)t}v. The motion is a turn at angular frequency ω inside an envelope e^{at}: an inward spiral for a < 0, a closed orbit for a = 0 and an outward spiral for a > 0. Without complex numbers, z(t) = e^{at}[cos ωt z₀ + (sin ωt/ω)(A − aI)z₀].'],
    prompt: 'Find the eigenvalues of z′ = [[0, 1], [−13, −4]]z, and the period and the envelope of the oscillation.',
    answer: 'The trace is −4 and the determinant 13, so a = −2 and ω = √(13 − 4) = 3, and λ = −2 ± 3i. The period is 2π/3 ≈ 2.09, and the envelope is e^{−2t}: the amplitude shrinks by a factor e^{−4π/3} ≈ 0.015 per period.',
    source: ode('second-order equations as systems, complex eigenvalues') },
  [sys.expm]: { heading: 'Compute the matrix exponential, and see where diagonalising fails', prose: ['The matrix exponential e^{At} = I + At + (At)²/2! + … converges for every square matrix, and z(t) = e^{At}z₀ solves z′ = Az. It satisfies e^{A(s+t)} = e^{As}e^{At} and det e^{A} = e^{trace A}, but e^{A+B} = e^{A}e^{B} only when AB = BA.', 'With a full set of eigenvectors, e^{At} = Pe^{Λt}P⁻¹. When eigenvectors are missing, as for a repeated eigenvalue with a single eigenvector, the series still works and gives terms like te^{λt}. The exponential is never the matrix of exponentials of the entries.'],
    prompt: 'Compute e^{At} for A = [[0, 1], [0, 0]], and say what the entrywise exponential would give instead.',
    answer: 'A² = 0, so the series stops: e^{At} = I + tA = [[1, t], [0, 1]], a shear. The entrywise exponential would put e⁰ = 1 where the shear has t, and 1 in the lower left, giving [[1, e^{t}], [1, 1]] at the entries (1, 2) and (2, 1) with t = 1 and the wrong determinant.',
    source: ode('the matrix exponential, repeated eigenvalues') },
  [sys.plane]: { heading: 'Classify a fixed point by trace and determinant', prose: ['For x′ = Ax in two variables the eigenvalues satisfy λ² − Tλ + D = 0, with trace T and determinant D. A negative determinant is a saddle. A positive determinant with T² > 4D is a node, with T² < 4D a spiral, and with T = 0 a centre. The fixed point is stable when T < 0 and D > 0.', 'Nodes, saddles and spirals survive small changes of the matrix. A centre, a repeated eigenvalue and a zero eigenvalue sit on boundaries of the plane, so a tiny extra term can change them.'],
    prompt: 'Classify the fixed point of x′ = [[1, 2], [3, 2]]x.',
    answer: 'T = 3 and D = 2 − 6 = −4 < 0, so it is a saddle. The eigenvalues are (3 ± √25)/2 = 4 and −1: solutions grow along one direction and shrink along the other.',
    source: ode('the trace-determinant plane') },
  [sys.linearise]: { heading: 'Linearise a nonlinear system at a fixed point', prose: ['Near a fixed point s*, where f(s*) = 0, the system s′ = f(s) is approximated by u′ = Ju for u = s − s*, with J the matrix of partial derivatives ∂fᵢ/∂sⱼ at s*. Provided no eigenvalue of J has real part 0, the real motion near s* looks like the linear one.', 'The pendulum has J = [[0, 1], [−(g/L) cos θ*, −c]]: a centre or stable spiral at the bottom and a saddle at the top. Linearisation is local and can fail on a centre, where the dropped second-order terms decide the outcome.'],
    prompt: 'Linearise x′ = x − xy, y′ = −y + xy at (1, 1) and classify the point.',
    answer: 'The Jacobian is [[1 − y, −x], [y, −1 + x]], which is [[0, −1], [1, 0]] at (1, 1). Its trace is 0 and its determinant 1, so the linear system is a centre with angular frequency 1. A centre is a borderline case, so the linearisation alone does not settle it; here a conserved quantity of the full system shows that the orbits do close.',
    source: ode('linearisation of nonlinear systems') },
  [sys.modes]: { heading: 'Find normal modes from K φ = λ M φ', prose: ['For Mx″ = −Kx, a motion x = φ cos(ωt − δ) in which every coordinate oscillates in step needs Kφ = ω²Mφ. The modes are perpendicular in the mass-weighted inner product φⱼᵀMφₖ = 0, and every motion is a sum of modes with coefficients aₖ = φₖᵀMx(0).', 'Rescaling by M^{1/2} turns the problem into an ordinary symmetric one, S = M^{−1/2}KM^{−1/2}, to which the spectral theorem applies. A free molecule has a zero mode, the translation of the whole body. Ignoring the masses gives the wrong shapes and frequencies.'],
    prompt: 'Two masses m sit between two walls, joined to each wall and to each other by springs k. Find the mode shapes and frequencies.',
    answer: 'K = k[[2, −1], [−1, 2]] and M = mI, so ω² = (k/m)·eigenvalue of [[2, −1], [−1, 2]], which is 1 and 3. The shape (1, 1) has ω = √(k/m), the carts moving together, and (1, −1) has ω = √(3k/m), moving in opposition. With equal masses the plain dot product and the mass-weighted one agree.',
    source: waves('coupled oscillators and normal modes') }
}

export const sysNotes = {
  [sys.eigen]: {
    key: 'x′ = Ax has the solutions **e^{λt}v** for each eigenpair Av = λv. With independent eigenvectors the general solution is Σ cₖe^{λₖt}vₖ, with c from **Pc = x(0)**. In eigen-coordinates the system is c′ = Λc.',
    terms: [['eigenpair', 'a number λ and a nonzero vector v with Av = λv'], ['mode', 'one solution e^{λt}v that keeps its direction'], ['decoupling', 'writing x = Pc so that c′ = Λc has one equation per coordinate']],
    pitfall: 'Reading the coefficients as dot products with the eigenvectors. That is valid only when the eigenvectors are perpendicular, which is guaranteed for a symmetric matrix and not otherwise.',
    contrast: {
      bad: 'c = [dot(v, x0) for v in (v1, v2)]   # [8.94, 7.07] for the plates',
      fixed: 'c1 = (x0[0] * v2[1] - v2[0] * x0[1]) / det   # solve c1 v1 + c2 v2 = x0',
      why: 'The eigenvectors of the plate matrix meet at an angle, so the dot-product recipe rebuilds (13, 1) instead of the start (10, 0). A linear system gives c = (7.45, 4.71).'
    },
    sources: ['`interactive-linear-algebra` (eigenvectors and diagonalisation)', 'MIT 18.03SC (systems of equations; not in the local library, section to check)']
  },
  [sys.complex]: {
    key: 'A complex pair **a ± iω** gives a spiral: a turn at angular frequency ω inside the envelope e^{at}. For z′ = Az, a = trace/2 and ω = √(det − a²), and z = e^{at}[cos ωt z₀ + (sin ωt/ω)(A − aI)z₀].',
    terms: [['state vector', 'position and velocity kept together so that a second-order equation becomes first order'], ['envelope', 'the curve e^{at} that bounds the oscillation'], ['centre', 'closed orbits, the case a = 0']],
    pitfall: 'Using the undamped frequency √ω₀² for a damped system. Damping lowers the frequency to √(ω₀² − γ²).',
    contrast: {
      bad: 'omega = math.sqrt(omega0_sq)   # 2.236, ignores the damping',
      fixed: 'omega = math.sqrt(omega0_sq - gamma ** 2)   # 2.0 for omega0_sq = 5, gamma = 1',
      why: 'The imaginary part of the eigenvalue is what is left of the determinant after the decay rate is removed, so the damped oscillation is slower than the undamped one.'
    },
    sources: ['`interactive-linear-algebra` (complex eigenvalues)', 'MIT 18.03SC (second-order equations as systems; not in the local library)']
  },
  [sys.expm]: {
    key: '**e^{At} = I + At + (At)²/2! + …** converges for every matrix and solves z′ = Az. It equals Pe^{Λt}P⁻¹ with a full set of eigenvectors, and e^{−t}(I + tN) for a nilpotent N after a repeated eigenvalue is taken out.',
    terms: [['matrix exponential', 'the sum of the power series in At'], ['defective matrix', 'a matrix without enough independent eigenvectors'], ['nilpotent', 'a matrix with Nᵏ = 0 for some k']],
    pitfall: 'Taking the exponential of each entry. That is not the matrix exponential, and it fails even for [[0, 1], [0, 0]].',
    contrast: {
      bad: 'e_a = [[math.exp(x * t) for x in row] for row in a]   # entrywise',
      fixed: 'e_a = expm(a, t)   # the series of matrix powers',
      why: 'The series uses matrix powers, which mix the entries. The entrywise exponential neither solves z′ = Az nor has the determinant e^{trace·t}.'
    },
    sources: ['`interactive-linear-algebra` (diagonalisation)', '`driscoll-braun-fnc` (initial-value problems; section to check locally)']
  },
  [sys.plane]: {
    key: 'For two variables the eigenvalues satisfy **λ² − Tλ + D = 0**. D < 0: saddle. D > 0 with T² > 4D: node, with T² < 4D: spiral, with T = 0: centre. **Stable** exactly when T < 0 and D > 0.',
    terms: [['trace T', 'the sum of the eigenvalues'], ['determinant D', 'the product of the eigenvalues'], ['saddle', 'a fixed point with one growing and one shrinking direction']],
    pitfall: 'Judging stability from the trace alone. The inverted pendulum has trace 0, and T < 0 with D < 0 is still a saddle.',
    contrast: {
      bad: "if trace < 0:\n    return 'stable'   # a saddle with trace -1 also passes",
      fixed: "if trace < 0 and det > 0:\n    return 'stable'",
      why: 'The trace is the sum of the eigenvalues and the determinant their product. Both real parts are negative only when the sum is negative and the product positive.'
    },
    sources: ['MIT 18.03SC (the trace-determinant plane; not in the local library, section to check)', 'Strogatz, Nonlinear Dynamics and Chaos, linear systems chapter (not in the local library; ask the owner to fetch before quoting)']
  },
  [sys.linearise]: {
    key: 'Near a fixed point **u′ ≈ Ju**, with J the matrix of partial derivatives ∂fᵢ/∂sⱼ at the fixed point. Classify J by trace and determinant. It is a **local** result and fails on borderlines such as a centre.',
    terms: [['Jacobian', 'the matrix of first partial derivatives of the right-hand side'], ['fixed point', 'a state where every rate is 0'], ['hyperbolic', 'no eigenvalue of J has real part 0, the case where linearisation is reliable']],
    pitfall: 'Linearising at the wrong point, or reusing the bottom matrix for the top. For the pendulum the entry is −(g/L) cos θ*, which changes sign at θ* = π.',
    contrast: {
      bad: 'j = [[0, 1], [-g_over_l, 0]]   # always the matrix for the bottom',
      fixed: 'j = [[0, 1], [-g_over_l * math.cos(theta_star), 0]]',
      why: 'The derivative of sin θ is cos θ, evaluated at the fixed point. At θ = π it is −1, so the matrix has determinant −g/L and the point is a saddle.'
    },
    sources: ['MIT 18.03SC (linearisation of nonlinear systems; not in the local library, section to check)', '`taylor-classical-mechanics` (small oscillations; restricted, section to check locally)']
  },
  [sys.modes]: {
    key: 'For Mx″ = −Kx the modes solve **Kφ = ω²Mφ**. Mode shapes are perpendicular in the **mass-weighted** product φⱼᵀMφₖ, and any motion is Σ(aₖ cos ωₖt + bₖ sin ωₖt)φₖ. Rescale by M^{1/2} to use the symmetric solver.',
    terms: [['normal mode', 'a motion in which every coordinate oscillates at one frequency with a fixed shape'], ['generalised eigenproblem', 'Kφ = λMφ, with the masses on the right'], ['zero mode', 'a mode of frequency 0, the motion of the whole body without stretching a spring']],
    pitfall: 'Finding eigenvectors of K alone and ignoring the masses. The shapes and the frequencies are both wrong unless all the masses are equal.',
    contrast: {
      bad: 'values, vectors = jacobi(k)   # ignores the masses',
      fixed: 'values, shapes = modes(k, masses)   # rescale by sqrt(m), diagonalise, scale back',
      why: 'With masses 1, 2, 1 the frequencies of K alone are 0.77, 1.41, 1.85 instead of 0.62, 1.41, 1.62, and the shapes are not mass-orthogonal.'
    },
    sources: ['`mit-8.03sc` (coupled oscillators and normal modes)', '`taylor-classical-mechanics` (coupled oscillators and normal coordinates; restricted, section to check locally)']
  }
}

export const sysGuides = {
  'python-return-pairs': {
    heading: 'Return pairs and unpack them', label: 'See how a tuple is unpacked into names', lesson: 'functions-return', objective: sys.eigen,
    goal: 'Read (l1, v1), (l2, v2) = pairs as one name for each part of each pair, and read a function that returns two values as returning one tuple.',
    prose: ['A function can return several values separated by commas, and Python packs them into a tuple. The caller unpacks the tuple with one name per slot, as in low, high = spread(values). A list of pairs can be unpacked in one line by nesting: each inner pair is split into its own two names.', 'The numbers of names on the left must match the numbers of slots on the right, or Python raises a ValueError.'],
    example: { code: 'def spread(values):\n    return min(values), max(values)\n\nlow, high = spread([3, -1, 4])\nprint(low, high)\npairs = [(2, [1, 1]), (5, [2, -1])]\n(l1, v1), (l2, v2) = pairs\nprint(l1, v1, l2, v2)', observed: '-1 4\n2 [1, 1] 5 [2, -1]' },
    prompt: 'Predict both lines. Which of the four names on the second line holds a list?',
    answer: 'l1 and l2 hold the numbers 2 and 5, and v1 and v2 hold the lists [1, 1] and [2, −1]. Each pair is split into its number and its list.',
    trace: { columns: ['Name', 'Holds'], rows: [['l1', '2'], ['v1', '[1, 1]'], ['l2', '5'], ['v2', '[2, −1]']] },
    practice: sysPractice[sys.eigen]
  },
  'python-state-update': {
    heading: 'Update two names from the old pair', label: 'See why a simultaneous update differs from two lines', lesson: 'expressions-update', objective: sys.complex,
    goal: 'Read x, v = x + h·v, v − h·x as one step in which both right-hand sides use the old values, and compare it with two lines.',
    prose: ['A stepping loop for an oscillator updates a position and a velocity from each other. Written as one tuple assignment, both new values are computed from the old x and v before either name changes.', 'Written as two lines, the second line sees the new position. That is a different method, and for an oscillator it changes how the energy behaves over many steps.'],
    example: { code: 'h = 0.1\nx, v = 1.0, 1.0\nx, v = x + h * v, v - h * x\nprint(round(x, 3), round(v, 3))\nx, v = 1.0, 1.0\nx = x + h * v\nv = v - h * x\nprint(round(x, 3), round(v, 3))', observed: '1.1 0.9\n1.1 0.89' },
    prompt: 'Predict both lines. Which x did the velocity use in each version?',
    answer: 'In the single assignment v uses the old x = 1.0 and becomes 1 − 0.1 = 0.9. In the two-line version x has already become 1.1, so v = 1 − 0.11 = 0.89.',
    trace: { columns: ['Version', 'x after', 'x used for v', 'v after'], rows: [['Simultaneous', '1.1', '1.0 (old)', '0.9'], ['Two lines', '1.1', '1.1 (new)', '0.89']] },
    practice: sysPractice[sys.complex]
  },
  'python-nested-product': {
    heading: 'Build a matrix with a nested comprehension', label: 'See how two loops build a matrix product', lesson: 'lists-build', objective: sys.expm,
    goal: 'Read [[… for j in range(n)] for i in range(n)] as one row per i and one entry per j, and see why the product differs from the entrywise one.',
    prose: ['The outer comprehension makes one row for each i, and the inner one makes the entries of that row for each j. For a matrix product, entry (i, j) is a sum over k of a[i][k] times b[k][j].', 'The entrywise product multiplies a[i][j] by b[i][j] and has no sum. It is a different operation, and it is the operation that the wrong exponential computes.'],
    example: { code: 'a = [[1, 2], [3, 4]]\nb = [[0, 1], [1, 0]]\nproduct = [[sum(a[i][k] * b[k][j] for k in range(2)) for j in range(2)] for i in range(2)]\nprint(product)\nprint([[a[i][j] * b[i][j] for j in range(2)] for i in range(2)])', observed: '[[2, 1], [4, 3]]\n[[0, 2], [3, 0]]' },
    prompt: 'Predict both lines. Which one swaps the columns of a?',
    answer: 'The matrix product with b = [[0, 1], [1, 0]] swaps the columns of a, giving [[2, 1], [4, 3]]. The entrywise product keeps only the entries where b is 1.',
    trace: { columns: ['Entry (i, j)', 'Product: sum over k', 'Entrywise'], rows: [['(0, 0)', '1·0 + 2·1 = 2', '1·0 = 0'], ['(0, 1)', '1·1 + 2·0 = 1', '2·1 = 2'], ['(1, 0)', '3·0 + 4·1 = 4', '3·1 = 3'], ['(1, 1)', '3·1 + 4·0 = 3', '4·0 = 0']] },
    practice: sysPractice[sys.expm]
  },
  'python-if-order': {
    heading: 'Order the tests in an if chain', label: 'See why the first matching test wins', lesson: 'conditionals-branches', objective: sys.plane,
    goal: 'Read an if chain from the top: the first test that is true returns, so a general test placed first hides a specific one.',
    prose: ['Each return ends the function, so later tests run only when the earlier ones were false. The order is part of the meaning.', 'Both functions below ask the same two questions. The first asks about the trace first and so labels a saddle with a negative trace as stable.'],
    example: { code: 'def first_match(trace, det):\n    if trace < 0:\n        return "stable"\n    if det < 0:\n        return "saddle"\n    return "unstable"\n\ndef second(trace, det):\n    if det < 0:\n        return "saddle"\n    if trace < 0:\n        return "stable"\n    return "unstable"\n\nprint(first_match(-1, -4), second(-1, -4))', observed: 'stable saddle' },
    prompt: 'Predict the line. Which function labels the matrix with trace −1 and determinant −4 correctly?',
    answer: 'second does. With trace −1 the first function returns "stable" at its first test, before it ever looks at the determinant. The determinant test must come first, because D < 0 is a saddle whatever the trace is.',
    trace: { columns: ['Function', 'First test that is true', 'Returns'], rows: [['first_match', 'trace < 0', 'stable'], ['second', 'det < 0', 'saddle']] },
    practice: sysPractice[sys.plane]
  },
  'python-function-argument': {
    heading: 'Pass a function as an argument', label: 'See how a function receives another function', lesson: 'functions-inputs', objective: sys.linearise,
    goal: 'Read slope(f, x) as a function that calls whatever function it is given, so one routine serves every right-hand side.',
    prose: ['A function is a value like a number. It can be passed in a parameter and called inside, with f(x + h). A lambda is a small function written in one line.', 'The central-difference slope below works for any f, and the Jacobian routine of the lesson uses the same idea with one component at a time.'],
    example: { code: 'def slope(f, x, h=1e-6):\n    return (f(x + h) - f(x - h)) / (2 * h)\n\nprint(round(slope(lambda s: s * s, 3.0), 4))\nprint(round(slope(abs, -2.0), 4))', observed: '6.0\n-1.0' },
    prompt: 'Predict both lines. What is the slope of abs at −2?',
    answer: 'The slope of s² at 3 is 2·3 = 6. The slope of the absolute value at −2 is −1, because on the negative side abs(s) = −s.',
    trace: { columns: ['Call', 'f(x + h) − f(x − h)', 'Result'], rows: [['slope(lambda s: s * s, 3.0)', 'about 12 × 10⁻⁶', '6.0'], ['slope(abs, −2.0)', 'about −2 × 10⁻⁶', '−1.0']] },
    practice: sysPractice[sys.linearise]
  },
  'python-divide-by-root': {
    heading: 'Rescale a list entry by entry', label: 'See how zip pairs each entry with its mass', lesson: 'lists-build', objective: sys.modes,
    goal: 'Read [yi / m ** 0.5 for yi, m in zip(y, masses)] as dividing each entry by the square root of its own mass, and check the weighted sum.',
    prose: ['zip pairs the i-th entry of y with the i-th mass, so the comprehension rescales each coordinate by its own mass, not by a single number.', 'Rescaling the symmetric problem back to the original coordinates is exactly this step, and the weighted sum of squares then equals the plain sum of squares of the rescaled vector.'],
    example: { code: 'masses = [1.0, 4.0, 9.0]\ny = [2.0, 2.0, 6.0]\nphi = [yi / m ** 0.5 for yi, m in zip(y, masses)]\nprint(phi)\nprint(sum(m * p * p for m, p in zip(masses, phi)), sum(yi * yi for yi in y))', observed: '[2.0, 1.0, 2.0]\n44.0 44.0' },
    prompt: 'Predict both lines. Why do the two sums on the second line agree?',
    answer: 'Each term m·φ² equals m·(y/√m)² = y², so the mass-weighted sum of squares of φ is the plain sum of squares of y. That is the identity that turns the mass-weighted inner product into an ordinary one.',
    trace: { columns: ['Entry', 'y / √m', 'm × φ²'], rows: [['0', '2.0 / 1 = 2.0', '1 × 4.0 = 4.0'], ['1', '2.0 / 2 = 1.0', '4 × 1.0 = 4.0'], ['2', '6.0 / 3 = 2.0', '9 × 4.0 = 36.0']] },
    practice: sysPractice[sys.modes]
  }
}

export const sysStarts = [
  ['Know eigenvectors and the characteristic equation of a 2 × 2 matrix, and the relaxation equation c′ = λc. Here they decouple a system of two linked quantities.', 'python-return-pairs'],
  ['Know the eigenvalues of a 2 × 2 matrix and the solution of the eigenvector lesson. Here the eigenvalues are complex and a second-order equation becomes a first-order system.', 'python-state-update'],
  ['Know the power series of the exponential, matrix products and the eigenvector solution. Here they combine into e^{At}, and the repeated-eigenvalue case is handled.', 'python-nested-product'],
  ['Know the sum and product of the roots of a quadratic and the three types of eigenvalue pair. Here the trace and determinant classify a fixed point.', 'python-if-order'],
  ['Know the Taylor expansion to first order and the classification by trace and determinant. Here a nonlinear system is replaced by its Jacobian.', 'python-function-argument'],
  ['Know the spectral theorem for a symmetric matrix and the eigenvector solution of a linear system. Here masses enter and the modes of a chain are found.', 'python-divide-by-root']
]
