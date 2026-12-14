import { transferFor } from './math-book-physics-transfer.mjs'
import { extensionFor } from './math-dynamics-connections.mjs'
import { expandChapter, university } from './math-physics-cases.mjs'
import { calculusCases } from './math-physics-cases-calculus.mjs'
import { codingTask } from './math-linear.mjs'
import { practice } from './studio-defs.mjs'
import { symbolicProblem } from './physics-symbolic.mjs'
import { derivativeRules, ftcSubstitution, taylor, expTrig } from './math-physics-calc-a.mjs'
import { firstOrderOde, gradient, lineIntegral } from './math-physics-calc-b.mjs'

// Companion book for Mathematics for physics, tranche M1: chapters, optional Practice and applied exercises.
// Prose is our own. Cited sections are where to read further (chapter numbers to check against a local copy).
export const skill = 'math-physics'
const openstax = (volume, section) => ['OpenStax Calculus, Volume ' + volume + ' · ' + section, 'https://openstax.org/details/books/calculus-volume-' + volume]
const mit801 = section => ['MIT 8.01SC Classical Mechanics · ' + section, 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/']
const fnc = section => ['Driscoll and Braun, Fundamentals of Numerical Computation · ' + section, 'https://fncbook.com/']

// A hard problem whose answer is a Python function, graded at several parameter points with named slips.
function symbolicTask(id, objective, title, prompt, starter, solution, spec, hints, takeaway, feedback) {
  const tests = symbolicProblem(spec)
  return { ...practice(id, skill, 'independent', title, {
    objective, prompt, starter, solution, hints, tests,
    study: { sample: 0, takeaway, feedback: tests.map((_, i) => feedback[i] ?? feedback.at(-1)) }
  }), optional: true }
}

export const powerRatePractice = symbolicTask('math-book-mp-power-rate', derivativeRules, 'Find how fast the kinetic energy changes',
  'A mass m on a spring moves as x = A sin(ωt), with A in metres, ω in rad/s and t in seconds. Its kinetic energy is K = ½mv² with v = dx/dt. Implement kinetic_rate(m, A, w, t): return dK/dt in watts. Set the derivative up yourself from the description, using the chain rule, and do not estimate it numerically.',
  'import math\n\ndef kinetic_rate(m, A, w, t):\n    pass',
  'import math\n\ndef kinetic_rate(m, A, w, t):\n    return -m * A ** 2 * w ** 3 * math.sin(w * t) * math.cos(w * t)',
  { fn: 'kinetic_rate', reference: (m, A, w, t) => -m * A ** 2 * w ** 3 * Math.sin(w * t) * Math.cos(w * t),
    points: [[2, 0.3, 4, 0.1], [1, 0.5, 2, 0.7], [3, 0.1, 5, 1.3], [0.5, 2, 1.5, 2.0]], label: 'dK/dt',
    others: { 'forgot-inner-slope': (m, A, w, t) => -m * A ** 2 * w ** 2 * Math.sin(w * t) * Math.cos(w * t) },
    messages: { 'forgot-inner-slope': 'Your answer is missing a factor of ω. The chain rule multiplies by the derivative of the inside, and the inside has two of them: one in v = Aω cos ωt and one from differentiating cos²(ωt).' } },
  ['First find v = dx/dt, then write K as a function of t, and only then differentiate K.', 'K = ½mA²ω² cos²(ωt). The outer function is u², the inner function is cos(ωt).'],
  'Differentiating K by the chain rule gives −mA²ω³ sin(ωt) cos(ωt). Checked at generic times, a missing factor of ω or a flipped sign shows at once.',
  ['The first parameter set has a small ωt that is not 0, so a missing factor of ω already shows.', 'A second set with ω = 2 shows whether the factor is ω or a constant.', 'At a third set with a large ωt, a sign error would flip the answer.', 'A fourth set with a non-integer ω checks that no value was hard-coded.'])

export const rodCentrePractice = { ...codingTask('math-book-mp-rod-centre', skill, ftcSubstitution, 'independent',
  'Find the mass and centre of a rod with variable density',
  'A rod lies along 0 ≤ x ≤ L (metres) with linear density λ(x) = c·x² kilograms per metre. Implement rod(L, c): return [mass, centre of mass] as [kg, m]. Set up the two integrals, mass = ∫λ dx and the first moment ∫xλ dx, and evaluate them with the fundamental theorem.',
  'def rod(L, c):\n    pass',
  'def rod(L, c):\n    mass = c * L ** 3 / 3\n    moment = c * L ** 4 / 4\n    return [mass, moment / mass]',
  [
    ['rod', [2, 3], [8, 1.5], 'The lesson’s rod', 'The mass is 3 × 8 / 3 = 8 kg. The centre is 3L/4 = 1.5 m.'],
    ['rod', [1, 6], [2, 0.75], 'A unit length', 'The mass is 6/3 = 2 kg.'],
    ['rod', [3, 2], [18, 2.25], 'A longer rod', 'Mass 2 × 27 / 3 = 18 kg. The centre scales with L.'],
    ['rod', [0.5, 24], [1, 0.375], 'A short, dense rod', 'Mass 24 × 0.125 / 3 = 1 kg.'],
    ['rod', [4, 0.75], [16, 3], 'Light density', 'Mass 0.75 × 64 / 3 = 16 kg, centre 3 m.']
  ],
  ['The mass of a slice is λ(x) dx. The first moment of the slice is x · λ(x) dx.', 'The antiderivative of x² is x³/3, and the centre of mass is the moment divided by the mass.'],
  'The centre of mass 3L/4 does not depend on c: the density shape fixes where the mass sits, and c only scales the total.'), optional: true }

const sinTermsSolution = 'import math\n\ndef terms_needed(x, tol):\n    total = 0.0\n    term = x\n    for n in range(1, 60):\n        total += term\n        if abs(total - math.sin(x)) <= tol:\n            return n\n        term *= -x * x / ((2 * n) * (2 * n + 1))\n    return None'
export const sinTermsPractice = { ...codingTask('math-book-mp-sin-terms', skill, taylor, 'independent',
  'Count the terms of the sine series that a task needs',
  'Implement terms_needed(x, tol) for a real x and a tolerance tol > 0. Add the terms x, −x³/3!, x⁵/5!, … of the series of sin x one at a time, and return the smallest number of terms n for which the partial sum is within tol of math.sin(x). Build each term from the one before it.',
  'import math\n\ndef terms_needed(x, tol):\n    pass',
  sinTermsSolution,
  [
    ['terms_needed', [0.1, 1e-6], 2, 'A small angle', 'The first term alone is off by x³/6 = 1.7e−4, so two terms are needed.'],
    ['terms_needed', [0.5, 1e-6], 4, 'Half a radian', 'Three terms leave an error of about 1.5e−6, just above the tolerance, so a fourth term is needed.'],
    ['terms_needed', [1.0, 1e-9], 6, 'One radian, nine digits', 'Each term gains roughly two more digits at x = 1.'],
    ['terms_needed', [2.0, 1e-4], 5, 'Two radians', 'The partial sums swing before they settle, so stop at the first one inside the tolerance.'],
    ['terms_needed', [3.0, 1e-6], 8, 'Close to π', 'A larger angle needs more terms.'],
    ['terms_needed', [0.0, 1e-9], 1, 'Zero', 'The first term, 0, is already exact.']
  ],
  ['Keep a running total and the current term. After adding a term, test the error before computing the next term.', 'The next term is the current one times −x² / ((2n)(2n + 1)).'],
  'The number of terms needed grows with the angle, which is the series version of “small angle”: the regime of a polynomial depends on the accuracy you require.'), optional: true }

export const shmInitialPractice = { ...codingTask('math-book-mp-shm-initial', skill, expTrig, 'independent',
  'Fit an oscillation to its starting position and velocity',
  'A mass on a spring obeys x″ = −ω²x with angular frequency w in rad/s. At t = 0 it is at x0 metres with velocity v0 metres per second. Its motion is x(t) = a cos ωt + b sin ωt. Implement shm(x0, v0, w): return [a, b, amplitude] with a and b in metres and amplitude = √(a² + b²).',
  'import math\n\ndef shm(x0, v0, w):\n    pass',
  'import math\n\ndef shm(x0, v0, w):\n    a = x0\n    b = v0 / w\n    return [a, b, math.hypot(a, b)]',
  [
    ['shm', [0.2, 0.6, 3], [0.2, 0.2, 0.282842712474619], 'The lesson’s example', 'b = 0.6 / 3 = 0.2 m, so the amplitude is √0.08.'],
    ['shm', [0.1, 0, 5], [0.1, 0, 0.1], 'Released from rest', 'v0 = 0 gives b = 0, so the amplitude equals x0.'],
    ['shm', [0, 1.2, 4], [0, 0.3, 0.3], 'Struck from the centre', 'a = 0 and the amplitude equals b = v0/ω.'],
    ['shm', [-0.3, 0.4, 2], [-0.3, 0.2, 0.3605551275463989], 'Negative start', 'Keep the sign of x0.'],
    ['shm', [0.05, -0.15, 6], [0.05, -0.025, 0.05590169943749474], 'Moving back toward the centre', 'A negative v0 makes b negative.']
  ],
  ['The cosine coefficient is the starting position. The slope of b sin ωt at t = 0 is ωb.', 'math.hypot(a, b) gives √(a² + b²).'],
  'Dividing by ω is what turns a speed into a length. A coefficient with the wrong units, such as b = v0, is the commonest slip.'), optional: true }

export const dragSpeedPractice = symbolicTask('math-book-mp-drag-speed', firstOrderOde, 'Find the speed of a falling object with linear drag',
  'An object of mass m kilograms falls with linear drag, so m dv/dt = mg − bv with g = 9.8 m/s² and b in kg/s, downward positive. At t = 0 its speed is v0 m/s, which may be any value. Implement speed_after(m, b, v0, t): return the speed in m/s at time t seconds. Solve the equation yourself and do not step it numerically.',
  'import math\n\ndef speed_after(m, b, v0, t):\n    pass',
  'import math\n\ndef speed_after(m, b, v0, t):\n    vt = m * 9.8 / b\n    return vt + (v0 - vt) * math.exp(-b * t / m)',
  { fn: 'speed_after', reference: (m, b, v0, t) => { const vt = m * 9.8 / b; return vt + (v0 - vt) * Math.exp(-b * t / m) },
    points: [[2, 0.5, 0, 3], [2, 0.5, 10, 3], [1, 0.2, 50, 5], [5, 2, 0, 1.5], [80, 12, 0, 2]], label: 'v(t)',
    others: {
      'forgot-initial-speed': (m, b, v0, t) => { const vt = m * 9.8 / b; return vt * (1 - Math.exp(-b * t / m)) },
      'inverted-time-constant': (m, b, v0, t) => { const vt = m * 9.8 / b; return vt + (v0 - vt) * Math.exp(-m * t / b) }
    },
    messages: {
      'forgot-initial-speed': 'Your answer is the solution for a start from rest. With v0 ≠ 0 the exponential term is (v0 − gτ)e^(−t/τ).',
      'inverted-time-constant': 'The time constant is τ = m/b, so the exponent is −t/τ = −bt/m. Check the units: τ is in seconds.'
    } },
  ['Find the terminal speed first: set dv/dt = 0. The solution relaxes from v0 toward it.', 'v(t) = v_T + (v0 − v_T)e^(−t/τ) with τ = m/b.'],
  'Equilibrium plus a decaying difference solves every equation of the form x′ = (x_eq − x)/τ. The initial speed enters only through v0 − v_T.',
  ['From rest, the answer is v_T(1 − e^(−t/τ)).', 'With v0 = 10 the speed starts above zero, so the initial condition is tested.', 'With v0 = 50 above the terminal speed, the object slows down.', 'A heavier drag coefficient with a short time shows the time constant.', 'A heavy sky-diver has a long time constant and a short elapsed time.'])

export const trapForcePractice = { ...codingTask('math-book-mp-trap-force', skill, gradient, 'independent',
  'Get the force from a potential by hand',
  'A particle in a field has potential energy U(x, y) = x²y + 3y² − 2x joules, with x and y in metres. Implement trap_force(x, y): return the force [Fx, Fy] in newtons, F = −∇U. Differentiate by hand and return the formulas; do not estimate numerically.',
  'def trap_force(x, y):\n    pass',
  'def trap_force(x, y):\n    return [-(2 * x * y - 2), -(x * x + 6 * y)]',
  [
    ['trap_force', [2, 1], [-2, -10], 'A first point', '∂U/∂x = 2xy − 2 = 2 and ∂U/∂y = x² + 6y = 10, then change both signs.'],
    ['trap_force', [0, 0], [2, 0], 'At the origin', 'The −2x term gives a constant force of +2 N in x.'],
    ['trap_force', [-1, 2], [6, -13], 'A negative coordinate', '∂U/∂x = −4 − 2 = −6 and ∂U/∂y = 1 + 12 = 13.'],
    ['trap_force', [1.5, -0.5], [3.5, 0.75], 'A fractional point', '∂U/∂x = −1.5 − 2 = −3.5 and ∂U/∂y = 2.25 − 3 = −0.75.'],
    ['trap_force', [3, 0], [2, -9], 'On the x axis', 'y = 0 removes the xy term and leaves x² in ∂U/∂y.']
  ],
  ['∂U/∂x treats y as a constant. Differentiate each of the three terms separately.', 'Return minus each partial derivative, in the order x then y.'],
  'The force is the negative gradient. A wrong sign, or swapped components, would send the particle uphill or sideways.'), optional: true }

export const quarterTurnPractice = symbolicTask('math-book-mp-quarter-turn', lineIntegral, 'Set up the work of a swirling force along an arc',
  'A force field is F = (−k·y, k·x) in newtons, with k in N/m. A particle moves along the quarter circle of radius R metres from (R, 0) to (0, R). Implement quarter_turn_work(R, k): return the work in joules. Parametrise the path as r(θ) = (R cos θ, R sin θ) for θ from 0 to π/2, form F · r′, and integrate it yourself.',
  'import math\n\ndef quarter_turn_work(R, k):\n    pass',
  'import math\n\ndef quarter_turn_work(R, k):\n    return k * math.pi * R ** 2 / 2',
  { fn: 'quarter_turn_work', reference: (R, k) => k * Math.PI * R ** 2 / 2,
    points: [[1, 1], [2, 3], [0.5, 4], [3, 0.2]], label: 'W',
    others: {
      'forgot-one-R': (R, k) => k * Math.PI * R / 2,
      'full-circle': (R, k) => k * Math.PI * R ** 2
    },
    messages: {
      'forgot-one-R': 'Your answer has one factor of R too few. On the path, F has size kR and r′ has size R, so F · r′ = kR² per radian.',
      'full-circle': 'Your answer is for half a turn in angle. A quarter circle covers π/2 radians, not π.'
    } },
  ['Write F on the path: replace x by R cos θ and y by R sin θ. Then r′(θ) = (−R sin θ, R cos θ).', 'F · r′ simplifies to kR² for every θ, so the integral over θ from 0 to π/2 is kR²π/2.'],
  'When the force is tangent to the path the dot product is the full size of both, and the work is the force times the arc length: kR · (πR/2).',
  ['A unit circle with k = 1 gives π/2.', 'Changing R and k together tests both factors.', 'A small radius with a large k tests the R² dependence.', 'A large radius with a small k checks nothing was hard-coded.'])

export const calcPracticeTasks = [powerRatePractice, rodCentrePractice, sinTermsPractice, shmInitialPractice, dragSpeedPractice, trapForcePractice, quarterTurnPractice]

// ---------- Chapters --------------------------------------------------------------------------------
const derivativeChapter = {
  id: derivativeRules, title: 'Differentiate products, quotients and compositions', lesson: derivativeRules,
  transition: 'In the lift we differentiated an energy we already knew. In the lab we may have only readings a fraction of a second apart. How can we check that the slope of those readings is the rate our model predicts?',
  before: 'Recall how a slope represents a rate. Keep separate accounts for the work of one force and the work of all forces together.',
  parts: [
    {
      id: 'rules-from-slopes', title: 'Build the rules from the limit',
      prose: [
        'A position reading has units of metres. A second reading gives a slope (x(t + h) − x(t))/h in m/s. To call its limit the velocity at an interior time, shrink h from both sides. A symmetric estimate alone can hide a corner. For x(t) = |t| the centred slope is always zero, yet the one-sided slopes are −1 and +1.',
        'Why does a product give two terms? In the change of uv, add and subtract u(t + h)v(t). This gives Δ(uv) = v(t) Δu + u(t + h) Δv. Divide by h. As h tends to zero, differentiability gives continuity, so u(t + h) tends to u(t) and the two quotients give (uv)′ = u′v + uv′.',
        'A rule is only useful if it survives a test. The program below applies the product rule to t·e⁻²ᵗ and to a rule that looks plausible, multiplying the derivatives (u′v′). The second one fails at every point except by accident.'
      ],
      example: { code: 'import math\n\ndef central(f, t, h=1e-5):\n    return (f(t + h) - f(t - h)) / (2 * h)\n\ndef f(t):\n    return t * math.exp(-2 * t)\n\nt = 0.8\nprint(round((1 - 2 * t) * math.exp(-2 * t), 6), round(central(f, t), 6), round(1 * (-2 * math.exp(-2 * t)), 6))', observed: '-0.121138 -0.121138 -0.403793', label: 'Test the product rule and a wrong rule at t = 0.8' },
      table: { caption: 'Derivatives used in this lesson', columns: ['f(t)', 'f′(t)', 'Rule used'],
        rows: [['tⁿ', 'n tⁿ⁻¹', 'power rule'], ['sin ωt', 'ω cos ωt', 'chain rule with inner slope ω'], ['cos ωt', '−ω sin ωt', 'chain rule with inner slope ω'], ['e^{kt}', 'k e^{kt}', 'chain rule with inner slope k'], ['t·e^{−2t}', '(1 − 2t)e^{−2t}', 'product rule']] },
      questions: [['Differentiate t² sin t and say which rule you used.', 'The product rule gives 2t sin t + t² cos t. The two terms are u′v with u = t² and uv′ with v = sin t.']],
      source: openstax(1, 'derivative rules')
    },
    {
      id: 'chain-rule-in-physics', title: 'Use the chain rule on a physical chain',
      prose: [
        'Physical quantities form chains: kinetic energy depends on speed, speed depends on position, position depends on time. The chain rule says (f(g(t)))′ = f′(g(t))·g′(t). For K = ½mv² with v = Aω cos ωt, the outer slope is mv and the inner slope is dv/dt = −Aω² sin ωt, so dK/dt = m v · dv/dt, which is force times velocity: the power.',
        'That identity, dK/dt = F v, comes from the chain rule applied to ½mv² with F = m dv/dt. It holds for any motion, and the spring is just a case in which v and F are known. The figure compares the formula with a central difference on the spring.'
      ],
      example: { code: 'import math\n\nm, A, w, t = 2.0, 0.3, 4.0, 0.2\nv = A * w * math.cos(w * t)\nF = -m * w * w * A * math.sin(w * t)\nprint(round(F * v, 6))\nprint(round(-m * A ** 2 * w ** 3 * math.sin(w * t) * math.cos(w * t), 6))', observed: '-5.757544\n-5.757544', label: 'Compare F·v with the chain-rule formula' },
      questions: [['Why does dK/dt = F·v have the units of watts?', 'F is in newtons (kg·m/s²) and v in m/s, so F·v has units kg·m²/s³, which is a watt.']],
      source: mit801('work and kinetic energy')
    },
    {
      id: 'check-numerically', title: 'Check a derivative with a central difference',
      prose: [
        'A central difference (f(t + h) − f(t − h))/(2h) estimates the slope with an error proportional to h². Reducing h by ten makes the error a hundred times smaller, until floating-point rounding takes over near h = 10⁻⁸. A forward difference has an error proportional to h, so it needs a hundred times smaller h for the same accuracy.',
        'Check at several generic points, never only at t = 0 or at a symmetric point, where many wrong formulas agree because a factor vanishes.'
      ],
      example: { code: 'import math\n\nexact = math.cos(1.0)\nfor h in [1e-2, 1e-4, 1e-6]:\n    centred = (math.sin(1.0 + h) - math.sin(1.0 - h)) / (2 * h)\n    print(h, "%.1e" % abs(centred - exact))', observed: '0.01 9.0e-06\n0.0001 9.0e-10\n1e-06 2.8e-11', label: 'Watch the central-difference error shrink' },
      check: { prompt: 'A formula for a derivative has been checked only at t = 0, where it agrees with a central difference. What can you conclude?', choices: ['The formula is correct', 'Very little: it may be a wrong formula with a vanishing factor', 'The central difference is wrong'], correct: 1,
        mistakes: { 0: 'Could two different curves have the same slope at zero?', 2: 'A single agreement gives no reason to reject the numerical estimate. Try another time.' },
        explain: 'Many wrong formulas also give 0 at t = 0, for example any wrong constant multiplying sin(ωt). Test at generic points.' },
      questions: [['A central difference with h = 0.01 has error 9 × 10⁻⁶ on a smooth function. What error do you expect for h = 0.001?', 'The error scales as h², so it falls by a factor of 100 to about 9 × 10⁻⁸.']],
      source: fnc('finite differences')
    }
  ],
  practice: powerRatePractice.id
}

const ftcChapter = {
  id: ftcSubstitution, title: 'Set up an integral and evaluate it with the fundamental theorem', lesson: ftcSubstitution,
  transition: 'The camera gave us a way to check a time integral. Now change the experiment. If a rod gets denser toward one end, what should play the role of the time interval, and what quantity takes the place of force?',
  before: 'Recall the area under a graph. Give each axis a unit before deciding what the area measures.',
  parts: [
    {
      id: 'slices-and-sums', title: 'Say what one slice contributes',
      prose: [
        'To set up an integral, cut the quantity into slices on which something is nearly constant and say what one slice contributes. For a force pulse, a slice of duration dt contributes F(t) dt of impulse. For a rod, a slice of length dx contributes λ(x) dx of mass. Adding all the slices is the integral.',
        'A Riemann sum with the midpoint of each strip is a good numerical check, and its error shrinks like 1/n². The figure on this page shows the strips under a force pulse.'
      ],
      example: { code: 'import math\n\nF0, T, n = 10.0, 0.2, 100\nh = T / n\nJ = sum(F0 * math.sin(math.pi * (i + 0.5) * h / T) for i in range(n)) * h\nprint(round(J, 6), round(2 * F0 * T / math.pi, 6))', observed: '1.273292 1.27324', label: 'Add 100 strips under the force pulse' },
      questions: [['A cart feels F = 3t newtons for 4 s. Set up the impulse integral and find the change in momentum.', 'Each slice gives 3t dt, so J = ∫₀⁴ 3t dt = 1.5 × 16 = 24 N·s.']],
      source: ['Boelkins, Active Calculus · §4.1, distance from velocity', 'https://activecalculus.org/single/sec-4-1-velocity-distance.html']
    },
    {
      id: 'fundamental-theorem', title: 'Evaluate with an antiderivative',
      prose: [
        'If G′ = f on [a, b] and f is continuous, then ∫ₐᵇ f = G(b) − G(a). The proof idea is the one from Numerical Calculus: the running total A(x) = ∫ₐˣ f has slope f(x), so A and G differ by a constant, and the constant cancels in the difference.',
        'The hypotheses matter. The theorem as stated needs an integrand that is continuous on the whole interval. If the integrand has a vertical asymptote inside it, the ordinary theorem does not apply, even though a formula for an antiderivative may exist. Split the interval at the singularity and take one-sided limits: the integral is then either finite or divergent, and you must check which. ∫ from −1 to 1 of dx/x² diverges, but ∫ from −1 to 1 of dx/√|x| converges to 4. Check the integrand for singularities before using the theorem, and never plug the endpoints into an antiderivative across one.'
      ],
      example: { code: 'def midpoint(f, a, b, n):\n    h = (b - a) / n\n    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h\n\nprint(round(midpoint(lambda x: 3 * x * x, 0, 2, 1000), 5), 2 ** 3 - 0 ** 3)', observed: '8.0 8', label: 'Compare a sum with G(b) − G(a) for 3x²' },
      table: { caption: 'Common antiderivatives', columns: ['f(x)', 'An antiderivative G(x)', 'Check by differentiating'],
        rows: [['xⁿ (n ≠ −1)', 'xⁿ⁺¹/(n + 1)', '(n + 1)xⁿ/(n + 1) = xⁿ'], ['sin ωx', '−cos(ωx)/ω', 'sin ωx'], ['e^{kx}', 'e^{kx}/k', 'e^{kx}'], ['1/x', 'ln|x|', '1/x']] },
      questions: [['Why is ∫₋₁¹ dx/x² not −2?', 'The integrand is unbounded at x = 0, so the fundamental theorem does not apply. The Riemann sums grow without limit instead of settling.']],
      source: openstax(1, 'the fundamental theorem of calculus')
    },
    {
      id: 'substitution', title: 'Change variables to undo a chain rule',
      prose: [
        'Substitution reverses the chain rule. If the integrand contains an inner function u = g(x) and its derivative, write du = g′(x) dx, rewrite the integral in u, and change the limits to g(a) and g(b). For ∫₀ᵀ F₀ sin(πt/T) dt the substitution u = πt/T turns it into (T/π) F₀ ∫₀^π sin u du = 2F₀T/π.',
        'After substituting, no x should remain, and the units should still work: the factor T/π carries the seconds that turn a force into an impulse.'
      ],
      example: { code: 'import math\n\nT = 0.2\nu = lambda t: math.pi * t / T\ndef midpoint(f, a, b, n):\n    h = (b - a) / n\n    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h\n\nprint(round(midpoint(lambda t: math.sin(u(t)), 0, T, 400), 6), round(2 * T / math.pi, 6))', observed: '0.127324 0.127324', label: 'Check ∫ sin(πt/T) dt = 2T/π' },
      check: { prompt: 'In ∫₀¹ 2x cos(x²) dx, which substitution works and what is the result?', choices: ['u = 2x, giving sin 2', 'u = cos x, giving 1 − cos 1', 'u = x², giving sin 1 ≈ 0.8415'], correct: 2,
        mistakes: { 0: 'Write x² in terms of 2x. Is the argument of cosine now u?', 1: 'Compare the derivative of cos x with the factor outside the cosine.' },
        explain: 'With u = x², du = 2x dx, so the integral is ∫₀¹ cos u du = sin 1 − sin 0 = 0.8415.' },
      questions: [['Evaluate ∫₀ᵀ sin²(πt/T) dt using sin²θ = (1 − cos 2θ)/2.', 'T/2. The cosine term integrates to 0 over two full half-periods, and the constant ½ over length T gives T/2.']],
      source: openstax(1, 'integration by substitution')
    }
  ],
  practice: rodCentrePractice.id
}

const taylorChapter = {
  id: taylor, title: 'Linearise and expand with Taylor series', lesson: taylor,
  transition: 'The bead gave two different error budgets on one track. A pendulum lets us compare them with a third measurement, the time for a complete cycle. First we need a way to decide how many terms to keep.',
  before: 'Recall the tangent approximation near a point. Use radians so angles can serve as dimensionless expansion parameters.',
  parts: [
    {
      id: 'taylor-polynomials', title: 'Match derivatives at a point',
      prose: [
        'A Taylor polynomial of degree n at a point a has the same value and the same first n derivatives as f at a, which forces its coefficients to be f⁽ᵏ⁾(a)/k!. The factorial appears because differentiating (x − a)ᵏ k times leaves k!, which the coefficient must cancel.',
        'At a = 0 the series of eˣ, sin x and cos x are the ones physics uses most. The program builds each sine term from the previous one, so no factorial is ever computed.'
      ],
      example: { code: 'import math\n\nx = 0.5\nterm, total = x, 0.0\nfor k in range(4):\n    total += term\n    term *= -x * x / ((2 * k + 2) * (2 * k + 3))\nprint(round(total, 8), round(math.sin(x), 8))', observed: '0.47942553 0.47942554', label: 'Add four terms of the sine series at x = 0.5' },
      table: { caption: 'Maclaurin series through the third order', columns: ['Function', 'Series'],
        rows: [['eˣ', '1 + x + x²/2 + x³/6'], ['sin x', 'x − x³/6'], ['cos x', '1 − x²/2'], ['(1 + x)ⁿ', '1 + nx + n(n − 1)x²/2'], ['ln(1 + x)', 'x − x²/2 + x³/3']] },
      questions: [['Find the order-2 expansion of eˣ cos x about 0.', 'Multiply (1 + x + x²/2)(1 − x²/2) and keep terms through x²: 1 + x + x²/2 − x²/2 = 1 + x.']],
      source: openstax(2, 'Taylor and Maclaurin series')
    },
    {
      id: 'regime-and-error', title: 'State the regime and the error',
      prose: [
        'Near zero the leading error in sin θ ≈ θ is −θ³/6 for sin θ minus its approximation. Relative to the linear prediction the error magnitude is about θ²/6. This suggests a 1% threshold near 0.245 rad. State your denominator and check the estimate. The alternating series here gives the bound |sin θ − θ| ≤ |θ|³/6 for |θ| ≤ 1.',
        'The same method gives the small-oscillation approximation. At a smooth minimum with U″(a) > 0 we have U′(a) = 0, so U ≈ U(a) + ½U″(a)(x − a)², the potential of a spring with k = U″(a).'
      ],
      example: { code: 'import math\n\nfor theta in [0.1, 0.24, 0.5]:\n    error = (theta - math.sin(theta)) / math.sin(theta)\n    print(theta, round(100 * error, 3), round(100 * theta ** 2 / 6, 3))', observed: '0.1 0.167 0.167\n0.24 0.966 0.96\n0.5 4.291 4.167', label: 'Compare the exact error with θ²/6' },
      questions: [['A pendulum is released from 0.3 rad. What relative error does the small-angle model make in the restoring torque?', 'About θ²/6 = 0.09/6 = 1.5 %, which is outside a 1 % budget.']],
      source: university(1, '15-4-pendulums', '§15.4, small oscillations')
    },
    {
      id: 'when-series-fail', title: 'See where a series stops working',
      prose: [
        'A Taylor series is a claim about a neighbourhood. The series of ln(1 + x) converges only for −1 < x ≤ 1, with alternating harmonic convergence at 1. At −1 the negative harmonic series diverges. The radius of convergence is set by the nearest singularity of the function in the complex plane, which here is at x = −1.',
        'Series for sin, cos and eˣ converge for every x, but a few terms still describe only a small neighbourhood well. Always test an approximation against the exact function at the largest input you plan to use.'
      ],
      example: { code: 'def ln_series(x, terms):\n    return sum((-1) ** (k + 1) * x ** k / k for k in range(1, terms + 1))\n\nfor x in [0.9, 1.1]:\n    print(x, [round(ln_series(x, n), 2) for n in [10, 20, 40]])', observed: '0.9 [0.63, 0.64, 0.64]\n1.1 [0.61, 0.57, 0.16]', label: 'Compare partial sums just inside and outside |x| = 1' },
      check: { prompt: 'Why does the series of ln(1 + x) fail at x = 1.5?', choices: ['The terms fail to approach zero', 'ln(2.5) does not exist', 'The series has a sign error'], correct: 0,
        mistakes: { 1: 'Check the domain of the logarithm separately from its series.', 2: 'Look at the magnitude of the kth term. Could changing signs make it tend to zero?' },
        explain: 'At x = 1.5 the magnitudes xᵏ/k eventually grow, so the partial sums cannot settle. ln(2.5) = 0.916 exists.' },
      margin: { title: 'Why “near a point” matters', text: 'Every Taylor polynomial is built from information at a single point, so it is a local model. Its quality falls as you move away, at a rate set by the next derivative.', source: openstax(2, 'power series and radius of convergence') },
      questions: [['Where does the Maclaurin series of 1/(1 + x²) converge, even though the function is smooth on the whole real line?', 'For |x| < 1. The function has singularities at x = ±i, at distance 1 from the origin in the complex plane, and they limit the radius of convergence.']],
      source: openstax(2, 'power series and radius of convergence')
    }
  ],
  practice: sinTermsPractice.id
}

const expTrigChapter = {
  id: expTrig, title: 'Solve x′ = kx and x″ = −ω²x with exponentials, sines and cosines', lesson: expTrig,
  transition: 'The moving point on our circle keeps the same distance from the centre. A cooling cup instead loses a fixed fraction of its temperature excess in each equal interval. What makes exponentials useful for both motions?',
  before: 'Recall the derivatives of exponential, sine and cosine functions. Position is measured from equilibrium.',
  parts: [
    {
      id: 'exp-decay', title: 'Find the function that keeps its shape',
      prose: [
        'Suppose x′ = kx and x(0) = x₀. Try the series x = Σ cₙ tⁿ. Matching coefficients gives (n + 1)cₙ₊₁ = k cₙ, so cₙ = x₀kⁿ/n!, which is the series of x₀e^{kt}. The solution is unique: if y also solves it, then (y e^{−kt})′ = 0, so y e^{−kt} is constant.',
        'With k = −1/τ the solution decays with time constant τ, falling to 1/e in τ seconds and to about 5 % in 3τ.'
      ],
      example: { code: 'import math\n\ntau = 2.0\nfor n in [1, 2, 3, 5]:\n    print(n, round(math.exp(-n), 4), round(math.exp(-n * tau / tau), 4))', observed: '1 0.3679 0.3679\n2 0.1353 0.1353\n3 0.0498 0.0498\n5 0.0067 0.0067', label: 'Decay after n time constants' },
      questions: [['A sample loses half its activity in 8 days. What is its time constant, and what fraction is left after 20 days?', 'e^{−8/τ} = 1/2 gives τ = 8/ln 2 = 11.54 days. After 20 days e^{−20/11.54} = 0.177, about 18 %.']],
      source: openstax(2, 'exponential growth and decay')
    },
    {
      id: 'oscillator-solutions', title: 'Describe every motion of a spring',
      prose: [
        'For a constant ω > 0, both cos(ωt) and sin(ωt) solve x″ = −ω²x. Each contributes something the other cannot. At t = 0 their position and velocity pairs are (1, 0) and (0, ω). To fit any starting pair, take x(t) = x₀ cos(ωt) + (v₀/ω) sin(ωt). Uniqueness for this linear equation makes that the entire solution. At ω = 0 solve x″ = 0 directly to get x₀ + v₀t.',
        'The initial conditions give a = x₀ and b = v₀/ω. The same curve can be written A cos(ωt − φ) with A = √(a² + b²), which shows the amplitude and the phase directly.'
      ],
      example: { code: 'import math\n\nw, x0, v0 = 3.0, 0.2, 0.6\na, b = x0, v0 / w\nA = math.hypot(a, b)\nphi = math.atan2(b, a)\nt = 0.7\nprint(round(a * math.cos(w * t) + b * math.sin(w * t), 6), round(A * math.cos(w * t - phi), 6))', observed: '0.071673 0.071673', label: 'Write one motion in two forms' },
      table: { caption: 'Two forms of the same motion for x₀ = 0.2 m, v₀ = 0.6 m/s, ω = 3 rad/s', columns: ['Form', 'Constants', 'Value at t = 0.7 s'],
        rows: [['a cos ωt + b sin ωt', 'a = 0.2, b = 0.2', '0.0717'], ['A cos(ωt − φ)', 'A = 0.2828, φ = 0.7854', '0.0717']] },
      questions: [['A mass starts at the centre with speed 0.9 m/s and ω = 6 rad/s. Find the amplitude and the maximum acceleration.', 'a = 0 and b = 0.9/6 = 0.15 m, so the amplitude is 0.15 m. The maximum acceleration is ω²A = 36 × 0.15 = 5.4 m/s².']],
      source: university(1, '15-1-simple-harmonic-motion', 'Example 15.2')
    },
    {
      id: 'euler-formula', title: 'Carry both solutions in one exponential',
      prose: [
        'Insert x = iθ into the series of eˣ. The even powers give 1 − θ²/2 + θ⁴/24 − …, the series of cos θ, and the odd powers give i(θ − θ³/6 + …), the series of i sin θ. Hence e^{iθ} = cos θ + i sin θ. At θ = π this gives e^{iπ} = −1.',
        'Then d/dt e^{iωt} = iω e^{iωt} and d²/dt² e^{iωt} = −ω² e^{iωt}, so one complex exponential solves x″ = −ω²x. The real and imaginary parts are the cosine and the sine. Add a negative real part to the exponent and each turn of the phase now ends closer to the origin. The free-decay chapter uses those shrinking radii to measure damping.'
      ],
      example: { code: 'import math\n\nz = 1\nterm = 1\nfor n in range(1, 25):\n    term = term * (1j * 2.0) / n\n    z = z + term\nprint(round(z.real, 6), round(math.cos(2.0), 6))\nprint(round(z.imag, 6), round(math.sin(2.0), 6))', observed: '-0.416147 -0.416147\n0.909297 0.909297', label: 'Add the series of e^{2i} and compare with cos 2 and sin 2' },
      check: { prompt: 'What is the real part of e^{iωt}, and what ODE does it solve?', choices: ['sin ωt, which solves x′ = ωx', 'cos ωt, which solves x′ = −ωx', 'cos ωt, which solves x″ = −ω²x'], correct: 2,
        mistakes: { 0: 'Set t = 0. Which part of the exponential starts at one?', 1: 'At t = 0 the cosine has slope zero. Does that first-order equation predict zero for nonzero ω?' },
        explain: 'e^{iωt} = cos ωt + i sin ωt, so the real part is cos ωt. It satisfies x″ = −ω²x.' },
      questions: [['Why is |e^{iθ}| = 1 for every real θ?', '|cos θ + i sin θ|² = cos²θ + sin²θ = 1. A point moving as e^{iωt} circles the origin at constant distance.']],
      source: ['Shankar, Basic Training in Mathematics · Complex Numbers', 'https://link.springer.com/book/10.1007/978-1-4899-6798-5']
    }
  ],
  practice: shmInitialPractice.id
}

const odeChapter = {
  id: firstOrderOde, title: 'Solve separable and linear first-order differential equations', lesson: firstOrderOde,
  transition: 'The boat gave us a shortcut because the steady speed was easy to spot. Here is how to recover that solution systematically and recognise what changes if the driving force varies.',
  before: 'Recall separation of variables and the derivative of an exponential. A sketch of the force against velocity will help.',
  parts: [
    {
      id: 'separable-equations', title: 'Separate the variables and integrate',
      prose: [
        'Before dividing v′ = f(v) by f(v), solve f(v) = 0. Each root gives a constant solution that division would lose. On an interval where the rate stays nonzero, integrate dv/f(v) = dt. For linear drag v′ = g − v/τ the equilibrium is vₜ = gτ. Starting there keeps the velocity constant.',
        'For a different start, let u = v − vₜ and u₀ = v₀ − vₜ. Now u′ = −u/τ, so ln|u/u₀| = −t/τ. The ratio in the logarithm has no units. Restoring the starting sign gives v = vₜ + u₀ exp(−t/τ). Approaching from above works just as well as approaching from rest.'
      ],
      example: { code: 'import math\n\ng, tau, v0, t = 9.8, 4.0, 5.0, 2.0\nvt = g * tau\nv = vt + (v0 - vt) * math.exp(-t / tau)\nprint(vt, round(v, 4))', observed: '39.2 18.4567', label: 'Evaluate the drag solution from a nonzero start' },
      questions: [['Solve dN/dt = −λN with N(0) = N₀ by separating variables.', 'For N₀ = 0 use the constant solution. Otherwise, integrating dN/N = −λ dt gives ln|N/N₀| = −λt and N = N₀ exp(−λt).']],
      source: openstax(2, 'separable equations')
    },
    {
      id: 'relaxing-to-equilibrium', title: 'Recognise the relaxation form',
      prose: [
        'Suppose x′ = (a − x)/τ with a constant target a and τ > 0. The signed gap u = x − a obeys u′ = −u/τ. Thus x = a + (x₀ − a) exp(−t/τ). In one time constant, 1/e of the gap remains. This statement holds for falling with linear drag, charging from a battery and cooling in a room.',
        'When the coefficients vary, look for a product derivative. For x′ + p(t)x = q(t), choose a positive multiplier μ with μ′ = pμ. Then (μx)′ = μq by the product rule. Taking μ(t) = exp(∫₀ᵗ p(s) ds) gives μ(0) = 1. Integrate once to find x(t) = [x₀ + ∫₀ᵗ μ(s)q(s) ds]/μ(t) for continuous p and q.'
      ],
      example: { code: 'import math\n\nR, C, V = 1000.0, 2e-6, 5.0\ntau = R * C\nfor n in [1, 2, 3]:\n    t = n * tau\n    print(n, round(C * V * (1 - math.exp(-t / tau)) * 1e6, 3))', observed: '1 6.321\n2 8.647\n3 9.502', label: 'Charge a capacitor through a resistor, in microcoulombs' },
      table: { caption: 'Four systems with the same equation', columns: ['System', 'Equilibrium', 'Time constant'],
        rows: [['Falling with linear drag', 'v = mg/b', 'm/b'], ['Capacitor charging', 'q = CV', 'RC'], ['Cooling in a room', 'T = T_room', '1/k'], ['Radioactive decay', 'N = 0', '1/λ']] },
      questions: [['An initially uncharged 4.7 µF capacitor connects to a 12 V supply through a 10 kΩ resistor. How long to reach 90 % of the full voltage?', 'τ = RC = 0.047 s, and 0.9 = 1 − e^{−t/τ} gives t = τ ln 10 = 0.108 s.']],
      source: ['OpenStax Calculus 2 · §4.5, first-order linear equations', 'https://openstax.org/books/calculus-volume-2/pages/4-5-first-order-linear-equations']
    },
    {
      id: 'check-a-solution', title: 'Check a solution two ways',
      prose: [
        'Test the law and the initial value separately. For v′ = g − v/τ a candidate must give zero residual v′ − g + v/τ at every time. The constant v = gτ passes that test but fails a release from rest. Checking a few times can disprove a solution. Verify it for all t by substitution.',
        'Compare with a second route. Keep the final time fixed and halve the Euler step, doubling the number of updates. For a smooth solution in the small-step regime, the leading global error usually halves. For the drag equation a step exceeding 2τ can instead make the numerical gap grow.'
      ],
      example: { code: 'import math\n\ng, tau = 9.8, 4.0\nvt = g * tau\nexact = lambda t: vt * (1 - math.exp(-t / tau))\nfor n in [10, 20, 40]:\n    dt = 8.0 / n\n    v = 0.0\n    for _ in range(n):\n        v += (g - v / tau) * dt\n    print(n, round(v - exact(8.0), 4))', observed: '10 1.0961\n20 0.5393\n40 0.2675', label: 'The Euler error halves when the step halves' },
      check: { prompt: 'Euler’s method with step 0.2 has error 0.27. For the same smooth problem at the same final time, assume both steps are small enough for the leading first-order error to dominate. What error do you expect with step 0.1?', choices: ['About 0.07, because it is proportional to the square', 'About 0.135, because the error is proportional to the step', 'About 0.27, because the step does not matter'], correct: 1,
        mistakes: { 0: 'A single step has a quadratic local error. How many steps are needed to reach the same time?', 2: 'Halving the step shortens the interval over which each slope is held fixed.' },
        explain: 'For a fixed final time and sufficiently small steps the leading global error is proportional to the step. Expect about 0.135.' },
      margin: { title: 'Why Euler is only a check', text: 'A first-order method needs very small steps for accuracy. For serious work, higher-order methods such as Runge–Kutta reach the same accuracy with far fewer steps, when the solution is smooth. Halve the step and compare both approximations at the same final time.', source: fnc('initial value problems and Euler’s method') },
      questions: [['A proposed formula v = gτ(1 − exp(−tτ)) rises and levels off. Check the units of the exponent and test the residual at t = 0.', 'The product tτ has units of seconds squared. Ignoring units and using numerical values in SI gives v′(0) = gτ² instead of g. A test using only τ = 1 would miss the mistake. The exponent should be −t/τ.']],
      source: fnc('initial value problems and Euler’s method')
    }
  ],
  practice: dragSpeedPractice.id
}

const gradientChapter = {
  id: gradient, title: 'Take partial derivatives and the gradient of a field', lesson: gradient,
  transition: 'The rail sampled one direction at a time. To predict a reading on any rail from a single formula for U, first reconstruct the two experiments along the coordinate axes.',
  before: 'Recall the chain rule and the dot product. A change along a rail may involve both coordinates.',
  parts: [
    {
      id: 'partial-derivatives', title: 'Hold the other variables fixed',
      prose: [
        'For U(x, y), the partial derivative ∂U/∂x is the ordinary derivative in x with y held constant, so every ordinary rule applies with y treated as a number. The second derivatives ∂²U/∂x∂y and ∂²U/∂y∂x are equal for smooth functions, which is a useful check.',
        'Numerically, each partial derivative is a central difference in one variable. If a formula for a partial derivative does not match the numeric value, the error is in the formula.'
      ],
      example: { code: 'def U(x, y):\n    return x * x * y + 3 * y * y - 2 * x\n\nh = 1e-5\nx, y = 2.0, 1.0\nprint(round((U(x + h, y) - U(x - h, y)) / (2 * h), 5), 2 * x * y - 2)\nprint(round((U(x, y + h) - U(x, y - h)) / (2 * h), 5), x * x + 6 * y)', observed: '2.0 2.0\n10.0 10.0', label: 'Compare partial derivatives with central differences' },
      questions: [['Find ∂/∂x and ∂/∂y of x²y + 3y² − 2x.', '∂/∂x = 2xy − 2 and ∂/∂y = x² + 6y.']],
      source: openstax(3, 'partial derivatives')
    },
    {
      id: 'gradient-and-force', title: 'Collect the partials into a force',
      prose: [
        'At a differentiable point the rate of change along a unit direction u is ∇U · u. When the gradient is nonzero this is largest along ∇U, and zero along a contour. A conservative force F = −∇U points toward steepest decrease. A stationary point has zero gradient, so deciding its stability requires more information.',
        'The proof that ∇U is perpendicular to a level curve uses the chain rule along the curve: U is constant, so ∇U · r′ = 0.'
      ],
      example: { code: 'import math\n\ngrad = (5.0, 3.0)\nu = (3 / 5, 4 / 5)\nprint(round(grad[0] * u[0] + grad[1] * u[1], 4), round(math.hypot(*grad), 4))', observed: '5.4 5.831', label: 'The rate along (3, 4)/5 is below the steepest rate' },
      table: { caption: 'The potential U = 2x² + xy + y² near the origin', columns: ['Point (m)', 'Gradient (N)', 'Force (N)'],
        rows: [['(1, 1)', '(5, 3)', '(−5, −3)'], ['(1, 0)', '(4, 1)', '(−4, −1)'], ['(0, 1)', '(1, 2)', '(−1, −2)']] },
      questions: [['Find the direction in which U = 2x² + xy + y² decreases fastest at (1, 0), and the rate.', 'The gradient is (4, 1), so U falls fastest along (−4, −1)/√17, at a rate of √17 = 4.12 J per metre.']],
      source: university(1, '8-2-conservative-and-non-conservative-forces', 'Example 8.6')
    },
    {
      id: 'directional-rates', title: 'Test where the gradient is not enough',
      prose: [
        'Differentiability guarantees D_u f = ∇f · u. A single linear approximation then works in every direction. Having both partial derivatives is weaker. The function xy/(x² + y²), set to 0 at the origin, has both partial derivatives equal to 0 there but is not even continuous, because it equals ½ along the diagonal.',
        'For the smooth potentials of physics the formula holds. When a model produces a function with a corner or a cusp, test the rate in several directions before using a gradient.'
      ],
      example: { code: 'def f(x, y):\n    if x == 0 and y == 0:\n        return 0.0\n    return x * y / (x * x + y * y)\n\nprint(f(0.001, 0.001), f(0.001, 0.0), f(0.0, 0.001))', observed: '0.5 0.0 0.0', label: 'Values of xy/(x² + y²) near the origin' },
      check: { prompt: 'A function has both partial derivatives at a point. Is the formula D_u f = ∇f · u then guaranteed to hold?', choices: ['No, the partials alone give no such guarantee', 'Yes, for every direction u', 'Only for the direction (1, 1)'], correct: 0,
        mistakes: { 1: 'Test the function above along y = x before accepting all directions.', 2: 'Along y = x the function jumps at the origin. Can its difference quotient converge?' },
        explain: 'The example above has partials 0 at the origin, yet on the diagonal the difference quotient is (1/2)/h. It diverges with opposite signs on the two sides of zero, so the directional derivative does not exist.' },
      questions: [['Why does a smooth potential such as 2x² + xy + y² satisfy the formula?', 'Its partial derivatives are continuous, and continuous partial derivatives guarantee differentiability.']],
      source: openstax(3, 'directional derivatives and the gradient')
    }
  ],
  practice: trapForcePractice.id
}

const lineChapter = {
  id: lineIntegral, title: 'Integrate a force along a path and decide whether work depends on the route', lesson: lineIntegral,
  transition: 'The fans were chosen to make the sideways term vanish. Let the force turn as the cart travels. Now the direction of each small displacement matters as much as its length.',
  before: 'Recall definite integration and how the gradient gives force from a potential. Sketch a route and choose a direction along it.',
  parts: [
    {
      id: 'parametrise-the-path', title: 'Turn a curve into a parameter',
      prose: [
        'To integrate along a curve, describe it by r(t) for t from a to b. A small step in t moves the particle by r′(t) dt, and the work on that step is F(r(t)) · r′(t) dt. The result is an ordinary integral in t. The same curve has many parametrisations, and they all give the same work if they go the same way.',
        'Reversing the direction of travel changes the sign of the work. This is the line-integral version of the sign of ∫ₐᵇ.'
      ],
      example: { code: 'import math\n\nR, k, n = 2.0, 3.0, 1000\nh = (math.pi / 2) / n\ntotal = 0.0\nfor i in range(n):\n    th = (i + 0.5) * h\n    x, y = R * math.cos(th), R * math.sin(th)\n    dx, dy = -R * math.sin(th), R * math.cos(th)\n    total += (-k * y * dx + k * x * dy) * h\nprint(round(total, 5), round(k * math.pi * R ** 2 / 2, 5))', observed: '18.84956 18.84956', label: 'Add the work around a quarter circle' },
      questions: [['A particle moves from (0, 0) to (2, 0) along the x axis under F = (y, x). Find the work.', 'On the axis y = 0 and dy = 0, so F · dr = y dx = 0. The work is 0.']],
      source: openstax(3, 'line integrals')
    },
    {
      id: 'conservative-forces', title: 'Use a potential when there is one',
      prose: [
        'If F = −∇U, the chain rule gives d/dt U(r(t)) = −F · r′, so the work from A to B is U(A) − U(B) whatever the route. In particular the work around any closed loop is 0. This is the fundamental theorem for line integrals.',
        'In the plane, for F = (P, Q) with continuous partial derivatives on a region without holes, F is conservative exactly when ∂P/∂y = ∂Q/∂x. The test is only a test on a region without holes: it can pass for a field with a hole in its domain.'
      ],
      example: { code: 'def force(x, y):\n    return (2 * x * y, x * x)\n\nh = 1e-5\nx, y = 0.7, 1.3\ndPdy = (force(x, y + h)[0] - force(x, y - h)[0]) / (2 * h)\ndQdx = (force(x + h, y)[1] - force(x - h, y)[1]) / (2 * h)\nprint(round(dPdy, 4), round(dQdx, 4))', observed: '1.4 1.4', label: 'Apply the cross-partial test to (2xy, x²)' },
      questions: [['Show that F = (2xy, x²) has potential U = −x²y, and find the work from (0, 0) to (1, 2).', 'dU/dx = −2xy and dU/dy = −x², so F = −∇U. The work is U(0, 0) − U(1, 2) = 0 − (−2) = 2 J.']],
      source: university(1, '7-1-work', 'Example 7.4')
    },
    {
      id: 'when-the-test-fails', title: 'Recognise a force that depends on the route',
      prose: [
        'On a stationary surface with constant normal load and kinetic friction coefficient, sliding friction does work equal to minus its magnitude times the path length. Two routes of different lengths give different work, so friction has no potential. The swirling field (−y, x) fails the cross-partial test, since ∂P/∂y = −1 and ∂Q/∂x = 1.',
        'For a field with a hole, such as (−y, x)/(x² + y²), the test passes and the integral once counterclockwise around a circle centred at the origin is still 2π. A potential does exist on any region that avoids the origin and does not wrap around it, but not on a ring.'
      ],
      example: { code: 'import math\n\nmu, m, g = 0.2, 2.0, 9.8\nfor name, length in [("straight", math.sqrt(2)), ("detour", 2.0)]:\n    print(name, round(-mu * m * g * length, 3))', observed: 'straight -5.544\ndetour -7.84', label: 'Friction work for two routes between the same points' },
      check: { prompt: 'The work of a force around a closed loop is 0.5 J. What follows?', choices: ['The force is conservative', 'The loop must have length 0.5 m', 'The force has no potential: it is not conservative'], correct: 2,
        mistakes: { 0: 'For a potential, the work depends only on the endpoints. Where does the loop end?', 1: 'A joule is a newton metre. Can you recover a distance without knowing a force?' },
        explain: 'A conservative force does zero work around every closed loop. One loop with nonzero work is enough to show there is no potential.' },
      margin: { title: 'Holes in the domain', text: 'A force that is undefined at one point, such as the field around a long straight current, can have equal cross-partial derivatives and still circulate. The test needs a region where every closed loop can be shrunk to a point.', source: openstax(3, 'conservative vector fields') },
      questions: [['A block slides up a fixed plane inclined at θ, with friction coefficient μ and a pull parallel to the plane. Compare a straight uphill path of length L with a longer detour on the same plane between the same endpoints. How does the work done by gravity and by friction depend on the route?', 'Gravity does −mgL sin θ whichever route reaches the same height. Friction does −μmg cos θ · L along the ramp and more negative work along the detour.']],
      source: university(1, '8-2-conservative-and-non-conservative-forces', 'Example 8.5')
    }
  ],
  practice: quarterTurnPractice.id
}

export const calcChapters = [derivativeChapter, ftcChapter, taylorChapter, expTrigChapter, odeChapter, gradientChapter, lineChapter]
  .map(chapter => expandChapter(chapter, calculusCases[chapter.id], [...extensionFor(chapter.id), ...transferFor(chapter.id)]))

// ---------- Applied exercises for the shared supplement chapter --------------------------------------
export const calcApplied = [
  {
    id: 'calc-pendulum-period', title: 'Applied: how big a swing can the small-angle period handle?',
    prose: [
      'A pendulum on a light rigid rod of length L has period T₀ = 2π√(L/g) for infinitesimal swings. For a release angle |θ₀| < π the exact period is T₀ divided by the arithmetic–geometric mean of 1 and cos(θ₀/2), and the Taylor expansion gives T/T₀ ≈ 1 + θ₀²/16 + 11θ₀⁴/3072. Use the exact value as the reference and decide the largest angle for which each model is within 1 %.',
      'This exercise uses three tools in order: Taylor expansion to build the approximations, a numerical routine as an independent reference, and a limiting-case check (T/T₀ → 1 as θ₀ → 0).'
    ],
    example: { code: 'import math\n\ndef agm(a, b):\n    for _ in range(30):\n        a, b = (a + b) / 2, math.sqrt(a * b)\n    return a\n\nfor th in [0.1, 0.5, 1.0, 2.0]:\n    exact = 1 / agm(1, math.cos(th / 2))\n    print(th, round(exact, 6), round(1 + th ** 2 / 16, 6), round(1 + th ** 2 / 16 + 11 * th ** 4 / 3072, 6))', observed: '0.1 1.000625 1.000625 1.000625\n0.5 1.015853 1.015625 1.015849\n1.0 1.066334 1.0625 1.066081\n2.0 1.328904 1.25 1.307292', label: 'Compare the exact period ratio with two expansions' },
    margin: { title: 'The elliptic integral behind the exact period', text: 'The exact period is a complete elliptic integral of the first kind, which has no closed form in elementary functions. The arithmetic–geometric mean is a fast way to evaluate it: each pass roughly doubles the number of correct digits.', source: ['MIT 8.01SC Classical Mechanics · oscillations', 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/'] },
    questions: [['For which release angle does 1 + θ₀²/16 first differ from the exact ratio by 1 %? Use the table of the example to bracket it.', 'The error is 0.0002 at 0.5 rad, 0.004 (0.4 %) at 1 rad and 0.079 (5.9 %) at 2 rad, so the 1 % mark lies near 1.3 rad. The next term, 11θ₀⁴/3072, accounts for most of the gap.'],
      ['How far does each approximation last?', 'Bisect the interval where the absolute difference divided by the exact ratio passes 0.01. The limits in radians are about 0.400 for the constant, 1.290 for the quadratic and 1.850 for the quartic. The error in a period differs from the pointwise error in sin θ.']],
    source: university(1, '15-4-pendulums', '§15.4, pendulums')
  },
  {
    id: 'calc-rc-charging', title: 'Applied: charging a capacitor through a resistor',
    prose: [
      'A simulation shows the capacitor voltage jumping above the 9 V supply. Should you look for a fault in the circuit or in the code? An initially uncharged 5 µF capacitor connects to an ideal constant source through 2 kΩ. Take current into the positive plate as positive and ignore inductance.',
      'The resistor takes the voltage left over after q/C. Hence R dq/dt = V − q/C. Sketch the slope at zero charge and at q = CV. Can the exact solution cross that second mark? Estimate the current when the charge reaches 90 % of CV.'
    ],
    example: { code: 'import math\n\nR, C, V = 2000.0, 5e-6, 9.0\ntau = R * C\nt90 = tau * math.log(10)\ni = V / R * math.exp(-t90 / tau)\nprint(round(tau, 4), round(t90, 6), round(i * 1000, 4), "mA")\nfor h in [0.015, 0.020, 0.022]:\n    q = 0\n    for step in range(4):\n        q += h * (V - q / C) / R\n    print(round(q / (C * V), 4))', observed: '0.01 0.023026 0.45 mA\n0.9375\n0.0\n-1.0736', label: 'Check the time, current and Euler steps', prediction: 'Predict the sign of the final charge for each step size. The first line gives τ and the 90 % time in seconds, then the current there. Each subsequent line gives the fraction after four steps.' },
    check: { prompt: 'When the real capacitor reaches 90 % of full charge, what fraction of the initial current is flowing?', choices: ['10 %', '90 %', '37 %'], correct: 0,
      mistakes: { 1: 'That fraction describes the capacitor voltage. Which voltage drives the current?', 2: 'That is the remaining fraction after one time constant. Has the charge reached 90 % then?' },
      explain: 'Only 10 % of the supply voltage remains across the same resistor. The current is 0.1 × 9 V / 2000 Ω = 0.45 mA.' },
    questions: [
      ['Solve for the missing charge. How long until 90 %?', 'Let u = CV − q. Then u′ = −u/(RC) with u(0) = CV, so q = CV(1 − exp(−t/RC)). This starts at zero and Rq′ = V exp(−t/RC) = V − q/C. The gap stays positive. With RC = 10 ms and CV = 45 µC, the gap reaches 4.5 µC at 10 ln 10 ms, about 23 ms.'],
      ['Where does the calculation first lose the physics?', 'Euler subtracts h u/(RC) from the gap each step. At h = RC the new gap vanishes too soon. Above RC it changes sign each step. Convergence requires |1 − h/(RC)| < 1, or 0 < h < 2RC. Even a convergent simulation can overshoot.'],
      ['A sensor cools toward 20 °C with a 4 s time constant. A logger samples every 6 s. Must its readings alternate?', 'No. Exact samples retain a positive fraction exp(−6/4) of the previous excess. Only a forward Euler forecast using that interval would multiply the excess by −0.5. Sampling a solution and stepping a model are different operations.']
    ],
    source: university(2, '10-5-rc-circuits', '§10.5, charging and discharging')
  },
  {
    id: 'calc-orbit-potential', title: 'Applied: why mgh works near the ground and fails far away',
    prose: [
      'The work to lift a mass m from the Earth’s surface to height h against gravity F = GMm/r² is the integral of F dr from R to R + h, which the fundamental theorem gives as GMm(1/R − 1/(R + h)). Expanding for small h/R by Taylor series gives mgh with g = GM/R², plus a correction. The potential U = −GMm/r also has gradient force −∇U = −GMm r̂/r², the same force.',
      'The exercise combines an integral, a Taylor expansion, and the gradient, and ends with a regime statement: how high can you go before mgh is off by 1 %?'
    ],
    example: { code: 'GM, R = 3.986004418e14, 6.371e6\ng = GM / R ** 2\nfor h in [1e3, 1e5, 1e6, 6.371e6]:\n    exact = GM * (1 / R - 1 / (R + h))\n    print(h, round(exact / (g * h), 5))', observed: '1000.0 0.99984\n100000.0 0.98455\n1000000.0 0.86433\n6371000.0 0.5', label: 'Compare the exact potential change with mgh' },
    questions: [['How high can the lift go before mgh overestimates the exact work by 1 %?', 'Factor the exact work as W = mgh/(1 + h/R). Expanding the remaining factor gives a first correction of −mgh·(h/R). Better still, (mgh − W)/W = h/R exactly for h > 0. The 1 % threshold is 63.71 km for the radius in the program.']],
    source: university(1, '13-3-gravitational-potential-energy-and-total-energy', '§13.3, gravitational potential energy')
  }
]
