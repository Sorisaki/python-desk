import { mathBlock } from './math-linear.mjs'
import { jacobiDef } from './math-physics-linear.mjs'
import { sys, stepDef } from './math-physics-systems-a.mjs'

// Mathematics for physics, tranche D3, lessons 4 to 6: classifying fixed points by trace and determinant, linearising a
// nonlinear system, and normal modes from K φ = λ M φ. Every example was run in the bundled Python (Pyodide).

export const classifyDef = `def classify(a):
    trace = a[0][0] + a[1][1]
    det = a[0][0] * a[1][1] - a[0][1] * a[1][0]
    disc = trace * trace - 4 * det
    if det < 0:
        return 'saddle'
    if det == 0:
        return 'line of equilibria'
    if trace == 0:
        return 'centre'
    kind = 'node' if disc > 0 else 'spiral' if disc < 0 else 'degenerate node'
    return ('stable ' if trace < 0 else 'unstable ') + kind
`

export const jacobianDef = `import math

def jacobian(f, x, h=1e-6):
    n = len(x)
    cols = []
    for j in range(n):
        up, down = x[:], x[:]
        up[j] += h
        down[j] -= h
        fu, fd = f(up), f(down)
        cols.append([(fu[i] - fd[i]) / (2 * h) for i in range(n)])
    return [[cols[j][i] for j in range(n)] for i in range(n)]

def step_system(f, x, t, steps):
    n = len(x)
    h = t / steps
    for _ in range(steps):
        k1 = f(x)
        k2 = f([x[i] + h / 2 * k1[i] for i in range(n)])
        k3 = f([x[i] + h / 2 * k2[i] for i in range(n)])
        k4 = f([x[i] + h * k3[i] for i in range(n)])
        x = [x[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i in range(n)]
    return x
`

export const planeCode = `import math
` + stepDef + `
` + classifyDef + `
systems = [
    ("damped spring", [[0, 1], [-5, -2]]),
    ("overdamped spring", [[0, 1], [-5, -6]]),
    ("critically damped", [[0, 1], [-1, -2]]),
    ("frictionless spring", [[0, 1], [-4, 0]]),
    ("inverted pendulum", [[0, 1], [4, 0]]),
    ("negative damping", [[0, 1], [-5, 0.4]]),
]
for name, a in systems:
    z = step_linear(a, [1.0, 0.5], 6.0, 600)
    print(name, "|", classify(a), "|", round(math.hypot(z[0], z[1]) / math.hypot(1.0, 0.5), 4))
`

export const lineariseCode = jacobianDef + `
g_over_l = 4.0

def pendulum(damping):
    return lambda s: [s[1], -g_over_l * math.sin(s[0]) - damping * s[1]]

for damping in (0.0, 0.6):
    f = pendulum(damping)
    for name, theta in (("bottom", 0.0), ("top", math.pi)):
        j = jacobian(f, [theta, 0.0])
        trace = j[0][0] + j[1][1]
        det = j[0][0] * j[1][1] - j[0][1] * j[1][0]
        print(damping, name, round(trace, 4) + 0.0, round(det, 4) + 0.0)
`

export const modesDef = jacobiDef + `
def modes(k, masses):
    n = len(masses)
    root = [math.sqrt(m) for m in masses]
    sym = [[k[i][j] / (root[i] * root[j]) for j in range(n)] for i in range(n)]
    values, vectors = jacobi(sym)
    shapes = [[y[i] / root[i] for i in range(n)] for y in vectors]
    return values, shapes
`

export const modesCode = modesDef + `
k = [[2.0, -1.0, 0.0], [-1.0, 2.0, -1.0], [0.0, -1.0, 2.0]]
masses = [1.0, 2.0, 1.0]
values, shapes = modes(k, masses)
print([round(math.sqrt(v), 4) for v in values])
for shape in shapes:
    big = max(shape, key=abs)
    print([round(x / big, 4) + 0.0 for x in shape])
weighted = lambda p, q: sum(m * a * b for m, a, b in zip(masses, p, q))
plain = lambda p, q: sum(a * b for a, b in zip(p, q))
print(round(weighted(shapes[0], shapes[2]), 6) + 0.0, round(plain(shapes[0], shapes[2]), 6))
`

const blocks = [
  mathBlock(sys.plane, 'Classify a fixed point by trace and determinant', [
    'A car suspension, a door closer, a pendulum balanced on its tip: near rest each of these either settles, keeps oscillating, or runs away, and the difference is the difference between a design that works and one that fails. For a two-variable linear system x′ = Ax you can read the verdict off two numbers without solving anything. The trace T = a₁₁ + a₂₂ and the determinant D = a₁₁a₂₂ − a₁₂a₂₁ are the sum and the product of the two eigenvalues, and the eigenvalues satisfy λ² − Tλ + D = 0.',
    'Solve it: λ = (T ± √(T² − 4D))/2. If D < 0 the eigenvalues are real with opposite signs, since their product is negative. Solutions grow along one eigendirection and shrink along the other, and the fixed point is a saddle. If D > 0 the eigenvalues have the same sign or are a complex pair with equal real parts. When T² > 4D they are real with the sign of T, a node: stable if T < 0, unstable if T > 0. When T² < 4D they are complex, a spiral whose real part is T/2: inward if T < 0, outward if T > 0. On the line T = 0 with D > 0 the eigenvalues are ±i√D, a centre of closed orbits. On the parabola T² = 4D the eigenvalue is repeated, and the matrix may be defective, as the door closer was.',
    'Stability needs both eigenvalues to have a negative real part, and in the (T, D) plane that is the quadrant T < 0, D > 0. Its two edges have physical meaning. Crossing D = 0 from above means one eigenvalue passes through 0 and the fixed point stops being isolated. Crossing T = 0 means a pair of complex eigenvalues crosses the imaginary axis, the point at which friction changes sign. The inverted pendulum, with matrix [[0, 1], [g/L, 0]], has D = −g/L < 0 and so is a saddle for every length and every g: it cannot be made stable by choosing parameters, only by a control force that changes the matrix.',
    'The line T = 0 is a warning. A centre sits exactly on the boundary between inward and outward spirals, and a real system with a tiny friction or a tiny negative friction that the model ignores moves it to one side or the other. The classification of a node, a saddle or a spiral survives small changes in the matrix. A centre does not, and neither do the repeated and zero-eigenvalue cases. This matters in the next lesson, where a nonlinear system is replaced by its matrix and the matrix may land on one of those borderlines.'
  ], planeCode,
  'damped spring | stable spiral | 0.0043\noverdamped spring | stable node | 0.0043\ncritically damped | stable degenerate node | 0.0291\nfrictionless spring | centre | 1.4803\ninverted pendulum | saddle | 203443.4861\nnegative damping | unstable spiral | 4.3325',
  ['A 2 × 2 system has trace 3 and determinant 2. What is the fixed point at the origin?', ['An unstable node, with eigenvalues 1 and 2', 'A stable node, with eigenvalues −1 and −2', 'A saddle, because the eigenvalues have different sizes'], 0,
    'T² − 4D = 9 − 8 = 1 > 0, so the eigenvalues are real, and (3 ± 1)/2 = 2 and 1. Both are positive, so solutions run away along every direction: an unstable node.'],
  { predict: 'Before running, compute the trace, the determinant and T² − 4D for the damped spring, the frictionless spring and the inverted pendulum, and say which region of the plane each lies in. Which of the six systems should end smaller than it began after 6 s?',
    columns: ['System', 'Trace', 'Determinant', 'T² − 4D', 'Class'],
    rows: [['Damped spring', '−2', '5', '−16', 'Stable spiral'], ['Overdamped spring', '−6', '5', '16', 'Stable node'], ['Frictionless spring', '0', '4', '−16', 'Centre'], ['Inverted pendulum', '0', '−4', '16', 'Saddle']],
    subgoals: [
      { lines: [14, 25], label: 'Turn the trace and determinant into a class with an if chain', note: 'The order matters: the saddle test D < 0 comes before everything that divides the plane by the sign of T.' },
      { lines: [27, 34], label: 'List six systems built from a spring’s state matrix', note: 'Each is [[0, 1], [−ω₀², −2γ]], with the damping or the stiffness changed.' },
      { lines: [35, 37], label: 'Print the class beside the real growth over 6 s', note: 'The last column is the size of the state after 6 s as a fraction of its start, from the stepping loop.' }
    ],
    mistakes: {
      1: 'Both eigenvalues here are positive: their sum is the trace 3 and their product is the determinant 2. A stable node needs a negative trace.',
      2: 'The sizes differ but the signs do not. A saddle needs eigenvalues of opposite sign, which means a negative determinant, and here the determinant is +2.'
    },
    experiment: { prompt: 'Each program tests the classification against what the stepping loop actually does. Before running, predict how many of the 56 systems agree.', inputs: [
      { id: 'sweep-the-plane', label: 'Compare the verdict with the long-time behaviour', code: `import math
` + stepDef + `
` + classifyDef + `
agree = total = 0
for trace in (-3, -2, -1, -0.5, 0.5, 1, 2, 3):
    for det in (-2, -1, -0.25, 0.25, 1, 2, 4):
        a = [[0, 1], [-det, trace]]
        z = step_linear(a, [1.0, 0.5], 20.0, 2000)
        shrinks = math.hypot(z[0], z[1]) < math.hypot(1.0, 0.5)
        stable = classify(a).startswith("stable")
        total += 1
        agree += shrinks == stable
print(agree, total)`, observed: '56 56',
        explanation: 'All 56 verdicts agree with what the state does after 20 s. The grid avoids the borderlines T = 0 and D = 0, where the long-time size depends on the start rather than on the class alone.' },
      { id: 'a-centre-is-fragile', label: 'Nudge a centre by a hair of friction', code: `import math
` + stepDef + `
for trace in (-0.02, 0.0, 0.02):
    a = [[0, 1], [-4.0, trace]]
    z = step_linear(a, [1.0, 0.0], 100.0, 4000)
    energy = 0.5 * z[1] ** 2 + 2.0 * z[0] ** 2
    ratio = energy / 2.0
    print(trace, "shrinks" if ratio < 0.9 else "grows" if ratio > 1.1 else "stays", round(ratio, 2))`, observed: '-0.02 shrinks 0.13\n0.0 stays 1.0\n0.02 grows 7.42',
        explanation: 'With T = 0 the energy is conserved by the stepping loop to within a few percent over 100 s. A trace of just −0.02, one hundredth of the frequency, cuts the energy to 0.13 of its start, and +0.02 multiplies it by 7.4. The classification of the frictionless spring is the one that needs the most care.' }
    ] },
    reflection: { question: 'A frictionless pendulum near the bottom has a linear centre. Why can its linearisation not by itself prove that the real motion keeps swinging for ever?', answer: 'A centre has trace 0, which is the borderline between inward and outward spirals. The terms dropped in the linearisation are of second order, and they can add a small net damping or antidamping that decides the long-time motion. For the true pendulum an energy argument settles it, because the energy is conserved exactly, but the linearisation alone does not.' } }),
  mathBlock(sys.linearise, 'Linearise a nonlinear system at a fixed point', [
    'The pendulum equation θ″ = −(g/L) sin θ − cθ′ has no solution in elementary functions, yet physicists use it all the time, because near a rest state the motion is governed by a linear system. Which rest states are there, and what happens near each one? Write the state as s = (θ, ω) with ω = θ′, so that s′ = f(s) = (ω, −(g/L) sin θ − cω). A fixed point is a state where f = 0, so the pendulum is at rest at θ = 0, hanging down, and at θ = π, balanced on its tip.',
    'Write s = s* + u with u small. The Taylor expansion of f about s* has no constant term, because f(s*) = 0, and the first-order term is the Jacobian matrix: u′ ≈ Ju, where Jᵢⱼ = ∂fᵢ/∂sⱼ evaluated at s*. This is the tangent-plane approximation of the calculus tranche, with one equation per component. The error is of order |u|², so for small u the real motion follows the linear one. A standard theorem, usually named after Hartman and Grobman, says the picture of the real system near s* is a distorted copy of the linear one provided no eigenvalue of J has real part 0. The classification by trace and determinant from the previous lesson then applies to J.',
    'For the pendulum, J = [[0, 1], [−(g/L) cos θ*, −c]]. At the bottom cos θ* = 1, so D = g/L > 0 and T = −c: a centre when c = 0, a stable spiral when 0 < c² < 4g/L, a node for stronger damping. At the top cos θ* = −1, so D = −g/L < 0: a saddle for every c. The linearisation at the top is u″ = (g/L)u − cu′, with real solutions that grow like e^{λt}, λ = (−c + √(c² + 4g/L))/2, and the time it takes a pencil balanced on its tip to fall is set by that rate. The frequency of small swings at the bottom is √(g/L), and the true period grows with the amplitude: at 1 rad it is 6.6 % longer than the linear 2π√(L/g).',
    'Linearisation has three limits. It is a local statement: far from s* the real motion departs from the linear one, and it says nothing about which side of a saddle’s stable direction the system starts on, which is where the boundary between swinging and tumbling lies. It can fail at a centre. The system x′ = y − x(x² + y²), y′ = −x − y(x² + y²) has Jacobian [[0, 1], [−1, 0]] at the origin, a perfect linear centre, but the radius obeys r′ = −r³ and the real motion spirals in, slowly, because the cubic terms are the first ones that act on r. And the theorem does not cover a zero eigenvalue. Linearise to learn what a fixed point does first and what it does if you leave it alone, then check the borderline cases by other means.'
  ], lineariseCode,
  '0.0 bottom 0.0 4.0\n0.0 top 0.0 -4.0\n0.6 bottom -0.6 4.0\n0.6 top -0.6 -4.0',
  ['The pendulum θ″ = −(g/L) sin θ is linearised about the upright state θ = π. With u = θ − π, which equation results?', ['u″ = +(g/L)u, so small errors grow exponentially', 'u″ = −(g/L)u, the same oscillation as at the bottom', 'u″ = 0, so the pendulum has no restoring or toppling force'], 0,
    'sin(π + u) = −sin u ≈ −u, so θ″ = −(g/L)(−u) = +(g/L)u. The sign flips relative to the bottom, which turns oscillation into exponential growth.'],
  { predict: 'Before running, write the Jacobian of s′ = (ω, −4 sin θ − 0.6 ω) at the bottom and at the top, and give the trace and the determinant at each. Then predict the class from lesson 4.',
    columns: ['Fixed point', 'Jacobian', 'Trace', 'Determinant', 'Class (damping 0.6)'],
    rows: [['Bottom, θ = 0', '[[0, 1], [−4, −0.6]]', '−0.6', '4', 'Stable spiral'], ['Top, θ = π', '[[0, 1], [4, −0.6]]', '−0.6', '−4', 'Saddle']],
    subgoals: [
      { lines: [1, 12], label: 'Estimate the Jacobian column by column with central differences', note: 'Column j is the change of f when only the j-th variable moves, divided by the step.' },
      { lines: [25, 28], label: 'Define the pendulum, with the damping as a parameter', note: 'f is a function that takes the state and returns the rates.' },
      { lines: [30, 36], label: 'Print the trace and the determinant at the two fixed points', note: 'Adding 0.0 keeps a rounded −0.0 from printing as a negative number.' }
    ],
    mistakes: {
      1: 'That is the equation at the bottom. At the top sin(π + u) = −sin u, so the sign of the restoring term reverses and the force pushes away from the fixed point.',
      2: 'The linearisation keeps the first-order term, and for sin that term is ±u. A zero would mean the toppling force vanishes, but a pencil on its tip falls.'
    },
    experiment: { prompt: 'Each program tests where the linear model holds. Before running, predict how the gap between the real and the linear angle grows with the amplitude.', inputs: [
      { id: 'small-or-large-swing', label: 'Compare the real swing with the linear one', code: jacobianDef + `
f = lambda s: [s[1], -4.0 * math.sin(s[0])]
for theta0 in (0.2, 1.0, 2.5):
    real = step_system(f, [theta0, 0.0], 3.0, 600)[0]
    linear = theta0 * math.cos(2.0 * 3.0)
    print(theta0, round(real, 4), round(linear, 4))`, observed: '0.2 0.1912 0.192\n1.0 0.7986 0.9602\n2.5 -2.2799 2.4004',
        explanation: 'After 3 s a swing of 0.2 rad is already 0.4 % off the linear prediction in the fourth digit, because the true period is longer. At 1.0 rad the real angle is 0.80 against 0.96. At 2.5 rad, near the top, the real pendulum has swung the other way and the linear prediction has the wrong sign altogether.' },
      { id: 'linearisation-fails', label: 'Follow a linear centre that is not a centre', code: jacobianDef + `
f = lambda s: [s[1] - s[0] * (s[0] ** 2 + s[1] ** 2), -s[0] - s[1] * (s[0] ** 2 + s[1] ** 2)]
print([[round(v, 4) + 0.0 for v in row] for row in jacobian(f, [0.0, 0.0])])
for t in (1, 5, 20, 50):
    s = step_system(f, [0.5, 0.0], t, t * 200)
    print(t, round(math.hypot(s[0], s[1]), 5), round(0.5 / math.sqrt(1 + 2 * 0.25 * t), 5))`, observed: '[[0.0, 1.0], [-1.0, 0.0]]\n1 0.40825 0.40825\n5 0.26726 0.26726\n20 0.15076 0.15076\n50 0.09806 0.09806',
        explanation: 'The Jacobian at the origin is [[0, 1], [−1, 0]], a centre, and the linear prediction is a circle of radius 0.5 for ever. The real radius falls to 0.10 after 50 s and matches the formula r₀/√(1 + 2r₀²t) from r′ = −r³. Changing the sign of the cubic terms gives r′ = r³, and the radius then blows up in the finite time 1/(2r₀²) = 2 s.' }
    ] },
    reflection: { question: 'A damped pendulum at the bottom has a stable spiral and at the top a saddle. What does the linearisation not tell you about the starts that swing over the top?', answer: 'It describes only a small neighbourhood of each fixed point. Which starting states approach the bottom and which tumble past the top is decided by the stable direction of the saddle, a curve that the linear system gives only near the top. The boundary between the two outcomes needs the nonlinear equation, usually followed numerically.' } }),
  mathBlock(sys.modes, 'Find normal modes from K φ = λ M φ', [
    'Three carts on a frictionless track are joined to each other and to the walls by identical springs. The two outer carts have mass m and the middle one 2m. Pluck the first cart and let go: the motion looks irregular. But there are special starting shapes in which all three carts oscillate at the same frequency, in step or in exact opposition, and every motion is a sum of those. Finding them is the same job as in the first lesson, with one change: the masses are unequal, and they have to appear.',
    'Newton’s second law for the displacements x is Mx″ = −Kx, where M is the diagonal matrix of masses and K the symmetric matrix of spring constants, with Kᵢᵢ the total stiffness at cart i and Kᵢⱼ = −(the stiffness between i and j). Try a motion in which every cart moves in step, x = φ cos(ωt − δ). Substituting gives −ω²Mφ = −Kφ, so Kφ = λMφ with λ = ω². That is a generalised eigenproblem. It is not the ordinary one: the matrix M⁻¹K is generally not symmetric, so its eigenvectors need not be perpendicular, and they are not in the ordinary dot product. They are perpendicular in the inner product weighted by the masses, φⱼᵀMφₖ = 0 for j ≠ k, the one that appears in the kinetic energy ½ẋᵀMẋ.',
    'The symmetric route reduces the generalised problem to the ordinary one by rescaling. With y = M^{1/2}x, the equation becomes y″ = −Sy with S = M^{−1/2}KM^{−1/2}, which is symmetric. The spectral theorem gives orthonormal eigenvectors yₖ and real eigenvalues λₖ, and the mode shapes are φₖ = M^{−1/2}yₖ. They satisfy φⱼᵀMφₖ = yⱼᵀyₖ = δⱼₖ, so each solution can be written x(t) = Σₖ (aₖ cos ωₖt + bₖ sin ωₖt) φₖ, with aₖ = φₖᵀMx(0) and bₖωₖ = φₖᵀMx′(0). The modes decouple: in these coordinates the system is n independent oscillators, and the energy stored in each is constant. For the three carts λ = (3 − √5)/2, 2 and (3 + √5)/2, so the frequencies are 0.618, 1.414 and 1.618 in units of √(k/m). The slowest mode has all three carts moving together, the middle one has the centre cart still and the outer two opposed, and the fastest has the middle cart against both ends.',
    'The same method applies to molecules. Take carbon dioxide as three masses on a line, O–C–O, joined by two identical springs. K = k[[1, −1, 0], [−1, 2, −1], [0, −1, 1]] has no wall, so one eigenvalue is 0: the whole molecule moving at constant velocity, φ = (1, 1, 1), which is not a vibration. The other two modes are the symmetric stretch (1, 0, −1), in which the carbon atom stays still, with ω² = k/m_O, and the asymmetric stretch (1, −2m_O/m_C, 1), with ω² = k(1/m_O + 2/m_C). The model predicts a frequency ratio of √(1 + 2m_O/m_C) = 1.91. The measured band positions are about 2349 cm⁻¹ for the asymmetric stretch and near 1340 cm⁻¹ for the symmetric one before a resonance splits it (to verify against a spectroscopy source), a ratio near 1.75, so the model has the right order and the right size to about 10 %, and what it leaves out is what the gap measures. The bend of the molecule needs a second dimension.'
  ], modesCode,
  '[0.618, 1.4142, 1.618]\n[0.618, 1.0, 0.618]\n[1.0, 0.0, -1.0]\n[1.0, -0.618, 1.0]\n0.0 0.223607',
  ['Carts of mass 1, 2 and 1 are joined by springs. Why is the mode problem not simply the eigenvectors of K?', ['Because the kinetic energy weights each cart by its mass, the equation is Kφ = λMφ, and the mode shapes are perpendicular in the M inner product, not the plain dot product', 'Because K is not symmetric, so its eigenvalues can be complex', 'Because K has a zero eigenvalue for the walls'], 0,
    'M⁻¹K is not symmetric when the masses differ, and the modes are orthogonal only in the inner product that weights by M. The shape and frequency of each mode change when the masses change, even if K does not.'],
  { predict: 'Before running, use the spectral theorem to say what the modes of the equal-mass chain would be. Then predict whether making the middle cart heavier raises or lowers the frequency of the mode where the middle cart stays still.',
    columns: ['Mode', 'ω (units of √(k/m))', 'Shape (largest entry 1)', 'Comment'],
    rows: [['Slowest', '0.618', '(0.618, 1, 0.618)', 'All carts move together, the middle one most'], ['Middle', '1.414', '(1, 0, −1)', 'The middle cart is a node and stays at rest'], ['Fastest', '1.618', '(1, −0.618, 1)', 'The middle cart moves against both ends']],
    subgoals: [
      { lines: [3, 25], label: 'Reuse the Jacobi diagonaliser from the symmetric-matrix lesson', note: 'It needs a symmetric matrix, which is why the problem is rescaled first.' },
      { lines: [27, 33], label: 'Rescale by the square root of each mass, diagonalise, and scale back', note: 'The shapes are the eigenvectors of S divided by √m.' },
      { lines: [37, 41], label: 'Print frequencies and shapes', note: 'Each shape is divided by its largest entry so the comparison is on the same scale.' },
      { lines: [42, 44], label: 'Test orthogonality in both inner products', note: 'The mass-weighted product vanishes. The plain dot product does not.' }
    ],
    mistakes: {
      1: 'K is a sum of products of symmetric spring terms, so it is symmetric. Its eigenvalues are real, and the problem with unequal masses lies in M, not in a complex spectrum.',
      2: 'The walls make K invertible, so there is no zero eigenvalue here. The zero eigenvalue appears only for a free molecule with no wall, such as CO₂.'
    },
    experiment: { prompt: 'Each program uses the modes for something. Before running, predict whether the modal sum agrees with the stepping loop in the first and how many modes have zero frequency in the second.', inputs: [
      { id: 'pluck-and-superpose', label: 'Pluck the first cart and compare the modal sum with time stepping', code: modesDef + stepDef + `
k = [[2.0, -1.0, 0.0], [-1.0, 2.0, -1.0], [0.0, -1.0, 2.0]]
masses = [1.0, 2.0, 1.0]
values, shapes = modes(k, masses)
x0 = [1.0, 0.0, 0.0]
weight = lambda p, q: sum(m * a * b for m, a, b in zip(masses, p, q))
coeffs = [weight(s, x0) for s in shapes]
identity = [[1.0 if i == j else 0.0 for j in range(3)] for i in range(3)]
big = [[0.0] * 3 + identity[i] for i in range(3)] + [[-k[i][j] / masses[i] for j in range(3)] + [0.0] * 3 for i in range(3)]
for t in (1.0, 2.0, 5.0):
    modal = [sum(c * math.cos(math.sqrt(v) * t) * s[i] for c, v, s in zip(coeffs, values, shapes)) for i in range(3)]
    stepped = step_linear(big, x0 + [0.0, 0.0, 0.0], t, 400)[:3]
    print(t, [round(x, 4) for x in modal], [round(x, 4) for x in stepped])`, observed: '1.0 [0.1735, 0.1928, 0.0176] [0.1735, 0.1928, 0.0176]\n2.0 [-0.7905, 0.2961, 0.1609] [-0.7905, 0.2961, 0.1609]\n5.0 [0.13, -0.171, -0.5753] [0.13, -0.171, -0.5753]',
        explanation: 'The coefficients come from the mass-weighted dot product, aₖ = φₖᵀMx(0), with no linear system to solve. The modal sum matches a stepping loop on the full six-variable system to four decimals at every time, though the pluck looks irregular: it is three pure oscillations added together.' },
      { id: 'carbon-dioxide', label: 'Find the modes of a free CO₂ molecule', code: modesDef + `
k = [[1.0, -1.0, 0.0], [-1.0, 2.0, -1.0], [0.0, -1.0, 1.0]]
masses = [16.0, 12.0, 16.0]
values, shapes = modes(k, masses)
print([round(v, 5) + 0.0 for v in values])
for shape in shapes:
    big = max(shape, key=abs)
    print([round(x / big, 4) + 0.0 for x in shape])
print(round(math.sqrt(values[2] / values[1]), 4), round(math.sqrt(1 + 2 * 16 / 12), 4))`, observed: '[0.0, 0.0625, 0.22917]\n[1.0, 1.0, 1.0]\n[1.0, 0.0, -1.0]\n[-0.375, 1.0, -0.375]\n1.9149 1.9149',
        explanation: 'One eigenvalue is 0 with shape (1, 1, 1): the molecule translating as a whole, not a vibration. The symmetric stretch (1, 0, −1) has ω² = k/16 = 0.0625, and the carbon atom stays still. The asymmetric stretch (−0.375, 1, −0.375) has ω² = k(1/16 + 1/6) = 0.2292, and the frequency ratio equals the formula √(1 + 2m_O/m_C) = 1.9149.' }
    ] },
    reflection: { question: 'The mode with the lowest frequency of a chain has no node, and the next has one, then two. Where else have you met a pattern like this, and what would a chain of a thousand carts approach?', answer: 'It is the pattern of the harmonics of a string: sine shapes with one more node each time. A chain of many carts and springs approaches a continuous string, and its mode shapes approach sin(nπx/L). The fourth tranche builds that wave equation from separation of variables.' } })
]

export const systemsBlocksB = blocks
