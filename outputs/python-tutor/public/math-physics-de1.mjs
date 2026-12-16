import { mathBlock } from './math-linear.mjs'
import { de1Figures } from './math-figures-physics-de1.mjs'

// Mathematics for Physics, tranche D1: the first-order toolkit of the differential equations route.
// Plan: research/roadmap-plan/physics-de-specs.md (D1) and physics-rework.md section 0c.
// Syllabus anchor: MIT 18.03 (first-order equations, phase line, numerical methods). Prose and problems are original.
// Every example below was run in the bundled Python (Pyodide) before its output was written down.
export const de1 = {
  slope: 'de-slope-field', equilibria: 'de-equilibria', integrating: 'de-integrating-factor',
  uniqueness: 'de-uniqueness', euler: 'de-euler-rk4'
}


// ---- Shared Python, also used by the companion chapters and the tests ----------------------------------------------
export const stepDef = `def euler(f, y, h, steps):
    for _ in range(steps):
        y += h * f(y)
    return y

def midpoint(f, y, h, steps):
    for _ in range(steps):
        y += h * f(y + h / 2 * f(y))
    return y

def rk4(f, y, h, steps):
    for _ in range(steps):
        k1 = f(y)
        k2 = f(y + h / 2 * k1)
        k3 = f(y + h / 2 * k2)
        k4 = f(y + h * k3)
        y += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
    return y
`

const slopeMain = `g, k = 9.8, 0.5
def f(v):
    return g - k * v

for v in (0.0, 10.0, 19.6, 25.0):
    print(v, round(f(v), 2))
v, h = 0.0, 0.01
for step in range(1, 401):
    v += f(v) * h
    if step % 100 == 0:
        print(round(step * h, 1), round(v, 3), round(f(v), 3))`

const equilibriaMain = `def equilibria(f, lo, hi, n=2000):
    found = []
    for i in range(n):
        a = lo + (hi - lo) * i / n
        b = lo + (hi - lo) * (i + 1) / n
        if f(a) == 0.0:
            found.append(a)
        elif f(a) * f(b) < 0:
            for _ in range(60):
                mid = (a + b) / 2
                if f(a) * f(mid) <= 0:
                    b = mid
                else:
                    a = mid
            found.append((a + b) / 2)
    return found

def slope(f, y, h=1e-6):
    return (f(y + h) - f(y - h)) / (2 * h)

def well(x):
    return x - x ** 3

for y in equilibria(well, -2.0, 2.0):
    s = slope(well, y)
    print(round(y, 4), round(s, 4), "stable" if s < 0 else "unstable")

def settle(f, y, h=0.01, steps=2000):
    for _ in range(steps):
        y += f(y) * h
    return round(y, 4)

for start in (-0.5, -0.01, 0.0, 0.01, 0.5):
    print(start, settle(well, start))`

const integratingMain = `import math
tau, a = 2.0, 3.0

def drive(t):
    return a * t

def exact(t):
    return a * (t - tau + tau * math.exp(-t / tau))

def memory_sum(t, n=2000):
    h = t / n
    total = 0.0
    for i in range(n):
        s = (i + 0.5) * h
        total += math.exp(s / tau) * drive(s) / tau * h
    return math.exp(-t / tau) * total

for t in (1.0, 5.0, 12.0):
    print(t, round(exact(t), 6), round(memory_sum(t), 6), round(drive(t) - exact(t), 6))
h = 1e-5
t = 4.0
rate = (exact(t + h) - exact(t - h)) / (2 * h)
print(round(abs(tau * rate + exact(t) - drive(t)), 6))`

const uniquenessMain = `import math

def f(y):
    return 2 * math.sqrt(abs(y))

def residual(y, t, h=1e-5):
    slope = (y(t + h) - y(t - h)) / (2 * h)
    return abs(slope - f(y(t)))

def rest(t):
    return 0.0

def leaves(t):
    return t * t if t > 0 else 0.0

for t in (0.5, 1.0, 2.0):
    print(t, round(residual(rest, t), 6), round(residual(leaves, t), 6), leaves(t))
for y in (1.0, 0.01, 0.0001, 1e-6):
    print(y, round(f(y) / y, 1))`

const eulerMain = stepDef + `
import math

def decay(y):
    return -y

exact = math.exp(-2)
previous = None
for n in (4, 8, 16, 32):
    errors = [abs(m(decay, 1.0, 2 / n, n) - exact) for m in (euler, midpoint, rk4)]
    ratios = [round(p / e, 1) for p, e in zip(previous, errors)] if previous else []
    print(n, [format(e, '.2e') for e in errors], ratios)
    previous = errors`

const blocks = [
  mathBlock(de1.slope, 'Read a slope field and follow a solution', [
    'An object of mass m falls through air that pulls back with a force bv. Newton’s second law gives m dv/dt = mg − bv, and dividing by m leaves dv/dt = g − kv with k = b/m. Take k = 0.5 per second. You cannot read v(t) off that sentence, but it already says something at every instant: if you know the speed right now, you know how fast the speed is changing. At v = 0 the speed grows by 9.8 m/s each second. At v = 10 m/s it grows by only 4.8 m/s each second. At v = 19.6 m/s it does not change at all.',
    'Draw that information. For an equation y′ = f(t, y), put a short segment with slope f(t, y) at every point of the (t, y) plane. The picture is the slope field, and a solution is any curve that is tangent to the segments everywhere. To follow one, start at the initial point, take a small step along the segment there, read the segment at the new point, and repeat. That is Euler’s method, y ← y + f·h, and the loop in the example below is exactly this walk with h = 0.01 s. After 1 s it reaches 7.727 m/s. The exact solution, 19.6(1 − e^(−0.5)) from the first-order lesson of the calculus tranche, is 7.712: the walk is close, and a little high because the curve bends below its own tangent.',
    'Here f depends on v only, so every column of the field is the same, and shifting any solution along the t axis gives another solution. Such an equation is called autonomous, and all of its information sits in one picture, f(v) against v. That is the phase line. Where f > 0 the speed rises, where f < 0 it falls, and where f = 0 nothing moves: v = g/k = 19.6 m/s is the terminal speed. At v = 25 the slope is −2.7, so a faster object slows down, and arrows on both sides point toward 19.6.',
    'The picture also settles two questions without solving anything. Two solutions that start at different speeds never cross, because at a crossing the field would have to show two slopes at once (the uniqueness lesson of this tranche says exactly when that can fail). And the constant v = 19.6 is itself a solution, so a solution that starts below it stays below it. A solution can approach terminal speed without ever reaching it. The next three lessons answer, for such equations, where things settle, how to solve a driven equation exactly, and how far a stepping loop can be trusted.'
  ], slopeMain, '0.0 9.8\n10.0 4.8\n19.6 0.0\n25.0 -2.7\n1.0 7.727 5.937\n2.0 12.408 3.596\n3.0 15.243 2.178\n4.0 16.961 1.32',
  ['An object obeys dv/dt = 9.8 − 0.5v and is moving at 30 m/s. What does the slope field say will happen?', ['It slows down, because the slope 9.8 − 15 = −5.2 is negative, and it approaches 19.6 m/s', 'It keeps speeding up, because gravity still acts on it', 'It keeps 30 m/s, because it is already faster than the terminal speed'], 0,
    'At v = 30 the field has slope −5.2 m/s², so the speed falls. The segments on both sides of v = 19.6 point toward it, so every solution that starts above it comes down to it from above.'],
  { predict: 'Before running, predict the sign of f at v = 25. Then predict which the speed at t = 4 s is nearer to: the starting 0, or the terminal 19.6.',
    columns: ['v (m/s)', 'Slope f(v) = 9.8 − 0.5v (m/s²)', 'What the field says'],
    rows: [['0', '9.8', 'Speeds up fast'], ['10', '4.8', 'Speeds up more slowly'], ['19.6', '0', 'Equilibrium: terminal speed'], ['25', '−2.7', 'Slows down toward 19.6']],
    subgoals: [
      { lines: [1, 3], label: 'Write the slope as a function of the state', note: 'f(v) is the whole model: the rate of change at speed v.' },
      { lines: [5, 6], label: 'Read the field at four speeds', note: 'The sign tells the direction, the size tells how fast.' },
      { lines: [7, 11], label: 'Follow the field with small steps', note: 'Each pass re-reads the slope at the new v before stepping again.' }
    ],
    mistakes: { 1: 'Gravity does keep acting, but the equation is the sum of two terms: at 30 m/s the drag term 0.5 × 30 = 15 beats g = 9.8, so the net rate of change is negative.', 2: 'The terminal speed is where the slope is 0, but it is not a place that traps a faster object. The slope at 30 m/s is −5.2, not 0, so v keeps changing until it reaches 19.6.' },
    experiment: { prompt: 'Each program tests a claim about slope fields. Before running, predict which lines agree and which differ.', inputs: [
      { id: 'autonomous-vs-driven', label: 'Compare an equation without t and one with t', code: `def autonomous(t, v):
    return 9.8 - 0.5 * v

def driven(t, y):
    return t - y

print([round(autonomous(t, 10.0), 3) for t in (0, 2, 4)])
print([driven(t, 1.0) for t in (0, 2, 4)])

def run(f, y, t, h, steps):
    for _ in range(steps):
        y += f(t, y) * h
        t += h
    return round(y, 6)

print(run(autonomous, 0.0, 0.0, 0.01, 200), run(autonomous, 0.0, 5.0, 0.01, 200))
print(run(driven, 0.0, 0.0, 0.01, 200), run(driven, 0.0, 5.0, 0.01, 200))`, observed: '[4.8, 4.8, 4.8]\n[-1.0, 1.0, 3.0]\n12.407627 12.407627\n1.13398 5.464081',
        explanation: 'For dv/dt = 9.8 − 0.5v the slope at v = 10 is the same at every t, and starting the walk 5 s later gives the same value after 2 s. For dy/dt = t − y the slope at y = 1 is −1, 1 and 3 at t = 0, 2 and 4, and starting later gives a different curve. Only the equation without t can be shifted in time.' },
      { id: 'neighbours-converge', label: 'Start four speeds and wait ten seconds', code: `def run(v, h, steps):
    for _ in range(steps):
        v += (9.8 - 0.5 * v) * h
    return v

for v0 in (0.0, 10.0, 19.6, 30.0):
    print(v0, round(run(v0, 0.01, 1000), 4))
print(round(run(10.0, 0.01, 1000) - run(0.0, 0.01, 1000), 4))`, observed: '0.0 19.4696\n10.0 19.5361\n19.6 19.6\n30.0 19.6692\n0.0665',
        explanation: 'Speeds starting at 0, 10 and 30 all end within 0.15 of 19.6 after ten seconds, and the start at 19.6 stays there. The gap between the solutions starting at 0 and 10 shrinks from 10 to 0.0665, by a factor of about e⁻⁵ because k t = 5. The field squeezes neighbouring solutions together toward the equilibrium.' }
    ] },
    reflection: { question: 'Two solutions of dv/dt = f(v) start at different speeds. Why can they never meet, and what does the equilibrium do to solutions that start near it?', answer: 'At a meeting point the slope field would have to give two different slopes, or the two curves would share a point and a slope and so be the same curve. A constant equilibrium solution is itself a solution, so a curve on one side can never cross it. Near a stable equilibrium the field points toward it, and the neighbouring solutions are squeezed together, as the gap shrinking from 10 to 0.0665 showed.' } }),

  mathBlock(de1.equilibria, 'Find equilibria and decide whether they are stable', [
    'A bead slides through thick oil in a double-well potential U(x) = −x²/2 + x⁴/4. The oil is so thick that inertia does not matter, so the velocity is proportional to the force: dx/dt = −U′(x) = x − x³. Where can the bead rest? Set the rate to zero: x − x³ = x(1 − x)(1 + x) = 0 gives x = −1, 0 and 1. Those are the equilibria, the constant solutions of dx/dt = f(x), the zeros of f. Resting is not the whole story, though, because a pencil balanced on its point also rests.',
    'Stability asks what a small push does. Near an equilibrium x* write x = x* + u. Then du/dt = f(x* + u) ≈ f(x*) + f′(x*)u = f′(x*) u, because f(x*) = 0, and that equation is the exponential decay or growth of the first-order lesson of the calculus tranche: u = u₀ e^(f′(x*) t). So f′(x*) < 0 means the push dies out, and the equilibrium is stable, with relaxation time 1/|f′(x*)|. If f′(x*) > 0 the push grows exponentially and the equilibrium is unstable. For the bead, f′ = 1 − 3x² is −2 at x = ±1 and +1 at x = 0: the two wells are stable and the hilltop between them is not. The phase-line version needs no calculus: an equilibrium is stable when f is positive just to its left and negative just to its right.',
    'The runnable example finds the zeros of f by scanning for a sign change and halving the interval, estimates f′ by a central difference, and then lets the bead settle from five starting points. A start at 0.01 ends in the right well and a start at −0.01 in the left well, so the hilltop splits the line into two basins of attraction. The start at exactly 0 stays at 0 only because the arithmetic is exact; any real disturbance sends the bead away.',
    'The linear estimate is only as good as the pushes are small, and it can say nothing when f′(x*) = 0. Then the next term of the Taylor series decides, and the approach to equilibrium is no longer exponential. The experiments below use quadratic drag, where the linearisation also gives a time constant that differs by a factor of two from the guess v_t/g, and then three equations whose f′ is 0 at the equilibrium.'
  ], equilibriaMain, '-1.0 -2.0 stable\n0.0 1.0 unstable\n1.0 -2.0 stable\n-0.5 -1.0\n-0.01 -1.0\n0.0 0.0\n0.01 1.0\n0.5 1.0',
  ['An equilibrium x* of dx/dt = f(x) has f′(x*) = −3 s⁻¹. What does a small disturbance do?', ['It dies out like e^(−3t), so the equilibrium is stable and relaxes in about 1/3 s', 'It grows like e^(3t), so the equilibrium is unstable', 'It oscillates, because the sign of f′ is negative'], 0,
    'Linearising gives du/dt = −3u, so u = u₀ e^(−3t). The negative derivative means a pull back, the time constant is 1/3 s, and a first-order equation in one variable cannot oscillate.'],
  { predict: 'Before running, find the zeros of x − x³ by hand and compute f′ = 1 − 3x² at each. Which equilibria do you expect to be stable, and where do you expect a start at −0.01 to end?',
    columns: ['Equilibrium x*', 'f′(x*) = 1 − 3x*²', 'Verdict'],
    rows: [['−1', '−2', 'Stable, relaxes in 1/2 time unit'], ['0', '+1', 'Unstable, grows like eᵗ'], ['+1', '−2', 'Stable, relaxes in 1/2 time unit']],
    subgoals: [
      { lines: [1, 15], label: 'Scan for sign changes and halve each interval', note: 'f(a) × f(b) < 0 means a zero lies between a and b. Sixty halvings make the interval vanishingly short.' },
      { lines: [17, 18], label: 'Estimate the slope of f by a central difference', note: 'The slope of f at an equilibrium decides stability.' },
      { lines: [20, 25], label: 'Print each equilibrium with its verdict', note: 'Negative slope: stable. Positive slope: unstable.' },
      { lines: [27, 32], label: 'Let the bead settle from five starts', note: 'Each start follows the field until it stops.' }
    ],
    mistakes: { 1: 'A positive f′ would mean growth. Here f′ is −3, and du/dt = −3u decays.', 2: 'A single first-order equation cannot oscillate: the disturbance u obeys du/dt = f′u, whose solutions are a single exponential, which does not change sign. Oscillation needs a second variable, as in the second-order lessons.' },
    experiment: { prompt: 'Each program tests a prediction of the linear estimate. Before running, predict whether the nonlinear run agrees with it.', inputs: [
      { id: 'quadratic-drag-linearised', label: 'Linearise quadratic drag at its terminal speed', code: `import math
g, c = 9.8, 0.05
def fall(v):
    return g - c * v * v

def slope(f, y, h=1e-6):
    return (f(y + h) - f(y - h)) / (2 * h)

vt = math.sqrt(g / c)
rate = slope(fall, vt)
print(round(vt, 4), round(rate, 4), round(-1 / rate, 4), round(vt / g, 4))
u0, h = 2.0, 0.001
v = vt + u0
for _ in range(1000):
    v += fall(v) * h
print(round(v - vt, 5), round(u0 * math.exp(rate * 1.0), 5))`, observed: '14.0 -1.4 0.7143 1.4286\n0.46751 0.49319',
        explanation: 'With m dv/dt = mg − cmv² the terminal speed is √(g/c) = 14 m/s and f′(v_t) = −2cv_t = −1.4 s⁻¹, so the relaxation time is 0.714 s. The guess v_t/g = 1.43 s, borrowed from linear drag, is twice as long. A 2 m/s overshoot decays to 0.4675 m/s in one second, against 0.4932 m/s from the linear estimate: the estimate is good for small pushes and a little off for a push of 2 m/s.' },
      { id: 'zero-slope', label: 'Take equilibria where f′ = 0', code: `def settle(f, y, h, steps):
    for _ in range(steps):
        y += f(y) * h
    return y

def linear(y):
    return -y

def cubic(y):
    return -y ** 3

def square(y):
    return y * y

print(round(settle(linear, 1.0, 0.01, 1000), 6), round(settle(cubic, 1.0, 0.01, 1000), 6))
print(round(settle(square, -1.0, 0.01, 1000), 6), round(settle(square, 0.05, 0.01, 1000), 6))`, observed: '4.3e-05 0.21798\n-0.090711 0.099931',
        explanation: 'After ten time units y′ = −y has fallen to 4.3 × 10⁻⁵, but y′ = −y³ has only reached 0.218: with f′(0) = 0 the approach is algebraic, y ≈ 1/√(1 + 2t), not exponential. For y′ = y² the origin attracts from below (−1 creeps to −0.09) and repels from above (0.05 grows to 0.0999 and goes on to blow up at t = 20). The linear estimate predicted nothing for either side, and the sign of f on each side has to be read directly.' }
    ] },
    reflection: { question: 'Why does f′(x*) < 0 make an equilibrium stable, and what should you do when f′(x*) = 0?', answer: 'Near x* the deviation u obeys du/dt ≈ f′(x*) u, so it is multiplied by e^(f′t): it shrinks when f′ < 0 and grows when f′ > 0. When f′(x*) = 0 the linear term is gone and says nothing. Then look at the sign of f on each side of x* (phase line), or at the first nonzero Taylor term, as for −y³ and y².' } }),

  mathBlock(de1.integrating, 'Solve a driven first-order equation with an integrating factor', [
    'A resistor R feeds a capacitor C from a source whose voltage V(t) changes in time. The capacitor voltage v obeys RC dv/dt + v = V(t), or v′ + v/τ = V/τ with τ = RC. The left side is not the derivative of anything simple, but it becomes one after multiplying by e^(t/τ): (e^(t/τ) v)′ = e^(t/τ)(v′ + v/τ). That multiplier is the integrating factor.',
    'For y′ + p(t) y = q(t), the integrating factor is μ(t) = e^(∫p dt), because μ′ = pμ makes (μy)′ = μy′ + pμy = μq. Integrating gives μy = ∫μq dt + C, and so y = e^(−∫p) (∫e^(∫p) q dt + C). For the RC circuit with a constant τ this reads v(t) = e^(−t/τ) ∫₀ᵗ e^(s/τ) V(s)/τ ds + v(0)e^(−t/τ). Read it as a memory: the voltage at time t is a sum over earlier times s of the drive V(s), each weighted by e^(−(t−s)/τ), a weight that fades with age. The circuit forgets its past exponentially. The impulse lesson will turn this weighted sum into a convolution.',
    'Take a ramp V = at with a = 3 V/s and τ = 2 s, starting from v(0) = 0. The integral can be done by parts and gives v = a(t − τ + τe^(−t/τ)). Once the transient e^(−t/τ) dies out, v = a(t − τ) = V(t − τ): the output follows the ramp exactly τ seconds late, and the gap V − v tends to aτ = 6 V. The example checks the formula three ways: against the weighted sum of earlier drive values, by plugging it into the equation, and by watching the lag settle. This steady lag is why a sensor with a first-order response always reads late during a steady change.',
    'For a sinusoid V = sin ωt the same recipe gives a steady output of amplitude 1/√(1 + ω²τ²), delayed in phase by arctan(ωτ), plus the same dying transient. A slow drive (ωτ ≪ 1) is followed closely, and a fast drive (ωτ ≫ 1) is averaged away: the circuit is a low-pass filter. The experiments measure these two numbers from the weighted sum and show that a different starting voltage changes only the transient.'
  ], integratingMain, '1.0 0.639184 0.639184 2.360816\n5.0 9.49251 9.492509 5.50749\n12.0 30.014873 30.014857 5.985127\n0.0',
  ['An RC circuit with τ = 2 s is driven by the ramp V = 3t volts. After a long time, how does the output voltage compare with the ramp?', ['It runs parallel to the ramp, 6 V below it, which is the same curve delayed by 2 s', 'It matches the ramp exactly, because the transient has died out', 'It stays at 0, because the capacitor never charges against a changing source'], 0,
    'The long-time solution is v = a(t − τ), a copy of the ramp shifted 2 s later, and the vertical gap is aτ = 6 V. The transient e^(−t/τ) is gone, but the lag is permanent.'],
  { predict: 'Before running, predict the three values of V − v in the last column. Do they increase toward a limit or decrease from one, and what limit should they approach?',
    columns: ['Time t (s)', 'Drive V = 3t (V)', 'Output v (V)', 'Gap V − v (V)'],
    rows: [['1', '3', '0.6392', '2.3608'], ['5', '15', '9.4925', '5.5075'], ['12', '36', '30.0149', '5.9851']],
    subgoals: [
      { lines: [2, 8], label: 'Write the drive and the closed-form solution', note: 'The formula comes from the integrating factor and one integration by parts.' },
      { lines: [10, 16], label: 'Compute the weighted sum of the past drive', note: 'Each strip adds the drive at s times its fading weight, evaluated at the strip’s midpoint.' },
      { lines: [18, 19], label: 'Compare formula, sum and lag', note: 'The two voltage columns must agree, and the gap tends to aτ.' },
      { lines: [20, 23], label: 'Plug the formula into the equation', note: 'The residual of τv′ + v − V should be zero up to rounding.' }
    ],
    mistakes: { 1: 'The output cannot match the ramp: if v = V then dv/dt = a, and τ dv/dt + v = aτ + V ≠ V. The circuit equation forces v to run behind V by exactly aτ.', 2: 'The capacitor does charge. The source keeps rising, and τ v′ = V − v pushes v upward whenever v is below V. The solution follows the source, delayed.' },
    experiment: { prompt: 'Each program tests a prediction of the integrating-factor solution. Before running, predict the amplitude and the delay in the first, and what happens to a different start in the second.', inputs: [
      { id: 'sinusoid-filter', label: 'Measure amplitude and delay of a sinusoid', code: `import math
tau = 2.0

def memory_sum(drive, t, n=1500):
    h = t / n
    total = 0.0
    for i in range(n):
        s = (i + 0.5) * h
        total += math.exp(-(t - s) / tau) * drive(s) / tau * h
    return total

for w_tau in (0.5, 1.0, 5.0):
    w = w_tau / tau
    period = 2 * math.pi / w
    t0 = 6 * period
    peak = max(abs(memory_sum(lambda s: math.sin(w * s), t0 + period * j / 40)) for j in range(40))
    print(w_tau, round(peak, 3), round(1 / math.sqrt(1 + w_tau ** 2), 3), round(math.atan(w_tau) / w, 3))`, observed: '0.5 0.894 0.894 1.855\n1.0 0.707 0.707 1.571\n5.0 0.196 0.196 0.549',
        explanation: 'The columns are ωτ, the largest output sampled over one late period, the predicted amplitude 1/√(1 + ω²τ²), and the delay arctan(ωτ)/ω in seconds. The measured and predicted amplitudes agree to three decimals: 0.894, 0.707 and 0.196. A drive five times faster than the circuit (ωτ = 5) is cut to a fifth, and it arrives about 0.55 s late.' },
      { id: 'forgotten-start', label: 'Start the capacitor at 0 V and at 5 V', code: `import math
tau, a = 2.0, 3.0

def with_start(v0, t):
    return a * (t - tau) + (v0 + a * tau) * math.exp(-t / tau)

for t in (0.0, 2.0, 6.0, 10.0):
    print(t, round(with_start(0.0, t), 5), round(with_start(5.0, t), 5), round(with_start(5.0, t) - with_start(0.0, t), 5))`, observed: '0.0 0.0 5.0 5.0\n2.0 2.20728 4.04667 1.8394\n6.0 12.29872 12.54766 0.24894\n10.0 24.04043 24.07412 0.03369',
        explanation: 'The two outputs differ by exactly 5e^(−t/τ): 5, 1.8394, 0.24894 and 0.03369 volts. The start only changes the transient, and the circuit has forgotten it after a few time constants. The long-time answer a(t − τ) depends on the drive alone.' }
    ] },
    reflection: { question: 'The solution is a sum of earlier drive values, each weighted by e^(−(t−s)/τ). What does that weighting say about the circuit, and what changes if τ is made smaller?', answer: 'It says the circuit remembers the recent drive and forgets the old: a value from τ seconds ago counts 1/e as much as a current one. A smaller τ shortens the memory, so the output follows the drive more closely and lags less: the steady lag for a ramp is aτ.' } }),

  mathBlock(de1.uniqueness, 'Know when a model has exactly one solution', [
    'Water drains from a bucket through a hole, and the depth h obeys Torricelli’s law dh/dt = −k√h: the outflow speed grows with the square root of the depth. Starting from h₀ the bucket empties at the finite time T = 2√h₀/k. Now look at it from the other end. A bucket is found empty at noon. How deep was it at eleven? The equation does not say. The functions h = (k/2)²(T − t)² for t < T, followed by h = 0, all satisfy it for every choice of T, so the empty bucket has infinitely many possible pasts.',
    'Turn time around (s = −t) and the same behaviour reads y′ = 2√|y| (taking k = 2) going forward. Both y(t) = 0 and y(t) = t² for t ≥ 0 satisfy this equation and the starting condition y(0) = 0, and so does the curve that stays at 0 until any time c and then follows (t − c)². The example checks the first two by plugging them in: the residual of y′ − 2√|y| is 0 for both. A model with this property is not deterministic: the starting state does not fix the future.',
    'What goes wrong is visible in the slope field. For uniqueness the field must not change too fast from one curve to the next. The precise condition (Picard–Lindelöf, outlined here, proved in any ordinary differential equations text) is that f is continuous and Lipschitz in y near the starting point: |f(t, y₁) − f(t, y₂)| ≤ L|y₁ − y₂| for some constant L. A continuous derivative ∂f/∂y is enough. For f = 2√|y| the ratio |f(y) − f(0)|/|y| = 2/√|y| is 2, 20, 200 and 2000 as y shrinks, with no bound, so no L works at 0. The theorem then gives one solution for every starting point, and it says nothing at points like y = 0 where the condition fails.',
    'A second limit is existence for all time. The equation y′ = y² with y(0) = 1 has the unique solution y = 1/(1 − t), which reaches infinity at t = 1. The theorem only promises a solution on some interval around the start. Numerical methods hide both problems: Euler’s method always produces numbers. The experiments show it picking one branch of the non-unique equation, depending on a starting value as small as 10⁻¹², and marching through the blow-up with finite and then infinite numbers. For a physical model the lesson is that a well-posed law needs a unique solution: if it fails, the model is missing physics, such as the viscosity and surface tension that the square-root law ignores when the depth is tiny.'
  ], uniquenessMain, '0.5 0.0 0.0 0.25\n1.0 0.0 0.0 1.0\n2.0 0.0 0.0 4.0\n1.0 2.0\n0.01 20.0\n0.0001 200.0\n1e-06 2000.0',
  ['Which statement about y′ = 2√|y| with y(0) = 0 is correct?', ['Both y = 0 and y = t² (t ≥ 0) are solutions, because 2√|y| is not Lipschitz at y = 0', 'Only y = 0 is a solution, because the equation has no source of motion', 'Only y = t² is a solution, because the right side is positive'], 0,
    'For y = t² the left side is 2t and the right side is 2√(t²) = 2t. For y = 0 both sides are 0. The ratio f(y)/y = 2/√y grows without bound as y → 0, so the Lipschitz condition fails exactly where the two solutions part.'],
  { predict: 'Before running, check by hand that y = t² solves y′ = 2√|y|. Then predict how the ratio f(y)/y changes each time y falls by a factor of 100.',
    columns: ['y', 'f(y) = 2√y', 'f(y)/y = 2/√y'],
    rows: [['1', '2', '2'], ['0.01', '0.2', '20'], ['0.0001', '0.02', '200'], ['10⁻⁶', '0.002', '2000']],
    subgoals: [
      { lines: [3, 4], label: 'Write the right-hand side of the equation', note: 'f(y) = 2√|y| has an infinite slope at 0.' },
      { lines: [6, 8], label: 'Measure how far a candidate fails the equation', note: 'The residual is |y′ − f(y)|, with y′ from a central difference.' },
      { lines: [10, 14], label: 'Define the two candidate solutions', note: 'Both start at 0 at t = 0.' },
      { lines: [16, 19], label: 'Check both, then see the ratio blow up', note: 'Residuals 0 means a solution. The growing ratio is the failed Lipschitz bound.' }
    ],
    mistakes: { 1: 'The resting solution is valid, but it is not the only one. The right side 2√|y| is 0 only at y = 0, and y = t² leaves 0 and still satisfies the equation at every later time.', 2: 'y = t² is valid, and so is y = 0. The problem is that nothing in the equation picks one.' },
    experiment: { prompt: 'Each program runs Euler’s method on an equation where the theorem fails. Before running, predict what the method returns.', inputs: [
      { id: 'euler-picks-a-branch', label: 'Start y′ = 2√|y| at 0 and just above 0', code: `import math

def run(y, h, steps):
    for _ in range(steps):
        y += 2 * math.sqrt(abs(y)) * h
    return y

for y0 in (0.0, 1e-12, 1e-6, 1e-2):
    print(y0, round(run(y0, 0.001, 2000), 4), round((math.sqrt(y0) + 2) ** 2, 4))`, observed: '0.0 0.0 4.0\n1e-12 3.9759 4.0\n1e-06 3.9889 4.004\n0.01 4.4036 4.41',
        explanation: 'The start at exactly 0 stays at 0, but a start at 10⁻¹², which is far below anything a measurement could see, climbs to 3.976 by t = 2. The last column is the exact answer (√y₀ + t)². The answer at t = 2 jumps from 0 to about 4 for an arbitrarily small change in the starting value: the model is not usable as a predictor near y = 0.' },
      { id: 'finite-time-blow-up', label: 'March y′ = y² through its blow-up', code: `def run(y, h, steps):
    for _ in range(steps):
        y += y * y * h
    return y

for n in (500, 900, 990, 1000, 1010, 1100):
    print(n, round(run(1.0, 0.001, n), 3))
print(round(1 / (1 - 0.9), 3), round(1 / (1 - 0.99), 3))`, observed: '500 1.997\n900 9.777\n990 70.324\n1000 193.137\n1010 22909980.679\n1100 inf\n10.0 100.0',
        explanation: 'The exact solution 1/(1 − t) gives 10 at t = 0.9 and 100 at t = 0.99, and it has no value at t = 1. Euler’s method follows it up to 70.3 at step 990, then keeps going: 193 at t = 1, 2.3 × 10⁷ ten steps later, and inf by step 1100. Finite numbers past the blow-up do not mean a solution exists there.' }
    ] },
    reflection: { question: 'Give two ways an initial value problem can fail to have a single answer for all time, and say what each means for using the equation as a model.', answer: 'Non-uniqueness, as for y′ = 2√|y| at 0: the starting state does not determine the future, so the model needs more physics or a different starting condition. Finite-time blow-up, as for y′ = y²: the solution exists only on a bounded interval, so the model has a limit of validity, and a numerical method that keeps producing numbers beyond it is misleading.' } }),

  mathBlock(de1.euler, 'Compare Euler, midpoint and Runge–Kutta, and see when a step is too big', [
    'Following the slope field with steps of length h gives Euler’s method, y ← y + h f(y). Each step replaces a curve with its tangent, and the error made in one step is of order h² (the neglected second-order term of the Taylor series). Reaching a fixed time T takes T/h steps, so these errors add to a total of order h: halve the step and the error halves. This is first order. A cheap improvement: use the slope at the middle of the step instead of at the start. The midpoint method evaluates the slope twice per step, y ← y + h f(y + (h/2) f(y)), and its error shrinks like h², so halving the step quarters the error. The classical Runge–Kutta method (RK4) evaluates four slopes per step, k₁ at the start, k₂ and k₃ at the middle using different guesses, k₄ at the end, and combines them as (k₁ + 2k₂ + 2k₃ + k₄)/6. Its error shrinks like h⁴: halving the step divides the error by 16.',
    'The example takes y′ = −y from y(0) = 1 up to t = 2, where the exact value is e⁻² = 0.13534, and doubles the number of steps again and again. The last list in each row is the ratio of this row’s error to the next smaller step’s: about 2.0 for Euler, about 4 for the midpoint method, and approaching 16 for RK4. Those ratios are the order of the method, and they are the easiest way to check a solver you wrote yourself: if the ratio is not 2ᵖ, there is a bug.',
    'Order is not the same as cost. RK4 uses four evaluations per step, but it needs so few steps that it wins by a large margin: to push the error below 10⁻⁴ on this problem the first experiment finds that Euler needs 4096 evaluations and RK4 needs 32. For a physics simulation, where each evaluation may be a whole force calculation, that is the difference between a minute and a blink. Higher order helps only while the solution is smooth. Near a blow-up or a corner, as in the uniqueness lesson, no fixed-step method is trustworthy.',
    'There is a second way for a step to be wrong, which has nothing to do with accuracy. For y′ = −λy, one Euler step multiplies y by 1 − λh. If λh > 2 that factor has size greater than 1, so the numbers grow while the true solution decays: the method is unstable. Between 1 and 2 the factor is negative, the numbers alternate in sign while shrinking, and the picture is wrong in a different way. A problem with a very fast decay rate λ somewhere in it (a stiff problem) forces a tiny step even when the answer is smooth. The second experiment shows both failures for λ = 50. Methods that treat the implicit equation y_new = y + h f(y_new), such as backward Euler, remain stable for any step, and they are the standard tool for stiff problems in libraries.'
  ], eulerMain, '4 [\'7.28e-02\', \'1.73e-02\', \'2.14e-04\'] []\n8 [\'3.52e-02\', \'3.44e-03\', \'1.09e-05\'] [2.1, 5.0, 19.8]\n16 [\'1.73e-02\', \'7.76e-04\', \'6.11e-07\'] [2.0, 4.4, 17.8]\n32 [\'8.55e-03\', \'1.85e-04\', \'3.63e-08\'] [2.0, 4.2, 16.9]',
  ['Halving the step of a fourth-order method changes the global error by about what factor?', ['It is divided by 16, since 2⁴ = 16', 'It is divided by 4, since the step is divided by 4', 'It is divided by 2, since the step is divided by 2'], 0,
    'An order-p method has error proportional to hᵖ, so halving h divides the error by 2ᵖ. For p = 4 that is 16, and the experiment shows 19.8, 17.8 and 16.9 on the way to 16 for RK4, against 2.0 for Euler.'],
  { predict: 'Before running, predict the ratio columns for Euler, the midpoint method and RK4 when the number of steps doubles. Which will approach 2, which 4 and which 16?',
    columns: ['Method', 'Slope evaluations per step', 'Order p', 'Error ratio when h is halved'],
    rows: [['Euler', '1', '1', '2'], ['Midpoint', '2', '2', '4'], ['RK4', '4', '4', '16']],
    subgoals: [
      { lines: [1, 17], label: 'Write the three stepping rules', note: 'Each function repeats one step rule for the given number of steps and returns the final y.' },
      { lines: [19, 22], label: 'Pick a test with a known exact answer', note: 'y′ = −y gives e⁻² at t = 2, so every error is measured exactly.' },
      { lines: [23, 28], label: 'Double the steps and compare errors', note: 'The ratio of one row’s error to the next row’s is 2ᵖ for a method of order p.' }
    ],
    mistakes: { 1: 'Halving the step divides the step by 2, not by 4. A ratio of 4 would belong to a second-order method, and a fourth-order method gains a factor 2⁴.', 2: 'A factor 2 is what a first-order method gains from halving the step. RK4’s error shrinks like h⁴, so the factor is 16.' },
    experiment: { prompt: 'Each program tests a claim about cost or stability. Before running, predict the numbers of evaluations in the first and the sign pattern in the second.', inputs: [
      { id: 'cost-for-accuracy', label: 'Find the work needed for an error under 10⁻⁴', code: stepDef + `
import math

def decay(y):
    return -y

exact = math.exp(-2)
for name, method, per_step in (("euler", euler, 1), ("rk4", rk4, 4)):
    n = 1
    while abs(method(decay, 1.0, 2 / n, n) - exact) > 1e-4:
        n *= 2
    print(name, n, n * per_step)`, observed: 'euler 4096 4096\nrk4 8 32',
        explanation: 'Euler needs 4096 steps, which is 4096 slope evaluations. RK4 gets under the same error with 8 steps and so 32 evaluations, one hundred and twenty-eight times fewer. Doubling the step count until the error passes the threshold means each answer is the smallest power of two that works.' },
      { id: 'step-too-big', label: 'Let Euler step y′ = −50y with three step sizes', code: `def euler(f, y, h, steps):
    path = [y]
    for _ in range(steps):
        y += h * f(y)
        path.append(y)
    return path

def stiff(y):
    return -50 * y

for h in (0.01, 0.025, 0.05):
    path = euler(stiff, 1.0, h, round(1 / h))
    print(h, [round(v, 4) for v in path[:4]], format(path[-1], '.3e'))`, observed: '0.01 [1.0, 0.5, 0.25, 0.125] 7.889e-31\n0.025 [1.0, -0.25, 0.0625, -0.0156] 8.272e-25\n0.05 [1.0, -1.5, 2.25, -3.375] 3.325e+03',
        explanation: 'The exact solution e^(−50t) is positive and decays. With h = 0.01 the factor is 1 − 0.5 = 0.5 and Euler decays smoothly. With h = 0.025 the factor is −0.25: the values shrink but alternate in sign, which is wrong in shape. With h = 0.05 the factor is −1.5, and the values grow to 3325 after one second although the true answer is 2 × 10⁻²². Accuracy is not the issue here: the step has crossed a stability limit λh = 2.' }
    ] },
    reflection: { question: 'A student’s Euler simulation of a decay gives values that alternate in sign. Is the step too coarse for accuracy, or beyond the stability limit, and how can you tell?', answer: 'Alternating signs in a decay mean the factor 1 − λh is negative, so λh > 1. If |1 − λh| < 1 the values still shrink and the step is stable but inaccurate. If λh > 2 the values grow, which is instability. Either way the step is too large for this problem, and halving it until the sign pattern disappears, and then checking the error ratio, is the repair.' } })
]

export const dePractice1 = {
  [de1.slope]: 'math-book-de-follow-field', [de1.equilibria]: 'math-book-de-relaxation-time',
  [de1.integrating]: 'math-book-de-ramp-lag', [de1.uniqueness]: 'math-book-de-drain-time',
  [de1.euler]: 'math-book-de-rk4-decay'
}

export const ocw = unit => ['MIT OpenCourseWare 18.03 Differential Equations · ' + unit + ' (unit to check locally)', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/']
export const strogatz = chapter => ['Strogatz, Nonlinear Dynamics and Chaos · ' + chapter + ' (restricted copy, section to check locally)', 'https://www.stevenstrogatz.com/books/nonlinear-dynamics-and-chaos-with-applications-to-physics-biology-chemistry-and-engineering']
export const fnc = section => ['Driscoll and Braun, Fundamentals of Numerical Computation · ' + section + ' (section to check locally)', 'https://fncbook.com/']

const reading = {
  [de1.slope]: { heading: 'Read a slope field and follow a solution', prose: ['For y′ = f(t, y), the slope field draws a short segment of slope f(t, y) at every point, and a solution is a curve tangent to all of them. Following the segments in small steps is Euler’s method. When f does not depend on t the equation is autonomous: every column of the field is identical, solutions are time-shifts of one another, and the phase line (the sign of f against y) tells the whole story.', 'Equilibria are the zeros of f. Arrows on the phase line point toward an equilibrium from both sides when it attracts. For dv/dt = g − kv the equilibrium is the terminal speed g/k, and solutions that start nearby are squeezed together toward it.'],
    prompt: 'For dy/dt = 2 − y², sketch the phase line, find the equilibria and say which way y moves at y = 0, y = 1 and y = 2.',
    answer: 'The equilibria are y = ±√2 ≈ ±1.414. For |y| < √2 the slope is positive, so y rises; for |y| > √2 it is negative, so y falls. At y = 0 the slope is 2 (rising), at y = 1 it is 1 (rising), and at y = 2 it is −2 (falling). So +√2 attracts and −√2 repels.',
    source: ocw('first-order differential equations, direction fields and the phase line') },
  [de1.equilibria]: { heading: 'Find equilibria and decide whether they are stable', prose: ['An equilibrium x* of x′ = f(x) satisfies f(x*) = 0. A small deviation u = x − x* obeys u′ ≈ f′(x*)u, so u = u₀e^(f′(x*)t): f′ < 0 is stable with relaxation time 1/|f′|, f′ > 0 is unstable. A single first-order equation cannot oscillate.', 'When f′(x*) = 0 the linear term is gone and the sign of f on each side decides. The approach to an equilibrium with f ≈ −y³ is algebraic, not exponential, and y′ = y² is attracting from one side and repelling from the other.'],
    prompt: 'Find and classify the equilibria of x′ = x(x − 1)(x − 3) from f′.',
    answer: 'The equilibria are 0, 1 and 3. With f = x³ − 4x² + 3x, f′ = 3x² − 8x + 3. At 0 it is 3 (unstable), at 1 it is −2 (stable), and at 3 it is 6 (unstable). So 1 is the only attracting state; solutions starting between 0 and 3 go to 1.',
    source: strogatz('Chapter 2, flows on the line (section to check locally)') },
  [de1.integrating]: { heading: 'Solve a driven first-order equation with an integrating factor', prose: ['To solve y′ + p(t)y = q(t) multiply by μ = e^(∫p). Then (μy)′ = μq and y = (1/μ)(∫μq dt + C). For a constant time constant, v(t) = v(0)e^(−t/τ) + ∫₀ᵗ e^(−(t−s)/τ) V(s)/τ ds: the output is a sum of past inputs weighted by an exponentially fading memory.', 'A ramp input is followed with a permanent lag of one time constant, and a sinusoid of angular frequency ω comes out with amplitude 1/√(1 + ω²τ²) and phase delay arctan(ωτ), the first-order low-pass filter.'],
    prompt: 'Solve y′ + 2y = 6 with y(0) = 1 by the integrating factor.',
    answer: 'μ = e^(2t), so (e^(2t)y)′ = 6e^(2t) and e^(2t)y = 3e^(2t) + C. Then y = 3 + Ce^(−2t), and y(0) = 1 gives C = −2. So y = 3 − 2e^(−2t), which settles at 3.',
    source: ocw('first-order linear equations and the integrating factor') },
  [de1.uniqueness]: { heading: 'Know when a model has exactly one solution', prose: ['If f(t, y) is continuous and Lipschitz in y near (t₀, y₀), the problem y′ = f, y(t₀) = y₀ has exactly one solution on some interval around t₀ (Picard–Lindelöf). A continuous ∂f/∂y is enough. The theorem is local: y′ = y² blows up in finite time, and the solution exists only until then.', 'When the condition fails, uniqueness can fail too: y′ = 2√|y|, y(0) = 0 has y = 0, y = t², and a whole family leaving 0 at any time. A numerical method hides the problem by returning one branch, chosen by rounding.'],
    prompt: 'Does y′ = y^(1/3), y(0) = 0 have a unique solution? Check by finding a nonzero one.',
    answer: 'No. Try y = (2t/3)^(3/2): then y′ = (2t/3)^(1/2) and y^(1/3) = (2t/3)^(1/2). They agree, so this nonzero curve and y = 0 both solve it. The slope of y^(1/3) is infinite at 0, so f is not Lipschitz there.',
    source: ocw('existence and uniqueness of solutions') },
  [de1.euler]: { heading: 'Compare Euler, midpoint and Runge–Kutta, and see when a step is too big', prose: ['A method of order p has global error proportional to hᵖ: halving the step divides the error by 2ᵖ. Euler is order 1 with one slope per step, the midpoint method order 2 with two, and classical RK4 order 4 with four slopes weighted 1, 2, 2, 1. Measuring the error ratio on a problem with a known answer is the standard test of an implementation.', 'Accuracy and stability are separate. For y′ = −λy Euler multiplies by 1 − λh, which has size above 1 when λh > 2, and RK4 has a similar bound near λh ≈ 2.8. Stiff problems force small steps, and implicit methods are the repair.'],
    prompt: 'Euler gives error 0.04 with h = 0.1 on a smooth problem. Estimate the error for h = 0.025, and for RK4 with error 4 × 10⁻⁶ at h = 0.1.',
    answer: 'Euler is first order, so quartering h quarters the error: about 0.01. RK4 is fourth order, so quartering h divides the error by 4⁴ = 256, giving about 1.6 × 10⁻⁸ (until rounding takes over near 10⁻¹⁶).',
    source: fnc('Chapter 6, initial value problems, Euler’s method and Runge–Kutta methods') }
}

const notes = {
  [de1.slope]: {
    key: 'A **slope field** shows y′ = f(t, y) as a short segment at every point. A solution is tangent to all of them. If f has no t, the equation is **autonomous**: solutions are time-shifts of each other and the **phase line** of f(y) tells the story.',
    terms: [['slope field', 'a picture of f(t, y) as small segments across the (t, y) plane'], ['autonomous', 'the rate depends on the state only, y′ = f(y)'], ['phase line', 'the y axis marked with the sign of f: arrows up where f > 0, down where f < 0']],
    pitfall: 'Reading a phase line as if time were on the horizontal axis. The phase line shows how the state moves, not how it depends on time.',
    contrast: {
      bad: 'v += f(v) * h * 100   # take one giant step along the first slope',
      fixed: 'for _ in range(100):\n    v += f(v) * h   # re-read the slope after every step',
      why: 'The slope changes as v changes. A single long step uses the slope at the start for the whole interval, and it misses the curve bending toward the equilibrium.'
    },
    sources: ['`mit-8.01sc` (terminal velocity as first-order dynamics)', 'MIT 18.03 (direction fields; wishlist, not yet inspected)']
  },
  [de1.equilibria]: {
    key: 'An **equilibrium** has f(x*) = 0. It is stable when f′(x*) < 0, unstable when f′(x*) > 0, and a deviation u obeys u′ ≈ f′(x*)u, so it relaxes or grows like e^(f′t). When f′(x*) = 0 read the sign of f on each side instead.',
    terms: [['equilibrium', 'a constant solution, where the rate f is 0'], ['relaxation time', '1/|f′(x*)|, the time for a small deviation to change by a factor e'], ['basin of attraction', 'the set of starts that end at a given stable equilibrium']],
    pitfall: 'Borrowing the time constant of linear drag, v_t/g, for quadratic drag. The linearisation at the terminal speed gives v_t/(2g), half as long.',
    contrast: {
      bad: 'tau = vt / g   # time constant of linear drag, used for quadratic drag',
      fixed: 'tau = 1 / abs(slope(fall, vt))   # 1/(2 c vt) = vt / (2 g)',
      why: 'The relaxation time is set by the slope of f at the equilibrium. For f = g − cv² that slope is −2cv_t, which gives half the time of the linear-drag guess.'
    },
    sources: ['`mit-8.01sc` (terminal speed)', 'Strogatz, Nonlinear Dynamics and Chaos (flows on the line; restricted, section to check locally)']
  },
  [de1.integrating]: {
    key: 'For y′ + p(t)y = q(t) the **integrating factor** μ = e^(∫p) makes (μy)′ = μq. For an RC circuit the output is the drive averaged over its past with weight e^(−age/τ), so a ramp is followed a time τ late and a sinusoid is filtered.',
    terms: [['integrating factor', 'the multiplier e^(∫p dt) that turns the left side into one derivative'], ['transient', 'the part of the solution proportional to e^(−t/τ), which depends on the start and dies out'], ['low-pass filter', 'a circuit that passes slow drives and attenuates fast ones, with amplitude 1/√(1 + ω²τ²)']],
    pitfall: 'Dropping the transient, or the initial value, from the final answer. The solution is the particular solution plus Ce^(−t/τ), and C is fixed by v(0).',
    contrast: {
      bad: 'v = a * (t - tau)   # steady lag only',
      fixed: 'v = a * (t - tau) + (v0 + a * tau) * math.exp(-t / tau)',
      why: 'The first expression is the long-time behaviour. At t = 0 it gives −aτ instead of v0, and it ignores how the circuit starts.'
    },
    sources: ['`mit-8.02` (RC circuits; wishlist, not yet inspected)', 'MIT 18.03 (first-order linear equations; wishlist, not yet inspected)']
  },
  [de1.uniqueness]: {
    key: 'If f is continuous and **Lipschitz** in y, the problem y′ = f(t, y), y(t₀) = y₀ has one solution near t₀. It is only local: y′ = y² blows up in finite time, and y′ = 2√|y| from 0 has many solutions.',
    terms: [['Lipschitz condition', '|f(t, y₁) − f(t, y₂)| ≤ L|y₁ − y₂| for a constant L'], ['well-posed', 'a solution exists, is unique, and depends continuously on the starting data'], ['finite-time blow-up', 'a solution that reaches infinity at a finite time']],
    pitfall: 'Trusting a numerical solution because it printed numbers. Euler’s method returns a value on a non-unique problem and marches through a blow-up without warning.',
    contrast: {
      bad: 'for _ in range(1100):\n    y += y * y * h   # no check on the size of y',
      fixed: 'for _ in range(1100):\n    y += y * y * h\n    if y > 1e6:\n        break   # the solution has blown up; stop and report it',
      why: 'The exact solution has no value past t = 1. A guard on the size of y turns silent nonsense into a clear signal that the model ran out of validity.'
    },
    sources: ['`mit-8.01sc` (Torricelli drainage; wishlist, not yet inspected)', 'MIT 18.03 (existence and uniqueness; wishlist, not yet inspected)']
  },
  [de1.euler]: {
    key: 'A method of **order** p has error ∝ hᵖ: halving h divides the error by 2ᵖ. Euler is order 1, midpoint order 2, RK4 order 4. Separately, a step beyond the **stability limit** (λh > 2 for Euler on y′ = −λy) makes the numbers grow while the truth decays.',
    terms: [['order', 'the power p in error ≈ C hᵖ'], ['RK4', 'four slopes per step with weights 1, 2, 2, 1 divided by 6'], ['stiff', 'a problem with a fast decay that forces a tiny step even when the solution is smooth']],
    pitfall: 'Judging a method by the order alone. Cost per step matters, and so does stability: a high-order method with too big a step still fails.',
    contrast: {
      bad: 'y += h / 4 * (k1 + k2 + k3 + k4)   # plain average of the four slopes',
      fixed: 'y += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)   # the weights 1, 2, 2, 1',
      why: 'The two middle slopes estimate the same midpoint slope and need double weight. A plain average is only second-order accurate, and the error ratio shows it: 4 where RK4 should give 16.'
    },
    sources: ['`driscoll-braun-fnc` (initial value problems, Runge–Kutta methods)', '`mit-8.01sc` (numerical integration of motion; wishlist, not yet inspected)']
  }
}

const guides = {
  'python-step-loop': {
    heading: 'Re-read the slope on every pass', label: 'See how a loop updates the state from its own latest value', lesson: 'loops-total', objective: de1.slope,
    goal: 'Read v += f(v) * h inside a loop as an update that uses the current v each time, and see why the slope must be read inside the loop.',
    prose: ['A running total starts at 0 and adds a new amount each pass. Following a slope field is the same loop with one change: the amount added depends on the current total, because the slope is read from the latest v.', 'If the slope were read once before the loop and reused, the loop would draw a straight line. The slope has to be recomputed on every pass.'],
    example: { code: 'v, h = 0.0, 0.5\nslope = 9.8 - 0.5 * v\nfor step in range(3):\n    v += slope * h\n    print("frozen", step, round(v, 5))\nv = 0.0\nfor step in range(3):\n    v += (9.8 - 0.5 * v) * h\n    print("fresh", step, round(v, 5))', observed: 'frozen 0 4.9\nfrozen 1 9.8\nfrozen 2 14.7\nfresh 0 4.9\nfresh 1 8.575\nfresh 2 11.33125' },
    prompt: 'Predict the six lines. Which version keeps adding the same amount, and which adds less each time?',
    answer: 'The frozen version adds 4.9 on every pass and reaches 14.7. The fresh version re-reads the slope: it adds 4.9, then 3.675, then 2.75625, because the slope shrinks as v grows. Only the fresh loop bends toward the terminal speed.',
    trace: { columns: ['Pass', 'Frozen: v after', 'Fresh: slope read', 'Fresh: v after'], rows: [['0', '4.9', '9.8', '4.9'], ['1', '9.8', '7.35', '8.575'], ['2', '14.7', '5.5125', '11.33125']] },
    practice: dePractice1[de1.slope]
  },
  'python-function-argument': {
    heading: 'Pass a function into a function', label: 'See how apply(f, x) calls whatever rule it is given', lesson: 'functions-inputs', objective: de1.equilibria,
    goal: 'Read f as a name that holds a rule, and f(x) as the call, so one helper can serve many rules.',
    prose: ['A function name without parentheses is the rule itself, and it can be passed in like a number. Inside the helper, f(x) calls it. That is how one equilibrium finder or one stepper works for any slope function.', 'The helper does not care which rule it is given, only that the rule takes a number and returns one.'],
    example: { code: 'def apply(f, x):\n    return f(x)\n\ndef well(x):\n    return x - x ** 3\n\ndef drag(x):\n    return 9.8 - 0.5 * x\n\nfor rule in (well, drag):\n    print(apply(rule, 0.5), apply(rule, 2.0))', observed: '0.375 -6.0\n9.55 8.8' },
    prompt: 'Predict both lines. Which rule changes sign between x = 0.5 and x = 2?',
    answer: 'well gives 0.375 and −6.0, so it changes sign: there is an equilibrium of x − x³ between 0.5 and 2, at x = 1. drag gives 9.55 and 8.8, so both are positive and there is no equilibrium between them.',
    trace: { columns: ['rule', 'x = 0.5', 'x = 2.0', 'Sign change?'], rows: [['well', '0.375', '−6.0', 'Yes, near 1'], ['drag', '9.55', '8.8', 'No']] },
    practice: dePractice1[de1.equilibria]
  },
  'python-weighted-total': {
    heading: 'Add values weighted by their age', label: 'See how a loop adds each value times a fading weight', lesson: 'loops-total', objective: de1.integrating,
    goal: 'Read total += value * weight as a running total in which older values count less.',
    prose: ['The running totals you know add one amount per pass. A weighted total multiplies each amount by a number first. For a fading memory the weight is a power of a number below 1, so the oldest value counts the least.', 'zip pairs each age with its value. The last value, age 0, has weight 1.'],
    example: { code: 'total = 0.0\nfor age, value in zip((2, 1, 0), (2.0, 4.0, 6.0)):\n    total += value * 0.5 ** age\n    print(age, value, total)', observed: '2 2.0 0.5\n1 4.0 2.5\n0 6.0 8.5' },
    prompt: 'Predict the three lines. Which value contributes the most to the final total, and which the least?',
    answer: 'The contributions are 2.0 × 0.25 = 0.5, 4.0 × 0.5 = 2.0 and 6.0 × 1 = 6.0, so the newest value contributes most and the oldest least, and the total is 8.5.',
    trace: { columns: ['Age', 'Value', 'Weight 0.5^age', 'Added', 'Total'], rows: [['2', '2.0', '0.25', '0.5', '0.5'], ['1', '4.0', '0.5', '2.0', '2.5'], ['0', '6.0', '1', '6.0', '8.5']] },
    practice: dePractice1[de1.integrating]
  },
  'python-loop-guard': {
    heading: 'Stop a loop when a value passes a limit', label: 'See how if … break ends a loop at a threshold', lesson: 'conditionals-boundary', objective: de1.uniqueness,
    goal: 'Use if y > limit: break inside a loop to stop when a quantity has run away, and report where it stopped.',
    prose: ['A loop with a fixed count keeps going whatever happens inside it. A test inside the loop can end it early with break. The test compares the quantity with a limit, and the boundary case, equal to the limit, has to be chosen on purpose.', 'The step number at the stop tells you the time, because t = step × h.'],
    example: { code: 'y, h = 1.0, 0.001\nfor step in range(1, 2001):\n    y += y * y * h\n    if y > 1000:\n        print("stopped at step", step, round(y, 1))\n        break', observed: 'stopped at step 1006 1294.5' },
    prompt: 'Predict the line. Is the time of the stop before or after t = 1, the time the exact solution blows up?',
    answer: 'The loop stops at a step number a little past 1000, so t is a little past 1. Euler lags the exact solution slightly, so it crosses a large limit later than the exact curve does.',
    trace: { columns: ['What the test checks', 'Result'], rows: [['y > 1000 before the stop', 'False each pass'], ['y > 1000 at the stop', 'True, so break ends the loop'], ['Steps left unused', '2000 minus the stop step']] },
    practice: dePractice1[de1.uniqueness]
  },
  'python-stage-values': {
    heading: 'Name each stage of a step', label: 'See how k1 to k4 are computed in order and reused', lesson: 'expressions-order', objective: de1.euler,
    goal: 'Read k1 to k4 as four named values computed one after another, each using the previous one, and combined at the end.',
    prose: ['Each line uses the names defined above it, so the order is the logic: k2 needs k1, k3 needs k2 and k4 needs k3. Naming the stages makes the final combination a one-line formula you can check.', 'Writing the weights 1, 2, 2, 1 inside parentheses before dividing by 6 keeps the arithmetic in the right order.'],
    example: { code: 'def f(y):\n    return -y\n\ny, h = 1.0, 0.5\nk1 = f(y)\nk2 = f(y + h / 2 * k1)\nk3 = f(y + h / 2 * k2)\nk4 = f(y + h * k3)\nprint(k1, k2, k3, k4)\nprint(round(y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4), 5))', observed: '-1.0 -0.75 -0.8125 -0.59375\n0.60677' },
    prompt: 'Predict both lines. How close is the last number to the exact value e^(−0.5) = 0.60653?',
    answer: 'The four slopes are −1, −0.75, −0.8125 and −0.59375, and the combined step gives 0.60677, within 0.0003 of the exact 0.60653 although the step is half the whole interval. Euler with the same step gives 0.5.',
    trace: { columns: ['Stage', 'Evaluated at', 'Value'], rows: [['k1', 'y', '−1'], ['k2', 'y + (h/2) k1', '−0.75'], ['k3', 'y + (h/2) k2', '−0.8125'], ['k4', 'y + h k3', '−0.59375']] },
    practice: dePractice1[de1.euler]
  }
}

const starts = [
  ['Know exponential relaxation from the first-order lesson of the calculus tranche. Here the equation is read as a slope field and followed with a loop.', 'python-step-loop'],
  ['Know the slope field and the derivative as a rate. Here the zeros of the rate become equilibria and the slope there decides stability.', 'python-function-argument'],
  ['Know the integrating idea from the fundamental theorem and the relaxation equation. Here a driven equation is solved by one multiplier.', 'python-weighted-total'],
  ['Know equilibria and the slope field. Here the field is allowed to misbehave, and a loop guards against runaway numbers.', 'python-loop-guard'],
  ['Know Euler’s method as following the slope field. Here better stepping rules and their limits are compared.', 'python-stage-values']
]

export const de1Part = {
  blocks, reading, notes, guides, starts, figures: de1Figures
}
