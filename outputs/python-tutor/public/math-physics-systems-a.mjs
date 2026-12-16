import { mathBlock } from './math-linear.mjs'

// Mathematics for physics, tranche D3 (systems and the phase plane), lessons 1 to 3: x′ = Ax by eigenvectors, complex
// eigenvalues, and the matrix exponential. Spec: research/roadmap-plan/physics-de-specs.md. Every example below was run
// in the bundled Python (Pyodide) before its output was written down.
export const sys = {
  eigen: 'de-system-eig', complex: 'de-complex-eig', expm: 'de-matrix-exp',
  plane: 'de-phase-plane', linearise: 'de-linearise', modes: 'de-generalised-eig'
}

// A fourth-order stepping loop for x′ = Ax. It is the numerical check used in several lessons.
export const stepDef = `def step_linear(a, x, t, steps):
    n = len(x)
    f = lambda y: [sum(a[i][j] * y[j] for j in range(n)) for i in range(n)]
    h = t / steps
    for _ in range(steps):
        k1 = f(x)
        k2 = f([x[i] + h / 2 * k1[i] for i in range(n)])
        k3 = f([x[i] + h / 2 * k2[i] for i in range(n)])
        k4 = f([x[i] + h * k3[i] for i in range(n)])
        x = [x[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i in range(n)]
    return x
`

// Eigenpairs of a 2 × 2 matrix with real, distinct eigenvalues. It assumes the matrix is not diagonal.
export const eig2Def = `import math

def eig2(a):
    (p, q), (r, s) = a
    tr, det = p + s, p * s - q * r
    d = math.sqrt(tr * tr / 4 - det)
    pairs = []
    for lam in (tr / 2 - d, tr / 2 + d):
        v = [q, lam - p] if q != 0 else [lam - s, r]
        size = math.hypot(v[0], v[1])
        pairs.append((lam, [x / size for x in v]))
    return pairs
`

export const eigenCode = eig2Def + `
` + stepDef + `
a = [[-4, 2], [1, -3]]
x0 = [10, 0]
(l1, v1), (l2, v2) = eig2(a)
det = v1[0] * v2[1] - v2[0] * v1[1]
c1 = (x0[0] * v2[1] - v2[0] * x0[1]) / det
c2 = (v1[0] * x0[1] - x0[0] * v1[1]) / det
print(round(l1, 4), round(l2, 4), round(c1, 4), round(c2, 4))
for t in (0.25, 0.5, 1.0):
    modes = [c1 * math.exp(l1 * t) * v1[i] + c2 * math.exp(l2 * t) * v2[i] for i in range(2)]
    print(t, [round(x, 4) for x in modes], [round(x, 4) for x in step_linear(a, x0, t, 100)])
`

export const complexCode = `import math
` + stepDef + `
omega0_sq, gamma = 5.0, 1.0
a = [[0, 1], [-omega0_sq, -2 * gamma]]
trace = a[0][0] + a[1][1]
det = a[0][0] * a[1][1] - a[0][1] * a[1][0]
decay = trace / 2
omega = math.sqrt(det - decay ** 2)
print(decay, omega)
b = [[a[0][0] - decay, a[0][1]], [a[1][0], a[1][1] - decay]]

def state(t, z0):
    bz = [b[0][0] * z0[0] + b[0][1] * z0[1], b[1][0] * z0[0] + b[1][1] * z0[1]]
    scale = math.exp(decay * t)
    return [scale * (math.cos(omega * t) * z0[i] + math.sin(omega * t) / omega * bz[i]) for i in range(2)]

for t in (0.5, 1.0, 2.0):
    print(t, [round(s, 4) for s in state(t, [1, 0])], [round(s, 4) for s in step_linear(a, [1, 0], t, 200)])
energy = lambda z: 0.5 * z[1] ** 2 + 0.5 * omega0_sq * z[0] ** 2
print([round(energy(state(t, [1, 0])), 4) for t in (0, 1, 2, 3)])
`

export const expmDef = `def mat_mul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))]

def expm(a, t=1.0, terms=40):
    n = len(a)
    term = [[1.0 if i == j else 0.0 for j in range(n)] for i in range(n)]
    total = [row[:] for row in term]
    for k in range(1, terms):
        term = [[sum(term[i][m] * a[m][j] for m in range(n)) * t / k for j in range(n)] for i in range(n)]
        total = [[total[i][j] + term[i][j] for j in range(n)] for i in range(n)]
    return total

def clean(m):
    return [[round(x, 6) + 0.0 for x in row] for row in m]
`

export const expmCode = `import math

` + expmDef + `
a = [[0, 1], [-1, -2]]
print(clean(expm(a, 1.0)))
e = math.exp(-1)
print(clean([[2 * e, e], [-e, 0]]))
n = [[a[0][0] + 1, a[0][1]], [a[1][0], a[1][1] + 1]]
print(clean(mat_mul(n, n)))
`

const blocks = [
  mathBlock(sys.eigen, 'Solve x′ = Ax with eigenvectors', [
    'A small copper plate sits on a larger aluminium one in a draught at room temperature. Let x₁ and x₂ be the excess temperatures, in kelvin above the room, of the small and the large plate, and measure time in hours. Heat flows between the plates and from each plate to the air, so each temperature changes at a rate set by both: x₁′ = −4x₁ + 2x₂ and x₂′ = x₁ − 3x₂. Heat the small plate to 10 K above the room, leave the large one at room temperature, and let go. How does the large plate warm and then cool, when is it warmest, and what do both plates do in the long run? Neither equation can be solved alone, because each one contains the other plate’s temperature. In matrix form this is x′ = Ax with A = [[−4, 2], [1, −3]].',
    'Try the simplest motion, one in which the two temperatures keep their ratio and only the overall size changes: x(t) = e^{λt} v for a fixed vector v. Then x′ = λe^{λt}v and Ax = e^{λt}Av, so the system holds exactly when Av = λv. An eigenvector of A is a direction in which the coupling reduces to a single number. For this A the characteristic equation λ² − (trace)λ + det = λ² + 7λ + 10 = 0 gives λ = −2 and λ = −5. The eigenvectors are (1, 1) for −2 and (2, −1) for −5. Because the equation is linear, any combination c₁e^{−2t}(1, 1) + c₂e^{−5t}(2, −1) is a solution too, and with two independent eigenvectors the two constants can match any starting vector: solve c₁v₁ + c₂v₂ = x(0).',
    'The same fact in the language of the last tranche is a change of basis. Put the eigenvectors in the columns of P and write x = Pc. Then Pc′ = APc, so c′ = P⁻¹AP c = Λc, where Λ = diag(λ₁, λ₂). In the eigenvector coordinates the equations decouple into c₁′ = λ₁c₁ and c₂′ = λ₂c₂, which are the first-order relaxation equations solved in the calculus tranche: c_k(t) = c_k(0) e^{λₖt}. The coordinates c(0) = P⁻¹x(0) come from solving a linear system, not from dot products. Dot products work only when the eigenvectors are perpendicular, which the spectral theorem guarantees for a symmetric matrix, and this A is not symmetric: (1, 1)·(2, −1) = 1.',
    'For the plates, with the eigenvectors written as (1, 1) and (2, −1), c₁ = c₂ = 10/3. (The program rescales each eigenvector to length 1 and lists the faster mode first, so it prints the coefficients 7.4536 and 4.714, which are 10/3 times √5 and √2.) So x₁ = (10/3)(e^{−2t} + 2e^{−5t}) and x₂ = (10/3)(e^{−2t} − e^{−5t}). The large plate starts at 0 and warms, because the small plate feeds it heat. It is warmest when its rate of change is zero, which gives e^{3t} = 5/2, so t = ln(5/2)/3 ≈ 0.31 h at about 1.09 K, and from then on both plates cool together. The mode with λ = −5 is the temperature difference draining away within a fifth of an hour. The mode with λ = −2 is the common cooling, and it outlives the other: after one hour the fast part is e^{−3} ≈ 5 % of the slow part. All eigenvalues are negative, so every solution decays to 0. This lesson needs real, distinct eigenvalues. The next two lessons treat complex eigenvalues and repeated ones.'
  ], eigenCode,
  '-5.0 -2.0 7.4536 4.714\n0.25 [3.9318, 1.0668] [3.9318, 1.0668]\n0.5 [1.7735, 0.9526] [1.7735, 0.9526]\n1.0 [0.496, 0.4287] [0.496, 0.4287]',
  ['A system x′ = Ax has eigenvalues −1 and −6, with eigenvectors v₁ and v₂. A solution starts exactly on the line through v₂. What does it do?', ['It stays on that line and shrinks like e^{−6t}', 'It leaves the line and ends up along v₁', 'It stays on that line and shrinks like e^{−t}'], 0,
    'On the line through v₂ only the c₂ term is present, so x = c₂e^{−6t}v₂. The direction never changes, and the size falls by the factor e^{−6t}.'],
  { predict: 'Before running, get the eigenvalues from the trace and the determinant of A (trace −7, determinant 10). Which mode is fast, and what should the ratio x₂/x₁ approach for a solution that starts away from both eigenvectors?',
    columns: ['Mode', 'Eigenvalue λ', 'Eigenvector direction', 'Time to fall by a factor e'],
    rows: [['Slow, common cooling', '−2', '(1, 1)', '0.5 h'], ['Fast, difference draining', '−5', '(2, −1)', '0.2 h']],
    subgoals: [
      { lines: [3, 12], label: 'Find the eigenvalues from trace and determinant, and one eigenvector for each', note: 'The first row of (A − λI)v = 0 gives v = (q, λ − p). Dividing by the length makes it a unit vector.' },
      { lines: [14, 24], label: 'Write a stepping loop to check the formula against', note: 'It uses only the matrix, never the eigenvectors, so it cannot share a mistake with the formula.' },
      { lines: [29, 31], label: 'Solve c₁v₁ + c₂v₂ = x(0) for the coefficients', note: 'This is Cramer’s rule for a 2 × 2 system. The coefficients are not dot products, because the eigenvectors are not perpendicular.' },
      { lines: [33, 35], label: 'Add the two modes and compare with the stepping loop', note: 'The two rows agree to four decimals.' }
    ],
    mistakes: {
      1: 'On the line through v₂ the coefficient of v₁ is zero and stays zero, because c₁′ = −c₁·1 acts on c₁ alone. A solution can leave an eigenline only if a second mode is present.',
      2: 'The rate belongs to the eigenvalue of the mode that is present. The mode along v₂ has λ = −6, so it shrinks six times faster than e^{−t}.'
    },
    experiment: { prompt: 'Each program changes the start or the matrix. Before running, predict what happens to the ratio x₂/x₁ in the first program and to the rebuilt vector in the second.', inputs: [
      { id: 'start-on-a-line', label: 'Start on each eigenline and then off both', code: stepDef + `
a = [[-4, 2], [1, -3]]
for x0 in ([1, 1], [2, -1], [1, 0]):
    ratios = []
    for t in (0.1, 0.5, 1.5):
        x = step_linear(a, x0, t, 100)
        ratios.append(round(x[1] / x[0], 4))
    print(x0, ratios)`, observed: '[1, 1] [1.0, 1.0, 1.0]\n[2, -1] [-0.5, -0.5, -0.5]\n[1, 0] [0.1044, 0.5372, 0.9674]',
        explanation: 'Starting on the line through (1, 1) keeps x₂/x₁ at 1 for ever, and starting on the line through (2, −1) keeps it at −0.5. A start along (1, 0) is a mixture, so the ratio drifts from 0.10 toward 1: the fast mode dies away and the solution lines up with the slow eigenvector.' },
      { id: 'dot-product-coordinates', label: 'Read the coefficients as dot products', code: `import math

def unit_eigenvectors(a):
    (p, q), (r, s) = a
    tr, det = p + s, p * s - q * r
    d = math.sqrt(tr * tr / 4 - det)
    out = []
    for lam in (tr / 2 - d, tr / 2 + d):
        v = [q, lam - p]
        size = math.hypot(v[0], v[1])
        out.append([x / size for x in v])
    return out

x0 = [10, 0]
for name, m in (("symmetric", [[-3.0, 1.0], [1.0, -3.0]]), ("plates", [[-4.0, 2.0], [1.0, -3.0]])):
    v1, v2 = unit_eigenvectors(m)
    c = [v1[0] * x0[0] + v1[1] * x0[1], v2[0] * x0[0] + v2[1] * x0[1]]
    rebuilt = [c[0] * v1[i] + c[1] * v2[i] for i in range(2)]
    print(name, round(v1[0] * v2[0] + v1[1] * v2[1], 4), [round(x, 4) for x in rebuilt])`, observed: 'symmetric 0.0 [10.0, 0.0]\nplates 0.3162 [13.0, 1.0]',
        explanation: 'For the symmetric matrix the eigenvectors are perpendicular (dot product 0), and the dot-product coefficients rebuild the start (10, 0). For the plates the eigenvectors meet at an angle, the dot product is 0.3162, and the same recipe rebuilds (13, 1), which is not the start. Coefficients of a non-orthogonal eigenbasis need the 2 × 2 system c₁v₁ + c₂v₂ = x(0).' }
    ] },
    reflection: { question: 'The two plates start at 10 K and 0 K above the room, yet after an hour their temperatures are nearly equal multiples of (1, 1). Why does the start not matter in the long run, and what does it still decide?', answer: 'The mode along (2, −1) falls by e^{−5t} and the mode along (1, 1) by e^{−2t}, so after a long time only the slow mode is left, whatever the start. The start still decides how large that slow mode is, through its coefficient c₁, and the transient before it takes over, such as the large plate warming first.' } }),
  mathBlock(sys.complex, 'Read spirals and centres from complex eigenvalues', [
    'A mass on a spring in a viscous fluid obeys x″ = −ω₀²x − 2γx′, a second-order equation. The remedy for any higher-order equation is to raise the order of the system. Keep position and velocity together as one state z = (x, v). Then x′ = v and v′ = −ω₀²x − 2γv, which is z′ = Az with A = [[0, 1], [−ω₀², −2γ]]. Take ω₀² = 5 s⁻² and γ = 1 s⁻¹. The trace is −2, the determinant is 5, and the characteristic equation λ² + 2λ + 5 = 0 gives λ = −1 ± 2i. This is the characteristic equation of the second-order equation, now read as the characteristic equation of a matrix. Complex eigenvalues look unphysical for a real motion, so what do they mean?',
    'Let λ = a + iω have the complex eigenvector v = p + iq, with p and q real vectors. Then e^{λt}v = e^{at}(cos ωt + i sin ωt)(p + iq), whose real part e^{at}(cos ωt p − sin ωt q) and imaginary part e^{at}(sin ωt p + cos ωt q) are both real. Because A is real, each part is a solution of z′ = Az on its own. So a complex pair gives two real solutions, and every real solution is a combination of them. In the (p, q) coordinates the motion is a turn through the angle ωt, scaled by e^{at}. For the oscillator, v = (1, λ), so p = (1, −1) and q = (0, 2).',
    'There is a route with no complex numbers at all. Let B = A − aI, where a is the real part of the eigenvalues. For a 2 × 2 matrix with eigenvalues a ± iω, the Cayley–Hamilton identity gives B² = −ω²I. For the oscillator B = [[1, 1], [−5, −1]] and B² = −4I, as you can check by multiplying. Then z(t) = e^{at}[cos ωt z₀ + (sin ωt/ω) Bz₀] satisfies z(0) = z₀, and differentiating it and using B² = −ω²I gives z′ = (aI + B)z = Az, so it is the solution. The matrix B/ω squares to −I, so it plays the role of the imaginary unit, and the formula is Euler’s e^{iωt} = cos ωt + i sin ωt written for matrices.',
    'The two numbers a and ω have separate meanings. The real part a = trace/2 is the decay rate of the envelope: after each turn the state shrinks by the same factor e^{aT}. The imaginary part ω = √(det − a²) is the angular frequency, and it is lower than the undamped √det: here 2 against √5 ≈ 2.24. The energy ½v² + ½ω₀²x² has rate −2γv², so it is lost only while the mass moves. When γ = 0 the trace is 0, a = 0 and the orbit is a closed ellipse, a centre. When γ < 0, which is energy pumped in rather than drained, the spiral grows outward. When γ² > ω₀² the eigenvalues turn real, the oscillation disappears and the first lesson applies.'
  ], complexCode,
  '-1.0 2.0\n0.5 [0.5829, -1.2759] [0.5829, -1.2759]\n1.0 [0.0142, -0.8363] [0.0142, -0.8363]\n2.0 [-0.1397, 0.2561] [-0.1397, 0.2561]\n[2.5, 0.3502, 0.0816, 0.0048]',
  ['A system z′ = Az has eigenvalues −0.5 ± 3i. What does a solution look like?', ['A spiral that turns at 3 rad/s while its size shrinks like e^{−0.5t}', 'A closed ellipse traversed at 3 rad/s', 'A decay like e^{−0.5t} with no turning, because the imaginary part is not physical'], 0,
    'The real part gives the envelope e^{−0.5t} and the imaginary part the angular frequency 3, so the state turns while it shrinks: an inward spiral.'],
  { predict: 'Before running, find a and ω from the trace and the determinant. Then predict the sign of the first position at t = 1 s, using the facts that the half-period is π/ω ≈ 1.57 s and that the mass starts from rest at x = 1.',
    columns: ['Quantity', 'Formula', 'Value'],
    rows: [['Decay rate', 'a = trace / 2', '−1 s⁻¹'], ['Determinant', 'ω₀² = det', '5 s⁻²'], ['Angular frequency', 'ω = √(det − a²)', '2 rad/s'], ['Envelope after one turn', 'e^{aT} with T = 2π/ω = π s', '0.0432']],
    subgoals: [
      { lines: [16, 20], label: 'Read the decay rate and the frequency from the trace and the determinant', note: 'a is half the trace and ω is what is left of the determinant after the decay is taken out.' },
      { lines: [21, 26], label: 'Write the solution with B = A − aI, with no complex numbers', note: 'The state is e^{at}[cos ωt z₀ + (sin ωt / ω) B z₀].' },
      { lines: [28, 29], label: 'Compare with the stepping loop', note: 'The two columns agree to four decimals.' },
      { lines: [30, 31], label: 'Watch the energy fall', note: 'Energy is lost every second, never gained.' }
    ],
    mistakes: {
      1: 'A closed ellipse needs a real part of 0, which means no damping at all. With a = −0.5 the envelope e^{−0.5t} shrinks every turn.',
      2: 'The imaginary part is what makes the motion turn. Two real solutions come from its cosine and sine, and the oscillation is the physical content of the complex pair.'
    },
    experiment: { prompt: 'Each program compares the state after exactly one period with the starting state. Before running, predict the ratio for each damping.', inputs: [
      { id: 'one-period', label: 'Return after one period of the oscillation', code: `import math
` + stepDef + `
for gamma in (1.0, 0.0, -0.2):
    a = [[0, 1], [-5.0, -2 * gamma]]
    omega = math.sqrt(5.0 - gamma ** 2)
    period = 2 * math.pi / omega
    z = step_linear(a, [1, 0], period, 400)
    print(gamma, round(period, 4), [round(s, 4) + 0.0 for s in z], round(math.exp(-gamma * period), 4))`, observed: '1.0 3.1416 [0.0432, 0.0] 0.0432\n0.0 2.8099 [1.0, 0.0] 1.0\n-0.2 2.8212 [1.7581, 0.0] 1.7581',
        explanation: 'After exactly one period the state is the starting state times e^{aT}, where a = −γ: the sine term in the formula vanishes and the cosine returns to 1. With γ = 1 the mass comes back at 4 % of its size, with γ = 0 it comes back exactly (a centre), and with γ = −0.2 it comes back 1.76 times larger, so negative damping spirals outward.' },
      { id: 'cross-or-not', label: 'Count the zero crossings with and without oscillation', code: `import math
` + stepDef + `
for gamma in (1.0, 3.0):
    a = [[0, 1], [-5.0, -2 * gamma]]
    z, crossings = [1.0, 0.0], 0
    for _ in range(120):
        before = z[0]
        z = step_linear(a, z, 0.05, 5)
        if before * z[0] < 0:
            crossings += 1
    print(gamma, crossings, round(z[0], 5))`, observed: '1.0 4 0.00143\n3.0 0 0.0031',
        explanation: 'With γ = 1 the eigenvalues are complex and the position crosses 0 several times in 6 s. With γ = 3 the eigenvalues are real, −1 and −5, so the motion is a sum of two decaying exponentials from rest and never crosses 0. The border between the two cases is γ² = ω₀², where the discriminant of the characteristic equation is 0.' }
    ] },
    reflection: { question: 'The trace of the oscillator’s matrix is −2γ and its determinant is ω₀². Which one decides whether the motion spirals in, and which one decides how fast it turns?', answer: 'The trace gives the decay rate, a = −γ, so its sign says whether the spiral goes in or out. The frequency is ω = √(det − a²) = √(ω₀² − γ²), set by the determinant minus the square of the damping. The motion turns at all only if that quantity is positive.' } }),
  mathBlock(sys.expm, 'Compute the matrix exponential, and see where diagonalising fails', [
    'A door closer is tuned so that the door swings shut as fast as it can without banging: critical damping. Its state obeys z′ = Az with A = [[0, 1], [−1, −2]], which has ω₀² = 1 and γ = 1. The trace is −2 and the determinant 1, so the characteristic equation is λ² + 2λ + 1 = (λ + 1)² and the eigenvalue −1 is repeated. The eigenvector equation (A + I)v = 0 has only one independent solution, (1, −1), so there are not enough eigenvectors to form a basis and the method of the first lesson stops here. For one equation x′ = ax the solution is e^{at}x₀. Is there a matrix exponential that does the same job for z′ = Az, whatever the eigenvalues are?',
    'Yes. Define e^{At} = I + At + (At)²/2! + (At)³/3! + …, the same series as for the number, with matrix powers. It converges for every square matrix and every t. Differentiate term by term and the series reproduces itself times A, so d/dt e^{At} = Ae^{At}, and z(t) = e^{At}z₀ solves z′ = Az with z(0) = z₀. Three rules follow from the series: e^{A·0} = I, e^{A(s+t)} = e^{As}e^{At} (a flow can be run in two pieces), and det e^{A} = e^{trace A}. The determinant rule says that the trace of A is the rate at which the flow expands area.',
    'If A has a full set of independent eigenvectors, then A = PΛP⁻¹ and every power is Aᵏ = PΛᵏP⁻¹, so the series sums to e^{At} = P e^{Λt} P⁻¹, with e^{Λt} the diagonal matrix of e^{λₖt}. That is the solution of the first lesson written as one matrix. When the eigenvectors are missing, the series still works. For the door closer N = A + I satisfies N² = 0, so A = −I + N, and since −I commutes with N, e^{At} = e^{−t}e^{Nt} = e^{−t}(I + tN). The factor t is a shear. The solution is a decay e^{−t} times a linear growth t, which is why a critically damped door overshoots its simplest exponential before it settles.',
    'Two traps follow. First, e^{At} is not the matrix of numbers e^{aᵢⱼt}. Taking the exponential of every entry is a different, wrong, operation, and it fails already for A = [[0, 1], [0, 0]]. Second, e^{A+B} = e^{A}e^{B} holds only when AB = BA. Rotations about different axes do not commute, as the earlier tranche showed, and the experiment below shows that the exponential of the sum of two rotation generators is a third rotation, different from either product. Finally, a computer should not sum the series for a large negative At: the terms grow large before they shrink, and cancellation destroys the answer. Library routines split e^{At} = (e^{At/2ᵏ})^{2ᵏ} first.'
  ], expmCode,
  '[[0.735759, 0.367879], [-0.367879, 0.0]]\n[[0.735759, 0.367879], [-0.367879, 0.0]]\n[[0.0, 0.0], [0.0, 0.0]]',
  ['Which method does not compute e^{At} in general?', ['Replace every entry of A by e raised to that entry times t', 'Sum I + At + (At)²/2! + … until the terms are negligible', 'Use P e^{Λt} P⁻¹ when A has a full set of independent eigenvectors'], 0,
    'The exponential of a matrix is not the exponential of its entries. Check with A = [[0, 1], [0, 0]], where e^{At} = I + At has the entry t above the diagonal, but the entrywise exponential has e⁰ = 1 there.'],
  { predict: 'Before running, take N = A + I and compute N² by hand. Then use e^{At} = e^{−t}(I + tN) at t = 1 to predict the four entries of the exponential, using e⁻¹ = 0.3679.',
    columns: ['Step', 'Result', 'Why'],
    rows: [['N = A + I', '[[1, 1], [−1, −1]]', 'The repeated eigenvalue −1 is taken out of the diagonal.'], ['N²', '[[0, 0], [0, 0]]', 'The series for e^{Nt} stops after two terms.'], ['e^{At}, t = 1', 'e⁻¹ [[2, 1], [−1, 0]]', 'e^{−t}(I + tN) with t = 1.']],
    subgoals: [
      { lines: [6, 13], label: 'Build the series term by term, each term the last one times At/k', note: 'Each pass of the loop multiplies the previous term by A t / k and adds it to the running total.' },
      { lines: [18, 19], label: 'Define the door closer and sum the series', note: 'No eigenvector is used anywhere.' },
      { lines: [20, 21], label: 'Compare with the closed form for a repeated eigenvalue', note: 'Both lines are the same matrix.' },
      { lines: [22, 23], label: 'Check that N squares to zero', note: 'N is nilpotent: this is what stops the series.' }
    ],
    mistakes: {
      1: 'The series is the definition, and it converges for every matrix. It is the safe general method, only slow to sum for large entries.',
      2: 'This is correct when the eigenvectors fill a basis, which is the case whenever the eigenvalues are distinct. It fails only for a defective matrix such as the door closer.'
    },
    experiment: { prompt: 'Each program checks a rule of the exponential. Before running, predict which of the printed differences is 0.', inputs: [
      { id: 'two-routes', label: 'Compare the series with diagonalisation, and check the semigroup rule', code: `import math

` + expmDef + `
a = [[-4.0, 2.0], [1.0, -3.0]]
p = [[2 / math.sqrt(5), 1 / math.sqrt(2)], [-1 / math.sqrt(5), 1 / math.sqrt(2)]]
det_p = p[0][0] * p[1][1] - p[0][1] * p[1][0]
p_inv = [[p[1][1] / det_p, -p[0][1] / det_p], [-p[1][0] / det_p, p[0][0] / det_p]]
t = 0.5
lam = [math.exp(-5 * t), math.exp(-2 * t)]
via_p = mat_mul(mat_mul(p, [[lam[0], 0], [0, lam[1]]]), p_inv)
series = expm(a, t)
print(clean(series))
print(max(abs(series[i][j] - via_p[i][j]) for i in range(2) for j in range(2)) < 1e-12)
halves = mat_mul(expm(a, 0.2), expm(a, 0.3))
print(max(abs(series[i][j] - halves[i][j]) for i in range(2) for j in range(2)) < 1e-12)
print(round(series[0][0] * series[1][1] - series[0][1] * series[1][0], 6), round(math.exp(-7 * t), 6))`, observed: '[[0.17735, 0.19053], [0.095265, 0.272615]]\nTrue\nTrue\n0.030197 0.030197',
        explanation: 'The series and P e^{Λt}P⁻¹ agree to better than 10⁻¹², so diagonalisation is the series summed in the eigenvector basis. Running the flow for 0.2 and then 0.3 equals running it for 0.5. The determinant of the exponential equals e^{trace·t} = e^{−7t}, which says the plate flow contracts area at the rate e⁻⁷ per hour.' },
      { id: 'rotations-do-not-commute', label: 'Exponentiate two rotation generators', code: expmDef + `
x = [[0, 0, 0], [0, 0, -1], [0, 1, 0]]
y = [[0, 0, 1], [0, 0, 0], [-1, 0, 0]]
s = [[x[i][j] + y[i][j] for j in range(3)] for i in range(3)]
twice = [[2 * v for v in row] for row in x]

def gap(p, q):
    return round(max(abs(p[i][j] - q[i][j]) for i in range(3) for j in range(3)), 6)

ex, ey = expm(x), expm(y)
print(gap(mat_mul(ex, ey), mat_mul(ey, ex)))
print(gap(mat_mul(ex, ey), expm(s)))
print(gap(mat_mul(ex, expm(twice)), expm([[3 * v for v in row] for row in x])))`, observed: '0.708073\n0.422028\n0.0',
        explanation: 'The generators x and y turn about the x axis and the y axis. e^{x}e^{y} and e^{y}e^{x} differ by 0.71 in some entry, so the order matters. Neither equals e^{x+y}, which is a rotation about a third axis: e^{x}e^{y} differs from it by 0.42 in some entry. Exponentials of commuting matrices do multiply: x and 2x commute, and e^{x}e^{2x} equals e^{3x} to the last digit printed.' }
    ] },
    reflection: { question: 'The door closer has only one eigenvector, yet its motion has the form e^{−t}(c₁ + c₂t). Where does the factor t come from, and what would a numerical stepping loop show about it?', answer: 'It comes from the shear in e^{Nt} = I + tN: the missing eigenvector direction is filled by a vector that is carried along the eigendirection at a rate that grows linearly. A stepping loop shows it as an initial bump before the e^{−t} decay wins, as the closed form e^{−t}(1 + t) predicts for x with v₀ = 0.' } })
]

export const systemsBlocksA = blocks
