import { numericProblem } from './physics-study.mjs'
import { practice } from './studio-defs.mjs'
import { symbolicProblem } from './physics-symbolic.mjs'

// Physics B3 (slice P1c): problems that read the Mechanics simulations ("predict, run, explain").
//
// Each simulation in physics-sims.mjs has two or three problems on its lesson part:
//   - a written problem. The first values are predicted by hand from the calculus or linear algebra of the lesson, and the
//     last is read off the run, so the learner has to compare a prediction with the simulation. Its hints follow the expert
//     sequence of physics-problems-mechanics.mjs (Picture, Principle, Set up, Check). tests/physics-sim-problems.test.mjs
//     recomputes every answer by running the model in the practice runner.
//   - one or two Python functions graded at several parameter points, so a lucky number cannot pass, with the named slips
//     a learner is likely to make (see physics-symbolic.mjs).

const hints = (picture, principle, setup, check) => ['Picture. ' + picture, 'Principle. ' + principle, 'Set up. ' + setup, 'Check. ' + check]
const written = (id, skill, objective, rung, title, answer, { prompt, hint, explanation, mistake }) =>
  numericProblem('physics-' + id, 'physics-' + skill, 'physics-' + objective, title, answer, {
    kind: 'transfer', rung, prompt, category: 'sim-' + skill, hints: hint, explanation,
    ...(mistake?.[1] ? { misconceptions: { [JSON.stringify(mistake[0])]: mistake[1] } } : {})
  })
const coded = (id, skill, objective, rung, title, prompt, starter, solution, tests, hint, takeaway) =>
  ({ ...practice('physics-' + id, 'physics-' + skill, 'independent', title, {
    objective: 'physics-' + objective, prompt, starter, solution, hints: hint, tests,
    study: { sample: 0, takeaway, feedback: tests.map(test => test.label + '.') }
  }), optional: true, rung })

const g = 9.81
const log2 = Math.log2

// ---- Drag (Motion, constant acceleration) --------------------------------------------------------------------
const dragPredict = written('sim-drag-predict', 'motion', 'acceleration', 'two', 'Predict a quadratic-drag fall, then run it', [17, 6, 29], {
  prompt: 'Open the drag simulation in this lesson and keep its starting settings: quadratic drag, terminal speed 30 m/s, a ball dropped from rest at 150 m. Before you run it, predict from v(t) = v_t tanh(g t / v_t) with g = 9.81 m/s². Enter [speed after 2 s in m/s, time in s until the speed is within 5% of terminal, speed on reaching the ground in m/s], each rounded to the nearest whole number. Then run the simulation and check each value against the chart and the summary.',
  hint: hints('Sketch v(t) falling from 0 and flattening at −30 m/s. Mark where it reaches 95% of the way.',
    'Quadratic drag gives dv/dt = −g(1 + v|v|/v_t²). Separating variables and integrating gives the tanh form. The ground speed needs the position, or the shortcut below.',
    'Speed at 2 s: 30 tanh(9.81 × 2 / 30). Within 5%: tanh(s) = 0.95 so s = atanh(0.95) ≈ 1.83 and t = s v_t / g. For the ground, v² = v_t²(1 − e^(−2gh/v_t²)).',
    'No drag would give 19.6 m/s after 2 s and 54.2 m/s at the ground. Drag must make both smaller, and the speed must stay below 30.'),
  explanation: '30 tanh(0.654) = 17.2 m/s, so 17. tanh(s) = 0.95 at s = 1.83, so t = 1.83 × 30/9.81 = 5.6 s, so 6. From 150 m, v² = 900(1 − e^(−0.327)) gives 29.4 m/s, so 29. The simulation steps the same ODE with RK4 and its closed-form curve lies on top of the simulated one. A drop with no drag lands at 54 m/s, so ignoring drag nearly doubles the predicted speed.'
})

const dragFraction = coded('sim-drag-fraction', 'motion', 'acceleration', 'standard', 'Time to reach a fraction of terminal speed under linear drag',
  'Under linear drag a ball dropped from rest has speed v_t(1 − e^(−t/τ)) with τ = v_t/g. Implement time_to_fraction(vt, frac, g): return the time at which the speed reaches the fraction frac (0 < frac < 1) of the terminal speed vt, on a planet with gravitational acceleration g. Solve the equation for t yourself; do not step through time.',
  'import math\n\ndef time_to_fraction(vt, frac, g):\n    pass',
  'import math\n\ndef time_to_fraction(vt, frac, g):\n    tau = vt / g\n    return tau * math.log(1 / (1 - frac))',
  symbolicProblem({
    fn: 'time_to_fraction', reference: (vt, frac, gg) => vt / gg * Math.log(1 / (1 - frac)), label: 'time to the fraction',
    points: [[20, 0.95, g], [5, 0.4, g], [40, 0.9, 1.62], [12, 0.63, g]],
    others: {
      'forgot-tau': (vt, frac) => Math.log(1 / (1 - frac)),
      'log-of-fraction': (vt, frac, gg) => -vt / gg * Math.log(frac),
      'straight-line': (vt, frac, gg) => frac * vt / gg
    },
    messages: {
      'forgot-tau': 'This is the time in units of τ. Multiply by τ = v_t/g to get seconds.',
      'log-of-fraction': 'You solved for e^(−t/τ) = frac. The speed is v_t(1 − e^(−t/τ)), so e^(−t/τ) is 1 − frac, the part of the speed still missing.',
      'straight-line': 'This treats the speed as growing at a constant rate g. Drag slows the growth, so reaching a fraction takes longer than frac × τ.'
    }
  }),
  ['Set v_t(1 − e^(−t/τ)) = frac × v_t and solve for e^(−t/τ) first.', 'Take the natural logarithm and keep track of the sign: 1 − frac is below 1, so its logarithm is negative.'],
  'Linear drag turns the speed into an exponential approach: 95% takes about 3τ and 63% takes one τ. The simulation shows the same numbers because it steps the ODE that this formula solves.')

// ---- Spring (oscillations) -----------------------------------------------------------------------------------
const springPredict = written('sim-spring-predict', 'wave-motion', 'spring-motion', 'two', 'Predict how a cubic term changes the period, then run it', [628, 606, 426], {
  prompt: 'In the spring simulation the mass is 0.5 kg and k = 50 N/m. Predict first, then run it. Enter [the harmonic period in ms, the period in ms predicted by the first-order correction T = T₀/(1 + 3βA²/(8k)) for β = 2000 N/m³ and a release from rest at 0.05 m, the period in ms the simulation measures for the same β released from 0.2 m], each rounded to the nearest whole number. Read the last value from the summary under the chart.',
  hint: hints('Sketch x(t) for a small and a large release. A stiffening spring pushes back harder than Hooke says at large x.',
    'Hooke’s law is the first Taylor term of the force, so the harmonic period 2π√(m/k) holds for any amplitude. A cubic term makes the effective stiffness grow with the amplitude, which changes the frequency to first order.',
    'T₀ = 2π√(0.5/50). The correction factor is 1 + 3 × 2000 × 0.05² / (8 × 50). For the last value, set the starting displacement to 0.2 m and run.',
    'A stiffening spring must have a shorter period than the harmonic one, and a bigger swing must shorten it more.'),
  explanation: 'T₀ = 2π √(0.5/50) = 0.6283 s, so 628 ms. The correction factor is 1 + 3 × 2000 × 0.0025/400 = 1.0375, giving 605.6 ms, so 606. The simulation measures 606 ms for that small swing, so the correction works. At 0.2 m the correction says 393 ms but the simulation measures 426 ms: the first-order formula is only good while βA²/k is small, and beyond that the whole series matters.',
})

const springPeriod = coded('sim-spring-period', 'wave-motion', 'spring-motion', 'standard', 'First-order period of a spring with a cubic term',
  'A mass m on a spring with restoring force −kx − βx³ is released from rest at displacement amp. For small βA²/k the angular frequency is ω ≈ √(k/m) (1 + 3βA²/(8k)). Implement spring_period(m, k, beta, amp): return the period in seconds from this frequency.',
  'import math\n\ndef spring_period(m, k, beta, amp):\n    pass',
  'import math\n\ndef spring_period(m, k, beta, amp):\n    w0 = math.sqrt(k / m)\n    w = w0 * (1 + 3 * beta * amp ** 2 / (8 * k))\n    return 2 * math.pi / w',
  symbolicProblem({
    fn: 'spring_period', reference: (m, k, beta, amp) => 2 * Math.PI / (Math.sqrt(k / m) * (1 + 3 * beta * amp ** 2 / (8 * k))), label: 'period with the correction',
    points: [[0.5, 40, 2000, 0.05], [2, 50, 2000, 0.1], [1, 150, -1000, 0.05], [0.2, 30, 500, 0.1]],
    others: {
      'harmonic-only': (m, k) => 2 * Math.PI * Math.sqrt(m / k),
      'wrong-sign': (m, k, beta, amp) => 2 * Math.PI / (Math.sqrt(k / m) * (1 - 3 * beta * amp ** 2 / (8 * k))),
      'multiplied': (m, k, beta, amp) => 2 * Math.PI / Math.sqrt(k / m) * (1 + 3 * beta * amp ** 2 / (8 * k)),
      'assumed-frequency': (m, k, beta, amp) => 2 * Math.PI / (10 * (1 + 3 * beta * amp ** 2 / (8 * k))),
      'half-factor': (m, k, beta, amp) => 2 * Math.PI / (Math.sqrt(k / m) * (1 + 3 * beta * amp ** 2 / (4 * k)))
    },
    messages: {
      'harmonic-only': 'This is the Hooke period. It ignores β, so it cannot change with the amplitude. Apply the correction factor to ω.',
      'wrong-sign': 'The correction is 1 + 3βA²/(8k): a positive β stiffens the spring and raises ω.',
      'multiplied': 'The factor corrects ω, not the period. A larger ω means a shorter period, so divide by it (T = 2π/ω).',
      'assumed-frequency': 'You used the frequency of the simulation’s spring, 10 rad/s, for every spring. ω₀ = √(k/m) changes with the mass and the stiffness you are given.',
      'half-factor': 'The factor 3βA²/(4k) corrects ω², not ω. Taking the square root halves it, so the correction to ω is 3βA²/(8k).'
    }
  }),
  ['First get ω₀ = √(k/m), then the corrected ω, then T = 2π/ω.', 'Check that β = 0 gives the Hooke period 2π√(m/k) whatever amp is.'],
  'The first Taylor term of a force gives a period independent of amplitude. The next odd term makes the frequency depend on A², and the correction fails when βA²/k is not small, as the simulation shows at 0.2 m.')

const eulerEnergy = coded('sim-spring-euler-energy', 'wave-motion', 'spring-motion', 'challenge', 'How fast Euler gains energy on a spring',
  'One Euler step on the straight-line spring (x, v) → (x + vΔt, v − ω²xΔt) is a 2×2 matrix whose determinant is 1 + ω²Δt². The spring energy ½v² + ½ω²x² is multiplied by exactly that factor every step. Implement euler_energy_factor(omega, dt, steps): return the factor by which the energy has grown after steps Euler steps.',
  'def euler_energy_factor(omega, dt, steps):\n    pass',
  'def euler_energy_factor(omega, dt, steps):\n    return (1 + (omega * dt) ** 2) ** steps',
  symbolicProblem({
    fn: 'euler_energy_factor', reference: (omega, dt, steps) => (1 + (omega * dt) ** 2) ** steps, label: 'energy factor',
    points: [[10, 0.01, 200], [10, 0.002, 1000], [3, 0.05, 40], [20, 0.01, 100]],
    others: {
      'one-step': (omega, dt) => 1 + (omega * dt) ** 2,
      'forgot-square': (omega, dt, steps) => (1 + omega * dt) ** steps,
      'amplitude-not-energy': (omega, dt, steps) => Math.sqrt(1 + (omega * dt) ** 2) ** steps,
      'added-not-compounded': (omega, dt, steps) => 1 + steps * (omega * dt) ** 2
    },
    messages: {
      'one-step': 'This is the factor for a single step. The energy is multiplied again on every step, so raise it to the number of steps.',
      'forgot-square': 'The step matrix has determinant 1 + (ωΔt)², not 1 + ωΔt. The square comes from the two off-diagonal entries ±ωΔt in the determinant.',
      'amplitude-not-energy': 'This is how much the amplitude grows. Energy goes as the square of the amplitude, so it grows by the determinant itself.',
      'added-not-compounded': 'Growth compounds: each step multiplies the energy, so use a power, not a sum.'
    }
  }),
  ['The energy is multiplied by 1 + (ωΔt)² on every step.', 'Check against the simulation: ω = 10, Δt = 0.01 and 200 steps give about 7.3.'],
  'A step method is a matrix, and the determinant of that matrix is the area factor in the (x, v) plane. Euler’s determinant is above 1, so the ellipse grows; velocity Verlet’s is exactly 1.')

// ---- Orbit (circular motion and gravity) -----------------------------------------------------------------------
const orbitPredict = written('sim-orbit-predict', 'forces', 'circular', 'two', 'Predict an orbit from its energy, then watch Euler fail', [230, 47, 56], {
  prompt: 'Open the orbit simulation with its starting settings: a planet at 1 AU launched sideways at 0.8 of the circular speed, with GM = 4π² AU³/yr². Predict from the energy. Enter [the period in days, the closest distance to the sun in hundredths of an AU, the largest energy error of the Euler method in percent], each rounded to the nearest whole number. Use 365.25 days per year, and read the last value from the summary after you run it.',
  hint: hints('Sketch the ellipse. The planet starts at its farthest point, because it is slower than a circular orbit needs.',
    'Energy per unit mass ε = ½v² − GM/r fixes the semi-major axis a = −GM/(2ε). Kepler’s third law in years and AU is T = a^(3/2). The farthest point is r₀ = a(1 + e), so the closest is a(1 − e).',
    'v = 0.8 × 2π, so ε = 4π²(0.32 − 1). Then a = 1/(2 × 0.68). Use r₀ = a(1 + e) to find e, and the closest distance is a(1 − e).',
    'The period must be shorter than a year because a < 1 AU. The closest distance must be less than a.'),
  explanation: 'ε = ½(0.8 × 2π)² − 4π² = −0.68 × 4π², so a = 1/(2 × 0.68) = 0.735 AU. T = 0.735^1.5 = 0.6305 yr = 230 days. Since r₀ = 1 = a(1 + e), e = 0.36 and the closest distance is a(1 − e) = 0.471 AU, so 47. The simulation reports an Euler energy error of 56%: Euler steps along the tangent, which is outside the orbit, and gains energy at every step. RK4 and Verlet stay within 0.3%.',
})

const orbitOrder = coded('sim-orbit-order', 'forces', 'circular', 'standard', 'Measure the order of a method from two errors',
  'A method of order p has global error proportional to Δt^p. If halving the step changes the error from err_big to err_small, then p = log₂(err_big / err_small). Implement measured_order(err_big, err_small): return p from the two errors at steps Δt and Δt/2.',
  'import math\n\ndef measured_order(err_big, err_small):\n    pass',
  'import math\n\ndef measured_order(err_big, err_small):\n    return math.log2(err_big / err_small)',
  symbolicProblem({
    fn: 'measured_order', reference: (big, small) => log2(big / small), label: 'order from two errors',
    points: [[3.7e-3, 1.9e-3], [9.1e-3, 2.3e-3], [2.6e-5, 1.4e-6], [0.5, 0.31]],
    others: {
      'ratio-not-log': (big, small) => big / small,
      'natural-log': (big, small) => Math.log(big / small),
      'log-base-ten': (big, small) => Math.log10(big / small),
      'upside-down': (big, small) => log2(small / big)
    },
    messages: {
      'ratio-not-log': 'The ratio is 2^p, not p. Take the base-2 logarithm to get the exponent.',
      'natural-log': 'ln(ratio) = p ln 2. Use log base 2, because the step was halved.',
      'log-base-ten': 'log₁₀(ratio) = p log₁₀ 2. Use log base 2, because the step was halved.',
      'upside-down': 'The error should shrink when the step shrinks. Put the larger error on top so that p comes out positive.'
    }
  }),
  ['If the error is proportional to Δt^p, halving Δt divides it by 2^p.', 'Check with the simulation chart: Euler gives about 1, velocity Verlet 2 and RK4 4.'],
  'Measuring p from two runs works for any method with no formula for its error. The orbit chart does exactly this with four step sizes and a straight-line fit on a log–log plot.')

// ---- Collision (impulse) -------------------------------------------------------------------------------------
const collisionPredict = written('sim-collision-predict', 'conservation', 'impulse', 'two', 'Predict a collision with restitution, then check the ledgers', [3, 5, 3], {
  prompt: 'In the collision simulation set both masses to 1 kg, disc 1 to 6 m/s, disc 2 to 2 m/s, the restitution to 0.5 and the offset to 0 (head-on). Predict, then run. Enter [the velocity of disc 1 after the collision in m/s, the velocity of disc 2 after the collision in m/s, the kinetic energy lost in J] as whole numbers. Check them against the summary and the ledger chart.',
  hint: hints('One line, both discs moving right, the faster disc behind. Mark the closing speed.',
    'Momentum is conserved, and the relative velocity after is −e times the relative velocity before. Together these two equations fix both velocities. Kinetic energy is not conserved unless e = 1.',
    'v₁′ + v₂′ = v₁ + v₂ and v₂′ − v₁′ = e(v₁ − v₂). The energy lost is the energy before minus the energy after, or ½(1 − e²)μu² with μ = m₁m₂/(m₁ + m₂) and u = v₁ − v₂.',
    'Total momentum before is 8 kg·m/s and must be the same after. The disc behind cannot end up faster than the one in front.'),
  explanation: 'Momentum: v₁′ + v₂′ = 8. Restitution: v₂′ − v₁′ = 0.5 × 4 = 2. So v₁′ = 3 m/s and v₂′ = 5 m/s. Before: ½ × 36 + ½ × 4 = 20 J. After: ½ × 9 + ½ × 25 = 17 J. The 3 J lost equals ½(1 − 0.25)(0.5)(16) = 3 J. In the mass-weighted picture the component along n is multiplied by −0.5, so only a quarter of that component’s energy survives.',
  mistake: [[2, 6, 0], 'phys.momentum-energy-same']
})

const collisionLoss = coded('sim-collision-loss', 'conservation', 'impulse', 'standard', 'Kinetic energy lost in a one-dimensional collision',
  'Two carts of masses m1 and m2 move along a line with velocities v1 and v2 and collide with coefficient of restitution e. Implement ke_lost(m1, v1, m2, v2, e): return the kinetic energy turned into other forms, using the reduced mass μ = m1·m2/(m1 + m2) and the closing speed v1 − v2, with no need to find the final velocities.',
  'def ke_lost(m1, v1, m2, v2, e):\n    pass',
  'def ke_lost(m1, v1, m2, v2, e):\n    mu = m1 * m2 / (m1 + m2)\n    return 0.5 * (1 - e ** 2) * mu * (v1 - v2) ** 2',
  symbolicProblem({
    fn: 'ke_lost', reference: (m1, v1, m2, v2, e) => 0.5 * (1 - e ** 2) * (m1 * m2 / (m1 + m2)) * (v1 - v2) ** 2, label: 'energy lost',
    points: [[1, 6, 1, 2.5, 0.5], [2, 3, 1, -2, 0.25], [0.5, 4, 3, 1.5, 0.8], [3, -1, 2, 2, 0.3]],
    others: {
      'elastic': () => 0,
      'e-not-squared': (m1, v1, m2, v2, e) => 0.5 * (1 - e) * (m1 * m2 / (m1 + m2)) * (v1 - v2) ** 2,
      'total-mass': (m1, v1, m2, v2, e) => 0.5 * (1 - e ** 2) * (m1 + m2) * (v1 - v2) ** 2,
      'sum-of-speeds': (m1, v1, m2, v2, e) => 0.5 * (1 - e ** 2) * (m1 * m2 / (m1 + m2)) * (v1 + v2) ** 2
    },
    tags: { elastic: 'phys.momentum-energy-same' },
    messages: {
      'elastic': 'You returned zero, as if the kinetic energy were conserved because the momentum is. Momentum is conserved in every collision; kinetic energy only when e = 1.',
      'e-not-squared': 'The energy goes as the square of the speed, so the speed ratio e enters as e², giving 1 − e².',
      'total-mass': 'The reduced mass μ = m1·m2/(m1 + m2) is the effective mass of the relative motion. The total mass would count the motion of the centre of mass, which the collision does not change.',
      'sum-of-speeds': 'The relative speed is v1 − v2, the rate at which the gap closes. The sum is not unchanged by moving to the centre-of-mass frame.'
    }
  }),
  ['Only the relative motion loses energy. Find μ and the closing speed first.', 'With e = 1 your function must return 0, and with e = 0 it must return all of ½μ(v1 − v2)².'],
  'The centre of mass keeps its kinetic energy through a collision. Only the energy of the relative motion is multiplied by e², which is the matrix S scaling the n direction by −e in the mass-weighted picture.')

const collisionNormal = coded('sim-collision-normal', 'conservation', 'impulse', 'challenge', 'The collision direction in mass-weighted velocities',
  'Weight each velocity by the square root of its mass: w = (√m1·v1, √m2·v2). Kinetic energy is then ½|w|², and the collision multiplies one component of w by −e and leaves the rest alone. That component is the dot product of w with n = (√m2, −√m1)/√(m1 + m2). Implement normal_component(m1, v1, m2, v2): return n·w.',
  'import math\n\ndef normal_component(m1, v1, m2, v2):\n    pass',
  'import math\n\ndef normal_component(m1, v1, m2, v2):\n    total = m1 + m2\n    w = [math.sqrt(m1) * v1, math.sqrt(m2) * v2]\n    n = [math.sqrt(m2) / math.sqrt(total), -math.sqrt(m1) / math.sqrt(total)]\n    return n[0] * w[0] + n[1] * w[1]',
  symbolicProblem({
    fn: 'normal_component', reference: (m1, v1, m2, v2) => Math.sqrt(m1 * m2 / (m1 + m2)) * (v1 - v2), label: 'component along n',
    points: [[1, 3, 2, -1], [2, 5, 3, 1], [0.5, -2, 4, 1.5], [3, 1, 1, -2]],
    others: {
      'unweighted': (m1, v1, m2, v2) => v1 - v2,
      'forgot-root': (m1, v1, m2, v2) => m1 * m2 / (m1 + m2) * (v1 - v2),
      'momentum-direction': (m1, v1, m2, v2) => (m1 * v1 + m2 * v2) / Math.sqrt(m1 + m2),
      'wrong-normalisation': (m1, v1, m2, v2) => Math.sqrt(m1 * m2) * (v1 - v2)
    },
    messages: {
      'unweighted': 'You returned the plain relative speed. The weights √m turn it into the length measured by kinetic energy: the result is √μ times the relative speed.',
      'forgot-root': 'This is μ(v1 − v2), the size of the momentum exchanged, not the component of w. Each weight is a square root, so the factor is √μ.',
      'momentum-direction': 'This is the component along the other direction, (√m1, √m2)/√M, which carries the total momentum and is not changed by the collision. n is perpendicular to it.',
      'wrong-normalisation': 'n has length 1: divide by √(m1 + m2).'
    }
  }),
  ['Write w = (√m1·v1, √m2·v2) and n = (√m2, −√m1)/√(m1 + m2), then take the dot product.', 'The result simplifies to √μ (v1 − v2), where μ = m1·m2/(m1 + m2). The simulation prints this component before and after a collision.'],
  'The collision acts only along n, by the factor −e. The momentum direction is perpendicular to n, so momentum is conserved however small e is.')

export const simProblems = [dragPredict, dragFraction, springPredict, springPeriod, eulerEnergy, orbitPredict, orbitOrder, collisionPredict, collisionLoss, collisionNormal]
export const simProblemSources = { dragPredict, springPredict, orbitPredict, collisionPredict }
