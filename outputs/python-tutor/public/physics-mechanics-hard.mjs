import { practice } from './studio-defs.mjs'
import { codingTask } from './math-linear.mjs'
import { symbolicProblem } from './physics-symbolic.mjs'

// Physics P1b (2026-12-10): the calculus-first Mechanics problem set for Motion, Forces and Conservation.
//
// Every task here asks the learner to build the model: the integral, the equation of motion, the rotation or the
// collision map is written in Python, and the answer is a function graded at several parameter points. A wrong
// answer is named by the grader (a sign, a factor, or a slip listed per task), and the slips that match a catalogued
// belief carry its `phys.*` id so the tutor can count them.
//
// Fields on top of the usual practice fields:
//   rung      'setup' (write the integral, equation of motion or matrix yourself), 'tool' (choosing the method is
//             the question) or 'verify' (limits, dimensions, scaling or conservation as a check)
//   gateway   true for the two hard problems that open a chapter (passing both with no hints tests out of it)
//   level     'core': the main path. The 90 algebra problems in physics-problems-mechanics.mjs are 'foundation'.
const skill = 'physics-'

function symbolicTask(chapter, id, objective, rung, title, prompt, starter, solution, spec, hints, takeaway, feedback, extra = {}) {
  const tests = symbolicProblem(spec)
  return practice('physics-hard-' + id, skill + chapter, 'independent', title, {
    objective: 'physics-' + objective, prompt, starter, solution, hints, tests, rung, level: 'core', kind: 'independent',
    optional: true, category: 'hard-' + chapter, study: { sample: 0, takeaway, feedback: tests.map((_, i) => feedback[i] ?? feedback.at(-1)) }, ...extra
  })
}

const gateway = { gateway: true }
const cos = Math.cos, sin = Math.sin, exp = Math.exp, sqrt = Math.sqrt, log = Math.log

// ---------------------------------------------------------------------------------------------------------------
// Motion
// ---------------------------------------------------------------------------------------------------------------

const acrossRamp = (dx, dy, theta) => -dx * sin(theta) + dy * cos(theta)
export const frameAxes = symbolicTask('motion', 'frame-axes', 'measure', 'setup', 'Rewrite a displacement in the ramp’s axes',
  'A lab frame has its x axis horizontal and y axis vertical. A ramp frame has axes x′ along a ramp that rises at angle θ (radians) and y′ perpendicular to it, so both axes are the lab axes turned counter-clockwise by θ. A displacement has lab components (dx, dy) in metres. Implement across_ramp(dx, dy, theta): return the y′ component, the part of the displacement perpendicular to the ramp. Build it as the projection of the displacement on the unit vector ŷ′, and do not look for a formula to match.',
  'import math\n\ndef across_ramp(dx, dy, theta):\n    pass',
  'import math\n\ndef across_ramp(dx, dy, theta):\n    return -dx * math.sin(theta) + dy * math.cos(theta)',
  { fn: 'across_ramp', reference: acrossRamp, label: 'y′ component', points: [[3, 4, 0.5], [-2, 5, 1.1], [6, -1, 0.3], [1, 1, 2.0]],
    others: {
      'rotated-the-wrong-way': (dx, dy, t) => dx * sin(t) + dy * cos(t),
      'along-not-across': (dx, dy, t) => dx * cos(t) + dy * sin(t),
      'sine-and-cosine-swapped': (dx, dy, t) => -dx * cos(t) + dy * sin(t)
    },
    messages: {
      'rotated-the-wrong-way': 'You turned the displacement by +θ instead of turning the axes by +θ. Rotating the axes one way rotates the components the other way: the new coordinates are Rᵀ(θ) applied to the old ones.',
      'along-not-across': 'That is the x′ component, along the ramp. The y′ axis is the unit vector (−sin θ, cos θ).',
      'sine-and-cosine-swapped': 'At θ = 0 your function must return dy, because the axes then coincide. Check that limit.'
    } },
  ['The unit vector along y′ is the lab (1, 0) and (0, 1) turned by θ: ŷ′ = (−sin θ, cos θ).', 'A component along an orthonormal axis is the dot product with that axis’s unit vector.'],
  'The components of one fixed displacement in a rotated frame are the dot products with the new unit vectors, which is Rᵀ times the old components. At θ = 0 the answer must return dy.',
  ['The first point has a middling angle, so a wrong turning direction already shows.', 'At θ ≈ 1.1 rad sine and cosine differ a lot, so a swapped pair shows.', 'A negative dy checks the sign of the projection.', 'At θ = 2 rad the ramp has turned past vertical; the projection still works.'])

const boostSpeed = (vx, vy, ux, uy) => Math.hypot(vx - ux, vy - uy)
export const boost = symbolicTask('motion', 'boost-speed', 'measure', 'setup', 'Find a speed seen from a moving frame',
  'Frame S′ moves with constant velocity (ux, uy) relative to the lab frame S, and the origins coincide at t = 0. A particle has velocity (vx, vy) in S. Implement speed_in_boosted_frame(vx, vy, ux, uy): return its speed in S′ in m/s. Build it from the relation between the position in S′ and the position in S, differentiated in time. Notice that the map is not a rotation of axes: it moves the origin.',
  'import math\n\ndef speed_in_boosted_frame(vx, vy, ux, uy):\n    pass',
  'import math\n\ndef speed_in_boosted_frame(vx, vy, ux, uy):\n    return math.hypot(vx - ux, vy - uy)',
  { fn: 'speed_in_boosted_frame', reference: boostSpeed, label: 'speed in S′', points: [[3, 4, 1, 2], [-2, 1, 3, -1], [5, 5, 2, 2], [0.5, -4, -1, 2]],
    others: {
      'forgot-the-boost': (vx, vy) => Math.hypot(vx, vy),
      'added-the-frame-velocity': (vx, vy, ux, uy) => Math.hypot(vx + ux, vy + uy),
      'subtracted-the-speeds': (vx, vy, ux, uy) => Math.hypot(vx, vy) - Math.hypot(ux, uy)
    },
    messages: {
      'forgot-the-boost': 'Your answer is the speed in the lab frame. The position in S′ is r′ = r − ut, so the velocity is v′ = v − u.',
      'added-the-frame-velocity': 'S′ moves with u, so things in it look slower along u: r′ = r − ut gives v′ = v − u, not v + u.',
      'subtracted-the-speeds': 'Velocities subtract as vectors. Take the difference of the components first, then the length.'
    },
    tags: { 'subtracted-the-speeds': 'phys.vectors-add-as-numbers' } },
  ['Write the particle’s position in S′ as r′(t) = r(t) − ut, then differentiate each component.', 'Speed is the length of the velocity vector, so subtract before taking the length.'],
  'A Galilean boost shifts the origin and subtracts u from every velocity. It is an affine map, not a change of basis: the axes still point the same way. Subtract components, then take the length.',
  ['The first set has the two velocities non-parallel, so subtracting speeds fails.', 'In the second set the frame moves the other way in y, so a sign error shows.', 'In the third set v − u is exactly (3, 3), a quick check.', 'A fractional set checks that nothing is hard-coded.'])

const decayVelocity = (A, tau, w, t) => A * exp(-t / tau) * (w * cos(w * t) - sin(w * t) / tau)
export const velocityFromPosition = symbolicTask('motion', 'velocity-from-position', 'graphs', 'setup', 'Differentiate a damped position',
  'A cart on a spring in oil moves as x(t) = A·e^(−t/τ)·sin(ωt), with A in metres, τ in seconds, ω in rad/s and t in seconds. Implement velocity_at(A, tau, w, t): return v = dx/dt in m/s. Differentiate the position yourself, using the product and chain rules, and do not estimate the slope numerically.',
  'import math\n\ndef velocity_at(A, tau, w, t):\n    pass',
  'import math\n\ndef velocity_at(A, tau, w, t):\n    envelope = A * math.exp(-t / tau)\n    return envelope * (w * math.cos(w * t) - math.sin(w * t) / tau)',
  { fn: 'velocity_at', reference: decayVelocity, label: 'dx/dt', points: [[0.8, 2, 5, 0.4], [0.5, 1.5, 3, 1.2], [2, 0.3, 4, 0.2], [1, 6, 0.9, 3.5]],
    others: {
      'no-product-rule': (A, tau, w, t) => A * exp(-t / tau) * w * cos(w * t),
      'no-chain-on-exp': (A, tau, w, t) => A * exp(-t / tau) * (w * cos(w * t) - sin(w * t)),
      'no-chain-on-sine': (A, tau, w, t) => A * exp(-t / tau) * (cos(w * t) - sin(w * t) / tau)
    },
    messages: {
      'no-product-rule': 'You differentiated the sine and left the envelope alone. The position is a product, so the envelope’s own slope adds a second term.',
      'no-chain-on-exp': 'The derivative of e^(−t/τ) is −(1/τ)e^(−t/τ). The inner function t/τ carries a factor of 1/τ.',
      'no-chain-on-sine': 'The derivative of sin(ωt) is ω cos(ωt). The inner function ωt carries a factor of ω.'
    } },
  ['Split x into two factors, f = A e^(−t/τ) and g = sin(ωt), and write (fg)′ = f′g + fg′.', 'f′ = −f/τ and g′ = ω cos(ωt). Factor the common envelope out at the end.'],
  'dx/dt = A e^(−t/τ)(ω cos ωt − sin(ωt)/τ). Each missing factor, ω or 1/τ or a whole term, has a different signature at generic times.',
  ['A small t makes the cosine term dominate, so a missing envelope slope looks small, but it is there.', 'A mid-range t makes both terms comparable.', 'A large ω with a small τ makes the chain factor 1/τ matter.', 'A non-integer ω checks that nothing is hard-coded.'])

const flightTime = (v0, theta, h, g) => (v0 * sin(theta) + sqrt((v0 * sin(theta)) ** 2 + 2 * g * h)) / g
export const timeOfFlight = symbolicTask('motion', 'time-of-flight', 'acceleration', 'setup', 'Find when a thrown ball lands',
  'A ball is thrown from a height h above level ground with speed v0 at angle θ (radians) above the horizontal. Gravity g is the only acceleration. Implement flight_time(v0, theta, h, g): return the time in seconds until it reaches the ground. Write the vertical equation of motion y(t) from its second derivative, solve y(t) = 0, and choose the root that makes sense.',
  'import math\n\ndef flight_time(v0, theta, h, g):\n    pass',
  'import math\n\ndef flight_time(v0, theta, h, g):\n    vy = v0 * math.sin(theta)\n    return (vy + math.sqrt(vy ** 2 + 2 * g * h)) / g',
  { fn: 'flight_time', reference: flightTime, label: 'landing time', points: [[20, 0.6, 15, 9.8], [12, 1.0, 5, 9.8], [30, 0.3, 40, 9.8], [8, 0.2, 2, 1.62]],
    others: {
      'flat-ground': (v0, theta, h, g) => 2 * v0 * sin(theta) / g,
      'earlier-root': (v0, theta, h, g) => (v0 * sin(theta) - sqrt((v0 * sin(theta)) ** 2 + 2 * g * h)) / g,
      'full-speed-upward': (v0, theta, h, g) => (v0 + sqrt(v0 ** 2 + 2 * g * h)) / g
    },
    messages: {
      'flat-ground': 'That is the flight time for landing at the launch height. Here the ball lands h metres lower, so it flies longer: solve h + v0 sin θ t − ½ g t² = 0.',
      'earlier-root': 'You took the root with the minus sign, which is a negative time before the throw. The ball lands at the later root.',
      'full-speed-upward': 'Only the vertical part of the launch velocity, v0 sin θ, enters the vertical equation.'
    } },
  ['Integrate y″ = −g twice: y(t) = h + v0 sin θ · t − ½ g t².', 'Solve the quadratic for y = 0 and keep the positive root.'],
  'The vertical motion is a second-order ODE with constant right-hand side. Two integrations give y(t); the landing time is its positive root, and it reduces to 2 v0 sin θ/g when h = 0.',
  ['A moderate launch from 15 m; the flat-ground answer is clearly too short.', 'A steep launch from a smaller height.', 'A shallow launch from a high cliff, where the fall dominates.', 'Moon gravity: g is a parameter, not 9.8.'])

const slopeRange = (v0, alpha, beta, g) => 2 * v0 ** 2 * sin(alpha - beta) * cos(alpha) / (g * cos(beta) ** 2)
export const slopeRangeTask = symbolicTask('motion', 'slope-range', 'acceleration', 'setup', 'Land a projectile on a hillside',
  'A ball is launched from the foot of a straight hillside that rises at angle β (radians) to the horizontal. The launch velocity has speed v0 and makes angle α (radians) with the horizontal, with α > β, in the vertical plane that contains the slope’s line of steepest ascent. Implement range_on_slope(v0, alpha, beta, g): return the distance along the hillside, in metres, from the launch point to where the ball lands on it. A neat route uses axes along and perpendicular to the slope, in which gravity has two components, and then a vector version of the constant-acceleration equations.',
  'import math\n\ndef range_on_slope(v0, alpha, beta, g):\n    pass',
  'import math\n\ndef range_on_slope(v0, alpha, beta, g):\n    phi = alpha - beta\n    perpendicular = g * math.cos(beta)\n    along = g * math.sin(beta)\n    t = 2 * v0 * math.sin(phi) / perpendicular\n    return v0 * math.cos(phi) * t - 0.5 * along * t * t',
  { fn: 'range_on_slope', reference: slopeRange, label: 'range along the slope', points: [[20, 1.0, 0.3, 9.8], [15, 0.9, 0.5, 9.8], [25, 1.3, 0.4, 9.8], [18, 0.8, 0.7, 3.7]],
    others: {
      'flat-ground-range': (v0, alpha, beta, g) => 2 * v0 ** 2 * sin(alpha) * cos(alpha) / g,
      'forgot-the-cosine-squared': (v0, alpha, beta, g) => 2 * v0 ** 2 * sin(alpha - beta) * cos(alpha) / g,
      'horizontal-distance': (v0, alpha, beta, g) => slopeRange(v0, alpha, beta, g) * cos(beta)
    },
    messages: {
      'flat-ground-range': 'That is the range for level ground. The hillside changes both the time of flight and the distance measured along the surface.',
      'forgot-the-cosine-squared': 'Gravity’s component perpendicular to the slope is g cos β, which lengthens the flight, and the distance is measured along the slope, so a factor cos²β is missing. Check that β = 0 gives the flat-ground range.',
      'horizontal-distance': 'You returned the horizontal distance. The question asks for the distance along the hillside.'
    } },
  ['In slope axes the launch angle is φ = α − β, and gravity is (−g sin β, −g cos β).', 'Perpendicular motion fixes the flight time: t = 2 v0 sin φ/(g cos β). Then integrate the along-slope motion for that time.'],
  'Rotating the axes to the slope turns an awkward landing condition into y′ = 0. R = 2 v0² sin(α − β) cos α/(g cos²β) reduces to the flat range when β = 0 and to zero when α = β.',
  ['A moderate hill; the flat-ground answer is clearly off.', 'A launch only 0.4 rad above the slope, a steeper hill.', 'A launch 0.9 rad above a shallow slope: the angle α − β changes, not just the hill.', 'A near-tangent launch (α − β = 0.1 rad) with low gravity: a short hop along the slope.'])

const distanceReversal = (v0, k, T) => {
  const x = t => v0 * t - k * t ** 3 / 3
  const turn = sqrt(v0 / k)
  return T <= turn ? x(T) : x(turn) + (x(turn) - x(T))
}
export const distanceReversalTask = symbolicTask('motion', 'distance-reversal', 'samples', 'setup', 'Find the distance travelled, not the displacement',
  'A sled’s velocity along a straight track is v(t) = v0 − k t² (metres per second, with t in seconds), so it eventually reverses. Implement distance_travelled(v0, k, T): return the total path length in metres from t = 0 to t = T. Set up the integral of the speed |v|. The sled may or may not turn around before T, so the function has to handle both cases.',
  'import math\n\ndef distance_travelled(v0, k, T):\n    pass',
  'import math\n\ndef distance_travelled(v0, k, T):\n    def position(t):\n        return v0 * t - k * t ** 3 / 3\n    turn = math.sqrt(v0 / k)\n    if T <= turn:\n        return position(T)\n    return position(turn) + (position(turn) - position(T))',
  { fn: 'distance_travelled', reference: distanceReversal, label: 'distance travelled', points: [[9, 1, 5], [4, 0.25, 3], [12, 3, 4], [5, 0.8, 6]],
    others: {
      'displacement-not-distance': (v0, k, T) => v0 * T - k * T ** 3 / 3,
      'forgot-the-return-leg': (v0, k, T) => { const turn = sqrt(v0 / k), t = Math.min(T, turn); return v0 * t - k * t ** 3 / 3 }
    },
    messages: {
      'forgot-the-return-leg': 'You stopped counting at the turning point. After t* = √(v0/k) the sled comes back, and that leg adds to the distance.',
      'displacement-not-distance': 'That is the net displacement. After the sled reverses, the backward leg adds to the distance and subtracts from the displacement. Find the turning time where v = 0 and add the two legs’ lengths.'
    },
    tags: { 'displacement-not-distance': 'phys.distance-is-displacement' } },
  ['The distance is ∫|v| dt, and v changes sign where v0 = k t², at t* = √(v0/k).', 'If T < t*, the distance equals the displacement. If not, add x(t*) to x(t*) − x(T).'],
  'Distance is the integral of |v|. Split the interval at each zero of v, integrate each piece with its own sign, and add the lengths.',
  ['The sled turns at t = 3 s and the clock runs to 5 s.', 'T is before the turn: here displacement and distance agree.', 'A fast reversal: the backward leg is long.', 'A late finish after a long reversal.'])

const positionAfter = (v0, segments) => {
  let x = 0, v = v0
  for (const [d, a] of segments) { x += v * d + 0.5 * a * d * d; v += a * d }
  return x
}
export const piecewise = symbolicTask('motion', 'piecewise-position', 'samples', 'tool', 'Choose the method for a changing acceleration',
  'A train starts a stretch at velocity v0 (m/s) and then follows a timetable of segments, each a pair [duration in s, constant acceleration in m/s²]. Implement position_after(v0, segments): return the distance from the start of the stretch to the end of the last segment, in metres. The acceleration is not constant over the whole trip, so no single constant-acceleration formula applies. Decide what to integrate, and in what order, before writing any code.',
  'def position_after(v0, segments):\n    pass',
  'def position_after(v0, segments):\n    x, v = 0, v0\n    for duration, a in segments:\n        x += v * duration + 0.5 * a * duration ** 2\n        v += a * duration\n    return x',
  { fn: 'position_after', reference: positionAfter, label: 'position at the end', points: [[0, [[2, 3], [3, 0], [1, -4]]], [5, [[4, 1.5], [2, -2]]], [12, [[3, -2], [2, 0.5], [4, 1]]], [1.5, [[1, 0.5], [1, 1], [1, 1.5], [1, 2]]]],
    others: {
      'one-formula': (v0, segs) => { const T = segs.reduce((s, [d]) => s + d, 0); return v0 * T + 0.5 * segs.at(-1)[1] * T * T },
      'restarts-each-segment': (v0, segs) => segs.reduce((s, [d, a]) => s + v0 * d + 0.5 * a * d * d, 0)
    },
    messages: {
      'one-formula': 'You applied one constant acceleration to the whole trip. Integrate segment by segment instead, and carry the velocity forward at each join.',
      'restarts-each-segment': 'Each segment must start with the velocity the previous one ended with, not with v0. Update v after every segment.'
    } },
  ['Within one segment, x = v d + ½ a d² and the final velocity is v + a d.', 'The next segment starts with that final velocity, so keep two running totals, position and velocity.'],
  'Whenever the acceleration changes, integrate piece by piece and carry v across each join. This is a numerical integration of a piecewise-constant a(t), exact because each piece is constant.',
  ['The train starts at rest and ends braking.', 'A cruising start with a speed-up then a brake.', 'A fast start that brakes first.', 'Four equal steps of a growing acceleration, a staircase approximation to a ramp.'])

const scaledStopping = (d1, v1, v2, ratio) => d1 * (v2 / v1) ** 2 / ratio
export const scaling = symbolicTask('motion', 'scaling-stopping', 'acceleration', 'verify', 'Predict a stopping distance by scaling alone',
  'A car sliding to a stop on a dry road took d1 metres from speed v1. The deceleration is set by the road and is constant, but you are not told its value. Implement scaled_stopping_distance(d1, v1, v2, mu_ratio): return the distance from speed v2 on a road whose friction coefficient is mu_ratio times as large. Use scaling and dimensional analysis only: decide how distance must depend on speed and on the friction coefficient before you compute anything.',
  'def scaled_stopping_distance(d1, v1, v2, mu_ratio):\n    pass',
  'def scaled_stopping_distance(d1, v1, v2, mu_ratio):\n    return d1 * (v2 / v1) ** 2 / mu_ratio',
  { fn: 'scaled_stopping_distance', reference: scaledStopping, label: 'scaled distance', points: [[18, 12, 20, 1.25], [18, 12, 30, 0.5], [25, 15, 10, 2], [40, 20, 35, 0.7]],
    others: {
      'linear-in-speed': (d1, v1, v2, r) => d1 * (v2 / v1) / r,
      'friction-ignored': (d1, v1, v2) => d1 * (v2 / v1) ** 2,
      'friction-in-the-numerator': (d1, v1, v2, r) => d1 * (v2 / v1) ** 2 * r
    },
    messages: {
      'linear-in-speed': 'Distance times deceleration has the units of speed squared, so the distance scales as v², not v.',
      'friction-ignored': 'The deceleration is μg, so the stopping distance is v²/(2μg): it falls when μ rises.',
      'friction-in-the-numerator': 'A grippier road stops the car sooner. The distance is inversely proportional to the friction coefficient.'
    } },
  ['Dimensions: [v²] = [a·d], and a = μg is fixed by the road, so d ∝ v²/μ.', 'Write d2/d1 as a product of ratios.'],
  'Scaling answers a family of questions at once: d ∝ v²/μ. At two or three speeds and friction levels the ratio form gives the answer without ever finding the deceleration, and it passes the check that μ → ∞ gives d → 0.',
  ['Speed up by a factor of 5/3 on a slightly grippier road.', 'Higher speed on a half-as-grippy road.', 'Lower speed on a grippier road.', 'Fractional ratios, as a check on the structure.'])

export const motionHard = [frameAxes, boost, velocityFromPosition, timeOfFlight, { ...slopeRangeTask, ...gateway }, { ...distanceReversalTask, ...gateway }, piecewise, scaling]

// ---------------------------------------------------------------------------------------------------------------
// Forces
// ---------------------------------------------------------------------------------------------------------------

const rainAcceleration = (F, m0, lam, v, t) => (F - lam * v) / (m0 + lam * t)
export const cartRain = symbolicTask('forces', 'cart-rain', 'system', 'setup', 'Write the equation of motion for a cart in the rain',
  'A cart of initial mass m0 (kg) is pulled along a level track with a steady horizontal force F (N). Rain falls vertically into it at λ kg/s and stays in the cart, so its mass is m(t) = m0 + λt. There is no friction. Implement cart_acceleration(F, m0, lam, v, t): return its acceleration in m/s² when its velocity is v and the time is t. Start from F = dP/dt for the cart together with all the rain that will land in it (a fixed set of particles whose horizontal momentum is m(t)v, because airborne drops have none), not from F = ma, since the mass changes.',
  'def cart_acceleration(F, m0, lam, v, t):\n    pass',
  'def cart_acceleration(F, m0, lam, v, t):\n    m = m0 + lam * t\n    # F = d(m v)/dt = m dv/dt + v dm/dt, and dm/dt = lam\n    return (F - lam * v) / m',
  { fn: 'cart_acceleration', reference: rainAcceleration, label: 'acceleration', points: [[50, 20, 2, 3, 1.5], [80, 15, 1.2, 4, 3], [30, 10, 0.5, 2, 6], [100, 40, 3, 5, 0.5]],
    others: {
      'ma-only': (F, m0, lam, v, t) => F / (m0 + lam * t),
      'frozen-mass': (F, m0, lam, v) => (F - lam * v) / m0,
      'all-of-it-to-acceleration': (F, m0) => F / m0
    },
    messages: {
      'ma-only': 'You used F = m a with the current mass. The rain that lands is accelerated from rest to the cart’s velocity, and that costs a force λv: F = m dv/dt + v dm/dt.',
      'frozen-mass': 'The mass in the denominator is the current mass m0 + λt, not the starting mass.',
      'all-of-it-to-acceleration': 'That ignores both the extra mass and the force that goes into speeding up the rain.'
    } },
  ['Take the system to be the cart with all the rain that will land in it: a fixed set of particles, with horizontal momentum m(t)v since airborne drops have none. Then F = d(mv)/dt.', 'Expand the product rule: m dv/dt + v dm/dt, with dm/dt = λ.'],
  'F = dP/dt is the general law for a fixed set of particles: m a = F only when the mass is constant. Newly gathered mass starts with no horizontal velocity, so part of F speeds it up, and a = (F − λv)/m(t).',
  ['A heavy start with a modest rain rate.', 'A lighter cart where the rain matters more.', 'A late time, when the cart has gained much mass.', 'A fast cart with heavy rain: λv is comparable to F.'])

const pullAcceleration = (m, mu, theta, phi, F, g) => {
  const lift = F * sin(phi - theta), N = m * g * cos(theta) - lift
  return (F * cos(phi - theta) - m * g * sin(theta) - mu * N) / m
}
export const tiltedPull = symbolicTask('forces', 'tilted-pull', 'components', 'setup', 'Pull a block up a rough hillside with a tilted rope',
  'A block of mass m (kg) is pulled up a hillside of angle θ (radians) with a rope that makes angle φ > θ with the horizontal, in the vertical plane through the line of steepest ascent. The rope tension is F (N) and the coefficient of kinetic friction between block and hillside is μ. The tension is small enough that the block stays on the surface. Implement pull_acceleration(m, mu, theta, phi, F, g): return the block’s acceleration up the hillside in m/s². Choose axes along and perpendicular to the hillside, resolve every force onto them, and note that the rope’s lift changes the normal force.',
  'import math\n\ndef pull_acceleration(m, mu, theta, phi, F, g):\n    pass',
  'import math\n\ndef pull_acceleration(m, mu, theta, phi, F, g):\n    along_rope = F * math.cos(phi - theta)\n    lift = F * math.sin(phi - theta)\n    normal = m * g * math.cos(theta) - lift\n    friction = mu * normal\n    return (along_rope - m * g * math.sin(theta) - friction) / m',
  { fn: 'pull_acceleration', reference: pullAcceleration, label: 'acceleration up the slope', points: [[5, 0.3, 0.4, 0.7, 40, 9.8], [2, 0.2, 0.2, 0.5, 30, 9.8], [10, 0.5, 0.5, 0.9, 120, 9.8], [3, 0.4, 0.1, 0.35, 25, 3.7]],
    others: {
      'no-lift': (m, mu, theta, phi, F, g) => (F * cos(phi - theta) - m * g * sin(theta) - mu * m * g * cos(theta)) / m,
      'rope-components-swapped': (m, mu, theta, phi, F, g) => {
        const N = m * g * cos(theta) - F * cos(phi - theta)
        return (F * sin(phi - theta) - m * g * sin(theta) - mu * N) / m
      },
      'friction-the-wrong-way': (m, mu, theta, phi, F, g) => {
        const N = m * g * cos(theta) - F * sin(phi - theta)
        return (F * cos(phi - theta) - m * g * sin(theta) + mu * N) / m
      }
    },
    messages: {
      'no-lift': 'You used N = mg cos θ. The rope also pulls away from the surface with F sin(φ − θ), which takes load off the contact, so N = mg cos θ − F sin(φ − θ).',
      'rope-components-swapped': 'Along the slope the rope contributes F cos(φ − θ) and perpendicular to it F sin(φ − θ). The angle is measured from the slope’s line, φ − θ.',
      'friction-the-wrong-way': 'The block moves up the hillside, so kinetic friction acts down it and subtracts from the net force.'
    },
    tags: { 'no-lift': 'phys.contact-equals-weight' } },
  ['In slope axes the rope makes angle φ − θ with the slope, so its components are F cos(φ − θ) along and F sin(φ − θ) away from the surface.', 'Perpendicular: N + F sin(φ − θ) − mg cos θ = 0. Along: m a = F cos(φ − θ) − mg sin θ − μN.'],
  'A basis chosen along the surface turns a two-dimensional problem into two one-dimensional ones. The rope’s lift reduces N and so reduces friction. At φ = θ the lift vanishes, and at F = 0 the block slides down.',
  ['A moderate pull at a moderate tilt.', 'A gentler slope where the weight component is small.', 'A heavier block pulled hard at a large angle.', 'Low gravity, where μN is small.'], gateway)

const dragSpeed = (m, k, g, v0, t) => { const vt = m * g / k; return vt + (v0 - vt) * exp(-k * t / m) }
export const dragSpeedTask = symbolicTask('forces', 'drag-speed', 'contact', 'setup', 'Solve for the speed with linear drag',
  'A ball of mass m (kg) falls through a fluid. Take downward as positive: gravity gives +mg and the fluid’s drag force is −kv (k in kg/s). The ball enters the fluid with downward speed v0. Implement speed_at(m, k, g, v0, t): return the speed after t seconds in m/s. Write m dv/dt = mg − kv, separate the variables, integrate with the initial condition, and solve for v.',
  'import math\n\ndef speed_at(m, k, g, v0, t):\n    pass',
  'import math\n\ndef speed_at(m, k, g, v0, t):\n    terminal = m * g / k\n    return terminal + (v0 - terminal) * math.exp(-k * t / m)',
  { fn: 'speed_at', reference: dragSpeed, label: 'speed after t', points: [[2, 0.5, 9.8, 3, 3], [1.5, 0.8, 9.8, 30, 2], [3, 1.2, 3.7, 5, 4], [0.5, 0.2, 1.62, 0, 1.5]],
    others: {
      'forgot-the-entry-speed': (m, k, g, v0, t) => (m * g / k) * (1 - exp(-k * t / m)),
      'inverted-time-constant': (m, k, g, v0, t) => { const vt = m * g / k; return vt + (v0 - vt) * exp(-m * t / k) },
      'instant-terminal-speed': (m, k, g) => m * g / k
    },
    messages: {
      'forgot-the-entry-speed': 'You solved for a ball released from rest. The constant of integration carries the entry speed: v = v_t + (v0 − v_t) e^(−kt/m).',
      'inverted-time-constant': 'The time constant is τ = m/k, so the exponent is −t/τ = −kt/m.',
      'instant-terminal-speed': 'The terminal speed is where the speed settles, not where it starts. The ball approaches it exponentially, with time constant m/k.'
    },
    },
  ['Separate: dv/(g − (k/m) v) = dt. The left side integrates to −(m/k) ln|g − (k/m) v|.', 'Apply v(0) = v0, then solve for v. The speed relaxes to v_t = mg/k with time constant τ = m/k.'],
  'A velocity-dependent force makes a separable first-order ODE. v(t) = v_t + (v0 − v_t)e^(−t/τ): the gap to terminal speed decays exponentially, from above or from below.',
  ['A ball entering the fluid at a modest speed.', 'Entry faster than terminal speed: the ball slows down.', 'A heavier ball in a thicker fluid on Mars (g = 3.7), entering slowly.', 'A ball released from rest on the Moon (g = 1.62), with weak drag so it is still near the start of its exponential.'])

const fallDistance = (m, k, g, t) => { const tau = m / k, vt = m * g / k; return vt * t - vt * tau * (1 - exp(-t / tau)) }
export const dragDistance = symbolicTask('forces', 'drag-distance', 'contact', 'setup', 'Integrate the speed to find how far it fell',
  'A ball of mass m (kg) is released from rest in a fluid that exerts a drag force kv (k in kg/s) against its motion. Implement fall_distance(m, k, g, t): return how far it has fallen after t seconds, in metres. Use the speed from the drag ODE and integrate it from 0 to t. As a check, for small t the answer should look like free fall, ½ g t².',
  'import math\n\ndef fall_distance(m, k, g, t):\n    pass',
  'import math\n\ndef fall_distance(m, k, g, t):\n    tau = m / k\n    terminal = m * g / k\n    return terminal * t - terminal * tau * (1 - math.exp(-t / tau))',
  { fn: 'fall_distance', reference: fallDistance, label: 'distance fallen', points: [[2, 0.5, 9.8, 3], [1.5, 0.8, 3.7, 2], [3, 1.2, 1.62, 4], [0.5, 0.2, 9.8, 1.5]],
    others: {
      'terminal-speed-throughout': (m, k, g, t) => m * g / k * t,
      'free-fall': (m, k, g, t) => 0.5 * g * t * t,
      'forgot-tau-in-the-integral': (m, k, g, t) => { const vt = m * g / k; return vt * t - vt * (1 - exp(-k * t / m)) }
    },
    messages: {
      'terminal-speed-throughout': 'The ball takes a while to reach terminal speed, so v_t t overestimates the distance. Integrate v(t) = v_t(1 − e^(−t/τ)) instead.',
      'free-fall': 'That ignores the drag. For small t the two agree, but the drag grows with speed.',
      'forgot-tau-in-the-integral': 'The integral of e^(−t/τ) is −τ e^(−t/τ), so the correction term carries a factor τ = m/k.'
    } },
  ['Integrate v(t) = v_t(1 − e^(−t/τ)) from 0 to t, with τ = m/k.', 'The integral of e^(−t/τ) is τ(1 − e^(−t/τ)). Check small t: expand the exponential to second order.'],
  'x(t) = v_t t − v_t τ (1 − e^(−t/τ)). Expanding the exponential to second order recovers ½ g t² at small t, and at large t the ball falls at v_t with a fixed lag of v_t τ behind free motion at terminal speed.',
  ['A long enough fall to see the lag.', 'A shorter fall in a thicker fluid.', 'A heavy ball whose time constant is long.', 'A light ball in thin fluid, close to free fall.'])

const rotatingAx = (Omega, sx, sy, ux, uy) => 2 * Omega * uy + Omega * Omega * sx
export const rotatingFrame = symbolicTask('forces', 'rotating-frame', 'circular', 'setup', 'Find the apparent acceleration of a free puck on a turntable',
  'A frictionless puck slides on a table that is not accelerating, so no horizontal force acts on it. A camera is fixed to a turntable that rotates counter-clockwise at constant angular velocity Ω (rad/s). In the turntable’s coordinates the puck is at (sx, sy) m with velocity (ux, uy) m/s. Implement rotating_frame_ax(Omega, sx, sy, ux, uy): return the x component, in m/s², of the puck’s acceleration as the camera sees it. Write the inertial position as r = R(Ωt)s, differentiate it twice (R′ = Ω J R with J the quarter-turn matrix), and use that r″ = 0.',
  'def rotating_frame_ax(Omega, sx, sy, ux, uy):\n    pass',
  'def rotating_frame_ax(Omega, sx, sy, ux, uy):\n    # r = R s, r\'\' = R (s\'\' + 2 Omega J s\' - Omega**2 s) = 0\n    # so s\'\' = -2 Omega J s\' + Omega**2 s, with J s\' = (-uy, ux)\n    coriolis_x = 2 * Omega * uy\n    centrifugal_x = Omega ** 2 * sx\n    return coriolis_x + centrifugal_x',
  { fn: 'rotating_frame_ax', reference: rotatingAx, label: 'a′ₓ', points: [[0.5, 2, 1, 0.3, 1.2], [1.2, -1, 2, 0.8, -0.5], [2, 0.4, -1.5, 1, 2], [0.8, 3, 0.5, -2, 0.7]],
    others: {
      'no-coriolis': (Om, sx) => Om * Om * sx,
      'no-centrifugal': (Om, sx, sy, ux, uy) => 2 * Om * uy,
      'coriolis-the-wrong-way': (Om, sx, sy, ux, uy) => -2 * Om * uy + Om * Om * sx,
      'coriolis-from-the-wrong-component': (Om, sx, sy, ux) => -2 * Om * ux + Om * Om * sx
    },
    messages: {
      'no-coriolis': 'The turntable also turns under the moving puck, which gives −2Ω J s′. Include the Coriolis term, linear in the velocity as seen in the rotating frame.',
      'no-centrifugal': 'Differentiating R twice leaves a term −Ω²R s, so the camera sees +Ω² s. Include the centrifugal term.',
      'coriolis-the-wrong-way': 'Check the sign of the Coriolis term: J s′ = (−uy, ux), and the apparent acceleration is −2Ω J s′, so the x component is +2Ω uy.',
      'coriolis-from-the-wrong-component': 'J turns a vector a quarter turn: J(ux, uy) = (−uy, ux). The x component of J s′ comes from uy.'
    },
    },
  ['r = R(Ωt)s. With R′ = Ω J R and J² = −I, r′ = R(s′ + Ω J s) and r″ = R(s″ + 2Ω J s′ + Ω² J² s).', 'Set r″ = 0 and solve for s″: s″ = −2Ω J s′ + Ω² s, where J(x, y) = (−y, x).'],
  'Differentiating a rotation matrix gives the whole fictitious-force story: a free puck seems to be pushed outward by Ω² s and sideways by −2Ω J s′, though no force acts. The inertial frame sees a straight line.',
  ['A puck on the x axis, not far from the centre.', 'A puck moving back toward the centre.', 'A fast puck, where Coriolis dominates.', 'A distant slow puck, where centrifugal dominates.'], gateway)

const circularAx = (x0, y0, w, t) => -w * w * (x0 * cos(w * t) - y0 * sin(w * t))
export const circularRotation = symbolicTask('forces', 'circular-rotation', 'circular', 'setup', 'Differentiate a rotation to find the acceleration',
  'A bead moves on a circle at constant angular velocity ω (rad/s). Its position at time t is r(t) = R(ωt) r0, where r0 = (x0, y0) metres is the position at t = 0 and R(φ) is the rotation matrix with rows (cos φ, −sin φ) and (sin φ, cos φ). Implement ax_at(x0, y0, w, t): return the x component of its acceleration in m/s². Differentiate the matrix twice, element by element, and do not guess the formula a = v²/r.',
  'import math\n\ndef ax_at(x0, y0, w, t):\n    pass',
  'import math\n\ndef ax_at(x0, y0, w, t):\n    # r(t) = R(w t) r0, so r\'\'(t) = -w**2 R(w t) r0\n    return -w ** 2 * (x0 * math.cos(w * t) - y0 * math.sin(w * t))',
  { fn: 'ax_at', reference: circularAx, label: 'aₓ(t)', points: [[2, 1, 3, 0.4], [1.5, -0.5, 2, 1.3], [0.8, 2.2, 4, 0.7], [3, 0, 1.5, 2.0]],
    others: {
      'velocity-not-acceleration': (x0, y0, w, t) => -w * (x0 * sin(w * t) + y0 * cos(w * t)),
      'rotated-the-wrong-way': (x0, y0, w, t) => -w * w * (x0 * cos(w * t) + y0 * sin(w * t)),
      'forgot-one-factor-of-omega': (x0, y0, w, t) => -w * (x0 * cos(w * t) - y0 * sin(w * t))
    },
    messages: {
      'velocity-not-acceleration': 'That is the x component of the velocity, one derivative. Differentiate once more, and the cosine and sine switch roles again.',
      'rotated-the-wrong-way': 'R(ωt) has −sin in its top right entry, so x(t) = x0 cos ωt − y0 sin ωt. Your rotation turned the other way.',
      'forgot-one-factor-of-omega': 'Each derivative of R(ωt) brings down one factor of ω, so two derivatives give ω². The result is a = −ω² r.'
    },
    },
  ['Write r(t) = (x0 cos ωt − y0 sin ωt, x0 sin ωt + y0 cos ωt) and differentiate each component twice.', 'The result is r″ = −ω² r: acceleration points back at the centre with magnitude ω² |r|.'],
  'a = −ω² r(t) falls out of differentiating the rotation matrix twice, with no geometry of similar triangles. The same method differentiates R(t) for rotating frames and for rigid bodies.',
  ['A bead starting on the x axis side, mid-turn.', 'A negative y0 checks the sine term’s sign.', 'A fast rotation, where ω² dominates.', 'A bead starting on the x axis exactly, a simple case.'])

const quadraticDragDistance = (m, k, frac) => -(m / (2 * k)) * log(1 - frac * frac)
export const distanceToFraction = symbolicTask('forces', 'distance-to-fraction', 'contact', 'tool', 'Pick the variable that makes the ODE easy',
  'A ball of mass m (kg) is released from rest in air with a quadratic drag force kv² (k in kg/m) against its motion. Implement fall_distance_to_fraction(m, k, frac): return how far it falls, in metres, before its speed reaches the fraction frac (0 < frac < 1) of its terminal speed. You are asked for a distance, not a time. Decide which independent variable to use in the equation of motion before you integrate.',
  'import math\n\ndef fall_distance_to_fraction(m, k, frac):\n    pass',
  'import math\n\ndef fall_distance_to_fraction(m, k, frac):\n    # v dv/dx = g - (k/m) v**2, so d(v**2)/dx = 2g - 2(k/m) v**2\n    # v**2 = v_t**2 (1 - exp(-2 k x/m))\n    return -(m / (2 * k)) * math.log(1 - frac ** 2)',
  { fn: 'fall_distance_to_fraction', reference: quadraticDragDistance, label: 'distance to the fraction', points: [[2, 0.5, 0.9], [1.5, 0.3, 0.5], [3, 0.8, 0.99], [0.8, 0.1, 0.75]],
    others: {
      'no-drag-estimate': (m, k, frac) => frac * frac * m / (2 * k),
      'forgot-the-square': (m, k, frac) => -(m / (2 * k)) * log(1 - frac),
      'forgot-the-two': (m, k, frac) => -(m / k) * log(1 - frac * frac)
    },
    messages: {
      'no-drag-estimate': 'That is the distance a drag-free ball needs to reach the same speed. With drag the ball must fall farther, and the distance grows without bound as frac → 1.',
      'forgot-the-square': 'The equation is linear in v², not v. The log argument is 1 − v²/v_t² = 1 − frac².',
      'forgot-the-two': 'Because d(v²)/dx = 2(g − (k/m)v²), the exponent is −2kx/m and the prefactor is m/(2k).'
    },
    },
  ['Use the chain rule dv/dt = v dv/dx, so that m v dv/dx = mg − k v². The independent variable is now x.', 'Let w = v². Then dw/dx = 2g − (2k/m)w is linear: solve it, then set w = frac² v_t² with v_t² = mg/k.'],
  'Changing the independent variable from t to x with dv/dt = v dv/dx linearises the quadratic-drag equation in w = v². The answer is independent of g, and it diverges as frac → 1.',
  ['A heavy ball, 90% of terminal speed.', 'Half of terminal speed needs far less distance.', '99% of terminal speed: the logarithm bites.', 'A light ball with a large drag coefficient.'])

// Verify like a physicist: which candidate formulas survive four checks?
const candidates = [
  ['m₂g/(m₁ + m₂)', [1, 1, 1, 1]],
  ['m₂g/m₁', [1, 0, 0, 1]],
  ['(m₁ + m₂)g/m₂', [1, 0, 1, 0]],
  ['m₂g/(m₁ + 2m₂)', [1, 1, 0, 1]],
  ['g(m₂ − m₁)/(m₁ + m₂)', [1, 0, 1, 0]]
]
export const pulleyChecks = codingTask('physics-hard-pulley-checks', 'physics-forces', 'physics-system', 'independent', 'Test five candidate formulas against limits and dimensions',
  'A block of mass m1 sits on a frictionless table, tied by a light string over a light pulley to a hanging block of mass m2, with gravity g. Five candidate formulas for the blocks’ acceleration are listed in the table below, numbered 0 to 4. Implement survives(k): return [dimensions, bounds, free_fall, no_pull] for candidate k, each 1 if the candidate passes that check and 0 if not. The checks are: (1) dimensions: the formula has the units of acceleration for every mass; (2) bounds: 0 ≤ a ≤ g for every positive pair of masses; (3) free_fall: as m1 → 0 the hanging block falls freely, a → g; (4) no_pull: as m2 → 0 the acceleration vanishes.\n\nCandidates: 0: a = m₂g/(m₁ + m₂)    1: a = m₂g/m₁    2: a = (m₁ + m₂)g/m₂    3: a = m₂g/(m₁ + 2m₂)    4: a = g(m₂ − m₁)/(m₁ + m₂)',
  'def survives(k):\n    return [1, 1, 1, 1]',
  'def survives(k):\n    table = {\n        0: [1, 1, 1, 1],\n        1: [1, 0, 0, 1],\n        2: [1, 0, 1, 0],\n        3: [1, 1, 0, 1],\n        4: [1, 0, 1, 0],\n    }\n    return table[k]',
  candidates.map(([formula, want], k) => ['survives', [k], want, 'Candidate ' + k + ': ' + formula, 'Substitute the limit into ' + formula + ' and compare the units.']),
  ['A formula that is not dimensionally an acceleration cannot be right however it behaves at the limits.', 'For the limits, take m1 → 0 and m2 → 0 in each formula and see what is left.'],
  'A formula can pass dimensions and fail a limit, or pass both limits and exceed g in between. Real work uses all of them, because each check rules out a different kind of mistake. Only candidate 0 passes all four.')
export const pulleyChecksVerify = { ...pulleyChecks, rung: 'verify', level: 'core', optional: true, category: 'hard-forces' }

export const forcesHard = [cartRain, { ...tiltedPull, ...gateway }, dragSpeedTask, dragDistance, circularRotation, { ...rotatingFrame, ...gateway }, distanceToFraction, pulleyChecksVerify]

// ---------------------------------------------------------------------------------------------------------------
// Conservation
// ---------------------------------------------------------------------------------------------------------------

const pathGap = (a, b, X, Y) => (a - b) * X * Y / 2
export const pathGapTask = symbolicTask('conservation', 'path-gap', 'work', 'setup', 'Compare the work along two paths',
  'A force field in the plane is F = (a·y, b·x) newtons, with a and b in N/m and x, y in metres. A particle moves from the origin to the point (X, Y), first along the straight line and then, in a second trip, along the corner path that goes along the x axis to (X, 0) and then straight up to (X, Y). Implement path_gap(a, b, X, Y): return W(straight) − W(corner) in joules. Parametrise each path, take F·dr along it, and integrate. Do not use a formula for a conservative field: this one may not be.',
  'def path_gap(a, b, X, Y):\n    pass',
  'def path_gap(a, b, X, Y):\n    # straight: r = s (X, Y), F . dr = (a s Y X + b s X Y) ds, integrated over 0 <= s <= 1\n    straight = (a + b) * X * Y / 2\n    # corner: along the x axis y = 0 so F . dr = 0; then x = X: F . dr = b X dy\n    corner = b * X * Y\n    return straight - corner',
  { fn: 'path_gap', reference: pathGap, label: 'W(straight) − W(corner)', points: [[2, 3, 4, 5], [5, 1, 2, 3], [1.5, 0.5, 6, 2], [0.4, 2.2, 3, 1.5]],
    others: {
      'straight-line-only': (a, b, X, Y) => (a + b) * X * Y / 2,
      'corner-only': (a, b, X, Y) => b * X * Y,
      'swapped-order': (a, b, X, Y) => (b - a) * X * Y / 2
    },
    messages: {
      'straight-line-only': 'You returned W along the straight line. Subtract the corner path’s work: along the x axis F·dr = 0, and up the line x = X it is b X dy.',
      'corner-only': 'You returned the corner path’s work only. Subtract it from the straight-line work (a + b) X Y/2.',
      'swapped-order': 'You subtracted the other way. The question asks for W(straight) − W(corner).'
    },
    },
  ['Straight line: r(s) = s(X, Y), dr = (X, Y) ds, F = (a s Y, b s X). Dot product, then integrate s from 0 to 1.', 'Corner path: on the first leg y = 0 and dy = 0; on the second leg x = X and dx = 0.'],
  'A line integral is an ordinary integral once the path is parametrised. The gap (a − b) X Y/2 is zero exactly when a = b, which is when ∂F_y/∂x = ∂F_x/∂y and the field is conservative.',
  ['A field with b larger than a.', 'A field with a larger than b: the gap changes sign.', 'A tall thin rectangle of paths.', 'Fractional coefficients, as a check on the structure.'])

const forceY = (a, b, x, y) => -a * x * x + b * y * y
export const forceFromPotential = symbolicTask('conservation', 'force-from-potential', 'energy', 'setup', 'Read a force off a potential energy surface',
  'A particle in the plane has potential energy U(x, y) = a·x²·y − (b/3)·y³ joules, with x and y in metres. Implement force_y(a, b, x, y): return the y component of the force on it, in newtons, at the point (x, y). The force is the negative gradient of U. Take the partial derivative with respect to y, holding x fixed.',
  'def force_y(a, b, x, y):\n    pass',
  'def force_y(a, b, x, y):\n    return -(a * x ** 2 - b * y ** 2)',
  { fn: 'force_y', reference: forceY, label: 'F_y', points: [[2, 1.5, 1.2, 0.8], [0.5, 3, 2, -1.5], [1, 1, 3, 2], [4, 0.2, 0.5, 1.1]],
    others: {
      'the-x-component': (a, b, x, y) => -2 * a * x * y,
      'the-potential-itself': (a, b, x, y) => a * x * x * y - b * y ** 3 / 3,
      'no-minus-sign': (a, b, x, y) => a * x * x - b * y * y
    },
    messages: {
      'the-x-component': 'That is F_x = −∂U/∂x. The question asks for the y component, so differentiate with respect to y.',
      'the-potential-itself': 'You returned U. The force is its negative slope: F = −∇U, one derivative of U with a minus sign.',
      'no-minus-sign': 'The force points down the potential, so F_y = −∂U/∂y. Your sign is the slope’s, not the force’s.'
    } },
  ['F = −∇U = (−∂U/∂x, −∂U/∂y). The y component needs only ∂U/∂y.', 'Hold x fixed: the derivative of a x² y with respect to y is a x², and that of (b/3) y³ is b y².'],
  'F = −∇U turns one scalar field into a vector field, one partial derivative per component. The minus sign says the force points down the slope of U.',
  ['A simple point with all signs positive.', 'A negative y checks the y² term, which is even.', 'A large x makes the a x² term dominant.', 'A fractional set checks the structure.'])

// U(x) = a/x^12 - b/x^6, a pair potential with a minimum at x0 = (2a/b)^(1/6) and U''(x0) = 36 b x0^-8.
const smallOmega = (m, a, b) => { const x0 = (2 * a / b) ** (1 / 6); return 6 * sqrt(b / m) * x0 ** -4 }
export const curvatureFrequency = symbolicTask('conservation', 'curvature-frequency', 'energy', 'setup', 'Find the small-oscillation frequency from a potential',
  'Two atoms interact through the potential U(x) = a/x¹² − b/x⁶ (a, b > 0, in SI units), with x their separation. One atom of mass m is held fixed and the other can move along the line. Implement small_oscillation_omega(m, a, b): return the angular frequency ω, in rad/s, of small oscillations about the minimum of U. Find the equilibrium from U′ = 0, expand U to second order about it (a Taylor series), and read the effective spring constant from U″.',
  'import math\n\ndef small_oscillation_omega(m, a, b):\n    pass',
  'import math\n\ndef small_oscillation_omega(m, a, b):\n    x0 = (2 * a / b) ** (1 / 6)\n    curvature = 156 * a * x0 ** -14 - 42 * b * x0 ** -8\n    return math.sqrt(curvature / m)',
  { fn: 'small_oscillation_omega', reference: smallOmega, label: 'ω', points: [[2, 1, 2], [0.5, 3, 1.5], [1.2, 0.7, 0.9], [3, 2, 5]],
    others: {
      'omega-squared': (m, a, b) => { const x0 = (2 * a / b) ** (1 / 6); return 36 * b * x0 ** -8 / m },
      'forgot-the-mass': (m, a, b) => { const x0 = (2 * a / b) ** (1 / 6); return 6 * sqrt(b) * x0 ** -4 },
      'minimum-depth': (m, a, b) => { const x0 = (2 * a / b) ** (1 / 6); return sqrt(Math.abs(a * x0 ** -12 - b * x0 ** -6) / m) }
    },
    messages: {
      'omega-squared': 'U″/m is ω², the square of the frequency. Take the square root.',
      'forgot-the-mass': 'The effective spring constant is U″(x0), and ω = √(k/m). The mass belongs under the root.',
      'minimum-depth': 'The depth of the well, U(x0), is not the curvature. The frequency comes from the second derivative U″(x0).'
    } },
  ['U′(x) = −12a x⁻¹³ + 6b x⁻⁷ = 0 gives x0⁶ = 2a/b.', 'U″(x0) = 156 a x0⁻¹⁴ − 42 b x0⁻⁸, and ω² = U″(x0)/m. Use x0⁶ = 2a/b to simplify, as a check on the algebra.'],
  'Near a minimum every smooth potential looks like a spring: U ≈ U(x0) + ½U″(x0)(x − x0)², so ω = √(U″(x0)/m). The Taylor expansion is valid only for amplitudes small compared with the well’s width.',
  ['A mass and a pair of moderate constants.', 'A light atom oscillates faster.', 'Different a, b: the equilibrium separation moves.', 'A heavy atom with large constants.'], gateway)

const rocket = (u, m0, mu, g, t) => u * log(m0 / (m0 - mu * t)) - g * t
export const rocketTask = symbolicTask('conservation', 'rocket-speed', 'impulse', 'setup', 'Integrate the rocket equation with gravity',
  'A rocket of initial mass m0 (kg) burns fuel at a steady rate μ (kg/s) and ejects it at speed u (m/s) relative to the rocket, straight down, near the ground where gravity g is constant. It starts at rest and rises vertically. Ignore air resistance and take the burn to last longer than t, with the rocket still powered. Implement rocket_speed(u, m0, mu, g, t): return its upward speed after t seconds in m/s. Write the momentum balance for a small interval dt, take the limit to get m dv/dt = μu − mg, then integrate.',
  'import math\n\ndef rocket_speed(u, m0, mu, g, t):\n    pass',
  'import math\n\ndef rocket_speed(u, m0, mu, g, t):\n    # m dv/dt = mu u - m g with m = m0 - mu t, so dv = (mu u/m - g) dt\n    return u * math.log(m0 / (m0 - mu * t)) - g * t',
  { fn: 'rocket_speed', reference: rocket, label: 'speed after t', points: [[2500, 500, 5, 9.8, 20], [3000, 800, 16, 9.8, 30], [1800, 200, 2, 9.8, 40], [2200, 1000, 4, 3.7, 50]],
    others: {
      'no-gravity': (u, m0, mu, g, t) => u * log(m0 / (m0 - mu * t)),
      'constant-mass': (u, m0, mu, g, t) => mu * u * t / m0 - g * t,
      'inverted-mass-ratio': (u, m0, mu, g, t) => -u * log(m0 / (m0 - mu * t)) - g * t
    },
    messages: {
      'no-gravity': 'Gravity pulls the whole time the engine burns: the −g t term is missing. It is the price of burning slowly.',
      'constant-mass': 'You divided the thrust by the starting mass throughout. The rocket gets lighter, so the acceleration μu/m(t) grows, and the integral of 1/m is a logarithm.',
      'inverted-mass-ratio': 'The log of m0/m is positive as the rocket lightens. Check the sign of the thrust term.'
    },
    },
  ['In dt the rocket ejects mass μ dt at speed u relative to it, so the thrust is μu and m dv/dt = μu − mg.', 'Substitute m(t) = m0 − μt, divide by m, and integrate dv = (μu/(m0 − μt) − g) dt.'],
  'The rocket equation is momentum conservation integrated with a changing mass: Δv = u ln(m0/m) in the absence of gravity. Gravity subtracts g t, so slow burns lose more of the exhaust speed’s benefit.',
  ['A moderate burn, with gravity visible.', 'A faster burn: μ/m0 is 0.02 per second, not 0.01.', 'A late time, with 40% of the starting mass burned.', 'A slow burn (0.004 per second) with Moon gravity, where the −g t term shrinks.'])

const velocityAfter = (m1, m2, v1, v2, e) => ((m1 - e * m2) * v1 + (1 + e) * m2 * v2) / (m1 + m2)
export const collideTask = symbolicTask('conservation', 'collide-velocity', 'impulse', 'setup', 'Build the collision map for any restitution',
  'Two carts of masses m1 and m2 (kg) collide head on along a frictionless track with velocities v1 and v2 (m/s). The restitution coefficient e satisfies 0 ≤ e ≤ 1, where e is the ratio of the speed of separation to the speed of approach. Implement velocity_after(m1, m2, v1, v2, e): return the velocity of cart 1 just after the collision. Total momentum is conserved. Write both conditions as a linear system on the final velocities, or use the mass-weighted velocities (√m₁v₁, √m₂v₂), in which the collision keeps one component and multiplies the other by −e.',
  'def velocity_after(m1, m2, v1, v2, e):\n    pass',
  'def velocity_after(m1, m2, v1, v2, e):\n    # momentum: m1 v1 + m2 v2 = m1 u1 + m2 u2\n    # restitution: u2 - u1 = e (v1 - v2)\n    return ((m1 - e * m2) * v1 + (1 + e) * m2 * v2) / (m1 + m2)',
  { fn: 'velocity_after', reference: velocityAfter, label: 'velocity of cart 1', points: [[2, 4, 6, -1, 0.5], [1, 3, 5, -2, 0.6], [3, 1, -4, 2, 0.3], [0.5, 2, 3, 1, 0.2]],
    others: {
      'elastic-formula-for-any-e': (m1, m2, v1, v2) => ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2),
      'velocity-of-cart-2': (m1, m2, v1, v2, e) => ((m2 - e * m1) * v2 + (1 + e) * m1 * v1) / (m1 + m2),
      'latch-velocity': (m1, m2, v1, v2) => (m1 * v1 + m2 * v2) / (m1 + m2)
    },
    messages: {
      'elastic-formula-for-any-e': 'That is the e = 1 result. A general collision loses relative speed by the factor e, and the answer depends on it.',
      'velocity-of-cart-2': 'You returned cart 2’s velocity. Swap the roles of the carts to get cart 1’s.',
      'latch-velocity': 'That is the common velocity of a latch (e = 0). For e > 0 the carts separate, with relative speed e times the approach speed.'
    },
    tags: { 'elastic-formula-for-any-e': 'phys.momentum-energy-same' } },
  ['Two equations: m1u1 + m2u2 = m1v1 + m2v2 and u2 − u1 = e(v1 − v2). Solve for u1.', 'In the basis n̂ ∝ (√m1, √m2) and n̂⊥, the collision matrix is diag(1, −e): the relative-motion component flips and shrinks.'],
  'A collision is a linear map on the velocities. In the right orthonormal basis it is diagonal: eigenvalue 1 along the total-momentum direction and −e along the relative-motion direction. It is a reflection when e = 1, and a projection when e = 0.',
  ['A light cart hits a slow heavy one coming the other way, e = 0.5.', 'Both carts in motion, e = 0.6.', 'Colliding head-on with the second cart moving the other way.', 'Nearly a latch, e small.'], gateway)

const dissipable = (m1, m2, v1, v2) => 0.5 * m1 * m2 / (m1 + m2) * (v1 - v2) ** 2
export const comEnergy = symbolicTask('conservation', 'com-energy', 'impulse', 'setup', 'Find the energy a collision could dissipate',
  'Two carts of masses m1 and m2 (kg) approach on a frictionless track with velocities v1 and v2 (m/s). Implement dissipable_energy(m1, m2, v1, v2): return the greatest kinetic energy, in joules, that a collision between them could convert to other forms. Move to the centre-of-mass frame by subtracting the centre-of-mass velocity from both velocities. That shift is an affine change of origin, not a rotation of axes. Total momentum is zero there, so the most that can be lost is everything left in that frame.',
  'def dissipable_energy(m1, m2, v1, v2):\n    pass',
  'def dissipable_energy(m1, m2, v1, v2):\n    vcm = (m1 * v1 + m2 * v2) / (m1 + m2)\n    return 0.5 * m1 * (v1 - vcm) ** 2 + 0.5 * m2 * (v2 - vcm) ** 2',
  { fn: 'dissipable_energy', reference: dissipable, label: 'maximum loss', points: [[2, 4, 6, 1], [1, 3, 5, -2], [3, 1, -4, 2], [0.5, 2, 3, 1]],
    others: {
      'all-the-lab-energy': (m1, m2, v1, v2) => 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2,
      'total-mass-instead-of-reduced': (m1, m2, v1, v2) => 0.5 * (m1 + m2) * (v1 - v2) ** 2,
      'forgot-the-frame-shift': (m1, m2, v1, v2) => 0.5 * m1 * (v1 - v2) ** 2
    },
    messages: {
      'all-the-lab-energy': 'Momentum conservation forbids converting all of it: the centre of mass keeps moving, and its kinetic energy ½(m1 + m2)v_cm² must remain. Only the energy in the centre-of-mass frame is available.',
      'total-mass-instead-of-reduced': 'The energy in the centre-of-mass frame is ½ μ (v1 − v2)², with the reduced mass μ = m1m2/(m1 + m2), which is smaller than m1 + m2.',
      'forgot-the-frame-shift': 'You used cart 1’s mass with the relative velocity. Subtract v_cm from both velocities and add both kinetic energies, or use the reduced mass.'
    },
    tags: { 'all-the-lab-energy': 'phys.momentum-energy-same' } },
  ['v_cm = (m1v1 + m2v2)/(m1 + m2). In the frame moving with v_cm both carts have velocities v − v_cm.', 'The kinetic energy there is ½ μ (v1 − v2)² with μ = m1m2/(m1 + m2).'],
  'Switching to the centre-of-mass frame is an affine shift of the velocity origin. Kinetic energy splits into the centre-of-mass part, which no collision can touch, and the internal part ½μ v_rel², the only part available.',
  ['A light cart overtaking a slower heavy one.', 'Both moving toward each other.', 'Opposite directions, light cart fast.', 'A light cart approaching a heavy one.'])

const pendulumRise = (m, M, v, g) => (m * v / (m + M)) ** 2 / (2 * g)
export const pendulumRiseTask = symbolicTask('conservation', 'pendulum-rise', 'impulse', 'tool', 'Choose the conservation law for each stage',
  'A bullet of mass m (kg) travelling horizontally at v (m/s) embeds in a block of mass M (kg) hanging at rest from light strings. The block then swings up. Implement rise_height(m, M, v, g): return the greatest height in metres that the block and bullet reach. The collision and the swing need different conservation laws, so decide which stage uses which, and why, before you write an equation.',
  'def rise_height(m, M, v, g):\n    pass',
  'def rise_height(m, M, v, g):\n    # stage 1 (brief impact): momentum, not energy\n    u = m * v / (m + M)\n    # stage 2 (the swing): mechanical energy, not momentum\n    return u ** 2 / (2 * g)',
  { fn: 'rise_height', reference: pendulumRise, label: 'greatest height', points: [[0.01, 2, 400, 9.8], [0.02, 1.5, 300, 3.7], [0.005, 0.8, 250, 9.8], [0.05, 3, 120, 1.62]],
    others: {
      'energy-through-the-collision': (m, M, v, g) => m * v * v / (2 * (m + M) * g),
      'forgot-the-bullet-mass-in-the-sum': (m, M, v, g) => (m * v / M) ** 2 / (2 * g),
      'bullet-speed-throughout': (m, M, v, g) => v * v / (2 * g)
    },
    messages: {
      'energy-through-the-collision': 'The embedding converts a large part of the kinetic energy into internal energy, so energy is conserved only after the impact. Use momentum for the impact: (m + M)u = mv.',
      'forgot-the-bullet-mass-in-the-sum': 'After the impact the moving mass is m + M, so u = mv/(m + M).',
      'bullet-speed-throughout': 'That would be the height of a bullet fired straight up. The block is far heavier, and the impact shares the momentum.'
    },
    tags: { 'energy-through-the-collision': 'phys.momentum-energy-same' } },
  ['Stage 1 lasts a moment, so external impulses are negligible: momentum is conserved. Stage 2 has only gravity doing work, so mechanical energy is conserved.', 'u = mv/(m + M), then ½(m + M)u² = (m + M) g h.'],
  'h = (mv/(m + M))²/(2g). The fraction of kinetic energy that survives the collision is m/(m + M), tiny for a bullet: the rest becomes internal energy. Using energy through the collision overestimates h by a factor (m + M)/m.',
  ['A light bullet into a heavy block.', 'A slower, heavier bullet.', 'A very light bullet: the error of the energy slip is large.', 'A heavier bullet at lower speed.'])

// Verify like a physicist: is a claimed outcome possible, and what kind of collision is it?
// 0: momentum not conserved; 1: energy gained; 2: energy lost; 3: energy kept.
const classify = (m1, v1, m2, v2, u1, u2) => {
  const p0 = m1 * v1 + m2 * v2, p1 = m1 * u1 + m2 * u2
  if (Math.abs(p0 - p1) > 1e-9 * Math.max(1, Math.abs(p0))) return 0
  const k0 = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2, k1 = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2
  if (Math.abs(k0 - k1) <= 1e-9 * Math.max(1, k0)) return 3
  return k1 > k0 ? 1 : 2
}
const claimed = [[2, 6, 4, 0, -2, 4], [2, 6, 4, 0, 2, 2], [2, 6, 4, 0, 0, 3], [2, 6, 4, 0, 3, 2.25], [2, 6, 4, 0, -6, 6], [1, 4, 1, -4, -4, 4],
  [1.3, 2.9, 2.5, 1.6, 1.1894736842105262, 2.4894736842105267], [1.4, -1, 3.1, -1.7, -1.9644444444444444, -1.2644444444444443],
  [2, 6, 4, 0, -2.002, 4], [1, 1, 1, 0, 0.01, 0.99]]
export const collisionVerdict = {
  ...codingTask('physics-hard-collision-verdict', 'physics-conservation', 'physics-impulse', 'independent', 'Test a claimed collision outcome against the conservation laws',
    'A student reports the velocities after a head-on collision on a frictionless track. Implement classify_collision(m1, v1, m2, v2, u1, u2): the masses are in kg, v1 and v2 are the velocities before and u1 and u2 after, all in m/s. Return 0 if the claim breaks momentum conservation; otherwise return 1 if the kinetic energy has grown, 2 if it has fallen, and 3 if it is kept (to within rounding error). Check momentum first, then energy.',
    'def classify_collision(m1, v1, m2, v2, u1, u2):\n    return 3',
    'def classify_collision(m1, v1, m2, v2, u1, u2):\n    p_before = m1 * v1 + m2 * v2\n    p_after = m1 * u1 + m2 * u2\n    if abs(p_before - p_after) > 1e-9 * max(1, abs(p_before)):\n        return 0\n    k_before = 0.5 * m1 * v1 ** 2 + 0.5 * m2 * v2 ** 2\n    k_after = 0.5 * m1 * u1 ** 2 + 0.5 * m2 * u2 ** 2\n    if abs(k_before - k_after) <= 1e-9 * max(1, k_before):\n        return 3\n    return 1 if k_after > k_before else 2',
    claimed.map((row, i) => ['classify_collision', row, classify(...row), ['Elastic bounce', 'A latch', 'A partly inelastic bounce', 'Momentum not conserved', 'An explosion, energy gained', 'Equal masses exchanging velocity', 'Elastic, with float rounding in the momentum and energy sums', 'Elastic again, both signs of velocity', 'Momentum off by 0.004 kg m/s: small but not rounding', 'Momentum kept, 2% of the energy lost'][i],
      ['Momentum and energy both kept: an elastic collision.', 'Momentum kept and energy lost: a perfectly inelastic latch.', 'Momentum kept, half the energy lost.', 'Momentum is 6 + 0 = 12 before and 6 + 9 = 15 after, so the claim is impossible whatever happens to the energy.', 'Momentum is kept, but the energy triples: nothing supplies it.', 'Momentum zero both ways; the carts simply swap velocities and energy is kept.', 'Momentum 7.77 before and 7.770000000000001 after, and the energies differ in the last digit: that is rounding, so the collision is elastic.', 'The same story with negative velocities: sums that differ only in the last digits still count as kept.', 'Momentum 12 before and 11.996 after. The gap is far larger than rounding error, so the claim is impossible.', 'Momentum is kept exactly, and the energy falls from 0.5 J to about 0.49 J: a real loss, not rounding.'][i]]),
    ['Compute the total momentum before and after first. If they differ the claim is impossible, and energy does not matter.', 'Compare the two kinetic energies with a tolerance; do not compare floats with ==.'],
    'Momentum and energy answer different questions. A claim must pass momentum before energy is even looked at, and the energy tells you which kind of collision it was.'),
  rung: 'verify', level: 'core', optional: true, category: 'hard-conservation'
}

export const conservationHard = [pathGapTask, forceFromPotential, { ...curvatureFrequency, ...gateway }, rocketTask, { ...collideTask, ...gateway }, comEnergy, pendulumRiseTask, collisionVerdict]

export const mechanicsHard = [...motionHard, ...forcesHard, ...conservationHard]

// The hard problems that open each chapter. Passing both with no hints marks the chapter as tested out.
export const gateways = Object.fromEntries(['motion', 'forces', 'conservation'].map(chapter =>
  ['physics-' + chapter, mechanicsHard.filter(task => task.gateway && task.skill === 'physics-' + chapter).map(task => task.id)]))
