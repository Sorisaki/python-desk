import { codingTask, mathCheck } from './math-linear.mjs'
import { derivativeRules, ftcSubstitution } from './math-physics-calc-a.mjs'
import { firstOrderOde } from './math-physics-calc-b.mjs'
import { physicsBlocks, physicsReading } from './math-physics-parts.mjs'

// Mathematics for physics: the calculus (tranche M1) and linear algebra (tranche M2) a physicist uses at work.
// Plan: research/roadmap-plan/physics-rework.md section 0b. The lessons live in math-physics-calc-*.mjs (M1) and math-physics-linear.mjs (M2).
const skill = 'math-physics'
const pair = (fn, args, want, label, next) => [fn, args, want, label, next]

export const courseNote = 'This course is the mathematics under the Physics course. Each lesson starts from a physical situation, asks you to set the mathematics up yourself, and ends by checking the result against a limit, a unit or a numerical run. It teaches the working skills of a physicist, not a full analysis course, so some proofs are only outlined and cited.'

const openingLab = codingTask('math-mp-central-slope-opening', skill, derivativeRules, 'lab', 'Estimate a velocity from positions and compare it with the derivative',
  'A particle moves along a line with position x(t) = c3·t³ + c1·t, in metres, with t in seconds. Implement velocity_estimate(c3, c1, t, h): return [estimate, exact] in m/s, where estimate is the central difference (x(t + h) − x(t − h)) / (2h) and exact is the derivative you get by differentiating x(t) by the power rule.',
  'def velocity_estimate(c3, c1, t, h):\n    pass',
  'def velocity_estimate(c3, c1, t, h):\n    def x(s):\n        return c3 * s ** 3 + c1 * s\n    estimate = (x(t + h) - x(t - h)) / (2 * h)\n    exact = 3 * c3 * t ** 2 + c1\n    return [estimate, exact]',
  [pair('velocity_estimate', [2, 1, 1.1, 0.5], [8.760000000000002, 8.260000000000002], 'A wide step', 'The estimate overshoots by c3·h² = 2 × 0.25 = 0.5, because the h² term of the cubic does not cancel.'),
   pair('velocity_estimate', [1, 0.5, 2.1, 0.1], [13.740000000000014, 13.730000000000002], 'A narrow step', 'The miss is c3·h² = 0.01, twenty-five times smaller than for h = 0.5 with the same c3, because the error scales with h².'),
   pair('velocity_estimate', [0.5, -3, 1.5, 0.2], [0.3950000000000009, 0.375], 'A negative linear term', 'The exact velocity 3 × 0.5 × 2.25 − 3 = 0.375 m/s is small because the two terms nearly cancel.'),
   pair('velocity_estimate', [4, 2, 0.7, 0.25], [8.129999999999999, 7.879999999999999], 'A steep cubic', 'The miss is 4 × 0.0625 = 0.25 m/s.'),
   pair('velocity_estimate', [-1, 2, 0.6, 0.3], [0.8300000000000004, 0.9200000000000002], 'A negative cubic', 'With c3 < 0 the estimate undershoots: the miss c3·h² is negative.')],
  ['Define the position as a small function of its own, then call it twice.', 'The exact derivative of c3·t³ + c1·t is 3·c3·t² + c1.'],
  'For a cubic the central-difference miss is exactly c3·h², so halving the step quarters the error. That h² scaling is why this estimate is the one to use when you have no formula.')

const lab = codingTask('math-mp-midpoint-impulse-lab', skill, ftcSubstitution, 'lab', 'Add up a force pulse in strips to find its impulse',
  'A force pulse F(t) = F0·sin(πt/T) acts on a cart for 0 ≤ t ≤ T. F0 is in newtons and T in seconds. The impulse is J = ∫F dt in N·s. Implement midpoint_impulse(F0, T, n): split [0, T] into n equal strips of width h = T / n, evaluate F at each strip’s midpoint (i + 0.5)·h, and return the sum of F × h.',
  'import math\n\ndef midpoint_impulse(F0, T, n):\n    pass',
  'import math\n\ndef midpoint_impulse(F0, T, n):\n    h = T / n\n    total = 0.0\n    for i in range(n):\n        t = (i + 0.5) * h\n        total += F0 * math.sin(math.pi * t / T)\n    return total * h',
  [pair('midpoint_impulse', [10, 0.2, 4], 1.3065629648763768, 'Four strips', 'Four midpoint strips give 1.3066, a little above the exact 2·F0·T/π = 1.2732.'),
   pair('midpoint_impulse', [10, 0.2, 100], 1.2732919061200114, 'A hundred strips', 'With 100 strips the sum agrees with 2·F0·T/π = 1.27324 to five digits.'),
   pair('midpoint_impulse', [50, 0.01, 10], 0.31962266107498305, 'A short, strong pulse', 'The exact impulse is 2·F0·T/π = 0.3183 N·s, and ten strips give 0.3196. The answer scales with F0 × T.'),
   pair('midpoint_impulse', [8, 0.5, 20], 2.549098968636475, 'A long weak pulse', 'Twenty strips are already within 0.1 % of the exact 2.5465.'),
   pair('midpoint_impulse', [2, 1, 6], 1.2879011017187578, 'A one-second pulse', 'Six strips: the sum is 1.2879 against the exact 1.2732.')],
  ['The strip width is h = T / n. The midpoint of strip i is (i + 0.5) × h.', 'Add F(midpoint) × h to a running total inside a for loop over range(n).'],
  'Each term is force times time, so the sum has units of N·s. The midpoint sum converges quickly because its error shrinks like 1/n², and the exact value 2·F0·T/π is a check on any n.')

const application = codingTask('math-mp-time-to-fraction', skill, firstOrderOde, 'application', 'Find when a falling object reaches a fraction of its terminal speed',
  'An object of mass m kilograms falls from rest with linear drag: m·dv/dt = m·g − b·v, with b in kg/s and g = 9.8 m/s². Its speed approaches the terminal speed v_t = m·g / b. Implement time_to_fraction(m, b, f): return the time in seconds at which v first reaches f × v_t, for 0 < f < 1. Solve the equation yourself, as in the lesson, and do not step it numerically.',
  'import math\n\ndef time_to_fraction(m, b, f):\n    pass',
  'import math\n\ndef time_to_fraction(m, b, f):\n    return (m / b) * math.log(1 / (1 - f))',
  [pair('time_to_fraction', [2, 0.5, 0.5], 2.772588722239781, 'Half the terminal speed', 'The time constant is m/b = 4 s, and half the terminal speed takes 4 ln 2 = 2.77 s.'),
   pair('time_to_fraction', [2, 0.5, 0.9], 9.210340371976184, 'Ninety percent', '4 ln 10 = 9.21 s: each extra factor of ten in the remaining gap costs 2.3 time constants.'),
   pair('time_to_fraction', [80, 15, 0.63], 5.30267879116729, 'A skydiver-sized object', 'm/b = 5.33 s, and at about 63 % of the terminal speed one time constant has almost passed.'),
   pair('time_to_fraction', [0.01, 0.002, 0.99], 23.025850929940454, 'A light object, 99 %', 'm/b = 5 s and ln 100 = 4.6, so 23 s.'),
   pair('time_to_fraction', [70, 10, 0.95], 20.97012591487793, 'A heavy object, 95 %', 'm/b = 7 s and ln 20 = 3.0, so 21 s.')],
  ['Solve m dv/dt = mg − bv from rest: the speed is v = v_t (1 − e^(−bt/m)).', 'Set v = f·v_t, so e^(−bt/m) = 1 − f, and take the natural logarithm.'],
  'The time depends on mass and drag only through m/b, and on f only through ln(1/(1 − f)). The terminal speed cancels, so the answer is the same for any g.')

const diagnostic = codingTask('math-mp-python-decay-value', skill, firstOrderOde, 'diagnostic', 'Python readiness · evaluate an exponential decay',
  'A quantity decays as v(t) = v0·e^(−t/τ). Implement decay_value(v0, tau, t): return v(t). Use math.exp.',
  'import math\n\ndef decay_value(v0, tau, t):\n    pass', 'import math\n\ndef decay_value(v0, tau, t):\n    return v0 * math.exp(-t / tau)',
  [pair('decay_value', [10, 2, 2], 3.6787944117144233, 'One time constant', 'After one time constant the value is 10/e = 3.679.'),
   pair('decay_value', [5, 0.5, 1.5], 0.24893534183931973, 'Three time constants', 'e^(−3) = 0.0498, and 5 × 0.0498 = 0.249.'),
   pair('decay_value', [1, 4, 8], 0.1353352832366127, 'Two time constants', 'e^(−2) = 0.1353.'),
   pair('decay_value', [3, 1.5, 0.3], 2.4561922592339456, 'A short time', 'The exponent is −0.2, so the value falls by about 18 %.')],
  ['import math gives you math.exp(x), which is e raised to the power x.', 'Divide t by tau first: the exponent has no units.'],
  'Writing math.exp(-t) / tau divides the wrong thing: the whole exponent must be −t/τ.')

const diagnostic2 = codingTask('math-mp-python-euler-decay', skill, firstOrderOde, 'diagnostic', 'Python readiness · step a decay forward in a loop',
  'A quantity obeys dv/dt = −v/τ. Starting at v0, take steps times the update v += −v / tau × dt, each of duration dt, and return the final v. Implement euler_decay(v0, tau, dt, steps).',
  'def euler_decay(v0, tau, dt, steps):\n    pass', 'def euler_decay(v0, tau, dt, steps):\n    v = v0\n    for _ in range(steps):\n        v += -v / tau * dt\n    return v',
  [pair('euler_decay', [10, 2, 0.5, 1], 7.5, 'One step', 'v changes by −10/2 × 0.5 = −2.5.'),
   pair('euler_decay', [10, 2, 0.5, 4], 3.1640625, 'Four steps', 'Each step multiplies v by 1 − dt/τ = 0.75, so v = 10 × 0.75⁴.'),
   pair('euler_decay', [1, 3, 0.5, 3], 0.5787037037037037, 'Three steps', 'The factor is 1 − 0.5/3 per step, applied three times.'),
   pair('euler_decay', [8, 4, 1.5, 5], 0.762939453125, 'Coarse steps', 'The factor is 0.625 per step.')],
  ['Keep v in one name and update it inside a for loop that repeats steps times.', 'The rate uses the current v, so update with v += −v / tau × dt.'],
  'Using the starting v0 in every step instead of the updated v gives a straight line, not a decay.')

const check = mathCheck('math-mp-first-order-relaxation', 'Math readiness · read a relaxation equation', skill, firstOrderOde,
  'A falling object starts from rest and obeys m dv/dt = mg − bv. Which statement is correct?',
  ['The speed approaches mg/b, and the gap to mg/b shrinks by a factor e every m/b seconds', 'The speed grows without limit, because gravity never stops acting', 'The speed approaches mg/b, and the gap to mg/b halves every m/b seconds'], 0,
  'Writing u = v − mg/b gives m du/dt = −bu, so u = u0·e^(−bt/m). The gap shrinks by a factor e each time bt/m grows by 1, that is, every m/b seconds. It halves only every (m/b) ln 2 seconds.')
const check2 = mathCheck('math-mp-time-constant', 'Math readiness · use the time constant', skill, firstOrderOde,
  'The same object has m/b = 4 s. What fraction of the terminal speed has it reached after 4 s?',
  ['1 − 1/e, about 63 %', '1/e, about 37 %', '50 %'], 0,
  'v/v_t = 1 − e^(−t/τ), and at t = τ this is 1 − 1/e = 0.632. The value 1/e is the fraction of the gap still left.')

export const physicsMaths = {
  id: 'physics-maths', title: 'Mathematics for physics', skill, courseNote,
  summary: 'Set up derivatives, integrals, series and first-order equations from a physical description, then use gradients and line integrals for forces and potentials. Explore rotations, flux, circulation and the limits of Stokes’ theorem.',
  blocks: physicsBlocks, openingLab, lab, application, diagnostics: [diagnostic, diagnostic2], checks: [check, check2],
  mathObjective: firstOrderOde, pythonObjectives: ['loops-total', 'py-test-compose'],
  pythonEvidence: [{ key: 'py-check-reading@1@original', objective: 'py-test-compose' }],
  mathNeeds: 'Recognise a relaxation equation and read its time constant.',
  pythonNeeds: 'Evaluate an exponential with math.exp and step a rate equation forward in a loop.',
  pythonBridge: {
    heading: 'Evaluate math.exp and update a value in a loop',
    prose: ['math.exp(x) is e raised to the power x. Build the whole exponent first, as in math.exp(-t / tau), so the division by the time constant happens inside the call.',
      'v += rate * dt adds the rate times the step to the current v. The rate must be computed from the current v on every pass, not from the starting value, or the loop draws a straight line instead of a curve.'],
    example: { code: 'import math\n\ntau, dt = 2.0, 0.5\nv = 10.0\nfor step in range(1, 5):\n    v += -v / tau * dt\n    print(step, round(v, 4), round(10 * math.exp(-step * dt / tau), 4))', observed: '1 7.5 7.788\n2 5.625 6.0653\n3 4.2188 4.7237\n4 3.1641 3.6788' },
    prompt: 'Predict the middle column and the last column of the first line. Do the two columns agree, and which one is exact?',
    answer: 'The first step gives 7.5 from the rate and 7.788 from the exponential. The loop is Euler’s method, so it is slightly low each step; the exponential is the exact solution.'
  },
  reading: physicsReading
}
