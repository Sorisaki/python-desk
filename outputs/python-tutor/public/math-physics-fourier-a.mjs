import { mathBlock } from './math-linear.mjs'

// Mathematics for physics, tranche D4 (Fourier series and first PDEs), lessons 1 to 3: functions as vectors,
// Fourier series as projection, and the complex form with the discrete transform.
// Plan: research/roadmap-plan/physics-de-specs.md. Every example below was run in the bundled Python (Pyodide)
// before its output was written down.
export const fou = {
  innerProduct: 'de-function-inner-product', series: 'de-fourier-series', complex: 'de-fourier-complex',
  wave: 'de-wave-separation', heat: 'de-heat', laplace: 'de-laplace'
}

export const integrateDef = `import math

def integrate(f, a, b, n=2000):
    h = (b - a) / n
    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h

def inner(f, g, a, b):
    return integrate(lambda x: f(x) * g(x), a, b)
`

export const dftDef = `import math

def dft(x):
    n = len(x)
    out = []
    for k in range(n):
        total = 0j
        for j in range(n):
            angle = -2 * math.pi * k * j / n
            total += x[j] * (math.cos(angle) + 1j * math.sin(angle))
        out.append(total)
    return out
`

const innerProductCode = `import math

def integrate(f, a, b, n=2000):
    h = (b - a) / n
    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h

def inner(f, g, a, b):
    return integrate(lambda x: f(x) * g(x), a, b)

def mode(n):
    return lambda x: math.sin(n * math.pi * x)

shape = lambda x: x * (1 - x)
print([[round(inner(mode(m), mode(n), 0, 1), 6) + 0.0 for n in (1, 2, 3)] for m in (1, 2, 3)])
coeffs = [2 * inner(shape, mode(n), 0, 1) for n in range(1, 6)]
print([round(c, 6) + 0.0 for c in coeffs])
approx = sum(c * mode(n)(0.5) for n, c in zip(range(1, 6), coeffs))
print(round(approx, 6), shape(0.5))`

const seriesCode = `import math

def integrate(f, a, b, n=4000):
    h = (b - a) / n
    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h

def square(x):
    return 1.0 if x % (2 * math.pi) < math.pi else -1.0

def b_coef(f, n):
    return integrate(lambda x: f(x) * math.sin(n * x), -math.pi, math.pi) / math.pi

print([round(b_coef(square, n), 5) + 0.0 for n in range(1, 8)])
print(round(4 / math.pi, 5), round(4 / (3 * math.pi), 5))

def partial(x, N):
    return sum(4 / (n * math.pi) * math.sin(n * x) for n in range(1, N + 1, 2))

for x in (0.5, 1.5):
    print(x, [round(partial(x, N), 4) for N in (1, 3, 5, 21)])`

const complexCode = dftDef + `
n = 8
x = [1 + 2 * math.cos(2 * math.pi * j / n) + 0.5 * math.sin(2 * math.pi * 3 * j / n) for j in range(n)]
X = dft(x)
print([round(abs(c) / n, 4) for c in X])
print([round(c.real / n, 4) + 0.0 for c in X][:4], [round(c.imag / n, 4) + 0.0 for c in X][:4])
print(round(sum(v * v for v in x), 6), round(sum(abs(c) ** 2 for c in X) / n, 6))`

export const blocksA = [
  mathBlock(fou.innerProduct, 'Treat functions as vectors', [
    'A guitar string of length 1 m is pulled aside and let go. Its shape at the instant of release is a function u(x). The sound it makes is a mixture of pure tones, the shapes sin(πx), sin(2πx), sin(3πx), …, and the question is how much of each tone is in the pluck. In Linear Algebra you answered the same question for arrows: in an orthonormal frame the coordinate along each axis is one dot product. This lesson shows that a function can be treated as a vector, so that the same one-line recipe finds the amount of each tone.',
    'Sample u at n points x₁, …, xₙ. The list (u(x₁), …, u(xₙ)) is a vector in n dimensions, and the dot product of two sampled functions is Σ f(xᵢ) g(xᵢ). It grows with n, so multiply by the spacing Δx. The result Σ f(xᵢ) g(xᵢ) Δx is a midpoint-rule sum, and as n grows it tends to the integral ⟨f, g⟩ = ∫ f(x) g(x) dx over the interval. That integral is the inner product of two functions. It has the properties of the dot product: ⟨f, g⟩ = ⟨g, f⟩, it is linear in each argument, and ⟨f, f⟩ = ∫ f² is positive unless f is the zero function. So ‖f‖ = √⟨f, f⟩ is a length, f and g are orthogonal when ⟨f, g⟩ = 0, and |⟨f, g⟩| ≤ ‖f‖‖g‖ holds as it does for arrows. This picture of a function as one point in a space with infinitely many axes grew out of Fourier’s work on heat in the 1820s and Hilbert’s work on integral equations in the first decade of the 1900s.',
    'On [0, L] the modes φₙ(x) = sin(nπx/L) are orthogonal to each other. The identity sin A sin B = ½[cos(A − B) − cos(A + B)] turns ⟨φₘ, φₙ⟩ into integrals of cosines over whole half-periods, which vanish unless m = n. What is left is ⟨φₘ, φₙ⟩ = (L/2) when m = n and 0 otherwise. The modes are orthogonal but not unit vectors: ‖φₙ‖² = L/2. Now suppose f = Σ cₙ φₙ. Taking the inner product with φₙ kills every term but the nth, so ⟨f, φₙ⟩ = cₙ L/2, and cₙ = ⟨f, φₙ⟩ / ⟨φₙ, φₙ⟩ = (2/L) ∫ f φₙ dx. It is the recipe cᵢ = eᵢ·v from the orthonormal-frame lesson, with the division by ‖φₙ‖² that a vector that is not of unit length needs. The term cₙφₙ is the projection of f onto φₙ. The sum of the first N terms is the closest function to f in the span of φ₁, …, φ_N, because the leftover f − Σ cₙφₙ is orthogonal to each φₙ, which is the least-squares condition from Linear Algebra.',
    'Two warnings. First, orthogonality belongs to a pair of functions together with an interval. The functions sin x and cos 2x are orthogonal on [−π, π] but not on [0, π], where ⟨sin x, cos 2x⟩ = −2/3, and sin x and sin 2x are orthogonal on [0, π] but not on [0, 2] (the first experiment). Second, the dot-product recipe needs an orthogonal set. For 1, x and x² on [0, 1], which lean on each other heavily, the recipe rebuilds the wrong function (the second experiment). The cure is Gram–Schmidt, the loop of the orthonormalisation lesson with ⟨f, g⟩ = ∫ f g in place of the dot product. It gives 1, x − 1/2 and x² − x + 1/6, the Legendre polynomials rescaled to [0, 1]. Whether a list of orthogonal functions is also complete, so that every function can be rebuilt from it, is a deeper question. The next lesson states the answer for the sine and cosine modes, and the examples check it.'
  ], innerProductCode,
  '[[0.5, 0.0, 0.0], [0.0, 0.5, 0.0], [0.0, 0.0, 0.5]]\n[0.258012, 0.0, 0.009556, 0.0, 0.002064]\n0.25052 0.25',
  ['On [0, 1], ⟨f, sin(πx)⟩ = 0.3. What is the coefficient c₁ of sin(πx) when f = Σ cₙ sin(nπx)?', ['0.6', '0.3', '0.15'], 0,
    'Since ⟨φ₁, φ₁⟩ = 1/2 on [0, 1], c₁ = 0.3 / (1/2) = 0.6. The mode is not a unit vector, so its coordinate is the overlap divided by its squared length.'],
  { predict: 'Before running, predict the 3 × 3 table of ⟨φₘ, φₙ⟩ for m, n = 1, 2, 3 on [0, 1]: which entries are 0 and what is the diagonal? Then predict which of the five coefficients of x(1 − x) vanish. The shape is symmetric about x = 1/2.',
    columns: ['Mode n', 'cₙ = 2⟨f, φₙ⟩', 'Value'],
    rows: [['1', '8 / π³', '0.258012'], ['2', '0, because φ₂ is antisymmetric about ½ and f is symmetric', '0.0'], ['3', '8 / (27π³)', '0.009556'], ['4', '0, the same symmetry', '0.0'], ['5', '8 / (125π³)', '0.002064']],
    subgoals: [
      { lines: [3, 5], label: 'Add up one strip at a time to approximate an integral', note: 'The midpoint of strip i is a + (i + 0.5) h, as in the accumulation lessons.' },
      { lines: [7, 8], label: 'Define the inner product as the integral of a product', note: 'The lambda builds the product function f·g without naming it.' },
      { lines: [10, 11], label: 'Build mode n as a function', note: 'mode(2) is a function you can call, mode(2)(0.25) = sin(π/2).' },
      { lines: [13, 14], label: 'Print the table of inner products', note: 'Orthogonal modes give 0 off the diagonal and 1/2 on it.' },
      { lines: [15, 16], label: 'Project the shape onto each mode', note: 'The factor 2 is 2/L with L = 1, the division by ⟨φ, φ⟩ = 1/2.' },
      { lines: [17, 18], label: 'Rebuild the shape at x = 1/2 from five modes', note: 'The sum is the five-term approximation. Compare it with the exact value 0.25.' }
    ],
    mistakes: { 1: '0.3 is the inner product, not the coefficient. They agree only for a unit vector, and ⟨φ₁, φ₁⟩ = 1/2 here, so the division by it doubles the number.', 2: '0.15 multiplies by 1/2. The recipe divides by ⟨φ₁, φ₁⟩ = 1/2, which doubles the number.' },
    experiment: { prompt: 'Each program changes what is orthogonal to what. Before running, predict which pairs give 0.', inputs: [
      { id: 'interval-matters', label: 'Change the interval or the pair', code: integrateDef + `
s1 = lambda x: math.sin(x)
s2 = lambda x: math.sin(2 * x)
c2 = lambda x: math.cos(2 * x)
for name, f, g, a, b in (("sin x, sin 2x on [0, pi]", s1, s2, 0, math.pi),
                         ("sin x, cos 2x on [0, pi]", s1, c2, 0, math.pi),
                         ("sin x, cos 2x on [-pi, pi]", s1, c2, -math.pi, math.pi),
                         ("sin x, sin 2x on [0, 2]", s1, s2, 0, 2)):
    print(name, round(inner(f, g, a, b), 4) + 0.0)`, observed: 'sin x, sin 2x on [0, pi] 0.0\nsin x, cos 2x on [0, pi] -0.6667\nsin x, cos 2x on [-pi, pi] 0.0\nsin x, sin 2x on [0, 2] 0.5012',
        explanation: 'The pair sin x, sin 2x is orthogonal on [0, π] and not on [0, 2]. The pair sin x, cos 2x has inner product −2/3 on [0, π] but 0 on [−π, π], where one factor is odd and the other even. Orthogonality is a property of two functions on an interval, not of the functions alone.' },
      { id: 'gram-schmidt-functions', label: 'Use the recipe on 1, x, x² and then on a Gram–Schmidt basis', code: `n = 400
xs = [(i + 0.5) / n for i in range(n)]

def inner(u, v):
    return sum(a * b for a, b in zip(u, v)) / n

def gram_schmidt(vectors):
    basis = []
    for v in vectors:
        u = list(v)
        for q in basis:
            c = inner(q, u) / inner(q, q)
            u = [a - c * b for a, b in zip(u, q)]
        basis.append(u)
    return basis

def rebuild(f, basis):
    coeffs = [inner(f, e) / inner(e, e) for e in basis]
    return [sum(c * e[i] for c, e in zip(coeffs, basis)) for i in range(n)]

raw = [[1.0 for x in xs], list(xs), [x * x for x in xs]]
f = [1 + 2 * x + 3 * x * x for x in xs]
for name, basis in (("raw 1, x, x^2", raw), ("after Gram-Schmidt", gram_schmidt(raw))):
    back = rebuild(f, basis)
    print(name, round(max(abs(a - b) for a, b in zip(f, back)), 6))
mid = gram_schmidt(raw)[2]
print([round(mid[i], 4) for i in (0, n // 2, n - 1)], [round(x * x - x + 1 / 6, 4) for x in (xs[0], xs[n // 2], xs[-1])])`, observed: 'raw 1, x, x^2 9.901578\nafter Gram-Schmidt 0.0\n[0.1654, -0.0833, 0.1654] [0.1654, -0.0833, 0.1654]',
        explanation: 'Here a function is a list of 400 samples and the inner product is the sum of products divided by 400. The recipe c = ⟨f, e⟩ / ⟨e, e⟩ applied to the raw powers misses f = 1 + 2x + 3x² by almost 10, because the three functions overlap. After Gram–Schmidt the three functions are orthogonal and the same recipe rebuilds f to within rounding. The third function is x² − x + 1/6, as the lesson says: both lines of the last output agree.' }
    ] },
    reflection: { question: 'Why is cₙ = ⟨f, φₙ⟩ / ⟨φₙ, φₙ⟩ and not just ⟨f, φₙ⟩, and what would break if the modes were not orthogonal?', answer: 'Taking the inner product of f = Σ cₘφₘ with φₙ gives cₙ⟨φₙ, φₙ⟩ only because ⟨φₘ, φₙ⟩ = 0 for m ≠ n. The division removes the length of φₙ, which is √(1/2) here, not 1. If the modes overlapped, every term would contribute and each coordinate would need a system of equations, as for a slanted frame. Gram–Schmidt turns an overlapping list into an orthogonal one first.' } }),
  mathBlock(fou.series, 'Write a periodic function as a Fourier series', [
    'A function generator drives a speaker with a ±1 V square wave at 100 Hz. A spectrum analyser shows lines only at 100, 300, 500 Hz, … and their heights fall as 1, 1/3, 1/5, …. An amplifier that passes only the first few of them rounds the corners and leaves a ringing overshoot. Why those harmonics, why those heights, and how many must the amplifier pass before the output looks like a square wave? Everything follows from the projection recipe of the last lesson, applied to a new orthogonal list.',
    'On [−π, π] the functions 1, cos x, sin x, cos 2x, sin 2x, … are mutually orthogonal, with ⟨1, 1⟩ = 2π and ⟨cos nx, cos nx⟩ = ⟨sin nx, sin nx⟩ = π. (A wave of period T uses x = 2πt/T.) The Fourier series of a function f of period 2π is f(x) = a₀/2 + Σ (aₙ cos nx + bₙ sin nx), and each coefficient is a projection: aₙ = (1/π) ∫ f cos nx dx and bₙ = (1/π) ∫ f sin nx dx, with a₀/2 the average of f. These are the recipe cₙ = ⟨f, φₙ⟩ / ⟨φₙ, φₙ⟩ with the lengths above. For the square wave (+1 on (0, π), −1 on (−π, 0)) every aₙ is 0, because an odd function has no overlap with the even cosines, and bₙ = 4/(nπ) for odd n and 0 for even n. The missing even harmonics come from a symmetry, f(x + π) = −f(x), not from an accident: the nth harmonic satisfies sin(n(x + π)) = (−1)ⁿ sin nx, which flips sign only for odd n.',
    'The partial sum S_N, the sum of the terms up to harmonic N, is the projection of f onto the first N sines and cosines. By the Pythagoras of orthogonal functions (the formula |v|² = Σ cᵢ² of the orthonormal-frame lesson), the mean square of f equals a₀²/4 + ½ Σ (aₙ² + bₙ²), called Parseval’s relation, and the mean-square error left after N terms is the half-sum of the squared amplitudes that were dropped. For the square wave the rms error is √(1 − ½ Σ (4/nπ)²) over the odd n up to N. It is about 0.26 at N = 5 and 0.063 at N = 101: it falls like 1/√N. The error at a single point behaves differently. Near the jump the partial sums overshoot to about 1.179 for a wave of height 1, about 9 % of the jump of 2, however many terms are kept. The peak moves closer to the jump and gets narrower, but never lower. Henry Wilbraham saw this in 1848 and J. Willard Gibbs described it in letters of 1898 and 1899, and it is called the Gibbs phenomenon. The mean-square error goes to zero while the peak error does not: these are two different kinds of convergence.',
    'How fast the amplitudes fall depends on how smooth f is. A jump gives amplitudes of order 1/n, a corner (f continuous, its slope jumping) gives 1/n², and a function with continuous derivatives of every order gives amplitudes that fall faster than any power of n. The second experiment compares the three: the ninth harmonic of a square wave has one ninth of the amplitude of the first, the triangle wave one eighty-first, and the smooth wave about 10⁻⁸ of it. So sharp edges in a signal need a wide bandwidth, a plucked string with a corner needs many modes, and heat flow will smooth every profile quickly in the lessons after next. The sine and cosine list is complete: every function with finite mean square is the limit of its partial sums in the mean-square sense, which is what makes Parseval’s relation hold with equality. The proof is beyond this course, and the examples check it numerically. For the amplifier question, the answer depends on which error you care about: the rms error falls steadily, but the 9 % overshoot never goes away.'
  ], seriesCode,
  '[1.27324, 0.0, 0.42441, 0.0, 0.25465, 0.0, 0.18189]\n1.27324 0.42441\n0.5 [0.6104, 1.0338, 1.1862, 1.0045]\n1.5 [1.2701, 0.8552, 1.094, 1.0003]',
  ['A periodic wave satisfies f(x + π) = −f(x). Which Fourier terms can it contain?', ['Only the odd harmonics, n = 1, 3, 5, …', 'Only the even harmonics, n = 2, 4, 6, …', 'Every harmonic, because the wave has jumps'], 0,
    'For the nth harmonic, sin(n(x + π)) = (−1)ⁿ sin nx. For the relation f(x + π) = −f(x) the shift has to flip the sign, which happens only for odd n. The constant term is also 0, since f has average 0.'],
  { predict: 'Before running, predict the first seven sine coefficients of the square wave and which of them are 0. Then predict whether the partial sums at x = 0.5 and x = 1.5 stay below 1 or can exceed it.',
    columns: ['n', 'bₙ = 4 / (nπ) for odd n', 'Value'],
    rows: [['1', '4/π', '1.27324'], ['2', '0, an even harmonic', '0.0'], ['3', '4/(3π)', '0.42441'], ['4', '0, an even harmonic', '0.0'], ['5', '4/(5π)', '0.25465'], ['6', '0, an even harmonic', '0.0'], ['7', '4/(7π)', '0.18189']],
    subgoals: [
      { lines: [3, 5], label: 'Reuse the strip sum as an integrator', note: 'Four thousand strips are plenty for a function with one jump per half-period.' },
      { lines: [7, 8], label: 'Write the square wave with a remainder', note: 'x % (2π) folds any x into one period, so the wave repeats.' },
      { lines: [10, 11], label: 'Compute bₙ as a projection onto sin nx', note: 'The division by π is 1 / ⟨sin nx, sin nx⟩.' },
      { lines: [13, 14], label: 'Compare the numbers with 4/(nπ)', note: 'The first two odd coefficients are 4/π and 4/(3π).' },
      { lines: [16, 20], label: 'Add up odd harmonics to see a partial sum', note: 'range(1, N + 1, 2) steps through the odd n only.' }
    ],
    mistakes: { 1: 'For even n, sin(n(x + π)) = sin nx: shifting by half a period leaves an even harmonic unchanged, but the wave changes sign. So even harmonics are the ones the symmetry rules out.', 2: 'Jumps make the amplitudes fall slowly, like 1/n, but they do not switch harmonics on. The half-period symmetry removes the even ones whatever the shape.' },
    experiment: { prompt: 'Each program tests a claim about convergence. Before running, predict whether the peak of the partial sum comes down as N grows.', inputs: [
      { id: 'gibbs-peak', label: 'Track the peak and the rms error as N grows', code: `import math

def partial(x, N):
    return sum(4 / (n * math.pi) * math.sin(n * x) for n in range(1, N + 1, 2))

for N in (5, 21, 101, 501):
    peak = max(partial(math.pi * k / (40 * N), N) for k in range(1, 81))
    power = 1 - 0.5 * sum((4 / (n * math.pi)) ** 2 for n in range(1, N + 1, 2))
    print(N, round(peak, 4), round(math.sqrt(power), 4))`, observed: '5 1.1883 0.2587\n21 1.1796 0.1357\n101 1.1789 0.063\n501 1.179 0.0284',
        explanation: 'The second column is the largest value of S_N on a fine grid around x = π/N, where the first overshoot sits, and the third is the rms error from Parseval’s relation. The peak stays near 1.179 as N grows while the rms error keeps falling. The overshoot is a property of the series near a jump, not a lack of terms.' },
      { id: 'smoothness-decay', label: 'Compare the amplitudes of three waves', code: `import math

def integrate(f, a, b, n=4000):
    h = (b - a) / n
    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h

shapes = {
    "square (jump)": lambda x: 1.0 if x % (2 * math.pi) < math.pi else -1.0,
    "triangle (corner)": lambda x: abs((x + math.pi) % (2 * math.pi) - math.pi),
    "smooth": lambda x: math.exp(math.cos(x)),
}

def amplitude(f, n):
    a = integrate(lambda x: f(x) * math.cos(n * x), -math.pi, math.pi) / math.pi
    b = integrate(lambda x: f(x) * math.sin(n * x), -math.pi, math.pi) / math.pi
    return math.hypot(a, b)

for name, f in shapes.items():
    print(name, round(amplitude(f, 1), 5), "%.1e" % (amplitude(f, 9) / amplitude(f, 1)))`, observed: 'square (jump) 1.27324 1.1e-01\ntriangle (corner) 1.27324 1.2e-02\nsmooth 1.13032 9.8e-09',
        explanation: 'The last column is the ninth harmonic divided by the first. The jump gives about 1/9, the corner about 1/81 and the smooth wave about 10⁻⁸. Each extra order of smoothness buys a further factor of 1/n in the coefficients.' }
    ] },
    reflection: { question: 'The partial sums of the square wave converge in mean square but overshoot by 9 % at the jump for every N. Do these two facts contradict each other?', answer: 'No. The mean-square error integrates the squared difference over the whole period. The overshoot occupies a strip around the jump whose width shrinks like 1/N, so its contribution to the integral shrinks even though its height stays near 0.179. Mean-square convergence says nothing about the height at a single point.' } }),
  mathBlock(fou.complex, 'Use complex exponentials and the discrete Fourier transform', [
    'A sound card samples a tuning fork 8 times per second (a slow toy rate: real ones use 44 100) and returns eight numbers. Which frequencies are present, and how strongly? The Fourier series answers this for a continuous periodic signal, but here there is only a short list. Two things change: the integral becomes a sum, and sines and cosines give way to complex exponentials, which make the bookkeeping short enough to do by hand.',
    'Euler’s formula e^{iθ} = cos θ + i sin θ (from the exponentials-and-trigonometry lesson) gives cos nx = (e^{inx} + e^{−inx})/2 and sin nx = (e^{inx} − e^{−inx})/(2i), so the series can be written f(x) = Σ cₙ e^{inx} over all integers n. The functions e^{inx} are orthonormal on [−π, π] with the complex inner product ⟨f, g⟩ = (1/2π) ∫ f̄ g dx, where the bar is the complex conjugate. The conjugate is what makes ⟨f, f⟩ = (1/2π) ∫ |f|² dx positive, as a length squared must be. The recipe is then cₙ = ⟨e^{inx}, f⟩ = (1/2π) ∫ f e^{−inx} dx. For a real f, c₋ₙ = c̄ₙ, and the sine and cosine coefficients are aₙ = 2 Re cₙ and bₙ = −2 Im cₙ. The amplitude of the nth harmonic is 2|cₙ| and its phase is the angle of cₙ: one complex number carries both, the phasor of the oscillation lessons.',
    'With N samples xⱼ = f(2πj/N) take the sum in place of the integral and the N-th roots of unity in place of the exponentials: X_k = Σⱼ xⱼ e^{−2πi jk/N}, for k = 0, …, N − 1. The vectors (e^{2πi jk/N}) over j, one for each k, are orthogonal in ℂᴺ with squared length N, so X_k / N is the coordinate of x along the kth of them. It is the same projection, now a finite change of basis. The matrix with entries e^{−2πi jk/N} is √N times a unitary matrix, the complex cousin of a rotation, so it keeps length up to a factor: Σ|xⱼ|² = (1/N) Σ|X_k|², the discrete Parseval relation (the example prints 25.0 on both sides). Evaluating the sum for every k takes N² steps. The fast Fourier transform gets the same numbers in about N log N steps by splitting the sum into even- and odd-numbered samples. Gauss used the idea around 1805, and Cooley and Tukey published it as an algorithm in 1965. The double loop here is slower but shows the whole idea.',
    'Two things can go wrong. First, at the sample times the exponentials e^{2πi f j/N} and e^{2πi (f + N) j/N} are equal, because they differ by a whole number of turns at every integer j. A tone of 3 cycles per window and one of 11 give the same eight numbers, and a cosine of 5 looks like one of 3. So N samples resolve only frequencies up to N/2 cycles per window, and a faster tone reappears at a false, lower frequency (an alias). This is why a sound card filters out high frequencies before it samples, and why wagon wheels seem to turn backwards on film. Second, orthogonality holds only for a whole number of cycles in the window, the interval warning of the first lesson again. A tone of 3.5 cycles per window is not one of the basis vectors, so its energy leaks into every bin (the second experiment). Match the window to the signal, or taper it, before reading a spectrum.'
  ], complexCode,
  '[1.0, 1.0, 0.0, 0.25, 0.0, 0.25, 0.0, 1.0]\n[1.0, 1.0, 0.0, 0.0] [0.0, 0.0, 0.0, -0.25]\n25.0 25.0',
  ['A sound card samples at 8 samples per second and a pure 11 Hz cosine goes in. At what frequency between 0 and 4 Hz does the spectrum show it?', ['3 Hz: the samples of an 11 Hz tone equal those of a 3 Hz tone', '11 Hz: the transform reports the true frequency', '4 Hz: everything above the Nyquist frequency piles up at 4 Hz'], 0,
    'At the sample times j/8, cos(2π·11·j/8) = cos(2π·3·j/8 + 2πj) = cos(2π·3·j/8). The eight numbers are identical, so the transform cannot tell the tones apart, and it reports the lower one: 11 − 8 = 3 Hz.'],
  { predict: 'Before running, predict the amplitude spectrum |Xₖ|/8 of x = 1 + 2 cos(2πj/8) + 0.5 sin(2π·3j/8). Which bins are nonzero? A real signal has its spectrum mirrored, so where should the mirror images sit?',
    columns: ['Bin k', 'Source', '|Xₖ| / 8'],
    rows: [['0', 'the constant 1', '1.0'], ['1 and 7', '2 cos(2πj/8): half the amplitude in each of the pair', '1.0 each'], ['3 and 5', '0.5 sin(2π·3j/8): half the amplitude in each of the pair', '0.25 each'], ['2, 4 and 6', 'nothing', '0.0']],
    subgoals: [
      { lines: [3, 12], label: 'Write the transform as a double loop', note: 'Each output k is a sum over the samples of x[j] times a rotating phase.' },
      { lines: [9, 10], label: 'Build a complex number from a cosine and a sine', note: 'a + 1j * b is a + bi, so this is e^{i·angle} with angle = −2πkj/n.' },
      { lines: [14, 16], label: 'Sample a signal made of three parts', note: 'A constant, a cosine of one cycle per window and a sine of three cycles per window.' },
      { lines: [17, 18], label: 'Read amplitudes and phases from the complex numbers', note: 'abs(c) is the size. c.real and c.imag give the cosine and sine parts.' },
      { lines: [19, 19], label: 'Check Parseval’s relation', note: 'The energy in the samples equals the energy in the spectrum divided by n.' }
    ],
    mistakes: { 1: 'The transform sees only eight numbers, and an 11 Hz and a 3 Hz tone give the same eight. It cannot report 11 Hz.', 2: 'Frequencies above the Nyquist frequency do not pile up at one value. Each folds back to a definite alias, which for 11 Hz at 8 samples per second is 3 Hz.' },
    experiment: { prompt: 'Each program tests a claim about what the samples can tell apart. Before running, predict which lists are identical.', inputs: [
      { id: 'aliasing', label: 'Sample tones of 3, 5 and 11 cycles per window', code: `import math

n = 8
def tone(f, kind):
    g = math.cos if kind == "cos" else math.sin
    return [round(g(2 * math.pi * f * j / n), 4) + 0.0 for j in range(n)]

print(tone(3, "cos"))
print(tone(5, "cos"), tone(11, "cos") == tone(3, "cos"))
print(tone(3, "sin"))
print(tone(5, "sin"))`, observed: '[1.0, -0.7071, 0.0, 0.7071, -1.0, 0.7071, 0.0, -0.7071]\n[1.0, -0.7071, 0.0, 0.7071, -1.0, 0.7071, 0.0, -0.7071] True\n[0.0, 0.7071, -1.0, 0.7071, 0.0, -0.7071, 1.0, -0.7071]\n[0.0, -0.7071, 1.0, -0.7071, 0.0, 0.7071, -1.0, 0.7071]',
        explanation: 'The cosines of 3, 5 and 11 cycles per window give the same eight samples. The sines of 3 and 5 give samples of opposite sign, so 5 looks like a tone of −3: its alias is the mirror frequency N − 5 = 3 with the phase reversed. Eight samples cannot say which tone was present.' },
      { id: 'leakage', label: 'Move a tone off the grid of whole cycles', code: dftDef + `
n = 16
for cycles in (3, 3.5):
    x = [math.cos(2 * math.pi * cycles * j / n) for j in range(n)]
    print(cycles, [round(abs(c) / n, 3) for c in dft(x)][:9])`, observed: '3 [0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.0, 0.0, 0.0]\n3.5 [0.063, 0.071, 0.107, 0.314, 0.326, 0.118, 0.079, 0.066, 0.063]',
        explanation: 'A cosine of exactly 3 cycles per window puts all its amplitude, 1/2, in bin 3 (and 1/2 in the mirror bin 13). A cosine of 3.5 cycles is not one of the basis vectors: its energy spreads across every bin, with the largest values in bins 3 and 4. This is spectral leakage, the same orthogonality failure as the interval warning of the first lesson.' }
    ] },
    reflection: { question: 'Why does the complex inner product conjugate the first function, and how do the complex coefficients cₙ and the real coefficients aₙ and bₙ carry the same information?', answer: 'Without the conjugate, ⟨f, f⟩ = ∫ f² could be 0 or negative for a complex f, and it could not be a squared length. For real f the coefficients satisfy c₋ₙ = c̄ₙ, and aₙ = 2 Re cₙ, bₙ = −2 Im cₙ. So cₙ holds the cosine and sine parts of one harmonic in a single complex number whose size is half the amplitude and whose angle is the phase.' } })
]

export const readingA = {
  [fou.innerProduct]: { heading: 'Treat functions as vectors', prose: ['The inner product ⟨f, g⟩ = ∫ f g dx is the limit of the sampled dot product Σ f(xᵢ) g(xᵢ) Δx. It makes ‖f‖ = √⟨f, f⟩ a length and gives meaning to orthogonality. The modes sin(nπx/L) are orthogonal on [0, L] with ⟨φₙ, φₙ⟩ = L/2, so the coordinate of f along φₙ is cₙ = ⟨f, φₙ⟩ / ⟨φₙ, φₙ⟩ = (2/L) ∫ f φₙ dx, and the partial sum is the closest function to f in the span of the first modes.', 'Orthogonality belongs to a pair of functions and an interval, and the recipe needs an orthogonal list. Gram–Schmidt with the integral inner product turns 1, x, x² into 1, x − 1/2, x² − x + 1/6 on [0, 1].'],
    prompt: 'On [0, 2], find the coefficient of sin(πx/2) in f(x) = x, using c₁ = (2/L) ∫ f φ₁ dx.',
    answer: 'With L = 2, c₁ = ∫₀² x sin(πx/2) dx. Integrating by parts gives −(2x/π) cos(πx/2) + (4/π²) sin(πx/2), which at 2 is 4/π and at 0 is 0. So c₁ = 4/π ≈ 1.273.',
    source: ['MIT OpenCourseWare 18.03SC Differential Equations · Fourier series and orthogonality of sine and cosine (unit to check locally)', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/'] },
  [fou.series]: { heading: 'Write a periodic function as a Fourier series', prose: ['On [−π, π] the functions 1, cos nx and sin nx are orthogonal, with ⟨cos nx, cos nx⟩ = ⟨sin nx, sin nx⟩ = π. The coefficients are the projections aₙ = (1/π) ∫ f cos nx dx and bₙ = (1/π) ∫ f sin nx dx. The square wave has bₙ = 4/(nπ) for odd n, because f(x + π) = −f(x) rules out the even harmonics.', 'The mean-square error after N terms is the half-sum of the squared amplitudes dropped (Parseval). It tends to 0, but near a jump the partial sums overshoot by about 9 % of the jump for every N (the Gibbs phenomenon). A jump gives amplitudes of order 1/n, a corner 1/n², and a smooth function falls faster than any power.'],
    prompt: 'A triangle wave has bₙ = 0 and aₙ = −4/(πn²) for odd n. By what factor is its fifth harmonic smaller than its first, and the square wave’s?',
    answer: 'The triangle wave’s fifth harmonic is 1/25 of its first, since the amplitude goes as 1/n². The square wave’s is 1/5 of its first, since it goes as 1/n. A corner needs far fewer harmonics than a jump.',
    source: ['Boas, Mathematical Methods in the Physical Sciences · the chapter on Fourier series and transforms (chapter-level, section to check locally; not in the local library)', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/'] },
  [fou.complex]: { heading: 'Use complex exponentials and the discrete Fourier transform', prose: ['With e^{iθ} = cos θ + i sin θ the series becomes f = Σ cₙ e^{inx}, with cₙ = (1/2π) ∫ f e^{−inx} dx, and for real f the harmonic n has amplitude 2|cₙ| and phase equal to the angle of cₙ. Sampling gives the discrete transform X_k = Σⱼ xⱼ e^{−2πi jk/N}, the projection of the samples on N orthogonal complex vectors; its Parseval relation is Σ|xⱼ|² = (1/N) Σ|X_k|².', 'N samples resolve only frequencies below N/2 cycles per window. A faster tone aliases to a lower one, and a tone that does not fit a whole number of cycles in the window leaks into every bin.'],
    prompt: 'Four samples are x = (1, 0, −1, 0). Find X₀, X₁, X₂ and X₃ from X_k = Σ xⱼ e^{−2πi jk/4}.',
    answer: 'Only x₀ = 1 and x₂ = −1 are nonzero, so X_k = 1 − e^{−2πi·2k/4} = 1 − (−1)ᵏ. That gives X₀ = 0, X₁ = 2, X₂ = 0 and X₃ = 2. The transform is (0, 2, 0, 2): a cosine of one cycle per window, split equally between bin 1 and its mirror bin 3, each with |X|/4 = 1/2.',
    source: ['Driscoll and Braun, Fundamentals of Numerical Computation · the chapters on trigonometric interpolation and the FFT (section to check locally)', 'https://fncbook.com/'] }
}
