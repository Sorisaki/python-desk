import { choice, practice } from './studio-defs.mjs'

// The wave equation (Physics P2c, 2026-12-21): the string equation from a force balance, reflection and transmission
// at a junction, a pluck split into the string's modes, and dispersion. The Fourier series and separation of variables
// are taught in Maths for physics (differential equations); this chapter uses them on physical systems.
// Every number in every run was computed in Python.
const id = 'physics-wave-equation'

export const junctionTask = practice('physics-junction-echo', id, 'independent', 'Predict the echo from a lighter string', {
  objective: 'physics-reflect-transmit', physicsWritten: true, format: 'integer-list', accepted: ['[3,12,11]'], solution: '[3, 12, 11]',
  prompt: 'A heavy string (0.5 kg/m) is tied to a light string (0.125 kg/m) under the same tension. A pulse of height 9 mm travels along the heavy string toward the knot. Enter [height of the reflected pulse in mm (negative if it comes back upside down), height of the transmitted pulse in mm, percentage of the incoming energy that is reflected, rounded to a whole number].',
  reflection: 'Optional reasoning, saved with your draft. The transmitted pulse is taller than the incoming one. Say why this does not break energy conservation.',
  category: 'junction-reflection', hints: ['The wave speed is √(T/μ). Find the two speeds, or their ratio.', 'With c₁ and c₂, the reflected height is (c₂ − c₁)/(c₂ + c₁) times the incoming height, and the transmitted height is 2c₂/(c₁ + c₂) times it.', 'Energy flows as height² divided by speed (at equal tension). The reflected pulse is in the same string, so its energy fraction is just r².'],
  explanation: 'μ₂ is a quarter of μ₁, so c₂ = 2c₁. The reflected factor is (2 − 1)/(2 + 1) = 1/3, giving +3 mm, the same way up. The transmitted factor is 4/3, giving 12 mm. The reflected energy fraction is (1/3)² = 1/9 = 11 %. The taller transmitted pulse moves twice as fast and is stretched to twice the width, on a string four times lighter, and carries the other 8/9.'
})

export const waveEquationUnit = {
  id, title: 'The wave equation: strings, junctions, Fourier and dispersion',
  intro: 'Derive the wave equation from the forces on a piece of string, predict what a junction sends back, split a plucked shape into its modes, and find out why long ocean swell arrives before short chop.',
  before: 'Bring travelling waves and superposition (the earlier wave chapters), the chain of masses and its mode frequencies (Coupled oscillators), partial derivatives and integrals (Maths for physics, calculus), and the Fourier and wave-equation lessons of Maths for physics (differential equations). Each part states the result it needs and checks it numerically.',
  practice: junctionTask.id,
  parts: [
    {
      id: 'physics-string-equation', title: 'Derive the wave equation from the forces on a piece of string',
      lesson: [
        'A long string is stretched with a tension of 80 N and has a mass of 0.2 kg per metre. You lift it into a small bump 10 mm high, hold it still, and let go. Predict what the bump does: does it fall back and stay, slide off to one side, or something else?',
        'Look at a short piece of the string from x to x + dx. The tension pulls along the string at both ends. For small slopes the upward part of each pull is the tension times the slope there, so the net upward force is T times the change of slope across the piece: T (∂²y/∂x²) dx. The mass of the piece is μ dx. Newton’s second law gives μ ∂²y/∂t² = T ∂²y/∂x². A piece accelerates upward only where the string curves upward.',
        'This is the wave equation, with speed c = √(T/μ) = √(80/0.2) = 20 m/s. Any shape f(x − ct), moving right, solves it, and so does any g(x + ct), moving left. A string released from rest with shape h(x) has y = [h(x − ct) + h(x + ct)]/2. The bump splits into two copies of half the height, which move apart at 20 m/s.'
      ],
      prose: [
        'Check the two families by differentiating. If y = f(x − ct), each derivative with respect to t brings out a factor −c, so ∂²y/∂t² = c² f″ and ∂²y/∂x² = f″. The equation holds for any smooth f. The wave equation is linear, so sums of solutions are solutions, which is the superposition used in the earlier chapter, now with a reason.',
        'A second-order equation in time needs two starting facts at every point: the shape and the velocity. From rest, the right-moving and left-moving copies each take half. With a starting velocity v₀(x) the split is uneven, and a pulse that already has velocity −c h′(x) travels entirely to the right. The shape alone does not tell you where a wave is going.',
        'A computer can step this equation on a grid: the new height at a point comes from the two previous heights and the two neighbours. The method is stable only if c Δt ≤ Δx: in one time step, information must not be asked to move farther than one grid spacing. At c Δt = Δx the scheme reproduces the exact travelling pulses, and just above it the error doubles again and again until the numbers are meaningless.'
      ],
      math: ['μ ∂²y/∂t² = T ∂²y/∂x²,   c = √(T/μ),   y(x, t) = f(x − ct) + g(x + ct)', 'Released from rest: y = [h(x − ct) + h(x + ct)]/2;   grid stability: c Δt ≤ Δx'],
      worked: ['A string with T = 45 N and μ = 0.05 kg/m is released from rest with a 6 mm bump centred at x = 2 m. Where are the pulses after 0.04 s, and how high?', 'c = √(45/0.05) = 30 m/s, so each pulse has moved 30 × 0.04 = 1.2 m. They are centred at x = 0.8 m and x = 3.2 m, each 3 mm high.'],
      check: ['A string is pulled into a triangular shape and released from rest, far from either end. What happens first?', ['The whole triangle travels off in one direction', 'Two half-height copies of the triangle move apart in opposite directions', 'The triangle falls back and the string stays flat'], 1, 'With zero initial velocity, the solution is the average of the shape shifted right and the shape shifted left.'],
      mistakes: {
        0: 'Nothing in a shape held at rest picks a direction. A pulse travels one way only if the string also starts with the matching velocity.',
        2: 'The string is flat at its old place for a moment only because the displacement has moved off as two pulses. The motion carries on.'
      },
      teaching: {
        predict: 'Before running the code, predict the height of the string at the starting point after each pulse has moved well away, and what a time step 5 % too large will do.',
        columns: ['Quantity', 'Value', 'Source'],
        rows: [['Wave speed', '20 m/s', '√(T/μ)'], ['Height of each pulse', '5 mm', 'half of 10 mm'], ['Largest stable time step on a 1 cm grid', '0.5 ms', 'c Δt ≤ Δx']],
        experiment: {
          prompt: 'Step the equation on a grid and compare with the two half-height pulses, then push the time step past the stability limit.',
          inputs: [
            { id: 'split-bump', label: 'A 10 mm bump released from rest, after it has moved 0.6 m each way (grid 1 cm, c Δt = Δx)', code: `import math
N = 200
h = [10 * math.exp(-((i * 0.01 - 1.0) / 0.08) ** 2) for i in range(N + 1)]
h[0] = h[N] = 0.0
prev = h[:]
cur = h[:]
for i in range(1, N):
    cur[i] = h[i] + 0.5 * (h[i + 1] - 2 * h[i] + h[i - 1])
for step in range(59):
    new = [0.0] * (N + 1)
    for i in range(1, N):
        new[i] = cur[i + 1] + cur[i - 1] - prev[i]
    prev, cur = cur, new
print(round(cur[40], 3), round(cur[100], 3), round(cur[160], 3))`, observed: '5.0 0.0 5.0', explanation: 'After 60 steps each pulse has moved 60 cm: 5 mm at x = 0.4 m and at x = 1.6 m, and nothing at the starting point, as the two-pulse formula says.' },
            { id: 'stability-limit', label: 'Largest height after 200 steps with c Δt / Δx = 0.99, 1.00 and 1.05', code: `import math
N = 200
h = [10 * math.exp(-((i * 0.01 - 1.0) / 0.08) ** 2) for i in range(N + 1)]
h[0] = h[N] = 0.0
for C in (0.99, 1.00, 1.05):
    prev = h[:]
    cur = h[:]
    for i in range(1, N):
        cur[i] = h[i] + 0.5 * C * C * (h[i + 1] - 2 * h[i] + h[i - 1])
    for step in range(199):
        new = [0.0] * (N + 1)
        for i in range(1, N):
            new[i] = 2 * cur[i] - prev[i] + C * C * (cur[i + 1] - 2 * cur[i] + cur[i - 1])
        prev, cur = cur, new
    print(C, '%.3g' % max(abs(v) for v in cur))`, observed: '0.99 9.39\n1.0 10\n1.05 3.95e+38', explanation: 'At or below 1 the heights stay the size of the starting bump. At 1.05 they are about 10³⁸ times larger: the method is unstable, and the growth has nothing to do with the string.' }
          ]
        },
        reflection: { question: 'A guitarist plucks a string near the bridge. The shape is released from rest. Why does the listener not hear a single pulse travelling one way?', answer: 'Released from rest, the shape splits into two half-height pulses, one each way. Both reflect from the fixed ends again and again, and their sum is the periodic motion that sounds as a note with several harmonics.' }
      },
      margin: { title: 'd’Alembert solves the vibrating string', text: 'In 1747 Jean le Rond d’Alembert wrote the equation for a vibrating string and showed that its solutions are sums of two shapes travelling in opposite directions. Euler and Daniel Bernoulli then argued for years over which shapes were allowed.', source: ['d’Alembert · Recherches sur la courbe que forme une corde tendue, 1747', 'https://en.wikipedia.org/wiki/Wave_equation'] },
      source: ['Georgi · The Physics of Waves, section 6.1, The Continuum Limit', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/651d034b498a5dceecab775b0901fbd4_MIT8_03SCF16_Text_Ch6.pdf']
    },
    {
      id: 'physics-reflect-transmit', title: 'Predict what a junction sends back and what it lets through',
      lesson: [
        'A light string (0.2 kg/m) is tied to a heavy one (0.8 kg/m), and both carry 80 N of tension. A pulse 10 mm high travels along the light string toward the knot. Predict what comes back and what goes on: how high, and which way up.',
        'At the knot two things must hold. The string does not break, so both sides have the same height there. The knot has no mass, so the upward forces from the two sides cancel, which with equal tension means the two slopes are equal. Put an incoming pulse, a reflected pulse and a transmitted pulse into both conditions and solve. The reflected height is r = (c₂ − c₁)/(c₂ + c₁) times the incoming one, and the transmitted height is t = 2c₂/(c₁ + c₂) times it.',
        'Here c₁ = 20 m/s and c₂ = 10 m/s, so r = −1/3 and t = 2/3. A 3.3 mm pulse comes back upside down, and a 6.7 mm pulse goes on at half the speed, squeezed to half the width. The energy divides as 1/9 back and 8/9 onward.'
      ],
      prose: [
        'The two conditions give two equations for two unknowns: 1 + r = t for the height, and (1 − r)/c₁ = t/c₂ for the slope. The slope condition has speeds in it because a travelling pulse y = f(x − ct) has slope −(1/c) ∂y/∂t, so the same motion of the knot needs a steeper slope on a slower string.',
        'The limits check the formula. A much heavier second string (c₂ → 0) acts as a fixed end: r → −1, the pulse returns inverted. A much lighter one (c₂ ≫ c₁) acts as a free end: r → +1, the pulse returns the same way up. Identical strings give r = 0 and t = 1.',
        'Heights are not energies. At equal tension, the power carried is proportional to height² divided by speed. So the energy fractions are R = r² and Tr = (c₁/c₂) t², and they add to 1. The same algebra, with other quantities in place of speed, describes light at a glass surface, sound at a wall, and a signal at the end of a cable.'
      ],
      math: ['At the knot: y₁ = y₂ and ∂y₁/∂x = ∂y₂/∂x   ⇒   1 + r = t,   (1 − r)/c₁ = t/c₂', 'r = (c₂ − c₁)/(c₂ + c₁),   t = 2c₂/(c₁ + c₂),   R = r²,   Tr = (c₁/c₂) t²,   R + Tr = 1'],
      worked: ['A pulse 12 mm high goes from a string with c₁ = 30 m/s into one with c₂ = 10 m/s. Find the two heights and the energy fractions.', 'r = (10 − 30)/40 = −0.5, so −6 mm. t = 20/40 = 0.5, so 6 mm. R = 0.25 and Tr = (30/10) × 0.25 = 0.75. They add to 1.'],
      check: ['A pulse travels from a light string into a much heavier one. What comes back?', ['Nothing, since the heavy string absorbs the pulse', 'A nearly full-sized pulse, upside down', 'A nearly full-sized pulse, the same way up'], 1, 'The heavy string barely moves, so the knot is almost fixed. To keep the knot still, the reflected pulse must cancel the incoming one there.'],
      mistakes: {
        0: 'Nothing here turns mechanical energy into heat. Whatever does not go on must come back.',
        2: 'A same-way-up reflection belongs to a free end, where the knot moves a lot. A heavy string holds the knot nearly still.'
      },
      teaching: {
        predict: 'Before running the code, predict which of the three second strings reflects the most energy, and whether the transmitted pulse can ever be taller than the incoming one.',
        columns: ['Second string (kg/m)', 'r', 't', 'Energy reflected'],
        rows: [['0.05', '+0.333', '1.333', '11 %'], ['0.2', '0', '1', '0 %'], ['0.8', '−0.333', '0.667', '11 %']],
        experiment: {
          prompt: 'Evaluate the two factors and the energy balance, then send a real pulse into the knot on a grid.',
          inputs: [
            { id: 'junction-table', label: 'r, t and the energy fractions for second strings of 0.05, 0.2, 0.8 and 20 kg/m', code: `import math
T, mu1 = 80.0, 0.2
c1 = math.sqrt(T / mu1)
for mu2 in (0.05, 0.2, 0.8, 20.0):
    c2 = math.sqrt(T / mu2)
    r = (c2 - c1) / (c2 + c1)
    t = 2 * c2 / (c1 + c2)
    R, Tr = r * r, c1 / c2 * t * t
    print(mu2, round(r, 3), round(t, 3), round(R, 3), round(R + Tr, 3))`, observed: '0.05 0.333 1.333 0.111 1.0\n0.2 0.0 1.0 0.0 1.0\n0.8 -0.333 0.667 0.111 1.0\n20.0 -0.818 0.182 0.669 1.0', explanation: 'A much lighter second string gives r near +1 and a much heavier one r near −1. The transmitted pulse is taller than the incoming one when the second string is lighter, and the two energy fractions always add to 1.' },
            { id: 'junction-pulse', label: 'A 10 mm pulse from the 0.2 kg/m string into the 0.8 kg/m string, on a grid', code: `import math
N, dx, T = 600, 0.01, 80.0
knot = 300
c1 = 20.0
dt = dx / c1
mu = [0.2 if i < knot else 0.8 for i in range(N + 1)]
mu[knot] = 0.5

def pulse(x):
    return 10 * math.exp(-((x - 1.5) / 0.15) ** 2)

prev = [pulse(i * dx) for i in range(N + 1)]
cur = [pulse(i * dx - c1 * dt) for i in range(N + 1)]
for step in range(1, 300):
    new = [0.0] * (N + 1)
    for i in range(1, N):
        new[i] = 2 * cur[i] - prev[i] + T * dt * dt / (mu[i] * dx * dx) * (cur[i + 1] - 2 * cur[i] + cur[i - 1])
    prev, cur = cur, new
print(round(min(cur[:knot - 5]), 2), round(max(cur[knot + 5:]), 2))`, observed: '-3.32 6.67', explanation: 'The grid gives an inverted pulse of 3.32 mm and a transmitted one of 6.67 mm, close to −10/3 and 20/3. The knot itself was never told the formula: it follows from the forces.' }
          ]
        },
        reflection: { question: 'A network cable that ends in nothing returns an echo of every signal. Why does a resistor of the right size at the end remove it?', answer: 'An open end is a mismatch, like a free string end, and reflects the signal the same way up. A resistor matched to the cable looks like more cable: there is no change at the junction, so nothing is reflected and the resistor takes the energy.' }
      },
      margin: { title: 'Heaviside and the telephone line', text: 'In the 1880s Oliver Heaviside worked out how signals travel along cables and reflect where the cable’s properties change. Matching the two sides, so that nothing comes back, became basic practice in telephone and later radio engineering.', source: ['Heaviside · Electrical Papers, 1892', 'https://en.wikipedia.org/wiki/Telegrapher%27s_equations'] },
      source: ['Georgi · The Physics of Waves, sections 9.1.2–9.1.5, reflection, impedance and energy', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/425907dd48e60131c0b5930bda1840fd_MIT8_03SCF16_Text_Ch9.pdf']
    },
    {
      id: 'physics-string-fourier', title: 'Split a plucked string into the modes it is made of',
      lesson: [
        'A string 1 m long, fixed at both ends, is pulled 10 mm aside at a point one fifth of the way along and released. Its motion is a sum of standing waves sin(nπx/L). Predict which of the first ten harmonics is missing, if any.',
        'The sine shapes are perpendicular under the integral from 0 to L, the continuum version of the mode projection of the last chapter. So each amplitude is bₙ = (2/L) ∫ y(x) sin(nπx/L) dx. For a triangle pulled to height h at x = p this gives bₙ = 2hL² sin(nπp/L) / (π² n² p (L − p)).',
        'The factor sin(nπp/L) vanishes when the pluck point is a node of harmonic n. At p = L/5 the fifth and tenth harmonics are absent. The first harmonic is 7.4 mm, the second 3.0 mm and the third 1.3 mm. Each harmonic then oscillates on its own at ωₙ = nπc/L.'
      ],
      prose: [
        'Because each mode is independent, the motion from rest is y(x, t) = Σ bₙ sin(nπx/L) cos(nπct/L). Every mode repeats after 2L/c, so the whole string does, even though no single sine is the shape you made.',
        'Energy splits without cross terms, as it did for the masses. When mode n passes through zero, all its energy is kinetic: ½μ ∫ (ωₙ bₙ sin(nπx/L))² dx, and the integral of sin² over the string is L/2. So Eₙ = ¼ μ L ωₙ² bₙ². Since bₙ falls as 1/n² and ωₙ² grows as n², the energies fall as sin²(nπp/L)/n². For a pluck at L/5 the first mode holds 44 % of the energy and the first three hold 85 %.',
        'The sum of the first N modes approaches the triangle everywhere, slowest at the sharp corner. Ten modes are within 0.7 mm and forty within 0.16 mm. A corner needs many short waves: sharp features in space mean high harmonics. That is why plucking with a fingertip, which rounds the corner, sounds softer than plucking with a pick.'
      ],
      math: ['bₙ = (2/L) ∫₀ᴸ y(x, 0) sin(nπx/L) dx,   y = Σ bₙ sin(nπx/L) cos(nπct/L)', 'Pluck at p, height h: bₙ = 2hL² sin(nπp/L)/(π²n²p(L − p));   Eₙ = ¼ μ L ωₙ² bₙ² ∝ sin²(nπp/L)/n²'],
      worked: ['A 1 m string is plucked at its midpoint to 10 mm. Find b₁, b₂ and b₃.', 'sin(nπ/2) is 1, 0, −1 for n = 1, 2, 3, and p(L − p) = 0.25. b₁ = 2 × 10/(π² × 0.25) = 8.11 mm, b₂ = 0 and b₃ = −8.11/9 = −0.90 mm. A midpoint pluck has no even harmonics, because every even mode has a node there.'],
      check: ['A string is plucked exactly one third of the way along. Which statement is correct?', ['Every harmonic is present, since the string is disturbed everywhere', 'Harmonics 3, 6, 9 and so on are missing', 'Only the third harmonic is present'], 1, 'sin(nπ/3) = 0 when n is a multiple of 3: those modes have a node at the pluck point and get no share.'],
      mistakes: {
        0: 'The shape has a definite projection on each mode, and for modes with a node at the pluck point that projection is zero.',
        2: 'A node at the pluck point removes a mode. It does not select it.'
      },
      teaching: {
        predict: 'Before running the code, predict which harmonics vanish for a pluck at L/5, and how many terms bring the sum within 1 mm of the triangle.',
        columns: ['n', 'bₙ (mm)', 'Share of the sum'],
        rows: [['1', '7.44', 'fundamental'], ['2', '3.01', ''], ['5', '0', 'node at the pluck'], ['6', '−0.21', 'reversed']],
        experiment: {
          prompt: 'Compute the projections by numerical integration, compare with the formula, then rebuild the shape from them.',
          inputs: [
            { id: 'pluck-projection', label: 'bₙ for a pluck at L/5, by integration and by formula', code: `import math
h, p, L, M = 10.0, 0.2, 1.0, 4000

def shape(x):
    return h * x / p if x <= p else h * (L - x) / (L - p)

for n in (1, 2, 3, 4, 5, 6):
    total = sum(shape((i + 0.5) * L / M) * math.sin(n * math.pi * (i + 0.5) * L / M) for i in range(M))
    b = 2 / L * total * L / M
    exact = 2 * h * L * L * math.sin(n * math.pi * p / L) / (math.pi ** 2 * n ** 2 * p * (L - p))
    print(n, round(b, 3) + 0.0, round(exact, 3) + 0.0)`, observed: '1 7.444 7.444\n2 3.011 3.011\n3 1.338 1.338\n4 0.465 0.465\n5 0.0 0.0\n6 -0.207 -0.207', explanation: 'The integral and the formula agree. The fifth harmonic is zero because the pluck point is one of its nodes, and the sixth comes out negative: it starts reversed.' },
            { id: 'pluck-rebuild', label: 'Largest error of the first N modes, and the energy in the low modes', code: `import math
h, p = 10.0, 0.2

def b(n):
    return 2 * h * math.sin(n * math.pi * p) / (math.pi ** 2 * n ** 2 * p * (1 - p))

def shape(x):
    return h * x / p if x <= p else h * (1 - x) / (1 - p)

for N in (1, 3, 10, 40):
    worst = max(abs(shape(i / 200) - sum(b(n) * math.sin(n * math.pi * i / 200) for n in range(1, N + 1))) for i in range(201))
    print(N, round(worst, 3))

energy = [(math.sin(n * math.pi * p) / n) ** 2 for n in range(1, 2000)]
print(round(energy[0] / sum(energy), 3), round(sum(energy[:3]) / sum(energy), 3))`, observed: '1 5.624\n3 1.488\n10 0.626\n40 0.158\n0.438 0.852', explanation: 'The worst error falls from 5.6 mm with one mode to 0.16 mm with forty. The energy shares show the first mode holding 44 % and the first three 85 %.' }
          ]
        },
        reflection: { question: 'Why does a guitar sound brighter when picked near the bridge than over the sound hole?', answer: 'Near the end, sin(nπp/L) grows steadily with n for the low harmonics, so the higher ones receive a larger share compared with the fundamental. A pluck nearer the middle favours the fundamental and removes the even harmonics at the midpoint.' }
      },
      margin: { title: 'Fourier and the claim that shocked the academy', text: 'Joseph Fourier claimed in 1807 that any shape, even one with corners and jumps, could be written as a sum of sines and cosines. Lagrange doubted it. The questions it raised about convergence shaped a century of analysis.', source: ['Fourier · Théorie analytique de la chaleur, 1822', 'https://en.wikipedia.org/wiki/Fourier_series'] },
      source: ['Georgi · The Physics of Waves, section 6.2, Fourier series and the plucked string', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/651d034b498a5dceecab775b0901fbd4_MIT8_03SCF16_Text_Ch6.pdf']
    },
    {
      id: 'physics-dispersion', title: 'Find why long swell arrives before short waves',
      lesson: [
        'A storm 1000 km away raises waves of many wavelengths on deep water at the same time. Predict which reach your beach first, and how long the 100 m waves take.',
        'On deep water (deeper than about half a wavelength) a wave of wavenumber k = 2π/λ has angular frequency ω = √(gk). Its crests move at the phase velocity v_p = ω/k = √(g/k): 12.5 m/s for 100 m waves and 25 m/s for 400 m waves. The speed depends on the wavelength. A medium in which it does is dispersive.',
        'Energy does not travel with the crests. A group of waves moves at the group velocity v_g = dω/dk, which on deep water is half the phase velocity. The 100 m waves arrive after 44.5 hours and the 400 m waves after 22 hours. Long swell comes first, and the period of the arriving waves shortens through the day, which tells a forecaster how far away the storm was.'
      ],
      prose: [
        'Where does the group velocity come from? Add two waves of nearly equal wavenumber, k₁ and k₂. The sum is a fast wave at the average k and ω inside a slow envelope that depends on (k₂ − k₁)x − (ω₂ − ω₁)t. The envelope moves at Δω/Δk, which becomes dω/dk as the two waves approach each other. The crests move at ω/k and run through the envelope.',
        'For the ideal string ω = ck, the two velocities are equal, and a pulse keeps its shape. That is why the wave equation of the first part carries d’Alembert’s two shapes unchanged. When ω is not proportional to k, the parts of a pulse move at different speeds and it spreads out.',
        'The chain of masses of the last chapter is dispersive: with spacing a, ω = 2√(k/m) sin(Ka/2) for wavenumber K, so v_g = a√(k/m) cos(Ka/2). Long waves move at the string speed. At the shortest wavelength, two spacings, the group velocity is zero: neighbours move in opposition and no energy travels along.'
      ],
      math: ['ω = ω(k),   v_p = ω/k,   v_g = dω/dk', 'Deep water: ω = √(gk), v_g = v_p/2.   Ideal string: ω = ck, v_g = v_p = c.   Chain: v_g = a√(k/m) cos(Ka/2)'],
      worked: ['A boat sees crests of 25 m waves on deep water. Find how fast the crests move and how fast a group of them moves (g = 9.8 m/s²).', 'k = 2π/25 = 0.251 m⁻¹. v_p = √(9.8/0.251) = 6.25 m/s, and v_g = v_p/2 = 3.1 m/s. A crest appears at the back of the group, runs through it and vanishes at the front.'],
      check: ['A group of waves travels across deep water. Which statement is correct?', ['The group and its crests move together at ω/k', 'The crests move through the group, which travels at half their speed', 'The group moves faster than its crests'], 1, 'ω = √(gk) gives dω/dk = ω/(2k): the group velocity is half the phase velocity.'],
      mistakes: {
        0: 'That holds only when ω is proportional to k, as on an ideal string. On deep water it is proportional to √k.',
        2: 'The slope of √(gk) is smaller than √(gk)/k, so the group is slower than the crests.'
      },
      teaching: {
        predict: 'Before running the code, predict how long 100 m, 200 m and 400 m swell take to cross 1000 km, and whether the peak of a two-wave envelope moves at the crest speed.',
        columns: ['Wavelength (m)', 'Period (s)', 'Group speed (m/s)', 'Hours for 1000 km'],
        rows: [['100', '8.0', '6.2', '44.5'], ['200', '11.3', '8.8', '31.5'], ['400', '16.0', '12.5', '22.2']],
        experiment: {
          prompt: 'Find the travel time of swell, then track the peak of an envelope made of two waves.',
          inputs: [
            { id: 'swell-arrival', label: 'Period, speeds and travel time for 100, 200 and 400 m swell', code: `import math
g, distance = 9.8, 1000e3
for wavelength in (100, 200, 400):
    k = 2 * math.pi / wavelength
    w = math.sqrt(g * k)
    vp = w / k
    vg = vp / 2
    print(wavelength, round(2 * math.pi / w, 2), round(vp, 2), round(vg, 2), round(distance / vg / 3600, 1))`, observed: '100 8.01 12.49 6.24 44.5\n200 11.32 17.66 8.83 31.5\n400 16.01 24.98 12.49 22.2', explanation: 'Longer waves travel faster, both crest and group. A buoy that records the period falling from 16 s toward 8 s over a day is watching one distant storm’s waves arrive in order.' },
            { id: 'envelope-speed', label: 'Follow the envelope peak of two deep-water waves for 20 s', code: `import math
g = 9.8
k1, k2 = 2 * math.pi / 105, 2 * math.pi / 95
w1, w2 = math.sqrt(g * k1), math.sqrt(g * k2)

def envelope(x, t):
    return abs(math.cos(((k2 - k1) * x - (w2 - w1) * t) / 2))

t = 20.0
peak = max((i / 100 for i in range(0, 30000)), key=lambda x: envelope(x, t))
print(round(peak / t, 2), round((w2 - w1) / (k2 - k1), 2), round((w1 + w2) / (k1 + k2), 2))`, observed: '6.24 6.24 12.47', explanation: 'The envelope peak moves at Δω/Δk, about 6.2 m/s, while the crests inside move at about 12.5 m/s.' }
          ]
        },
        reflection: { question: 'A short pulse sent down a long optical fibre arrives longer than it left, which limits how fast data can be sent. What property of the fibre causes this?', answer: 'Dispersion: the glass and the waveguide make ω not quite proportional to k, so the range of frequencies in a short pulse travels at a range of group velocities and spreads out.' }
      },
      margin: { title: 'Tracking swell across the Pacific', text: 'In the 1960s Walter Munk and colleagues recorded long swell arriving at stations from New Zealand to Alaska and traced it back to storms near Antarctica. The steady drift in the arriving period gave the distance to each storm.', source: ['Snodgrass et al. · Propagation of ocean swell across the Pacific, 1966', 'https://en.wikipedia.org/wiki/Walter_Munk'] },
      source: ['Georgi · The Physics of Waves, section 10.2, Dispersive Media and Group Velocity', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/7a86f546565e2180f8f00e86c2ed9982_MIT8_03SCF16_Text_Ch10.pdf']
    }
  ],
  quiz: [
    { ...choice('physics-q-release-bump', 'physics-string-equation', 'A bump is raised in the middle of a long stretched string, held still and released. A short time later the string shows', ['one bump of the full height, moving away', 'two bumps of half the height, moving apart', 'one bump of the full height, still in the middle and shrinking'], 1, 'From rest, the solution is the average of the shape moving right and the shape moving left.'),
      mistakes: { 0: 'A single pulse moving one way needs a matching starting velocity, and the string started at rest.', 2: 'The wave equation moves disturbances along the string. They do not fade in place.' } },
    { ...choice('physics-q-light-end', 'physics-reflect-transmit', 'A pulse travels from a heavy string into a much lighter one at the same tension. The transmitted pulse is', ['taller than the incoming pulse, yet carries only part of the energy', 'shorter than the incoming pulse, since some of it is reflected', 'exactly as tall as the incoming pulse'], 0, 't = 2c₂/(c₁ + c₂) exceeds 1 when c₂ > c₁, while the energy fraction (c₁/c₂) t² stays below 1.'),
      mistakes: { 1: 'Heights do not add to the incoming height as energies do. The light string moves more for less energy.', 2: 'Only identical strings pass a pulse through unchanged.' } },
    { ...choice('physics-q-group-crest', 'physics-dispersion', 'In a dispersive medium, a short burst of waves is sent out. At what speed does the burst as a whole, and its energy, travel?', ['The phase velocity ω/k of its crests', 'The group velocity dω/dk', 'The speed of the slowest wavelength in the medium'], 1, 'The envelope of nearby wavelengths moves at dω/dk.'),
      mistakes: { 0: 'The crests can run ahead of or fall behind the burst. The envelope is what carries the energy.', 2: 'The burst moves at dω/dk evaluated at its own central wavelength.' } }
  ]
}
