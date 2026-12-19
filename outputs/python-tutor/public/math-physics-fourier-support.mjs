import { fou } from './math-physics-fourier-a.mjs'

// Notes, code explainers and start-of-lesson pointers for the D4 lessons. Every output printed in a guide was
// produced by running the program in the bundled Python (Pyodide).
export const fouPractice = {
  [fou.innerProduct]: 'math-book-de-sine-coefficient', [fou.series]: 'math-book-de-terms-needed',
  [fou.complex]: 'math-book-de-dominant-frequency', [fou.wave]: 'math-book-de-pluck-displacement',
  [fou.heat]: 'math-book-de-rod-temperature', [fou.laplace]: 'math-book-de-plate-value'
}

const oc18 = '`mit-18.03sc` (Fourier series, orthogonality, and the heat and wave equations; units to check locally; not in the local library)'
const boas = 'Boas, Mathematical Methods in the Physical Sciences (Fourier series and partial differential equations; chapter-level, not in the local library)'

export const fourierNotes = {
  [fou.innerProduct]: {
    key: 'The inner product ⟨f, g⟩ = ∫ f g dx treats functions as vectors. The modes sin(nπx/L) are orthogonal on [0, L] with ⟨φₙ, φₙ⟩ = L/2, so the coordinate of f along φₙ is cₙ = ⟨f, φₙ⟩ / ⟨φₙ, φₙ⟩ = (2/L) ∫ f φₙ dx.',
    terms: [['inner product', 'the integral ⟨f, g⟩ = ∫ f g dx, the limit of the sampled dot product times Δx'], ['orthogonal functions', 'two functions with ⟨f, g⟩ = 0 on the stated interval'], ['projection', 'cₙφₙ, the part of f along φₙ; the partial sum is the nearest function in the span']],
    pitfall: 'Dropping the division by ⟨φₙ, φₙ⟩ because "orthogonal" was taken to mean "unit length". The modes are orthogonal but ⟨φₙ, φₙ⟩ = L/2, so the coordinate is twice the overlap on [0, 1].',
    contrast: {
      bad: 'c1 = inner(f, mode(1), 0, 1)       # the overlap itself, half the coefficient',
      fixed: 'c1 = 2 * inner(f, mode(1), 0, 1)   # divide by <phi, phi> = 1/2',
      why: 'The projection recipe is c = <f, phi> / <phi, phi>. Without the division the rebuilt function is half as large as f.'
    },
    sources: [oc18, '`interactive-linear-algebra` (orthogonal sets and projection), the same recipe for arrows']
  },
  [fou.series]: {
    key: 'A function of period 2π has a Fourier series a₀/2 + Σ (aₙ cos nx + bₙ sin nx), each coefficient a projection. The mean-square error after N terms is the half-sum of the dropped squared amplitudes, but near a jump the partial sums overshoot by about 9 % of the jump for every N.',
    terms: [['Fourier coefficient', 'the projection of f on one sine or cosine, aₙ = (1/π) ∫ f cos nx dx and bₙ = (1/π) ∫ f sin nx dx'], ['Parseval’s relation', 'the mean square of f equals a₀²/4 + ½ Σ (aₙ² + bₙ²)'], ['Gibbs phenomenon', 'the overshoot of about 9 % of a jump that partial sums keep however many terms are used']],
    pitfall: 'Assuming that more terms make the peak error go away. The rms error falls steadily, but the overshoot near a jump stays near 1.179 for a wave of height 1.',
    contrast: {
      bad: 'N = 501\nassert partial(0.0063, N) < 1.01   # fails: the peak is still 1.179',
      fixed: 'rms = (1 - 0.5 * sum((4 / (n * math.pi)) ** 2 for n in range(1, N + 1, 2))) ** 0.5   # 0.028',
      why: 'The mean-square error and the pointwise peak are different measures. The overshoot gets narrower, so it costs little mean-square error, but its height does not shrink.'
    },
    sources: [oc18, boas]
  },
  [fou.complex]: {
    key: 'With e^{iθ} = cos θ + i sin θ the series is Σ cₙ e^{inx}, and the sampled version is X_k = Σ xⱼ e^{−2πi jk/N}. N samples resolve only up to N/2 cycles per window: a faster tone aliases to a lower one, and a tone that does not fit a whole number of cycles leaks into every bin.',
    terms: [['phasor', 'one complex number whose size is the amplitude and whose angle is the phase'], ['alias', 'a false lower frequency that a too-fast tone shows after sampling'], ['spectral leakage', 'spreading of a tone over all bins when it does not fit a whole number of cycles in the window']],
    pitfall: 'Reading the upper half of the output of a transform of a real signal as new frequencies. Bins above N/2 are the mirror images (complex conjugates) of the lower ones.',
    contrast: {
      bad: 'k = max(range(n), key=lambda k: abs(X[k]))   # may pick the mirror bin n - 3',
      fixed: 'k = max(range(1, n // 2 + 1), key=lambda k: abs(X[k]))   # lower half only',
      why: 'For a real signal |X_k| = |X_{N−k}|, so the maximum is attained twice. Restricting to k ≤ N/2 picks the real frequency and avoids the mirror image.'
    },
    sources: [oc18, '`driscoll-braun-fnc` (trigonometric interpolation and the FFT; section to check locally)']
  },
  [fou.wave]: {
    key: 'Separating u = X(x) T(t) in the wave equation turns d²/dx² into an eigenvalue problem. With fixed ends the eigenfunctions are sin(nπx/L), each oscillating at ωₙ = nπc/L, and the initial shape fixes the amplitudes by projection: Aₙ = (2/L) ∫ u₀ sin(nπx/L) dx.',
    terms: [['separation of variables', 'looking for solutions u = X(x) T(t), which splits a PDE into two ODEs linked by a constant'], ['standing wave', 'a mode sin(nπx/L) cos(ωₙt) whose shape does not move'], ['harmonic', 'mode n, with frequency n times the fundamental']],
    pitfall: 'Leaving out the time factor, so the series is only the initial shape. Each mode must be multiplied by cos(ωₙt) with ωₙ = nπc/L.',
    contrast: {
      bad: 'u = sum(A(n) * sin(n * pi * x / L) for n in range(1, modes + 1))   # the shape at t = 0 only',
      fixed: 'u = sum(A(n) * sin(n * pi * x / L) * cos(n * pi * c * t / L) for n in range(1, modes + 1))',
      why: 'The coordinate of each mode oscillates in time. Dropping cos(ωₙt) freezes the string at its starting shape.'
    },
    sources: [oc18, '`taylor-classical-mechanics` (continuum mechanics, the wave equation; restricted, section to check locally)', boas]
  },
  [fou.heat]: {
    key: 'The heat equation u_t = α u_xx separates into the same sine modes and a decaying time factor: u = Σ bₙ sin(nπx/L) e^{−αn²π²t/L²}. Mode n has time constant τ₁/n², so detail vanishes first. The explicit finite-difference scheme is stable only for r = αΔt/Δx² ≤ 1/2.',
    terms: [['thermal diffusivity', 'α in u_t = α u_xx, in m²/s'], ['time constant', 'τₙ = L²/(α n² π²), the time for mode n to fall to 1/e'], ['stability limit', 'the largest r for which every mode of the finite-difference scheme is multiplied by a factor of size at most 1']],
    pitfall: 'Writing the decay rate as proportional to n instead of n². The higher the wavenumber, the faster the decay, and the rate grows with its square.',
    contrast: {
      bad: 'decay = math.exp(-alpha * n * math.pi / L * t)       # rate proportional to n',
      fixed: 'decay = math.exp(-alpha * (n * math.pi / L) ** 2 * t)   # rate proportional to n squared',
      why: 'The eigenvalue of −d²/dx² for mode n is (nπ/L)², so the heat equation damps mode n at α(nπ/L)².'
    },
    sources: [oc18, '`strauss-pde` (diffusion and boundary problems; wishlist, not in the local library)', boas]
  },
  [fou.laplace]: {
    key: 'Laplace’s equation u_xx + u_yy = 0 separates into X″ = −kX and Y″ = +kY: sine modes along the edge and sinh in the other direction. A harmonic function equals the average of its neighbours, so relaxation (repeated neighbour averaging) converges to the solution.',
    terms: [['harmonic function', 'a solution of Laplace’s equation; it equals its average over circles and has no interior maximum'], ['maximum principle', 'the largest and smallest values of a harmonic function lie on the boundary'], ['relaxation', 'repeatedly replacing each grid value by the average of its four neighbours']],
    pitfall: 'Updating the grid in place when you meant Jacobi relaxation, or building the grid with [[0] * n] * n so that every row is the same list.',
    contrast: {
      bad: 'u = [[0.0] * (n + 1)] * (n + 1)   # one row object repeated n + 1 times',
      fixed: 'u = [[0.0] * (n + 1) for _ in range(n + 1)]   # a separate row each time',
      why: 'The * repeats the same list object in every slot instead of making separate rows. Setting u[3][4] then changes every row at once, and the relaxation sees a plate with identical stripes.'
    },
    sources: [oc18, boas, '`fncbook-py` (finite differences for boundary-value problems; reference, section to check locally)']
  }
}

export const fourierGuides = {
  'python-function-factory': {
    heading: 'Make a function that returns a function', label: 'See how mode(n) builds a function and why a loop of lambdas fails', lesson: 'functions-return', objective: fou.innerProduct,
    goal: 'Read mode(n) as a function that returns a new function remembering its own n, and see why a lambda written directly in a loop does not.',
    prose: ['A function can return another function. In mode(n), the inner lambda keeps the value of n it was made with, so mode(1), mode(2) and mode(3) are three different functions that you can pass to an integrator.', 'A lambda written directly inside a list comprehension looks up n when it is called, not when it is made. By then the loop has finished and n holds its last value, so every lambda behaves like the last one. Wrapping it in a function call, as mode does, fixes the value at creation time.'],
    example: { code: 'def mode(n):\n    return lambda x: n * x\n\nlate = [lambda x: n * x for n in (1, 2, 3)]\nmade = [mode(n) for n in (1, 2, 3)]\nprint([f(10) for f in late], [f(10) for f in made])', observed: '[30, 30, 30] [10, 20, 30]' },
    prompt: 'Predict the two lists. Why do the three lambdas in the first list give the same answer?',
    answer: 'They all read the name n when they are called, after the loop has ended with n = 3, so each returns 3 × 10 = 30. The functions made by mode(n) each carry their own n and return 10, 20 and 30.',
    trace: { columns: ['Version', 'n read at call time', 'f(10) for the three functions'], rows: [['Lambdas in the loop', '3, the last value of the loop', '30, 30, 30'], ['mode(n)', 'the n each call was made with: 1, 2, 3', '10, 20, 30']] },
    practice: fouPractice[fou.innerProduct]
  },
  'python-odd-steps': {
    heading: 'Step through a range two at a time', label: 'See how range(1, N + 1, 2) lists the odd harmonics', lesson: 'loops-range', objective: fou.series,
    goal: 'Read range(start, stop, step) as the numbers start, start + step, … that stay below stop, and use it to add up only the odd harmonics.',
    prose: ['range(1, 8, 2) gives 1, 3, 5, 7: it starts at 1 and steps by 2 while the value is below 8. The stop value is never included, which is why a sum up to N uses N + 1.', 'Adding a term per pass keeps a running total, as in the lessons on loops. For the square wave only odd n appear, and the step of 2 skips the even ones without an if.'],
    example: { code: 'total = 0\nfor n in range(1, 8, 2):\n    total += 1 / n\n    print(n, total)\nprint(list(range(1, 8, 2)), list(range(1, 7, 2)))', observed: '1 1.0\n3 1.3333333333333333\n5 1.5333333333333332\n7 1.676190476190476\n[1, 3, 5, 7] [1, 3, 5]' },
    prompt: 'Predict the running totals and the last line. Does range(1, 7, 2) include 7?',
    answer: 'The totals are 1.0, then 1 + 1/3, then 1 + 1/3 + 1/5, then 1 + 1/3 + 1/5 + 1/7. The last line shows [1, 3, 5, 7] and [1, 3, 5]: the stop value 7 is excluded in the second range, so the sum up to N = 7 needs range(1, N + 1, 2).',
    trace: { columns: ['n', 'term 1/n', 'Running total'], rows: [['1', '1.0', '1.0'], ['3', '0.3333', '1.3333'], ['5', '0.2', '1.5333'], ['7', '0.1429', '1.6762']] },
    practice: fouPractice[fou.series]
  },
  'python-complex-numbers': {
    heading: 'Compute with complex numbers', label: 'See how Python stores a + bi and takes its size and conjugate', lesson: 'expressions-values', objective: fou.complex,
    goal: 'Read a + bj as a + bi, use .real, .imag and abs() to split it, and see why z times its conjugate is a real number.',
    prose: ['Python has complex numbers built in. 3 + 4i is written 3 + 4j in Python, and z.real, z.imag and abs(z) give the two parts and the size √(3² + 4²). The size is the amplitude of the phasor.', 'Multiplying z by its conjugate, z.conjugate(), gives |z|² with no imaginary part. That is why the inner product of complex functions conjugates the first one: it makes ⟨f, f⟩ a positive real number.'],
    example: { code: 'z = 3 + 4j\nprint(z.real, z.imag, abs(z))\nprint(z * z, z.conjugate() * z)', observed: '3.0 4.0 5.0\n(-7+24j) (25+0j)' },
    prompt: 'Predict both lines. Why is the second number in the last line real?',
    answer: 'z * z is (3 + 4i)² = 9 − 16 + 24i = −7 + 24i. z.conjugate() * z is (3 − 4i)(3 + 4i) = 9 + 16 = 25, with the imaginary parts cancelling, printed as (25+0j).',
    trace: { columns: ['Expression', 'Calculation', 'Result'], rows: [['z.real, z.imag, abs(z)', '3, 4, √25', '3.0 4.0 5.0'], ['z * z', '9 − 16 + 24i', '(−7+24j)'], ['conj(z) * z', '9 + 16', '(25+0j)']] },
    practice: fouPractice[fou.complex]
  },
  'python-build-amplitudes': {
    heading: 'Build a list of amplitudes, one per mode', label: 'See how append and a comprehension each build the list of mode amplitudes', lesson: 'lists-build', objective: fou.wave,
    goal: 'Build the list of harmonic amplitudes with append in a loop and with a list comprehension, and see that both give the same list.',
    prose: ['Start with an empty list and append one amplitude per pass of the loop, as in the lessons on building lists. After the loop the list holds one number per mode, ready to be summed with the matching sine and cosine.', 'A list comprehension is the same loop written in one line. Rounding inside the comprehension changes only what is printed, not the amplitudes stored.'],
    example: { code: 'amps = []\nfor n in range(1, 5):\n    amps.append(1 / n ** 2)\nprint(amps)\nprint([round(1 / n ** 2, 3) for n in range(1, 5)])', observed: '[1.0, 0.25, 0.1111111111111111, 0.0625]\n[1.0, 0.25, 0.111, 0.062]' },
    prompt: 'Predict both lines. Which amplitude is the smallest, and by what factor is the fourth below the first?',
    answer: 'The amplitudes 1, 1/4, 1/9 and 1/16 fall as 1/n², so the fourth is 16 times smaller than the first: 0.0625 against 1.0. The second line shows the same values rounded to three places.',
    trace: { columns: ['n', '1 / n²', 'List after the pass'], rows: [['1', '1.0', '[1.0]'], ['2', '0.25', '[1.0, 0.25]'], ['3', '0.1111', '[1.0, 0.25, 0.1111]'], ['4', '0.0625', '[1.0, 0.25, 0.1111, 0.0625]']] },
    practice: fouPractice[fou.wave]
  },
  'python-new-from-old': {
    heading: 'Update every cell from the old values', label: 'See why an in-place update differs from building a new list', lesson: 'lists-shared-state', objective: fou.heat,
    goal: 'Tell an update that overwrites the list as it goes from one that builds a new list from the old values, and see why the explicit heat scheme needs the second.',
    prose: ['If you change u[i] and then read u[i] as the neighbour of u[i + 1], you are using a value from the new time step in a formula meant for the old one. The explicit scheme updates every cell from the same old profile, so it must read from one list and write to another.', 'A list comprehension over the old list builds a fresh list in one go, and nothing is overwritten while it is being read. Copying with u[:] gives a second list you can change safely.'],
    example: { code: 'u = [0.0, 4.0, 4.0, 0.0]\ninplace = u[:]\nfor i in range(1, 3):\n    inplace[i] = inplace[i] + 0.25 * (inplace[i - 1] - 2 * inplace[i] + inplace[i + 1])\nfresh = [u[0]] + [u[i] + 0.25 * (u[i - 1] - 2 * u[i] + u[i + 1]) for i in (1, 2)] + [u[3]]\nprint(inplace, fresh)', observed: '[0.0, 3.0, 2.75, 0.0] [0.0, 3.0, 3.0, 0.0]' },
    prompt: 'Predict both lists. Which cell differs, and why?',
    answer: 'Cell 1 is 3.0 in both. Cell 2 is 2.75 in place but 3.0 in the fresh list: the in-place loop reads the already updated cell 1 (3.0) instead of the old 4.0. The symmetric start should stay symmetric, and only the fresh list keeps the symmetry.',
    trace: { columns: ['Cell', 'Neighbour value read in place', 'Neighbour value read from the old list', 'In place / fresh'], rows: [['1', 'old u[0] = 0.0 and u[2] = 4.0', 'the same', '3.0 / 3.0'], ['2', 'new inplace[1] = 3.0', 'old u[1] = 4.0', '2.75 / 3.0']] },
    practice: fouPractice[fou.heat]
  },
  'python-grid-rows': {
    heading: 'Build a grid whose rows are separate lists', label: 'See why [[0] * 3] * 3 shares one row and how to build separate rows', lesson: 'lists-index', objective: fou.laplace,
    goal: 'Build a 2D grid so that u[j][i] is one cell, and see why multiplying a list of lists repeats one row instead of making copies.',
    prose: ['A grid is a list of rows, and u[j][i] reads row j and then column i. A comprehension with one new row per pass, [[0] * 3 for _ in range(3)], makes three different row lists.', 'Writing [[0] * 3] * 3 repeats the same row object three times, as in the lessons on shared state. Setting one cell then changes the same column of every row, and a relaxation run on such a grid produces stripes.'],
    example: { code: 'bad = [[0] * 3] * 3\ngood = [[0] * 3 for _ in range(3)]\nbad[1][2] = 5\ngood[1][2] = 5\nprint(bad)\nprint(good)', observed: '[[0, 0, 5], [0, 0, 5], [0, 0, 5]]\n[[0, 0, 0], [0, 0, 5], [0, 0, 0]]' },
    prompt: 'Predict both grids. Which cells changed in each?',
    answer: 'In bad all three rows are the same list, so setting bad[1][2] changes column 2 of every row. In good only row 1 is changed. The star repeats a reference, while the comprehension builds a new row each pass.',
    trace: { columns: ['Grid', 'Number of different row objects', 'After setting [1][2] = 5'], rows: [['[[0] * 3] * 3', '1, repeated three times', 'every row ends in 5'], ['[[0] * 3 for _ in range(3)]', '3', 'only the middle row ends in 5']] },
    practice: fouPractice[fou.laplace]
  }
}

export const fourierStarts = [
  ['Know the dot product and coordinates in an orthonormal frame, and the integral as a sum of strips. Here the sum becomes an integral and the vectors become functions.', 'python-function-factory'],
  ['Know projection onto an orthogonal list and the sum of squared coordinates. Here the list is the sines and cosines, and the sum is Parseval’s relation.', 'python-odd-steps'],
  ['Know Euler’s formula, phasors and the Fourier series as projections. Here the integral becomes a sum over samples and the projections become a matrix.', 'python-complex-numbers'],
  ['Know the oscillator x″ = −ω²x, the sine modes as an orthogonal list and the spectral theorem. Here they solve the wave equation on a string.', 'python-build-amplitudes'],
  ['Know the string’s separation of variables and the exponential decay of a first-order equation. Here the same modes decay instead of oscillating, and a grid gives a numerical check.', 'python-new-from-old'],
  ['Know the sine modes of the string and rod, and the heat step as an average of neighbours. Here the second variable replaces time, and the equilibrium is found by repeated averaging.', 'python-grid-rows']
]
