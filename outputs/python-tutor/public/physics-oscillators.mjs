import { choice, practice } from './studio-defs.mjs'

// Oscillators (Physics P2a, 2026-12-10): the spring as a second-order ODE, damping regimes, driven response and resonance,
// and where the small-angle pendulum fails. The repeated-root derivation
// is also available in the Maths lab in the lesson and textbook.
const id = 'physics-oscillators'

export const damperTask = practice('physics-damper-choice', id, 'independent', 'Size a damper for a spring', {
  objective: 'physics-damped-motion', physicsWritten: true, format: 'integer-list', accepted: ['[5,80,1]'], solution: '[5, 80, 1]',
  prompt: 'A mass of 8 kg hangs on a spring of stiffness 200 N/m, and a damper adds a force −c·v. In order, give the undamped angular frequency ω₀ in rad/s, the damping coefficient c in kg/s that makes the motion critically damped, and the quality factor Q = mω₀/c when c = 40 kg/s. Enter the three whole numbers as a list.',
  reflection: 'Optional reasoning, saved with your draft. If you halved the damper to c = 20 kg/s, would the mass settle faster or slower than at 40, and would it overshoot?',
  category: 'damping-regime', hints: ['ω₀ comes from x″ = −(k/m)x, so ω₀² = k/m.', 'Critical damping is the case where the characteristic equation has a double root: c² = 4mk.', 'Use Q = mω₀/c with c = 40. A value of 1 is well on the underdamped side of the critical value.'],
  explanation: 'ω₀ = √(200/8) = 5 rad/s. Critical damping needs c² = 4mk = 4 × 8 × 200 = 6400, so c = 80 kg/s. At c = 40, Q = 8 × 5 / 40 = 1. That is half the critical damping, so a mass displaced and released from rest crosses equilibrium repeatedly with decreasing amplitude. With c = 20 the system is more lightly damped, overshoots more and takes longer to settle than at 40.'
})

export const oscillatorsUnit = {
  id, title: 'Oscillators: springs, damping, driving and the pendulum',
  intro: 'Treat the spring as a second-order differential equation, read amplitude and phase from the initial conditions, find which damping settles fastest, predict how a driven oscillator responds near resonance, and test where the small-angle pendulum stops being a spring.',
  before: 'Bring Hooke’s law and Newton’s second law (the Forces chapter), energy bookkeeping (the Conservation chapter), and exponentials and trigonometric functions with their derivatives (Maths for physics, exponentials and trigonometry). The Maths panels connect these tools to each prediction. In the damping lab, derive the second solution at a repeated root and try changing only the initial velocity.',
  practice: damperTask.id,
  parts: [
    {
      id: 'physics-shm-ode', title: 'Solve x″ = −ω²x and read the motion from two starting numbers',
      lesson: [
        'A 0.5 kg block sits on a spring of stiffness 200 N/m. You pull it 2 cm from rest position, then give it a push of 0.3 m/s along the spring. Predict the largest displacement it will ever reach, before running anything.',
        'Newton’s second law gives m x″ = −kx, so x″ = −(k/m)x = −400x. Any solution has to be a function whose second derivative is −400 times itself, and cos(20t) and sin(20t) both do it. Any combination x = a cos 20t + b sin 20t works too. Two starting numbers, x(0) = 0.02 and x′(0) = 0.3, fix a and b: a = 0.02 and b = 0.3/20 = 0.015. The amplitude is √(a² + b²) = 0.025 m, not the 0.02 m you pulled it to, because the push adds to the swing.',
        'The result has a surprise for the intuition that a bigger swing takes longer: the factor 20 inside the cosine depends only on k/m. Double both the starting displacement and the launch velocity and the motion is twice as large, with the same period of 2π/20 = 0.314 s.'
      ],
      prose: [
        'The equation x″ = −ω₀²x with ω₀² = k/m is linear and second-order, so its solutions form a two-dimensional vector space: add two solutions, or scale one, and you have another. Cos ω₀t and sin ω₀t are a basis for that space. Writing the solution as x = A cos(ω₀t + φ) is the same statement in polar form, with a = A cos φ and b = −A sin φ. The initial position and velocity pick one point in the space: A = √(x₀² + (v₀/ω₀)²) and for A > 0, φ = atan2(−v₀/ω₀, x₀). The minus-phase convention in Maths gives the opposite angle. Check that −Aω₀ sin φ gives the original velocity.',
        'Energy gives a check that needs no trigonometry. The total energy ½mv² + ½kx² is constant, so it equals ½kA² at the turning point where v = 0. For the block that is ½ × 200 × 0.025² = 0.0625 J, and the initial energy ½ × 0.5 × 0.3² + ½ × 200 × 0.02² = 0.0225 + 0.04 = 0.0625 J agrees. In the (x, v/ω₀) plane the motion is a circle of radius A traced at angular speed ω₀: the phase portrait of an oscillator is a closed curve, and one trip round it is one period.',
        'The period T = 2π√(m/k) contains the mass and the stiffness and never the amplitude. This is isochronism, and it is exact only because the restoring force is exactly linear in x. Doubling the mass lengthens T by √2, and quadrupling the stiffness halves it. Any real spring or pendulum departs from this a little at large amplitude, which the last part of this chapter measures.'
      ],
      math: ['m x″ = −kx  ⇒  x″ = −ω₀²x,   ω₀ = √(k/m),   T = 2π/ω₀', 'x = A cos(ω₀t + φ),   A = √(x₀² + (v₀/ω₀)²),   E = ½kA²'],
      worked: ['A 0.5 kg block on a 200 N/m spring starts at x = 0.02 m with velocity 0.3 m/s. Find ω₀, T, A and the maximum speed.', 'ω₀ = √(200/0.5) = 20 rad/s, so T = 2π/20 = 0.314 s. A = √(0.02² + (0.3/20)²) = √(0.0004 + 0.000225) = 0.025 m. The maximum speed is Aω₀ = 0.025 × 20 = 0.5 m/s.'],
      check: ['A block on a spring oscillates with amplitude 2 cm and period 0.40 s. It is pulled out to amplitude 4 cm instead. What is the new period?', ['0.80 s, because it travels twice as far', '0.40 s, because the period depends only on m and k', '0.20 s, because it moves faster'], 1, 'T = 2π√(m/k) contains no amplitude. Doubling the amplitude doubles the maximum speed, so the longer path is covered in the same time.'],
      mistakes: {
        0: 'The block travels twice as far, but its speed is also twice as large at every phase of the swing, so a full cycle takes the same time.',
        2: 'A larger swing means a larger speed, but also a longer path. The two effects cancel exactly for a force that is linear in x.'
      },
      teaching: {
        predict: 'Before running the code, predict whether a coarse time step (0.01 s) or a fine step (0.001 s) lands closer to the exact displacement at t = 0.25 s, and whether the period measured from three different amplitudes will change.',
        columns: ['Quantity', 'Value', 'Source'],
        rows: [['ω₀', '20 rad/s', '√(k/m)'], ['Period', '0.3142 s', '2π/ω₀'], ['Amplitude', '0.025 m', '√(x₀² + (v₀/ω₀)²)'], ['Total energy', '0.0625 J', '½kA²']],
        experiment: {
          prompt: 'Step the equation forward in a loop and compare with the closed-form solution, then measure the period from different amplitudes.',
          inputs: [
            { id: 'euler-vs-exact', label: 'Step x″ = −400x with two time steps; compare with the closed form at t = 0.25 s', code: `import math
m, k = 0.5, 200.0
x0, v0 = 0.02, 0.3
w = math.sqrt(k / m)
A = math.hypot(x0, v0 / w)
phi = math.atan2(-v0 / w, x0)
exact = A * math.cos(w * 0.25 + phi)
for dt in (0.01, 0.001):
    x, v = x0, v0
    for _ in range(round(0.25 / dt)):
        v += -k / m * x * dt
        x += v * dt
    print(dt, round(x, 5), round(exact, 5))`, observed: '0.01 -0.00666 -0.00871\n0.001 -0.00852 -0.00871', explanation: 'A smaller step moves the stepped answer toward the closed form, so the formula is the limit of the loop. The step loop is the tool when a formula is not available.' },
            { id: 'period-from-amplitude', label: 'Measure the period of the spring from amplitudes 0.01, 0.02 and 0.04 m', code: `import math
m, k = 0.5, 200.0

def measured_period(A, dt=0.0002):
    x, v, t = A, 0.0, 0.0
    crossings = []
    while len(crossings) < 2:
        a = -k / m * x
        x_new = x + v * dt + 0.5 * a * dt * dt
        a_new = -k / m * x_new
        v += 0.5 * (a + a_new) * dt
        if x > 0 >= x_new or x < 0 <= x_new:
            crossings.append(t + x / (x - x_new) * dt)
        x = x_new
        t += dt
    return 2 * (crossings[1] - crossings[0])

for A in (0.01, 0.02, 0.04):
    print(A, round(measured_period(A), 4))`, observed: '0.01 0.3142\n0.02 0.3142\n0.04 0.3142', explanation: 'The time between two zero crossings is half a period. All three amplitudes give 0.3142 s, which is 2π/20: the period does not depend on the amplitude.' }
          ]
        },
        reflection: { question: 'A spring-mass system has total energy 0.0625 J. What happens to the period if you add more energy by pulling it further?', answer: 'Nothing happens to the period. More energy means a larger amplitude, A = √(2E/k), and the period 2π√(m/k) is unchanged.' }
      },
      margin: { title: 'Hooke and the isochronous spring', text: 'Robert Hooke announced in 1676 the law that the force of a spring is proportional to its extension, in a coded anagram that he explained in 1678. Linear restoring force is exactly what makes the period independent of amplitude, the property that made springs and pendulums useful as clocks.', source: ['Hooke · De Potentia Restitutiva, 1678', 'https://en.wikipedia.org/wiki/Hooke%27s_law'] },
      source: ['OpenStax · University Physics Volume 1, Chapter 15, Oscillations', 'https://openstax.org/books/university-physics-volume-1/pages/15-introduction']
    },
    {
      id: 'physics-damped-motion', title: 'Find the damping that settles a system fastest',
      lesson: [
        'A 2 kg mass hangs on a spring of stiffness 50 N/m. Displace it by 1 m and release it from rest. Count the return as complete when it stays within 1 cm of equilibrium. A single fast crossing might hide a large swing on the other side.',
        'Predict before reading on. Choose a damper with c = 4, 10, 20 or 50 kg/s. Which meets the 1 cm target first? Which two take nearly the same time despite very different motion?',
        'At displacement x from equilibrium, the spring contributes −kx and the damper contributes −cx′. Divide the force balance by m and try a motion exp(rt). Cancelling the common exponential gives r² + (c/m)r + k/m = 0. Each root tells how a component of motion changes per second.',
        'At c = 20 the polynomial becomes (r + 5)². Release from rest gives x = (1 + 5t) exp(−5t) in metres. Check the initial slope by differentiating the product. It is zero. This motion stays inside the band after about 1.33 s, the earliest of the four.',
        'At c = 4 the mass swings across the band repeatedly and takes about 4.59 s to settle. At c = 50 the slow root is about −1.04 per second, so the mass creeps into the band at about 4.46 s. Change the initial velocity in the Maths lab to test whether critical damping rules out every crossing.'
      ],
      prose: [
        'Try x = e^(rt) in x″ + 2γx′ + ω₀²x = 0, where γ = c/(2m) and ω₀² = k/m. The characteristic equation r² + 2γr + ω₀² = 0 has roots r = −γ ± √(γ² − ω₀²). Three cases follow. If γ < ω₀ (underdamped) the roots are complex, −γ ± iω_d with ω_d = √(ω₀² − γ²), and x = e^(−γt)(a cos ω_d t + b sin ω_d t): an oscillation under an exponential envelope. If γ = ω₀ (critical) there is one double root and x = (a + bt)e^(−γt). If γ > ω₀ (overdamped) both roots are real and negative and x is a sum of two decaying exponentials.',
        'For light damping, Q = ω₀/(2γ) = mω₀/c is large. The amplitude envelope falls to 1/e after 1/γ seconds. Divide by the period 2π/ω_d to get ω_d/(2πγ) cycles, approximately Q/π. The envelope falls to exp(−π) after about Q cycles. These estimates require ω_d close to ω₀. At critical damping Q = 1/2 and there is no cycle to count.',
        'For the energy picture, the damper removes energy at the rate c·v², so E decays on the same exponential timescale as the envelope squared: E(t) ≈ E₀e^(−2γt) for light damping. The characteristic equation is the same algebra as the one you will meet for series RLC circuits, with L in place of m, R for c and 1/C for k. That correspondence is why the same four pictures, ring, critical, overdamped and the envelope, appear in electronics.'
      ],
      math: ['x″ + 2γx′ + ω₀²x = 0,   γ = c/(2m),   r = −γ ± √(γ² − ω₀²)', 'Critical: c = 2√(mk).   Q = ω₀/(2γ) = mω₀/c.   Light damping: ω_d = √(ω₀² − γ²), fraction of energy lost per cycle ≈ 2π/Q'],
      worked: ['A 2 kg mass on a 50 N/m spring has damping c = 4 kg/s. Find ω₀, γ, Q and ω_d, and say which regime it is in.', 'ω₀ = √(50/2) = 5 rad/s and γ = 4/(2 × 2) = 1 s⁻¹. Q = 5/2 = 2.5. Since γ < ω₀ it is underdamped, with ω_d = √(25 − 1) = 4.90 rad/s.'],
      check: ['Repeat the release from rest with twice the critical damping instead of critical damping. What happens to the time it takes to settle?', ['It gets shorter, because there is more resistance', 'It gets longer, because the slow decay rate becomes smaller', 'It stays the same, because it was already critical'], 1, 'Past critical, the roots are real and the slower one, −γ + √(γ² − ω₀²), moves toward zero as γ grows. The mass creeps back more slowly.'],
      mistakes: {
        0: 'Compare the slow roots. When one is closer to zero, more of that exponential survives each second, so the final approach takes longer.',
        2: 'For release from rest, the fastest nonoscillating return is at critical damping. At twice the critical value the slow root is −10 + √75 = −1.34 per second instead of −5, so the tail decays far more slowly.'
      },
      teaching: {
        predict: 'Before running the simulation, predict which of the four dampers brings the mass to within 1 % of its starting displacement and keeps it there soonest, and whether c = 4 or c = 50 is slower.',
        columns: ['c (kg/s)', 'γ (1/s)', 'Q', 'Time to stay within 1 % (s)'],
        rows: [['4', '1.0', '2.5', '4.59'], ['10', '2.5', '1.0', '1.76'], ['20', '5.0', '0.5', '1.33'], ['50', '12.5', '0.2', '4.46']],
        experiment: {
          prompt: 'Simulate the four dampers with a fourth-order Runge-Kutta step, then measure the energy lost per cycle for light damping.',
          inputs: [
            { id: 'four-dampers', label: 'Time to settle within 1 % for c = 4, 10, 20 and 50 (m = 2 kg, k = 50 N/m)', code: `import math
m, k = 2.0, 50.0

def f(s, c):
    return (s[1], -(k / m) * s[0] - (c / m) * s[1])

def settle_time(c, dt=0.001):
    s, t, last = (1.0, 0.0), 0.0, 0.0
    while t < 20:
        k1 = f(s, c)
        k2 = f((s[0] + dt / 2 * k1[0], s[1] + dt / 2 * k1[1]), c)
        k3 = f((s[0] + dt / 2 * k2[0], s[1] + dt / 2 * k2[1]), c)
        k4 = f((s[0] + dt * k3[0], s[1] + dt * k3[1]), c)
        s = (s[0] + dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
             s[1] + dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]))
        t += dt
        if abs(s[0]) >= 0.01:
            last = t
    # First sample inside the band after the last excursion.
    return last + dt

w0 = math.sqrt(k / m)
for c in (4, 10, 20, 50):
    gamma = c / (2 * m)
    print(c, gamma, round(w0 / (2 * gamma), 2), round(settle_time(c), 2))`, observed: '4 1.0 2.5 4.59\n10 2.5 1.0 1.76\n20 5.0 0.5 1.33\n50 12.5 0.2 4.46', explanation: 'At c = 50 the last sample outside the band is at 4.455 s. The next is inside at 4.456 s. Halve dt to narrow the interval. The critical damper at c = 20 wins among these four, but the answer depends on the tolerance and initial data.' },
            { id: 'energy-per-cycle', label: 'Energy lost in one cycle of a lightly damped spring (c = 0.2 kg/s, Q = 50)', code: `import math
m, k, c = 2.0, 50.0, 0.2
gamma = c / (2 * m)
w0 = math.sqrt(k / m)
wd = math.sqrt(w0 ** 2 - gamma ** 2)
T = 2 * math.pi / wd
Q = w0 / (2 * gamma)

def energy(t):
    x = math.exp(-gamma * t) * (math.cos(wd * t) + gamma / wd * math.sin(wd * t))
    v = math.exp(-gamma * t) * (-(w0 ** 2) / wd * math.sin(wd * t))
    return 0.5 * k * x * x + 0.5 * m * v * v

lost = 1 - energy(T) / energy(0)
print(round(Q, 1), round(lost, 4), round(2 * math.pi / Q, 4))`, observed: '50.0 0.1181 0.1257', explanation: 'The energy lost per cycle, 0.118 of the total, is close to 2π/Q = 0.126. The approximation improves as Q grows, and it is why Q is called the number of radians of oscillation per e-fold of energy.' }
          ]
        },
        reflection: { question: 'A bathroom scale uses a damped spring so you can read it without waiting. Would the designer choose Q well above 1, well below 1 or about 1/2?', answer: 'About 1/2, close to critical. Higher Q makes the needle ring past the answer and wait. Much lower Q makes it creep, so the reading takes long to arrive.' }
      },
      source: ['OpenStax · University Physics Volume 1, Chapter 15, Damped Oscillations', 'https://openstax.org/books/university-physics-volume-1/pages/15-5-damped-oscillations']
    },
    {
      id: 'physics-driven-resonance', title: 'Predict how a driven oscillator responds near resonance',
      lesson: [
        'A 1 kg mass on a 100 N/m spring has a damper with c = 2 kg/s. A small motor pushes it with a force of 1 N at a frequency you choose. Predict the steady vibration amplitude at drive frequencies of 5, 10 and 15 rad/s.',
        'The response is far from proportional to the drive frequency. At 5 rad/s the amplitude is 1.3 cm, at 10 rad/s, the natural frequency, it is 5.0 cm, and at 15 rad/s it falls to 0.8 cm. The same 1 N force produces a vibration four times larger when it matches the oscillator’s own rhythm. After the first few seconds the mass moves only at the driver’s frequency, whatever its natural frequency is.',
        'This is resonance, and the damping decides how tall and narrow the peak is. With less damping the peak rises and narrows: that is why a wine glass can be shattered by a pure tone at its natural frequency, and why a bridge must be damped.'
      ],
      prose: [
        'The equation is x″ + 2γx′ + ω₀²x = (F₀/m) cos ωt. Its general solution is the sum of a transient, which is the decaying motion of the previous part, and a steady response. Once the transient has died away, the mass moves at the driver’s frequency ω with a fixed amplitude and a fixed phase lag. The steady response is easiest to find with complex numbers: replace cos ωt by e^(iωt), try x = Ce^(iωt), and the equation becomes (ω₀² − ω² + 2iγω)C = F₀/m. Take the real part to recover the motion. The amplitude is |C| and the lag is −arg C.',
        'The amplitude is A(ω) = (F₀/m)/√((ω₀² − ω²)² + (2γω)²). To maximise it, minimise the squared denominator. Its derivative is 4ω(ω² − ω₀² + 2γ²). When 0 < γ < ω₀/√2, the peak lies at ω_r = √(ω₀² − 2γ²). Above that damping threshold, or at it, the largest displacement is the static response at ω = 0. The phase lag δ = atan2(2γω, ω₀² − ω²) goes from nearly 0 for slow driving, through 90° at ω = ω₀, to nearly 180° for fast driving. At ω₀ the velocity is in phase with the force, so their product is never negative.',
        'Which peak would a power meter find? Over one steady cycle the average input power equals the average dissipation c⟨v²⟩ = cω²A²/2. Its maximum is F₀²/(2c) at ω₀. The extra ω² explains why this peak lies above the displacement peak in frequency. The width between the half-power points is 2γ, or ω₀/Q. A sharp peak, high Q, is useful for a radio tuner and dangerous for a structure. In the undamped limit the amplitude grows without bound at ω = ω₀, linearly in time: the forced motion x = (F₀t/2mω₀) sin ω₀t grows steadily until something else, such as nonlinearity, limits it.'
      ],
      math: ['x″ + 2γx′ + ω₀²x = (F₀/m) cos ωt,   steady state x = A cos(ωt − δ)', 'A = (F₀/m) / √((ω₀² − ω²)² + (2γω)²),   tan δ = 2γω / (ω₀² − ω²),   A(ω₀) = F₀/(cω₀)'],
      worked: ['A 1 kg mass on a 100 N/m spring with c = 2 kg/s is driven by 1 N at ω = 10 rad/s. Find the steady amplitude and the phase lag.', 'ω₀ = 10 rad/s and γ = 1 s⁻¹. At ω = ω₀ the first term under the root is zero, so A = 1 / (2 × 1 × 10) = 0.05 m. The phase lag is atan2(20, 0) = 90°.'],
      check: ['A driven damped oscillator has been driven for a long time at a frequency different from its natural frequency. At which frequency does it vibrate?', ['Its natural frequency, because that is built into the spring', 'The driver’s frequency, with a fixed amplitude and phase lag', 'The average of the two frequencies'], 1, 'Any free motion dies away. Only the underdamped transient rings, at √(ω₀² − γ²). What remains is the steady response, at the driver’s frequency.'],
      mistakes: {
        0: 'An underdamped transient rings at ω_d with envelope proportional to e^(−γt). The long-term motion follows the driver.',
        2: 'Linear systems do not mix frequencies. After the transient decays only one frequency is left, the driver’s. A beat of two frequencies appears only during the transient, if damping is weak.'
      },
      teaching: {
        predict: 'Before running the code, predict the amplitude at ω = 5, 10 and 15 rad/s, and whether the peak amplitude occurs at exactly ω₀ = 10 rad/s or slightly below it.',
        columns: ['Drive ω (rad/s)', 'Amplitude (m)', 'Phase lag (degrees)'],
        rows: [['5', '0.0132', '7.6'], ['9.9', '0.0503', '84.3'], ['10', '0.0500', '90.0'], ['15', '0.0078', '166.5']],
        experiment: {
          prompt: 'Evaluate the amplitude formula, then simulate the oscillator until it settles and compare.',
          inputs: [
            { id: 'response-table', label: 'A(ω) and the phase lag from the formula for ω = 5, 9.9, 10 and 15 rad/s', code: `import math
w0, gamma, F = 10.0, 1.0, 1.0

def amp(w):
    return F / math.sqrt((w0 ** 2 - w ** 2) ** 2 + (2 * gamma * w) ** 2)

def lag(w):
    return math.degrees(math.atan2(2 * gamma * w, w0 ** 2 - w ** 2))

for w in (5, 9.9, 10, 15):
    print(w, round(amp(w), 4), round(lag(w), 1))`, observed: '5 0.0132 7.6\n9.9 0.0503 84.3\n10 0.05 90.0\n15 0.0078 166.5', explanation: 'The amplitude at 9.9 rad/s is slightly above the one at exactly 10: the peak sits at √(100 − 2) = 9.899 rad/s. The phase passes through 90° at the natural frequency.' },
            { id: 'simulate-steady', label: 'Drive the oscillator at ω = 10 rad/s for 10 s and measure the largest displacement in the last 2 s', code: `import math
w0, gamma, F, w = 10.0, 1.0, 1.0, 10.0

def f(t, x, v):
    return v, F * math.cos(w * t) - 2 * gamma * v - w0 ** 2 * x

x, v, t, dt, peak = 0.0, 0.0, 0.0, 0.001, 0.0
while t < 10:
    k1 = f(t, x, v)
    k2 = f(t + dt / 2, x + dt / 2 * k1[0], v + dt / 2 * k1[1])
    k3 = f(t + dt / 2, x + dt / 2 * k2[0], v + dt / 2 * k2[1])
    k4 = f(t + dt, x + dt * k3[0], v + dt * k3[1])
    x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
    v += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
    t += dt
    if t > 8:
        peak = max(peak, abs(x))
print(round(peak, 4), 1 / (2 * gamma * w0))`, observed: '0.05 0.05', explanation: 'After ten seconds the simulated motion has settled to the formula’s 0.05 m, within the rounding. The first seconds look different: that is the transient.' }
          ]
        },
        reflection: { question: 'Why can a soldier marching in step be a danger to a bridge, while the same bridge handles a much heavier crowd walking out of step?', answer: 'Marching in step drives the bridge at one frequency, which can match one of its natural frequencies. Walking out of step spreads the forcing over many frequencies and phases, so little of it adds up in any one mode, and the damping removes the rest.' }
      },
      source: ['OpenStax · University Physics Volume 1, Chapter 15, Forced Oscillations', 'https://openstax.org/books/university-physics-volume-1/pages/15-6-forced-oscillations']
    },
    {
      id: 'physics-pendulum-limits', title: 'Test where the small-angle pendulum stops being a spring',
      lesson: [
        'A bob rides on a light rigid rod of length 1.0 m on Earth. A string released from rest above the horizontal would go slack. Its period for small swings is 2π√(L/g) = 2.007 s. Predict how much longer the period is for a swing that starts at 60° from the vertical, and for one that starts at 120°.',
        'The equation is θ″ = −(g/L) sin θ. For small θ, sin θ ≈ θ and the equation is the spring’s, with ω₀² = g/L. But sin θ is smaller than θ, so for a big swing the restoring force is weaker than the spring’s, and the pendulum is slower: 2.154 s for a 60° start, a 7 % increase, and 2.756 s for 120°, a 37 % increase. The period has become a function of the amplitude, which is not the spring’s behaviour.',
        'The same equation also describes full rotations. Launch the bob from the bottom at 6.2 rad/s and it swings, at 6.3 rad/s it goes over the top and keeps circling. The dividing speed is 2√(g/L) = 6.26 rad/s: at exactly this speed the ideal bob approaches the top asymptotically.'
      ],
      prose: [
        'Linearising means replacing the force law by its first-order Taylor expansion about an equilibrium: sin θ = θ − θ³/6 + … so near θ = 0 the equation is θ″ ≈ −(g/L)θ. The next term of the expansion gives the first correction to the period, T ≈ T₀(1 + θ₀²/16), accurate to better than 1 % up to about 74° (1.29 rad). At 60° the series estimate is 1.0685 against the measured 1.0732, and at 120° it gives 1.274 against 1.373: the expansion breaks down as the amplitude approaches 180°, where the period diverges.',
        'The energy picture explains why. The conserved energy per unit mass is ½L²θ′² − gL cos θ. The potential well −gL cos θ is flatter than the parabola ½gLθ² at large angles, and the particle spends longer there. The phase portrait in (θ, θ′) shows closed curves, nearly ellipses for small energy, distorted for large energy, and a dividing curve, the separatrix, which passes through the unstable equilibrium at θ = π. Inside the separatrix the pendulum swings, outside it rotates.',
        'The pendulum shows what a numerical solution is for. There is no elementary formula for the period of a large swing, so halve the time step and compare periods. Independently check whether the energy stays constant. The step method matters: a method that lets the energy drift gives a pendulum that gains or loses energy for no physical reason.'
      ],
      math: ['θ″ = −(g/L) sin θ ≈ −(g/L)θ,   T₀ = 2π√(L/g),   T ≈ T₀(1 + θ₀²/16) for modest θ₀', 'E/m = ½L²θ′² − gL cos θ is constant.   The separatrix launch speed from θ = 0 is θ′ = 2√(g/L).'],
      worked: ['A 1.0 m pendulum is released from rest at 10°. Use g = 9.8 m/s². Estimate the period with the correction and compare with the small-angle period.', 'T₀ = 2π√(1/9.8) = 2.007 s. θ₀ = 10° = 0.1745 rad, so θ₀²/16 = 0.0019 and T ≈ 2.007 × 1.0019 = 2.011 s. The small-angle formula is off by about 0.2 %.'],
      check: ['A rigid-rod pendulum is released from a large angle, 120° from the vertical. Compared with the small-angle formula 2π√(L/g), its period is', ['The same, because the period never depends on amplitude', 'Longer, because the restoring force is weaker than the linear one', 'Shorter, because it has more energy'], 1, 'sin θ < θ for θ > 0, so the restoring force is weaker than the spring-like one and the pendulum is slower.'],
      mistakes: {
        0: 'The period is independent of amplitude only for a linear restoring force. For the pendulum that is an approximation, good at small angles.',
        2: 'More energy gives a larger swing and a higher top speed, but the larger swing reaches the region where the restoring force is weaker, and the effect on the period is that it gets longer.'
      },
      teaching: {
        predict: 'Before running the code, predict the period ratio for a 60° start and for a 120° start, and whether a launch from the bottom at 6.2 rad/s makes the pendulum swing or rotate.',
        columns: ['Start angle', 'Period (s)', 'T / T₀', 'Series 1 + θ₀²/16'],
        rows: [['10°', '2.0109', '1.0019', '1.0019'], ['60°', '2.1540', '1.0732', '1.0685'], ['120°', '2.7555', '1.3729', '1.2742'], ['170°', '4.8960', '2.4394', '1.5502']],
        experiment: {
          prompt: 'Integrate the full pendulum equation to measure the period at four amplitudes, then launch it from the bottom at four speeds.',
          inputs: [
            { id: 'period-table', label: 'Period of a 1.0 m pendulum for start angles 10°, 60°, 120° and 170°', code: `import math
g, L = 9.8, 1.0

def period(deg, dt=0.0005):
    th, om, t = math.radians(deg), 0.0, 0.0

    def f(th, om):
        return om, -g / L * math.sin(th)

    while True:
        k1 = f(th, om)
        k2 = f(th + dt / 2 * k1[0], om + dt / 2 * k1[1])
        k3 = f(th + dt / 2 * k2[0], om + dt / 2 * k2[1])
        k4 = f(th + dt * k3[0], om + dt * k3[1])
        nth = th + dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
        nom = om + dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
        if nth <= 0:
            return 4 * (t + th / (th - nth) * dt)
        th, om, t = nth, nom, t + dt

T0 = 2 * math.pi * math.sqrt(L / g)
for d in (10, 60, 120, 170):
    P = period(d)
    print(d, round(P, 4), round(P / T0, 4), round(1 + math.radians(d) ** 2 / 16, 4))`, observed: '10 2.0109 1.0019 1.0019\n60 2.154 1.0732 1.0685\n120 2.7555 1.3729 1.2742\n170 4.896 2.4394 1.5502', explanation: 'The series is excellent at 10° and 60°, poor at 120° and useless at 170°, where the period has more than doubled. A numerical loop has no such limit.' },
            { id: 'launch-speeds', label: 'Launch the bob from the bottom at four speeds and see whether it swings or goes over the top', code: `import math
g, L = 9.8, 1.0

def f(th, om):
    return om, -g / L * math.sin(th)

for w0 in (5.0, 6.2, 6.3, 7.0):
    th, om, t, dt, top = 0.0, w0, 0.0, 0.001, 0.0
    while t < 10:
        k1 = f(th, om)
        k2 = f(th + dt / 2 * k1[0], om + dt / 2 * k1[1])
        k3 = f(th + dt / 2 * k2[0], om + dt / 2 * k2[1])
        k4 = f(th + dt * k3[0], om + dt * k3[1])
        th += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
        om += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
        t += dt
        top = max(top, abs(th))
    print(w0, round(top, 2), "rotates" if top > math.pi else "swings")`, observed: '5.0 1.85 swings\n6.2 2.86 swings\n6.3 28.07 rotates\n7.0 48.33 rotates', explanation: 'The dividing speed is 2√(g/L) = 6.26 rad/s. At 6.2 the bob stops just short of the top and swings back. At 6.3 it passes over the top and the angle keeps growing.' }
          ]
        },
        reflection: { question: 'A grandfather clock has a large swing but keeps good time. What does the designer do about the amplitude dependence of the period?', answer: 'Keep the swing small, which holds the period close to the small-angle value, and hold the amplitude steady with the escapement so that it does not change with the clock’s drive. A clock with a variable amplitude would drift.' }
      },
      source: ['OpenStax · University Physics Volume 1, Chapter 15, Pendulums', 'https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums']
    }
  ],
  quiz: [
    { ...choice('physics-q-spring-amplitude', 'physics-shm-ode', 'Two identical blocks hang on identical springs. One is released from 1 cm below the rest position, the other from 3 cm. Which statement is correct?', ['The 3 cm block finishes its cycle later, since it travels farther', 'Both blocks finish each cycle together', 'The 1 cm block finishes each cycle later, since it moves more slowly'], 1, 'T = 2π√(m/k) has no amplitude in it. The farther block is faster at every phase and the cycle takes the same time.'),
      mistakes: { 0: 'The longer path is exactly offset by the larger speed, because the restoring force is proportional to the displacement.', 2: 'The 1 cm block is slower at each instant, but its path is also three times shorter, and the two effects cancel.' } },
    { ...choice('physics-q-door-damper', 'physics-damped-motion', 'A door closer is tuned so that the door shuts without swinging past closed and without creeping. What happens to the closing time if the damper is made much stronger?', ['It gets shorter, since the damper resists more', 'It gets longer, since the door creeps toward closed', 'It is unchanged, since the door was already critically damped'], 1, 'Past critical damping the slow decay rate falls, so the approach to closed becomes a creep.'),
      mistakes: { 0: 'For release from rest, increasing the damping beyond critical gives a slower return without overshoot.', 2: 'Increasing the damping beyond critical slows the dominant decay. Reducing it below critical allows repeated crossings.' } },
    { ...choice('physics-q-driven-frequency', 'physics-driven-resonance', 'A mass on a spring with positive viscous damping and natural frequency 10 rad/s is driven at 8 rad/s and left for a long time. At which frequency does the mass vibrate?', ['10 rad/s, its natural frequency', '8 rad/s, the driver’s frequency', '9 rad/s, midway between the two'], 1, 'The free transient decays with the damping. The steady response is at the driver’s frequency.'),
      mistakes: { 0: 'The free motion decays. What remains after the transient is the response at the driver’s frequency.', 2: 'A linear system does not mix the two frequencies into an average. Only the driver’s frequency remains.' } }
  ]
}
