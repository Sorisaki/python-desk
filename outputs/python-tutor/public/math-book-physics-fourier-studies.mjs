import { predict, university } from './math-physics-cases.mjs'
import { fou } from './math-physics-fourier-a.mjs'

// Opening prediction, model, history and problem set for each Fourier and PDE chapter.
// The history paragraphs motivate a decision, and every number in the prose is our own calculation.
// The books named in sources are not in the local library. Chapter-level pointers are flagged for a local check.
export const mit = unit => ['MIT OpenCourseWare 18.03SC Differential Equations · ' + unit + ' (unit to check locally)', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/']
export const boas = chapter => ['Boas, Mathematical Methods in the Physical Sciences, 3rd ed. · ' + chapter + ' (chapter-level, section to check locally; not in the local library)', 'https://openlibrary.org/isbn/9780471198260']
export const strauss = chapter => ['Strauss, Partial Differential Equations: An Introduction, 2nd ed. · ' + chapter + ' (chapter-level, section to check locally; not in the local library)', 'https://openlibrary.org/isbn/9780470054567']
export const fnc = section => ['Driscoll and Braun, Fundamentals of Numerical Computation · ' + section + ' (section to check locally)', 'https://fncbook.com/']

export const studies = {
  [fou.innerProduct]: {
    intro: 'Turn a list of samples into a function, the dot product into an integral, and the coordinate recipe of an orthonormal frame into a formula for the amount of each sine mode in a shape.',
    before: 'Read the chapters on orthonormal frames and Gram–Schmidt, and know the midpoint rule for an integral.',
    source: mit('the first unit on Fourier series and orthogonality'),
    history: {
      title: 'Can a corner be built from smooth waves?',
      text: 'In the 1750s Daniel Bernoulli proposed that every motion of a plucked string is a sum of its standing waves. Euler and d’Alembert objected that a shape with a corner could not be assembled from smooth sines. The disagreement was about what a sum of infinitely many functions means. Test it here: the sine modes will give a clean coordinate recipe, and the next chapter shows what the sum does at a corner.',
      source: ['MacTutor · Daniel Bernoulli', 'https://mathshistory.st-andrews.ac.uk/Biographies/Bernoulli_Daniel/']
    },
    opening: ['Which shapes are perpendicular?',
      'Pull a 1 m string into a single smooth hump, sin(πx). Pull another into a shape with one hump up and one down, sin(2πx). Sample both at the middle of ten equal strips, multiply the two lists entry by entry and add. For this pair the sum vanishes, up to rounding, no matter how many strips you use.',
      'A vanishing dot product means perpendicular for lists. Here every entry of the product is positive in one half of the string and negative in the other, so the cancellation is in the shapes themselves. That suggests a way to read how much of one shape a second shape contains, by the same projection used for coordinates in an orthonormal frame.',
      'Keep the picture of a long list of samples. As the strips get thinner the list gets longer, and the dot product has to be rescaled so that it still means something.'],
    check: predict('Over [0, 1], which pair of shapes has inner product ∫ f g dx equal to zero?', 0,
      ['sin(πx) and sin(2πx)', 'Rewrite the product as ½[cos(πx) − cos(3πx)]. Each cosine integrates to zero over the interval, because the sine at the end is zero at both limits.'],
      ['sin(πx) and x(1 − x)', 'Both are positive at every interior point, so their product is positive and the integral cannot vanish.'],
      ['sin(πx) and sin(3πx/2)', 'The product is ½[cos(πx/2) − cos(5πx/2)]. The integral is 0.8/π ≈ 0.255, not zero, because 3/2 is not a whole number of half-cycles.']),
    model: 'Make the dot product continuous',
    reasoning: [
      'A shape sampled at n points is a list of n numbers, a vector. The dot product of two such lists grows in proportion to n, so it measures the number of samples as much as the shapes. Multiply by the strip width Δx = (b − a)/n. The result is a Riemann sum, and as n grows it settles to the integral ⟨f, g⟩ = ∫ f g dx. That integral is the inner product of two functions. It is symmetric, linear in each argument, and ⟨f, f⟩ = ‖f‖² is positive unless f vanishes everywhere.',
      'On [0, L] take the modes φₙ(x) = sin(nπx/L). Write a product of two sines as half a difference of cosines. For m ≠ n the integral is zero, and for m = n it is L/2. The modes are orthogonal, each with squared length L/2. Dividing each by √(L/2) would make them orthonormal, but the plain form is usually more convenient.',
      'The coordinate recipe for an orthogonal frame carries over. A shape built as f = Σ cₙ φₙ has overlap ⟨f, φₙ⟩ = cₙ L/2 with each mode, because every other term is orthogonal to φₙ. So cₙ = ⟨f, φₙ⟩/⟨φₙ, φₙ⟩ = (2/L) ∫ f sin(nπx/L) dx. This is projection onto a direction, repeated for each mode.',
      'Keep the first N terms. The leftover f − Σ cₙ φₙ is orthogonal to every kept mode, so the partial sum is the nearest function in the span of those modes in the sense of the least mean square error. What orthogonality does not tell you is whether the list of modes is complete. A vector space with infinitely many directions needs another argument for that, and the next chapter supplies it for jumps and corners.'
    ],
    worked: ['A shape on [0, 1] is f(x) = 3 sin(πx) + 2 sin(3πx). Find ⟨f, sin 3πx⟩ and ‖f‖².', 'Only the matching term survives in the overlap: ⟨f, sin 3πx⟩ = 2 × ½ = 1. The squared length is 9/2 + 4/2 = 6.5, because the cross term 2 × 3 × 2 ⟨sin πx, sin 3πx⟩ vanishes.'],
    problem: 'Problems · Read a shape through its modes',
    setting: ['A string of length 2 m is released at rest from the shape f(x) = 4 sin(πx/2) + 3 sin(3πx/2) millimetres.'],
    questions: [
      ['Which mode coefficients c₁, c₂ and c₃ does the shape have? Find them without integrating.', 'Read them from the formula: c₁ = 4, c₂ = 0 and c₃ = 3 millimetres. Each projection picks out its own term because the modes are orthogonal on [0, 2].'],
      ['Find the mean of f² over the string, in mm². What fraction of it belongs to mode 3?', 'The mean of sin² is ½, and the cross term averages to zero, so the mean square is ½(16 + 9) = 12.5 mm². Mode 3 supplies 4.5 of it, which is 36 %.'],
      ['Four midpoint samples are taken of sin(5πx/L) and of sin(3πx/L). What do you notice, and what does it do to a coefficient calculated from only four samples?', 'The four numbers are the same for both modes: 0.924, −0.383, −0.383, 0.924. In general mode k and mode 2n − k agree on n midpoint samples. A coefficient computed from four samples cannot tell mode 3 from mode 5, and its value for mode 3 would include the amount of mode 5.']
    ]
  },

  [fou.series]: {
    intro: 'Write a periodic wave as a sum of sines and cosines, count how many terms it needs, and see why a jump keeps an overshoot that more terms never remove.',
    before: 'Read the previous chapter on functions as vectors.',
    source: mit('the unit on Fourier series, periodic functions and the coefficients'),
    history: {
      title: 'A spike that would not go away',
      text: 'Henry Wilbraham noticed in 1848 that partial sums of a square wave overshoot the jump. Fifty years later Albert Michelson built a mechanical harmonic analyser, and J. Willard Gibbs, replying in Nature in 1898 and 1899, described the overshoot as a persistent feature of such sums. Before reading further, predict what adding more harmonics does to the peak.',
      source: ['Wikipedia · Gibbs phenomenon (history section)', 'https://en.wikipedia.org/wiki/Gibbs_phenomenon']
    },
    opening: ['A square wave through a speaker',
      'A function generator produces a square wave that switches between +1 and −1 volt. Passed through an amplifier that keeps only the first few harmonics, the corners round off. Give the amplifier more bandwidth and the wave looks more and more like the original, except in a small neighbourhood of each switch.',
      'Draw the sum of the harmonics up to the ninth. The line crosses zero at the switch, rises past +1, and settles after a few wiggles. Now picture the sum up to the forty-ninth. The wiggles are squeezed closer to the switch.',
      'Decide in advance what happens to the height of the first peak as harmonics are added. Compare it with the size of the jump, which is 2 volts.'],
    check: predict('The square wave jumps by 2 V. As more harmonics are added, what happens to the overshoot at the jump?', 1,
      ['It shrinks to zero', 'Away from the jump the error does shrink. At the jump itself the peak of the sum stays near 1.18 V, whether the sum stops at the ninth harmonic or at the forty-ninth.'],
      ['It narrows but stays near 9 % of the jump', 'The peak value tends to about 1.179 V, an overshoot of 0.179 V, or 8.9 % of the 2 V jump. More harmonics squeeze it toward the corner.'],
      ['It grows without bound', 'The printed peaks do not grow. They are 1.182 V for the ninth harmonic and 1.179 V for the forty-ninth. The sums stay bounded.']),
    model: 'Coefficients by projection, size by smoothness',
    reasoning: [
      'On [−π, π] the functions 1, cos nx and sin nx are orthogonal. Their squared lengths are 2π for the constant and π for every other function. Projecting a wave onto them gives aₙ = (1/π) ∫ f cos nx dx and bₙ = (1/π) ∫ f sin nx dx, and the constant term is a₀/2 with a₀ = (1/π) ∫ f dx, the average value times two. This is the recipe of the last chapter with the lengths filled in.',
      'The square wave is odd, so every cosine integral vanishes. Integrating sin nx over a half period gives bₙ = 4/(nπ) for odd n and 0 for even n. The coefficients fall like 1/n. Each harmonic adds a smaller correction, but the sum of the amplitudes does not converge, which is the reason behind the persistent overshoot.',
      'Keeping the first N harmonics gives the least-squares nearest function to the wave in that span. Parseval’s relation says the mean square of the wave equals the half-sum of its squared amplitudes. The mean-square error after N harmonics is whatever is left of that sum. For the square wave it decreases like 1/N, although the peak error does not decrease.',
      'Smoothness controls the rate. A jump gives coefficients of order 1/n. A wave that is continuous but has a corner, such as the triangle wave, has coefficients of order 1/n². Each extra continuous derivative buys another power of 1/n. At a jump the series settles on the midpoint of the two sides, here zero.'
    ],
    worked: ['Find the Fourier coefficients of f(x) = x on (−π, π), extended periodically.', 'The function is odd, so aₙ = 0 and bₙ = (1/π) ∫ x sin nx dx = 2(−1)ⁿ⁺¹/n, giving 2, −1, 2/3 and so on. They fall like 1/n because the periodic extension jumps from π to −π at the ends.'],
    problem: 'Problems · Reading the spectrum of a square wave',
    setting: ['A function generator makes a square wave of height ±1.5 V at 200 Hz. A speaker passes frequencies up to 2 kHz.'],
    questions: [
      ['What is the amplitude of the 600 Hz component?', 'The amplitude of harmonic n is 4h/(nπ) for odd n, with h = 1.5 V. For n = 3 it is 2/π ≈ 0.637 V.'],
      ['What fraction of the mean power sits in the 200 Hz fundamental?', 'The mean square of the wave is 1.5² = 2.25 V². The fundamental contributes ½(6/π)² ≈ 1.824 V². Their ratio is 8/π² ≈ 0.81.'],
      ['Which harmonics does the speaker pass, and roughly how large is the overshoot at each switch?', 'Up to 2 kHz it passes harmonics 1, 3, 5, 7 and 9 of the 200 Hz fundamental. The overshoot is about 9 % of the 3 V jump, roughly 0.27 V, and does not shrink with more bandwidth.']
    ]
  },

  [fou.complex]: {
    intro: 'Write the series with complex exponentials, turn the integral into a sum over samples, and see what a finite number of samples can and cannot tell apart.',
    before: 'Read the previous chapter, and the chapter on exponentials and trigonometry.',
    source: fnc('the chapter on trigonometric interpolation and the discrete Fourier transform'),
    history: {
      title: 'A fast algorithm, found twice',
      text: 'In 1965 James Cooley and John Tukey published a method that computes a discrete Fourier transform of N samples in about N log N steps rather than N². Later historians found the same idea in unpublished work by Gauss from about 1805. Before the computer made the saving matter, the direct sum was the only practical method, and it is the one you will write here.',
      source: ['Cooley and Tukey, Mathematics of Computation 19 (1965)', 'https://doi.org/10.1090/S0025-5718-1965-0178586-1']
    },
    opening: ['Eight readings of a vibrating beam',
      'A sensor on a beam takes eight readings across a window of one second, equally spaced. A technician says the signal is a cosine with three cycles in the window. A colleague says five cycles. You are shown only the eight numbers.',
      'Write down the eight values of cos(2π · 3 · j/8) for j = 0 to 7 and of cos(2π · 5 · j/8). One way to compare them is to notice that 5 = 8 − 3 and that eight is the number of samples.',
      'Decide whether any computation on the eight numbers could tell the two claims apart.'],
    check: predict('How do the eight samples of the three-cycle cosine and of the five-cycle cosine compare?', 0,
      ['They are the same list', 'Since 5 = 8 − 3, the angle 2π · 5j/8 equals 2πj minus 2π · 3j/8. Whole turns drop out and cosine is even, so every entry agrees.'],
      ['They are the same list with opposite signs', 'Cosine is even, so there is no sign change. A sine wave would give opposite signs, which is a different relationship.'],
      ['They differ, since five cycles is faster than three', 'A faster wave is a different function, but eight samples see it only at the sample times. After every whole number of cycles the picture resets, so the faster wave lands on the same values.']),
    model: 'From the integral to a sum over samples',
    reasoning: [
      'Write cos and sin as combinations of complex exponentials, cos x = (eⁱˣ + e⁻ⁱˣ)/2. The functions eⁱⁿˣ are orthonormal for the inner product ⟨f, g⟩ = (1/2π) ∫ f ḡ dx, where the bar is the complex conjugate. Without the conjugate the length of eⁱˣ would be zero in a useless way. The coefficient is cₙ = ⟨f, eⁱⁿˣ⟩ = (1/2π) ∫ f e⁻ⁱⁿˣ dx, and cₙ = (aₙ − i bₙ)/2.',
      'Replace the integral by a sum over N equally spaced samples. The result is the discrete transform Xₖ = Σⱼ xⱼ e⁻²πⁱʲᵏ/ᴺ for k = 0 to N − 1. It is a matrix–vector product with a matrix whose columns are sampled exponentials, and these columns are orthogonal. Dividing Xₖ by N gives the complex coefficient of frequency k cycles per window.',
      'The sampled exponentials with frequencies k and k + N are the same list, since e²πⁱʲ = 1 at every integer j. N samples can therefore hold N independent coefficients. For a real signal the bin N − k is the mirror image of bin k, so only frequencies up to N/2 can be told apart. Frequencies above that are aliased onto lower ones.',
      'Read the amplitude of a real tone as 2|Xₖ|/N for 0 < k < N/2, because half of it sits in the mirror bin. The exception is k = 0 and k = N/2, where the tone and its mirror image are the same bin and the amplitude is |Xₖ|/N.'
    ],
    worked: ['Eight samples are taken of 3 cos(2π · 2j/8). Which bins are nonzero, and how large is |Xₖ|/N in each?', 'Bins 2 and 6 are nonzero, each with |Xₖ|/N = 1.5. The amplitude 3 splits equally between the tone and its mirror image in bin 8 − 2 = 6.'],
    problem: 'Problems · Sampling a vibration',
    setting: ['A sensor records 16 samples in a window of exactly one second, so bin k corresponds to k hertz. A 3 Hz tone has amplitude 2 mm.'],
    questions: [
      ['In which bins does the 3 Hz tone appear, and how large is |Xₖ|/N in each?', 'In bins 3 and 13 = 16 − 3. Each has size 1 mm, half of the 2 mm amplitude.'],
      ['A 19 Hz tone is also present. Where does its energy go in the spectrum?', 'Since 19 = 16 + 3, the samples of the 19 Hz tone are identical to those of a 3 Hz tone, so it lands in bins 3 and 13 and adds to the first tone. The spectrum cannot separate them.'],
      ['What would you change in the setup to tell the two apart?', 'Remove everything above the Nyquist frequency of 8 Hz with an analogue filter before sampling, or sample faster than 38 Hz. Once the samples exist no calculation can separate the tones.']
    ]
  },

  [fou.wave]: {
    intro: 'Split the wave equation into one problem in space and one in time, solve the space problem as an eigenvalue problem, and rebuild a plucked string from its modes.',
    before: 'Read the chapters on Fourier series, and on the second-order equations of the differential-equations route.',
    source: university(1, '16-6-standing-waves-and-resonance', '§16.6, standing waves and resonance'),
    history: {
      title: 'Travelling pulses against standing waves',
      text: 'In the 1740s d’Alembert derived the equation for a vibrating string and gave solutions as pulses running in both directions. Bernoulli described the same motions as sums of standing waves. The two descriptions look different and are both right. You will check that they give the same shape.',
      source: ['Wikipedia · Wave equation (history section)', 'https://en.wikipedia.org/wiki/Wave_equation']
    },
    opening: ['A pluck and its pitches',
      'A guitar string of length 0.65 m carries waves at 300 m/s and is held at both ends. A pluck makes a sound with a clear pitch near 231 Hz, and overtones at about twice and three times that. Nothing in between is strong.',
      'Press a finger lightly at the midpoint and pluck again. The 231 Hz pitch disappears. A shape that is zero at both ends and keeps its form while it oscillates is a standing wave, and only some shapes qualify.',
      'Before solving anything, think about what it would take for a shape f(x) multiplied by a clock T(t) to satisfy the wave equation.'],
    check: predict('Substitute u = X(x)T(t) into u_tt = c² u_xx. The separation constant makes X″ = −kX. Which sign of the constant lets X vanish at both ends without being zero everywhere?', 0,
      ['k > 0: X″ = −kX, giving sines and cosines', 'Sines can return to zero again, so X = sin(√k x) vanishes at x = L when √k L is a whole multiple of π.'],
      ['k = 0: X″ = 0', 'X is a straight line. A straight line that is zero at both ends is zero everywhere.'],
      ['k < 0: X″ = +|k|X, giving growing and decaying exponentials', 'A sum of exponentials equal to zero at two different points must vanish identically, so X would be the zero function.']),
    model: 'Separate, solve the space problem, restore the clock',
    reasoning: [
      'The string’s height u(x, t) obeys u_tt = c² u_xx with u(0, t) = u(L, t) = 0. Try a product u = X(x)T(t). Dividing by c²XT gives T″/(c²T) = X″/X. The left side depends only on t and the right side only on x, so each equals the same constant, written −k.',
      'The space equation X″ = −kX with X(0) = X(L) = 0 is an eigenvalue problem for the operator d²/dx² on functions that vanish at the ends. Only k = (nπ/L)² works, with eigenfunctions Xₙ = sin(nπx/L). Different eigenvalues give orthogonal eigenfunctions, which is the behaviour of a symmetric matrix and the reason last chapter’s projection formula applies.',
      'Each mode obeys T″ = −c²kₙT, an oscillator with ωₙ = nπc/L. A solution released from rest from the shape f(x) is u = Σ cₙ sin(nπx/L) cos(ωₙt) with cₙ = (2/L) ∫ f sin(nπx/L) dx. Each coordinate cₙ oscillates by itself, and the equation has become one equation per mode.',
      'For a triangle of height h plucked at distance a from the left end, the integral gives cₙ = 2hL² sin(nπa/L) / (π²n² a (L − a)). The factor sin(nπa/L) removes any harmonic that has a node at the pluck point. The 1/n² fall-off is the decay of a continuous shape with one corner.'
    ],
    worked: ['A string has L = 0.65 m and c = 300 m/s. Find the first two mode frequencies and the first mode that has a node at one third of the length.', 'The mode frequency is fₙ = nc/(2L) = 230.8n Hz, so 230.8 and 461.5 Hz. A node at L/3 needs sin(nπ/3) = 0, which first happens at n = 3. That mode, at about 692 Hz, has nodes at L/3 and 2L/3.'],
    problem: 'Problems · The pluck of a short string',
    setting: ['A string of length 1 m carries waves at 200 m/s. It is pulled 5 mm out of line at 0.25 m from one end and released from rest.'],
    questions: [
      ['Which harmonics are absent from its motion, and what is the lowest frequency heard?', 'Harmonics with sin(nπ/4) = 0 are absent, so n = 4, 8, 12 and so on. The lowest frequency is c/(2L) = 100 Hz.'],
      ['Find the amplitude of mode 1 in millimetres.', 'With L = 1, a = 0.25 and h = 5 mm, c₁ = 2 × 5 × sin(π/4) / (π² × 0.25 × 0.75) ≈ 3.82 mm.'],
      ['Why do the mode amplitudes of a pluck fall like 1/n² when those of a square wave fall like 1/n?', 'The plucked shape is continuous and has one corner, while the square wave has jumps. Each continuous derivative gains a factor 1/n in the coefficients.']
    ]
  },

  [fou.heat]: {
    intro: 'Solve the heat equation on a rod with fixed ends by the same modes as the string, read off the decay rates, and test a finite-difference scheme against the series.',
    before: 'Read the chapter on the wave equation.',
    source: university(2, '1-7-heat-transfer-methods', '§1.7, heat transfer methods'),
    history: {
      title: 'A claim the Academy would not accept',
      text: 'In 1807 Joseph Fourier presented a memoir on heat conduction that expanded arbitrary temperature profiles in sines and cosines. Reviewers, among them Lagrange, doubted that such sums could represent general functions. Fourier published the full treatment as Théorie analytique de la chaleur in 1822. Try his idea on a rod and see which features of the profile survive.',
      source: ['MacTutor · Joseph Fourier', 'https://mathshistory.st-andrews.ac.uk/Biographies/Fourier/']
    },
    opening: ['A hot rod in an ice bath',
      'A metal rod 0.2 m long starts at 100 °C everywhere. At time zero both ends go into ice water and are held at 0 °C. Thermometers at several points record temperature against time.',
      'Sketch the profile after a few seconds. The ends are cold and the middle is still near 100 °C, so the profile has steep sides and a flat top. After a long time it is a gentle hump, and at the end it is flat at zero.',
      'The profile at any time is a sum of sine modes. Predict which parts of the initial profile are erased first.'],
    check: predict('Which part of the initial temperature profile disappears first?', 0,
      ['The fast wiggles, the high modes', 'The decay rate of mode n is α(nπ/L)², which grows like n². Fine detail disappears first and the smooth hump lasts longest.'],
      ['The overall hump, mode 1', 'Mode 1 has the smallest rate, α(π/L)², so it is the last survivor, not the first to go.'],
      ['All modes decay together', 'Heat flows down gradients, and a wiggle has steeper gradients than a hump of the same height. The rates are proportional to n², not equal.']),
    model: 'The same modes with a different clock',
    reasoning: [
      'The temperature obeys u_t = α u_xx with u = 0 at both ends. Separate u = X(x)T(t). Then T′/(αT) = X″/X = −k, so the space problem is exactly the string’s and the modes sin(nπx/L) are the same. The time equation is first order, T′ = −αkₙT, so each coordinate decays as exp(−αn²π²t/L²).',
      'The time constant of mode n is τₙ = L²/(αn²π²), so τₙ = τ₁/n². For a rod of length 0.2 m with α = 10⁻⁴ m²/s the slowest mode has τ₁ = 40.5 s, and the tenth is 100 times faster. A uniform start at U has coordinates cₙ = 4U/(nπ) for odd n, found by the same projection as for the square wave.',
      'The solution u = Σ cₙ sin(nπx/L) exp(−t/τₙ) can be summed for any time. After a short while only a few terms matter, because high modes are gone. After about one time constant of the first mode, one term describes the middle of the rod to well under one percent.',
      'To check the series, step forward in time on a grid. The explicit scheme gives each cell the old value plus r times (left neighbour − 2 × itself + right neighbour), where r = αΔt/Δx². That is 2r times the difference between its neighbours’ average and itself. Applied to a sine vector it multiplies mode k by 1 − 4r sin²(kπ/2N), which stays between −1 and 1 only if r ≤ 1/2. Larger steps blow up.'
    ],
    worked: ['When mode 1 has decayed to 1/e of its starting size, how large is mode 3 compared with its own start?', 'Mode 3 decays nine times faster, so it has fallen by e⁻⁹ ≈ 1.2 × 10⁻⁴. It is gone while mode 1 is still large.'],
    problem: 'Problems · Cooling a longer rod',
    setting: ['A rod of length 0.5 m with α = 1.0 × 10⁻⁴ m²/s starts at 80 °C everywhere. Both ends are held at 0 °C.'],
    questions: [
      ['Find the time constant of the slowest mode.', 'τ₁ = L²/(απ²) = 0.25 / (10⁻⁴ × 9.870) ≈ 253 s, about 4.2 minutes.'],
      ['Estimate the centre temperature after 600 s using only the first mode, and say why one mode is enough.', 'c₁ = 4 × 80/π ≈ 101.9 °C. At the centre sin(π/2) = 1, so u ≈ 101.9 exp(−600/253) ≈ 9.5 °C. The third mode starts a ninth the size of the first and decays nine times faster, so its contribution is of order 10⁻⁸ °C.'],
      ['Halve Δx in the explicit scheme and keep r the same. How do the time step and the number of steps for a fixed duration change?', 'Since r = αΔt/Δx² is held fixed, Δt falls by a factor of four, so a given duration needs four times as many steps. Each step also has twice as many cells, so the total work grows by a factor of eight.']
    ]
  },

  [fou.laplace]: {
    intro: 'Solve Laplace’s equation on a rectangle by separation, check that harmonic functions equal their circle averages and keep their extremes on the boundary, and compute the answer by relaxation.',
    before: 'Read the chapters on the wave and heat equations.',
    source: strauss('the chapters on harmonic functions, and on boundary problems for Laplace’s equation'),
    history: {
      title: 'An equation for what is not changing',
      text: 'In the 1780s Pierre-Simon Laplace used an equation of this form for the gravitational potential outside attracting bodies. It later turned out to describe steady heat flow, electrostatic potential and the flow of an ideal fluid. Steady means no clock, so the sign that gave oscillation for the string and decay for the rod changes here.',
      source: ['MacTutor · Pierre-Simon Laplace', 'https://mathshistory.st-andrews.ac.uk/Biographies/Laplace/']
    },
    opening: ['A plate with one hot edge',
      'A square metal plate is held with one edge at 100 °C and the other three at 0 °C. After a long time the temperature has stopped changing. Thermometers inside read values between the edge temperatures.',
      'Near the hot edge the temperature is high, and near the three cold edges it is low. Along the line from the hot edge to the opposite edge it falls smoothly. In the steady state heat flows in everywhere and out everywhere, with no store of energy left to change.',
      'Think about the centre of the plate. It is not close to any one edge in particular.'],
    check: predict('What is the steady temperature at the centre of the plate?', 0,
      ['25 °C', 'Rotating the plate by a quarter turn four times puts the hot edge on each side in turn. The four problems add up to a plate with all edges at 100 °C, which is 100 °C everywhere, so each contributes 25 °C at the centre.'],
      ['50 °C', 'That would be the average of the hot and cold edges. Three of the four edges are cold, so the average of the boundary values is 25 °C, not 50 °C.'],
      ['100 °C', 'An interior point cannot be as hot as the hottest edge. A steady temperature takes its largest value on the boundary, and only a constant plate would match it inside.']),
    model: 'Separate, flip the sign, and let the hot edge feed the modes',
    reasoning: [
      'The steady temperature obeys u_xx + u_yy = 0. Take the plate to be 0 ≤ x ≤ a and 0 ≤ y ≤ b with u = 0 on three sides and u = f(x) on the top. A product X(x)Y(y) gives X″/X = −Y″/Y = −k, so the space equation in x is the usual one, with the modes sin(nπx/a).',
      'The sign has flipped for y: Y″ = +kₙY with kₙ = (nπ/a)². Solutions are exponentials, and the one that vanishes at y = 0 is sinh(nπy/a). There is no time, no oscillation and no decay. Each mode is multiplied by sinh(nπy/a)/sinh(nπb/a) between the cold bottom and the hot top.',
      'Superpose: u = Σ cₙ sin(nπx/a) sinh(nπy/a)/sinh(nπb/a). At y = b the series must equal f(x), so cₙ = (2/a) ∫ f sin(nπx/a) dx, the projection of the last two chapters. For constant f the coefficients are 4U/(nπ) for odd n. High modes change quickly with y, so they are felt only near the hot edge.',
      'Two properties follow. A harmonic function equals its average over any circle inside the plate, so extremes cannot sit in the interior unless the function is constant. And a grid in which every interior value is the average of its four neighbours satisfies the discrete version. Repeating that replacement is the relaxation method. It converges, slowly: the number of sweeps grows like N² for an N × N grid.'
    ],
    worked: ['In the unit plate with the top at 100 °C, compare the factors sinh(nπy)/sinh(nπ) for n = 1 and n = 5 halfway up, at y = 0.5.', 'For n = 1 the factor is about 0.199. For n = 5 it is about 3.9 × 10⁻⁴. The fifth mode is felt only close to the hot edge, and at the middle of the plate it has almost died away.'],
    problem: 'Problems · A rectangular plate',
    setting: ['A plate is 2 m wide and 1 m high. Its top edge is held at 40 °C, and the other three edges at 0 °C. The temperature is steady.'],
    questions: [
      ['Between which values must every interior temperature lie, and why?', 'Between 0 and 40 °C. A steady temperature takes its largest and smallest values on the boundary, so no interior point can be hotter than 40 °C or colder than 0 °C.'],
      ['Estimate the temperature at the middle of the plate, x = 1 m and y = 0.5 m, using only the first mode.', 'With a = 2 and b = 1, c₁ = 4 × 40/π ≈ 50.9 °C and sin(π/2) = 1. The y factor is sinh(π/4)/sinh(π/2) ≈ 0.378. The estimate is about 19.2 °C. Higher modes would adjust it slightly.'],
      ['A relaxation program on an N × N grid takes about 190 sweeps to settle at N = 8. How many would you expect at N = 16, and why?', 'About four times as many, around 700 to 800. The slowest error mode has a wavelength of order the plate size, and the averaging step moves information only one cell per sweep, so the count grows like N².']
    ]
  }
}
