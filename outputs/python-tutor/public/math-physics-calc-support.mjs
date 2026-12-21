import { derivativeRules, ftcSubstitution, taylor, expTrig } from './math-physics-calc-a.mjs'
import { firstOrderOde, gradient, lineIntegral } from './math-physics-calc-b.mjs'

// Lesson notes, Python guides and study starts for Mathematics for physics, tranche M1.
export const calcPractice = {
  [derivativeRules]: 'math-book-mp-power-rate',
  [ftcSubstitution]: 'math-book-mp-rod-centre',
  [taylor]: 'math-book-mp-sin-terms',
  [expTrig]: 'math-book-mp-shm-initial',
  [firstOrderOde]: 'math-book-mp-drag-speed',
  [gradient]: 'math-book-mp-trap-force',
  [lineIntegral]: 'math-book-mp-quarter-turn'
}

const oc1 = '`openstax-calculus` (Vol. 1, derivatives; section numbers to check locally)'
const oc2 = '`openstax-calculus` (Vol. 2, series and differential equations; section numbers to check locally)'
const oc3 = '`openstax-calculus` (Vol. 3, partial derivatives, gradients and line integrals; section numbers to check locally)'
const acs = '`active-calculus-single` (preview-first treatment of rates and accumulation; section numbers to check locally)'
const mit801 = '`mit-8.01sc` (mechanics applications of each tool; lecture numbers to check locally)'

export const calcNotes = {
  [derivativeRules]: {
    key: 'The derivative of a function of a function is the **outer slope at the inner function, times the inner slope**: (f(g(t)))′ = f′(g(t)) g′(t). Check any derived formula against a central difference at several generic times, never at a symmetric point alone.',
    terms: [['chain rule', 'the derivative of f(g(t)) is f′(g(t)) times g′(t)'], ['product rule', '(uv)′ = u′v + uv′'], ['central difference', '(f(t + h) − f(t − h)) / 2h, whose error shrinks like h²'], ['generic point', 'a value where no term of the formula happens to vanish']],
    pitfall: 'Differentiating the outside and forgetting the inside. d/dt sin²(3t) is 6 sin(3t) cos(3t), not 2 sin(3t) cos(3t): the inner slope 3 must multiply the answer.',
    contrast: {
      bad: 'dK = lambda t: -m * A**2 * w**2 * math.sin(w * t) * math.cos(w * t)   # inner slope w dropped once',
      fixed: 'dK = lambda t: -m * A**2 * w**3 * math.sin(w * t) * math.cos(w * t)   # one w from v, one from each factor',
      why: 'The two versions agree at t = 0, where sin(wt) is 0, and disagree by a factor of w elsewhere. Only a check at generic times, such as 0.1 and 0.2 s, exposes the dropped factor.'
    },
    sources: [oc1, acs, mit801]
  },
  [ftcSubstitution]: {
    key: 'An integral is a limit of sums, and **setting it up means saying what one slice contributes**. The fundamental theorem then gives ∫ₐᵇ f = G(b) − G(a) for an antiderivative G, and substitution is the chain rule run backwards, with the limits changed along with the variable.',
    terms: [['Riemann sum', 'the sum of f at a point in each strip times the strip width'], ['antiderivative', 'a function whose derivative is f'], ['substitution', 'writing u = g(t), replacing dt by du / g′(t) and changing the limits to g(a) and g(b)'], ['impulse', 'the integral of a force over time, J = ∫F dt']],
    pitfall: 'Substituting u = πt/T and forgetting that dt = (T/π) du. The factor T/π is what gives an impulse its units of N·s, so a result without it has the wrong units.',
    contrast: {
      bad: 'exact = 2 * F0        # integral of sin(u) from 0 to pi, but dt was never converted',
      fixed: 'exact = 2 * F0 * T / math.pi   # the factor T/pi comes from dt = (T/pi) du',
      why: 'The midpoint sum for F0 = 10 N and T = 0.2 s settles on 1.27324 N·s, not 20. The sum is the check that exposes the missing factor.'
    },
    sources: [oc1, acs, mit801]
  },
  [taylor]: {
    key: 'Near a point a, f(x) ≈ f(a) + f′(a)(x − a) + f″(a)/2 · (x − a)² + …. The **first omitted term estimates the error**, so every approximation comes with a stated regime. For sin θ ≈ θ the relative error is about θ²/6.',
    terms: [['Taylor polynomial', 'the polynomial whose derivatives at a match those of f up to a chosen order'], ['linearisation', 'the first two terms, the tangent line'], ['regime', 'the range of inputs where an approximation meets a stated accuracy'], ['radius of convergence', 'the distance from the centre within which the full series converges']],
    pitfall: 'Writing “small angle” without a number. The approximation sin θ ≈ θ is within 1 % for |θ| up to 0.24 rad. At 1 rad it is off by 19 %.',
    contrast: {
      bad: 'omega = math.sqrt(g / L)   # used for a 60 degree release, since "pendulums are SHM"',
      fixed: 'if abs(theta0) <= 0.24:   # sin(theta) = theta to 1 %\n    omega = math.sqrt(g / L)',
      why: 'The linear model is a claim about small angles. Stating the regime from the first omitted term, θ²/6 < 0.01, tells you when it is safe.'
    },
    sources: [oc2, acs, mit801]
  },
  [expTrig]: {
    key: 'x′ = kx is solved by Ce^{kt}, and x″ = −ω²x by **a cos ωt + b sin ωt**, a two-dimensional space fixed by x(0) = a and x′(0) = ωb. Euler’s formula e^{iθ} = cos θ + i sin θ lets one complex exponential carry both.',
    terms: [['time constant', 'the τ in e^{−t/τ}, the time for a decay to fall by a factor of e'], ['superposition', 'sums and multiples of solutions of a homogeneous linear equation are again solutions'], ['amplitude', 'A = √(a² + b²) for x = a cos ωt + b sin ωt'], ['Euler’s formula', 'e^{iθ} = cos θ + i sin θ']],
    pitfall: 'Using the initial velocity itself as the sine coefficient. x′(0) = ωb, so b = v₀/ω. With v₀ = 0.6 m/s and ω = 3 rad/s, b is 0.2 m, not 0.6.',
    contrast: {
      bad: 'a, b = x0, v0   # b should have units of metres, but v0 is in m/s',
      fixed: 'a, b = x0, v0 / w   # x\'(0) = w * b',
      why: 'The coefficient of sin(ωt) is a length. Dividing the speed by ω gives metres, and the units check catches the slip before any number does.'
    },
    sources: [oc2, '`openstax-calculus` (Vol. 2, power series and Euler’s formula; section numbers to check locally)', mit801]
  },
  [firstOrderOde]: {
    key: 'For x′ = (x_eq − x)/τ the solution is **x(t) = x_eq + (x₀ − x_eq)e^{−t/τ}**. Read the equilibrium and the time constant off the equation first, then check any solution by substituting it back and by comparing with Euler steps.',
    terms: [['separable equation', 'one that can be written $g(x) dx = h(t) dt$ and integrated on both sides'], ['terminal speed', 'the speed at which drag balances the other forces, so dv/dt = 0'], ['equilibrium', 'a value where the rate of change is zero'], ['residual', 'the amount by which a proposed solution fails to satisfy the equation']],
    pitfall: 'Trusting a solution because its shape looks right. A wrong exponent −tτ still rises and levels off, but its residual is 19.9 at t = 0.5 s. Substitute the solution back into the equation at times when it is still changing.',
    contrast: {
      bad: 'v = vt * (1 - math.exp(-t * tau))   # right shape, wrong exponent',
      fixed: 'v = vt * (1 - math.exp(-t / tau))   # exponent is -t divided by the time constant',
      why: 'τ has units of seconds, so t/τ has no units and can sit in an exponent. t·τ has units of s², which cannot.'
    },
    sources: ['Boyce, DiPrima and Meade, Elementary Differential Equations and Boundary Value Problems, 12th edition (§1.1, §1.2 and the start of §2.2)', 'Kleppner and Kolenkow, An Introduction to Mechanics, 2nd edition (§3.6, viscosity)', 'Driscoll and Braun, Fundamentals of Numerical Computation (§6.2, Euler’s method)']
  },
  [gradient]: {
    key: 'The **gradient** ∇f = (∂f/∂x, ∂f/∂y) points in the direction of steepest increase and its length is that rate. The rate along a unit vector u is ∇f · u, and a force from a potential is F = −∇U, perpendicular to the lines of constant U.',
    terms: [['partial derivative', 'the derivative in one variable with the others held fixed'], ['gradient', 'the vector of all the partial derivatives'], ['directional derivative', 'the rate of change along a unit vector, ∇f · u'], ['equipotential', 'a curve or surface on which the potential is constant']],
    pitfall: 'Expecting the force to point at the minimum of the potential. A cross term such as xy skews the well. At (1, 1) m for U = 2x² + xy + y², the force (−5, −3) N is not along (−1, −1).',
    contrast: {
      bad: 'force = [-x, -y]   # "points at the origin, like a spring"',
      fixed: 'force = [-(4 * x + y), -(x + 2 * y)]   # minus the gradient of U',
      why: 'The force is minus the gradient. It points straight at the centre only when U depends on x and y in the same way, as in an isotropic spring.'
    },
    sources: [oc3, mit801, '`openstax-university-physics` (Vol. 1, potential energy and conservative forces; section numbers to check locally)']
  },
  [lineIntegral]: {
    key: 'Along a path r(t), **W = ∫ F(r(t)) · r′(t) dt**. If F = −∇U, then W = U(A) − U(B) and depends only on the endpoints. Friction and swirling fields fail that test, and a field with a hole in its domain can pass the cross-partial test and still fail.',
    terms: [['parametrisation', 'a description of the path as r(t) for t from a to b'], ['line integral', 'the integral of F · dr along a path'], ['conservative field', 'one with F = −∇U, whose work depends only on the endpoints'], ['closed loop', 'a path that ends where it began']],
    pitfall: 'Multiplying the force by the straight-line distance between the endpoints. The work is the sum of F · dr along the actual path, and for friction the length of the route changes the answer.',
    contrast: {
      bad: 'W = fx * (x1 - x0) + fy * (y1 - y0)   # force at the start times the displacement',
      fixed: 'W = work(field, path, dpath, t0, t1)   # sum F(r(t)) . r\'(t) h along the path',
      why: 'A force that varies along the path cannot be pulled out of the integral. Only a constant force gives F · Δr.'
    },
    sources: [oc3, mit801, '`openstax-university-physics` (Vol. 1, work and the line integral; section numbers to check locally)']
  }
}

export const calcGuides = {
  'python-central-difference': {
    heading: 'Pass a function to another function',
    label: 'See how Python passes a formula into a slope function',
    lesson: 'functions-inputs',
    objective: derivativeRules,
    goal: 'Write a formula as a function, then hand it to a slope function that calls it twice.',
    prose: [
      'A function is a value like any other, so another function can take it as an argument. In slope(f, t), the name f stands for whichever function you pass, and f(t + h) calls it.',
      'The slope function does not know the formula. It only evaluates f at two nearby inputs and divides the change by the gap, which is why one slope function checks any derivative.'
    ],
    example: { code: 'def square(t):\n    return t * t\n\ndef slope(f, t, h=0.5):\n    return (f(t + h) - f(t - h)) / (2 * h)\n\nprint(slope(square, 3))\nprint(slope(square, 3, 0.1))', observed: '6.0\n6.000000000000005' },
    prompt: 'Predict both lines. The exact derivative of t² at 3 is 6. Why is a central difference exact for a quadratic?',
    answer: 'The first line prints 6.0 and the second 6.000000000000005: the same slope plus a rounding speck, because 0.1 is not stored exactly. The central difference of a quadratic is exact in algebra because the h² terms cancel: ((t + h)² − (t − h)²) / 2h = 2t. For a cubic or any other smooth function the error is proportional to h².',
    trace: { columns: ['Call', 'f(t + h)', 'f(t − h)', 'Slope'], rows: [['slope(square, 3)', '12.25', '6.25', '6.0'], ['slope(square, 3, 0.1)', '9.61', '8.41', '6.000000000000005']] },
    practice: calcPractice[derivativeRules]
  },
  'python-midpoint-loop': {
    heading: 'Add one slice at a time in a loop',
    label: 'See how Python adds one midpoint strip per pass',
    lesson: 'loops-total',
    objective: ftcSubstitution,
    goal: 'Loop over strip numbers, place each midpoint, and add its slice to a running total.',
    prose: [
      'range(n) gives 0 to n − 1, one value per strip. The midpoint of strip i is (i + 0.5) × h, so the first strip is centred at h/2, not at 0.',
      'Start the total before the loop and add each slice inside it, as in any running total. Print inside the loop once to watch the sum grow.'
    ],
    example: { code: 'n = 4\nh = 1.0 / n\ntotal = 0.0\nfor i in range(n):\n    x = (i + 0.5) * h\n    total += x * x * h\n    print(i, x, total)', observed: '0 0.125 0.00390625\n1 0.375 0.0390625\n2 0.625 0.13671875\n3 0.875 0.328125' },
    prompt: 'Predict the last total. The exact integral of x² from 0 to 1 is 1/3.',
    answer: 'The four slices add to 0.328125, close to 1/3 = 0.3333. With more strips the midpoint sum approaches 1/3, and its error shrinks like 1/n².',
    trace: { columns: ['i', 'Midpoint x', 'Slice x²h', 'Total'], rows: [['0', '0.125', '0.00390625', '0.00390625'], ['1', '0.375', '0.03515625', '0.0390625'], ['2', '0.625', '0.09765625', '0.13671875'], ['3', '0.875', '0.19140625', '0.328125']] },
    practice: calcPractice[ftcSubstitution]
  },
  'python-series-terms': {
    heading: 'Build each term from the one before it',
    label: 'See how Python builds a series term from the previous term',
    lesson: 'loops-total',
    objective: taylor,
    goal: 'Keep the current term in one name, add it to a total, then update it with a ratio.',
    prose: [
      'Each term of the sine series equals the previous term times −x² / ((2k + 2)(2k + 3)). Updating term in place avoids computing a large factorial each time.',
      'Add the term before updating it. If you update first, the first term, x itself, is skipped.'
    ],
    example: { code: 'x = 0.5\nterm = x\ntotal = 0.0\nfor k in range(3):\n    total += term\n    print(k, term, total)\n    term *= -x * x / ((2 * k + 2) * (2 * k + 3))', observed: '0 0.5 0.5\n1 -0.020833333333333332 0.4791666666666667\n2 0.00026041666666666666 0.47942708333333334' },
    prompt: 'Predict the three terms. Which power of x does the term for k = 2 contain?',
    answer: 'The terms are x, −x³/6 and x⁵/120, so k = 2 holds x⁵. The total after three terms is 0.479427, within 2 × 10⁻⁶ of sin 0.5 = 0.479426.',
    trace: { columns: ['k', 'term', 'total after adding'], rows: [['0', '0.5', '0.5'], ['1', '−0.0208333', '0.479167'], ['2', '0.000260417', '0.479427']] },
    practice: calcPractice[taylor]
  },
  'python-return-pair': {
    heading: 'Return two numbers and unpack them',
    label: 'See how Python returns and unpacks two coefficients',
    lesson: 'functions-return',
    objective: expTrig,
    goal: 'Return the cosine and sine coefficients together, and split them into two names.',
    prose: [
      'A function can return a list of two numbers, and a, b = result splits it into two names. The order is part of the contract: here the cosine coefficient comes first.',
      'Write the units in a comment. a is a length, and b = v0 / w is also a length, which is how you notice a missing division.'
    ],
    example: { code: 'import math\n\ndef coefficients(x0, v0, w):\n    return [x0, v0 / w]\n\na, b = coefficients(0.2, 0.6, 3.0)\nprint(a, b, round(math.sqrt(a * a + b * b), 5))', observed: '0.2 0.19999999999999998 0.28284' },
    prompt: 'Predict the three printed values. What does the third one mean?',
    answer: 'a = 0.2 and b = 0.2 (it prints as 0.19999999999999998, because 0.6 / 3.0 is not exact in binary), and the amplitude is √(0.04 + 0.04) = 0.28284 m, the largest displacement the mass reaches.',
    trace: { columns: ['Name', 'Formula', 'Value'], rows: [['a', 'x₀', '0.2'], ['b', 'v₀ / ω', '0.2'], ['amplitude', '√(a² + b²)', '0.28284']] },
    practice: calcPractice[expTrig]
  },
  'python-euler-loop': {
    heading: 'Step a rate equation forward in a loop',
    label: 'See how Python steps an equation forward with a loop',
    lesson: 'loops-range',
    objective: firstOrderOde,
    goal: 'Update a speed once per time step using the rate at the current speed.',
    prose: [
      'v += (g − v / tau) * dt adds the rate times the step to the current speed. The rate on the right uses the old v, which is what makes this Euler’s method.',
      'The number of steps is the elapsed time divided by the step: round(t_end / dt) is safer than a while loop on a float clock.'
    ],
    example: { code: 'g, tau, dt = 9.8, 4.0, 1.0\nv = 0.0\nfor step in range(3):\n    v += (g - v / tau) * dt\n    print(step + 1, round(v, 4))', observed: '1 9.8\n2 17.15\n3 22.6625' },
    prompt: 'Predict the three speeds. Each step adds less than the one before. Why?',
    answer: 'The speeds are 9.8, 17.15 and 22.6625. The rate g − v/τ shrinks as v grows, because drag grows with speed. The speed is heading for the terminal speed gτ = 39.2 m/s.',
    trace: { columns: ['Step', 'Rate g − v/τ', 'New v'], rows: [['1', '9.8', '9.8'], ['2', '7.35', '17.15'], ['3', '5.5125', '22.6625']] },
    practice: calcPractice[firstOrderOde]
  },
  'python-return-vector': {
    heading: 'Return a vector of two components',
    label: 'See how Python returns a force as two components',
    lesson: 'functions-return',
    objective: gradient,
    goal: 'Return the x and y components of a force from a function, and read each with an index.',
    prose: [
      'A force in the plane has two components, so the function returns a list [Fx, Fy]. F[0] is the horizontal part and F[1] the vertical part.',
      'Keep the sign convention in one place. If the potential is U, return the negative of each partial derivative, so a forgotten minus sign shows in a single line.'
    ],
    example: { code: 'def force(x, y):\n    return [-(4 * x + y), -(x + 2 * y)]\n\nF = force(1.0, 1.0)\nprint(F, F[0], F[1])\nprint(force(0.0, 0.0))', observed: '[-5.0, -3.0] -5.0 -3.0\n[-0.0, -0.0]' },
    prompt: 'Predict both lines. Why is the force zero at the origin?',
    answer: 'At (1, 1) the force is [−5.0, −3.0]. At the origin both partial derivatives vanish, so the force is [-0.0, -0.0], which equals zero: the minimum of the potential is an equilibrium.',
    trace: { columns: ['x', 'y', 'Fx = −(4x + y)', 'Fy = −(x + 2y)'], rows: [['1', '1', '−5', '−3'], ['0', '0', '0', '0']] },
    practice: calcPractice[gradient]
  },
  'python-path-sum': {
    heading: 'Evaluate a field along a path and add the dot products',
    label: 'See how Python sums force dotted with step along a path',
    lesson: 'loops-range',
    objective: lineIntegral,
    goal: 'At each parameter value, find the point, the velocity and the force, then add their dot product times the step.',
    prose: [
      'A path function returns the pair (x, y) for a parameter t, and x, y = path(t) unpacks it. A second function returns the velocity r′(t) in the same way.',
      'The loop adds fx * dx + fy * dy times the step h, which is F · dr for one slice. Use the midpoint of each parameter interval, as in the integral lesson.'
    ],
    example: { code: 'n = 4\nh = 1.0 / n\ntotal = 0.0\nfor i in range(n):\n    t = (i + 0.5) * h\n    x, y = t, t\n    fx, fy = -y, x\n    total += (fx * 1 + fy * 1) * h\n    print(i, (x, y), (fx, fy), total)', observed: '0 (0.125, 0.125) (-0.125, 0.125) 0.0\n1 (0.375, 0.375) (-0.375, 0.375) 0.0\n2 (0.625, 0.625) (-0.625, 0.625) 0.0\n3 (0.875, 0.875) (-0.875, 0.875) 0.0' },
    prompt: 'Predict the total. The swirl field (−y, x) is perpendicular to the straight path y = x. What does that say about the work?',
    answer: 'The work is 0.0. On the line y = x the force (−y, x) is perpendicular to the direction (1, 1), so F · dr = 0 at every step. The force turns the particle around the origin and does no work along a radial path.',
    trace: { columns: ['i', 'Point', 'Force', 'F · (1, 1)'], rows: [['0', '(0.125, 0.125)', '(−0.125, 0.125)', '0'], ['1', '(0.375, 0.375)', '(−0.375, 0.375)', '0'], ['2', '(0.625, 0.625)', '(−0.625, 0.625)', '0'], ['3', '(0.875, 0.875)', '(−0.875, 0.875)', '0']] },
    practice: calcPractice[lineIntegral]
  }
}

export const calcStarts = [
  ['Be able to find a slope numerically, as in Shrink the interval and compare with a benchmark. Here the slope function takes any formula, and checks every derivative rule.', 'python-central-difference'],
  ['Be able to total signed rate-times-width strips, as in Use each width and keep the sign. Here the strips become midpoint slices of a physical integrand.', 'python-midpoint-loop'],
  ['Be able to find a tangent line, as in Use the rate to predict a nearby value. Here the tangent line gains correction terms, and each one is added by a loop.', 'python-series-terms'],
  ['Know the chain rule and that sin and cos differentiate into each other. Here two initial conditions fix the two coefficients.', 'python-return-pair'],
  ['Be able to step a rate rule forward, as in Build a path from a rate rule. Here the rule depends on the state itself, and an exact solution checks it.', 'python-euler-loop'],
  ['Be able to differentiate a formula by hand and to read a vector as two components. Here each component is a partial derivative of one potential.', 'python-return-vector'],
  ['Know the dot product and the chain rule along a curve. Here the force is dotted with the step along a path and the dot products are added.', 'python-path-sum']
]
