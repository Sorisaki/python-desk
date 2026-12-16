import { codingTask } from './math-linear.mjs'
import { skill } from './math-book-physics-calc.mjs'
import { fou } from './math-physics-fourier-a.mjs'
import { fouPractice } from './math-physics-fourier-support.mjs'
import { fourierPart } from './math-physics-fourier.mjs'
import { studies, mit, boas, strauss, fnc } from './math-book-physics-fourier-studies.mjs'

// Companion chapters and Practice for Mathematics for physics, tranche D4 (Fourier series and first PDEs).
// The prose is our own. Sections named in the sources are where to read further. They are chapter-level and flagged
// for a check against a local copy, because none of these books is in the local library yet.
const pair = (fn, args, want, label, next) => [fn, args, want, label, next]
const plain = task => ({ ...task, optional: true })

// ---- Practice tasks (each solution passes, and each fixture below fails one cheap wrong method) -----------------
export const sineCoefficientPractice = plain(codingTask(fouPractice[fou.innerProduct], skill, fou.innerProduct, 'independent', 'Find a sine coefficient from samples of a shape',
  'A shape on [0, L] is given by its values at the midpoints of n equal strips: samples[i] = f((i + 0.5)·L/n). Implement sine_coefficient(samples, k, L): return the coefficient c_k of the mode sin(kπx/L), that is c_k = (2/L) × the sum of f(xᵢ)·sin(kπxᵢ/L)·Δx over the strips, with xᵢ = (i + 0.5)·Δx and Δx = L/n.',
  'import math\n\ndef sine_coefficient(samples, k, L):\n    pass',
  'import math\n\ndef sine_coefficient(samples, k, L):\n    n = len(samples)\n    dx = L / n\n    total = 0.0\n    for i, f in enumerate(samples):\n        x = (i + 0.5) * dx\n        total += f * math.sin(k * math.pi * x / L)\n    return 2 / L * total * dx',
  [
    pair('sine_coefficient', [[0.5, 1.5, 1.2, 0.4, -0.3, 0.8], 1, 2.0], 0.9101580727065477, 'A first mode on a 2 m string', 'The factor 2/L is 1 here. Skipping Δx gives three times too much here, since Δx = 1/3, and 1/L in place of 2/L gives half the right answer.'),
    pair('sine_coefficient', [[0.2, 0.9, 1.1, 0.7, 0.1, -0.4, 0.6, 0.3], 2, 1.0], 0.4635812186757152, 'A second mode', 'Mode 2 changes sign once along the string.'),
    pair('sine_coefficient', [[1.0, 2.5, 3.5, 2.0, 0.5], 3, 0.5], -0.35835921350012606, 'A third mode on a short string', 'Here L = 0.5, so the factor 2/L = 4 and Δx = 0.1 and the length matters for both.'),
    pair('sine_coefficient', [[0.3, -0.2, 0.9, -0.6, 0.4, 0.7, -0.1, 0.2], 3, 3.0], 0.11549699251878648, 'A sign-changing shape', 'Using cosines instead of sines gives 0.115517, close to the right value but not equal, so check the modes themselves.'),
    pair('sine_coefficient', [[0.12, 0.36, 0.58, 0.41, 0.22], 1, 1.5], 0.5232035455024766, 'Five coarse strips', 'With only five strips the samples must sit at the midpoints, (i + 0.5)·Δx, not at the strip edges i·Δx.')
  ],
  ['The strip width is Δx = L / n and the midpoint of strip i is (i + 0.5)·Δx.', 'Add f × sin(kπx/L) in a loop, then multiply by 2/L and by Δx.'],
  'This is the projection recipe c = ⟨f, φ⟩ / ⟨φ, φ⟩ with ⟨φ, φ⟩ = L/2, computed as a sum of strips. The 2/L is the division by the squared length of the mode.'))

const squareAmplitudes = n => Array.from({ length: n }, (_, i) => (i + 1) % 2 ? Number((4 / ((i + 1) * Math.PI)).toFixed(5)) : 0)
const triangleAmplitudes = n => Array.from({ length: n }, (_, i) => (i + 1) % 2 ? Number((8 / (Math.PI ** 2 * (i + 1) ** 2)).toFixed(5)) : 0)
export const termsNeededPractice = plain(codingTask(fouPractice[fou.series], skill, fou.series, 'independent', 'Count the harmonics a wave needs',
  'The list amplitudes holds the amplitudes a₁, a₂, … of the harmonics of a wave with zero average, each a sine of amplitude aₙ. The mean square of the wave is ½ Σ aₙ², and keeping only the first N harmonics leaves the root-mean-square error √(½ Σ over n > N of aₙ²). Implement terms_needed(amplitudes, tol): return the smallest N ≥ 1 whose rms error is at most tol. If no N below len(amplitudes) is enough, return len(amplitudes).',
  'import math\n\ndef terms_needed(amplitudes, tol):\n    pass',
  'import math\n\ndef terms_needed(amplitudes, tol):\n    for N in range(1, len(amplitudes) + 1):\n        left = sum(a * a for a in amplitudes[N:])\n        if math.sqrt(0.5 * left) <= tol:\n            return N\n    return len(amplitudes)',
  [
    pair('terms_needed', [squareAmplitudes(40), 0.1], 21, 'A square wave to 0.1 rms', 'The mean-square tail of a square wave falls like 1/N, so the rms error falls like 1/√N and about twenty harmonics are needed for 0.1. Adding up amplitudes and squaring the sum gives 33.'),
    pair('terms_needed', [squareAmplitudes(40), 0.2], 9, 'A square wave to 0.2 rms', 'Forgetting the factor ½ in the mean square gives 13.'),
    pair('terms_needed', [triangleAmplitudes(20), 0.01], 7, 'A triangle wave to 0.01', 'A corner needs far fewer harmonics than a jump: the tail falls much faster.'),
    pair('terms_needed', [triangleAmplitudes(20), 0.001], 19, 'A triangle wave to 0.001', 'Comparing only the next amplitude with the tolerance, which stops far too early, would give 1.'),
    pair('terms_needed', [[1.0, 0.5, 0.25, 0.125, 0.0625, 0.03125], 0.05], 4, 'A geometric spectrum', 'The dropped squares are 0.0625² + 0.03125² over 2, whose square root is about 0.049.'),
    pair('terms_needed', [[2.0, 0.3, 0.9, 0.1, 0.4, 0.05, 0.2], 0.15], 5, 'An uneven spectrum', 'The amplitudes are not in order, so the tail must be summed, not just compared with the next entry.')
  ],
  ['Try N = 1, 2, 3, … in order and stop at the first that works.', 'The error for N is √(0.5 × Σ aₙ² over the harmonics after the first N), where amplitudes[N:] holds exactly those.'],
  'The rms error uses squared amplitudes because the harmonics are orthogonal: Pythagoras adds their squares. Adding amplitudes, or looking only at the next one, answers a different question.'))

export const dominantFrequencyPractice = plain(codingTask(fouPractice[fou.complex], skill, fou.complex, 'independent', 'Find the strongest frequency in sampled data',
  'A signal is sampled N = len(samples) times at a rate of rate samples per second, so the window lasts N/rate seconds. For k = 1, …, N//2 compute |X_k| = |Σⱼ xⱼ (cos(2πjk/N) − i sin(2πjk/N))|. Implement dominant_frequency(samples, rate): return k × rate / N for the k with the largest |X_k| (the smallest k if two tie within 10⁻⁹). Skip k = 0, which only measures the average.',
  'import math\n\ndef dominant_frequency(samples, rate):\n    pass',
  'import math\n\ndef dominant_frequency(samples, rate):\n    n = len(samples)\n    best, best_size = 1, -1.0\n    for k in range(1, n // 2 + 1):\n        re = sum(samples[j] * math.cos(2 * math.pi * j * k / n) for j in range(n))\n        im = -sum(samples[j] * math.sin(2 * math.pi * j * k / n) for j in range(n))\n        size = math.hypot(re, im)\n        if size > best_size + 1e-9:\n            best, best_size = k, size\n    return best * rate / n',
  [
    pair('dominant_frequency', [([6.0, 5.5, 4.5, 4.0, 4.5, 5.5, 6.0, 5.5, 4.5, 4.0, 4.5, 5.5]), 50.0], 8.333333333333334, 'A large offset hides the tone', 'The average is 5, far larger than the tone. Starting at k = 0 would report 0 Hz.'),
    pair('dominant_frequency', [([3.0224, 1.3265, 0.2243, 1.0101, 2.6935, 3.2255, 2.0233, 0.6791, 0.9776, 2.6735, 3.7757, 2.9899, 1.3065, 0.7745, 1.9767, 3.3209]), 40.0], 7.5, 'A phase-shifted tone', 'Three cycles in 16 samples at 40 per second is 3 × 40 / 16 = 7.5 Hz.'),
    pair('dominant_frequency', [([11.8622, 8.4057, 8.8101, 11.5839, 9.3173, 8.1378, 11.5943, 11.1899, 8.4161, 10.6827]), 25.0], 7.5, 'Ten samples', 'The divisor is N, not N − 1: the bins are rate / N apart.'),
    pair('dominant_frequency', [([1.0, -0.70711, 0.0, 0.70711, -1.0, 0.70711, 0.0, -0.70711]), 10.0], 3.75, 'A tone above the limit', 'Five cycles in eight samples is indistinguishable from three: the tone aliases to 3 × 10 / 8 = 3.75 Hz.'),
    pair('dominant_frequency', [([1.5, -0.5, 1.5, -0.5, 1.5, -0.5, 1.5, -0.5]), 9.0], 4.5, 'A tone exactly at the limit', 'The bin k = N/2 = 4 counts: stopping before it would miss the fastest tone the samples can hold.'),
    pair('dominant_frequency', [[1.3, 2.9919, -0.5821, 1.0, 2.5821, -0.9919, 0.7, 2.4722, -0.8821, 1.0, 2.8821, -0.4722], 24.0], 8.0, 'A pure sine tone', 'A sine is orthogonal to every cosine, so a method that uses only the cosine sum finds nothing at the tone. Both the cosine and the sine sum are needed for |X_k|.'),
    pair('dominant_frequency', [[2.0, 0.8660254037844388, -0.4999999999999999, -1.224646799147353e-16, 0.5000000000000002, -0.8660254037844375, -2.0, -0.8660254037844393, 0.49999999999999956, 3.67394039744206e-16, -0.4999999999999999, 0.8660254037844395], 24.0], 2.0, 'Two equal tones', 'The tones at k = 1 and k = 3 have the same size, so the rule for ties applies: the smaller k, here 1 × 24 / 12 = 2 Hz.'),
    pair('dominant_frequency', [[2.9071, 0.5408, -0.5556, 1.1087, 0.2929, -0.1087, 2.5556, 2.4592, 0.5071, 1.4592, 1.1414, -1.1087, 0.2929, 2.1087, 0.8586, 1.5408], 32.0], 10.0, 'A larger tone at a flat phase', 'The tone at k = 5 is the larger of the two, 1.2 against 1.0. Adding the absolute real and imaginary parts instead of taking the magnitude inflates a tone whose phase is 45° and picks k = 2.'),
    pair('dominant_frequency', [[2.8485, 0.1827, 1.1414, 0.0761, 0.1515, 3.1239, 0.8586, 0.6173, 0.8485, -0.5827, 2.5556, 1.9239, 0.1515, 1.2761, -0.5556, 1.3827], 32.0], 12.0, 'A larger tone at a slanted phase', 'The tone at k = 6 is the larger, 1.2 against 1.0, but its phase is 45°. Keeping only the bigger of the real and imaginary parts shrinks it by about 30 % and picks k = 3.'),
    pair('dominant_frequency', [([1.8519, 0.2199, 1.8961, -0.1932, 1.5531, 0.4202, 1.2117, 1.5062, 0.6087, 1.968, -0.0908, 1.7299, -0.0136, 1.3918, 0.983, 0.9571]), 100.0], 43.75, 'A fast tone with an offset', 'Seven cycles in sixteen samples is below the limit of eight: 7 × 100 / 16 = 43.75 Hz.')
  ],
  ['The window holds N samples, so bin k stands for k × rate / N hertz.', 'Loop k from 1 up to and including N // 2, and keep the best so far.'],
  'Only the lower half of the bins are distinct for a real signal, since the upper half mirror the lower. The average sits in bin 0 and must not compete with the tone.'))

export const pluckDisplacementPractice = plain(codingTask(fouPractice[fou.wave], skill, fou.wave, 'independent', 'Find the displacement of a plucked string',
  'A string of length L (metres) is plucked at x = a to height h (metres) and released from rest. Its shape is h·x/a for x ≤ a and h·(L − x)/(L − a) after. The wave speed is c m/s. Implement pluck_displacement(h, a, L, c, x, t, modes): for each mode n = 1, …, modes find Aₙ = (2/L) × the midpoint sum of shape(s)·sin(nπs/L)·Δs over 400 strips (Δs = L/400, s = (i + 0.5)·Δs), then return the sum over n of Aₙ·sin(nπx/L)·cos(nπct/L).',
  'import math\n\ndef pluck_displacement(h, a, L, c, x, t, modes):\n    pass',
  'import math\n\ndef pluck_displacement(h, a, L, c, x, t, modes):\n    strips = 400\n    ds = L / strips\n    total = 0.0\n    for n in range(1, modes + 1):\n        proj = 0.0\n        for i in range(strips):\n            s = (i + 0.5) * ds\n            shape = h * s / a if s <= a else h * (L - s) / (L - a)\n            proj += shape * math.sin(n * math.pi * s / L)\n        amp = 2 / L * proj * ds\n        total += amp * math.sin(n * math.pi * x / L) * math.cos(n * math.pi * c * t / L)\n    return total',
  [
    pair('pluck_displacement', [0.01, 0.3, 1.0, 2.0, 0.4, 0.1, 6], 0.006332014761242023, 'A 1 m string at t = 0.1 s', 'The string has moved only a little: a period is 2L/c = 1 s. Leaving out the cosine gives 0.00877.'),
    pair('pluck_displacement', [0.02, 0.6, 0.65, 300.0, 0.25, 0.0007, 8], 0.008006911785761654, 'A guitar-sized string', 'A fast wave speed means a period of a few milliseconds. Using ωₙ = nc/L, without the factor π, gives 0.0080080, which is close but wrong.'),
    pair('pluck_displacement', [0.005, 0.1, 0.5, 150.0, 0.3, 0.0013, 10], 0.0024089754133764293, 'A pluck near the end', 'Plucking at a/L = 0.2 puts energy in many modes, and the higher ones matter.'),
    pair('pluck_displacement', [0.01, 0.25, 1.2, 2.5, 0.7, 0.35, 5], -0.005640022903786924, 'A negative displacement', 'The displacement is negative at this point and time. A normalisation with 1/L instead of 2/L halves it.'),
    pair('pluck_displacement', [0.03, 0.4, 0.8, 3.0, 0.5, 0.2, 4], -0.015154748422769601, 'The midpoint of the string', 'At the middle, x = L/2, the even modes have a node, so only modes 1 and 3 contribute.')
  ],
  ['Write a helper for the shape, then a loop over modes with an inner loop over strips.', 'Each mode contributes Aₙ × sin(nπx/L) × cos(ωₙt) with ωₙ = nπc/L.'],
  'Each coordinate Aₙ of the pluck oscillates at its own frequency ωₙ = nω₁. Leaving out the time factor gives the shape at t = 0, and a wrong frequency changes the picture at every later time.'))

const rodTemperatureCases = {
  uniform: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0],
  hump: [0, 12.5, 31.0, 47.5, 63.0, 70.0, 58.5, 41.0, 22.0, 6.0],
  ramp: [20.0, 35.5, 50.0, 80.5, 95.0, 88.0, 60.5, 30.0]
}
export const rodTemperaturePractice = plain(codingTask(fouPractice[fou.heat], skill, fou.heat, 'independent', 'Find the temperature of a cooling rod',
  'A rod of length L (metres) has diffusivity alpha (m²/s) and both ends held at 0. Its starting temperature is given by samples at the midpoints of n equal strips, samples[i] = T((i + 0.5)·L/n). Implement rod_temperature(samples, alpha, L, x, t, modes): for k = 1, …, modes find b_k = (2/L) × the sum of samples[i]·sin(kπxᵢ/L)·Δx (midpoints xᵢ, Δx = L/n), and return the sum over k of b_k·sin(kπx/L)·exp(−alpha·(kπ/L)²·t).',
  'import math\n\ndef rod_temperature(samples, alpha, L, x, t, modes):\n    pass',
  'import math\n\ndef rod_temperature(samples, alpha, L, x, t, modes):\n    n = len(samples)\n    dx = L / n\n    total = 0.0\n    for k in range(1, modes + 1):\n        b = 0.0\n        for i, T in enumerate(samples):\n            b += T * math.sin(k * math.pi * (i + 0.5) * dx / L)\n        b *= 2 / L * dx\n        total += b * math.sin(k * math.pi * x / L) * math.exp(-alpha * (k * math.pi / L) ** 2 * t)\n    return total',
  [
    pair('rod_temperature', [rodTemperatureCases.uniform, 1e-4, 0.2, 0.1, 10.0, 5], 95.17182185830814, 'The 100 °C rod after 10 s', 'Ten strips and five modes give about 95.2 °C at the middle, a little above the 94.93 of the exact series, because of the coarse strips.'),
    pair('rod_temperature', [rodTemperatureCases.uniform, 1e-4, 0.2, 0.05, 40.0, 7], 33.69820754950214, 'A quarter of the way along', 'After about one time constant the profile is close to a single hump, so a quarter-way point is at 0.71 of the middle.'),
    pair('rod_temperature', [rodTemperatureCases.hump, 2.3e-5, 0.3, 0.12, 120.0, 6], 40.512814529802185, 'A hump on a slow rod', 'With a small α the temperature changes slowly. Dropping α from the exponent leaves the fast modes dead and the answer 0.'),
    pair('rod_temperature', [rodTemperatureCases.ramp, 1.1e-4, 0.5, 0.31, 200.0, 4], 34.48866738599893, 'An unevenly heated rod', 'A decay rate proportional to k instead of k² gives 81, much too warm, because the high modes die far too slowly.'),
    pair('rod_temperature', [rodTemperatureCases.hump, 1.0e-4, 0.1, 0.04, 5.0, 8], 33.627372121491376, 'A short rod', 'On a short rod the decay is fast: time constants scale like L².')
  ],
  ['First find each coefficient b_k as in the earlier task, then multiply it by its own decay factor.', 'The decay rate of mode k is alpha × (kπ/L)². Check that the k = 1 time constant is L² / (alpha π²).'],
  'Every mode has the same shape in space as for the string but a different time factor: a decay with rate α(kπ/L)². A rate proportional to k, or without α, gives answers that look plausible and are wrong.'))

const plateTop = {
  uniform: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0],
  hill: [0, 20, 45, 70, 90, 100, 90, 70, 45, 20, 0, 0],
  rough: [50.0, 80.0, 30.0, 60.0, 90.0, 10.0, 40.0, 70.0]
}
export const plateValuePractice = plain(codingTask(fouPractice[fou.laplace], skill, fou.laplace, 'independent', 'Find the temperature inside a heated plate',
  'A unit square plate has the temperature 0 on its left, right and bottom edges and a given profile along the top edge y = 1, given as top[i] at the midpoints x = (i + 0.5)/n of n equal strips. Implement plate_value(top, x, y, modes): for n = 1, …, modes find B_n = 2 × the sum of top[i]·sin(nπxᵢ)·Δx (Δx = 1 / len(top)), and return the sum over n of B_n·sin(nπx)·sinh(nπy)/sinh(nπ).',
  'import math\n\ndef plate_value(top, x, y, modes):\n    pass',
  'import math\n\ndef plate_value(top, x, y, modes):\n    n = len(top)\n    dx = 1.0 / n\n    total = 0.0\n    for m in range(1, modes + 1):\n        b = 0.0\n        for i, T in enumerate(top):\n            b += T * math.sin(m * math.pi * (i + 0.5) * dx)\n        b *= 2 * dx\n        total += b * math.sin(m * math.pi * x) * math.sinh(m * math.pi * y) / math.sinh(m * math.pi)\n    return total',
  [
    pair('plate_value', [plateTop.uniform, 0.5, 0.5, 15], 25.091181010308997, 'The centre of the plate', 'By symmetry the centre should be 25 °C. Ten strips and fifteen modes give 25.09. Using cosh instead of sinh gives 27.3.'),
    pair('plate_value', [plateTop.uniform, 0.3, 0.8, 15], 55.89165033649583, 'Near the heated edge', 'At 80 % of the height the plate is hot. Replacing the ratio by the decay e^{−nπ(1−y)} gives 56.15, close to the right answer but not equal.'),
    pair('plate_value', [plateTop.hill, 0.4, 0.6, 8], 21.849656951417018, 'A hill-shaped heating profile', 'The higher modes of the top profile are almost gone by y = 0.6, as the 1/sinh factors say.'),
    pair('plate_value', [plateTop.rough, 0.25, 0.4, 6], 6.931146436068968, 'A rough profile, low in the plate', 'The detail of the profile is smoothed out well before y = 0.4. Using sinh(nπy) without dividing by sinh(nπ) gives thousands of degrees.'),
    pair('plate_value', [plateTop.hill, 0.7, 0.9, 8], 38.10231153619, 'Close to the top edge', 'Close to the edge the plate follows the boundary data, so the profile detail is still felt.')
  ],
  ['Reuse the projection of the first task with L = 1 to get each B_n from the top-edge samples.', 'The y factor is sinh(nπy) / sinh(nπ): it is 0 at the bottom and 1 at the top.'],
  'The sine modes along the edge are the same everywhere. In the other direction the equation has opposite sign, so each mode grows exponentially from the cold edges, as sinh, instead of oscillating.'))


export const fourierBookPractice = [sineCoefficientPractice, termsNeededPractice, dominantFrequencyPractice, pluckDisplacementPractice, rodTemperaturePractice, plateValuePractice]

// ---- Example programs (every observed string below was produced by running the program in the bundled Python) -----
const run = {
  sampledDot: `def inner(n):
    dx = 1 / n
    xs = [(i + 0.5) * dx for i in range(n)]
    return sum(x * x * x for x in xs) * dx

for n in (4, 16, 64, 256):
    print(n, round(inner(n), 6), "%.1e" % (0.25 - inner(n)))`,
  projectPluck: `import math

def project(f, n, strips=1000):
    dx = 1 / strips
    return 2 * sum(f((i + 0.5) * dx) * math.sin(n * math.pi * (i + 0.5) * dx) for i in range(strips)) * dx

a = 0.3
pluck = lambda x: x / a if x <= a else (1 - x) / (1 - a)
coeffs = [project(pluck, n) for n in range(1, 7)]
print([round(c, 4) for c in coeffs])
print([round(2 * math.sin(n * math.pi * a) / (math.pi ** 2 * n * n * a * (1 - a)), 4) for n in range(1, 7)])
rest = lambda x: pluck(x) - sum(c * math.sin(n * math.pi * x) for n, c in zip(range(1, 7), coeffs))
print([round(sum(rest((i + 0.5) / 1000) * math.sin(n * math.pi * (i + 0.5) / 1000) for i in range(1000)) / 1000, 6) + 0.0 for n in range(1, 7)])`,
  triangleCoefficients: `import math

def integrate(f, a, b, n=4000):
    h = (b - a) / n
    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h

triangle = lambda x: abs(x)
def a_coef(n):
    return integrate(lambda x: triangle(x) * math.cos(n * x), -math.pi, math.pi) / math.pi

print(round(integrate(triangle, -math.pi, math.pi) / math.pi, 5))
print([round(n * n * a_coef(n), 4) for n in (1, 3, 5, 7)])
print([round(a_coef(n), 5) + 0.0 for n in (2, 4, 6)])`,
  parseval: `import math

def integrate(f, a, b, n=4000):
    h = (b - a) / n
    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h

square = lambda x: 1.0 if x % (2 * math.pi) < math.pi else -1.0
N = 5
partial = lambda x: sum(4 / (n * math.pi) * math.sin(n * x) for n in range(1, N + 1, 2))
direct = integrate(lambda x: (square(x) - partial(x)) ** 2, -math.pi, math.pi) / (2 * math.pi)
parseval = 1 - 0.5 * sum((4 / (n * math.pi)) ** 2 for n in range(1, N + 1, 2))
print(round(direct, 5), round(parseval, 5))`,
  complexCoefficients: `import math

def integrate(f, a, b, n=4000):
    h = (b - a) / n
    return sum(f(a + (i + 0.5) * h) for i in range(n)) * h

square = lambda x: 1.0 if x % (2 * math.pi) < math.pi else -1.0
def c_coef(n):
    re = integrate(lambda x: square(x) * math.cos(n * x), -math.pi, math.pi)
    im = -integrate(lambda x: square(x) * math.sin(n * x), -math.pi, math.pi)
    return (re + im * 1j) / (2 * math.pi)

for n in (1, 2, 3):
    c = c_coef(n)
    print(n, round(c.real, 5) + 0.0, round(c.imag, 5) + 0.0, round(2 * abs(c), 5))`,
  aliasBins: `import math

def magnitudes(x):
    n = len(x)
    out = []
    for k in range(n):
        re = sum(x[j] * math.cos(2 * math.pi * j * k / n) for j in range(n))
        im = -sum(x[j] * math.sin(2 * math.pi * j * k / n) for j in range(n))
        out.append(round(math.hypot(re, im) / n, 4))
    return out

n = 8
print(magnitudes([math.cos(2 * math.pi * 3 * j / n) for j in range(n)]))
print(magnitudes([math.cos(2 * math.pi * 5 * j / n) for j in range(n)]))
print(magnitudes([math.cos(2 * math.pi * 4 * j / n) for j in range(n)]))`,
  waveResidual: `import math

L, c = 1.0, 2.0
def u(x, t, n=3, omega=None):
    omega = n * math.pi * c / L if omega is None else omega
    return math.sin(n * math.pi * x / L) * math.cos(omega * t)

def residual(omega, x=0.37, t=0.21, h=1e-4):
    utt = (u(x, t + h, omega=omega) - 2 * u(x, t, omega=omega) + u(x, t - h, omega=omega)) / h ** 2
    uxx = (u(x + h, t, omega=omega) - 2 * u(x, t, omega=omega) + u(x - h, t, omega=omega)) / h ** 2
    return utt - c * c * uxx

print(round(residual(3 * math.pi * c / L), 3) + 0.0)
print(round(residual(1.1 * 3 * math.pi * c / L), 3))`,
  pluckHarmonics: `import math

def amplitude(a, n):
    return 2 * math.sin(n * math.pi * a) / (math.pi ** 2 * n * n * a * (1 - a))

for a in (0.25, 0.5):
    print(a, [round(amplitude(a, n), 4) + 0.0 for n in range(1, 9)])`,
  decayRates: `import math

L, alpha, T0 = 0.2, 1.0e-4, 100.0
print([round(L * L / (alpha * n * n * math.pi ** 2), 2) for n in (1, 2, 3, 5, 10)])

def centre(t):
    return sum(4 * T0 / (n * math.pi) * math.sin(n * math.pi / 2) * math.exp(-alpha * (n * math.pi / L) ** 2 * t) for n in range(1, 200, 2))

low, high = 0.0, 100.0
for _ in range(40):
    mid = (low + high) / 2
    if centre(mid) > 50:
        low = mid
    else:
        high = mid
print(round(low, 2), round(L * L / (alpha * math.pi ** 2) * math.log(8 / math.pi), 2))`,
  stability: `import math

cells = 20
for r in (0.25, 0.45, 0.5, 0.51, 0.55, 0.6):
    worst = max(abs(1 - 4 * r * math.sin(k * math.pi / (2 * cells)) ** 2) for k in range(1, cells))
    print(r, round(worst, 4), "stable" if worst <= 1 else "unstable")`,
  meanValue: `import math

def series(x, y, modes=199):
    return sum(400 / (n * math.pi) * math.sin(n * math.pi * x) * math.sinh(n * math.pi * y) / math.sinh(n * math.pi) for n in range(1, modes + 1, 2))

for centre in ((0.5, 0.5), (0.4, 0.6)):
    around = [series(centre[0] + 0.2 * math.cos(2 * math.pi * k / 72), centre[1] + 0.2 * math.sin(2 * math.pi * k / 72)) for k in range(72)]
    print(centre, round(series(*centre), 4), round(sum(around) / 72, 4))`,
  relaxExtremes: `def relax(cells, sweeps):
    u = [[0.0] * (cells + 1) for _ in range(cells + 1)]
    for i in range(1, cells):
        u[cells][i] = 100.0
    for _ in range(sweeps):
        old = [row[:] for row in u]
        for j in range(1, cells):
            for i in range(1, cells):
                u[j][i] = (old[j - 1][i] + old[j + 1][i] + old[j][i - 1] + old[j][i + 1]) / 4
    return u

for sweeps in (5, 50, 500):
    u = relax(8, sweeps)
    inside = [u[j][i] for j in range(1, 8) for i in range(1, 8)]
    print(sweeps, round(min(inside), 4), round(max(inside), 4), round(u[4][4], 4))`
}

// ---- Chapters ------------------------------------------------------------------------------------------------
const heading = id => fourierPart.reading[id].heading
// Prediction, model, the lesson's own sections, then a problem set, in the shape of the other Mathematics for physics chapters.
const chapter = (id, sections) => {
  const study = studies[id]
  return {
    id, title: heading(id), topic: heading(id), lesson: id, before: study.before, intro: study.intro, practice: fouPractice[id],
    parts: [
      { id: id + '-predict', title: study.opening[0], prose: study.opening.slice(1), check: study.check, margin: study.history },
      { id: id + '-model', title: study.model, prose: study.reasoning, worked: study.worked, source: study.source },
      ...sections,
      { id: id + '-problems', title: study.problem, prose: study.setting, questions: study.questions }
    ]
  }
}

const innerProductChapter = chapter(fou.innerProduct, [
    {
      id: 'sampled-dot-to-integral', title: 'See the integral as a dot product that never ends',
      prose: [
        'Sample two functions at n equally spaced points and take the dot product of the two lists. It grows in proportion to n, so it measures the number of samples as much as the functions. Multiply by the spacing Δx = (b − a)/n and the result settles down: Σ f(xᵢ) g(xᵢ) Δx is a midpoint sum, which tends to ∫ f g dx. That limit is the inner product used for functions, and it has the same rules as the dot product.',
        'The program takes f(x) = x and g(x) = x² on [0, 1], whose inner product is ∫ x³ dx = 1/4. The error of the midpoint sum falls about sixteen-fold each time n grows fourfold, which is the 1/n² behaviour of the earlier lessons on accumulation.'
      ],
      math: ['⟨f, g⟩ = ∫ₐᵇ f(x) g(x) dx = lim Σ f(xᵢ) g(xᵢ) Δx', '‖f‖² = ⟨f, f⟩ ≥ 0'],
      example: { code: run.sampledDot, observed: '4 0.242188 7.8e-03\n16 0.249512 4.9e-04\n64 0.249969 3.1e-05\n256 0.249998 1.9e-06', label: 'Watch the sampled dot product converge' },
      questions: [['Why is the sampled dot product multiplied by Δx before the limit is taken?', 'Without it the sum grows in proportion to the number of samples and has no limit. With Δx = (b − a)/n the sum is a Riemann sum for the integral.'],
        ['Find ⟨x, 1⟩ and ‖x‖ on [0, 2].', '⟨x, 1⟩ = ∫₀² x dx = 2, and ‖x‖² = ∫₀² x² dx = 8/3, so ‖x‖ = √(8/3) ≈ 1.633.']],
      source: mit('Fourier series, the first unit on orthogonality of sine and cosine')
    },
    {
      id: 'project-onto-modes', title: 'Project a plucked shape onto the sine modes',
      prose: [
        'On [0, 1] the modes sin(nπx) are orthogonal with ⟨φₙ, φₙ⟩ = 1/2, so the amount of mode n in a shape f is cₙ = 2 ∫ f sin(nπx) dx. The program projects a triangle plucked at a = 0.3 onto the first six modes with a thousand strips, and compares with the exact closed form 2 sin(nπa) / (π² n² a (1 − a)) that the string lesson derives. The two lists agree to four places.',
        'The third line is the least-squares check. After the first six modes are subtracted, the leftover shape has zero overlap with each of them, to six places: it is orthogonal to the span. That orthogonality is what makes the partial sum the nearest function in the span.'
      ],
      example: { code: run.projectPluck, observed: '[0.7807, 0.2294, 0.0331, -0.0354, -0.0386, -0.0158]\n[0.7807, 0.2294, 0.0331, -0.0354, -0.0386, -0.0158]\n[0.0, 0.0, 0.0, 0.0, 0.0, 0.0]', label: 'Project a triangle on six modes and test the leftover' },
      questions: [['A shape is exactly 0.4 sin(2πx) + 0.1 sin(5πx) on [0, 1]. What are c₂, c₅ and c₃?', 'c₂ = 0.4, c₅ = 0.1 and c₃ = 0. Each projection picks out its own mode, because the other terms are orthogonal to it.']],
      source: mit('Fourier series, finding the coefficients by orthogonality')
    }
  ])

const seriesChapter = chapter(fou.series, [
    {
      id: 'coefficients-by-projection', title: 'Read how smoothness sets the size of the coefficients',
      prose: [
        'For the triangle wave f(x) = |x| on [−π, π], extended with period 2π, the function is even, so every sine coefficient vanishes. The cosine coefficients are aₙ = −4/(πn²) for odd n and 0 for even n ≥ 2, and a₀/2 = π/2 is the average. The program finds them by projection. Multiplying aₙ by n² gives the constant −4/π ≈ −1.2732 for odd n, which is the 1/n² decay of a wave with a corner.',
        'A square wave has a jump instead of a corner, and its coefficients fall like 1/n. In general, each continuous derivative of the wave buys another factor of 1/n in the coefficients, so a smooth wave needs few terms.'
      ],
      math: ['aₙ = (1/π) ∫ f cos nx dx,   bₙ = (1/π) ∫ f sin nx dx', 'triangle wave: aₙ = −4 / (π n²) for odd n'],
      example: { code: run.triangleCoefficients, observed: '3.14159\n[-1.2732, -1.2732, -1.2732, -1.2732]\n[0.0, 0.0, 0.0]', label: 'Compute the triangle wave’s coefficients' },
      questions: [['A wave has a jump of size 2 in its value but no other feature. Roughly how does bₙ fall with n?', 'Like 1/n. A jump in the value gives coefficients of order (jump)/(πn), as the square wave’s 4/(nπ) shows.']],
      source: boas('the chapter on Fourier series and transforms, the convergence of the series')
    },
    {
      id: 'parseval-and-gibbs', title: 'Check Parseval’s relation against a direct integral',
      prose: [
        'Parseval’s relation says the mean square of the wave equals the half-sum of the squared amplitudes, so the mean-square error after N terms is what is left of that sum. The program tests it for the square wave with N = 5: it integrates the squared difference between the wave and the three-term partial sum directly, and compares with 1 − ½ Σ (4/nπ)² over n = 1, 3, 5. The two numbers agree.',
        'The same partial sum overshoots the jump by about 9 % at every N, which the figure shows. The two facts fit: the overshoot is a narrow spike whose contribution to the mean square is small and shrinks.'
      ],
      example: { code: run.parseval, observed: '0.06694 0.06694', label: 'Check Parseval’s relation' },
      questions: [['A wave has amplitudes 3 and 4 in its first two harmonics and nothing else. What is its mean square, and what is the rms error if only the first harmonic is kept?', 'The mean square is ½(9 + 16) = 12.5. Keeping only the first harmonic leaves ½ × 16 = 8, so the rms error is √8 ≈ 2.83.']],
      source: mit('Fourier series, the unit on convergence and the Gibbs phenomenon')
    }
  ])

const complexChapter = chapter(fou.complex, [
    {
      id: 'complex-coefficients', title: 'Get the sine and cosine parts from one complex number',
      prose: [
        'The complex coefficient cₙ = (1/2π) ∫ f e^{−inx} dx combines the cosine and sine projections: cₙ = (aₙ − i bₙ)/2. So 2 Re cₙ = aₙ and −2 Im cₙ = bₙ, and 2|cₙ| = √(aₙ² + bₙ²) is the amplitude of harmonic n.',
        'The program computes cₙ for the square wave by integrating with the pair (cos nx, −sin nx) as the real and imaginary parts of e^{−inx}. For n = 1 the result is purely imaginary, c₁ = −0.63662 i, so b₁ = −2 Im c₁ = 1.27324 and a₁ = 0, as for the sine series.'
      ],
      example: { code: run.complexCoefficients, observed: '1 0.0 -0.63662 1.27324\n2 0.0 0.0 0.0\n3 0.0 -0.21221 0.42441', label: 'Compute complex coefficients of a square wave' },
      questions: [['A real wave has c₃ = 0.2 − 0.1i. Find a₃, b₃, and the amplitude of the third harmonic.', 'a₃ = 2 × 0.2 = 0.4 and b₃ = −2 × (−0.1) = 0.2. The amplitude is 2|c₃| = 2√(0.04 + 0.01) ≈ 0.447, and indeed √(0.16 + 0.04) is the same.']],
      source: boas('the chapter on Fourier series and transforms, the complex form')
    },
    {
      id: 'dft-aliasing', title: 'Watch eight samples confuse two tones',
      prose: [
        'With N samples there are N bins, and bin k measures how much of the sampled exponential with k cycles per window is present. For a real signal bin N − k mirrors bin k. The program prints the magnitudes |X_k|/N for a cosine of 3 cycles, a cosine of 5 cycles and a cosine of 4 cycles per window, all with eight samples.',
        'The first two lists are identical: five cycles per window looks like three. The third has all its amplitude in bin 4, the limit N/2, where the tone and its mirror image are the same bin. Frequencies above N/2 cannot be told from lower ones, so a sampling system must remove them before sampling.'
      ],
      example: { code: run.aliasBins, observed: '[0.0, 0.0, 0.0, 0.5, 0.0, 0.5, 0.0, 0.0]\n[0.0, 0.0, 0.0, 0.5, 0.0, 0.5, 0.0, 0.0]\n[0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0]', label: 'Print the spectra of three tones' },
      questions: [['A sensor takes 100 samples per second. Which pure tones give exactly the same samples as one of 30 Hz?', 'Any tone of frequency 100m ± 30 Hz, for whole m: for example 70 Hz and 130 Hz. The usable range of the sensor is 0 to 50 Hz, the Nyquist frequency.']],
      source: fnc('the chapter on trigonometric interpolation and the discrete Fourier transform')
    }
  ])

const waveChapter = chapter(fou.wave, [
    {
      id: 'separate-the-string', title: 'Check that a standing wave solves the wave equation',
      prose: [
        'A standing wave u = sin(nπx/L) cos(ωt) has u_tt = −ω² u and u_xx = −(nπ/L)² u, so u_tt − c² u_xx = (c²(nπ/L)² − ω²) u. This vanishes exactly when ω = nπc/L, the frequency that the separation of variables finds. Any other ω makes the residual nonzero.',
        'The program checks it numerically with central differences. For the third mode with the right ω the residual is zero to three decimals. If the frequency is 10 % too high the residual is large, since the mode would then break the wave equation.'
      ],
      example: { code: run.waveResidual, observed: '0.0\n-8.86', label: 'Test the wave equation with finite differences' },
      questions: [['A string of length 0.65 m and wave speed 300 m/s has its first mode at what frequency in hertz?', 'ω₁ = πc/L, so f₁ = ω₁/2π = c/(2L) = 300/1.3 ≈ 230.8 Hz. The second harmonic is twice that, ≈ 461.5 Hz.']],
      source: boas('the chapter on partial differential equations, the vibrating string')
    },
    {
      id: 'pluck-amplitudes', title: 'See which harmonics a pluck switches off',
      prose: [
        'For a pluck at x = a the mode amplitudes are proportional to sin(nπa/L)/n². Any harmonic with sin(nπa/L) = 0, that is any n with na/L a whole number, is missing: a node of that mode sits at the pluck point. The program prints the first eight amplitudes in units of the pluck height for a = 1/4 and a = 1/2.',
        'At a = 1/4 every fourth harmonic is absent, and at a = 1/2 every second. Players use this: plucking near the bridge fills the sound with many strong harmonics, and plucking at the middle suppresses the even ones and leaves a hollow tone.'
      ],
      example: { code: run.pluckHarmonics, observed: '0.25 [0.7642, 0.2702, 0.0849, 0.0, -0.0306, -0.03, -0.0156, 0.0]\n0.5 [0.8106, 0.0, -0.0901, 0.0, 0.0324, 0.0, -0.0165, 0.0]', label: 'Print the harmonic content of two plucks' },
      questions: [['Which harmonics are absent when a string is plucked at one fifth of its length?', 'Those with n/5 a whole number: n = 5, 10, 15, …. Each of these has a node at the pluck point.']],
      source: strauss('the chapters on boundary problems and Fourier series, the vibrating string')
    }
  ])

const heatChapter = chapter(fou.heat, [
    {
      id: 'decay-rates', title: 'Find the time constants of the modes and the time to cool',
      prose: [
        'Mode n of the rod decays as e^{−t/τₙ} with τₙ = L²/(αn²π²). The program prints τₙ for n = 1, 2, 3, 5 and 10 for the 0.2 m rod with α = 10⁻⁴ m²/s, then finds by bisection the time at which the middle of the 100 °C rod reaches 50 °C, using the whole series, and compares it with the one-mode formula τ₁ ln(8/π).',
        'The two times agree to within 0.01 s, because by the time the middle reaches 50 °C almost only the first mode is left. The n = 10 time constant is only about 0.4 s, which is why detail in the initial profile is lost almost at once.'
      ],
      example: { code: run.decayRates, observed: '[40.53, 10.13, 4.5, 1.62, 0.41]\n37.87 37.88', label: 'Compute time constants and the cooling time' },
      questions: [['A rod is twice as long, with the same material. By what factor does its cooling time change?', 'By a factor of 4, since τ₁ = L²/(απ²) grows as L².']],
      source: strauss('the chapter on diffusion, and the chapter on boundary problems for the heat equation')
    },
    {
      id: 'explicit-step-stability', title: 'Find where the explicit scheme becomes unstable',
      prose: [
        'The explicit scheme multiplies the kth sine vector by 1 − 4r sin²(kπ/2N) in each step. The program computes the largest size of this factor over the modes of a 20-cell rod for several values of r. The table prints the size of the largest factor. For r up to 0.5 it stays below 1 and the scheme is stable. At r = 0.51 the shortest wave has factor about −1.03 and the scheme is slightly unstable, and by 0.6 the factor is about −1.39.',
        'Growth of 1 % per step is invisible for a while and then explosive, which is why the first test of a scheme should run many steps. The same calculation, with the eigenvalues of the 2D grid, gives the stability limit r ≤ 1/4 in two dimensions.'
      ],
      example: { code: run.stability, observed: '0.25 0.9938 stable\n0.45 0.9889 stable\n0.5 0.9877 stable\n0.51 1.0274 unstable\n0.55 1.1865 unstable\n0.6 1.3852 unstable', label: 'Scan r for the amplification factor' },
      questions: [['A rod uses Δx = 0.005 m and α = 10⁻⁴ m²/s. What is the largest stable Δt for the explicit scheme?', 'Δt = 0.5 Δx²/α = 0.5 × 2.5 × 10⁻⁵ / 10⁻⁴ = 0.125 s. Halving Δx would reduce it to about 0.031 s.']],
      source: fnc('the chapter on diffusion equations and the stability of explicit time stepping')
    }
  ])

const laplaceChapter = chapter(fou.laplace, [
    {
      id: 'laplace-separation', title: 'Check the mean-value property on the series solution',
      prose: [
        'The series solution of the unit plate with 100 °C on top is harmonic, so its value at any point equals its average over any circle around that point inside the plate. The program averages the series over 72 equally spaced points of a circle of radius 0.2 around two centres, (0.5, 0.5) and (0.4, 0.6), and compares each with the value at the centre. The averages equal the centre values to the printed digits.',
        'This property is what the relaxation method of the next part uses: if every grid value is the average of its neighbours, the grid is an approximate harmonic function. It also forces the largest and smallest temperatures to lie on the boundary.'
      ],
      example: { code: run.meanValue, observed: '(0.5, 0.5) 25.0 25.0\n(0.4, 0.6) 33.1588 33.1588', label: 'Average the solution around two circles' },
      questions: [['A steady plate has 0 °C on three edges and 100 °C on the fourth. Can any interior point be hotter than 100 °C?', 'No. By the maximum principle a harmonic function takes its largest and smallest values on the boundary, so every interior temperature lies between 0 and 100 °C.']],
      source: strauss('the chapter on harmonic functions, the mean-value property and the maximum principle')
    },
    {
      id: 'relaxation', title: 'Let relaxation find the extremes and the centre',
      prose: [
        'Relaxation replaces each interior value by the average of its four neighbours, using the values of the previous sweep. The program runs it on 8 cells with the top edge at 100 °C and the other edges at 0, and prints the lowest and highest interior value and the centre after 5, 50 and 500 sweeps.',
        'The highest interior value stays below 100 and the lowest never goes below 0, as the maximum principle requires, and the centre climbs to 25 °C. After 5 sweeps the heat has barely reached the middle. It takes of the order of N² sweeps for the slowest mode to be removed.'
      ],
      example: { code: run.relaxExtremes, observed: '5 0.0 54.6875 1.1719\n50 1.631 74.6403 24.245\n500 1.7413 74.9292 25.0', label: 'Relax a plate and watch the extremes' },
      questions: [['Why is the centre value 25 °C by symmetry when the top edge is at 100 °C and the other three at 0 °C?', 'Four copies of the problem, turned by quarter turns so that each edge is the hot one in turn, add up to a plate with all edges at 100 °C, where every point is at 100 °C. By symmetry each copy contributes the same amount at the centre, so each contributes 100/4 = 25 °C.']],
      source: fnc('the chapter on iterative methods and the finite-difference Laplace equation')
    }
  ])

// ---- Applied parts for the shared supplement chapter (ids carry the fou- prefix so they cannot clash with other parts) ----
export const fourierApplied = [
  {
    id: 'fou-one-basis-three-equations', title: 'One basis, three different clocks',
    prose: [
      'A string, a rod and a plate all use the sine modes sin(nπx/L), because all three have the same space problem X″ = −kX with fixed ends. What differs is the other equation. The string’s coordinate oscillates, the rod’s decays, and the plate’s grows exponentially in space. A rod that also loses heat to its surroundings, u_t = D u_xx − γu, uses the same modes again. Decide what changes before opening the steps.'
    ],
    check: {
      prompt: 'A rod with fixed cold ends also loses heat to the surroundings at rate γu. What is the decay rate of mode n?',
      choices: ['D(nπ/L)² + γ', 'D(nπ/L)² − γ', 'D nπ/L + γ'],
      correct: 0, explain: 'Substituting the modes turns the equation into ċₙ = −D(nπ/L)²cₙ − γcₙ. The extra loss adds the same γ to every rate and the modes still decouple.',
      mistakes: { 1: 'Heat loss removes energy, so it speeds the decay and cannot slow it. Check the sign of the −γu term.', 2: 'The space operator d²/dx² gives (nπ/L)² on the mode. The power is two, not one.' }
    },
    questions: [
      ['Which mode lasts longest, and what is its time constant for D = 10⁻⁴ m²/s, L = 0.2 m and γ = 0.01 s⁻¹?', 'Mode 1, with rate 10⁻⁴ × (π/0.2)² + 0.01 = 0.0247 + 0.01 = 0.0347 s⁻¹. The time constant is about 28.8 s.'],
      ['The loss changes every rate by the same amount. What happens to the shape of the profile over time compared with the lossless rod?', 'The ratio of any two modes at a given time is unchanged by γ, so the shape evolves exactly as before. Only the overall size shrinks faster, by the common factor exp(−γt).'],
      ['Which of the three problems keeps its high modes for longest, and why?', 'The string. Its modes oscillate at ωₙ = nπc/L and neither decay nor grow. A rod removes them at a rate proportional to n². In the plate they are present only near the hot edge.']
    ]
  },
  {
    id: 'fou-bandwidth-and-sampling', title: 'How much bandwidth, and how many samples',
    prose: [
      'A 100 Hz square wave passes through an amplifier that keeps frequencies up to 1 kHz. Harmonics up to the ninth survive and the rest are lost. The mean-square error is the half-sum of the squared amplitudes of the dropped harmonics. The overshoot at the corners stays near 9 % of the jump however much bandwidth is added. A separate question is how fast to sample the result.'
    ],
    check: {
      prompt: 'You record a 440 Hz tone at 600 samples per second. At what frequency does the spectrum show it?',
      choices: ['160 Hz, since 600 − 440 = 160', '440 Hz, the true frequency', '300 Hz, the highest frequency the recording can hold'],
      correct: 0, explain: 'Since 440 = 600 − 160 and cosine is even, cos(2π · 440 · j/600) equals cos(2π · 160 · j/600) at every sample. The tone appears at 160 Hz.',
      mistakes: { 1: 'The recording holds frequencies only up to 300 Hz. A tone above that cannot appear at its true frequency.', 2: 'The limit of 300 Hz is the highest frequency that can be shown. The tone lands where its samples match, which is 160 Hz.' }
    },
    questions: [
      ['The square wave’s harmonics fall like 1/n. Estimate how many harmonics are needed so the mean-square error is below 1 % of the wave’s mean square.', 'The dropped power is the sum of 8/(π²n²) over odd n above N, about 4/(π²N). That is below 0.01 when N ≳ 40, so about 20 odd harmonics.'],
      ['If the sampling rate is doubled to 1200 samples per second, where does the 440 Hz tone appear?', 'At 440 Hz, since 440 is below the new limit of 600 Hz.'],
      ['Why would a designer filter before sampling rather than after?', 'After sampling a tone at 440 Hz and one at 160 Hz give identical numbers, so no later calculation can remove the false 160 Hz component without also removing a real one.']
    ]
  }
]

export const fourierBook = {
  chapters: [innerProductChapter, seriesChapter, complexChapter, waveChapter, heatChapter, laplaceChapter],
  practice: fourierBookPractice,
  applied: fourierApplied
}
