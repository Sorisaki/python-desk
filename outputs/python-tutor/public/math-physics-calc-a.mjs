import { mathBlock } from './math-linear.mjs'

// Mathematics for physics, tranche M1, lessons 1 to 4: analytic single-variable calculus.
// Derivative rules, the fundamental theorem and substitution, Taylor series, and exp, sin and cos.
// Sources: OpenStax Calculus vols. 1 and 2, Active Calculus, MIT 8.01SC (mechanics uses each tool). Prose is our own.
export const derivativeRules = 'mp-calc-derivative-rules'
export const ftcSubstitution = 'mp-calc-ftc-substitution'
export const taylor = 'mp-calc-taylor'
export const expTrig = 'mp-calc-exp-trig'

const centralCode = [
  'import math',
  '',
  'm, A, w = 2.0, 0.3, 4.0',
  '',
  'def K(t):',
  '    v = A * w * math.cos(w * t)',
  '    return 0.5 * m * v ** 2',
  '',
  'def dK(t):',
  '    return -m * A ** 2 * w ** 3 * math.sin(w * t) * math.cos(w * t)',
  '',
  'def central(f, t, h=1e-5):',
  '    return (f(t + h) - f(t - h)) / (2 * h)',
  '',
  'for t in [0.1, 0.2, 0.4]:',
  '    print(t, round(dK(t), 6), round(central(K, t), 6))'
].join('\n')

const productCode = [
  'import math',
  '',
  'def f(t):',
  '    return t * math.exp(-2 * t)',
  '',
  'def central(f, t, h=1e-5):',
  '    return (f(t + h) - f(t - h)) / (2 * h)',
  '',
  'for t in [1.0, 2.0]:',
  '    product_rule = (1 - 2 * t) * math.exp(-2 * t)',
  '    wrong = 1 * (-2 * math.exp(-2 * t))',
  '    print(t, round(product_rule, 6), round(central(f, t), 6), round(wrong, 6))'
].join('\n')

const hCode = [
  'import math',
  '',
  'exact = math.cos(1.0)',
  'for h in [0.1, 0.01, 0.001]:',
  '    forward = (math.sin(1.0 + h) - math.sin(1.0)) / h',
  '    centred = (math.sin(1.0 + h) - math.sin(1.0 - h)) / (2 * h)',
  '    print(h, "%.1e" % abs(forward - exact), "%.1e" % abs(centred - exact))'
].join('\n')

const impulseCode = [
  'import math',
  '',
  'F0, T = 10.0, 0.2',
  '',
  'def force(t):',
  '    return F0 * math.sin(math.pi * t / T)',
  '',
  'def midpoint(f, a, b, n):',
  '    h = (b - a) / n',
  '    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h',
  '',
  'exact = 2 * F0 * T / math.pi',
  'for n in [4, 16, 64, 256]:',
  '    est = midpoint(force, 0, T, n)',
  '    print(n, round(est, 5), round(abs(est - exact), 6))',
  'print("FTC:", round(exact, 5))'
].join('\n')

const rodCode = [
  'L, c = 2.0, 3.0',
  'n = 1000',
  'h = L / n',
  'mass = 0.0',
  'moment = 0.0',
  'for i in range(n):',
  '    x = (i + 0.5) * h',
  '    dm = c * x ** 2 * h',
  '    mass += dm',
  '    moment += x * dm',
  'print(round(mass, 4), round(moment / mass, 4))',
  'print(c * L ** 3 / 3, 3 * L / 4)'
].join('\n')

const blowCode = [
  'def midpoint(f, a, b, n):',
  '    h = (b - a) / n',
  '    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h',
  '',
  'def f(x):',
  '    return 1 / x ** 2',
  '',
  'for n in [10, 100, 1000]:',
  '    print(n, round(midpoint(f, -1, 1, n), 1))',
  'print("antiderivative -1/x gives", (-1 / 1) - (-1 / -1))'
].join('\n')

const sinCode = [
  'import math',
  '',
  'def sin_taylor(x, terms):',
  '    total = 0.0',
  '    term = x',
  '    for k in range(terms):',
  '        total += term',
  '        term *= -x * x / ((2 * k + 2) * (2 * k + 3))',
  '    return total',
  '',
  'for theta in [0.1, 0.5, 1.0, 2.0]:',
  '    exact = math.sin(theta)',
  '    linear = sin_taylor(theta, 1)',
  '    cubic = sin_taylor(theta, 2)',
  '    print(theta, round(exact, 5), round(100 * (linear - exact) / exact, 2), round(100 * (cubic - exact) / exact, 4))'
].join('\n')

const cubeCode = [
  'import math',
  '',
  'for theta in [0.4, 0.2, 0.1, 0.05]:',
  '    error = theta - math.sin(theta)',
  '    print(theta, round(error / theta ** 3, 5))'
].join('\n')

const lnCode = [
  'import math',
  '',
  'def ln_series(x, terms):',
  '    return sum((-1) ** (k + 1) * x ** k / k for k in range(1, terms + 1))',
  '',
  'for x in [0.5, 1.5]:',
  '    print(x, [round(ln_series(x, n), 3) for n in [5, 10, 20]], round(math.log(1 + x), 3))'
].join('\n')

const shmCode = [
  'import math',
  '',
  'w = 3.0',
  'x0, v0 = 0.2, 0.6',
  'a, b = x0, v0 / w',
  '',
  'def x(t):',
  '    return a * math.cos(w * t) + b * math.sin(w * t)',
  '',
  'def second(f, t, h=1e-4):',
  '    return (f(t + h) - 2 * f(t) + f(t - h)) / h ** 2',
  '',
  'for t in [0.0, 0.5, 1.0]:',
  '    print(t, round(x(t), 5), round(second(x, t), 3), round(-w * w * x(t), 3))',
  'print(round(math.sqrt(a * a + b * b), 5))'
].join('\n')

const expSeriesCode = [
  'import math',
  '',
  'def exp_series(x, terms):',
  '    total = 1.0',
  '    term = 1.0',
  '    for n in range(1, terms):',
  '        term *= x / n',
  '        total += term',
  '    return total',
  '',
  'for terms in [2, 3, 5, 8, 12]:',
  '    print(terms, round(exp_series(1.0, terms), 6))',
  'print(round(math.e, 6))'
].join('\n')

const eulerFormulaCode = [
  'import math',
  '',
  'def exp_series(z, terms):',
  '    total = 1',
  '    term = 1',
  '    for n in range(1, terms):',
  '        term = term * z / n',
  '        total = total + term',
  '    return total',
  '',
  'z = exp_series(1j * 1.0, 30)',
  'print(round(z.real, 6), round(math.cos(1.0), 6))',
  'print(round(z.imag, 6), round(math.sin(1.0), 6))',
  'p = exp_series(1j * math.pi, 30)',
  'print(round(p.real, 6), round(p.imag, 6))'
].join('\n')

export const calcABlocks = [
  mathBlock(derivativeRules, 'Differentiate products, quotients and compositions', [
    'A mass on a spring moves as x(t) = A sin(ωt). Its speed is v = dx/dt and its kinetic energy is K = ½mv². How fast is K changing at time t? That rate is the power the spring delivers to the mass, and a physicist wants it as a formula in m, A, ω and t, not as one number read from a table. A central difference, (K(t + h) − K(t − h)) / 2h, gives the number at one instant. The differentiation rules give the formula for every instant at once.',
    'Predict before reading on. At t = 0 the mass passes through the centre x = 0 at full speed. Is its kinetic energy rising, falling or momentarily steady there? Decide, then read on.',
    'The building blocks are d/dt tⁿ = n tⁿ⁻¹, d/dt sin ωt = ω cos ωt, d/dt cos ωt = −ω sin ωt, d/dt eᵏᵗ = k eᵏᵗ and d/dt ln t = 1/t. Rules combine them. Sums and constant multiples pass straight through. The product rule is (uv)′ = u′v + uv′, the quotient rule is (u/v)′ = (u′v − uv′)/v², and the chain rule is (f(g(t)))′ = f′(g(t)) · g′(t): the outer slope, evaluated at the inner function, times the inner slope.',
    'The chain rule is the one physics uses most, because one quantity depends on a second quantity that depends on time. Here v = Aω cos ωt, so K = ½mA²ω² cos²(ωt). The outer function is u², with slope 2u. The inner function is cos ωt, with slope −ω sin ωt. Multiply: dK/dt = ½mA²ω² · 2cos(ωt) · (−ω sin ωt) = −mA²ω³ sin(ωt) cos(ωt). At t = 0 the sine is 0, so K is steady there: it is at its maximum, which is why a fast mass at the centre is neither gaining nor losing energy for an instant.',
    'Treat a derived formula as a claim to test. The program compares the rule with a central difference at three times. The central difference has an error that shrinks like h², so with h = 10⁻⁵ the two columns should agree to about nine digits. Agreement at generic times is strong evidence, and disagreement names the slip: a missing factor of ω, a lost sign, a dropped inner derivative.'
  ], centralCode,
  '0.1 -4.131971 -4.131971\n0.2 -5.757544 -5.757544\n0.4 0.336235 0.336235',
  ['What is the derivative with respect to t of sin²(3t)?', ['6 sin(3t) cos(3t)', '2 sin(3t) cos(3t)', '2 sin(3t)'], 0,
    'Outer: u² has slope 2u = 2 sin 3t. Inner: sin 3t has slope 3 cos 3t. Multiply the two to get 6 sin(3t) cos(3t). Dropping the 3 forgets the inner slope, and dropping the cosine forgets to differentiate the inside at all.'],
  { predict: 'Before running, predict the sign of dK/dt at t = 0.1 s, when the mass is still moving away from the centre at close to full speed, and at t = 0.4 s, when ωt is close to π/2. Then check the table.',
    columns: ['t (s)', 'v = Aω cos ωt (m/s)', 'dK/dt from the rule (W)', 'central difference (W)'],
    rows: [['0.1', '1.1053', '−4.131971', '−4.131971'], ['0.2', '0.836', '−5.757544', '−5.757544'], ['0.4', '−0.035', '0.336235', '0.336235']],
    subgoals: [
      { lines: [1, 7], label: 'Write K(t) from the speed v = Aω cos ωt', note: 'K depends on v, and v depends on t. That nesting is what the chain rule unpicks.' },
      { lines: [9, 10], label: 'Write the rate you derived by hand', note: 'Outer slope times inner slope: −mA²ω³ sin(ωt) cos(ωt).' },
      { lines: [12, 16], label: 'Compare it with a central difference at three times', note: 'Both columns must agree to the digits shown.' }
    ],
    mistakes: { 1: 'That is d/dt of sin²(t). The inner function is 3t, so its slope 3 has to multiply the answer.', 2: '2 sin(3t) is the outer slope alone. The chain rule also multiplies by the derivative of the inside, 3 cos(3t).' },
    experiment: { prompt: 'Each program tests a derivative rule against numbers. Before running, predict which column breaks.', inputs: [
      { id: 'product-rule', label: 'Test the product rule on t·e⁻²ᵗ, and a tempting wrong rule', code: productCode, observed: '1.0 -0.135335 -0.135335 -0.270671\n2.0 -0.054947 -0.054947 -0.036631',
        explanation: 'The product rule (1 − 2t)e⁻²ᵗ matches the central difference at both times. The wrong rule, which multiplies the two separate derivatives (u′v′), gives a different number each time, so it is not a rule at all.' },
      { id: 'step-size', label: 'Compare forward and central differences as h shrinks', code: hCode, observed: '0.1 4.3e-02 9.0e-04\n0.01 4.2e-03 9.0e-06\n0.001 4.2e-04 9.0e-08',
        explanation: 'The forward difference error falls by 10 each time h falls by 10, so it shrinks like h. The central difference falls by 100, so it shrinks like h². That is why the lesson uses the central difference to check formulas.' }
    ] },
    reflection: { question: 'At t = 0 the rule and the central difference agree on dK/dt = 0. Would a formula with a wrong factor, such as −mA²ω² sin(ωt) cos(ωt), also pass at t = 0?', answer: 'Yes. Every term contains sin(ωt), which is 0 at t = 0, so any wrong constant factor still gives 0. Test a derived formula at generic points, as the table does at t = 0.1, 0.2 and 0.4 s, and never at a symmetric point alone.' } }),
  mathBlock(ftcSubstitution, 'Set up an integral and evaluate it with the fundamental theorem', [
    'A pulse of force F(t) = F₀ sin(πt/T) acts on a cart for T seconds. The impulse J = ∫F dt changes the cart’s momentum, but the force varies, so J is not “force × time”. Slice [0, T] into n strips of width h = T/n. On each strip the force is nearly constant, so the strip contributes about F(tᵢ)h. Adding the strips gives a Riemann sum, and as n grows the sum settles on one number, the definite integral. Choosing what a slice contributes is the physics. Evaluating the sum is calculus.',
    'Shrinking strips works but is slow. The fundamental theorem of calculus says that if G′ = f on [a, b], then ∫ₐᵇ f dt = G(b) − G(a). Numerical Calculus showed the converse: the rate of change of a running total is the quantity being summed. So to integrate, you look for an antiderivative by running the differentiation rules backwards.',
    'Substitution is the chain rule run backwards. In ∫₀ᵀ F₀ sin(πt/T) dt, let u = πt/T. Then du = (π/T) dt, so dt = (T/π) du, and the limits t = 0 and t = T become u = 0 and u = π. The integral is F₀(T/π) ∫₀^π sin u du = F₀(T/π) · [−cos u]₀^π = 2F₀T/π. The factor T/π is the inner slope returning as a divisor. With F₀ = 10 N and T = 0.2 s, the impulse is about 1.2732 N·s.',
    'The theorem has hypotheses. It needs the integrand to be continuous on [a, b], or at least bounded. Applied blindly to ∫₋₁¹ dx/x², the antiderivative −1/x gives −2, a negative answer for a function that is positive everywhere. The experiment below shows the Riemann sums disagree: they grow without limit, which is the honest answer that the integral does not exist. A physicist who meets an infinity checks which hypothesis failed before trusting either number.'
  ], impulseCode,
  '4 1.30656 0.033323\n16 1.27529 0.002048\n64 1.27337 0.000128\n256 1.27325 8e-06\nFTC: 1.27324',
  ['What is ∫₀ᵀ sin(πt/T) dt, with T a positive constant?', ['2T/π', '2', 'T/π'], 0,
    'Let u = πt/T, so dt = (T/π) du and u runs from 0 to π. Then T/π times ∫₀^π sin u du = T/π times 2, which is 2T/π. Writing 2 forgets the factor from dt, and T/π is half the answer.'],
  { predict: 'Before running, predict roughly how the error changes when the strips are four times as many, and whether the sum will sit above or below 1.27324 for n = 4.',
    columns: ['Strips n', 'Midpoint sum (N·s)', 'Error against 2F₀T/π'],
    rows: [['4', '1.30656', '0.033323'], ['16', '1.27529', '0.002048'], ['64', '1.27337', '0.000128'], ['256', '1.27325', '0.000008']],
    subgoals: [
      { lines: [1, 6], label: 'Describe the pulse: its size F₀ and length T', note: 'The impulse is the integral of this force over the pulse.' },
      { lines: [8, 10], label: 'Add up one strip per index at its midpoint', note: 'Each strip is f(midpoint) times its width h.' },
      { lines: [12, 16], label: 'Compare the sums with the theorem’s answer', note: 'The error shrinks about sixteen-fold for four times the strips.' }
    ],
    mistakes: { 1: 'The 2 is the integral of sin u from 0 to π. The substitution u = πt/T also rescales dt by T/π, so the answer carries that factor.', 2: 'T/π is the scaling factor from dt alone. It still has to multiply the value 2 of the integral of sin u.' },
    experiment: { prompt: 'Each program sets up a sum or tests the theorem. Before running, predict what it prints.', inputs: [
      { id: 'rod-setup', label: 'Set up the mass and centre of a rod with density 3x² kg/m', code: rodCode, observed: '8.0 1.5\n8.0 1.5',
        explanation: 'Each slice has mass dm = λ(x) dx. The total mass is ∫λ dx = cL³/3 = 8 kg. The centre is ∫x λ dx divided by the mass, and the antiderivative gives 3L/4 = 1.5 m, beyond the middle because the far end is heavier.' },
      { id: 'inverse-square', label: 'Apply the midpoint sum to 1/x² across x = 0', code: blowCode, observed: '10 47.4\n100 491.5\n1000 4932.8\nantiderivative -1/x gives -2.0',
        explanation: 'The sums grow roughly tenfold with every tenfold increase in n, so they do not settle. The antiderivative formula still returns −2, which is meaningless because 1/x² is not bounded near 0. The theorem needs a continuous integrand on the whole interval. Across a singularity you must take one-sided limits, and for 1/x² they diverge.' }
    ] },
    reflection: { question: 'Why does a physicist set up the sum before looking for an antiderivative?', answer: 'The setup states what the physics claims: that a thin slice contributes its own piece and that the pieces add. Whether an antiderivative exists in closed form is a separate question about the function. With the sum written down, the midpoint rule still gives a number when no formula exists, and it checks any formula you do find.' } }),
  mathBlock(taylor, 'Linearise and expand with Taylor series', [
    'A pendulum of length L obeys θ″ = −(g/L) sin θ. For general swinging motion the period involves an elliptic integral. Physicists replace sin θ by θ, which gives simple harmonic motion with period 2π√(L/g). The replacement is a Taylor expansion, and the useful question is how small “small” is.',
    'Near a point a, a smooth function is closely matched by the polynomial whose derivatives at a equal the function’s: f(x) ≈ f(a) + f′(a)(x − a) + f″(a)/2! (x − a)² + … + f⁽ⁿ⁾(a)/n! (x − a)ⁿ. The first two terms are the tangent line from Numerical Calculus, now called the linearisation. At a = 0 the standard series are sin x = x − x³/3! + x⁵/5! − …, cos x = 1 − x²/2! + x⁴/4! − …, eˣ = 1 + x + x²/2! + …, and (1 + x)ⁿ ≈ 1 + nx for small x.',
    'Near the expansion point the first nonzero omitted term often estimates the error. For sin θ ≈ θ, the first omitted term is −θ³/6, so the relative error is about θ²/6. At θ = 0.1 rad that is 0.17 %. At 1 rad it is about 17 % (the table shows 18.84 %, because the next term matters too), and at 2 rad the linear model is off by more than 100 %. A physicist therefore states the regime: the estimate puts the 1 % boundary near 0.245 rad. Checking against sine gives a safe range |θ| ≤ 0.24 rad, about 14°. At zero the values agree exactly.',
    'The same move appears everywhere. A potential U near a stable minimum a has U′(a) = 0, so U ≈ U(a) + ½U″(a)(x − a)², which gives a linear restoring force when U″(a) > 0. In a quartic well U = bx⁴ with b positive the bottom is flat and the leading force is cubic. The relativistic kinetic energy (γ − 1)mc² reduces to ½mv² for v ≪ c. Each time, the expansion isolates the leading behaviour and tells you where it fails. A series is not always valid: it can have a radius of convergence, and the experiment below shows a series that diverges just outside it.'
  ], sinCode,
  '0.1 0.09983 0.17 -0.0001\n0.5 0.47943 4.29 -0.054\n1.0 0.84147 18.84 -0.9671\n2.0 0.9093 119.95 -26.6833',
  ['Which is the Maclaurin series of cos x through the x² term?', ['1 − x²/2', '1 − x²', '1 − x/2'], 0,
    'cos 0 = 1, cos′ 0 = −sin 0 = 0 and cos″ 0 = −cos 0 = −1, so the x² coefficient is −1/2! = −1/2. The coefficient of x is 0, not −1/2, and the factorial 2! = 2 divides the coefficient of x².'],
  { predict: 'Before running, predict the relative error of sinθ ≈ θ at θ = 0.1 and at θ = 1. Use θ²/6 as the estimate.',
    columns: ['θ (rad)', 'sin θ', 'Error of sinθ ≈ θ (%)', 'Error of sinθ ≈ θ − θ³/6 (%)'],
    rows: [['0.1', '0.09983', '0.17', '−0.0001'], ['0.5', '0.47943', '4.29', '−0.054'], ['1.0', '0.84147', '18.84', '−0.9671'], ['2.0', '0.9093', '119.95', '−26.6833']],
    subgoals: [
      { lines: [3, 9], label: 'Add the series terms of sin one at a time', note: 'Each pass multiplies the last term by −x² and divides by the next two factorial factors.' },
      { lines: [11, 14], label: 'Take the one-term and two-term approximations at each angle', note: 'sin_taylor(θ, 1) is θ itself. sin_taylor(θ, 2) is θ − θ³/6.' },
      { lines: [15, 15], label: 'Print the percentage error of each against math.sin', note: 'The linear error grows like θ², and the cubic error like θ⁴.' }
    ],
    mistakes: { 1: 'That is cos x as −x² with no factorial. Each series term is a derivative divided by n!.', 2: 'cos x is an even function, so it has no odd powers: its derivative at 0 is 0.' },
    experiment: { prompt: 'Each program tests how the error behaves. Before running, predict what it prints.', inputs: [
      { id: 'error-scales-as-cube', label: 'Divide the error of sinθ ≈ θ by θ³', code: cubeCode, observed: '0.4 0.16534\n0.2 0.16633\n0.1 0.16658\n0.05 0.16665',
        explanation: 'The ratio settles at 1/6 = 0.16667 as θ falls, so the error is about θ³/6, exactly the first omitted term. Halving θ cuts the error by eight.' },
      { id: 'radius-of-convergence', label: 'Add terms of the series for ln(1 + x) at x = 0.5 and at x = 1.5', code: lnCode, observed: '0.5 [0.407, 0.405, 0.405] 0.405\n1.5 [1.753, -2.403, -96.829] 0.916',
        explanation: 'At x = 0.5 the partial sums settle on ln 1.5. At x = 1.5 they swing between larger and larger values, because that series converges only for −1 < x ≤ 1. The endpoints need separate checks. At −1 the terms add to the negative harmonic series.' }
    ] },
    reflection: { question: 'The pendulum’s amplitude is doubled from 0.2 rad to 0.4 rad. By what factor does the relative error of the small-angle approximation grow?', answer: 'The relative error is about θ²/6, so doubling θ makes it four times larger: from about 0.67 % to about 2.7 %. If the physics needs better than 1 %, the second pendulum has left the regime where sinθ ≈ θ is acceptable and needs the cubic term.' } }),
  mathBlock(expTrig, 'Solve x′ = kx and x″ = −ω²x with exponentials, sines and cosines', [
    'Two equations appear in physics more than any others. The equation x′ = kx describes growth or decay, including the shrinking gap from full charge in an RC circuit. The equation x″ = −ω²x describes an undamped harmonic oscillator with ω > 0. Both are solved by asking which functions keep their shape under differentiation.',
    'The function with f′ = kf and f(0) = 1 is eᵏᵗ. Its Taylor series Σ (kt)ⁿ/n! shows why: differentiating term by term moves every term down one place and multiplies it by k, which returns k times the same series. With k < 0 it is decay with time constant 1/|k|.',
    'For x″ = −ω²x, differentiate cos ωt twice and you get −ω² cos ωt, and the same for sin ωt. The equation is linear and homogeneous, so sums and constant multiples of solutions are solutions: every x(t) = a cos ωt + b sin ωt works. These functions form a two-dimensional space, since two numbers a and b pick one of them. That is why a second-order equation needs two initial conditions. At t = 0, x(0) = a and x′(0) = ωb, so a = x₀ and b = v₀/ω.',
    'The same motion can be written as one cosine, a cos ωt + b sin ωt = A cos(ωt − φ), with amplitude A = √(a² + b²) and φ = atan2(b, a) when A > 0. At A = 0 phase is undefined. The free-spring lesson in Physics uses a plus inside the cosine, so reverse the phase sign there. With a = b = 0.2 m and ω = 3 rad/s, the minus convention gives π/4. Both descriptions must give a positive launch velocity of 0.6 m/s. Euler’s formula joins both families: e^{iθ} = cos θ + i sin θ, which you see by adding the series of eˣ at x = iθ and sorting real and imaginary terms into the series of cos and sin. So e^{iωt} solves x″ = −ω²x, and its real and imaginary parts are the cosine and sine solutions. Physicists use complex exponentials for oscillations because they differentiate as easily as e^{kt}; later lessons build on this.'
  ], shmCode,
  '0.0 0.2 -1.8 -1.8\n0.5 0.21365 -1.923 -1.923\n1.0 -0.16977 1.528 1.528\n0.28284',
  ['A mass starts at x₀ = 0.2 m with velocity v₀ = 0.6 m/s on a spring with ω = 3 rad/s. What is x(t)?', ['0.2 cos 3t + 0.2 sin 3t', '0.2 cos 3t + 0.6 sin 3t', '0.2 cos 3t + 1.8 sin 3t'], 0,
    'The cosine coefficient is x₀ = 0.2. The velocity at t = 0 is ωb, so b = v₀/ω = 0.6/3 = 0.2. Using v₀ itself as b forgets the factor ω that the chain rule puts in the derivative, and multiplying by ω instead of dividing gives 1.8.'],
  { predict: 'Before running, predict the amplitude of the motion from a = 0.2 and b = 0.2, and whether x″ and −ω²x will agree at all three times.',
    columns: ['t (s)', 'x(t) (m)', 'x″ by central difference', '−ω²x'],
    rows: [['0', '0.2', '−1.8', '−1.8'], ['0.5', '0.21365', '−1.923', '−1.923'], ['1.0', '−0.16977', '1.528', '1.528']],
    subgoals: [
      { lines: [3, 5], label: 'Read a and b off the initial conditions', note: 'a = x₀ and b = v₀/ω.' },
      { lines: [7, 11], label: 'Write the solution and a second difference', note: 'The second difference approximates x″ with an error that shrinks as h².' },
      { lines: [13, 15], label: 'Check x″ = −ω²x and print the amplitude', note: 'Both columns must match, and A = √(a² + b²).' }
    ],
    mistakes: { 1: 'v₀ is the slope at t = 0, and the slope of b sin ωt at 0 is ωb. So b = v₀/ω, not v₀.', 2: 'The derivative of b sin ωt at 0 is ωb, so dividing, not multiplying, recovers b from v₀.' },
    experiment: { prompt: 'Each program checks a series against a function. Before running, predict how fast the partial sums converge.', inputs: [
      { id: 'exp-series', label: 'Add terms of the series for eˣ at x = 1', code: expSeriesCode, observed: '2 2.0\n3 2.5\n5 2.708333\n8 2.718254\n12 2.718282\n2.718282',
        explanation: 'Five terms already give 2.70833 and twelve agree with e = 2.718282 to six digits. The factorials in the denominators make the terms fall faster than any geometric series.' },
      { id: 'euler-formula', label: 'Add the series of e^{iθ} and compare with cos θ and sin θ', code: eulerFormulaCode, observed: '0.540302 0.540302\n0.841471 0.841471\n-1.0 0.0',
        explanation: 'The real part of the series equals cos θ and the imaginary part equals sin θ, at θ = 1 and at θ = π, where e^{iπ} = −1 with imaginary part 0. Euler’s formula is a statement about series.' }
    ] },
    reflection: { question: 'Why does x″ = −ω²x need two numbers to pick out one motion, while x′ = kx needs only one?', answer: 'The solutions of x′ = kx are the multiples C e^{kt} of one function, a one-dimensional family fixed by x(0). The solutions of x″ = −ω²x are the combinations a cos ωt + b sin ωt of two independent functions, a two-dimensional family. Two quantities, the position and the velocity at one moment, are needed to choose a and b.' } })
]

export const calcAReading = {
  [derivativeRules]: { heading: 'Differentiate products, quotients and compositions', prose: ['Every rule comes from the limit definition, and each one is checked here against a central difference. The chain rule is the physicist’s workhorse: the derivative of a function of a function is the outer slope, evaluated at the inner function, times the inner slope.', 'Dimensional analysis checks a derivative before any number does. dK/dt must have units of watts, and every factor in −mA²ω³ sin(ωt) cos(ωt) supplies kg, m² and s⁻³, which multiply to kg·m²/s³.'], prompt: 'Differentiate U(t) = ½k A² cos²(ωt) with respect to t, and say what the minus sign means physically.', answer: 'dU/dt = −kA²ω cos(ωt) sin(ωt). The potential energy of the spring falls while the mass speeds up, because x² is shrinking toward 0. The kinetic energy rate is the same size with the opposite sign when the total is constant, as it must be for the energy to be conserved.', source: ['OpenStax Calculus, Volume 1 · derivative rules and the chain rule (chapter and section numbers to check locally)', 'https://openstax.org/details/books/calculus-volume-1'] },
  [ftcSubstitution]: { heading: 'Set up an integral and evaluate it with the fundamental theorem', prose: ['An integral is a limit of sums, and setting it up means saying what one slice contributes. The fundamental theorem then evaluates it from an antiderivative, and substitution handles an inner function by changing the variable and the limits together.', 'Check the answer by units as well as numbers. An impulse has units of newton-seconds, so a substitution result that lost the factor T would have the wrong units of newtons.'], prompt: 'A rod of length L has density λ(x) = λ₀ x/L. Set up and evaluate its mass and its centre of mass.', answer: 'The mass of a slice is λ dx, so M = ∫₀ᴸ λ₀ x/L dx = λ₀L/2. The first moment is ∫₀ᴸ x λ₀ x/L dx = λ₀L²/3. So x_cm = (λ₀L²/3)/(λ₀L/2) = 2L/3, two thirds of the way to the heavy end.', source: ['OpenStax Calculus, Volume 1 · the fundamental theorem of calculus and substitution (chapter and section numbers to check locally)', 'https://openstax.org/details/books/calculus-volume-1'] },
  [taylor]: { heading: 'Linearise and expand with Taylor series', prose: ['A Taylor polynomial matches a function and its first derivatives at a point. The linearisation is the tangent line, and the next term estimates the size of the error and so the regime where the model is valid.', 'State the regime as a number. “Small angle” is not an answer; “|θ| < 0.24 rad for 1 % accuracy” is, and it follows from the first omitted term.'], prompt: 'Expand √(1 + x) to order x² and use it to approximate γ = 1/√(1 − v²/c²) for v = 0.1c.', answer: '√(1 + x) ≈ 1 + x/2 − x²/8. For 1/√(1 − u) with u = v²/c² = 0.01, the binomial series gives 1 + u/2 + 3u²/8 = 1.005 + 0.0000375 = 1.0050375. The exact value is 1.0050378, so the quadratic approximation in u is accurate to about 3 × 10⁻⁷.', source: ['OpenStax Calculus, Volume 2 · Taylor and Maclaurin series (chapter and section numbers to check locally)', 'https://openstax.org/details/books/calculus-volume-2'] },
  [expTrig]: { heading: 'Solve x′ = kx and x″ = −ω²x with exponentials, sines and cosines', prose: ['The two equations that matter most in physics have familiar solutions. x′ = kx is solved by Ce^{kt}, and x″ = −ω²x by a cos ωt + b sin ωt, a two-dimensional space of motions fixed by the position and the velocity at one moment.', 'Euler’s formula e^{iθ} = cos θ + i sin θ lets one complex exponential carry both the cosine and the sine. The amplitude of the combined motion is √(a² + b²).'], prompt: 'A mass is released from rest at x₀ = 0.05 m on a spring with ω = 12 rad/s. Write x(t), the speed at x = 0 and the maximum acceleration.', answer: 'v₀ = 0 gives b = 0, so x = 0.05 cos 12t. The speed at the centre is the amplitude times ω: 0.05 × 12 = 0.6 m/s. The acceleration is −ω²x, so its maximum size is ω²A = 144 × 0.05 = 7.2 m/s².', source: ['MIT 8.01SC Classical Mechanics · simple harmonic motion (lecture and notes to check locally)', 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/'] }
}
