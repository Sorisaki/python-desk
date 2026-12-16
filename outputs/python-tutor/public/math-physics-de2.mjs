import { mathBlock } from './math-linear.mjs'
import { de2Figures } from './math-figures-physics-de2.mjs'
import { ocw, strogatz } from './math-physics-de1.mjs'

// Mathematics for Physics, tranche D2: second-order linear equations, the heart of the differential equations route.
// Plan: research/roadmap-plan/physics-de-specs.md (D2) and physics-rework.md section 0c.
// Syllabus anchor: MIT 18.03 (second-order constant-coefficient equations, complex exponentials, resonance, unit impulse response).
// The lessons teach the solution techniques. The dynamics tranche (mp-dyn-*) reads the same equations from measured traces.
// Every example below was run in the bundled Python (Pyodide) before its output was written down.
export const de2 = {
  char: 'de-char-eq', damping: 'de-damping', complex: 'de-complex-exp',
  forced: 'de-forced', resonance: 'de-resonance', impulse: 'de-impulse'
}


const blocks = [
  mathBlock(de2.char, 'Solve a second-order linear equation with the characteristic equation', [
    'A 1 kg cart is held by a spring of stiffness 2 N/m inside a tank of oil that pulls back on it with a force of 3 N for every m/s of speed. Newton’s second law, with the mass equal to 1, gives x″ + 3x′ + 2x = 0, where x is the distance from the centre in metres and t is in seconds. Released from rest 1 m from the centre, how does the cart come back? A guess such as e^(−t) fails, because a function that matches the second derivative term, the first derivative term and the position term all at once has to be found.',
    'The one family of functions whose derivatives are all multiples of the function itself is the exponentials. Try x = e^(rt): then x′ = r e^(rt) and x″ = r² e^(rt), and the equation becomes (r² + 3r + 2) e^(rt) = 0. An exponential is never zero, so r must satisfy the characteristic equation r² + 3r + 2 = (r + 1)(r + 2) = 0. The roots are −1 and −2, so e^(−t) and e^(−2t) are both solutions, and an equation of motion has been turned into a quadratic.',
    'The equation is linear and has no drive, so a multiple of a solution, and a sum of two solutions, are again solutions. Every combination A e^(−t) + B e^(−2t) therefore works, and these are all of them: the solutions form a two-dimensional space with e^(−t) and e^(−2t) as a basis, and A and B are the coordinates of the motion in that basis. The start fixes them. The conditions x(0) = A + B and x′(0) = r₁A + r₂B are a 2 × 2 system with matrix [[1, 1], [r₁, r₂]], and its determinant r₂ − r₁ is not zero when the roots differ (the Wronskian of the two solutions at t = 0). For x(0) = 1 and x′(0) = 0 the program finds A = 2 and B = −1.',
    'A matrix view gives the same answer. Write the state as the pair (x, v): then x′ = v and v′ = −2x − 3v, so the state moves by the matrix M = [[0, 1], [−2, −3]], whose characteristic polynomial r² + 3r + 2 is the same. Its eigenvectors are (1, r): M sends (1, −1) to (−1, 1) and (1, −2) to (−2, 4), each equal to r times the vector. Each exponential is one eigen-direction of M, and A and B are the coordinates of the start (1, 0) in the eigenbasis. That view also explains the special case of a repeated root: when b² = 4k there is only one eigen-direction, e^(rt) repeated is the same function, and the missing solution turns out to be t e^(rt), which the first experiment checks.'
  ], `import math

def roots(b, k):
    s = math.sqrt(b * b - 4 * k)
    return (-b + s) / 2, (-b - s) / 2

def coefficients(r1, r2, x0, v0):
    # x0 = A + B and v0 = r1 A + r2 B
    return (r2 * x0 - v0) / (r2 - r1), (v0 - r1 * x0) / (r2 - r1)

def position(t, r1, r2, A, B):
    return A * math.exp(r1 * t) + B * math.exp(r2 * t)

b, k = 3.0, 2.0
r1, r2 = roots(b, k)
A, B = coefficients(r1, r2, 1.0, 0.0)
print(r1, r2, round(A, 4), round(B, 4))
for t in (0.0, 0.5, 1.0, 2.0):
    print(t, round(position(t, r1, r2, A, B), 6))
h, t = 1e-4, 1.3
x = lambda s: position(s, r1, r2, A, B)
second = (x(t + h) - 2 * x(t) + x(t - h)) / (h * h)
first = (x(t + h) - x(t - h)) / (2 * h)
print(round(abs(second + b * first + k * x(t)), 5))`, '-1.0 -2.0 2.0 -1.0\n0.0 1.0\n0.5 0.845182\n1.0 0.600424\n2.0 0.252355\n0.0',
  ['The equation x″ + 5x′ + 6x = 0 has the characteristic equation r² + 5r + 6 = 0. What is its general solution?', ['A e^(−2t) + B e^(−3t)', 'A e^(2t) + B e^(3t)', 'A e^(−5t) + B e^(−6t)'], 0,
    'The roots of (r + 2)(r + 3) = 0 are −2 and −3. The coefficients are the sum and the product of the roots, with the sign of the middle one flipped: r₁ + r₂ = −5 and r₁r₂ = 6.'],
  { predict: 'Before running, solve r² + 3r + 2 = 0 by hand, then find A and B for x(0) = 1 and x′(0) = 0. Is x(1) larger or smaller than 0.5?',
    columns: ['Time t (s)', 'Position x = 2e^(−t) − e^(−2t) (m)'],
    rows: [['0', '1'], ['0.5', '0.8452'], ['1', '0.6004'], ['2', '0.2524']],
    subgoals: [
      { lines: [3, 5], label: 'Solve the characteristic equation', note: 'The quadratic formula gives both rates; b² − 4k > 0 keeps them real and distinct.' },
      { lines: [7, 12], label: 'Fit the two coordinates and evaluate the solution', note: 'The two start conditions are a 2 × 2 linear system for A and B.' },
      { lines: [14, 19], label: 'Run the cart from rest', note: 'The positions fall without ever changing sign.' },
      { lines: [20, 24], label: 'Check the equation by finite differences', note: 'The residual x″ + 3x′ + 2x should be zero up to rounding.' }
    ],
    mistakes: { 1: 'Positive rates would make the cart run away from the centre. The characteristic equation r² + 5r + 6 = 0 has the roots −2 and −3, both negative, because the spring and the drag both pull back.', 2: 'The coefficients 5 and 6 are not the rates. They are the sum and the product of the roots with a sign: r₁ + r₂ = −5 and r₁r₂ = 6.' },
    experiment: { prompt: 'Each program tests a prediction of the method. Before running, predict what goes wrong when the two roots are equal and what the eigenvectors of the state matrix look like.', inputs: [
      { id: 'repeated-root', label: 'Find the second solution of a repeated root', code: `import math

def wronskian(f, g, t, h=1e-6):
    df = (f(t + h) - f(t - h)) / (2 * h)
    dg = (g(t + h) - g(t - h)) / (2 * h)
    return f(t) * dg - g(t) * df

def residual(x, t, b, k, h=1e-4):
    second = (x(t + h) - 2 * x(t) + x(t - h)) / (h * h)
    first = (x(t + h) - x(t - h)) / (2 * h)
    return second + b * first + k * x(t)

r = -1.0
same = lambda t: math.exp(r * t)
ramp = lambda t: t * math.exp(r * t)
print(round(wronskian(same, same, 0.7), 6), round(wronskian(same, ramp, 0.7), 6), round(math.exp(2 * r * 0.7), 6))
print(round(abs(residual(ramp, 1.1, 2.0, 1.0)), 5), round(abs(residual(lambda t: t * t * math.exp(r * t), 1.1, 2.0, 1.0)), 3))`, observed: '0.0 0.246597 0.246597\n0.0 0.666',
        explanation: 'For b = 2, k = 1 the only root is −1. The Wronskian of e^(−t) with itself is 0 at every time because it is the same function, so the pair spans a line, not a plane. The Wronskian of e^(−t) with t e^(−t) is e^(−2t) = 0.246597 at t = 0.7 and never vanishes, so that pair is a basis. The residual of t e^(−t) is 0, while that of t² e^(−t) is 0.666, so exactly the first power of t is the missing solution.' },
      { id: 'eigenvectors', label: 'Check the eigenvectors of the state matrix', code: `b, k = 3.0, 2.0
M = [[0.0, 1.0], [-k, -b]]
for r in (-1.0, -2.0):
    vec = [1.0, r]
    image = [M[0][0] * vec[0] + M[0][1] * vec[1], M[1][0] * vec[0] + M[1][1] * vec[1]]
    print(r, vec, image, [r * c for c in vec])
x0, v0 = 1.0, 0.0
r1, r2 = -1.0, -2.0
det = r2 - r1
print((r2 * x0 - v0) / det, (v0 - r1 * x0) / det, det)`, observed: '-1.0 [1.0, -1.0] [-1.0, 1.0] [-1.0, 1.0]\n-2.0 [1.0, -2.0] [-2.0, 4.0] [-2.0, 4.0]\n2.0 -1.0 -1.0',
        explanation: 'For b = 3, k = 2 the matrix M sends (1, −1) to (−1, 1) and (1, −2) to (−2, 4), which are −1 and −2 times the vectors, so the roots are the eigenvalues and (1, r) the eigenvectors. The start (1, 0) is 2(1, −1) − 1(1, −2): the coordinates are the A = 2 and B = −1 found before, and the determinant −1 is the Wronskian at t = 0.' }
    ] },
    reflection: { question: 'Why do two numbers, x(0) and x′(0), fix the motion, and what changes when the two roots are equal?', answer: 'The solutions form a two-dimensional space, so a motion has two coordinates, and position and velocity at one instant determine both when the two basis solutions are independent. If the roots are equal, e^(rt) supplies only one independent solution, the starting system has determinant zero, and the second basis function is t e^(rt).' } }),

  mathBlock(de2.damping, 'Classify damping: overdamped, critical and underdamped', [
    'A door closer, a car shock absorber and a galvanometer needle are all a mass on a spring with a damper: x″ + 2γx′ + ω₀²x = 0. Here ω₀ = √(k/m) is the natural angular frequency without damping and γ = b/(2m) is the damping rate in s⁻¹; writing the damping as 2γ keeps the roots clean. With the same spring, one damper lets the door creep shut and another lets it slam and rebound. Which damping brings the system to rest soonest?',
    'The characteristic equation r² + 2γr + ω₀² = 0 has the roots r = −γ ± √(γ² − ω₀²), so the sign of γ² − ω₀² splits the cases. When γ > ω₀ (overdamped) both roots are real and negative, the motion is a sum of two decaying exponentials, and it crosses the rest position at most once. When γ = ω₀ (critical damping) the root is double and x = (x₀ + (v₀ + γx₀)t)e^(−γt). When γ < ω₀ (underdamped) the root is −γ ± iω_d with ω_d = √(ω₀² − γ²), and the motion is a decaying oscillation x = e^(−γt)(x₀ cos ω_d t + ((v₀ + γx₀)/ω_d) sin ω_d t), which the third lesson derives with complex exponentials. The program does not take it on trust: a finite-difference residual of the equation is zero in all three cases.',
    'In the underdamped case e^(−γt) is the envelope that the oscillation fits inside. Successive peaks lie one period T_d = 2π/ω_d apart and shrink by the factor e^(−γT_d), so the natural log of the ratio of two successive peaks, the log decrement, equals γT_d. The quality factor Q = ω₀/(2γ) is the number of radians of oscillation during one e-folding time of the energy, which falls as e^(−2γt). A large Q means a long ringing, and a Q below one half is the overdamped regime.',
    'The program tabulates, for ω₀ = 3 s⁻¹ and six dampings, the case and the last time at which the motion is outside a 2% band around rest. The underdamped γ = 2.4 settles in 1.251 s, sooner than critical damping γ = 3 (1.944 s), and both beat the overdamped 4.5 (3.551 s) and 9 (7.658 s), where the slow root −γ + √(γ² − ω₀²) drags the tail. Critical damping is the fastest decay that never overshoots, but a 2% band allows a little ringing, and a damping slightly below critical wins. The second experiment shows how the best damping creeps up toward critical as the band narrows.'
  ], `import math

def kind(gamma, w0):
    d = gamma * gamma - w0 * w0
    return "over" if d > 1e-12 else "under" if d < -1e-12 else "critical"

def position(t, gamma, w0, x0=1.0, v0=0.0):
    d = gamma * gamma - w0 * w0
    if d < -1e-12:
        wd = math.sqrt(-d)
        return math.exp(-gamma * t) * (x0 * math.cos(wd * t) + (v0 + gamma * x0) / wd * math.sin(wd * t))
    if d > 1e-12:
        s = math.sqrt(d)
        r1, r2 = -gamma + s, -gamma - s
        return ((r2 * x0 - v0) * math.exp(r1 * t) + (v0 - r1 * x0) * math.exp(r2 * t)) / (r2 - r1)
    return math.exp(-gamma * t) * (x0 + (v0 + gamma * x0) * t)

def settle_time(gamma, w0, tol=0.02, dt=0.001):
    t, last = 0.0, 0.0
    while t < 30:
        if abs(position(t, gamma, w0)) > tol:
            last = t
        t += dt
    return last

def residual(gamma, w0, t, h=1e-4):
    x = lambda s: position(s, gamma, w0)
    second = (x(t + h) - 2 * x(t) + x(t - h)) / (h * h)
    first = (x(t + h) - x(t - h)) / (2 * h)
    return second + 2 * gamma * first + w0 * w0 * x(t)

w0 = 3.0
for gamma in (0.6, 1.5, 2.4, 3.0, 4.5, 9.0):
    print(gamma, kind(gamma, w0), round(settle_time(gamma, w0), 3), round(abs(residual(gamma, w0, 0.9)), 4))`, '0.6 under 6.533 0.0\n1.5 under 2.692 0.0\n2.4 under 1.251 0.0\n3.0 critical 1.944 0.0\n4.5 over 3.551 0.0\n9.0 over 7.658 0.0',
  ['A door closer has γ = 5 s⁻¹ and the door’s natural frequency is ω₀ = 4 s⁻¹. Released from rest, does the door swing past the closed position?', ['No: γ is larger than ω₀, so it is overdamped and creeps toward closed', 'Yes: any damping short of infinite lets it ring', 'It stops exactly at closed, because γ is close to critical'], 0,
    'The discriminant γ² − ω₀² = 9 is positive, so the roots −5 ± 3 = −2 and −8 are real. An overdamped system released from rest never crosses its rest position: x = (4/3)e^(−2t) − (1/3)e^(−8t) stays positive.'],
  { predict: 'Before running, classify each damping as over, critical or under, and guess which of the six settles into the 2% band first.',
    columns: ['Damping γ (s⁻¹)', 'Case (ω₀ = 3 s⁻¹)', 'Time to stay inside 2% (s)'],
    rows: [['0.6', 'Under', '6.533'], ['1.5', 'Under', '2.692'], ['2.4', 'Under', '1.251'], ['3.0', 'Critical', '1.944'], ['4.5', 'Over', '3.551'], ['9.0', 'Over', '7.658']],
    subgoals: [
      { lines: [3, 5], label: 'Classify by the sign of γ² − ω₀²', note: 'A tolerance of 10⁻¹² keeps rounding from flipping the critical case.' },
      { lines: [7, 16], label: 'Write the three forms of the solution', note: 'Each form satisfies x(0) = x₀ and x′(0) = v₀.' },
      { lines: [18, 24], label: 'Find the last time the motion is outside the band', note: 'The settling time is the last exit, not the first entry.' },
      { lines: [26, 30], label: 'Check the equation by substitution', note: 'The residual is zero for all three forms.' },
      { lines: [32, 34], label: 'Compare six dampings', note: 'One column per damping: the case, the settling time and the residual.' }
    ],
    mistakes: { 1: 'Ringing needs complex roots, which needs γ < ω₀. Here the roots −2 and −8 are real, so the door cannot oscillate.', 2: 'Critical damping needs γ = ω₀ exactly. Here γ is 25% larger, which makes the discriminant positive and the motion overdamped, not critical.' },
    experiment: { prompt: 'Each program tests a prediction of the classification. Before running, predict how the log decrement compares with γT_d, and whether the best damping for a narrow tolerance is above or below critical.', inputs: [
      { id: 'log-decrement', label: 'Measure the log decrement and Q', code: `import math
w0 = 3.0
for gamma in (0.3, 0.6, 1.2):
    wd = math.sqrt(w0 * w0 - gamma * gamma)
    period = 2 * math.pi / wd
    x = lambda t: math.exp(-gamma * t) * (math.cos(wd * t) + gamma / wd * math.sin(wd * t))
    ratio = x(period) / x(2 * period)
    print(gamma, round(wd, 4), round(w0 / (2 * gamma), 3), round(math.log(ratio), 5), round(gamma * period, 5))`, observed: '0.3 2.985 5.0 0.63148 0.63148\n0.6 2.9394 2.5 1.28255 1.28255\n1.2 2.7495 1.25 2.74221 2.74221',
        explanation: 'The columns are γ, the ringing frequency ω_d, Q = ω₀/(2γ), the natural log of the ratio of successive peaks, and γT_d. The last two columns agree to five places in every row, so the log decrement is γT_d. For γ = 0.3 the ringing frequency is 2.985 against ω₀ = 3, and Q = 5. For γ = 1.2 the decay is fast (Q = 1.25) and ω_d is 2.7495, about 8% below ω₀, so the shift of the frequency is not negligible when Q is small.' },
      { id: 'best-damping', label: 'Find the damping that settles fastest for a given tolerance', code: `import math
w0 = 3.0

def position(t, gamma):
    d = gamma * gamma - w0 * w0
    if d < -1e-12:
        wd = math.sqrt(-d)
        return math.exp(-gamma * t) * (math.cos(wd * t) + gamma / wd * math.sin(wd * t))
    return math.exp(-gamma * t) * (1 + gamma * t)

tols = (0.1, 0.02, 0.001, 0.00001)
gammas = [1.0 + 0.1 * i for i in range(21)]
best = {tol: (99.0, 0.0) for tol in tols}
critical = {}
for gamma in gammas:
    last = {tol: 0.0 for tol in tols}
    t = 0.0
    while t < 12:
        size = abs(position(t, gamma))
        for tol in tols:
            if size > tol:
                last[tol] = t
        t += 0.005
    if gamma == 3.0:
        critical = dict(last)
    for tol in tols:
        if last[tol] < best[tol][0]:
            best[tol] = (last[tol], gamma)
for tol in tols:
    print(tol, round(best[tol][0], 3), round(best[tol][1] / w0, 3), round(critical[tol], 3))`, observed: '0.1 0.78 0.6 1.295\n0.02 1.25 0.8 1.94\n0.001 2.335 0.933 3.075\n1e-05 3.625 0.967 4.745',
        explanation: 'The columns are the tolerance, the shortest settling time found, the damping ratio γ/ω₀ at which it occurs, and the settling time of critical damping. For a 10% band the best damping ratio is 0.6, settling in 0.78 s against 1.295 s for critical. At 2% it is 0.8, at 0.1% it is 0.933, and at 0.001% it is 0.967. The best damping approaches critical from below as the band narrows: a small overshoot fits inside a wide band but not a narrow one.' }
    ] },
    reflection: { question: 'Critical damping never overshoots. Does that make it the damping that settles fastest?', answer: 'It is the fastest decay that never overshoots, and it is the limit of the best damping as the tolerance shrinks. For any finite tolerance a slightly underdamped system settles sooner, because the small overshoot stays inside the band while the envelope falls faster: 1.251 s at γ/ω₀ = 0.8 against 1.944 s at critical damping for a 2% band.' } }),

  mathBlock(de2.complex, 'Solve oscillations with complex exponentials', [
    'Two generators feed one line at the same frequency: one gives 3 cos 2t volts and the other 4 sin 2t volts. The sum is a single sinusoid, but what are its amplitude and its peak time? Trigonometric identities answer that, and become painful with a third source, or when a sinusoid has to be differentiated twice and put into a differential equation. One idea turns all of this into arithmetic.',
    'Euler’s formula e^(iθ) = cos θ + i sin θ, which the calculus tranche derived from the Taylor series, puts the cosine and the sine into one complex number of length 1 at angle θ. Then a cos ωt + b sin ωt is the real part of (a − ib) e^(iωt). The complex amplitude Ĉ = a − ib stores the amplitude as its length |Ĉ| = √(a² + b²) and the phase as its angle arg Ĉ, so the sum equals |Ĉ| cos(ωt + arg Ĉ). The program checks this at three times with abs and math.atan2: 3 cos 2t + 4 sin 2t has amplitude 5 and phase −0.9273 rad.',
    'Differentiation becomes multiplication: d/dt e^(iωt) = iω e^(iωt), so the derivative of Re(Ĉe^(iωt)) is Re(iωĈe^(iωt)), a quarter turn and a factor ω. A steady response to a sinusoidal drive then turns the differential equation into algebra, which the forced-oscillator lesson uses. Adding sinusoids of the same frequency means adding their complex amplitudes, which the first experiment checks: 3 cos ωt and 2 cos(ωt + 1.2) combine to the amplitude |3 + 2e^(1.2i)| = 4.165, which is neither the sum 5 nor √13 = 3.606.',
    'The linear-algebra reason is that the oscillator x″ = −ω²x moves the state (x, v/ω) by the matrix ω[[0, 1], [−1, 0]], whose eigenvalues are ±iω and whose eigenvectors are (1, ±i). In that eigenbasis the motion is two independent rotations e^(±iωt), and z = x − iv/ω is the complex coordinate that turns at the steady rate, z′ = iωz. The second experiment confirms both eigenvectors and shows that z, rotated by e^(iωh) at every step, agrees with a numerical solution of the oscillator after a quarter period. Complex numbers appear because they are the eigencoordinates of a rotation.'
  ], `import math

def amplitude_phase(a, b):
    c = a - 1j * b
    return abs(c), math.atan2(c.imag, c.real)

# a cos(wt) + b sin(wt) = Re[(a - ib) e^{iwt}] = R cos(wt + phase)
a, b, w = 3.0, 4.0, 2.0
R, phase = amplitude_phase(a, b)
print(round(R, 4), round(phase, 4))
for t in (0.0, 0.4, 1.1):
    direct = a * math.cos(w * t) + b * math.sin(w * t)
    z = (a - 1j * b) * math.e ** (1j * w * t)
    print(t, round(direct, 6), round(z.real, 6), round(R * math.cos(w * t + phase), 6))
t = 0.7
derivative = (1j * w * (a - 1j * b) * math.e ** (1j * w * t)).real
by_hand = -a * w * math.sin(w * t) + b * w * math.cos(w * t)
print(round(derivative, 6), round(by_hand, 6))`, '5.0 -0.9273\n0.0 3.0 3.0 3.0\n0.4 4.959544 4.959544 4.959544\n1.1 1.468482 1.468482 1.468482\n-4.552961 -4.552961',
  ['What is the amplitude of the sinusoid 6 cos ωt + 8 sin ωt?', ['10', '14', '48'], 0,
    'The complex amplitude is 6 − 8i, whose length is √(36 + 64) = 10. The cosine and sine parts are perpendicular components of one rotating arrow, so Pythagoras applies.'],
  { predict: 'Before running, find the amplitude and phase of 3 cos 2t + 4 sin 2t, then predict its value at t = 0.4 s.',
    columns: ['Time t (s)', '3 cos 2t + 4 sin 2t (V)', '5 cos(2t − 0.9273) (V)'],
    rows: [['0', '3', '3'], ['0.4', '4.9595', '4.9595'], ['1.1', '1.4685', '1.4685']],
    subgoals: [
      { lines: [3, 5], label: 'Store a cosine and a sine in one complex number', note: 'a − 1j * b has the cosine coefficient as its real part and minus the sine coefficient as its imaginary part.' },
      { lines: [7, 10], label: 'Read the amplitude from the length and the phase from the angle', note: 'abs gives the length and math.atan2 gives the angle.' },
      { lines: [11, 14], label: 'Compare three ways to compute the same signal', note: 'The direct sum, the real part of the rotating arrow, and the single cosine agree.' },
      { lines: [15, 18], label: 'Differentiate by multiplying by iω', note: 'The quarter turn and the factor ω give the same derivative as the calculus rule.' }
    ],
    mistakes: { 1: 'The cosine and the sine peak a quarter period apart, so their peak values do not add. 14 would be right only if both reached their maxima together.', 2: 'The product of the two coefficients has no meaning here. The two parts are perpendicular components, so the amplitude is the length √(6² + 8²).' },
    experiment: { prompt: 'Each program tests a prediction of the complex method. Before running, predict how large the combined amplitude of two sinusoids is, and whether the two vectors the oscillator matrix scales are real.', inputs: [
      { id: 'phasor-addition', label: 'Add two sinusoids of the same frequency', code: `import math
# two voltages of the same frequency: add the complex amplitudes
A1, p1 = 3.0, 0.0
A2, p2 = 2.0, 1.2
total = A1 * math.e ** (1j * p1) + A2 * math.e ** (1j * p2)
w = 5.0
samples = [A1 * math.cos(w * t / 1000 + p1) + A2 * math.cos(w * t / 1000 + p2) for t in range(2000)]
print(round(abs(total), 5), round(max(samples), 4), A1 + A2, round(math.sqrt(A1 ** 2 + A2 ** 2), 5))
print(round(math.atan2(total.imag, total.real), 5))`, observed: '4.16513 4.1651 5.0 3.60555\n0.46402',
        explanation: 'Adding the complex amplitudes 3 and 2e^(1.2i) gives a length of 4.16513 and an angle of 0.46402 rad. The largest value of the sampled sum is 4.1651, the same number. The sum of the amplitudes, 5, would need both sinusoids to peak together, and √13 = 3.60555 would be right only if they were a quarter period apart.' },
      { id: 'eigen-rotation', label: 'Rotate the arrow, and check the eigenvectors', code: `import math
w = 2.0
M = [[0.0, w], [-w, 0.0]]          # the oscillator x'' = -w^2 x as d/dt of (x, v / w), times w
for lam, u in ((1j * w, [1.0, 1j]), (-1j * w, [1.0, -1j])):
    image = [M[0][0] * u[0] + M[0][1] * u[1], M[1][0] * u[0] + M[1][1] * u[1]]
    print(lam.imag, round(max(abs(image[0] - lam * u[0]), abs(image[1] - lam * u[1])), 9))
z = 1.0 + 0j                       # z = x - i v / w for a start at x = 1, v = 0
steps, quarter = 1000, math.pi / 2 / w
h = quarter / steps
x, v = 1.0, 0.0
for _ in range(steps):
    z = z * math.e ** (1j * w * h)
    xm, vm = x + v * h / 2, v - w * w * x * h / 2
    x, v = x + vm * h, v - w * w * xm * h
print(round(z.real, 6) + 0.0, round(z.imag, 6), round(abs(z), 6))
print(round(x, 5) + 0.0, round(-v / w, 5))`, observed: '2.0 0.0\n-2.0 0.0\n0.0 1.0 1.0\n0.0 1.0',
        explanation: 'The first two lines give the eigenvalue iω = 2i (printed as 2.0) and −2i for the vectors (1, i) and (1, −i), with a mismatch of 0: the matrix only scales them, by a complex factor. After a quarter period the rotating coordinate z has gone from 1 to i (real part 0, imaginary part 1, length still 1), and the numerical oscillator gives x = 0 and −v/ω = 1, which is the same point.' }
    ] },
    reflection: { question: 'Why is the amplitude of a cos ωt + b sin ωt the length of a − ib, and what does multiplying a complex amplitude by iω do to a sinusoid?', answer: 'The cosine and the sine are perpendicular components of one rotating arrow, so their combination has the arrow’s length, √(a² + b²), by Pythagoras. Multiplying by i turns the arrow a quarter turn and the factor ω scales it, so differentiating a sinusoid multiplies its amplitude by ω and moves its phase a quarter period ahead.' } }),

  mathBlock(de2.forced, 'Solve a forced oscillator: transient plus steady state', [
    'A wheel rolls over a washboard road, a speaker cone is driven by an alternating current, and a bridge is shaken by regular gusts: a damped oscillator x″ + 2γx′ + ω₀²x = F cos ωt is pushed by a sinusoid (F is the force per unit mass, in m/s²). After a start-up the motion settles into a steady oscillation at the drive frequency ω, not at ω₀. How big is it, and how far behind the drive?',
    'Take the steady motion as the real part of Ĉe^(iωt). Differentiation multiplies by iω, so the equation becomes (−ω² + 2iγω + ω₀²)Ĉ = F, and Ĉ = F/(ω₀² − ω² + 2iγω). The amplitude is |Ĉ|, and the motion lags the drive by δ = −arg Ĉ = atan2(2γω, ω₀² − ω²). The function atan2 keeps the quadrant, so that above ω₀ the lag passes a quarter turn. The program evaluates both for γ = 0.25, ω₀ = 2 and ω = 1.5: amplitude 0.52523 and lag 0.40489 rad.',
    'The steady motion cannot match an arbitrary start, so the general solution adds the free solution of the previous lessons with its two constants: x = x_p + e^(−γt)(A cos ω_d t + B sin ω_d t). The start fixes A and B: the free part must begin at x(0) − x_p(0) with velocity x′(0) − x_p′(0). In linear-algebra terms the solutions form an affine plane, one particular solution plus the two-dimensional space of free solutions, and the start picks the point. The program builds this solution for a start at rest and compares it with a fourth-order Runge–Kutta integration of the differential equation: they agree to six places at four times.',
    'The free part decays like e^(−γt), so after several multiples of 1/γ only the steady motion is left. The first experiment shows the leftover fraction e^(−γt) = 0.01832 after 16 s, and that a start exactly on the steady motion has no transient at all. The second experiment tabulates the response at five drive frequencies: a slow drive is followed almost in phase (lag 1.45°), the lag is exactly 90° at ω = ω₀ where the amplitude 1.0 is four times the static response 0.25, and a fast drive is almost opposed (lag 176.19°, amplitude 0.01663).'
  ], `import math

def steady(gamma, w0, F, w):
    c = F / (w0 * w0 - w * w + 2j * gamma * w)
    return abs(c), math.atan2(-c.imag, c.real)

def total(t, gamma, w0, F, w, x0, v0):
    c = F / (w0 * w0 - w * w + 2j * gamma * w)
    steady_x = (c * math.e ** (1j * w * t)).real
    h0 = x0 - c.real
    hv = v0 - (1j * w * c).real
    wd = math.sqrt(w0 * w0 - gamma * gamma)
    free = math.exp(-gamma * t) * (h0 * math.cos(wd * t) + (hv + gamma * h0) / wd * math.sin(wd * t))
    return steady_x + free

def rk4(gamma, w0, F, w, x0, v0, t_end, n):
    h = t_end / n
    def acc(t, x, v):
        return F * math.cos(w * t) - 2 * gamma * v - w0 * w0 * x
    t, x, v = 0.0, x0, v0
    for _ in range(n):
        k1x, k1v = v, acc(t, x, v)
        k2x, k2v = v + h / 2 * k1v, acc(t + h / 2, x + h / 2 * k1x, v + h / 2 * k1v)
        k3x, k3v = v + h / 2 * k2v, acc(t + h / 2, x + h / 2 * k2x, v + h / 2 * k2v)
        k4x, k4v = v + h * k3v, acc(t + h, x + h * k3x, v + h * k3v)
        x += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x)
        v += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
        t += h
    return x

gamma, w0, F, w = 0.25, 2.0, 1.0, 1.5
amp, lag = steady(gamma, w0, F, w)
print(round(amp, 5), round(lag, 5))
for t in (2.0, 6.0, 12.0, 24.0):
    print(t, round(total(t, gamma, w0, F, w, 0.0, 0.0), 6), round(rk4(gamma, w0, F, w, 0.0, 0.0, t, 4000), 6), round(amp * math.cos(w * t - lag), 6))`, '0.52523 0.40489\n2.0 -0.153522 -0.153522 -0.44873\n6.0 -0.409919 -0.409919 -0.35459\n12.0 0.167934 0.167934 0.163397\n24.0 -0.265663 -0.265663 -0.266971',
  ['A lightly damped system with ω₀ = 2 s⁻¹ is driven at ω = 3 s⁻¹. Compared with the drive, the steady motion is', ['Almost opposite: the lag is close to 180°', 'In phase with the drive', 'Exactly a quarter cycle behind'], 0,
    'The real part of the denominator, ω₀² − ω² = 4 − 9 = −5, is negative, so Ĉ lies close to the negative real axis and the lag atan2(2γω, −5) is just below 180° for small γ.'],
  { predict: 'Before running, compute the steady amplitude by hand for γ = 0.25, ω₀ = 2, ω = 1.5. At t = 2 s, do you expect the steady formula alone to match the full motion?',
    columns: ['Time t (s)', 'Full solution (m)', 'Runge–Kutta (m)', 'Steady only (m)'],
    rows: [['2', '−0.153522', '−0.153522', '−0.44873'], ['6', '−0.409919', '−0.409919', '−0.35459'], ['12', '0.167934', '0.167934', '0.163397'], ['24', '−0.265663', '−0.265663', '−0.266971']],
    subgoals: [
      { lines: [3, 5], label: 'Get the steady amplitude and lag from one complex division', note: 'The amplitude is the length and the lag minus the angle, found with atan2.' },
      { lines: [7, 14], label: 'Add the free solution that fits the start', note: 'The free part begins at the difference between the start and the steady motion.' },
      { lines: [16, 29], label: 'Integrate the equation numerically', note: 'Four slopes per step: an independent check that does not use the formula.' },
      { lines: [31, 35], label: 'Compare full, numerical and steady-only motion', note: 'The first two agree always; the third joins them as the transient dies.' }
    ],
    mistakes: { 1: 'In phase needs ω below ω₀, where ω₀² − ω² is positive. At ω = 3 the drive is faster than the natural frequency and the real part is −5, so the motion is pushed the other way.', 2: 'A lag of exactly a quarter cycle (90°) happens only at ω = ω₀, where the real part ω₀² − ω² vanishes. At 3 s⁻¹ it is −5.' },
    experiment: { prompt: 'Each program tests a prediction of the steady-state formula. Before running, predict how long the transient lasts and how the response changes from a slow drive to a fast one.', inputs: [
      { id: 'transient-fraction', label: 'Measure how fast the transient dies', code: `import math
gamma, w0, F, w = 0.25, 2.0, 1.0, 1.5
c = F / (w0 * w0 - w * w + 2j * gamma * w)
for t in (0.0, 4.0, 8.0, 16.0):
    print(t, round(math.exp(-gamma * t), 5), round(abs(c), 5))
x0, v0 = c.real, (1j * w * c).real
print(round(x0, 5), round(v0, 5))`, observed: '0.0 1.0 0.52523\n4.0 0.36788 0.52523\n8.0 0.13534 0.52523\n16.0 0.01832 0.52523\n0.48276 0.31034',
        explanation: 'The transient is multiplied by e^(−γt): 37% of it is left after 4 s, 13.5% after 8 s and 1.8% after 16 s, while the steady amplitude 0.52523 does not change. The last line gives the steady position and velocity at t = 0, 0.48276 m and 0.31034 m/s. A start there makes the free part zero, so the motion is the steady oscillation from the first instant.' },
      { id: 'five-frequencies', label: 'Tabulate the response at five drive frequencies', code: `import math
gamma, w0 = 0.25, 2.0
for w in (0.2, 1.0, 2.0, 3.0, 8.0):
    c = 1.0 / (w0 * w0 - w * w + 2j * gamma * w)
    print(w, round(abs(c), 5), round(math.degrees(math.atan2(-c.imag, c.real)), 2))`, observed: '0.2 0.25244 1.45\n1.0 0.3288 9.46\n2.0 1.0 90.0\n3.0 0.19157 163.3\n8.0 0.01663 176.19',
        explanation: 'The columns are ω, the amplitude for F = 1, and the lag in degrees, for γ = 0.25 and ω₀ = 2. At ω = 0.2 the amplitude 0.25244 is almost the static value F/ω₀² = 0.25 and the lag is 1.45°. At ω = ω₀ the amplitude is 1.0 and the lag exactly 90°. At ω = 8 the lag is 176.19° and the amplitude 0.01663: the mass cannot keep up and moves almost opposite to the force.' }
    ] },
    reflection: { question: 'Why is the long-time motion at the drive frequency and not at the natural frequency?', answer: 'Every free solution carries the factor e^(−γt) and dies out whatever the start, and what remains is the particular solution, which the drive forces to have its own frequency. The natural frequency survives only in the transient and in the size and lag of the response.' } }),

  mathBlock(de2.resonance, 'Read resonance from the amplitude and phase curves', [
    'A radio dial, a child on a swing and a singer shattering a wine glass show the same effect: the response to a steady drive depends sharply on its frequency. Push at the right rate and a small force builds a large swing; push at the wrong rate and little happens. Where is the peak, how tall is it, and how narrow?',
    'The steady amplitude is |Ĉ| = F/√((ω₀² − ω²)² + 4γ²ω²). The first term vanishes at ω = ω₀, but the maximum is where the whole denominator is smallest, which is slightly lower: setting the derivative of the denominator’s square with respect to ω² to zero gives ω_r² = ω₀² − 2γ² and a peak height F/(2γ√(ω₀² − γ²)). Three different frequencies appear: the natural frequency ω₀, the ringing frequency ω_d = √(ω₀² − γ²) of the free decay, and the peak frequency ω_r = √(ω₀² − 2γ²). For γ = 0.3 and ω₀ = 2 they are 2, 1.97737 and 1.95448, and the scan in the program finds the peak at 1.954 with amplitude 0.84287.',
    'The phase passes through exactly 90° at ω = ω₀ for every damping, because the real part of the denominator is zero there and Ĉ = F/(2iγω₀) is purely imaginary. The amplitude at ω₀ is F/(2γω₀) = 0.83333, which is the static response F/ω₀² = 0.25 times the quality factor Q = ω₀/(2γ) = 3.3333. The half-power points, where the amplitude has fallen to 1/√2 of its peak, lie at 1.623 and 2.237 rad/s, a width of 0.614, close to 2γ = 0.6. The bandwidth is about 2γ = ω₀/Q, so a resonance of high Q is tall and narrow.',
    'With no damping at all there is no steady state at ω = ω₀. The solution from rest is x = F t sin(ω₀t)/(2ω₀), whose envelope grows in proportion to t without limit: it is the limit of the beating solution (F/(ω₀² − ω²))(cos ωt − cos ω₀t) as ω tends to ω₀. The first experiment compares both with a Runge–Kutta integration. Real systems stop growing because damping, nonlinearity or breakage take over, which is why the same arithmetic describes a swing and a failing bridge.'
  ], `import math

def amplitude(w, gamma, w0, F=1.0):
    return F / math.sqrt((w0 * w0 - w * w) ** 2 + 4 * gamma * gamma * w * w)

gamma, w0 = 0.3, 2.0
best_w, best_a = 0.0, 0.0
for i in range(1, 4001):
    w = i * 0.001
    a = amplitude(w, gamma, w0)
    if a > best_a:
        best_w, best_a = w, a
w_r = math.sqrt(w0 * w0 - 2 * gamma * gamma)
a_r = 1.0 / (2 * gamma * math.sqrt(w0 * w0 - gamma * gamma))
print(round(best_w, 3), round(best_a, 5))
print(round(w_r, 5), round(a_r, 5), round(math.sqrt(w0 * w0 - gamma * gamma), 5), w0)
print(round(w0 / (2 * gamma), 4), round(amplitude(w0, gamma, w0), 5), round(1 / (2 * gamma * w0), 5))
half = best_a / math.sqrt(2)
inside = [i * 0.001 for i in range(1, 4001) if amplitude(i * 0.001, gamma, w0) >= half]
print(round(inside[0], 3), round(inside[-1], 3), round(inside[-1] - inside[0], 3), 2 * gamma)`, '1.954 0.84287\n1.95448 0.84287 1.97737 2.0\n3.3333 0.83333 0.83333\n1.623 2.237 0.614 0.6',
  ['A system has ω₀ = 2 s⁻¹ and γ = 0.3 s⁻¹. At which drive frequency is the steady amplitude largest?', ['At √(ω₀² − 2γ²) = 1.954 s⁻¹, slightly below ω₀', 'Exactly at ω₀ = 2 s⁻¹', 'At the ringing frequency √(ω₀² − γ²) = 1.977 s⁻¹'], 0,
    'Minimising (ω₀² − ω²)² + 4γ²ω² gives ω² = ω₀² − 2γ² = 3.82, so ω = 1.954. The phase is 90° at ω₀, but the amplitude has already passed its maximum there.'],
  { predict: 'Before running, compute the peak frequency and height from the formulas for γ = 0.3, ω₀ = 2. Will the scan on a grid of 0.001 find the same?',
    columns: ['Quantity', 'Formula', 'Value (γ = 0.3, ω₀ = 2)'],
    rows: [['Natural frequency', 'ω₀', '2'], ['Ringing frequency', '√(ω₀² − γ²)', '1.97737'], ['Peak frequency', '√(ω₀² − 2γ²)', '1.95448'], ['Peak amplitude (F = 1)', 'F/(2γ√(ω₀² − γ²))', '0.84287'], ['Amplitude at ω₀', 'F/(2γω₀) = Q F/ω₀²', '0.83333']],
    subgoals: [
      { lines: [3, 4], label: 'Write the steady amplitude', note: 'The squared denominator is the sum of two squares: the stiffness gap and the damping term.' },
      { lines: [6, 12], label: 'Scan the frequency axis for the largest amplitude', note: 'A scan has to inspect every grid point before it knows the maximum.' },
      { lines: [13, 17], label: 'Compare the scan with the formulas', note: 'The three frequencies and the two heights differ in the third decimal.' },
      { lines: [18, 20], label: 'Find the half-power band', note: 'The frequencies where the amplitude is at least 1/√2 of the peak; their gap is the bandwidth.' }
    ],
    mistakes: { 1: 'At ω₀ the phase is 90°, but the amplitude has passed its maximum: the damping term 4γ²ω² grows with ω and pulls the minimum of the denominator to a lower frequency, √(ω₀² − 2γ²).', 2: 'The ringing frequency belongs to the free decay. The forced amplitude peaks lower, at ω_r, because the damping term grows with the drive frequency.' },
    experiment: { prompt: 'Each program tests a prediction. Before running, predict how the response of an undamped oscillator grows on resonance and whether a heavily damped oscillator still has a peak.', inputs: [
      { id: 'secular-growth', label: 'Drive an undamped oscillator on and near resonance', code: `import math
w0, F = 2.0, 1.0

def rk4(w, t_end, n):
    h = t_end / n
    def acc(t, x):
        return F * math.cos(w * t) - w0 * w0 * x
    t, x, v = 0.0, 0.0, 0.0
    for _ in range(n):
        k1x, k1v = v, acc(t, x)
        k2x, k2v = v + h / 2 * k1v, acc(t + h / 2, x + h / 2 * k1x)
        k3x, k3v = v + h / 2 * k2v, acc(t + h / 2, x + h / 2 * k2x)
        k4x, k4v = v + h * k3v, acc(t + h, x + h * k3x)
        x += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x)
        v += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
        t += h
    return x

for t in (3.0, 10.0, 30.0):
    exact = F * t * math.sin(w0 * t) / (2 * w0)
    print(t, round(rk4(w0, t, 6000), 5), round(exact, 5))
w, t = 1.8, 40.0
beat = F / (w0 * w0 - w * w) * (math.cos(w * t) - math.cos(w0 * t))
print(round(rk4(w, t, 12000), 5), round(beat, 5), round(2 * math.pi / abs(w0 - w), 3))`, observed: '3.0 -0.20956 -0.20956\n10.0 2.28236 2.28236\n30.0 -2.28608 -2.28608\n-1.12745 -1.12745 31.416',
        explanation: 'The columns are the time, the Runge–Kutta position and the formula F t sin(ω₀t)/(2ω₀), which agree to five places. The envelope F t/(2ω₀) grows linearly, 2.5 m at 10 s and 7.5 m at 30 s, and the printed values are that envelope times sin(2t). The last line drives slightly off resonance at ω = 1.8: the numerical position and the beating formula agree (−1.12745), and the beats repeat every 2π/|ω₀ − ω| = 31.416 s, so the amplitude swells and shrinks instead of growing without bound.' },
      { id: 'phase-and-no-peak', label: 'Check the phase and the damping that removes the peak', code: `import math
w0 = 2.0
for gamma in (0.05, 0.3, 1.0):
    out = []
    for w in (0.5 * w0, w0, 2 * w0):
        c = 1.0 / (w0 * w0 - w * w + 2j * gamma * w)
        out.append(round(math.degrees(math.atan2(-c.imag, c.real)), 2))
    print(gamma, out)
for gamma in (1.0, 1.4142, 2.0):
    values = [1.0 / math.sqrt((w0 * w0 - w * w) ** 2 + 4 * gamma * gamma * w * w) for w in (0.0, 0.5, 1.0, 1.5)]
    print(gamma, [round(v, 4) for v in values])`, observed: '0.05 [1.91, 90.0, 178.09]\n0.3 [11.31, 90.0, 168.69]\n1.0 [33.69, 90.0, 146.31]\n1.0 [0.25, 0.2577, 0.2774, 0.2879]\n1.4142 [0.25, 0.2495, 0.2425, 0.2179]\n2.0 [0.25, 0.2353, 0.2, 0.16]',
        explanation: 'The first three lines give the lag in degrees at ω = ω₀/2, ω₀ and 2ω₀ for three dampings: always 90° at ω₀, and the swing from near 0° to near 180° is sharper for smaller damping. The last three lines give the amplitude at ω = 0, 0.5, 1 and 1.5 for ω₀ = 2. For γ = 1 the amplitude still rises toward a peak at √(4 − 2) = 1.414. For γ = 1.4142 = ω₀/√2, where 2γ² = ω₀², it starts flat and then falls, and for γ = 2 it only falls. There is a peak only when ω₀² > 2γ².' }
    ] },
    reflection: { question: 'Why is the amplitude peak slightly below ω₀ while the phase is exactly 90° at ω₀?', answer: 'The phase depends on the ratio of the imaginary to the real part of the denominator, and reaches 90° where the real part vanishes, at ω₀ for every γ. The amplitude depends on the size of the whole denominator, whose imaginary part 2γω grows with ω, so the denominator is smallest a little below ω₀, at ω_r = √(ω₀² − 2γ²).' } }),

  mathBlock(de2.impulse, 'Build any response from the impulse response', [
    'Strike a bell with a hammer and it rings with a decaying tone set by the bell alone. Strike it twice, at different times and with different strengths, and the sound is the sum of two rings, each starting at its own blow and scaled by its own strength. A time-varying force is a sequence of tiny blows, which suggests one solution formula for every drive at once. What is the single ring?',
    'A unit kick, an impulse of one unit of momentum per unit mass, changes the velocity by 1 in an instant and leaves the position unchanged, so afterwards the system moves freely from x = 0, v = 1. That free solution is the impulse response h(t) = e^(−γt) sin(ω_d t)/ω_d. The program shows that h starts at zero with slope 1 (h(10⁻⁷) = 10⁻⁷) and satisfies the equation (residual 0). A kick of strength q at time s adds q·h(t − s) for t > s and nothing before: the response cannot begin before the cause.',
    'The equation is linear and does not change with time, so responses add. A force f(t) is a sum of kicks f(s)ds, which gives x(t) = ∫₀ᵗ h(t − s) f(s) ds, a convolution. The program evaluates it as a midpoint sum of 4000 strips for a force switched on at t = 0 and compares it with the closed-form step response (1/ω₀²)(1 − e^(−γt)(cos ω_d t + (γ/ω_d) sin ω_d t)): the two agree to six places, 0.297434 at t = 1, 0.15986 at t = 3 and 0.272921 at t = 8. Two kicks, +1 at 1 s and −0.5 at 3 s, are simply two shifted copies of h added together.',
    'Discretised, the convolution is a matrix product: x_i = Σ_j H_ij f_j with H_ij = h(t_i − t_j)Δt for i > j and 0 otherwise. The matrix is lower triangular because the effect cannot precede the cause, and constant along each diagonal because the system does not change with time. The first experiment builds it for six time steps and gets the same positions as a row sum of h samples. Systems of this kind leave the shape of e^(iωt) unchanged, which is why complex exponentials are the natural basis and the Fourier methods of the next tranche follow. The second experiment shows a pulse of width a and height 1/a approaching h as a shrinks, and the step response as the running integral of h.'
  ], `import math

gamma, w0 = 0.3, 2.0
wd = math.sqrt(w0 * w0 - gamma * gamma)

def h(t):
    return math.exp(-gamma * t) * math.sin(wd * t) / wd if t > 0 else 0.0

def step_exact(t):
    return (1 - math.exp(-gamma * t) * (math.cos(wd * t) + gamma / wd * math.sin(wd * t))) / (w0 * w0)

def convolve(force, t, n=4000):
    ds = t / n
    return sum(h(t - (i + 0.5) * ds) * force((i + 0.5) * ds) * ds for i in range(n))

for t in (1.0, 3.0, 8.0):
    print(t, round(convolve(lambda s: 1.0, t), 6), round(step_exact(t), 6))
def kicks(t):
    return sum(q * h(t - s) for s, q in ((1.0, 1.0), (3.0, -0.5)))
print([round(kicks(t), 5) for t in (0.5, 2.0, 4.0, 6.0)])`, '1.0 0.297434 0.297434\n3.0 0.15986 0.15986\n8.0 0.272921 0.272921\n[0.0, 0.34411, -0.24276, -0.01495]',
  ['A unit kick strikes the oscillator at t = 2 s. What displacement does that kick cause at t = 1 s?', ['None: the response cannot start before the kick', 'h(1), because the system rings from t = 0 anyway', 'h(−1), the response evaluated at negative time'], 0,
    'The response to a kick at s is h(t − s) for t > s and zero for t < s. At t = 1 the kick has not happened yet, so it has caused no displacement.'],
  { predict: 'Before running, decide the sign of the combined response to a kick of +1 at 1 s and a kick of −0.5 at 3 s, at t = 2 s and t = 4 s.',
    columns: ['Time t (s)', 'Response to +1 at 1 s and −0.5 at 3 s (m)'],
    rows: [['0.5', '0'], ['2', '0.34411'], ['4', '−0.24276'], ['6', '−0.01495']],
    subgoals: [
      { lines: [6, 7], label: 'Define the impulse response, zero before the kick', note: 'The test t > 0 makes the response causal.' },
      { lines: [9, 10], label: 'Write the closed-form step response for comparison', note: 'It is the response to a constant force switched on at t = 0.' },
      { lines: [12, 14], label: 'Add the responses to many small kicks', note: 'Each strip of the force is a kick of strength f(s)ds, delayed to s.' },
      { lines: [16, 17], label: 'Compare the convolution with the closed form', note: 'The two columns agree to six places.' },
      { lines: [18, 20], label: 'Add two shifted copies for two kicks', note: 'Strengths +1 and −0.5, at 1 s and 3 s.' }
    ],
    mistakes: { 1: 'The ringing starts at the kick, at 2 s, not at 0. The shifted response h(t − 2) is zero until t = 2.', 2: 'Evaluating h at a negative time would run the oscillation backward. A real response is zero before the kick, and in code that takes an explicit test t > s.' },
    experiment: { prompt: 'Each program tests a prediction. Before running, predict what the matrix of the convolution looks like and what a short pulse does as it narrows.', inputs: [
      { id: 'response-matrix', label: 'Check h and build the response matrix', code: `import math
gamma, w0 = 0.3, 2.0
wd = math.sqrt(w0 * w0 - gamma * gamma)

def h(t):
    return math.exp(-gamma * t) * math.sin(wd * t) / wd if t > 0 else 0.0

t, d = 1.7, 1e-4
second = (h(t + d) - 2 * h(t) + h(t - d)) / (d * d)
first = (h(t + d) - h(t - d)) / (2 * d)
print(round(abs(second + 2 * gamma * first + w0 * w0 * h(t)), 4), round(h(1e-7), 7), round((h(1e-4) - h(0.0)) / 1e-4, 4))
n, dt = 6, 0.5
H = [[h((i - j) * dt) * dt if i > j else 0.0 for j in range(n)] for i in range(n)]
f = [1.0] * n
x = [sum(H[i][j] * f[j] for j in range(n)) for i in range(n)]
print([round(v, 4) for v in x])
print([round(sum((h((i - j) * dt) * dt for j in range(i)), 0.0), 4) for i in range(n)])`, observed: '0.0 1e-07 1.0\n[0.0, 0.1818, 0.3538, 0.382, 0.2812, 0.1649]\n[0.0, 0.1818, 0.3538, 0.382, 0.2812, 0.1649]',
        explanation: 'The first line shows that h solves the equation (residual 0), starts at 0 (h(10⁻⁷) = 10⁻⁷) and has slope 1 at the start: the kick sets x = 0 and v = 1. The next two lines give the step response at six times as the lower-triangular matrix H applied to a vector of ones and as a row sum of h samples. They are the same numbers, and the first is 0 because the force has had no time to act.' },
      { id: 'kick-limit', label: 'Narrow a pulse towards a kick, and integrate h', code: `import math
gamma, w0 = 0.3, 2.0
wd = math.sqrt(w0 * w0 - gamma * gamma)

def h(t):
    return math.exp(-gamma * t) * math.sin(wd * t) / wd if t > 0 else 0.0

def pulse(t, a, n=400):
    ds = a / n
    return sum(h(t - (i + 0.5) * ds) / a * ds for i in range(n) if t > (i + 0.5) * ds)

for a in (1.0, 0.2, 0.02):
    print(a, round(pulse(5.0, a), 6), round(h(5.0), 6))
total, ds = 0.0, 0.001
for i in range(5000):
    total += h((i + 0.5) * ds) * ds
exact = (1 - math.exp(-gamma * 5) * (math.cos(wd * 5) + gamma / wd * math.sin(wd * 5))) / (w0 * w0)
print(round(total, 6), round(exact, 6))`, observed: '1.0 0.060934 -0.050306\n0.2 -0.029967 -0.050306\n0.02 -0.048439 -0.050306\n0.303705 0.303705',
        explanation: 'The columns are the pulse width a, the response at t = 5 s to a pulse of unit area, and h(5). As the pulse narrows the response approaches h(5) = −0.050306: it is −0.029967 at a = 0.2 and −0.048439 at a = 0.02. The last line shows that the integral of h over five seconds, 0.303705, equals the step response at 5 s from the closed form, so the step response is the running integral of the impulse response.' }
    ] },
    reflection: { question: 'Why is the matrix of a causal system that does not change with time lower triangular and constant along its diagonals?', answer: 'The response at time t_i cannot depend on forces after t_i, so every entry with j > i is zero: lower triangular. The system does not change with time, so the response at t_i to a kick at t_j depends only on the delay t_i − t_j, and entries with the same i − j are equal: constant along each diagonal.' } })
]

export const dePractice2 = {
  [de2.char]: 'math-book-de-overdamped-start', [de2.damping]: 'math-book-de-underdamped-position',
  [de2.complex]: 'math-book-de-phasor-sum', [de2.forced]: 'math-book-de-steady-state',
  [de2.resonance]: 'math-book-de-resonance-peak', [de2.impulse]: 'math-book-de-kick-response'
}

const reading = {
  [de2.char]: { heading: 'Solve a second-order linear equation with the characteristic equation', prose: ['Substituting x = e^(rt) into x″ + bx′ + kx = 0 gives the characteristic equation r² + br + k = 0. Two distinct roots give the general solution Ae^(r₁t) + Be^(r₂t), a repeated root gives (A + Bt)e^(rt), and A and B are fixed by x(0) and x′(0): the solutions form a two-dimensional space.', 'In the state picture (x, v) the roots are the eigenvalues of the matrix [[0, 1], [−k, −b]] and (1, r) are the eigenvectors. The determinant of the starting system is the Wronskian, which vanishes for a repeated root.'],
    prompt: 'Solve x″ + 7x′ + 12x = 0 with x(0) = 2 and x′(0) = −1.',
    answer: 'The roots of r² + 7r + 12 = (r + 3)(r + 4) are −3 and −4, so x = Ae^(−3t) + Be^(−4t). The conditions A + B = 2 and −3A − 4B = −1 give B = −5 and A = 7, so x = 7e^(−3t) − 5e^(−4t). Check: x′(0) = −21 + 20 = −1.',
    source: ocw('second-order linear equations with constant coefficients') },
  [de2.damping]: { heading: 'Classify damping: overdamped, critical and underdamped', prose: ['The roots of r² + 2γr + ω₀² = 0 are −γ ± √(γ² − ω₀²). With γ > ω₀ the motion is a sum of two decaying exponentials (overdamped), with γ = ω₀ it is (x₀ + (v₀ + γx₀)t)e^(−γt) (critical), and with γ < ω₀ it is e^(−γt) times a sinusoid at ω_d = √(ω₀² − γ²) (underdamped).', 'The envelope of the underdamped motion is e^(−γt), successive peaks shrink by e^(−γT_d), and Q = ω₀/(2γ). Critical damping is the fastest decay without overshoot, and the best damping for a finite tolerance is slightly lower.'],
    prompt: 'A system has ω₀ = 5 s⁻¹. Classify γ = 3, 5 and 8 s⁻¹ and give the ringing frequency of the first.',
    answer: 'γ = 3 is below 5, so it is underdamped with ω_d = √(25 − 9) = 4 s⁻¹. γ = 5 is critical, with the double root −5. γ = 8 is overdamped with the roots −8 ± √39, about −1.76 and −14.2 s⁻¹.',
    source: ocw('damped oscillations, over-, critical and underdamping') },
  [de2.complex]: { heading: 'Solve oscillations with complex exponentials', prose: ['Euler’s formula e^(iθ) = cos θ + i sin θ gives a cos ωt + b sin ωt = Re[(a − ib)e^(iωt)]. The complex amplitude Ĉ = a − ib has length equal to the amplitude and angle equal to the phase, differentiation multiplies it by iω, and sinusoids of the same frequency add by adding their complex amplitudes.', 'The oscillator’s state (x, v/ω) moves by a rotation generator with eigenvalues ±iω and eigenvectors (1, ±i), so z = x − iv/ω satisfies z′ = iωz.'],
    prompt: 'Write 5 cos 3t − 12 sin 3t as a single cosine, and give the amplitude of its derivative.',
    answer: 'The complex amplitude is 5 + 12i, so the amplitude is 13 and the phase is atan2(12, 5) = 1.176 rad: 13 cos(3t + 1.176). The derivative multiplies the amplitude by 3 and turns the phase a quarter: 39 cos(3t + 1.176 + π/2) = −39 sin(3t + 1.176).',
    source: ocw('complex numbers and complex exponentials, sinusoidal response') },
  [de2.forced]: { heading: 'Solve a forced oscillator: transient plus steady state', prose: ['For x″ + 2γx′ + ω₀²x = F cos ωt the steady motion is Re(Ĉe^(iωt)) with Ĉ = F/(ω₀² − ω² + 2iγω): amplitude |Ĉ| and lag atan2(2γω, ω₀² − ω²). The full solution adds a free solution that decays as e^(−γt) and carries the two constants that fit the start.', 'The solutions form an affine plane: one particular solution plus the two-dimensional space of free solutions.'],
    prompt: 'For x″ + 2x′ + 5x = 10 cos 3t, find the steady amplitude and the lag.',
    answer: 'Here γ = 1, ω₀² = 5, ω = 3 and F = 10, so Ĉ = 10/(5 − 9 + 6i) = 10/(−4 + 6i). The amplitude is 10/√52 = 1.387 and the lag is atan2(6, −4) = 2.159 rad (123.7°), past a quarter turn because ω = 3 is above ω₀ = √5 = 2.236.',
    source: ocw('forced oscillations, steady-state and transient response') },
  [de2.resonance]: { heading: 'Read resonance from the amplitude and phase curves', prose: ['The steady amplitude F/√((ω₀² − ω²)² + 4γ²ω²) peaks at ω_r = √(ω₀² − 2γ²) with height F/(2γ√(ω₀² − γ²)). The phase is 90° at ω₀ for every γ. For light damping the peak is Q = ω₀/(2γ) times the static response and the half-power bandwidth is about 2γ.', 'An undamped system driven at ω₀ has the response F t sin(ω₀t)/(2ω₀), growing in proportion to t.'],
    prompt: 'A resonance has Q = 20 at ω₀ = 400 rad/s. Estimate γ, the bandwidth, and the amplitude at ω₀ relative to the static response.',
    answer: 'Q = ω₀/(2γ) gives γ = 400/40 = 10 s⁻¹. The half-power bandwidth is about 2γ = 20 rad/s. The amplitude at ω₀ is Q = 20 times the static response F/ω₀². The peak sits at √(160000 − 200) = 399.75 rad/s, essentially ω₀.',
    source: ocw('resonance, quality factor and bandwidth') },
  [de2.impulse]: { heading: 'Build any response from the impulse response', prose: ['The impulse response h(t) = e^(−γt) sin(ω_d t)/ω_d is the free motion from x = 0, v = 1. A kick of strength q at time s contributes q·h(t − s) for t > s, so a force f gives the convolution x(t) = ∫₀ᵗ h(t − s) f(s) ds, and the step response is the running integral of h.', 'Discretised, the convolution is a lower-triangular matrix whose entries depend only on the difference of the indices.'],
    prompt: 'An oscillator has h(t) = e^(−t) sin(2t)/2. Find the displacement at t = 3 s caused by a unit kick at s = 1 s and a kick of strength 2 at s = 2 s.',
    answer: 'The sum is h(2) + 2h(1) = e^(−2) sin(4)/2 + 2·e^(−1) sin(2)/2 = −0.0512 + 0.3345 = 0.2833 m. The kick at s = 2 is only one second old, so it is still near the first peak of h.',
    source: ocw('unit impulse response and convolution') }
}

const notes = {
  [de2.char]: {
    key: 'Try x = e^(rt) in x″ + bx′ + kx = 0 to get the **characteristic equation** r² + br + k = 0. Two distinct roots give the general solution Ae^(r₁t) + Be^(r₂t), a repeated root gives (A + Bt)e^(rt), and the start (x(0), x′(0)) fixes A and B.',
    terms: [['characteristic equation', 'the quadratic r² + br + k = 0 that an exponential solution e^(rt) must satisfy'], ['general solution', 'a two-constant family that contains every solution'], ['Wronskian', 'the determinant of two solutions and their derivatives; nonzero means they are independent']],
    pitfall: 'Using the coefficients b and k as the rates. The rates are the roots; b and k are minus their sum and their product.',
    contrast: {
      bad: 'r1, r2 = -b, -k   # coefficients taken as rates',
      fixed: 'r1, r2 = roots(b, k)   # the two roots of r*r + b*r + k',
      why: 'For x″ + 3x′ + 2x = 0 the rates are −1 and −2, not −3 and −2. The coefficients are the negative sum 3 = −(r₁ + r₂) and the product 2 = r₁r₂.'
    },
    sources: ['`mit-8.01sc` (damped oscillations; wishlist, not yet inspected)', 'MIT 18.03 (second-order constant-coefficient equations; wishlist, not yet inspected)']
  },
  [de2.damping]: {
    key: 'The roots of r² + 2γr + ω₀² are −γ ± √(γ² − ω₀²). **Overdamped** (γ > ω₀): two real decays. **Critical** (γ = ω₀): (x₀ + (v₀ + γx₀)t)e^(−γt). **Underdamped** (γ < ω₀): e^(−γt) times a sinusoid at ω_d = √(ω₀² − γ²), with Q = ω₀/(2γ).',
    terms: [['damping rate γ', 'b/(2m); the envelope of the motion falls as e^(−γt)'], ['quality factor Q', 'ω₀/(2γ), the radians of oscillation during one e-folding time of the energy'], ['log decrement', 'the natural log of the ratio of successive peaks, equal to γT_d']],
    pitfall: 'Using ω₀ for the ringing frequency and e^(−2γt) for the envelope. The ringing frequency is √(ω₀² − γ²), and the amplitude falls as e^(−γt), where 2γ is the coefficient of x′.',
    contrast: {
      bad: 'x = math.exp(-gamma * t) * math.cos(w0 * t)   # undamped frequency, no sine term',
      fixed: 'x = math.exp(-gamma * t) * (math.cos(wd * t) + gamma / wd * math.sin(wd * t))',
      why: 'The oscillation runs at the damped frequency ω_d, and the sine term makes the velocity zero at t = 0. Without it the slope at the start is −γ, not 0.'
    },
    sources: ['`mit-8.01sc` (damped oscillations; wishlist, not yet inspected)', 'MIT 18.03 (second-order equations, damping; wishlist, not yet inspected)']
  },
  [de2.complex]: {
    key: 'Euler’s formula e^(iθ) = cos θ + i sin θ gives a cos ωt + b sin ωt = Re[Ĉe^(iωt)] with **complex amplitude** Ĉ = a − ib. Its length is the amplitude, its angle is the phase, d/dt multiplies it by iω, and sinusoids of one frequency add by adding complex amplitudes.',
    terms: [['complex amplitude', 'the fixed complex number Ĉ whose length is the amplitude and whose angle is the phase'], ['phasor', 'the arrow Ĉe^(iωt) that turns at angular speed ω, whose real part is the signal'], ['eigenvector of the rotation', 'the pair (1, ±i), which the oscillator matrix only scales, by ±iω']],
    pitfall: 'Adding the amplitudes of sinusoids that have different phases. The amplitudes add as arrows, so the result is |Ĉ₁ + Ĉ₂|, between |A₁ − A₂| and A₁ + A₂.',
    contrast: {
      bad: 'amplitude = A1 + A2   # assumes both peak together',
      fixed: 'amplitude = abs(A1 * math.e ** (1j * p1) + A2 * math.e ** (1j * p2))',
      why: 'Two sinusoids peak together only if their phases are equal. With a 1.2 rad difference, 3 and 2 combine to 4.165, not 5.'
    },
    sources: ['`mit-8.02` (AC circuits and phasors; wishlist, not yet inspected)', 'MIT 18.03 (complex exponentials; wishlist, not yet inspected)']
  },
  [de2.forced]: {
    key: 'The **steady state** of x″ + 2γx′ + ω₀²x = F cos ωt is Re(Ĉe^(iωt)) with Ĉ = F/(ω₀² − ω² + 2iγω): amplitude |Ĉ|, lag atan2(2γω, ω₀² − ω²). The full motion adds the **transient**, a free solution decaying as e^(−γt) that fits the start.',
    terms: [['steady state', 'the part of the motion that stays after the transient has died, at the drive frequency'], ['transient', 'the free solution carrying the constants that fit the start; it decays as e^(−γt)'], ['phase lag', 'how far behind the drive the motion is: near 0° for a slow drive, 90° at ω₀, near 180° for a fast drive']],
    pitfall: 'Computing the lag with atan instead of atan2. Above resonance the real part of the denominator is negative, and atan returns a small negative angle where the true lag is close to 180°.',
    contrast: {
      bad: 'lag = math.atan(2 * gamma * w / (w0 * w0 - w * w))   # wrong quadrant above resonance',
      fixed: 'lag = math.atan2(2 * gamma * w, w0 * w0 - w * w)',
      why: 'For ω above ω₀ the denominator ω₀² − ω² is negative. atan sees only the ratio and cannot tell which quadrant it came from, so it gives −10° where the true lag is 170°.'
    },
    sources: ['`mit-8.02` (driven RLC circuits; wishlist, not yet inspected)', 'MIT 18.03 (sinusoidal driving; wishlist, not yet inspected)']
  },
  [de2.resonance]: {
    key: '**Resonance**: the steady amplitude F/√((ω₀² − ω²)² + 4γ²ω²) peaks at ω_r = √(ω₀² − 2γ²) with height F/(2γ√(ω₀² − γ²)). The lag is 90° at ω₀. For light damping the peak is Q = ω₀/(2γ) times the static response and the half-power bandwidth is about 2γ.',
    terms: [['resonance peak', 'the maximum of the steady amplitude as the drive frequency changes'], ['half-power points', 'the frequencies where the amplitude is 1/√2 of its peak; their gap is the bandwidth'], ['secular growth', 'amplitude growing in proportion to t, as for an undamped system driven at ω₀']],
    pitfall: 'Treating ω₀, the ringing frequency and the amplitude peak as one number. They agree to first order in γ and differ at second order, which matters when Q is small: for Q = 3.3 they are 2, 1.977 and 1.954.',
    contrast: {
      bad: 'peak = 1 / (2 * gamma * w0)   # the amplitude at w0, taken as the maximum',
      fixed: 'peak = 1 / (2 * gamma * math.sqrt(w0 * w0 - gamma * gamma))',
      why: 'The first is the amplitude at ω₀, 0.83333, and the second is the true maximum, 0.84287. The gap is 1.1% here and grows as Q falls.'
    },
    sources: ['`mit-8.03sc` (driven oscillations and resonance; wishlist, not yet inspected)', 'MIT 18.03 (resonance; wishlist, not yet inspected)']
  },
  [de2.impulse]: {
    key: 'The **impulse response** h(t) = e^(−γt) sin(ω_d t)/ω_d is the free motion from x = 0, v = 1. A kick of strength q at time s adds q·h(t − s) for t > s, so a force f gives the **convolution** x(t) = ∫ h(t − s) f(s) ds, and the step response is the running integral of h.',
    terms: [['impulse response', 'the response to a unit kick, the free motion from x = 0 and v = 1'], ['convolution', 'the integral ∫h(t − s) f(s) ds that adds shifted copies of h weighted by the force'], ['causality', 'no response before the cause; after discretising it is a lower-triangular matrix']],
    pitfall: 'Evaluating h for kicks that have not happened yet. For s > t the response must be 0, not the formula at a negative argument; in a list, a negative index silently wraps to the end.',
    contrast: {
      bad: 'x = sum(q * h(t - s) for s, q in kicks)   # includes kicks after t',
      fixed: 'x = sum(q * h(t - s) for s, q in kicks if s < t)',
      why: 'The formula e^(−γτ) sin(ω_d τ)/ω_d does not vanish for negative τ, so an unguarded sum adds a displacement from kicks that have not yet happened.'
    },
    sources: ['`mit-8.01sc` (impulse and momentum; wishlist, not yet inspected)', 'MIT 18.03 (unit impulse response, convolution; wishlist, not yet inspected)']
  }
}

const guides = {
  'python-char-branch': {
    heading: 'Choose a branch by the sign of the discriminant', label: 'See how if, elif and else pick one of three cases', lesson: 'conditionals-branches', objective: de2.char,
    goal: 'Use if, elif and else to pick exactly one of three cases from the sign of b² − 4k, and see why the equal case needs its own branch.',
    prose: ['An if, elif and else chain tests its conditions in order and runs only the first branch whose test is true, so the three cases (positive, zero, negative) each get exactly one branch.', 'The middle test d == 0 is easy to forget. Without it the repeated-root case falls into else and is reported as complex roots.'],
    example: { code: `def kind(b, k):
    d = b * b - 4 * k
    if d > 0:
        return "two real roots"
    elif d == 0:
        return "one repeated root"
    return "complex roots"

for b, k in ((3, 2), (2, 1), (1, 2)):
    print(b, k, b * b - 4 * k, kind(b, k))`, observed: '3 2 1 two real roots\n2 1 0 one repeated root\n1 2 -7 complex roots' },
    prompt: 'Predict the three lines. Which pair of coefficients gives the repeated root?',
    answer: 'b = 2, k = 1: the discriminant 4 − 4 is 0, so the equal-root branch runs. The first pair has discriminant 1 (two real roots) and the third −7 (complex roots).',
    trace: { columns: ['b', 'k', 'b² − 4k', 'Branch taken'], rows: [['3', '2', '1', 'if: two real roots'], ['2', '1', '0', 'elif: one repeated root'], ['1', '2', '−7', 'else: complex roots']] },
    practice: dePractice2[de2.char]
  },
  'python-damp-filter': {
    heading: 'Keep only the samples outside a band', label: 'See how a list comprehension with if keeps matching items', lesson: 'loops-filter', objective: de2.damping,
    goal: 'Read [item for item in items if test] as a filter, and take the last kept sample as the settling time.',
    prose: ['A list comprehension with an if keeps only the items for which the test is true. Here each item is a time and a position, and the test keeps the samples whose size is above 0.05.', 'The last kept sample, not the number of kept samples, gives the settling time, because a motion can leave the band, re-enter it, and leave again.'],
    example: { code: `import math
gamma, w0 = 1.5, 3.0
wd = math.sqrt(w0 * w0 - gamma * gamma)
samples = []
for i in range(41):
    t = i * 0.25
    samples.append((t, math.exp(-gamma * t) * (math.cos(wd * t) + gamma / wd * math.sin(wd * t))))
outside = [(t, x) for t, x in samples if abs(x) > 0.05]
print(len(outside), outside[-1][0], round(outside[-1][1], 4))`, observed: '8 1.75 -0.0532' },
    prompt: 'Predict the line. How many samples are kept, and at what time is the last kept sample?',
    answer: 'Eight samples pass, from t = 0 to t = 1.75 s, and the last one is −0.0532 at 1.75 s. At 2.0 s the motion is at −0.0023 and stays inside the band at every later sample.',
    trace: { columns: ['Time (s)', 'Position', 'Test |x| > 0.05'], rows: [['0.75', '0.0545', 'kept'], ['1.75', '−0.0532', 'kept (the last)'], ['2.0', '−0.0023', 'dropped'], ['2.5', '0.0258', 'dropped']] },
    practice: dePractice2[de2.damping]
  },
  'python-complex-value': {
    heading: 'Compute with complex numbers', label: 'See how 3 + 4j, .real, .imag and abs work', lesson: 'expressions-values', objective: de2.complex,
    goal: 'Write a complex literal, read its parts with .real and .imag, and use abs for its length.',
    prose: ['A number written with a j, such as 4j, is a complex number in Python, and 3 + 4j has real part 3 and imaginary part 4. The attributes .real and .imag read the parts, and abs gives the length √(3² + 4²).', 'Multiplying by 1j is a quarter turn: it swaps the parts, flips one sign, and leaves the length unchanged. Multiplying by the conjugate gives the squared length.'],
    example: { code: `z = 3 + 4j
print(z.real, z.imag, abs(z))
w = 1j * z
print(w.real, w.imag, abs(w))
print((z * z.conjugate()).real)`, observed: '3.0 4.0 5.0\n-4.0 3.0 5.0\n25.0' },
    prompt: 'Predict the three lines. Which quantity is the same before and after multiplying by 1j?',
    answer: 'The length stays 5.0: 1j × (3 + 4j) = −4 + 3j has parts −4 and 3. The last line is z times its conjugate, the squared length 3² + 4² = 25.',
    trace: { columns: ['Expression', 'Real part', 'Imaginary part'], rows: [['z', '3', '4'], ['1j * z', '−4', '3'], ['z * z.conjugate()', '25', '0']] },
    practice: dePractice2[de2.complex]
  },
  'python-forced-return': {
    heading: 'Return two values and unpack them', label: 'See how return a, b makes a pair that amp, lag = f() unpacks', lesson: 'functions-return', objective: de2.forced,
    goal: 'Read return abs(c), angle as returning a pair, and unpack it with amp, lag = steady(...).',
    prose: ['A return with two values separated by a comma returns a pair, a tuple. The caller can unpack it into two names in one line, or keep the pair and index it, with pair[0] for the first value.', 'The amplitude and the lag of a steady response belong together, so one function returns both.'],
    example: { code: `import math

def steady(gamma, w0, w):
    c = 1 / (w0 * w0 - w * w + 2j * gamma * w)
    return abs(c), math.atan2(-c.imag, c.real)

amp, lag = steady(0.25, 2.0, 1.5)
print(round(amp, 4), round(lag, 4))
pair = steady(0.25, 2.0, 1.5)
print(len(pair), round(pair[0], 4))`, observed: '0.5252 0.4049\n2 0.5252' },
    prompt: 'Predict the two lines. What does len(pair) report?',
    answer: 'The first line prints the amplitude 0.5252 and the lag 0.4049 rad. The pair holds two values, so len(pair) is 2, and pair[0] is the amplitude 0.5252 again.',
    trace: { columns: ['Name', 'Holds', 'Value'], rows: [['amp', 'first returned value', '0.5252'], ['lag', 'second returned value', '0.4049'], ['pair', 'both, as a tuple', 'length 2']] },
    practice: dePractice2[de2.forced]
  },
  'python-res-scan': {
    heading: 'Scan a list for its largest value', label: 'See how a scan keeps the best value and its index', lesson: 'py-search-scan', objective: de2.resonance,
    goal: 'Read a loop with enumerate that remembers the largest value and where it occurred, and count the items it inspected.',
    prose: ['A scan visits the items in order. To find the largest it keeps the best value so far and replaces it whenever a bigger one appears; enumerate supplies the index with each value.', 'A maximum is unknown until every item has been compared, so the scan always inspects the whole list, unlike a search for a particular value, which stops at the first match.'],
    example: { code: `amplitudes = [0.25, 0.33, 0.52, 0.84, 0.62, 0.19]
best, where, looked = 0.0, -1, 0
for index, value in enumerate(amplitudes):
    looked += 1
    if value > best:
        best, where = value, index
print(best, where, looked)`, observed: '0.84 3 6' },
    prompt: 'Predict the line. Which index holds the maximum, and how many items does the scan look at?',
    answer: 'It prints 0.84, index 3 and 6 items looked at. The index 3 is where the peak sits, and all six items were compared because the maximum cannot be known earlier.',
    trace: { columns: ['Index', 'Value', 'Best after this item'], rows: [['0', '0.25', '0.25'], ['1', '0.33', '0.33'], ['2', '0.52', '0.52'], ['3', '0.84', '0.84'], ['4', '0.62', '0.84'], ['5', '0.19', '0.84']] },
    practice: dePractice2[de2.resonance]
  },
  'python-imp-index': {
    heading: 'Index a list from the end without meaning to', label: 'See how a negative index wraps around to the end', lesson: 'lists-index', objective: de2.impulse,
    goal: 'Read h[i − j] as an index, and see that a negative result does not fail but silently counts from the end.',
    prose: ['An index counts from 0 at the front, and a negative index counts from the back, so h[-1] is the last item. That is convenient, and it is dangerous for h[i − j] when i < j: the index turns negative and the code reads a late sample instead of raising an error.', 'In a convolution, i − j < 0 means a cause that has not happened yet, and its contribution must be 0, so the code needs an explicit test.'],
    example: { code: `h = [0.0, 0.5, 0.8, 0.6, 0.2]
print(h[3 - 1], h[1 - 3], h[-2])
print(round(sum(h[3 - j] for j in range(4)), 3), round(sum(h[3 - j] for j in range(5)), 3))`, observed: '0.8 0.6 0.6\n1.9 2.1' },
    prompt: 'Predict both lines. What does h[1 − 3] return, and why does the second sum change when j runs up to 4?',
    answer: 'h[1 − 3] is h[−2], the second item from the end, 0.6: no error and not 0. In the second line j = 4 gives 3 − 4 = −1, which wraps to the last item 0.2, so the total jumps from 1.9 to 2.1.',
    trace: { columns: ['Expression', 'Index used', 'Value'], rows: [['h[3 - 1]', '2', '0.8'], ['h[1 - 3]', '−2, counted from the end', '0.6'], ['h[3 - 4] in the sum', '−1, counted from the end', '0.2']] },
    practice: dePractice2[de2.impulse]
  }
}

const starts = [
  ['Know the first-order lessons and 2 × 2 matrices. Here a second-order equation is solved with the roots of a quadratic.', 'python-char-branch'],
  ['Know the roots and the two-constant solution. Here the sign of the discriminant decides the shape of the motion, and a filter measures how long it takes to settle.', 'python-damp-filter'],
  ['Know Euler’s formula from the calculus tranche. Here complex numbers turn sinusoids into arithmetic.', 'python-complex-value'],
  ['Know complex amplitudes and the free solution. Here a drive is added, and the result comes back as a pair.', 'python-forced-return'],
  ['Know the steady-state formula. Here a scan finds where its amplitude peaks.', 'python-res-scan'],
  ['Know the free solutions and how a start fixes them. Here a force is built from kicks, and an index must not wrap.', 'python-imp-index']
]

export const de2Part = {
  blocks, reading, notes, guides, starts, figures: de2Figures
}
