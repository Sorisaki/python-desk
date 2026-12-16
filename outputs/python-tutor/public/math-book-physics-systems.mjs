import { expandChapter } from './math-physics-cases.mjs'
import { codingTask } from './math-linear.mjs'
import { practice } from './studio-defs.mjs'
import { skill } from './math-book-physics-calc.mjs'
import { symbolicProblem } from './physics-symbolic.mjs'
import { jacobiDef } from './math-physics-linear.mjs'
import { sys, stepDef, expmDef } from './math-physics-systems-a.mjs'
import { classifyDef, jacobianDef, modesDef } from './math-physics-systems-b.mjs'
import { sysReading, sysPractice } from './math-physics-systems-support.mjs'
import { systemsCases } from './math-physics-cases-systems.mjs'
import { chainModes } from './math-figures-physics-systems.mjs'

// Companion chapters and Practice for Mathematics for physics, tranche D3 (systems and the phase plane).
// Sources named here are topic recommendations: the MIT 18.03 notes and Strogatz are not in the local library, so
// section numbers are to be checked locally before any quotation.
const ode = section => ['MIT OpenCourseWare 18.03SC Differential Equations · ' + section + ' (not in the local library; section to check)', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/']
const ila = section => ['Margalit and Rabinoff, Interactive Linear Algebra · ' + section + ' (section to check locally)', 'https://textbooks.math.gatech.edu/ila/']
const waves = section => ['MIT OpenCourseWare 8.03SC Physics III: Vibrations and Waves · ' + section + ' (unit to check locally)', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/']
const fnc = section => ['Driscoll and Braun, Fundamentals of Numerical Computation · ' + section + ' (section to check locally)', 'https://fncbook.com/']

const plain = (task, optional = true) => ({ ...task, optional })
const judged = (id, objective, title, prompt, starter, solution, tests, hints, takeaway, feedback) =>
  plain(practice(id, skill, 'independent', title, { objective, prompt, starter, solution, hints, tests, study: { sample: 0, takeaway, feedback } }))

// ---- Programs shown in the chapters (every output below is filled in from a real run) ----------------------------
const run = {
  ansatz: `import math

a = [[-4, 2], [1, -3]]
for lam, v in ((-2.0, [1.0, 1.0]), (-5.0, [2.0, -1.0])):
    t, h = 0.4, 1e-6
    x = lambda s: [math.exp(lam * s) * c for c in v]
    slope = [(p - q) / (2 * h) for p, q in zip(x(t + h), x(t - h))]
    pull = [sum(a[i][j] * x(t)[j] for j in range(2)) for i in range(2)]
    print(lam, [round(s, 5) for s in slope], [round(f, 5) for f in pull])`,
  fastSlow: `import math

c1 = c2 = 10 / 3
for t in (0.5, 1.0, 2.0, 4.0):
    x1 = c1 * math.exp(-2 * t) + 2 * c2 * math.exp(-5 * t)
    x2 = c1 * math.exp(-2 * t) - c2 * math.exp(-5 * t)
    print(t, round(x1, 5), round(x2, 5), round(x2 / x1, 4))`,
  firstOrder: `import math

for gamma in (0.5, 1.0, 3.0):
    trace, det = -2 * gamma, 5.0
    disc = trace * trace / 4 - det
    if disc < 0:
        print(gamma, 'spiral: decay', trace / 2, 'turn', round(math.sqrt(-disc), 4))
    else:
        print(gamma, 'no turning: rates', round(trace / 2 - math.sqrt(disc), 4), round(trace / 2 + math.sqrt(disc), 4))`,
  envelope: `import math

omega = 2.0
for decay in (-1.0, -0.2, -0.05):
    t_small = math.log(20) / -decay
    period = 2 * math.pi / omega
    print(decay, round(t_small, 3), round(t_small / period, 3), round(math.exp(decay * period), 4))`,
  flow: expmDef + `
a = [[-2.0, 1.0], [-1.0, 0.0]]
t, h = 0.5, 1e-6
slope = [[(p - q) / (2 * h) for p, q in zip(rp, rq)] for rp, rq in zip(expm(a, t + h), expm(a, t - h))]
print(clean(slope))
print(clean(mat_mul(a, expm(a, t))))
print(clean(mat_mul(expm(a, 0.3), expm(a, 0.2))))
print(clean(expm(a, 0.5)))`,
  cancellation: expmDef + `
a = [[-2.0, 0.0], [0.0, -2.0]]
print(clean(expm(a, 20.0))[0][0])
half = expm(a, 20.0 / 64)
for _ in range(6):
    half = mat_mul(half, half)
print(half[0][0])`,
  planeMap: `import math
` + stepDef + classifyDef + `
for trace, det in ((-3, 2), (3, 2), (-1, 3), (1, 3), (0, 4), (-6, 5), (2, -3), (-2, 1)):
    a = [[0, 1], [-det, trace]]
    print(trace, det, classify(a))`,
  borderline: `import math
` + stepDef + classifyDef + `
for eps in (-0.02, 0.0, 0.02):
    a = [[0, 1], [-4, eps]]
    z = step_linear(a, [1.0, 0.0], 20.0, 2000)
    print(eps, classify(a), round(math.hypot(z[0], z[1]), 4))`,
  jacobian: jacobianDef + `
a, b = 0.5, 0.4
f = lambda s: [s[0] * (1 - s[0] - a * s[1]), s[1] * (1 - s[1] - b * s[0])]
x = (1 - a) / (1 - a * b)
y = (1 - b) / (1 - a * b)
print(round(x, 4), round(y, 4), [round(v, 6) + 0.0 for v in f([x, y])])
j = jacobian(f, [x, y])
print([[round(v, 4) for v in row] for row in j])
print([[round(-x, 4), round(-a * x, 4)], [round(-b * y, 4), round(-y, 4)]])
trace = j[0][0] + j[1][1]
det = j[0][0] * j[1][1] - j[0][1] * j[1][0]
print(round(trace, 4), round(det, 4))`,
  fails: jacobianDef + `
def spin(s):
    r2 = s[0] ** 2 + s[1] ** 2
    return [-s[0] * r2 - s[1], -s[1] * r2 + s[0]]

j = jacobian(spin, [0.0, 0.0])
print([[round(v, 4) + 0.0 for v in row] for row in j])
for t in (0.0, 10.0, 50.0, 100.0):
    s = step_system(spin, [1.0, 0.0], t, max(1, int(t * 20))) if t > 0 else [1.0, 0.0]
    print(t, round(math.hypot(s[0], s[1]), 4), round(1 / math.sqrt(1 + 2 * t), 4))`,
  weight: modesDef + `
k = [[3.0, -1.0], [-1.0, 1.0]]
masses = [2.0, 1.0]
values, shapes = modes(k, masses)
print([round(v, 4) for v in values])
for shape in shapes:
    big = max(shape, key=abs)
    print([round(x / big, 4) + 0.0 for x in shape])
weighted = sum(m * p * q for m, p, q in zip(masses, shapes[0], shapes[1]))
plain = sum(p * q for p, q in zip(shapes[0], shapes[1]))
print(round(weighted, 6) + 0.0, round(plain, 4))
w, vecs = jacobi(k)
print([round(v, 4) for v in w], [[round(x, 4) for x in v] for v in vecs])`,
  molecule: modesDef + `
k = 1.0
masses = [16.0, 12.0, 16.0]
bonds = [[k, -k, 0.0], [-k, 2 * k, -k], [0.0, -k, k]]
values, shapes = modes(bonds, masses)
print([round(v, 6) + 0.0 for v in values])
for shape in shapes:
    big = max(shape, key=abs)
    print([round(x / big, 4) + 0.0 for x in shape])
print(round(math.sqrt(values[2] / values[1]), 4), round(math.sqrt(1 + 2 * masses[0] / masses[1]), 4))`
}

// ---- Chapters ----------------------------------------------------------------------------------------------------
const heading = id => sysReading[id].heading
const chapter = (id, transition, before, parts) => ({ id, title: heading(id), lesson: id, transition, before, parts, practice: sysPractice[id] })

const eigenChapter = chapter(sys.eigen,
  'The tanks showed that a coupled pair can hide independent motions. Before trusting that on a new matrix, check the simplest claim: that one exponential times a fixed vector solves the system.',
  'Recall matrix times vector, and that c′ = λc is solved by c₀e^{λt}.',
  [
    {
      id: 'ansatz-eigenpair', title: 'Check that e^{λt}v solves the system exactly when v is an eigenvector',
      prose: [
        'Differentiate x = e^{λt}v and you get λe^{λt}v. The system asks for Ax = e^{λt}Av. The two are equal for every t only when Av = λv, because e^{λt} is never 0. So eigenpairs are not an extra trick laid over the differential equation: they are exactly the exponential solutions that keep their shape.',
        'The program tests this numerically for the plate matrix. It differentiates each candidate by a central difference at t = 0.4, with a step of 10⁻⁶, and compares the slope with A times the candidate. A candidate built from a non-eigenvector would show two different rows.'
      ],
      math: ['x = e^{λt}v,   x′ = λ e^{λt} v,   Ax = e^{λt} A v   ⇒   A v = λ v'],
      example: { code: run.ansatz, observed: '-2.0 [-0.89866, -0.89866] [-0.89866, -0.89866]\n-5.0 [-1.35335, 0.67668] [-1.35335, 0.67668]', label: 'Compare the slope with A times the state' },
      questions: [['Show that (2, −1) is an eigenvector of [[−4, 2], [1, −3]], and find its eigenvalue.', 'A(2, −1) = (−8 − 2, 2 + 3) = (−10, 5) = −5(2, −1), so it is an eigenvector with λ = −5.'],
        ['Would e^{−2t}(1, 0) solve the plate system? Say why in one line.', 'No. A(1, 0) = (−4, 1) is not a multiple of (1, 0), so the slope −2e^{−2t}(1, 0) and the pull e^{−2t}(−4, 1) disagree in the second component.']],
      source: ode('systems of linear equations, eigenvalue method')
    },
    {
      id: 'fast-and-slow', title: 'See which mode survives, and what direction the state settles into',
      prose: [
        'Both plate modes decay, so the question is which one is still visible later. The fast mode with λ = −5 is weighted by e^{−5t} and the slow mode with λ = −2 by e^{−2t}, so their ratio shrinks like e^{−3t}. After a while the state is almost exactly along the slow eigenvector (1, 1), whatever the start, and the ratio x₂/x₁ tends to 1.',
        'The program prints both temperatures and their ratio at four times. The ratio starts at 0 (the large plate is cold), rises, and tends to 1 from below. A system where the slow mode is the one you want to measure, and the fast mode is a transient, needs that idea: wait for the fast part to disappear.'
      ],
      table: { caption: 'The two modes of the plate system', columns: ['Mode', 'Eigenvalue λ', 'Direction', 'Time to fall by a factor e'], rows: [['Slow, common cooling', '−2 per hour', '(1, 1)', '0.5 h'], ['Fast, difference draining', '−5 per hour', '(2, −1)', '0.2 h']] },
      example: { code: run.fastSlow, observed: '0.5 1.7735 0.95265 0.5372\n1.0 0.49604 0.42866 0.8642\n2.0 0.06135 0.0609 0.9926\n4.0 0.00112 0.00112 1.0', label: 'Watch the ratio settle to the slow direction' },
      questions: [['How long until the fast part of x₁ is below 1 % of the slow part?', 'The ratio of the two parts of x₁ is 2e^{−3t}. Setting 2e^{−3t} = 0.01 gives t = ln(200)/3 ≈ 1.77 h.'],
        ['What does x₂/x₁ approach, and why?', 'It approaches 1, the ratio of the components of the slow eigenvector (1, 1), because the fast part has died away.']],
      source: ode('real distinct eigenvalues, the phase plane picture')
    }
  ])

const complexChapter = chapter(sys.complex,
  'The eigenvalues of the tanks were real. Here the characteristic equation has no real root, and the same method turns into an oscillation inside an envelope. First write the second-order equation as a system.',
  'Recall the damped oscillator x″ + 2γx′ + ω₀²x = 0 and that the roots of λ² − Tλ + D = 0 come from the quadratic formula.',
  [
    {
      id: 'first-order-form', title: 'Write the oscillator as a system and read its eigenvalues from trace and determinant',
      prose: [
        'Keep the position and the velocity together in z = (x, v). Then x′ = v and v′ = −ω₀²x − 2γv, so z′ = [[0, 1], [−ω₀², −2γ]] z. The trace is −2γ and the determinant ω₀². The eigenvalues are −γ ± √(γ² − ω₀²), which is complex exactly when γ < ω₀.',
        'The program fixes ω₀² = 5 and tries three dampings. Light damping (0.5) and moderate damping (1) both give a spiral whose real part is −γ and whose turning rate is √(ω₀² − γ²). Heavy damping (3) passes the critical value √5 ≈ 2.236, and the two eigenvalues are real and negative: no turning at all.'
      ],
      math: ['z = (x, v),   z′ = [[0, 1], [−ω₀², −2γ]] z,   λ = −γ ± √(γ² − ω₀²)'],
      example: { code: run.firstOrder, observed: '0.5 spiral: decay -0.5 turn 2.1794\n1.0 spiral: decay -1.0 turn 2.0\n3.0 no turning: rates -5.0 -1.0', label: 'Read the eigenvalues for three dampings' },
      questions: [['Write x″ + 0.6x′ + 9x = 0 as a system and find the eigenvalues.', 'z′ = [[0, 1], [−9, −0.6]] z. The trace is −0.6 and the determinant 9, so λ = −0.3 ± i√(9 − 0.09) ≈ −0.3 ± 2.985i.'],
        ['For ω₀² = 5, below which damping γ does the system turn?', 'It turns when γ² < 5, that is γ < √5 ≈ 2.236.']],
      source: ode('second-order equations as first-order systems')
    },
    {
      id: 'spiral-envelope', title: 'Count the swings before the amplitude falls to 5 %',
      prose: [
        'The amplitude follows the envelope e^{at}, with a the real part of the eigenvalue. It falls to 5 % of its start at t = ln(20)/|a| ≈ 3/|a|. The motion turns once every 2π/ω. So the number of visible swings is about 3ω/(2π|a|), and it depends only on the ratio of the turning rate to the decay rate.',
        'The program takes ω = 2 and three decay rates and prints the time to 5 %, the number of periods in that time, and the factor by which the envelope shrinks over one period. A pointer or a suspension with a ratio near 1 does not even complete a swing before it settles; a ratio of 40 shows many.'
      ],
      example: { code: run.envelope, observed: '-1.0 2.996 0.954 0.0432\n-0.2 14.979 4.768 0.5335\n-0.05 59.915 19.071 0.8546', label: 'Count the periods before the envelope is below 5 %' },
      questions: [['For decay rate −1 and ω = 2, does the envelope fall below 5 % before one full period?', 'The time to 5 % is ln 20 ≈ 2.996 s and the period is π ≈ 3.14 s, so yes, only just.'],
        ['What factor does the amplitude shrink by from one peak to the next?', 'Peaks are one period 2π/ω apart, so the factor is e^{a·2π/ω}. For a = −1 and ω = 2 it is e^{−π} ≈ 0.043.']],
      source: waves('damped oscillations, quality factor')
    }
  ])

const expChapter = chapter(sys.expm,
  'Eigenvectors cannot solve a repeated eigenvalue with one eigenvector. The exponential of the matrix does not need them. First check that the series really is a solution, then see where a computer breaks it.',
  'Recall the series for eˣ and that matrices multiply without commuting in general.',
  [
    {
      id: 'series-and-flow', title: 'Check that the series for e^{At} solves the system and obeys the flow rule',
      prose: [
        'Differentiate the series term by term: d/dt (Aᵏtᵏ/k!) = A·Aᵏ⁻¹tᵏ⁻¹/(k − 1)!. So the derivative of e^{At} is A e^{At}, and z(t) = e^{At}z₀ solves z′ = Az with z(0) = z₀. For one matrix the exponentials at different times commute, so e^{A(s + t)} = e^{As}e^{At}: moving forward by t then by s is moving forward by s + t.',
        'The program uses A = [[−2, 1], [−1, 0]], whose only eigenvalue is −1. It computes the slope of e^{At} at t = 0.5 by a central difference, then A times e^{At}, then e^{0.3A}e^{0.2A}, and finally e^{0.5A} itself. The first two matrices agree, and so do the last two.'
      ],
      math: ['d/dt e^{At} = A e^{At},   e^{A(s + t)} = e^{As} e^{At}   (one matrix)'],
      example: { code: run.flow, observed: '[[-0.909796, 0.303265], [-0.303265, -0.303265]]\n[[-0.909796, 0.303265], [-0.303265, -0.303265]]\n[[0.303265, 0.303265], [-0.303265, 0.909796]]\n[[0.303265, 0.303265], [-0.303265, 0.909796]]', label: 'Check the derivative and the flow rule' },
      questions: [['Find e^{Nt} for N = [[0, 3], [0, 0]], and evaluate at t = 2.', 'N² = 0, so the series stops: e^{Nt} = I + tN = [[1, 3t], [0, 1]]. At t = 2 it is [[1, 6], [0, 1]].'],
        ['Why can e^{A+B} differ from e^{A}e^{B}?', 'The series for the product has the cross terms AB and BA in different places. They agree only when AB = BA.']],
      source: ode('the matrix exponential')
    },
    {
      id: 'cancellation-in-the-series', title: 'See the series fail for a large decaying exponent, and repair it by squaring',
      prose: [
        'For A = −2I the exact answer at t = 20 is e^{−40} ≈ 4 × 10⁻¹⁸. The series for e^{−40} has terms as large as 40⁴⁰/40! ≈ 10¹⁶ that cancel to something tiny. Double precision keeps about 16 digits, so the sum is wrong by about 1. A formula that is exact on paper can be useless on a computer.',
        'The repair is e^{At} = (e^{At/64})⁶⁴. The matrix At/64 is small, so the series converges without large terms, and six squarings give the 64th power. This is called scaling and squaring, and library routines use it. The program prints the first entry from the plain series and from the repaired one.'
      ],
      example: { code: run.cancellation, observed: '-7454992785190286.0\n4.2483542552915e-18', label: 'Compare the plain series with scaling and squaring' },
      questions: [['Why does the same series work for e^{−2}?', 'The largest term is 2²/2! = 2, and the sum is 0.135. Nothing huge cancels, so rounding errors stay near 10⁻¹⁶.'],
        ['How many squarings turn e^{At/64} into e^{At}?', 'Six, because 2⁶ = 64: each squaring doubles the time step.']],
      source: fnc('the matrix exponential and conditioning (section to check)')
    }
  ])

const planeChapter = chapter(sys.plane,
  'Two numbers, the trace and the determinant, decide the verdict. We list the regions on the trace–determinant plane first, and then ask how much to trust a verdict that sits on a boundary.',
  'Recall that the trace is the sum and the determinant the product of the eigenvalues, and the quadratic formula.',
  [
    {
      id: 'trace-det-plane', title: 'List the regions of the trace–determinant plane',
      prose: [
        'The plane has four regions that matter. Below D = 0 is a saddle. Above D = 0 and left of T = 0 the origin is stable: a node under the parabola T² = 4D and a spiral above it. Right of T = 0 it is unstable in the same two ways. The line T = 0 with D > 0 is the centre.',
        'The program builds a matrix [[0, 1], [−D, T]] for eight pairs and classifies each with exact comparisons. Because this matrix has trace T and determinant D, the verdict depends on the pair only; the other entries could be anything with that trace and determinant.'
      ],
      table: { caption: 'The regions of the trace–determinant plane', columns: ['Region', 'Eigenvalues', 'Name', 'Fate'], rows: [['D < 0', 'Real, opposite signs', 'Saddle', 'Unstable'], ['D > 0, T < 0, T² > 4D', 'Real, both negative', 'Stable node', 'Decays'], ['D > 0, T < 0, T² < 4D', 'Complex, real part T/2 < 0', 'Stable spiral', 'Decays and turns'], ['D > 0, T = 0', 'Pure imaginary', 'Centre', 'Closed orbits'], ['D > 0, T > 0', 'Positive real part', 'Unstable node or spiral', 'Grows']] },
      example: { code: run.planeMap, observed: '-3 2 stable node\n3 2 unstable node\n-1 3 stable spiral\n1 3 unstable spiral\n0 4 centre\n-6 5 stable node\n2 -3 saddle\n-2 1 stable degenerate node', label: 'Classify eight points of the plane' },
      questions: [['Classify x′ = [[1, −2], [3, −1]]x.', 'T = 0 and D = −1 + 6 = 5 > 0, so the eigenvalues are ±i√5: a centre.'],
        ['Classify [[−3, 2], [2, −3]], and find the eigenvalues.', 'T = −6, D = 5, and T² − 4D = 16 > 0, so it is a stable node with λ = (−6 ± 4)/2 = −1 and −5.']],
      source: ode('the trace-determinant plane')
    },
    {
      id: 'borderline-cases', title: 'Perturb a centre and watch it leave the boundary',
      prose: [
        'A centre needs the trace to be exactly 0. A friction of strength 0.02, or a tiny negative friction from a driving mechanism, moves T to ±0.02 and the orbit slowly spirals in or out. Over a long time that is the difference between a model that works and one that blows up.',
        'The program starts the oscillator x″ + εx′ + 4x = 0 at (1, 0) and integrates to t = 20 for ε = −0.02, 0 and 0.02. The classification changes with the sign of ε, and the size of the state at t = 20 follows: it shrinks by about e^{−0.2} for positive ε and grows by about e^{+0.2} for negative.'
      ],
      example: { code: run.borderline, observed: '-0.02 stable spiral 1.3359\n0.0 centre 1.6327\n0.02 unstable spiral 1.9966', label: 'Perturb the centre on either side' },
      questions: [['By what factor does the envelope change over t = 20 for ε = 0.02?', 'The real part of the eigenvalue is −ε/2 = −0.01, so the envelope shrinks by e^{−0.2} ≈ 0.82.'],
        ['Why can a computer never confirm that a system is a centre by solving it numerically?', 'Rounding moves the trace off 0 by about 10⁻¹⁶, which puts the system on one side. A centre is confirmed by a conserved quantity such as the energy, not by the shape of a numerical orbit.']],
      source: ode('borderline cases in the trace-determinant plane')
    }
  ])

const lineariseChapter = chapter(sys.linearise,
  'A nonlinear model has no eigenvalues, but its fixed points do. We practise building the matrix of partial derivatives, and then meet the case where the matrix gives the wrong verdict.',
  'Recall partial derivatives and that f(s* + u) ≈ f(s*) + J u for a small step u.',
  [
    {
      id: 'jacobian-by-hand', title: 'Build the Jacobian by hand and check it against differences',
      prose: [
        'The competition model x′ = x(1 − x − ay) and y′ = y(1 − y − bx) has a fixed point with both species present, at x* = (1 − a)/(1 − ab) and y* = (1 − b)/(1 − ab). At that point the brackets vanish, so the Jacobian simplifies to [[−x*, −ax*], [−by*, −y*]]: each derivative of the form x·∂(bracket)/∂x loses the bracket term because the bracket is 0.',
        'The program takes a = 0.5 and b = 0.4, finds the fixed point, confirms that the right-hand side is 0 there, and compares the numerical Jacobian (central differences) with the hand-simplified one. The trace is negative and the determinant positive, so the point is stable.'
      ],
      math: ['J = [[1 − 2x − ay, −ax], [−by, 1 − 2y − bx]]   →   [[−x*, −a x*], [−b y*, −y*]]  at the fixed point'],
      example: { code: run.jacobian, observed: '0.625 0.75 [0.0, 0.0]\n[[-0.625, -0.3125], [-0.3, -0.75]]\n[[-0.625, -0.3125], [-0.3, -0.75]]\n-1.375 0.375', label: 'Compare the numerical and hand Jacobians' },
      questions: [['Linearise θ′ = ω, ω′ = −4 sin θ at θ = π and classify the point.', 'J = [[0, 1], [−4 cos π, 0]] = [[0, 1], [4, 0]]. D = −4 < 0, so it is a saddle: the inverted pendulum.'],
        ['What are the eigenvalues of the Jacobian at the origin of the competition model?', 'J = [[1, 0], [0, 1]], so both eigenvalues are 1: an unstable node. Either species grows when it is rare.']],
      source: ode('linearisation near critical points')
    },
    {
      id: 'where-linearisation-fails', title: 'Meet a fixed point where the matrix says centre but the system spirals in',
      prose: [
        'For x′ = −x r² − y, y′ = −y r² + x, with r² = x² + y², the Jacobian at the origin is [[0, −1], [1, 0]]: a centre. The cubic terms, which the matrix ignores, pull the radius inward, with r′ = −r³. Solving gives r = r₀/√(1 + 2r₀²t), a slow decay like t^{−1/2}, not an exponential, which is why the linear theory cannot see it.',
        'The program checks the Jacobian, then integrates from (1, 0) and compares the radius with the formula at four times. A matrix with a zero real part for its eigenvalues is a borderline case: the nonlinear terms decide, so the verdict needs more than the matrix.'
      ],
      example: { code: run.fails, observed: '[[0.0, -1.0], [1.0, 0.0]]\n0.0 1.0 1.0\n10.0 0.2182 0.2182\n50.0 0.0995 0.0995\n100.0 0.0705 0.0705', label: 'Compare the true radius with the linear prediction of no change' },
      questions: [['Why is the real part of each eigenvalue being zero the warning sign?', 'A small nonlinear term can move the real part of the effective growth rate to either side of 0, and the matrix has no information about which side.'],
        ['Which verdicts of a Jacobian can be trusted for the nonlinear system?', 'A saddle, and a node or spiral whose eigenvalues have real parts away from 0. These persist under small nonlinear changes, so stable or unstable is preserved.']],
      source: ode('nonlinear systems, almost linear systems')
    }
  ])

const modesChapter = chapter(sys.modes,
  'For equal masses the mode shapes were perpendicular in the plain sense. With different masses the plain test fails, and a mass-weighted one takes over. First see the change, then apply it to a molecule.',
  'Recall that a symmetric matrix has perpendicular eigenvectors, and the Jacobi routine from the linear algebra tranche.',
  [
    {
      id: 'mass-weighted-product', title: 'Check that the mode shapes are perpendicular for the mass-weighted product',
      prose: [
        'Take K = [[3, −1], [−1, 1]] and masses (2, 1). The modes satisfy Kφ = λMφ with M = diag(2, 1), which gives λ = 2 with φ = (1, −1) and λ = 0.5 with φ = (1, 2). The plain dot product of the two shapes is 1 − 2 = −1, not zero. The mass-weighted product φ₁ᵀMφ₂ = 2·1·1 + 1·(−1)(2) is 0.',
        'The program computes the modes by the symmetric reduction, with the plain Jacobi eigenvectors of K printed for contrast. The eigenvectors of K alone are perpendicular, but they are not the modes: they ignore the masses.'
      ],
      math: ['φᵢᵀ M φⱼ = 0 (i ≠ j),   φᵢᵀ K φⱼ = 0 (i ≠ j),   S = M^{−1/2} K M^{−1/2}'],
      example: { code: run.weight, observed: '[0.5, 2.0]\n[0.5, 1.0]\n[1.0, -1.0]\n0.0 0.2357\n[0.5858, 3.4142] [[0.3827, 0.9239], [-0.9239, 0.3827]]', label: 'Compare the two products for the two shapes' },
      questions: [['Check by multiplying that φ = (1, 2) satisfies Kφ = 0.5Mφ.', 'Kφ = (3 − 2, −1 + 2) = (1, 1), and 0.5Mφ = 0.5(2, 2) = (1, 1).'],
        ['Why do the eigenvectors of K alone fail to give the modes when the masses differ?', 'They solve Kφ = λφ, which is the equation for equal masses. The motion needs Kφ = λMφ, so the mass enters the eigenproblem.']],
      source: waves('coupled oscillators and normal modes')
    },
    {
      id: 'free-molecule', title: 'Find the modes of a linear triatomic molecule, including the motion with no restoring force',
      prose: [
        'A chain of an oxygen, a carbon and an oxygen joined by two equal bonds is the simplest model of carbon dioxide. With no walls, K = k[[1, −1, 0], [−1, 2, −1], [0, −1, 1]] has a zero eigenvalue: all three atoms shift together, a translation, with no force. That mode has ω = 0 and belongs to no spring.',
        'The other two modes have the carbon fixed (the symmetric stretch, ω² = k/m_O) and the carbon moving against the oxygens (the asymmetric stretch, ω² = (k/m_O)(1 + 2m_O/m_C)). The program takes the masses 16, 12, 16 and a bond constant 1, finds all three, and checks the ratio of the two frequencies against √(1 + 2m_O/m_C).'
      ],
      example: { code: run.molecule, observed: '[0.0, 0.0625, 0.229167]\n[1.0, 1.0, 1.0]\n[1.0, 0.0, -1.0]\n[-0.375, 1.0, -0.375]\n1.9149 1.9149', label: 'Find the three modes of the chain' },
      questions: [['What does the zero eigenvalue mean physically?', 'A shape with no restoring force: the whole molecule moves rigidly. It is a translation, and it is a mode with ω = 0.'],
        ['Which of the two stretching frequencies is larger, and by what factor?', 'The asymmetric stretch is larger, by √(1 + 2·16/12) = √(11/3) ≈ 1.915, because the light carbon is shaken against two heavy atoms.']],
      source: waves('normal modes of a molecule (unit to check locally)')
    }
  ])

// ---- Practice -----------------------------------------------------------------------------------------------------
const sq = Math.sqrt
// Eigenpairs of a real 2 × 2 matrix with distinct real eigenvalues and a nonzero upper-right entry.
function eigPairs(a) {
  const [[p, q], [r, s]] = a, tr = p + s, det = p * s - q * r, d = sq(tr * tr / 4 - det)
  return [tr / 2 - d, tr / 2 + d].map(lam => ({ lam, v: [q, lam - p] }))
}
const coefficients = (pairs, x0) => {
  const [{ v: v1 }, { v: v2 }] = pairs, w = v1[0] * v2[1] - v2[0] * v1[1]
  return [(x0[0] * v2[1] - v2[0] * x0[1]) / w, (v1[0] * x0[1] - x0[0] * v1[1]) / w]
}
const plateSecond = (a, x0, t) => {
  const pairs = eigPairs(a), c = coefficients(pairs, x0)
  return pairs.reduce((sum, { lam, v }, k) => sum + c[k] * Math.exp(lam * t) * v[1], 0)
}
const unit = v => v.map(x => x / Math.hypot(...v))

export const platePractice = judged(sysPractice[sys.eigen], sys.eigen, 'Predict the temperature of the large plate',
  'Two plates exchange heat: the excess temperatures x = (x₁, x₂), in kelvin above the room, obey x′ = Ax for a 2 × 2 matrix a with real, distinct eigenvalues and a nonzero upper-right entry. Implement plate_temperature(a, x0, t): return the excess temperature x₂ of the second plate after t hours, starting from x0. Find the eigenpairs, solve for the coefficients, and add the modes.',
  'import math\n\ndef plate_temperature(a, x0, t):\n    pass',
  [
    'import math',
    '',
    'def plate_temperature(a, x0, t):',
    '    (p, q), (r, s) = a',
    '    tr, det = p + s, p * s - q * r',
    '    d = math.sqrt(tr * tr / 4 - det)',
    '    l1, l2 = tr / 2 - d, tr / 2 + d',
    '    v1, v2 = [q, l1 - p], [q, l2 - p]',
    '    w = v1[0] * v2[1] - v2[0] * v1[1]',
    '    c1 = (x0[0] * v2[1] - v2[0] * x0[1]) / w',
    '    c2 = (v1[0] * x0[1] - x0[0] * v1[1]) / w',
    '    return c1 * math.exp(l1 * t) * v1[1] + c2 * math.exp(l2 * t) * v2[1]'
  ].join('\n'),
  symbolicProblem({
    fn: 'plate_temperature', label: 'temperature of the second plate', reference: plateSecond,
    points: [
      [[[-4, 2], [1, -3]], [10, 0.5], 0.45],
      [[[-3, 1], [2, -4]], [4, 1.5], 0.3],
      [[[-1, 3], [0.5, -2]], [2.5, -0.5], 0.8],
      [[[-5, 1], [4, -2]], [3, 7], 0.2]
    ],
    others: {
      'dot-coordinates': (a, x0, t) => {
        const pairs = eigPairs(a)
        return pairs.reduce((sum, { lam, v }) => sum + (unit(v)[0] * x0[0] + unit(v)[1] * x0[1]) * Math.exp(lam * t) * unit(v)[1], 0)
      },
      'entrywise-exp': (a, x0, t) => Math.exp(t * a[1][0]) * x0[0] + Math.exp(t * a[1][1]) * x0[1],
      'swapped-modes': (a, x0, t) => {
        const pairs = eigPairs(a), c = coefficients(pairs, x0)
        return c[0] * Math.exp(pairs[1].lam * t) * pairs[0].v[1] + c[1] * Math.exp(pairs[0].lam * t) * pairs[1].v[1]
      },
      'decoupled-plate': (a, x0, t) => x0[1] * Math.exp(a[1][1] * t)
    },
    messages: {
      'dot-coordinates': 'You read the coefficients as dot products with the eigenvectors. That is valid only when the eigenvectors are perpendicular, which these are not. Solve c₁v₁ + c₂v₂ = x0 as a linear system.',
      'entrywise-exp': 'You exponentiated the matrix entry by entry. The exponential of a matrix is not the exponential of its entries: use the eigenpairs.',
      'swapped-modes': 'Each coefficient multiplies its own eigenvector and its own exponential. You paired a vector with the other mode’s eigenvalue.',
      'decoupled-plate': 'You treated the second plate as if it did not feel the first. The coupling term in the first column of the matrix is what warms it.'
    }
  }),
  ['The first row of (A − λI)v = 0 gives v = (q, λ − p) for the eigenvalue λ. Find both eigenvalues from the trace and the determinant.', 'Solve c₁v₁ + c₂v₂ = x0 for the two coefficients (Cramer’s rule), then add c_k e^{λₖt} v_k and return the second component.'],
  'Eigenvectors decouple a linear system only after the coefficients are found by solving, not by projecting, unless the matrix is symmetric. The time dependence belongs to the eigenvalue, and the shape to its own eigenvector.',
  ['The small plate starts hot and feeds heat into the large one.', 'A stiffer coupling than before: the plates equalise faster.', 'A short time: the large plate warms to a few kelvin.', 'A strong coupling out of the large plate and a hot large plate at the start.'])

const spiral = (omega0Sq, gamma, x0, v0, t) => {
  const w = sq(omega0Sq - gamma * gamma)
  return Math.exp(-gamma * t) * (x0 * Math.cos(w * t) + (v0 + gamma * x0) / w * Math.sin(w * t))
}
export const spiralPractice = judged(sysPractice[sys.complex], sys.complex, 'Find where a damped oscillator is',
  'A damped oscillator obeys x″ + 2γx′ + ω₀²x = 0 with γ < ω₀. Implement spiral_position(omega0_sq, gamma, x0, v0, t): return the position x(t) for the start x(0) = x0 and x′(0) = v0. Write the problem as a first-order system, find the eigenvalues −γ ± iω, and fit both starting conditions.',
  'import math\n\ndef spiral_position(omega0_sq, gamma, x0, v0, t):\n    pass',
  'import math\n\ndef spiral_position(omega0_sq, gamma, x0, v0, t):\n    omega = math.sqrt(omega0_sq - gamma * gamma)\n    return math.exp(-gamma * t) * (x0 * math.cos(omega * t) + (v0 + gamma * x0) / omega * math.sin(omega * t))',
  symbolicProblem({
    fn: 'spiral_position', label: 'position of the damped oscillator', reference: spiral,
    points: [[5, 1, 0.8, 0.3, 0.7], [9, 0.5, 1.5, -0.6, 1.3], [4, 0.3, -0.7, 1.1, 2.1], [16, 2, 0.9, 0.4, 0.45]],
    others: {
      'undamped-frequency': (w2, g, x0, v0, t) => Math.exp(-g * t) * (x0 * Math.cos(sq(w2) * t) + (v0 + g * x0) / sq(w2) * Math.sin(sq(w2) * t)),
      'no-envelope': (w2, g, x0, v0, t) => x0 * Math.cos(sq(w2 - g * g) * t) + (v0 + g * x0) / sq(w2 - g * g) * Math.sin(sq(w2 - g * g) * t),
      'forgot-gamma-shift': (w2, g, x0, v0, t) => Math.exp(-g * t) * (x0 * Math.cos(sq(w2 - g * g) * t) + v0 / sq(w2 - g * g) * Math.sin(sq(w2 - g * g) * t)),
      'double-decay': (w2, g, x0, v0, t) => Math.exp(-2 * g * t) * (x0 * Math.cos(sq(w2 - g * g) * t) + (v0 + g * x0) / sq(w2 - g * g) * Math.sin(sq(w2 - g * g) * t))
    },
    messages: {
      'undamped-frequency': 'You turned at the undamped frequency √ω₀². Damping slows the turn to √(ω₀² − γ²), which is the imaginary part of the eigenvalue.',
      'no-envelope': 'You left out the decay e^{−γt}. The real part of the eigenvalue is the envelope.',
      'forgot-gamma-shift': 'The sine coefficient is not v₀/ω. Fit x′(0) = v₀ too: the derivative of the envelope adds a term, giving (v₀ + γx₀)/ω.',
      'double-decay': 'The decay rate is γ, not 2γ. The 2 belongs to the coefficient of x′ in the equation, and the eigenvalue has real part −γ.'
    }
  }),
  ['With z = (x, v) the matrix is [[0, 1], [−ω₀², −2γ]]. Its eigenvalues are −γ ± iω with ω = √(ω₀² − γ²).', 'Write x = e^{−γt}(A cos ωt + B sin ωt). Then A = x₀, and matching x′(0) = v₀ gives B.'],
  'A complex pair is one real motion, not two. The real part is the envelope, the imaginary part is the turning rate, and the two starting conditions fix the amplitudes of the cosine and the sine.',
  ['Light damping from a pull of 0.8.', 'A weak spring with weaker damping and a push inward.', 'A longer time: the envelope has shrunk several times.', 'Heavy damping: the turn is slow.'])

const expSeries = (a, t, x0) => {
  const n = a.length
  let term = x0.slice(), total = x0.slice()
  for (let k = 1; k < 80; k++) {
    term = a.map((row, i) => row.reduce((sum, v, j) => sum + v * term[j], 0) * t / k)
    total = total.map((v, i) => v + term[i])
  }
  return total
}
const propagateCases = [
  [[[-2, 1], [-1, 0]], [1.5, -0.5], 0.7],
  [[[0, 1], [-5, -2]], [1.0, 0.25], 1.3],
  [[[-4, 2], [1, -3]], [10, 0.5], 0.45],
  [[[0, 1, 0], [0, 0, 1], [0, 0, 0]], [0.3, -0.4, 0.6], 0.8],
  [[[0, 3], [-3, 0]], [1, 0.5], 2.2],
  [[[-2, 1], [-1, 0]], [2.5, 1.5], 5.0]
]
const propagateLabels = ['A repeated eigenvalue with one eigenvector', 'A complex pair', 'Two real eigenvalues', 'A nilpotent matrix in three variables', 'A pure rotation', 'A repeated eigenvalue at a long time']
export const propagatePractice = plain(codingTask(sysPractice[sys.expm], skill, sys.expm, 'independent', 'Propagate a linear system without diagonalising',
  'Implement propagate(a, x0, t): return the state e^{At}x₀ of z′ = Az as a list, for a square matrix a given as a list of rows. Sum the series I + At + (At)²/2! + … by multiplying the current term by A and dividing by k, until the terms are negligible. It must work for repeated eigenvalues, because it never looks at eigenvalues.',
  'def propagate(a, x0, t):\n    pass',
  [
    'def propagate(a, x0, t):',
    '    n = len(x0)',
    '    term = list(x0)',
    '    total = list(x0)',
    '    for k in range(1, 80):',
    '        term = [sum(a[i][j] * term[j] for j in range(n)) * t / k for i in range(n)]',
    '        total = [total[i] + term[i] for i in range(n)]',
    '    return total'
  ].join('\n'),
  propagateCases.map(([a, x0, t], i) => ['propagate', [a, x0, t], expSeries(a, t, x0), propagateLabels[i],
    ['Defective: N = A + I has N² = 0, so e^{At} = e^{−t}(I + tN). The series sees this without any eigenvectors.', 'The oscillator matrix has eigenvalues −1 ± 2i. The series needs no complex numbers.', 'Real distinct eigenvalues −2 and −5: any method should agree.', 'A³ = 0, so the series stops after the t²/2 term.', 'A rotation generator: the state turns by 3t radians and keeps its length.', 'At t = 5 the series has terms of size about 10⁴, so keep enough terms (80 is plenty) and multiply term by term.'][i]]),
  ['Keep a vector term = A^k x₀ tᵏ/k! and update it each step: multiply by A and by t/k.', 'Add each term to a running total. The series converges for every square matrix, so eighty terms suffice for the sizes here.'],
  'The series needs no eigenvectors, so it solves the cases diagonalisation cannot. Its limits are numerical: large decaying exponents need scaling and squaring.'))

const regionOf = a => {
  const trace = a[0][0] + a[1][1], det = a[0][0] * a[1][1] - a[0][1] * a[1][0], disc = trace * trace - 4 * det
  if (det < 0) return 'saddle'
  if (det === 0) return 'line of equilibria'
  if (trace === 0) return 'centre'
  return (trace < 0 ? 'stable ' : 'unstable ') + (disc > 0 ? 'node' : disc < 0 ? 'spiral' : 'degenerate node')
}
const classifyMatrices = [[[0, 1], [-5, -2]], [[0, 1], [-5, -6]], [[0, 1], [-4, 0]], [[0, 1], [4, 0]], [[0, 1], [-1, -2]], [[2, -1], [4, 2]], [[1, 2], [2, 4]], [[2, 1], [1, 3]], [[1, 2], [3, 2]]]
const classifyHints = ['Trace −2, determinant 5, and T² − 4D < 0: a spiral.', 'Trace −6, determinant 5, T² − 4D = 16 > 0: two real negative eigenvalues.', 'Trace 0, determinant 4 > 0: purely imaginary eigenvalues.', 'Determinant −4 < 0: eigenvalues of opposite sign. This is the inverted pendulum.', 'Trace −2, determinant 1: T² = 4D, on the parabola.', 'Trace 4, determinant 8, T² − 4D < 0 with a positive real part.', 'Determinant 0: one eigenvalue is 0, so there is a whole line of fixed points.', 'Trace 5, determinant 5, T² − 4D = 5 > 0: both real and positive.', 'Determinant −4: a saddle even though the trace is positive.']
export const classifyPractice = plain(codingTask(sysPractice[sys.plane], skill, sys.plane, 'independent', 'Classify the fixed point of a linear system',
  'Implement classify_fixed_point(a): for a 2 × 2 matrix a given as a list of rows, return one of the strings "saddle", "centre", "line of equilibria", or "stable"/"unstable" followed by " node", " spiral" or " degenerate node" (on the parabola T² = 4D). Use only the trace and the determinant. Check the determinant first.',
  'def classify_fixed_point(a):\n    pass',
  [
    'def classify_fixed_point(a):',
    '    trace = a[0][0] + a[1][1]',
    '    det = a[0][0] * a[1][1] - a[0][1] * a[1][0]',
    '    if det < 0:',
    '        return "saddle"',
    '    if det == 0:',
    '        return "line of equilibria"',
    '    if trace == 0:',
    '        return "centre"',
    '    disc = trace * trace - 4 * det',
    '    kind = "node" if disc > 0 else "spiral" if disc < 0 else "degenerate node"',
    '    return ("stable " if trace < 0 else "unstable ") + kind'
  ].join('\n'),
  classifyMatrices.map((a, i) => ['classify_fixed_point', [a], regionOf(a), 'Case ' + (i + 1), classifyHints[i]]),
  ['A negative determinant is a saddle whatever the trace is, so test it first.', 'Then the sign of the trace gives stable or unstable, and the sign of T² − 4D gives node or spiral.'],
  'The two numbers T and D carry the whole verdict. The order of the tests matters: the determinant first, then the borderline T = 0, then the parabola.'))

const coexist = (a, b) => {
  const x = (1 - a) / (1 - a * b), y = (1 - b) / (1 - a * b)
  const j = [[1 - 2 * x - a * y, -a * x], [-b * y, 1 - 2 * y - b * x]], tr = j[0][0] + j[1][1], det = j[0][0] * j[1][1] - j[0][1] * j[1][0]
  return [x, y, tr, det]
}
const growth = (a, b) => { const [, , tr, det] = coexist(a, b); return tr / 2 + sq(Math.max(tr * tr / 4 - det, 0)) }
export const coexistencePractice = judged(sysPractice[sys.linearise], sys.linearise, 'Test a coexistence point by linearising',
  'Two species obey x′ = x(1 − x − ay) and y′ = y(1 − y − bx) with a, b > 0 and ab ≠ 1. Implement coexistence_growth(a, b): find the fixed point with both x and y positive, build the Jacobian there, and return the larger eigenvalue (it is real). A negative value means small departures decay and the species coexist; a positive value means the point is a saddle.',
  'import math\n\ndef coexistence_growth(a, b):\n    pass',
  [
    'import math',
    '',
    'def coexistence_growth(a, b):',
    '    x = (1 - a) / (1 - a * b)',
    '    y = (1 - b) / (1 - a * b)',
    '    j11, j12 = 1 - 2 * x - a * y, -a * x',
    '    j21, j22 = -b * y, 1 - 2 * y - b * x',
    '    trace = j11 + j22',
    '    det = j11 * j22 - j12 * j21',
    '    return trace / 2 + math.sqrt(max(trace * trace / 4 - det, 0.0))'
  ].join('\n'),
  symbolicProblem({
    fn: 'coexistence_growth', label: 'largest eigenvalue at the coexistence point', reference: growth,
    points: [[0.5, 0.4], [1.5, 1.2], [0.3, 0.6], [0.8, 0.9], [2.0, 1.6]],
    others: {
      'origin-growth': () => 1.1,
      'diagonal-only': (a, b) => { const [x, y] = coexist(a, b); return Math.max(-x, -y) },
      'single-species': (a, b) => Math.max(-1, 1 - b),
      'trace-only': (a, b) => coexist(a, b)[2]
    },
    messages: {
      'origin-growth': 'That is the growth rate of a rare species near the origin. The question is about the point where both species are present.',
      'diagonal-only': 'You used the diagonal entries of the Jacobian as eigenvalues. The off-diagonal entries −ax and −by couple the species and shift the eigenvalues.',
      'single-species': 'That is the point where only one species is present. Find the point with both x and y positive.',
      'trace-only': 'The trace is the sum of the two eigenvalues. Return the larger of the two, which also needs the determinant.'
    }
  }),
  ['At the fixed point 1 − x − ay = 0 and 1 − y − bx = 0, so x* = (1 − a)/(1 − ab) and y* = (1 − b)/(1 − ab).', 'The Jacobian is [[1 − 2x − ay, −ax], [−by, 1 − 2y − bx]]. Use its trace and determinant in the quadratic formula.'],
  'The linearisation settles stability, and its eigenvalue sign is the test. Whether the species coexist depends on ab, the product of the competition strengths, through the sign of the determinant.',
  ['Weak competition: the coexistence point is stable.', 'Strong competition: the determinant is negative and the point is a saddle.', 'Weak and unequal competition.', 'Competition just below the borderline ab = 1.', 'Strong competition with unequal strengths.'])

const chains = [
  [[1, 2, 1], [1, 1, 1, 1]], [[2, 1, 3], [4, 2, 3, 1]], [[1.5, 0.5], [2, 1, 3]], [[1, 1, 2, 0.5], [1.5, 1, 2, 1, 0.5]]
]
const chainSolution = body => [
  'import math',
  jacobiDef.replace(/^import math\n/, ''),
  'def chain_modes(masses, springs):',
  '    n = len(masses)',
  '    k = [[0.0] * n for _ in range(n)]',
  '    for i in range(n):',
  '        k[i][i] = springs[i] + springs[i + 1]',
  '        if i + 1 < n:',
  '            k[i][i + 1] = k[i + 1][i] = -springs[i + 1]',
  '    root = [math.sqrt(m) for m in masses]',
  '    sym = [[k[i][j] / (root[i] * root[j]) for j in range(n)] for i in range(n)]',
  '    values, vectors = jacobi(sym)',
  '    return values, [[y[i] / root[i] for i in range(n)] for y in vectors]',
  '',
  ...body
].join('\n')

export const slowestModePractice = judged(sysPractice[sys.modes], sys.modes, 'Find the slowest normal mode of a chain of masses',
  'A chain of n masses sits between two walls. The list springs has n + 1 stiffnesses: springs[0] joins the first mass to the left wall, springs[i] joins mass i − 1 to mass i, and springs[n] joins the last mass to the right wall. Implement slowest_mode(masses, springs): return the displacement pattern φ of the mode with the lowest frequency, as a list of n numbers. The scale and the sign do not matter. Build K and M, solve Kφ = λMφ through the symmetric matrix M^(−1/2) K M^(−1/2), and convert its eigenvector back to displacements.',
  'import math\n\ndef slowest_mode(masses, springs):\n    pass',
  chainSolution(['def slowest_mode(masses, springs):', '    values, shapes = chain_modes(masses, springs)', '    return shapes[0]']),
  symbolicProblem({
    fn: 'slowest_mode', mode: 'direction', label: 'displacement pattern of the slowest mode',
    reference: (m, k) => chainModes(m, k).shapes[0],
    points: chains,
    others: {
      'ignore-masses': (m, k) => chainModes(m, k, false).shapes[0],
      'scaled-coordinates': (m, k) => chainModes(m, k).plain[0],
      'fastest-mode': (m, k) => chainModes(m, k).shapes.at(-1)
    },
    messages: {
      'ignore-masses': 'You solved Kφ = λφ and left the masses out. The equation of motion is Mφ″ = −Kφ, so the eigenproblem is Kφ = λMφ.',
      'scaled-coordinates': 'That is the eigenvector y of the symmetric matrix M^(−1/2) K M^(−1/2). It is in scaled coordinates y = M^(1/2)φ: divide each entry by √m to get the displacements.',
      'fastest-mode': 'That is the mode with the largest eigenvalue, the fastest. The slowest has the smallest eigenvalue.'
    }
  }),
  ['Build K with springs[i] + springs[i + 1] on the diagonal and −springs[i + 1] next to it. Then S = K entry divided by √(mᵢmⱼ).', 'Take the eigenvector y of S with the smallest eigenvalue, and return φᵢ = yᵢ/√mᵢ.'],
  'Equal masses make the eigenvectors of K the modes. Unequal masses need the mass-weighted problem, and the shapes are perpendicular only for the mass-weighted product, so converting back to displacements is part of the answer.',
  ['Three masses, the middle one heavier.', 'Different springs and masses throughout.', 'Two masses, the second light.', 'Four masses of mixed sizes.'])

export const modeFrequencyPractice = judged('math-book-de-mode-frequency', sys.modes, 'Find a normal-mode frequency of a chain',
  'Use the same chain: n masses between two walls, with the list springs of n + 1 stiffnesses. Implement mode_frequency(masses, springs, index): return the angular frequency ω, in rad/s, of the mode with the given index when the modes are sorted from the lowest frequency (index 0) upward. Remember that λ = ω² for Kφ = λMφ.',
  'import math\n\ndef mode_frequency(masses, springs, index):\n    pass',
  chainSolution(['def mode_frequency(masses, springs, index):', '    values, shapes = chain_modes(masses, springs)', '    return math.sqrt(values[index])']),
  symbolicProblem({
    fn: 'mode_frequency', label: 'angular frequency of the mode',
    reference: (m, k, i) => sq(chainModes(m, k).values[i]),
    points: [[[1, 2, 1], [1, 1, 1, 1], 0], [[1, 2, 1], [1, 1, 1, 1], 2], [[2, 1, 3], [4, 2, 3, 1], 1], [[1.5, 0.5], [2, 1, 3], 1], [[1, 1, 2, 0.5], [1.5, 1, 2, 1, 0.5], 3]],
    others: {
      'forgot-sqrt': (m, k, i) => chainModes(m, k).values[i],
      'ignore-masses': (m, k, i) => sq(chainModes(m, k, false).values[i]),
      'next-mode': (m, k, i) => sq(chainModes(m, k).values[(i + 1) % m.length])
    },
    messages: {
      'forgot-sqrt': 'You returned λ = ω². Take the square root to get the angular frequency.',
      'ignore-masses': 'You left the masses out of the eigenproblem. Solve Kφ = λMφ through M^(−1/2) K M^(−1/2).',
      'next-mode': 'That is the frequency of a neighbouring mode. Check that you start counting at 0 from the lowest.'
    }
  }),
  ['Reuse the mass-weighted reduction from the slowest-mode task, and sort the eigenvalues in ascending order.', 'The frequency is the square root of the eigenvalue at the given position.'],
  'The eigenvalue of the generalised problem is ω², so a frequency needs one more step, the square root. Mass changes the answer through the weighting, not through a rescaling of the result.',
  ['The symmetric three-mass chain, lowest mode.', 'The same chain, highest mode.', 'Unequal masses and springs, a middle mode.', 'Two masses, the upper mode.', 'Four masses, the highest mode.'])

export const systemsBook = {
  chapters: [eigenChapter, complexChapter, expChapter, planeChapter, lineariseChapter, modesChapter].map(c => expandChapter(c, systemsCases[c.id])),
  practice: [platePractice, spiralPractice, propagatePractice, classifyPractice, coexistencePractice, slowestModePractice, modeFrequencyPractice]
}
