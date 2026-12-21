import { mathBlock } from './math-linear.mjs'

// Mathematics for physics, tranche M1, lessons 5 to 7: first-order ODEs, partial derivatives and the gradient,
// and line integrals along a path. Sources: OpenStax Calculus vols. 2 and 3, MIT 8.01SC. Prose is our own.
export const firstOrderOde = 'mp-calc-first-order-ode'
export const gradient = 'mp-calc-gradient'
export const lineIntegral = 'mp-calc-line-integral'

const dragCode = [
  'import math',
  '',
  'g, m, b = 9.8, 2.0, 0.5',
  'tau = m / b',
  'vt = m * g / b',
  '',
  'def exact(t):',
  '    return vt * (1 - math.exp(-t / tau))',
  '',
  'def euler(t_end, dt):',
  '    v = 0.0',
  '    for _ in range(round(t_end / dt)):',
  '        v += (g - b / m * v) * dt',
  '    return v',
  '',
  'print(vt, tau)',
  'for dt in [0.4, 0.2, 0.1, 0.05]:',
  '    print(dt, round(euler(8.0, dt), 4), round(exact(8.0), 4))'
].join('\n')

const sensorCode = [
  'import math',
  '',
  'half_life = 12.0',
  'tau = half_life / math.log(2)',
  'exact = 8 * 0.5 ** (36 / half_life)',
  'print("dt (s)   Euler   exact")',
  'for dt in [36, 12, 3, 1]:',
  '    gap = 8.0',
  '    for _ in range(36 // dt):',
  '        gap -= dt * gap / tau',
  '    print(f"{dt:6} {gap:7.3f} {exact:7.3f}")'
].join('\n')

const residualCode = [
  'import math',
  '',
  'g, tau = 9.8, 4.0',
  'vt = g * tau',
  '',
  'def good(t):',
  '    return vt * (1 - math.exp(-t / tau))',
  '',
  'def bad(t):',
  '    return vt * (1 - math.exp(-t * tau))',
  '',
  'def residual(v, t, h=1e-5):',
  '    slope = (v(t + h) - v(t - h)) / (2 * h)',
  '    return slope - (g - v(t) / tau)',
  '',
  'for t in [0.5, 2.0, 6.0]:',
  '    print(t, round(abs(residual(good, t)), 6), round(abs(residual(bad, t)), 3))'
].join('\n')

const quadraticCode = [
  'import math',
  '',
  'g, m, c = 9.8, 2.0, 0.1',
  'vt = math.sqrt(m * g / c)',
  '',
  'def exact(t):',
  '    return vt * math.tanh(g * t / vt)',
  '',
  'def euler(t_end, dt):',
  '    v = 0.0',
  '    for _ in range(round(t_end / dt)):',
  '        v += (g - c / m * v * v) * dt',
  '    return v',
  '',
  'print(round(vt, 3))',
  'for t in [1.0, 3.0, 10.0]:',
  '    print(t, round(euler(t, 0.001), 3), round(exact(t), 3))'
].join('\n')

const gradCode = [
  'def U(x, y):',
  '    return 2 * x ** 2 + x * y + y ** 2',
  '',
  'def partial_x(f, x, y, h=1e-5):',
  '    return (f(x + h, y) - f(x - h, y)) / (2 * h)',
  '',
  'def partial_y(f, x, y, h=1e-5):',
  '    return (f(x, y + h) - f(x, y - h)) / (2 * h)',
  '',
  'for x, y in [(1.0, 1.0), (1.0, -2.0), (0.0, 0.5)]:',
  '    gx, gy = partial_x(U, x, y), partial_y(U, x, y)',
  '    print((x, y), round(gx, 5), round(gy, 5), 4 * x + y, x + 2 * y)'
].join('\n')

const steepestCode = [
  'import math',
  '',
  'def U(x, y):',
  '    return 2 * x ** 2 + x * y + y ** 2',
  '',
  'grad = (5.0, 3.0)',
  'h = 1e-6',
  'best = (-1.0, 0)',
  'for k in range(360):',
  '    a = math.radians(k)',
  '    ux, uy = math.cos(a), math.sin(a)',
  '    rate = (U(1 + h * ux, 1 + h * uy) - U(1 - h * ux, 1 - h * uy)) / (2 * h)',
  '    if rate > best[0]:',
  '        best = (rate, k)',
  'print(round(best[0], 3), best[1])',
  'print(round(math.hypot(*grad), 3), round(math.degrees(math.atan2(grad[1], grad[0])), 1))'
].join('\n')

const cornerCode = [
  'def f(x, y):',
  '    if x == 0 and y == 0:',
  '        return 0.0',
  '    return x * y / (x * x + y * y)',
  '',
  'for t in [0.1, 0.01, 0.001]:',
  '    along_x = (f(t, 0) - f(0, 0)) / t',
  '    along_y = (f(0, t) - f(0, 0)) / t',
  '    along_diagonal = (f(t, t) - f(0, 0)) / t',
  '    print(t, along_x, along_y, along_diagonal)'
].join('\n')

const workCode = [
  'def force(x, y):',
  '    return (2 * x * y, x * x)',
  '',
  'def swirl(x, y):',
  '    return (-y, x)',
  '',
  'def work(field, path, dpath, t0, t1, n=2000):',
  '    h = (t1 - t0) / n',
  '    total = 0.0',
  '    for i in range(n):',
  '        t = t0 + (i + 0.5) * h',
  '        x, y = path(t)',
  '        dx, dy = dpath(t)',
  '        fx, fy = field(x, y)',
  '        total += (fx * dx + fy * dy) * h',
  '    return total',
  '',
  'def line(t):',
  '    return (t, t)',
  '',
  'def dline(t):',
  '    return (1, 1)',
  '',
  'def curve(t):',
  '    return (t, t * t)',
  '',
  'def dcurve(t):',
  '    return (1, 2 * t)',
  '',
  'print(round(work(force, line, dline, 0, 1), 5), round(work(force, curve, dcurve, 0, 1), 5))',
  'print(round(work(swirl, line, dline, 0, 1), 5), round(work(swirl, curve, dcurve, 0, 1), 5))'
].join('\n')

const frictionCode = [
  'import math',
  '',
  'mu, m, g = 0.2, 2.0, 9.8',
  '',
  'def length(dpath, n=2000):',
  '    h = 1.0 / n',
  '    return sum(math.hypot(*dpath((i + 0.5) * h)) for i in range(n)) * h',
  '',
  'def dline(t):',
  '    return (1, 1)',
  '',
  'def dcurve(t):',
  '    return (1, 2 * t)',
  '',
  'for name, dpath in [("straight", dline), ("parabola", dcurve)]:',
  '    path_length = length(dpath)',
  '    print(name, round(path_length, 4), round(-mu * m * g * path_length, 3))'
].join('\n')

const windingCode = [
  'import math',
  '',
  'def work_on_circle(R, n=2000):',
  '    h = 2 * math.pi / n',
  '    total = 0.0',
  '    for i in range(n):',
  '        t = (i + 0.5) * h',
  '        x, y = R * math.cos(t), R * math.sin(t)',
  '        dx, dy = -R * math.sin(t), R * math.cos(t)',
  '        r2 = x * x + y * y',
  '        total += ((-y / r2) * dx + (x / r2) * dy) * h',
  '    return total',
  '',
  'def P(x, y):',
  '    return -y / (x * x + y * y)',
  '',
  'def Q(x, y):',
  '    return x / (x * x + y * y)',
  '',
  'h = 1e-5',
  'dPdy = (P(1, 2 + h) - P(1, 2 - h)) / (2 * h)',
  'dQdx = (Q(1 + h, 2) - Q(1 - h, 2)) / (2 * h)',
  'print(round(dPdy, 4), round(dQdx, 4))',
  'print(round(work_on_circle(1.0), 5), round(work_on_circle(3.0), 5), round(2 * math.pi, 5))'
].join('\n')

export const calcBBlocks = [
  mathBlock(firstOrderOde, 'Solve separable and linear first-order differential equations', [
    'A ball sinks through oil. Let mg denote its weight less buoyancy, so g here is the effective downward acceleration and downward is positive. Newton’s second law gives m dv/dt = mg − bv: the effective weight pulls down and a drag force proportional to the speed pushes up. This is a differential equation, a rule for how v changes that depends on v itself. Its solution is a function v(t). Ask first what the equation says without solving it: when the drag balances effective weight, dv/dt = 0, so there is a terminal speed v_T = mg/b.',
    'Write dv/dt = g − v/τ with τ = m/b. First keep the steady solution v = gτ. For every other start the signed gap u = v − gτ obeys u′ = −u/τ. Integrate du/u from u₀ to u to find ln|u/u₀| = −t/τ. The gap keeps its sign, so v(t) = gτ + (v₀ − gτ)e^(−t/τ). For release from rest v(t) = gτ(1 − e^(−t/τ)). The speed rises from 0 and levels off at gτ in a time of a few τ.',
    'The form is general. Any equation x′ + px = q with constant p > 0 and q has the solution x(t) = x_eq + (x₀ − x_eq)e^(−t/τ), where x_eq = q/p is the equilibrium and τ = 1/p is the time constant. Drag, a capacitor charging through a resistor (q_eq = CV, τ = RC), Newton cooling and radioactive decay all take this shape. Recognising the form lets you write the answer down, and a physicist then checks it rather than rederiving it.',
    'Always check an ODE solution twice. Substitute it back: does v′ equal g − v/τ? And compare it with Euler’s method from Numerical Calculus, v ← v + (g − v/τ)Δt. At fixed elapsed time and small steps, halving the step roughly halves Euler’s error, which the program below shows. Quadratic drag, m dv/dt = mg − cv², is also separable and for downward motion from rest gives v = v_T tanh(gt/v_T) with v_T = √(mg/c). It has a terminal speed too, but its approach to it follows a different curve, so the model must be chosen by the physics and not by convenience.'
  ], dragCode,
  '39.2 4.0\n0.4 34.4342 33.8949\n0.2 34.1623 33.8949\n0.1 34.028 33.8949\n0.05 33.9613 33.8949',
  ['With dv/dt = g − v/τ and v(0) = 0, what is the terminal speed?', ['gτ', 'g/τ', 'τ/g'], 0,
    'At terminal speed dv/dt = 0, so g − v/τ = 0 and v = gτ. The units confirm it: g is m/s² and τ is s, so gτ is m/s. g/τ has units m/s³, and τ/g has units s²/m.'],
  { predict: 'Before running, predict the terminal speed and the time constant for m = 2 kg and b = 0.5 kg/s. Then predict how the error of the Euler value at t = 8 s changes when the step is halved.',
    columns: ['Step Δt (s)', 'Euler v(8 s)', 'Exact v(8 s)', 'Error'],
    rows: [['0.4', '34.4342', '33.8949', '0.5393'], ['0.2', '34.1623', '33.8949', '0.2675'], ['0.1', '34.028', '33.8949', '0.1332'], ['0.05', '33.9613', '33.8949', '0.0665']],
    subgoals: [
      { lines: [3, 5], label: 'Read the terminal speed and time constant off the equation', note: 'vt = mg/b and τ = m/b. Neither needs the solution.' },
      { lines: [7, 8], label: 'Write the solution you derived', note: 'v(t) = vt (1 − e^(−t/τ)).' },
      { lines: [10, 14], label: 'Step the equation forward with Euler', note: 'Each step adds (g − v/τ) times Δt.' },
      { lines: [16, 18], label: 'Compare for four step sizes', note: 'The error halves each time the step halves.' }
    ],
    mistakes: { 1: 'Dividing g by τ gives m/s³, which is a jerk, not a speed. Terminal speed is where dv/dt = 0.', 2: 'τ/g has units s²/m. Setting dv/dt = 0 gives g = v/τ.' },
    experiment: { prompt: 'Each program tests a solution or a model. Before running, predict what it prints.', inputs: [
      { id: 'substitute-back', label: 'Substitute a correct and a wrong solution back into the equation', code: residualCode, observed: '0.5 0.0 19.894\n2.0 0.0 0.049\n6.0 0.0 0.0',
        explanation: 'The residual is the difference between v′ and g − v/τ. For the correct solution it is 0 to six places everywhere. The wrong exponent −tτ leaves a residual of 19.9 at t = 0.5 and 0.049 at t = 2, but 0 at t = 6, where both curves have already levelled off at the same value. A substituted check must include times where the solution is still changing.' },
      { id: 'quadratic-drag', label: 'Compare Euler with the tanh solution for quadratic drag', code: quadraticCode, observed: '14.0\n1.0 8.463 8.461\n3.0 13.587 13.586\n10.0 14.0 14.0',
        explanation: 'With drag proportional to v² the terminal speed is √(mg/c) = 14 m/s, reached along a tanh curve. The numbers show Euler with a small step tracking the exact curve, so the same check works for a model that has no exponential at all.' },
      { id: 'sensor-step', label: 'Test the sensor at 36 seconds', code: sensorCode, observed: 'dt (s)   Euler   exact\n    36  -8.636   1.000\n    12   0.231   1.000\n     3   0.815   1.000\n     1   0.939   1.000',
        explanation: 'The sensor starts 8 °C above a fixed reference and halves that difference every 12 s. At 36 s it should still be 1 °C above. A 36 s step sends Euler past the reference. Steps shorter than the 17.31 s time constant keep the sign, but 12 s steps leave only 0.231 °C. Keeping the sign is a useful first check. To judge accuracy, compare the numbers at the same elapsed time.' }
    ] },
    reflection: { question: 'A capacitor charges through a resistor: R dq/dt = V − q/C. Without solving anything, what are the final charge and the time constant?', answer: 'Rewrite it as dq/dt = (V − q/C)/R. The equilibrium is where dq/dt = 0, so q = CV. The coefficient of q is 1/(RC), so τ = RC. The charge is q(t) = CV(1 − e^(−t/RC)) when it starts at 0.' } }),
  mathBlock(gradient, 'Take partial derivatives and the gradient of a field', [
    'A particle in a two-dimensional trap has potential energy U(x, y) = 2x² + xy + y² joules, with x and y in metres. The minimum is at the origin. Predict before reading on. At the point (1, 1) m, will the force on the particle point straight at the origin, along (−1, −1), or somewhere else?',
    'A partial derivative changes one variable and holds the others fixed. ∂U/∂x treats y as a constant: ∂U/∂x = 4x + y. In the same way ∂U/∂y = x + 2y. Numerically, each is a central difference in one variable. The gradient collects them into a vector, ∇U = (∂U/∂x, ∂U/∂y), which is itself a function of position. At (1, 1) it is (5, 3). The force is F = −∇U = (−5, −3), which is not along (−1, −1): the xy term skews the well, and the particle is pushed down the steepest slope, not toward the minimum.',
    'Three facts make the gradient useful. First, ∇U points in the direction in which U increases fastest, and its length is that rate. Second, the rate of change in any direction is the dot product of the gradient with a unit vector u: D_u U = ∇U · u, which follows from the chain rule along a line. Third, along a level curve U is constant, so ∇U is perpendicular to it: the force is perpendicular to the equipotentials.',
    'The chain rule works along a path too. If a particle follows r(t) = (x(t), y(t)), then dU/dt = ∂U/∂x · x′ + ∂U/∂y · y′ = ∇U · r′. The next lesson integrates this identity to get work. A warning for later: having partial derivatives is weaker than being smooth. The experiment below shows a function whose partial derivatives exist at the origin although the function is not even continuous there, so ∇f · u would predict the wrong rate.'
  ], gradCode,
  '(1.0, 1.0) 5.0 3.0 5.0 3.0\n(1.0, -2.0) 2.0 -3.0 2.0 -3.0\n(0.0, 0.5) 0.5 1.0 0.5 1.0',
  ['A potential is U(x, y) = 3x²y. What is the force F = −∇U at (1, 2)?', ['(−12, −3)', '(12, 3)', '(−3, −12)'], 0,
    '∂U/∂x = 6xy = 12 and ∂U/∂y = 3x² = 3 at (1, 2). The force is minus the gradient, (−12, −3). (12, 3) forgets the minus sign, and (−3, −12) swaps the two partial derivatives.'],
  { predict: 'Before running, predict ∂U/∂x and ∂U/∂y at (1, 1) from the formulas 4x + y and x + 2y, and say which way the force points.',
    columns: ['Point (m)', '∇U = (4x + y, x + 2y) (N)', 'F = −∇U (N)', 'Direction straight to the origin'],
    rows: [['(1, 1)', '(5, 3)', '(−5, −3)', '(−1, −1)'], ['(1, −2)', '(2, −3)', '(−2, 3)', '(−1, 2)'], ['(0, 0.5)', '(0.5, 1)', '(−0.5, −1)', '(0, −1)']],
    subgoals: [
      { lines: [1, 2], label: 'Write the potential as a function of both coordinates', note: 'x and y are positions in metres, so U is in joules.' },
      { lines: [4, 8], label: 'Differentiate one variable at a time with a central difference', note: 'The other coordinate is held fixed in each.' },
      { lines: [10, 12], label: 'Compare with the hand-derived partial derivatives', note: 'The last two columns are 4x + y and x + 2y.' }
    ],
    mistakes: { 1: 'The force is the negative gradient. Without the minus sign it points uphill.', 2: '∂U/∂x is the first entry of the gradient, and ∂U/∂y is the second.' },
    experiment: { prompt: 'Each program tests a property of the gradient. Before running, predict what it prints.', inputs: [
      { id: 'steepest-direction', label: 'Search all directions for the steepest rate at (1, 1)', code: steepestCode, observed: '5.831 31\n5.831 31.0',
        explanation: 'The best direction found by search is 31°, which is the angle of the gradient (5, 3), atan(3/5) = 31.0°, and the best rate equals its length √34 = 5.831. The gradient is the steepest direction and its length is the steepest rate.' },
      { id: 'partials-without-gradient', label: 'Compute partial derivatives of xy/(x² + y²) at the origin', code: cornerCode, observed: '0.1 0.0 0.0 5.0\n0.01 0.0 0.0 50.0\n0.001 0.0 0.0 500.0',
        explanation: 'Along the axes the difference quotient is 0 for every t, so both partial derivatives are 0. Along the diagonal it is 0.5/t, which grows without bound as t falls. Both partials exist and still ∇f · u, which would give 0, does not predict the rate along the diagonal.' }
    ] },
    reflection: { question: 'Why is the force from a potential perpendicular to the lines of constant potential?', answer: 'Along a level curve U does not change, so the rate of change in that direction is zero. The rate in direction u is ∇U · u, so ∇U is perpendicular to every direction along the curve. The force is −∇U, which has the same direction line.' } }),
  mathBlock(lineIntegral, 'Integrate a force along a path and decide whether work depends on the route', [
    'A block is pulled along a curved track by a force whose size and direction change with position. Work is not force times distance here, because both vary. The way out is the idea of the integral again: cut the path into tiny steps dr, on each of which the force is nearly constant, and add F · dr.',
    'To make that computable, parametrise the path as r(t) = (x(t), y(t)) for t from a to b. A small step in t moves the particle by dr = r′(t) dt, and the force there is F(r(t)). So W = ∫ₐᵇ F(r(t)) · r′(t) dt. This is an ordinary integral. Setting it up means four decisions: choose r(t), differentiate it to get r′, evaluate F on the path, and take the dot product.',
    'If F = −∇U, the chain rule from the last lesson gives d/dt U(r(t)) = ∇U · r′ = −F · r′. Integrating from a to b, the fundamental theorem gives W = U(A) − U(B): work depends only on the endpoints, so it does not matter which path is taken, and the work around a closed loop is 0. This is the fundamental theorem for line integrals. Gravity, springs and the Coulomb force are of this kind.',
    'Friction is not. Its work on a path is minus the friction force times the length of the path, so a longer route costs more. A swirling field such as (−y, x) is not either. For a field F = (P, Q) on a region with no holes, a test is ∂P/∂y = ∂Q/∂x. The test needs the “no holes” condition: the experiment below has a field that passes the test and still does work 2π around a circle, because the origin is missing from its domain. When a force is not conservative, the path must be given, and the integral is then computed along it.'
  ], workCode,
  '1.0 1.0\n0.0 0.33333',
  ['Gravity acts on a 2 kg mass as F = (0, −19.6) N. The mass moves along r(t) = (t, t²) metres for t from 0 to 1, with y measured up. What work does gravity do?', ['−19.6 J', '0 J', '−29.0 J'], 0,
    'F · r′ = (0, −19.6) · (1, 2t) = −39.2t. The integral from 0 to 1 is −19.6 J, which is −mg times the rise of 1 m. The sideways motion does not matter, and the path length (1.479 m) does not matter either, so −29.0 J and 0 J are wrong.'],
  { predict: 'Before running, predict whether the conservative field gives the same work along the straight line and the parabola, and whether the swirl field does.',
    columns: ['Field', 'Along the line y = x', 'Along the parabola y = x²', 'Same?'],
    rows: [['(2xy, x²) = ∇(x²y)', '1.0', '1.0', 'Yes'], ['(−y, x)', '0.0', '0.33333', 'No']],
    subgoals: [
      { lines: [1, 5], label: 'Define a field that has a potential and one that swirls', note: '(2xy, x²) is the gradient of x²y. (−y, x) turns around the origin.' },
      { lines: [7, 16], label: 'Write W as a sum of F · r′ times the step in t', note: 'Each pass evaluates the force at the path point, dots it with r′, and multiplies by h.' },
      { lines: [18, 28], label: 'Give two paths from (0, 0) to (1, 1) with their derivatives', note: 'The line is r = (t, t) with r′ = (1, 1). The parabola is r = (t, t²) with r′ = (1, 2t).' },
      { lines: [30, 31], label: 'Compare the two paths for both fields', note: 'The potential field agrees, and the swirl does not.' }
    ],
    mistakes: { 1: 'The sideways motion changes x, and F has no x component, so the dot product only sees the vertical motion, which is a rise of 1 m. Work is not zero.', 2: 'Gravity is conservative, so path length does not enter. Only the change in height does.' },
    experiment: { prompt: 'Each program tests how work depends on the path. Before running, predict what it prints.', inputs: [
      { id: 'friction-path', label: 'Compute the work of kinetic friction along both paths', code: frictionCode, observed: 'straight 1.4142 -5.544\nparabola 1.4789 -5.797',
        explanation: 'Friction always opposes the motion, so its work is minus μmg times the path length. The parabola is longer than the straight line, so it costs more. The same endpoints give different work, which shows that friction has no potential.' },
      { id: 'hole-in-the-domain', label: 'Check the cross-partial test for (−y, x)/(x² + y²), then integrate around circles', code: windingCode, observed: '0.12 0.12\n6.28319 6.28319 6.28319',
        explanation: 'The two cross-partials agree, 0.12 at (1, 2), so the test says “conservative”. But the work around a circle is 2π whatever the radius. The field is undefined at the origin, so the region has a hole, and the test only guarantees a potential on a region without holes.' }
    ] },
    reflection: { question: 'A force field has a potential U. A particle travels from A to B along one path and back along a different path. What is the total work, and does it depend on the paths?', answer: 'The work out is U(A) − U(B) and the work back is U(B) − U(A), so the total is 0 whatever the two paths are. A force with nonzero work around some closed loop cannot have a potential, which is how friction and the swirl field give themselves away.' } })
]

export const calcBReading = {
  [firstOrderOde]: { heading: 'Solve separable and linear first-order differential equations', prose: ['An explicit first-order equation gives dx/dt as a function of t and x. Separable ones are solved by moving all the x to one side and integrating, and equations x′ + px = q with constant p > 0 and constant q relax exponentially to the equilibrium q/p with time constant 1/p.', 'Read off the equilibrium and the time constant before solving. Then check the solution by substituting it back, and check it again against a numerical step method.'], prompt: 'A cup of coffee at 90 °C sits in a room at 20 °C, and its temperature obeys T′ = −(T − 20)/τ with τ = 600 s. What is T after 10 minutes, and how long to reach 30 °C?', answer: 'The equilibrium is 20 and the form is T = 20 + 70e^(−t/600). After 600 s, T = 20 + 70/e = 45.75 °C. For 30 °C, e^(−t/600) = 10/70, so t = 600 ln 7 ≈ 1167 s, about 19.5 minutes.', source: ['OpenStax Calculus, Volume 2 · separable and first-order linear equations (chapter and section numbers to check locally)', 'https://openstax.org/details/books/calculus-volume-2'] },
  [gradient]: { heading: 'Take partial derivatives and the gradient of a field', prose: ['A partial derivative holds the other variables fixed. The gradient collects them into a vector that points in the direction of steepest increase, and the rate of change in a direction is its dot product with a unit vector.', 'A force from a potential is F = −∇U. It is perpendicular to the lines of constant potential, and it need not point toward the minimum.'], prompt: 'A hill has height h(x, y) = 100 − 2x² − 3y² in metres. A ball is released at (3, 2). In which direction does it start to roll, and what is the slope there?', answer: 'The gradient is (−4x, −6y) = (−12, −12) at (3, 2). The ball rolls downhill, along −∇h = (12, 12), the direction (1, 1)/√2. The slope there is |∇h| = 12√2 ≈ 17 metres of drop per metre of horizontal travel.', source: ['OpenStax Calculus, Volume 3 · partial derivatives, directional derivatives and the gradient (chapter and section numbers to check locally)', 'https://openstax.org/details/books/calculus-volume-3'] },
  [lineIntegral]: { heading: 'Integrate a force along a path and decide whether work depends on the route', prose: ['Work along a curve is the integral of F · dr. Parametrise the path, differentiate it, evaluate the field on it and take the dot product, and the line integral becomes an ordinary integral in the parameter.', 'If F = −∇U the fundamental theorem for line integrals makes work depend only on the endpoints. Friction and swirling fields fail the test, and a field with a hole in its domain can fool the cross-partial test.'], prompt: 'A spring force F = (−kx, 0) acts along the x axis. Find the work done on the mass as it moves from x = 0 to x = d along the axis, and check it with the potential.', answer: 'Along r(t) = (t, 0), r′ = (1, 0), so W = ∫₀ᵈ (−kt) dt = −kd²/2. The potential is U = kx²/2 with F = −dU/dx, so U(0) − U(d) = −kd²/2. The two agree.', source: ['OpenStax Calculus, Volume 3 · line integrals and conservative vector fields (chapter and section numbers to check locally)', 'https://openstax.org/details/books/calculus-volume-3'] }
}
