import { codingTask } from './math-linear.mjs'
import { practice } from './studio-defs.mjs'
import { skill } from './math-book-physics-calc.mjs'
import { symbolicProblem } from './physics-symbolic.mjs'
import { de1, dePractice1, de1Part, stepDef, ocw, strogatz, fnc } from './math-physics-de1.mjs'

// Companion chapters and Practice for Mathematics for Physics, tranche D1. The prose is our own. Sections named in the
// sources are where to read further, and are flagged for a check against the local copy where we have not opened them.
const plain = (task, optional = true) => ({ ...task, optional })
const judged = (id, objective, title, prompt, starter, solution, tests, hints, takeaway, feedback) =>
  plain(practice(id, skill, 'independent', title, { objective, prompt, starter, solution, hints, tests, study: { sample: 0, takeaway, feedback } }))

// ---- Practice -----------------------------------------------------------------------------------------------------
// 1. Follow a slope field with a loop.
const followField = (g, k, v0, tEnd, n) => { let v = v0; const h = tEnd / n; for (let i = 0; i < n; i++) v += (g - k * v) * h; return v }
export const followFieldPractice = judged(dePractice1[de1.slope], de1.slope, 'Follow a slope field with Euler steps',
  'An object falls with drag: dv/dt = g − k·v, with g in m/s² and k in 1/s. Implement follow_field(g, k, v0, t_end, n): starting from the speed v0 at t = 0, take n equal Euler steps up to t_end, re-reading the slope at the current speed on every step, and return the speed at t_end in m/s.',
  'def follow_field(g, k, v0, t_end, n):\n    pass',
  'def follow_field(g, k, v0, t_end, n):\n    h = t_end / n\n    v = v0\n    for _ in range(n):\n        v += (g - k * v) * h\n    return v',
  symbolicProblem({
    fn: 'follow_field', reference: followField, label: 'speed after the steps',
    points: [[9.8, 0.5, 0.0, 2.0, 8], [9.8, 0.3, 5.5, 3.0, 12], [9.8, 0.8, 30.5, 1.5, 6], [9.8, 0.4, 12.5, 2.5, 10]],
    others: {
      'frozen-slope': (g, k, v0, t) => v0 + (g - k * v0) * t,
      'exact-solution': (g, k, v0, t) => g / k + (v0 - g / k) * Math.exp(-k * t),
      'one-step-short': (g, k, v0, t, n) => followField(g, k, v0, t * (n - 1) / n, n - 1),
      'step-not-scaled': (g, k, v0, t, n) => { let v = v0; for (let i = 0; i < n; i++) v += (g - k * v); return v }
    },
    messages: {
      'frozen-slope': 'You read the slope once at the start and used it for the whole interval, so the answer is a straight line. Read the slope again inside the loop, from the current speed.',
      'exact-solution': 'This is the exact solution of the equation, not the n-step walk. The task asks for the Euler loop, which differs from the exact curve by an amount that shrinks with the step.',
      'one-step-short': 'Your loop takes one step too few, or the step length uses n − 1. Take exactly n steps of length t_end / n.',
      'step-not-scaled': 'Each update must multiply the slope by the step length h = t_end / n. Without it the speed changes by a whole slope per step.'
    }
  }),
  ['The step length is h = t_end / n. Keep the speed in one name and update it n times.', 'Inside the loop: v += (g − k·v) × h, with the slope computed from the current v.'],
  'The slope has to be re-read on every pass, because it changes as v changes. A walk that freezes the slope draws a straight line and misses the bend toward the equilibrium.',
  ['Eight steps of 0.25 s from rest.', 'Starting above the terminal speed g/k, the speed falls.', 'A start well above the terminal speed with a coarse step.', 'Ten steps of 0.25 s from 12.5 m/s.'])

// 2. Relaxation time of quadratic drag from the slope at the equilibrium.
export const relaxationPractice = judged(dePractice1[de1.equilibria], de1.equilibria, 'Find the relaxation time at an equilibrium',
  'An object falls with quadratic drag: dv/dt = g − c·v², with c in 1/m. It settles at the terminal speed v_t = √(g/c). Implement relaxation_time(g, c): return the time constant in seconds with which a small deviation from v_t decays, from the slope of the rate at v_t.',
  'import math\n\ndef relaxation_time(g, c):\n    pass',
  'import math\n\ndef relaxation_time(g, c):\n    vt = math.sqrt(g / c)\n    slope = -2 * c * vt\n    return 1 / abs(slope)',
  symbolicProblem({
    fn: 'relaxation_time', reference: (g, c) => 1 / (2 * Math.sqrt(g * c)), label: 'relaxation time',
    points: [[9.8, 0.05], [9.8, 0.2], [3.7, 0.013], [24.8, 0.4]],
    others: {
      'linear-drag-guess': (g, c) => 1 / Math.sqrt(g * c),
      'rate-not-time': (g, c) => 2 * Math.sqrt(g * c),
      'terminal-speed': (g, c) => Math.sqrt(g / c),
      'slope-at-zero': (g, c) => 1 / (2 * c)
    },
    messages: {
      'linear-drag-guess': 'This is v_t / g, the time constant of linear drag. Differentiate the rate g − c v² and evaluate it at v_t: the slope is −2 c v_t, twice as steep as the guess.',
      'rate-not-time': 'You returned the decay rate |f′(v_t)|. The relaxation time is its reciprocal.',
      'terminal-speed': 'You returned the terminal speed. The question asks for the time constant of the approach to it.',
      'slope-at-zero': 'The slope must be taken at the equilibrium v_t, not at v = 0: f′(v) = −2 c v.'
    }
  }),
  ['Differentiate the rate f(v) = g − c v² with respect to v, then substitute v = v_t = √(g/c).', 'The time constant is one over the size of that slope.'],
  'The relaxation time comes from the slope of the rate at the equilibrium. For quadratic drag it is v_t/(2g), half the value that linear drag with the same terminal speed would give.',
  ['Terminal speed 14 m/s.', 'A stronger drag coefficient.', 'A small drag coefficient and a smaller g.', 'A large g and a large c.'])

// 3. The ramp response of an RC circuit.
const rampOut = (a, tau, t) => a * (t - tau + tau * Math.exp(-t / tau))
export const rampLagPractice = judged(dePractice1[de1.integrating], de1.integrating, 'Find the output of a first-order circuit driven by a ramp',
  'A sensor with time constant tau (seconds) obeys tau·dv/dt + v = V(t), where the input is the ramp V(t) = a·t volts and the output starts at v(0) = 0. Implement ramp_output(a, tau, t): return v(t) in volts. Solve the equation yourself with an integrating factor, as in the lesson.',
  'import math\n\ndef ramp_output(a, tau, t):\n    pass',
  'import math\n\ndef ramp_output(a, tau, t):\n    return a * (t - tau + tau * math.exp(-t / tau))',
  symbolicProblem({
    fn: 'ramp_output', reference: rampOut, label: 'output voltage',
    points: [[0.7, 1.5, 2.5], [2.5, 0.8, 4.0], [1.2, 3.0, 1.0], [4.5, 0.5, 0.75]],
    others: {
      'steady-lag-only': (a, tau, t) => a * (t - tau),
      'no-lag': (a, tau, t) => a * t,
      'wrong-transient-sign': (a, tau, t) => a * (t - tau - tau * Math.exp(-t / tau)),
      'forgot-the-slope': (a, tau, t) => t - tau + tau * Math.exp(-t / tau)
    },
    messages: {
      'steady-lag-only': 'This is the long-time behaviour a(t − τ). It leaves out the transient τe^(−t/τ), which is what makes v start at 0.',
      'no-lag': 'The output cannot equal the input: that would make τ dv/dt + v = aτ + at, not at. The output runs τ seconds behind the ramp.',
      'wrong-transient-sign': 'Check v(0): the transient must have the sign that makes the output start at 0, so it is + τ e^(−t/τ).',
      'forgot-the-slope': 'The ramp has slope a volts per second. Multiply the whole bracket by a.'
    }
  }),
  ['Write the equation as v′ + v/τ = a t/τ, multiply by e^(t/τ), and integrate the right side by parts.', 'Fix the constant with v(0) = 0. As a check, the long-time answer must be a(t − τ).'],
  'A first-order system follows a steady ramp exactly one time constant late. The transient e^(−t/τ) only carries the memory of the start.',
  ['A fast sensor on a slow ramp.', 'A slow ramp with a mid-sized time constant.', 'A slow sensor early in the ramp, where the transient dominates.', 'A steep ramp and a quick sensor just after the start.'])

// 4. Draining time of a bucket (Torricelli).
export const drainPractice = judged(dePractice1[de1.uniqueness], de1.uniqueness, 'Find when a draining bucket becomes empty',
  'The depth h (in metres) of water draining through a hole obeys dh/dt = −k·√h, with k in m^(1/2)/s. Implement drain_time(h0, k): return the time in seconds at which a bucket that starts at depth h0 first becomes empty. The equation fails the uniqueness condition at h = 0, so solve it forward from h0.',
  'import math\n\ndef drain_time(h0, k):\n    pass',
  'import math\n\ndef drain_time(h0, k):\n    return 2 * math.sqrt(h0) / k',
  symbolicProblem({
    fn: 'drain_time', reference: (h0, k) => 2 * Math.sqrt(h0) / k, label: 'time to empty',
    points: [[0.2, 0.4], [0.5, 0.35], [1.2, 0.8], [0.09, 0.28]],
    others: {
      'constant-rate': (h0, k) => h0 / k,
      'missing-the-two': (h0, k) => Math.sqrt(h0) / k,
      'depth-squared': (h0, k) => 2 * h0 / k,
      'rate-form': (h0, k) => 2 * Math.sqrt(h0) * k
    },
    messages: {
      'constant-rate': 'This treats the outflow as the rate k for all depths. The rate is k√h, which slows as the bucket empties, so the time is longer than h0/k would suggest only through the square-root law. Separate the variables: dh/√h = −k dt.',
      'missing-the-two': 'Integrating dh/√h gives 2√h. Include the factor 2: 2√h0 − 2√h = k t.',
      'depth-squared': 'The integral of h^(−1/2) is 2h^(1/2), not a multiple of h.',
      'rate-form': 'The constant k belongs in the denominator: a bigger hole (bigger k) empties the bucket sooner.'
    }
  }),
  ['Separate the variables: h^(−1/2) dh = −k dt. Integrate from depth h0 to depth 0.', 'Check your formula with the exact solution h(t) = (√h0 − kt/2)², which reaches 0 at t = 2√h0/k.'],
  'The bucket empties in a finite time even though the rate shrinks to 0, because the rate k√h goes to 0 slowly enough. That is also why the equation has no unique past: run backward from h = 0 and many solutions match.',
  ['A 20 cm bucket.', 'A deeper bucket with a smaller hole.', 'A large depth and a large hole.', 'A shallow bucket and a small hole.'])

// 5. RK4 on a decay, written from the four slopes.
const rk4Factor = z => 1 - z + z * z / 2 - z ** 3 / 6 + z ** 4 / 24
const rk4Reference = (lam, y0, h, steps) => y0 * rk4Factor(lam * h) ** steps
export const rk4DecayPractice = judged(dePractice1[de1.euler], de1.euler, 'Take Runge–Kutta steps on a decay',
  'A quantity obeys dy/dt = −lam·y. Implement rk4_decay(lam, y0, h, steps): starting from y0, take steps classical Runge–Kutta steps of length h, using the four slopes k1 (at the start), k2 and k3 (at the middle, each using the previous slope) and k4 (at the end), combined as (k1 + 2k2 + 2k3 + k4) / 6. Return the final y.',
  'def rk4_decay(lam, y0, h, steps):\n    pass',
  'def rk4_decay(lam, y0, h, steps):\n    y = y0\n    for _ in range(steps):\n        k1 = -lam * y\n        k2 = -lam * (y + h / 2 * k1)\n        k3 = -lam * (y + h / 2 * k2)\n        k4 = -lam * (y + h * k3)\n        y += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)\n    return y',
  symbolicProblem({
    fn: 'rk4_decay', reference: rk4Reference, label: 'value after the steps',
    points: [[3.0, 1.0, 0.1, 10], [0.7, 2.5, 0.3, 6], [5.0, 0.8, 0.15, 8], [1.3, 1.7, 0.5, 5]],
    others: {
      euler: (lam, y0, h, steps) => y0 * (1 - lam * h) ** steps,
      midpoint: (lam, y0, h, steps) => y0 * (1 - lam * h + (lam * h) ** 2 / 2) ** steps,
      'plain-average': (lam, y0, h, steps) => {
        let y = y0
        for (let i = 0; i < steps; i++) {
          const k1 = -lam * y, k2 = -lam * (y + h / 2 * k1), k3 = -lam * (y + h / 2 * k2), k4 = -lam * (y + h * k3)
          y += h / 4 * (k1 + k2 + k3 + k4)
        }
        return y
      },
      exact: (lam, y0, h, steps) => y0 * Math.exp(-lam * h * steps)
    },
    messages: {
      euler: 'This is Euler’s method: one slope per step. Use the four slopes k1 to k4 and combine them.',
      midpoint: 'This is the midpoint method with two slopes. Classical RK4 uses four: k2 and k3 at the middle, k4 at the end.',
      'plain-average': 'You averaged the four slopes with equal weights. The two middle slopes get double weight: (k1 + 2 k2 + 2 k3 + k4) / 6.',
      exact: 'This is the exact solution y0 e^(−lam t). The task asks for the stepping method, whose value differs slightly from it.'
    }
  }),
  ['Write the rate as a one-line rule, f(y) = −lam·y, and compute k1, k2, k3, k4 in order, each using the one before.', 'Update y once per step with h / 6 times the weighted sum.'],
  'The weights 1, 2, 2, 1 are what make the method fourth order. With equal weights the error ratio falls from 16 to 4, which is how a faulty implementation shows itself.',
  ['Ten small steps.', 'Larger decay rate and a few coarse steps.', 'Eight steps with a large rate.', 'Five steps near the stability limit.'])

// 6. The application: choose the tool for a quadratic-drag fall.
const quadFall = (g, c, t) => Math.sqrt(g / c) * Math.tanh(Math.sqrt(g * c) * t)
export const quadraticFallPractice = judged('math-book-de-quadratic-fall', de1.euler, 'Find the speed of a body falling with quadratic drag',
  'A body falls from rest with quadratic drag: dv/dt = g − c·v² (g in m/s², c in 1/m). Implement fall_speed(g, c, t): return its speed in m/s after t seconds. Choose your own tool: separate the variables and solve exactly, or integrate numerically with the Runge–Kutta rule from the lesson using enough steps. The answer must be accurate to nine digits, so a coarse Euler walk will not pass.',
  'import math\n\ndef fall_speed(g, c, t):\n    pass',
  'import math\n\ndef fall_speed(g, c, t):\n    vt = math.sqrt(g / c)\n    return vt * math.tanh(math.sqrt(g * c) * t)',
  symbolicProblem({
    fn: 'fall_speed', reference: quadFall, label: 'speed after t seconds',
    points: [[9.8, 0.05, 1.5], [9.8, 0.02, 3.0], [3.7, 0.4, 0.8], [9.8, 0.1, 6.0]],
    others: {
      'free-fall': (g, c, t) => g * t,
      'terminal-only': (g, c) => Math.sqrt(g / c),
      'linear-drag-shape': (g, c, t) => Math.sqrt(g / c) * (1 - Math.exp(-Math.sqrt(g * c) * t)),
      'euler-coarse': (g, c, t) => { let v = 0; const n = 100, h = t / n; for (let i = 0; i < n; i++) v += (g - c * v * v) * h; return v }
    },
    messages: {
      'free-fall': 'This ignores the drag. The slope g − c v² shrinks as the speed grows, so the speed is below g t.',
      'terminal-only': 'This is the terminal speed, the limit as t → ∞. The question asks for the speed at time t, which approaches it from below.',
      'linear-drag-shape': 'An exponential approach is the answer for linear drag. For v² drag the solution is v_t tanh(t/τ) with τ = 1/√(g c): its approach to v_t is faster at the end.',
      'euler-coarse': 'A hundred Euler steps are not accurate to nine digits. Use the exact solution, or RK4 with a thousand steps or more.'
    }
  }),
  ['With v_t = √(g/c) the rate is c (v_t² − v²). Separate the variables and use ∫ dv/(v_t² − v²) = (1/v_t) artanh(v/v_t).', 'Check your answer against a thousand RK4 steps: the two must agree to many digits.'],
  'The same equation can be solved exactly or stepped numerically, and the exact form tells you more: the speed is v_t tanh(t/τ), it reaches 76 % of v_t at t = τ, and τ = 1/√(g c) is twice the relaxation time 1/(2√(g c)) of a deviation, which decays like e^(−2t/τ).',
  ['A 1.5 s fall.', 'A longer fall with weak drag.', 'A strong drag on a light planet.', 'Six seconds: the speed is near terminal.'])

// ---- Examples for the companion chapters --------------------------------------------------------------------------
const run = {
  rcField: `import math
V, tau = 5.0, 1.0

def rate(v):
    return (V - v) / tau

print([round(rate(v), 2) for v in (0, 1, 2, 3, 4, 5)])
v, h = 0.0, 0.5
for step in range(1, 5):
    v += rate(v) * h
    print(step * h, round(v, 4), round(V * (1 - math.exp(-step * h / tau)), 4))`,
  phaseSigns: `def f(y):
    return 2 - y * y

for y in (-2.0, -1.0, 0.0, 1.0, 2.0):
    print(y, f(y), "rises" if f(y) > 0 else "falls" if f(y) < 0 else "rests")`,
  logistic: `import math
r, K = 0.8, 50.0

def f(y):
    return r * y * (1 - y / K)

def slope(f, y, h=1e-6):
    return (f(y + h) - f(y - h)) / (2 * h)

print(round(slope(f, 0.0), 4), round(slope(f, K), 4))
y, h, t = 49.0, 0.001, 0.0
gap0 = K - y
while K - y > gap0 / 2:
    y += f(y) * h
    t += h
print(round(t, 3), round(math.log(2) / r, 3))`,
  watershed: `def end_of(x0, c, h=0.01, steps=3000):
    x = x0
    for _ in range(steps):
        x += (x - x ** 3 + c) * h
    return 1 if x > 0 else -1

lo, hi = -1.0, 1.0
for _ in range(30):
    mid = (lo + hi) / 2
    if end_of(mid, 0.1) > 0:
        hi = mid
    else:
        lo = mid
print(round(mid, 3))
a, b = -0.5, 0.5
for _ in range(50):
    m = (a + b) / 2
    if (a - a ** 3 + 0.1) * (m - m ** 3 + 0.1) <= 0:
        b = m
    else:
        a = m
print(round((a + b) / 2, 3))`,
  factor: `import math

def exact(t):
    return 1 + math.exp(-t * t)

def f(t, y):
    return 2 * t - 2 * t * y

h = 1e-5
for t in (0.5, 1.0, 2.0):
    slope = (exact(t + h) - exact(t - h)) / (2 * h)
    print(t, round(exact(t), 6), round(abs(slope - f(t, exact(t))), 6))
y, t, step = 2.0, 0.0, 0.01
for _ in range(200):
    y += f(t, y) * step
    t += step
print(round(y, 4), round(exact(2.0), 4))`,
  thermometer: `import math
a, tau = 0.5, 3.0

def bath(t):
    return 20 + a * t

def reading(t):
    return 20 + a * (t - tau + tau * math.exp(-t / tau))

for t in (3.0, 9.0, 15.0, 30.0):
    print(t, round(bath(t) - reading(t), 4))
print(round(a * tau, 4))`,
  torricelli: `import math
k = 0.4

def level(t, T):
    return (k / 2) ** 2 * (T - t) ** 2 if t < T else 0.0

for T in (2.0, 3.0, 4.0):
    print(T, round(level(0.0, T), 4), round(level(T - 1, T), 4), level(T + 1, T))
print(round(2 * math.sqrt(0.16) / k, 4))`,
  blowup: `def crossing(h, limit=1000.0):
    y, t = 0.5, 0.0
    while y < limit:
        y += y * y * h
        t += h
    return round(t, 3)

for h in (0.01, 0.001, 0.0001):
    print(h, crossing(h))
print(round(2 - 1 / 1000.0, 3))`,
  order: stepDef + `
import math

def tanh_rate(y):
    return 1 - y * y

exact = math.tanh(2)
previous = None
for n in (8, 16, 32):
    errors = [abs(m(tanh_rate, 0.0, 2 / n, n) - exact) for m in (euler, midpoint, rk4)]
    ratios = [round(p / e, 1) for p, e in zip(previous, errors)] if previous else []
    print(n, [format(e, '.2e') for e in errors], ratios)
    previous = errors`,
  stability: `def factors(z):
    return (1 - z, 1 - z + z * z / 2, 1 - z + z * z / 2 - z ** 3 / 6 + z ** 4 / 24)

limits = [None, None, None]
for i in range(1, 5000):
    z = i / 1000
    for j, factor in enumerate(factors(z)):
        if limits[j] is None and abs(factor) >= 1:
            limits[j] = z
print(limits)`,
  fall: stepDef + `
import math
g, c, t = 9.8, 0.05, 2.0

def rate(v):
    return g - c * v * v

vt = math.sqrt(g / c)
exact = vt * math.tanh(math.sqrt(g * c) * t)
print(round(exact, 6))
for name, method, n in (("euler", euler, 20), ("euler", euler, 2000), ("midpoint", midpoint, 20), ("rk4", rk4, 20)):
    print(name, n, round(method(rate, 0.0, t / n, n), 6), format(abs(method(rate, 0.0, t / n, n) - exact), '.2e'))`
}

// ---- Chapters ----------------------------------------------------------------------------------------------------
const heading = id => de1Part.reading[id].heading
// Each lesson opens with a prediction and a piece of history, develops a model with two worked questions, and ends with a new problem set.
const frames = {
  [de1.slope]: {
    topic: 'Reading a rate law as a field of slopes',
    open: { title: 'A ball in oil with no formula',
      prose: ['A steel ball is released in a tall tube of oil. You have no formula for its speed, only the law: its acceleration is 9.8 m/s² minus half its present speed, per second. Before solving anything, what can the law alone tell you?',
        'Check it at three speeds: 0, 10 and 19.6 m/s. At which speed does the speed stop changing, and which way does it change on each side?'],
      check: { prompt: 'The ball is released downward at 25 m/s, faster than the speed where the acceleration vanishes. What does the law predict?', choices: ['It slows toward 19.6 m/s', 'It keeps 25 m/s, because no further speed-up is needed', 'It speeds up, because gravity still acts'], correct: 0,
        explain: 'At 25 m/s the acceleration is 9.8 − 12.5 = −2.7 m/s², so the speed falls toward the speed where the acceleration is zero.',
        mistakes: { 1: 'A speed that needs no speed-up would have acceleration 0. At 25 m/s the acceleration is −2.7 m/s², not 0.', 2: 'Gravity acts, but the drag term 0.5 × 25 = 12.5 is larger than 9.8, so the net acceleration is negative.' } },
      margin: { title: 'Steps along the tangent', text: 'In 1768 Euler described, in his textbook on the integral calculus, how to follow a solution when no formula can be found: move a short way along the direction the equation gives, read the direction again, and repeat. The idea is the same one you run in the loop, and it is the ancestor of every numerical integrator that followed.', source: ['MacTutor biography of Leonhard Euler', 'https://mathshistory.st-andrews.ac.uk/Biographies/Euler/'] } },
    model: { title: 'Draw the slopes, then walk', prose: ['At every point the equation gives a direction, so the plane is filled with short segments. A solution is a curve that touches each segment it passes, and a walk made of short steps along the segments approximates it. The approximation improves as the steps shrink, and the next lessons make that precise.', 'When the law depends on the state alone, all columns of the field are alike. One line, the phase line, then carries everything: where the rate is zero, which way it points on each side, and whether the arrows converge.'],
      worked: ['Use dv/dt = 9.8 − 0.5v from v = 0 with two Euler steps of 1 s. What speed does the walk give, and how does it compare with the exact 19.6(1 − e^(−t/2))?', 'The first slope is 9.8, so the walk reaches 9.8 m/s. The slope there is 9.8 − 4.9 = 4.9, so it reaches 14.7 m/s. The exact value at 2 s is 19.6(1 − e^(−1)) = 12.39 m/s: the walk is 2.3 m/s high, because each tangent lies above a curve that bends downward.'] },
    problems: { title: 'Problems · A block in a hot bath', setting: ['A metal block at 20 °C is dropped into a bath held at 80 °C. Its temperature obeys dT/dt = 0.2 (80 − T) per minute.'],
      questions: [['Find the slope at 20, 50 and 80 °C, and say where the block ends.', 'The slopes are 12, 6 and 0 °C per minute. It ends at 80 °C, because the slope points toward 80 from both sides.'],
        ['Take one Euler step of 2 minutes from 20 °C. Is the walk above or below the exact curve 80 − 60e^(−0.2t)?', 'The slope is 12, so the walk reaches 44 °C. The exact value at 2 minutes is 80 − 60e^(−0.4) = 39.8 °C, so the walk is 4.2 °C high.'],
        ['What goes wrong with a single step of 10 minutes from 20 °C?', 'The slope 12 times 10 minutes gives 140 °C, which is 60 °C above the bath. The equilibrium is overshot by as much as it was undershot, and repeating the step would bounce between 20 and 140 °C and never settle.']] } },
  [de1.equilibria]: {
    topic: 'Where a first-order system rests, and whether it stays',
    open: { title: 'A bead balanced on a ridge',
      prose: ['A bead moves through thick oil in a bowl with two dents and a ridge between them. The oil is so thick that the bead stops the moment the push stops: its speed is proportional to the force. There are three places where it can rest, two in the dents and one on the ridge.',
        'You can place the bead on the ridge with a steady hand. A draught then moves it by a millimetre. What happens next, and how does that differ from a disturbance of a bead resting in a dent?'],
      check: { prompt: 'A bead rests exactly on the ridge of the oil-filled bowl. A draught shifts it a millimetre. What happens?', choices: ['It slides away from the ridge into a dent', 'It returns to the ridge, because a ridge is an equilibrium', 'It swings about the ridge, like a pendulum'], correct: 0,
        explain: 'On the ridge the slope of the rate is positive: a displacement is pushed farther, so the bead leaves, growing like e^(t) here, and ends in a dent.',
        mistakes: { 1: 'The ridge is an equilibrium, but not a stable one. A small displacement grows rather than shrinks.', 2: 'In thick oil there is no inertia to carry the bead past a rest position. A single first-order equation cannot oscillate.' } },
      margin: { title: 'What does it mean to stay?', text: 'In his 1892 doctoral thesis Aleksandr Lyapunov gave the definition of stability still used today: a motion is stable if every disturbance that starts small stays small. The linearisation in this lesson is the first and simplest of his methods, and the one that physicists use every day.', source: ['MacTutor biography of Aleksandr Lyapunov', 'https://mathshistory.st-andrews.ac.uk/Biographies/Lyapunov/'] } },
    model: { title: 'Zeros of the rate, and the slope at each', prose: ['A rest position is a zero of the rate f. Near it, f is nearly a straight line with slope f′ at the zero, so a small displacement obeys u′ = f′u and is multiplied by e^(f′t). A negative slope pulls back, a positive slope pushes away, and 1/|f′| is the time scale.', 'The linear estimate says nothing when f′ = 0. Then the sign of f on each side decides, and the approach is slower than exponential, as for −y³.'],
      worked: ['Find the equilibria of y′ = y(2 − y) and decide which is stable.', 'The zeros are 0 and 2. The slope is f′ = 2 − 2y: it is +2 at 0 (unstable) and −2 at 2 (stable). Both have time scale 1/2. Every start above 0 ends at 2.'] },
    problems: { title: 'Problems · A leaking reservoir', setting: ['A reservoir holds V thousand litres. It receives 3 thousand litres per hour and leaks 1.5√V thousand litres per hour, so dV/dt = 3 − 1.5√V.'],
      questions: [['Where does the volume settle, and how long does a small disturbance take to halve?', 'The rate is zero at √V = 2, so V = 4. The slope is −0.75/√V = −0.375 per hour there, so a disturbance halves in ln 2 / 0.375 = 1.85 hours.'],
        ['The inflow rises to 3.6 thousand litres per hour. Find the new equilibrium and say whether it settles faster or slower.', 'Now √V = 2.4, so V = 5.76. The slope is −0.75/2.4 = −0.3125 per hour, a smaller size than before, so it settles more slowly: the time scale is 3.2 hours instead of 2.67.'],
        ['Why is there no other equilibrium for V ≥ 0?', 'The rate 3 − 1.5√V decreases steadily, so it has exactly one zero. At V = 0 it is +3, so an empty reservoir fills. Every start therefore ends at V = 4.']] } },
  [de1.integrating]: {
    topic: 'Following a changing input',
    open: { title: 'A thermometer that always reads late',
      prose: ['A thermometer with a lag time of 3 minutes sits in a bath that warms steadily at 0.5 °C per minute. Its reading follows the bath, but never quite catches it.',
        'After a long time, is the gap between the bath and the reading growing, shrinking or constant, and how large is it?'],
      check: { prompt: 'The lag time is 3 minutes and the bath warms at 0.5 °C per minute. After a long time, how does the reading compare with the bath?', choices: ['It reads 1.5 °C low, the bath temperature of 3 minutes earlier', 'It reads the bath temperature exactly', 'It reads 0.5 °C low, one minute of warming'], correct: 0,
        explain: 'Once the start-up transient is gone the reading equals the bath temperature one time constant ago, which is 3 minutes × 0.5 °C per minute = 1.5 °C lower.',
        mistakes: { 1: 'A sensor with a lag cannot equal an input that keeps changing. If it did, the rate of change of the reading would be zero extra and the sensor would have no lag.', 2: 'The gap is the warming rate times the lag time, 0.5 × 3, not the warming rate alone.' } },
      margin: { title: 'A cooling law from 1701', text: 'In 1701 Isaac Newton published, anonymously, a scale of temperatures in which he described a hot body losing heat at a rate proportional to its excess over the surroundings. That is the first-order law τ T′ = T_env − T, and it is the origin of the time constant: the one number that says how late a first-order system follows what it is tracking.', source: ['MacTutor biography of Isaac Newton', 'https://mathshistory.st-andrews.ac.uk/Biographies/Newton/'] } },
    model: { title: 'Multiply by the factor, integrate, divide', prose: ['Multiplying y′ + p y = q by e^(∫p) turns the left side into one derivative. Integrate, divide, and fix the constant from the start. The result is a transient that depends on the start and fades like e^(−t/τ), plus a response that depends only on the drive.', 'For a constant τ the response is a weighted sum of the past drive, with weight e^(−age/τ). That one picture explains the lag of a ramp (the drive from τ ago) and the filtering of a sinusoid (fast changes are averaged away).'],
      worked: ['A drive V = 2t volts feeds an RC circuit with τ = 0.5 s, starting from 0 V. Find the output at t = 3 s.', 'The output is a(t − τ + τe^(−t/τ)) with a = 2: v = 2(3 − 0.5 + 0.5e^(−6)) = 5.0025 V. The input is 6 V, so the lag is a τ = 1 V, and the transient contributes only 0.0025 V.'] },
    problems: { title: 'Problems · Smoothing a noisy sensor', setting: ['A reading passes through a first-order smoother with τ = 2 s: τ y′ + y = x(t), where x is the sensor value and y the smoothed value.'],
      questions: [['A slow drift of 0.05 units per second is added to the sensor. By how much does the smoothed value lag it after a long time?', 'The lag is aτ = 0.05 × 2 = 0.1 units, constant.'],
        ['A 0.5 Hz ripple is added. By what factor is its amplitude cut?', 'ω = 2π × 0.5 = π rad/s and ωτ = 2π = 6.28. The amplitude factor is 1/√(1 + 39.5) = 0.157, so about a sixth of the ripple remains.'],
        ['The sensor jumps from 0 to 10 and stays. How long until the smoothed value reaches 99 % of 10?', 'The gap shrinks like e^(−t/τ), so t = τ ln 100 = 2 × 4.605 = 9.2 s.']] } },
  [de1.uniqueness]: {
    topic: 'When the law fixes the future',
    open: { title: 'An empty bucket at noon',
      prose: ['Water drains from a bucket through a hole, and the depth obeys dh/dt = −k√h. Put in a full bucket and the law tells you exactly when it will be empty. Now turn the question around: you arrive at noon, find the bucket empty, and ask how deep the water was at 11:00.',
        'Nothing else is known. Does the law answer?'],
      check: { prompt: 'A bucket obeying dh/dt = −k√h is found empty at noon, with no other information. What does the law say about its depth at 11:00?', choices: ['Nothing definite: different depths all lead to an empty bucket at noon or earlier', 'It was empty at 11:00 too, because a depth of zero stays zero', 'It was k²/4, fixed by the size of the hole alone'], correct: 0,
        explain: 'Each emptying time T gives a solution (k/2)²(T − t)², which is 0 afterwards. Finding the bucket empty at noon allows any T up to noon, so the depth at 11:00 can be anything from 0 to (k/2)² × (hours before T)².',
        mistakes: { 1: 'Zero stays zero going forward, but going backward the law also allows depth to have been positive. Both are consistent with an empty bucket now.', 2: 'The value k²/4 holds only if the bucket emptied exactly at noon. Nothing says it did: it may have emptied earlier.' } },
      margin: { title: 'Torricelli’s hole', text: 'In 1643 Evangelista Torricelli showed that water leaves a small hole with the speed a body would gain by falling from the water surface, which makes the speed grow like the square root of the depth. His law is the model of this lesson. More than two centuries later Lipschitz, Peano and Picard worked out exactly when a rate law like it fixes a unique motion.', source: ['MacTutor biography of Evangelista Torricelli', 'https://mathshistory.st-andrews.ac.uk/Biographies/Torricelli/'] } },
    model: { title: 'The condition that rules out many futures', prose: ['If f(t, y) is continuous and does not change too fast in y near the start, there is one solution through the start. The precise condition is a bound |f(t, y₁) − f(t, y₂)| ≤ L|y₁ − y₂|, and a bounded derivative is enough. The guarantee is local: the solution may cease to exist later, as y′ = y² does at t = 1/y₀.', 'Where the condition fails, a model may still have unique solutions, but it may have many. Going backward from the empty bucket and starting a particle at rest on a hill top (Norton’s dome) are the two classic examples.'],
      worked: ['Show that y = t² solves y′ = 2√y with y(0) = 0, and explain why that does not contradict the existence theorem.', 'For t ≥ 0, y′ = 2t and 2√(t²) = 2t, so y = t² is a solution, and so is y = 0. The theorem requires f to be Lipschitz near the start, but |f(y) − f(0)|/y = 2/√y is unbounded as y → 0. The hypothesis fails exactly at y = 0, so two solutions are allowed there.'] },
    problems: { title: 'Problems · Two models of a leak', setting: ['Container A obeys dh/dt = −0.3h. Container B obeys dh/dt = −0.3√h. Both start at h = 4 cm, in minutes.'],
      questions: [['Which container empties in finite time, and when?', 'B does. Separating the variables gives 2√h = 2√4 − 0.3t, so it empties at t = 4/0.3 = 13.3 minutes. A decays like e^(−0.3t) and never reaches 0.'],
        ['For each container, is the past unique when the depth is found to be 0?', 'For A the rate is Lipschitz at 0, so a depth of 0 now means 0 at all earlier times. For B the rate is not Lipschitz at 0, so the past is not determined: the container may have been emptied at any earlier time.'],
        ['A program steps B with Euler’s method and a step of 1 minute. What can happen near the end, and what should a careful program do?', 'The walk can step past 0 to a negative depth, where √h is not defined. A careful program stops when h reaches or passes 0, and reports the emptying time by interpolating that last step.']] } },
  [de1.euler]: {
    topic: 'Choosing a stepping rule',
    open: { title: 'A simulation that explodes',
      prose: ['A student simulates a decay, y′ = −50y, from y = 1 with a step of 0.05 s. The values come out 1, −1.5, 2.25, −3.375 and keep growing, while the physical quantity must fade to nothing.',
        'The student halves the step to 0.025 s, and the values now alternate in sign but shrink. Halving again to 0.0125 s, they decay smoothly. What changed at each halving?'],
      check: { prompt: 'Euler’s method with a step of 0.05 s is applied to y′ = −50y. What happens to the values?', choices: ['They grow in size and alternate in sign, although the true solution decays', 'They decay, but a little too slowly', 'They decay monotonically, but too fast'], correct: 0,
        explain: 'Each step multiplies y by 1 − 50 × 0.05 = −1.5. A factor of size above 1 means growth, and a negative factor means alternating signs.',
        mistakes: { 1: 'The multiplier is −1.5, not a number between 0 and 1, so there is no slow decay: the size grows with every step.', 2: 'A fast monotone decay needs a multiplier between 0 and 1. Here the multiplier is negative.' } },
      margin: { title: 'Four slopes from two mathematicians', text: 'Carl Runge published in 1895 a way to take better steps by sampling the slope at several points inside the step, and in 1901 Martin Kutta gave the family of such formulas that includes the classical four-slope rule used here. Both were working on the motion of bodies, in astronomy and ballistics, where a hand calculation had to be accurate with as few steps as possible.', source: ['MacTutor biography of Martin Kutta', 'https://mathshistory.st-andrews.ac.uk/Biographies/Kutta/'] } },
    model: { title: 'Order, cost and the stability limit', prose: ['A method of order p has global error proportional to hᵖ. Euler is order 1, midpoint order 2 and RK4 order 4, at one, two and four slope evaluations per step. Measuring the ratio of errors when the step is halved is the standard way to check a solver.', 'Separately from accuracy, each method has a largest step it can take on a decay. Beyond it the values grow. A problem with a fast decay hidden in it limits the step for everything, whether or not the fast part matters to you.'],
      worked: ['How many steps do Euler and RK4 need for y′ = −y on [0, 2] to reach an error below 10⁻⁴?', 'Euler’s error at 32 steps is 8.55 × 10⁻³ and halves each time the steps double, so it needs 32 × 2⁷ = 4096 steps. RK4’s error is 1.09 × 10⁻⁵ at 8 steps and 2.1 × 10⁻⁴ at 4, so 8 steps (32 slope evaluations) suffice.'] },
    problems: { title: 'Problems · Checking a solver', setting: ['You have written a stepping routine and a test with a known solution, and you run it with several step counts.'],
      questions: [['The errors are 4.0 × 10⁻³, 1.0 × 10⁻³ and 2.5 × 10⁻⁴ for 10, 20 and 40 steps. What is its order?', 'The ratios are 4 each time, so the order is 2.'],
        ['A decay with rate 120 per second is stepped with Euler. What is the largest stable step?', 'Stability needs 120h < 2, so h < 1/60 s, about 0.0167 s.'],
        ['Your RK4 routine shows error ratios near 4 instead of 16. What is the most likely mistake?', 'The four slopes are probably combined with equal weights instead of 1, 2, 2, 1, or k3 is computed from k1 instead of k2. Both reduce the method to second order.']] } }
}
const chapter = (id, intro, before, parts) => {
  const { topic, open, model, problems } = frames[id]
  return { id, title: heading(id), topic, lesson: id, intro, before, practice: dePractice1[id], parts: [
    { id: id + '-predict', title: open.title, prose: open.prose, check: open.check, margin: open.margin },
    { id: id + '-model', title: model.title, prose: model.prose, worked: model.worked, source: ocw('first-order equations') },
    ...parts,
    { id: id + '-problems', title: problems.title, prose: problems.setting, questions: problems.questions }
  ] }
}

const slopeChapter = chapter(de1.slope,
  'Turn a rate law into a picture of slopes, follow a solution through it by hand and by a loop, and read the whole behaviour of an autonomous equation from one line.',
  'Know exponential relaxation from the first-order lesson of the calculus tranche, and be able to write a loop that updates a running value.',
  [
    {
      id: 'field-by-hand', title: 'Read the slope at a point and take a step',
      prose: [
        'A capacitor charges through a resistor from a 5 V source, so its voltage obeys dv/dt = (V − v)/τ. At any moment the slope is fixed by the present voltage alone: 5 V per time constant when empty, half that at 2.5 V, and nothing at 5 V. Writing those slopes next to their voltages is already the slope field of this equation, and a solution is whatever curve keeps tangent to it.',
        'The program prints the slope at six voltages, then takes four Euler steps of 0.5 s and compares each with the exact charging curve 5(1 − e^(−t/τ)). Each step reads the slope at the present voltage, moves along it for 0.5 s, and starts again. The walk stays above the curve, by 0.5 V after the first coarse step, because a tangent to a curve that bends toward its limit overshoots it.'
      ],
      math: ['v′ = (V − v)/τ,    v_new = v + h (V − v)/τ', 'exact: v(t) = V (1 − e^(−t/τ))'],
      example: { code: run.rcField, observed: '[5.0, 4.0, 3.0, 2.0, 1.0, 0.0]\n0.5 2.5 1.9673\n1.0 3.75 3.1606\n1.5 4.375 3.8843\n2.0 4.6875 4.3233', label: 'Tabulate the slope and walk along it' },
      questions: [['At v = 3.5 V with τ = 1 s, what is the slope, and about how far does the voltage move in 0.1 s?', 'The slope is (5 − 3.5)/1 = 1.5 V/s, so the voltage moves about 0.15 V in 0.1 s. A longer step would overshoot because the slope falls as v rises.'],
        ['Why is the slope field of dv/dt = (V − v)/τ the same at every time?', 'The right side depends on v only, not on t, so the segment at height v is identical in every column. Shifting a solution along the time axis gives another solution.']],
      source: ocw('first-order differential equations, direction fields')
    },
    {
      id: 'phase-line', title: 'Read the whole behaviour from the sign of the rate',
      prose: [
        'When the rate does not depend on time, one line carries all the information. Mark the values of y where f(y) = 0, the equilibria, and between them write an arrow up where f is positive and down where it is negative. A solution moves along the line in the direction of the arrow and never past an equilibrium, because an equilibrium is itself a solution.',
        'The program prints the sign of f(y) = 2 − y² at five values. It is negative at ±2, positive at ±1 and 0, and zero nowhere on the grid: the equilibria at ±√2 = ±1.414 lie between grid points. From the arrows, +√2 attracts from both sides and −√2 repels: solutions starting left of it fall away to −∞ and those starting right of it rise to +√2.'
      ],
      example: { code: run.phaseSigns, observed: '-2.0 -2.0 falls\n-1.0 1.0 rises\n0.0 2.0 rises\n1.0 1.0 rises\n2.0 -2.0 falls', label: 'Mark the arrows on the phase line' },
      questions: [['Where does a solution of y′ = 2 − y² starting at y = 5 go, and does it ever reach √2?', 'It falls (the slope is −23), slowing as it approaches √2, but it never reaches it: the constant solution y = √2 is a different solution, and two solutions cannot meet.']],
      source: strogatz('Chapter 2, flows on the line (section to check locally)')
    }
  ])

const equilibriaChapter = chapter(de1.equilibria,
  'Find where a first-order system can rest, decide from the slope of the rate whether it stays, measure how fast it relaxes, and find the watershed between two wells.',
  'Read the previous chapter on slope fields and phase lines, and be able to differentiate a polynomial.',
  [
    {
      id: 'linearise-at-equilibrium', title: 'Replace the rate by its slope near an equilibrium',
      prose: [
        'Near an equilibrium y*, the rate is nearly a straight line: f(y) ≈ f′(y*)(y − y*), so the deviation u = y − y* obeys u′ = f′(y*) u and decays or grows like e^(f′(y*)t). The sign of f′(y*) says whether the equilibrium holds, and 1/|f′(y*)| is the time scale.',
        'Logistic growth, y′ = r y (1 − y/K), has equilibria at 0 and K. The slope of the rate is r at 0 and −r at K, so the empty state is unstable and the full state K is stable, both with time scale 1/r. The program checks this: the deviation from K, started at 1 below it, halves in 0.879 s in the full simulation, against ln 2 / r = 0.866 s from the linear estimate: a difference of 1.5 %, which grows as the start moves farther from K.'
      ],
      math: ['u′ = f′(y*) u,    u(t) = u₀ e^(f′(y*) t)', 'half-life of a deviation: ln 2 / |f′(y*)|'],
      example: { code: run.logistic, observed: '0.8 -0.8\n0.879 0.866', label: 'Linearise logistic growth at both equilibria' },
      questions: [['A rate f(y) has f′(y*) = −0.25 per hour at an equilibrium. How long does a small deviation take to fall to half?', 'ln 2 / 0.25 = 2.77 hours.'],
        ['For dx/dt = x − x³, what do the slopes at x = 0 and x = 1 say about stability?', 'f′ = 1 − 3x²: it is +1 at 0 (unstable, growth like eᵗ) and −2 at 1 (stable, decay like e^(−2t)).']],
      source: strogatz('Chapter 2, linear stability analysis (section to check locally)')
    },
    {
      id: 'watershed', title: 'Find the unstable point that divides two basins',
      prose: [
        'With two stable equilibria, the unstable one between them is a watershed: a start on one side ends in one well and on the other side in the other. Tilting the double well, dx/dt = x − x³ + c, moves the watershed away from 0.',
        'The program finds the watershed two ways for c = 0.1. First it bisects on the starting value: it keeps the interval between a start that ends in the left well and one that ends in the right. Second it bisects directly on the rate for the zero between −0.5 and 0.5. Both give −0.101. A start exactly at this value never leaves, but any disturbance sends the bead to one well, which is the sense in which the equilibrium is unstable.'
      ],
      example: { code: run.watershed, observed: '-0.101\n-0.101', label: 'Locate the watershed in two ways' },
      questions: [['Why does bisecting on the starting value find the unstable equilibrium?', 'A start just left of the watershed ends in the left well and a start just right ends in the right well, so the interval between a left-ending start and a right-ending start closes in on the one point where the outcome flips, and that point is where the rate is 0.']],
      source: strogatz('Chapter 3, bifurcations, the saddle-node bifurcation (section to check locally)')
    }
  ])

const integratingChapter = chapter(de1.integrating,
  'Solve a linear first-order equation with a time-varying drive by one multiplier, and read the result as a fading-memory sum, a lag for a ramp and a filter for a sinusoid.',
  'Read the previous chapters, and know how to integrate e^(at) and to integrate by parts.',
  [
    {
      id: 'integrating-factor-recipe', title: 'Multiply by e^(∫p) and integrate',
      prose: [
        'For y′ + p(t) y = q(t) the multiplier μ(t) = e^(∫p dt) satisfies μ′ = p μ, so (μ y)′ = μ y′ + p μ y = μ q. Integrate both sides, divide by μ, and fix the constant from the starting value. When p depends on t the recipe is the only simple route, because the usual guess e^(rt) no longer works.',
        'Take y′ + 2t y = 2t with y(0) = 2. Here ∫p = t², so μ = e^(t²) and (e^(t²) y)′ = 2t e^(t²), which integrates to e^(t²) + C. So y = 1 + C e^(−t²), and C = 1. The program checks the formula by plugging it into the equation at three times (the residual of the slope is 0 to six decimals) and then by an Euler walk of 200 steps of 0.01 s, which lands near the exact value 1.0183 at t = 2.'
      ],
      math: ['μ = e^(∫p dt),   (μ y)′ = μ q', 'y = (1/μ)(∫ μ q dt + C)'],
      example: { code: run.factor, observed: '0.5 1.778801 0.0\n1.0 1.367879 0.0\n2.0 1.018316 0.0\n1.0177 1.0183', label: 'Check the solution of y′ + 2ty = 2t' },
      questions: [['Solve y′ + y/t = 1 for t > 0 with y(1) = 1.', 'μ = e^(∫dt/t) = t, so (t y)′ = t and t y = t²/2 + C. Then y = t/2 + C/t, and y(1) = 1 gives C = 1/2. So y = t/2 + 1/(2t).'],
        ['What is the integrating factor for y′ + 3y = sin t?', 'e^(3t). Then (e^(3t) y)′ = e^(3t) sin t, which is integrated by parts twice or with a complex exponential.']],
      source: ocw('first-order linear equations, integrating factors')
    },
    {
      id: 'ramp-and-lag', title: 'See why a steady ramp is followed late',
      prose: [
        'A thermometer in a bath obeys τ T′ + T = T_bath(t). If the bath warms steadily at a degrees per minute, the integrating-factor solution says that once the start-up transient has died out the reading is the bath temperature τ minutes ago. The reading is then below the bath by the constant aτ, for ever.',
        'The program uses a = 0.5 °C/min and τ = 3 min. The gap between the bath and the reading rises as 1.5 (1 − e^(−t/3)): 0.948 °C after one time constant, 1.49 °C after fifteen minutes, and 1.5 °C in the limit. Calibrating a sensor against a steady ramp, without correcting for the lag aτ, builds in a systematic error that no amount of waiting removes.'
      ],
      example: { code: run.thermometer, observed: '3.0 0.9482\n9.0 1.4253\n15.0 1.4899\n30.0 1.4999\n1.5', label: 'Measure the lag of a slow thermometer' },
      questions: [['A sensor with τ = 20 s tracks a pressure rising at 2 kPa per minute. What constant error does it show?', 'The lag is aτ = (2/60 kPa/s)(20 s) = 0.67 kPa, so the reading is 0.67 kPa too low while the pressure rises steadily.'],
        ['After how many time constants is the transient below 1 % of its start?', 'e^(−n) < 0.01 when n > ln 100 = 4.6, so about five time constants.']],
      source: ocw('first-order linear equations, the response to a ramp input')
    }
  ])

const uniquenessChapter = chapter(de1.uniqueness,
  'Learn when an initial value problem has exactly one solution, see two ways that fails, and read what failure means for a physical model.',
  'Read the previous chapters, and be able to check a candidate solution by substituting it into the equation.',
  [
    {
      id: 'non-unique-solutions', title: 'Run a draining bucket backward',
      prose: [
        'Water draining from a hole obeys dh/dt = −k √h. Separating the variables gives √h = √h₀ − kt/2, so the bucket empties at T = 2√h₀/k, and for t < T the depth is (k/2)²(T − t)². Every T gives a solution that sits at 0 afterwards, so a bucket found empty at one instant could have had any depth earlier, depending on when it emptied.',
        'The program lists, for k = 0.4 m^(1/2)/s, the depth at t = 0 and one second before emptying for three emptying times, and the value one second afterwards. Forward in time everything is determined by the starting depth: 0.16 m gives T = 2 s. Backward from 0, nothing is. The rate k√h is not Lipschitz at h = 0, because its slope k/(2√h) is unbounded.'
      ],
      example: { code: run.torricelli, observed: '2.0 0.16 0.04 0.0\n3.0 0.36 0.04 0.0\n4.0 0.64 0.04 0.0\n2.0', label: 'List the pasts of an empty bucket' },
      questions: [['A bucket is observed empty at 12:00. Can you say how deep it was at 11:00?', 'No. Any emptying time T after 11:00 gives a solution that is empty at 12:00 and has a different depth at 11:00, so the model needs extra information.'],
        ['Why does the hypothesis of the uniqueness theorem fail at h = 0 but hold for h > 0?', 'The slope of k√h is k/(2√h), which is finite for h > 0 and unbounded as h → 0, so there is no Lipschitz constant near 0.']],
      source: ocw('existence and uniqueness')
    },
    {
      id: 'blow-up-in-finite-time', title: 'Find when a solution runs away',
      prose: [
        'The equation y′ = y² is smooth everywhere, so the solution through every point is unique, but it need not exist for ever. From y(0) = 0.5 the solution is y = 1/(2 − t), which goes to infinity at t = 2. A physical model whose rate grows faster than linearly in the state can leave its range of validity in finite time.',
        'The program steps the equation with three step sizes until y passes 1000 and prints the time at which that happens. The times approach the exact crossing 2 − 1/1000 = 1.999 from above as the step shrinks: 2.07, 2.007 and 2.0 (rounded). A numerical method cannot see the blow-up in advance, so a guard on the size of y is the practical safeguard.'
      ],
      example: { code: run.blowup, observed: '0.01 2.07\n0.001 2.007\n0.0001 2.0\n1.999', label: 'Time how long y² runs before passing 1000' },
      questions: [['y′ = y² starts at y(0) = 2. When does the solution blow up?', 'The solution is 1/(1/2 − t), which blows up at t = 1/2.'],
        ['The theorem guarantees a solution near the start. Why is that not the same as a solution for all t?', 'The Lipschitz constant, and so the guaranteed interval, can shrink as y grows. For y′ = y² the interval around t = 0 is limited by the time to blow up, which is 1/y₀.']],
      source: ocw('existence and uniqueness, solutions that blow up')
    }
  ])

const eulerChapter = chapter(de1.euler,
  'Compare stepping rules by their order and cost, measure the order from a test with a known answer, and find the step size beyond which a method fails.',
  'Read the previous chapters, and know Euler’s method from the first lesson of this tranche.',
  [
    {
      id: 'order-of-a-method', title: 'Measure the order from the error ratio',
      prose: [
        'For a method of order p the error at a fixed time is proportional to hᵖ. Doubling the number of steps halves h, so the error falls by 2ᵖ. This is a test you can run on any new stepping rule: choose an equation with a known solution, take n, 2n and 4n steps, and look at the ratios of successive errors.',
        'The program does this for y′ = 1 − y², whose solution from y(0) = 0 is tanh t. The errors at t = 2 for Euler, midpoint and RK4 shrink by factors near 2, 4 and 16 each time the steps double. If the third ratio came out near 4, the weights in the RK4 combination would be wrong.'
      ],
      math: ['error ≈ C hᵖ,   error(h)/error(h/2) ≈ 2ᵖ'],
      example: { code: run.order, observed: '8 [\'2.19e-02\', \'3.78e-03\', \'5.18e-05\'] []\n16 [\'1.14e-02\', \'7.91e-04\', \'2.73e-06\'] [1.9, 4.8, 19.0]\n32 [\'5.78e-03\', \'1.82e-04\', \'1.57e-07\'] [2.0, 4.3, 17.4]', label: 'Measure the order of three methods on tanh' },
      questions: [['A new method gives errors 3.2e-3, 8.1e-4 and 2.0e-4 for 10, 20 and 40 steps. What order is it?', 'The ratios are 3.95 and 4.05, so the order is 2.'],
        ['Why compare to a known solution rather than to a run with a smaller step?', 'A known solution has no error of its own, so the measured error is the method’s alone. Comparing two numerical runs only gives the difference of their errors.']],
      source: fnc('Chapter 6, initial value problems, convergence and order of accuracy')
    },
    {
      id: 'stability-limit', title: 'Find the largest step a method can take',
      prose: [
        'For y′ = −λy each method multiplies y by a fixed number R(z) per step, with z = λh: 1 − z for Euler, 1 − z + z²/2 for midpoint, and 1 − z + z²/2 − z³/6 + z⁴/24 for RK4. The true solution always decays, so a method is useful only while |R(z)| < 1; beyond that the numbers grow.',
        'The program scans z upward until |R(z)| reaches 1. For Euler and midpoint the limit is z = 2, and for RK4 it is about 2.79. A higher order buys accuracy, and only a little extra stability. For an equation with a fast decay rate somewhere inside it, the step is limited by the fast part, even when the slow part is all that interests you.'
      ],
      example: { code: run.stability, observed: '[2.0, 2.0, 2.786]', label: 'Scan for the stability limit of each method' },
      questions: [['A decay with λ = 400 per second is stepped with Euler. What is the largest stable step?', 'Stability needs λh < 2, so h < 2/400 = 0.005 s.'],
        ['Why is a negative factor a warning even when |R| < 1?', 'The true solution never changes sign, so alternating signs show that the step is too big for the shape of the solution, even though the size shrinks.']],
      source: fnc('Chapter 6, stability and stiffness (section to check locally)')
    }
  ])

// ---- Applied parts for the shared supplement chapter (ids carry the de1- prefix so they cannot clash with other tranches) ----
const applied = [
  {
    id: 'de1-choose-the-tool', title: 'Choose the tool for a first-order problem',
    prose: [
      'A first-order problem is solved in four steps. Decide the form of the rate law, choose the tool that fits that form, solve or step, and then check the answer against a limit. The tools are few, so most of the skill is recognising which one fits. Read the wording before the symbols.',
      'The table pairs the wording of a question with the tool. Name the tool before you read the right-hand column.'
    ],
    table: { caption: 'From the wording of a first-order problem to the tool', columns: ['The question asks', 'Tool', 'Why it fits'],
      rows: [['Where does it settle, and is that stable?', 'Equilibria and the slope of f', 'Zeros of f are the resting states; the sign of f′ there is stability'],
        ['How fast does it settle?', 'Relaxation time 1/|f′|', 'Deviation obeys u′ = f′u'],
        ['What does the output do under a steady or oscillating drive?', 'Integrating factor', 'Linear equation with a drive q(t)'],
        ['Is the model deterministic?', 'Lipschitz condition on f', 'Unique solutions need a bounded slope of f'],
        ['I have only the rate law and need numbers', 'Euler, midpoint or RK4', 'Choose the order and the step to meet the accuracy and stay stable']] },
    check: { prompt: 'A reservoir fills at a steady rate and leaks at a rate proportional to its volume. You want the volume after a long time. Which tool is the shortest route?', choices: ['Find the equilibrium by setting the net rate to 0', 'Integrate with RK4 for a very long time', 'Solve the equation with an integrating factor'], correct: 0,
      explain: 'The long-time volume is the equilibrium, where fill rate equals leak rate. No solution of the equation is needed. The integrating factor would give the whole curve, and RK4 only an approximation to it.',
      mistakes: { 1: 'RK4 would work but only approximates, and it needs a long run and a check. The equilibrium answers the question directly.', 2: 'The integrating factor gives the whole curve, which is more than the question asks. The long-time value alone is the equilibrium.' } },
    source: ocw('first-order equations, modelling')
  },
  {
    id: 'de1-quadratic-fall', title: 'Fall with quadratic drag: choose exact or numerical',
    prose: [
      'At speeds where the air does not move around the body smoothly, drag grows as v². The equation v′ = g − c v² is nonlinear, so the integrating-factor recipe does not apply, but it separates: dv/(v_t² − v²) = c dt, and the integral is an inverse hyperbolic tangent. The solution is v = v_t tanh(t/τ) with τ = 1/√(g c). The equilibrium analysis already gave v_t and the time scale (the slope of the rate there is −2 c v_t = −2/τ).',
      'The program compares the exact speed at t = 2 s with three steppers. Twenty Euler steps are off by 0.17 m/s, and two thousand reduce that to 1.6 × 10⁻³. Twenty midpoint steps are off by 4 × 10⁻³, and twenty RK4 steps by only 5 × 10⁻⁶. The exact formula costs one line and needs an idea. The numerical route costs nothing in thinking, but you must choose the step and then check it, and you learn nothing about the shape.'
    ],
    example: { code: run.fall, observed: '12.394923\neuler 20 12.559982 1.65e-01\neuler 2000 12.396546 1.62e-03\nmidpoint 20 12.39063 4.29e-03\nrk4 20 12.394918 5.20e-06', label: 'Compare exact and numerical falls' },
    questions: [['Why does the Practice task for this lesson reject a hundred Euler steps even though the walk looks right on a plot?', 'The grader checks nine digits. A hundred Euler steps are within about 1 % of the answer, which looks fine on a plot and is far from nine digits.']],
    source: ocw('first-order equations, separable equations and modelling')
  }
]

export const de1Book = {
  chapters: [slopeChapter, equilibriaChapter, integratingChapter, uniquenessChapter, eulerChapter],
  practice: [followFieldPractice, relaxationPractice, rampLagPractice, drainPractice, rk4DecayPractice],
  application: quadraticFallPractice,
  applied
}
