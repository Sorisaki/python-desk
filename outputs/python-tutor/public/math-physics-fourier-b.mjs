import { mathBlock } from './math-linear.mjs'
import { fou } from './math-physics-fourier-a.mjs'

// Mathematics for physics, tranche D4, lessons 4 to 6: separation of variables for the wave equation, the heat
// equation and Laplace's equation. The eigenfunctions are the sine modes of the first lesson every time.
// Every example below was run in the bundled Python (Pyodide) before its output was written down.
const waveCode = `import math

L, c, h, a = 1.0, 2.0, 0.01, 0.3

def pluck(x):
    return h * x / a if x <= a else h * (L - x) / (L - a)

def amplitude(n):
    return 2 * h * L * L / (math.pi ** 2 * n * n * a * (L - a)) * math.sin(n * math.pi * a / L)

def displacement(x, t, modes=200):
    return sum(amplitude(n) * math.sin(n * math.pi * x / L) * math.cos(n * math.pi * c * t / L) for n in range(1, modes + 1))

def travelling(x, t):
    def odd(s):
        s = s % (2 * L)
        return pluck(s) if s <= L else -pluck(2 * L - s)
    return 0.5 * (odd(x - c * t) + odd(x + c * t))

print([round(amplitude(n) * 1000, 4) for n in range(1, 7)])
for t in (0.0, 0.1, 0.25, 0.5):
    print(t, round(displacement(0.4, t) * 1000, 4), round(travelling(0.4, t) * 1000, 4))
print(round(displacement(0.3, 0.5) * 1000, 4), round(-pluck(0.7) * 1000, 4))`

const heatCode = `import math

L, alpha, T0 = 0.2, 1.0e-4, 100.0

def series(x, t, modes=199):
    total = 0.0
    for n in range(1, modes + 1, 2):
        b = 4 * T0 / (n * math.pi)
        total += b * math.sin(n * math.pi * x / L) * math.exp(-alpha * (n * math.pi / L) ** 2 * t)
    return total

def ftcs(cells, r, t_end):
    dx = L / cells
    dt = r * dx * dx / alpha
    u = [0.0] + [T0] * (cells - 1) + [0.0]
    t = 0.0
    while t < t_end - 1e-9:
        u = [0.0] + [u[i] + r * (u[i - 1] - 2 * u[i] + u[i + 1]) for i in range(1, cells)] + [0.0]
        t += dt
    return u

tau = L * L / (alpha * math.pi ** 2)
print(round(tau, 3))
for t in (10.0, 40.0, 100.0):
    print(t, round(series(L / 2, t), 3), round(ftcs(20, 0.4, t)[10], 3), round(T0 * 4 / math.pi * math.exp(-t / tau), 3))`

const laplaceCode = `import math

def series(x, y, a=1.0, b=1.0, lid=100.0, modes=199):
    total = 0.0
    for n in range(1, modes + 1, 2):
        coef = 4 * lid / (n * math.pi)
        total += coef * math.sin(n * math.pi * x / a) * math.sinh(n * math.pi * y / a) / math.sinh(n * math.pi * b / a)
    return total

def relax(cells, lid=100.0, tol=1e-6):
    u = [[0.0] * (cells + 1) for _ in range(cells + 1)]
    for i in range(1, cells):
        u[cells][i] = lid
    sweeps = 0
    while True:
        new = [row[:] for row in u]
        change = 0.0
        for j in range(1, cells):
            for i in range(1, cells):
                new[j][i] = (u[j - 1][i] + u[j + 1][i] + u[j][i - 1] + u[j][i + 1]) / 4
                change = max(change, abs(new[j][i] - u[j][i]))
        u = new
        sweeps += 1
        if change < tol:
            return u, sweeps

print(round(series(0.5, 0.5), 4))
u, sweeps = relax(20)
print(sweeps, round(u[10][10], 4), round(series(0.5, 0.5), 4))
print(round(u[16][6], 4), round(series(0.3, 0.8), 4))`

export const blocksB = [
  mathBlock(fou.wave, 'Separate variables for a vibrating string', [
    'A guitar string of length L is fixed at both ends, pulled aside at x = a to the height h and released from rest. What does it do, why is its pitch set by the length and the tension but not by where you pluck it, and why does the timbre depend on where you pluck? The displacement u(x, t) obeys the wave equation ∂²u/∂t² = c² ∂²u/∂x², where c = √(T/μ) is set by the tension T and the mass per length μ, together with u(0, t) = u(L, t) = 0 and the initial data u(x, 0) = u₀(x), the plucked triangle, and ∂u/∂t(x, 0) = 0.',
    'Look for solutions that factor, u(x, t) = X(x) T(t). Substituting gives X T″ = c² X″ T, so T″/(c² T) = X″/X. The left side depends only on t and the right side only on x, so both equal one constant, which we write −k: X″ = −kX and T″ = −c² k T. The equation for X with X(0) = X(L) = 0 is an eigenvalue problem for the operator d²/dx², like Av = λv with functions in place of vectors. For k ≤ 0 the solutions are straight lines or sinh and cosh, and none of them returns to 0 at x = L (the second experiment). For k > 0 they are sin(√k x) and cos(√k x), the condition X(0) = 0 leaves the sine, and X(L) = 0 requires √k L = nπ. So the eigenfunctions are φₙ = sin(nπx/L) with eigenvalues kₙ = (nπ/L)², the sine modes of the first lesson. They are orthogonal for a reason you know: with these end conditions d²/dx² is symmetric for the inner product ∫ f g dx (integrate by parts twice, and the boundary terms vanish because φ = 0 at both ends). It is the spectral theorem of the symmetric-matrix lesson, now for an operator.',
    'Each mode then obeys T″ = −ωₙ² T with ωₙ = nπc/L, the oscillator of the second-order equations, and with zero initial velocity T = cos ωₙt. Adding up all modes gives u(x, t) = Σ Aₙ sin(nπx/L) cos(nπct/L), and the initial shape fixes the coefficients by the projection of the first lesson: Aₙ = (2/L) ∫ u₀ sin(nπx/L) dx. For the plucked triangle this works out to Aₙ = 2hL² sin(nπa/L) / (π² n² a (L − a)). The frequencies ωₙ = nω₁ are whole multiples of the fundamental, which is why a string has a definite pitch, and the same pitch wherever it is plucked. The amplitudes fall as 1/n², because the initial shape has a corner, and carry the factor sin(nπa/L): plucking at the middle, a = L/2, removes every even harmonic, and plucking at a third removes every third (the first experiment). Plucking close to the bridge gives the thin, bright sound of a guitar, and plucking at the middle a rounder one.',
    'There is a second description you may know from the travelling-wave lessons: two pulses, each half of the initial shape, running in opposite directions and flipping sign at each fixed end. D’Alembert found it in 1747, and Daniel Bernoulli proposed in 1753 that any motion of the string is a sum of its modes. Euler, d’Alembert and others argued for years about it, because they doubted that a shape with a corner could be a sum of smooth sines. Fourier’s heat work settled the question later. The two descriptions agree (the example prints the series and the travelling pulses side by side), and at half a period, t = L/c, the string is the mirror image of the start, turned upside down. In the language of this tranche the pluck is a vector, the amplitudes Aₙ are its coordinates in the eigenfunction basis, and the motion splits into independent oscillators, one per coordinate. That is the normal-mode picture of a chain of masses (see the generalised-eigenvalue lesson), in the limit of very many masses.'
  ], waveCode,
  '[7.8067, 2.2943, 0.3313, -0.3545, -0.386, -0.1576]\n0.0 8.5714 8.5714\n0.1 6.1905 6.1905\n0.25 -0.9524 -0.9524\n0.5 -5.7143 -5.7143\n-4.2857 -4.2857',
  ['A string is plucked exactly at its midpoint. Which harmonics are absent from the sound?', ['All even harmonics, because sin(nπ/2) = 0 for even n', 'All odd harmonics, because the midpoint is a node of them', 'None: the pluck puts energy into every mode'], 0,
    'The amplitude of mode n carries the factor sin(nπa/L). At a = L/2 this is sin(nπ/2), which is ±1 for odd n and 0 for even n. The midpoint is a node of every even mode, so a pluck there cannot drive it.'],
  { predict: 'Before running, predict which of the first six amplitudes for a = 0.3 are negative: they follow the sign of sin(0.3nπ). Then predict the displacement at x = 0.4 after half a period, using the mirror-image rule.',
    columns: ['n', 'sin(0.3 nπ)', 'Sign of Aₙ'],
    rows: [['1', '0.809', 'positive'], ['2', '0.951', 'positive'], ['3', '0.809', 'positive'], ['4', '−0.588', 'negative'], ['5', '−1.0', 'negative'], ['6', '−0.588', 'negative']],
    subgoals: [
      { lines: [3, 3], label: 'Fix the string: length, wave speed, pluck height and pluck position', note: 'Lengths in metres, c = 2 m/s, so the period 2L/c is 1 s.' },
      { lines: [5, 6], label: 'Write the initial shape as a triangle', note: 'Two straight pieces that meet at the pluck point x = a.' },
      { lines: [8, 9], label: 'Write the mode amplitude Aₙ', note: 'The closed form of the projection (2/L) ∫ pluck sin(nπx/L) dx.' },
      { lines: [11, 12], label: 'Add up the standing waves', note: 'Each mode is a fixed shape times cos(ωₙt) with ωₙ = nπc/L.' },
      { lines: [14, 18], label: 'Write the same motion as two travelling pulses', note: 'odd(s) extends the shape as an odd function of period 2L, so a pulse that reaches an end comes back inverted.' },
      { lines: [20, 23], label: 'Print the amplitudes and compare the two descriptions', note: 'Values are in millimetres. At t = 0.5, half a period, the string is the mirror image turned upside down.' }
    ],
    mistakes: { 1: 'At the midpoint the odd modes have their largest swing, since sin(nπ/2) = ±1, and the even modes have a node. A pluck there drives the odd modes hardest, and it is the even ones that vanish.', 2: 'Not every mode is driven: Aₙ has the factor sin(nπa/L), which is 0 when the pluck point is a node of mode n. At the midpoint every even mode has a node.' },
    experiment: { prompt: 'Each program tests a claim about the shape of the sound. Before running, predict which harmonics vanish for a pluck at 1/2 and at 1/3.', inputs: [
      { id: 'pluck-position', label: 'Compare the harmonic content of three plucks', code: `import math

def ratios(a):
    return [round(math.sin(n * math.pi * a) / n ** 2, 4) + 0.0 for n in range(1, 7)]

for a in (0.5, 1 / 3, 0.2):
    print(round(a, 3), ratios(a))`, observed: '0.5 [1.0, 0.0, -0.1111, 0.0, 0.04, 0.0]\n0.333 [0.866, 0.2165, 0.0, -0.0541, -0.0346, 0.0]\n0.2 [0.5878, 0.2378, 0.1057, 0.0367, 0.0, -0.0163]',
        explanation: 'The list holds sin(nπa)/n², the amplitude of mode n in units of 2h L² / (π² a (L − a)). A pluck at 0.5 has no even harmonics and a pluck at 1/3 has no third or sixth. The list for 0.2 has no fifth. The harmonics fall as 1/n² in every case, and the position of the pluck decides which are switched off.' },
      { id: 'no-other-separation', label: 'Try the other signs of the separation constant', code: `import math

print([round(math.sinh(k), 4) for k in (0.5, 1, 2, 3)])
print([round(math.sin(k), 4) for k in (0.5, 1, 2, 3)])
print([round(math.sin(k), 6) + 0.0 for k in (math.pi, 2 * math.pi, 3 * math.pi)])`, observed: '[0.5211, 1.1752, 3.6269, 10.0179]\n[0.4794, 0.8415, 0.9093, 0.1411]\n[0.0, 0.0, 0.0]',
        explanation: 'With k < 0 the solution that vanishes at x = 0 is sinh(κx), and its value at x = L, shown on the first line for L = 1, is never 0. With k > 0 the solution is sin(κx), which vanishes at x = L only for κL = π, 2π, 3π, … (third line). The fixed ends select the allowed values of k, and only k = (nπ/L)² survive.' }
    ] },
    reflection: { question: 'The modes sin(nπx/L) were first introduced as a basis by projection. Where did they come from here, and why are they orthogonal?', answer: 'They are the eigenfunctions of d²/dx² with X(0) = X(L) = 0, found by separating variables. The operator is symmetric for the inner product ∫ f g dx, because the boundary terms of two integrations by parts vanish, and eigenvectors of a symmetric operator with different eigenvalues are orthogonal: ⟨Xₘ″, Xₙ⟩ = ⟨Xₘ, Xₙ″⟩ gives (kₙ − kₘ)⟨Xₘ, Xₙ⟩ = 0. The same spectral theorem as for symmetric matrices.' } }),
  mathBlock(fou.heat, 'Separate variables for the heat equation', [
    'A metal rod 0.2 m long, with thermal diffusivity α = 1.0 × 10⁻⁴ m²/s (about that of copper), is at a uniform 100 °C. At t = 0 both ends are pressed against ice and held at 0 °C. How long until the middle has cooled to 50 °C, and why does the temperature profile become smooth and round so quickly, whatever its starting shape? The temperature u(x, t) obeys the heat equation ∂u/∂t = α ∂²u/∂x²: heat flows from hot to cold in proportion to the gradient, so a point cools when the profile curves downward around it, where u_xx < 0. Joseph Fourier introduced the series that bear his name to solve exactly this problem, in a memoir presented to the Institut de France in 1807 and published as Théorie analytique de la chaleur in 1822.',
    'Try u = X(x) T(t) again. Then X T′ = α X″ T, so T′/(αT) = X″/X = −k. The space problem is the one from the string: X″ = −kX with X(0) = X(L) = 0, the same modes sin(nπx/L) and the same kₙ = (nπ/L)². Only the time equation differs. It is T′ = −α kₙ T, of first order, whose solution is the decay T = e^{−α kₙ t}, not an oscillation. So u(x, t) = Σ bₙ sin(nπx/L) e^{−α n² π² t / L²}, where bₙ = (2/L) ∫ u(x, 0) sin(nπx/L) dx is the projection of the first lesson. The wave equation and the heat equation have the same eigenbasis and different dynamics: the wave equation turns each coordinate into an oscillator c̈ = −ω²c, and the heat equation turns it into a decay ċ = −λc. For the rod at a uniform 100 °C, the initial profile is the square wave of the series lesson on (0, L), so bₙ = 400/(nπ) for odd n.',
    'Mode n decays with time constant τₙ = L²/(α n² π²) = τ₁/n². Mode 3 dies nine times faster than mode 1 and mode 10 a hundred times faster, so after a short while only the fundamental is left and u ≈ (400/π) sin(πx/L) e^{−t/τ₁}: a smooth round hump that halves every τ₁ ln 2. Here τ₁ = L²/(απ²) = 40.5 s. The middle sits at (400/π) e^{−t/τ₁} = 50 °C when t = τ₁ ln(8/π) ≈ 37.9 s, which answers the opening question. It also explains the smoothing: a bump of wavelength λ decays at a rate proportional to 1/λ², so sharp detail disappears first. The same mechanism makes all of the amplitudes of the series lesson fall faster the smoother the start. At early times the higher modes still matter: at t = 10 s the first mode alone predicts 99.5 °C at the middle and the full series gives 94.9 °C, because mode 3 has the opposite sign at x = L/2.',
    'To compute without a series, cut the rod into N cells of width Δx and replace the second derivative by a difference: each interior value becomes u_i ← u_i + r (u_{i−1} − 2u_i + u_{i+1}), where r = αΔt/Δx². This explicit scheme is the Euler step of the first-order lessons, applied to the system of cell temperatures. It works for r ≤ 1/2 and fails above it, and the reason is linear algebra. The vectors (sin(kπi/N)) over i are exact eigenvectors of the second-difference matrix, with eigenvalues −4 sin²(kπ/2N) (the second experiment checks it), so one step multiplies the kth mode by 1 − 4r sin²(kπ/2N). For the shortest waves this is about 1 − 4r. Its size stays at most 1 only if r ≤ 1/2: at r = 0.52 the factor is −1.08, the sawtooth part of the profile flips sign and grows by 8 % every step. A scheme is stable exactly when every mode’s factor is. With Δx = 0.01 m the limit is Δt ≤ 0.5 Δx²/α = 0.5 s, and halving Δx forces a four times smaller step.'
  ], heatCode,
  '40.528\n10.0 94.931 94.982 99.484\n40.0 47.449 47.217 47.455\n100.0 10.798 10.699 10.798',
  ['A rod’s initial profile contains the modes n = 1 and n = 3. How much faster does mode 3 decay than mode 1?', ['Nine times, since the decay rate grows like n²', 'Three times, since mode 3 has three times the wavenumber', 'The same, since both obey the same heat equation'], 0,
    'The decay rate of mode n is α(nπ/L)², proportional to n². Tripling n multiplies the rate by 9, so τ₃ = τ₁/9.'],
  { predict: 'Before running, predict the first time constant τ₁ = L²/(απ²) and whether the one-mode estimate at t = 10 s is above or below the full series at the middle of the rod.',
    columns: ['t (s)', 'What is left in the middle', 'Series at x = L/2 (°C)'],
    rows: [['10', 'All the odd modes still count, and mode 3 enters with a minus sign', '94.931'], ['40', 'About one time constant: the first mode has fallen to 1/e of 127.3', '47.449'], ['100', 'Only the first mode matters', '10.798']],
    subgoals: [
      { lines: [3, 3], label: 'Fix the rod: length, diffusivity and starting temperature', note: 'SI units: metres, m²/s, degrees Celsius above the ice.' },
      { lines: [5, 10], label: 'Write the series solution', note: 'Each odd mode keeps its projection 400/(nπ) and decays at its own rate.' },
      { lines: [12, 20], label: 'Write the explicit finite-difference scheme', note: 'The list comprehension builds the whole new profile from the old one in one go.' },
      { lines: [22, 23], label: 'Compute the first time constant', note: 'τ₁ = L²/(απ²).' },
      { lines: [24, 25], label: 'Compare series, finite differences and one mode', note: 'The three columns after the time are the full series, the grid and the first mode alone.' }
    ],
    mistakes: { 1: 'The decay rate is α times k = (nπ/L)², so it goes as the square of n, not as n. Tripling the wavenumber multiplies the rate by 9.', 2: 'Same equation, different eigenvalue. Each mode has its own kₙ = (nπ/L)², and kₙ sets its decay rate.' },
    experiment: { prompt: 'Each program tests the stability claim. Before running, predict which values of r keep the profile bounded.', inputs: [
      { id: 'ftcs-blowup', label: 'Run the explicit scheme at r = 0.4, 0.5 and 0.52', code: `def run(r, steps, cells=20):
    u = [0.0] + [100.0] * (cells - 1) + [0.0]
    for _ in range(steps):
        u = [0.0] + [u[i] + r * (u[i - 1] - 2 * u[i] + u[i + 1]) for i in range(1, cells)] + [0.0]
    return max(abs(v) for v in u)

for r in (0.4, 0.5, 0.52):
    print(r, [round(run(r, steps), 3) for steps in (50, 200)])`, observed: '0.4 [77.025, 17.55]\n0.5 [67.847, 10.6]\n0.52 [85.487, 350590.148]',
        explanation: 'Each row prints the largest absolute temperature after 50 and after 200 steps. At r = 0.4 and r = 0.5 the profile decays. At r = 0.52, only a little over the limit, it falls at first and then explodes to 350 590 °C: the fastest sawtooth mode grows by 8 % per step from the corners of the initial profile.' },
      { id: 'sine-vectors-eigen', label: 'Check that the sine vectors are eigenvectors of the difference matrix', code: `import math

cells = 20
def second_difference(v):
    return [v[i - 1] - 2 * v[i] + v[i + 1] for i in range(1, cells)]

for k in (1, 5, 19):
    v = [math.sin(k * math.pi * i / cells) for i in range(cells + 1)]
    lam = -4 * math.sin(k * math.pi / (2 * cells)) ** 2
    print(k, round(max(abs(a - lam * b) for a, b in zip(second_difference(v), v[1:-1])), 12), round(lam, 4))
for r in (0.4, 0.5, 0.6):
    print(r, [round(1 + r * (-4 * math.sin(k * math.pi / (2 * cells)) ** 2), 4) for k in (1, 10, 19)])`, observed: '1 0.0 -0.0246\n5 0.0 -0.5858\n19 0.0 -3.9754\n0.4 [0.9902, 0.2, -0.5902]\n0.5 [0.9877, 0.0, -0.9877]\n0.6 [0.9852, -0.2, -1.3852]',
        explanation: 'The first three lines show that the second difference of sin(kπi/N) equals λ times the same vector, with a residual of 0 to twelve places, and give λ for k = 1, 5 and 19. The last three lines give the amplification factors 1 + rλ of modes 1, 10 and 19. For r ≤ 0.5 all of them lie between −1 and 1. At r = 0.6 the shortest wave has factor −1.385 and grows.' }
    ] },
    reflection: { question: 'Both the string and the rod expand in the same sine modes. What differs, and what does that predict about how each responds to a sharp corner in the initial profile?', answer: 'The time part differs: cos(ωₙt) for the string, e^{−αkₙt} for the rod. In the string the high modes keep their amplitude and keep oscillating, so a corner travels and persists (it is carried by the two pulses). In the rod mode n dies at a rate proportional to n², so the corner is erased almost immediately and the profile becomes smooth.' } }),
  mathBlock(fou.laplace, 'Solve Laplace’s equation on a rectangle', [
    'A square metal plate 1 m on a side has its top edge held at 100 °C by a heater and its other three edges at 0 °C by ice. Long after switching on, the temperature has stopped changing. What is it at the centre, and at a point 80 % of the way up? Setting ∂u/∂t = 0 in the two-dimensional heat equation leaves Laplace’s equation u_xx + u_yy = 0. It also governs the electrostatic potential in empty space, as the electric potential lesson of the Physics course shows. It is an equilibrium, a boundary-value problem with no time in it. Laplace used it in his work on the gravitational attraction of the planets around 1782, and its solutions are called harmonic functions.',
    'On the rectangle 0 < x < a, 0 < y < b, take u = 0 on the sides and bottom and u = f(x) on top. Try u = X(x) Y(y): X″/X = −Y″/Y = −k. The x problem is the same one again, X″ = −kX with X(0) = X(a) = 0, giving the modes sin(nπx/a) and k = (nπ/a)². The y equation is Y″ = +kY, with the opposite sign, because the two second derivatives must cancel. Its solutions grow and decay exponentially instead of oscillating, and Y(0) = 0 leaves sinh(nπy/a). So u = Σ Bₙ sin(nπx/a) sinh(nπy/a) / sinh(nπb/a), where dividing by sinh(nπb/a) makes the coefficient of each mode its value on the top edge, and Bₙ = (2/a) ∫ f sin(nπx/a) dx is the projection of the top-edge data. For f = 100 and a = b = 1, Bₙ = 400/(nπ) for odd n.',
    'Two features of this formula carry over to every harmonic function. First, the high modes live near the heated edge: at height y the nth mode is multiplied by sinh(nπy/a)/sinh(nπb/a), about e^{−nπ(b−y)/a}. At the middle height it is 0.2 for n = 1 and 10⁻⁶ for n = 9 (the first experiment). The interior is a smoothed version of the boundary data, and the sharp corner of the data is felt only near the edge. Second, the temperature at the centre is the average of the four edge temperatures. Four rotated copies of this problem, with each edge hot in turn, add up to a plate at a uniform 100 °C, so each centre value is 100/4 = 25 °C by symmetry, and the series gives 25.0000. In general a harmonic function equals its average over any circle around a point (the mean-value property) and takes its largest and smallest values on the boundary (the maximum principle), so a steady plate has no hot spot inside. We state these properties here and check them in the examples.',
    'The mean-value property is also a method. Put the plate on a grid and replace each interior value by the average of its four neighbours, over and over: Jacobi relaxation. It is the explicit heat step at r = 1/4, the largest step that is stable in two dimensions, so the iteration is a pretend time evolution towards the steady state. It converges to the series answer up to the discretisation error of order Δx² (the example prints 55.60 from a 20-cell grid and 55.69 from the series at the point (0.3, 0.8)). The speed is set by the eigenvalues of the iteration, whose slowest mode, one half-wave in each direction, is multiplied by cos(π/N) each sweep. The sweeps needed therefore grow like N²: 48, 190 and 700 for N = 4, 8 and 16, four times more each time the grid is refined. Gauss–Seidel, which uses each new value as soon as it is computed, needs about half as many (the second experiment).'
  ], laplaceCode,
  '25.0\n1060 24.9999 25.0\n55.5975 55.6852',
  ['In the rectangle problem the x-equation gives sin(nπx/a). What does the y-equation give, and why?', ['sinh(nπy/a): the sign in Y″ = +kY is opposite to the one in X″ = −kX, so Y grows and decays exponentially', 'sin(nπy/a): both directions oscillate in the same way', 'e^{−nπ(b−y)/a} alone, because the temperature must die away from the hot edge'], 0,
    'The two second derivatives have to cancel, u_xx = −u_yy, so if x oscillates then y cannot. Y″ = +kY has exponential solutions, and Y(0) = 0 selects sinh(nπy/a). The factor 1/sinh(nπb/a) then fixes the value at the top edge.'],
  { predict: 'Before running, predict the temperature at the centre of the plate from symmetry alone. Then predict whether the 20-cell relaxation is closer to the series at the centre or at the point (0.3, 0.8) near the heated edge.',
    columns: ['Quantity', 'Reasoning', 'Value (°C)'],
    rows: [['Centre, by symmetry', 'Four rotated copies add up to a plate at 100 °C', '25.0'], ['Series at (0.5, 0.5)', '199 modes, odd n only', '25.0'], ['Relaxation, 20 cells', '1060 sweeps until the change is below 10⁻⁶', '24.9999'], ['Point (0.3, 0.8)', 'Relaxation 55.5975 against series 55.6852', 'differ by 0.09']],
    subgoals: [
      { lines: [3, 8], label: 'Write the series solution', note: 'sinh(nπy/a)/sinh(nπb/a) is 0 at the bottom and 1 at the top edge.' },
      { lines: [10, 25], label: 'Write Jacobi relaxation', note: 'Each sweep builds a new grid from the old one, so every average uses values from the same sweep.' },
      { lines: [11, 13], label: 'Set up the grid with the hot top edge', note: '[0.0] * (cells + 1) is safe inside a comprehension that makes a new row each time.' },
      { lines: [16, 16], label: 'Copy every row before changing anything', note: '[row[:] for row in u] copies the rows, so the new grid shares nothing with the old.' },
      { lines: [27, 30], label: 'Compare relaxation with the series', note: 'u[j][i] is the value at height j/20 and distance i/20 along the plate.' }
    ],
    mistakes: { 1: 'If both directions oscillated, u_xx + u_yy would be −2k u, not 0. The second derivatives in the two directions must cancel, so one oscillates and the other grows and decays.', 2: 'e^{−nπ(b−y)/a} alone does decay away from the hot top edge, but at the bottom edge y = 0 it equals e^{−nπb/a}, small and not zero, so it cannot meet the cold boundary exactly. The combination sinh(nπy/a) vanishes at y = 0 and still rises towards the top edge.' },
    experiment: { prompt: 'Each program tests a claim about harmonic functions. Before running, predict how the 9th mode compares with the 1st at the middle height.', inputs: [
      { id: 'decay-from-edge', label: 'Compare mode sizes at two heights', code: `import math

for y in (0.5, 0.9):
    print(y, [round(math.sinh(n * math.pi * y) / math.sinh(n * math.pi), 6) for n in (1, 3, 9)])`, observed: '0.5 [0.199268, 0.008983, 1e-06]\n0.9 [0.729208, 0.389661, 0.059165]',
        explanation: 'At the middle height mode 1 keeps 20 % of its top-edge size, mode 3 less than 1 % and mode 9 one millionth. At 90 % of the height the higher modes are still alive. The detail in the boundary data reaches only a distance of order (wavelength)/(2π) into the plate.' },
      { id: 'sweeps-vs-grid', label: 'Count sweeps as the grid is refined', code: `def sweeps_needed(cells, gauss, tol=1e-6):
    u = [[0.0] * (cells + 1) for _ in range(cells + 1)]
    for i in range(1, cells):
        u[cells][i] = 100.0
    count = 0
    while True:
        old = u if gauss else [row[:] for row in u]
        change = 0.0
        for j in range(1, cells):
            for i in range(1, cells):
                value = (old[j - 1][i] + old[j + 1][i] + old[j][i - 1] + old[j][i + 1]) / 4
                change = max(change, abs(value - u[j][i]))
                u[j][i] = value
        count += 1
        if change < tol:
            return count

for cells in (4, 8, 16):
    print(cells, sweeps_needed(cells, False), sweeps_needed(cells, True))`, observed: '4 48 26\n8 190 102\n16 700 372',
        explanation: 'The columns are the number of cells, the Jacobi sweeps and the Gauss–Seidel sweeps. Each doubling of the grid multiplies the sweeps by about 4, since the slowest mode is reduced by cos(π/N) ≈ 1 − π²/(2N²) per sweep. Gauss–Seidel needs about half as many sweeps as Jacobi.' }
    ] },
    reflection: { question: 'The same sine modes appeared in the string, the rod and the plate. What differs between the three, and what stays the same?', answer: 'The space problem X″ = −kX with fixed ends is the same, so the modes sin(nπx/L) and the projection recipe for the coefficients are the same. What differs is the second equation: T″ = −c²kT (oscillation), T′ = −αkT (decay) and Y″ = +kY (exponential change in space). The sign and order of that equation decide whether the equation describes a wave, a diffusion or an equilibrium.' } })
]

export const readingB = {
  [fou.wave]: { heading: 'Separate variables for a vibrating string', prose: ['Writing u = X(x) T(t) in u_tt = c² u_xx gives X″ = −kX and T″ = −c²kT. The fixed ends X(0) = X(L) = 0 make this an eigenvalue problem with eigenfunctions sin(nπx/L) and eigenvalues (nπ/L)². Each mode oscillates at ωₙ = nπc/L, so the frequencies are whole multiples of the fundamental. The coefficients are projections of the initial shape: Aₙ = (2/L) ∫ u₀ sin(nπx/L) dx.', 'A pluck at x = a gives Aₙ proportional to sin(nπa/L)/n². Plucking at the midpoint removes the even harmonics. The standing-wave series agrees with the two travelling pulses of d’Alembert.'],
    prompt: 'A string of length 1 m is released from the shape u₀ = 0.02 sin(2πx) at rest. Find u(x, t) for wave speed c.',
    answer: 'The shape is already mode n = 2 with amplitude 0.02, so the other coefficients are 0 and u(x, t) = 0.02 sin(2πx) cos(2πct). It oscillates at frequency c Hz (ω₂ = 2πc) with its node fixed at x = 1/2.',
    source: ['John R. Taylor, Classical Mechanics · the chapter on continuum mechanics, the wave equation and standing waves (restricted copy, section to check locally)', 'https://uscibooks.aip.org/books/classical-mechanics/'] },
  [fou.heat]: { heading: 'Separate variables for the heat equation', prose: ['Writing u = X(x) T(t) in u_t = α u_xx gives the same modes as the string with the time equation T′ = −αkT, so u = Σ bₙ sin(nπx/L) e^{−αn²π²t/L²}. Mode n decays with time constant τ₁/n², so high modes vanish first and any profile becomes smooth and round.', 'The explicit scheme u_i ← u_i + r (u_{i−1} − 2u_i + u_{i+1}) with r = αΔt/Δx² multiplies the kth sine vector by 1 − 4r sin²(kπ/2N) per step. It is stable exactly when r ≤ 1/2.'],
    prompt: 'A rod of length 0.5 m with α = 1.0 × 10⁻⁴ m²/s has its ends held at 0. How long does the first mode take to fall to 1/e of its size?',
    answer: 'τ₁ = L²/(απ²) = 0.25 / (1.0 × 10⁻⁴ × 9.8696) = 253.3 s, about 4.2 minutes. Note the dependence on L²: a rod twice as long takes four times as long.',
    source: ['Strauss, Partial Differential Equations: An Introduction · the chapters on diffusion and on boundary problems (chapter-level, section to check locally; not in the local library)', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/'] },
  [fou.laplace]: { heading: 'Solve Laplace’s equation on a rectangle', prose: ['Writing u = X(x) Y(y) in u_xx + u_yy = 0 gives X″ = −kX and Y″ = +kY. With u = 0 on three edges the x modes are sin(nπx/a) and the y profile is sinh(nπy/a), so u = Σ Bₙ sin(nπx/a) sinh(nπy/a)/sinh(nπb/a) with Bₙ the projection of the top-edge data.', 'Harmonic functions equal their average over circles and take their extreme values on the boundary. Relaxation replaces each grid value by the average of its four neighbours until nothing changes, in about N² sweeps for an N-cell grid.'],
    prompt: 'For the square plate with 100 °C on the top edge only, what is the temperature at the centre without using the series?',
    answer: 'Four copies of the problem, each rotated a quarter turn so that a different edge is hot, add up to a plate at 100 °C everywhere. By symmetry each copy has the same value at the centre, so each centre value is 100/4 = 25 °C.',
    source: ['Boas, Mathematical Methods in the Physical Sciences · the chapter on partial differential equations (chapter-level, section to check locally; not in the local library)', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/'] }
}
