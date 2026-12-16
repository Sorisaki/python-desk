import { practice } from './studio-defs.mjs'
import { skill } from './math-book-physics-calc.mjs'
import { symbolicProblem } from './physics-symbolic.mjs'
import { de2, dePractice2, de2Part } from './math-physics-de2.mjs'
import { ocw } from './math-physics-de1.mjs'

// Companion chapters and Practice for Mathematics for Physics, tranche D2. The prose is our own. Sections named in the
// sources are where to read further, and are flagged for a check against the local copy where we have not opened them.
const plain = (task, optional = true) => ({ ...task, optional })
const judged = (id, objective, title, prompt, starter, solution, tests, hints, takeaway, feedback) =>
  plain(practice(id, skill, 'independent', title, { objective, prompt, starter, solution, hints, tests, study: { sample: 0, takeaway, feedback } }))

// ---- Practice -----------------------------------------------------------------------------------------------------
// 1. Solve an overdamped start with the characteristic equation.
const overdamped = (b, k, x0, v0, t) => {
  const s = Math.sqrt(b * b - 4 * k), r1 = (-b + s) / 2, r2 = (-b - s) / 2
  return ((r2 * x0 - v0) * Math.exp(r1 * t) + (v0 - r1 * x0) * Math.exp(r2 * t)) / (r2 - r1)
}
const withRates = (r1, r2, x0, v0, t) => ((r2 * x0 - v0) * Math.exp(r1 * t) + (v0 - r1 * x0) * Math.exp(r2 * t)) / (r2 - r1)
export const overdampedPractice = judged(dePractice2[de2.char], de2.char, 'Solve a second-order start from its characteristic equation',
  'A cart in oil obeys x″ + b·x′ + k·x = 0 (b in 1/s, k in 1/s², x in metres), and the equation has two different real roots. Implement overdamped_start(b, k, x0, v0, t): return the position at time t in seconds when the cart starts at x0 with velocity v0. Find the two roots, fit the two coefficients to x0 and v0, and evaluate.',
  'import math\n\ndef overdamped_start(b, k, x0, v0, t):\n    pass',
  'import math\n\ndef overdamped_start(b, k, x0, v0, t):\n    s = math.sqrt(b * b - 4 * k)\n    r1 = (-b + s) / 2\n    r2 = (-b - s) / 2\n    A = (r2 * x0 - v0) / (r2 - r1)\n    B = (v0 - r1 * x0) / (r2 - r1)\n    return A * math.exp(r1 * t) + B * math.exp(r2 * t)',
  symbolicProblem({
    fn: 'overdamped_start', reference: overdamped, label: 'position at time t',
    points: [[5, 6, 1.0, -1.0, 0.4], [7, 10, 0.5, 3.0, 0.3], [3, 2, 2.0, 0.5, 1.1], [6, 5, 1.5, -4.0, 0.25]],
    others: {
      'ignore-velocity': (b, k, x0, v0, t) => { const s = Math.sqrt(b * b - 4 * k); return x0 / 2 * (Math.exp((-b + s) / 2 * t) + Math.exp((-b - s) / 2 * t)) },
      'rates-from-coefficients': (b, k, x0, v0, t) => withRates(-b, -k, x0, v0, t),
      'slow-root-only': (b, k, x0, v0, t) => x0 * Math.exp((-b + Math.sqrt(b * b - 4 * k)) / 2 * t),
      'sign-of-roots': (b, k, x0, v0, t) => { const s = Math.sqrt(b * b - 4 * k); return withRates((b + s) / 2, (b - s) / 2, x0, v0, t) }
    },
    messages: {
      'ignore-velocity': 'This splits x₀ evenly between the two exponentials and never uses v₀. The coefficients solve A + B = x₀ and r₁A + r₂B = v₀, so the starting velocity changes them.',
      'rates-from-coefficients': 'The rates are the roots of r² + br + k, not b and k themselves. Their sum is −b and their product is k.',
      'slow-root-only': 'One exponential has one constant, so it can fit x₀ or v₀ but not both. A second-order equation needs both roots and both coefficients.',
      'sign-of-roots': 'The exponents are the roots (−b ± √(b² − 4k))/2, which are negative here because both the spring and the drag pull back. Positive exponents would make the cart run away.'
    }
  }),
  ['The roots are (−b ± √(b² − 4k))/2. Write the two conditions A + B = x₀ and r₁A + r₂B = v₀ and solve them for A and B.', 'Test your function at t = 0: it must return x₀, and a small step of the position must reproduce v₀.'],
  'Two roots give two exponential building blocks, and the starting position and velocity are the two coordinates that choose the combination. A solution that cannot use both starting numbers cannot be general.',
  ['A fast inward push in thick oil.', 'A push away from the centre with strong damping.', 'A gentle push with a small drag coefficient.', 'A strong spring and a quick inward push.'])

// 2. The underdamped solution that fits a start.
const underdamped = (gamma, w0, x0, v0, t) => { const wd = Math.sqrt(w0 * w0 - gamma * gamma); return Math.exp(-gamma * t) * (x0 * Math.cos(wd * t) + (v0 + gamma * x0) / wd * Math.sin(wd * t)) }
export const underdampedPractice = judged(dePractice2[de2.damping], de2.damping, 'Write the underdamped motion that fits a start',
  'A damped oscillator obeys x″ + 2γ·x′ + ω₀²·x = 0 with γ < ω₀. Implement underdamped_position(gamma, w0, x0, v0, t): return the position at time t when the oscillator starts at x0 with velocity v0. Use the ringing frequency ω_d = √(ω₀² − γ²) and fit both starting values.',
  'import math\n\ndef underdamped_position(gamma, w0, x0, v0, t):\n    pass',
  'import math\n\ndef underdamped_position(gamma, w0, x0, v0, t):\n    wd = math.sqrt(w0 * w0 - gamma * gamma)\n    return math.exp(-gamma * t) * (x0 * math.cos(wd * t) + (v0 + gamma * x0) / wd * math.sin(wd * t))',
  symbolicProblem({
    fn: 'underdamped_position', reference: underdamped, label: 'position at time t',
    points: [[0.4, 3.0, 1.0, 0.5, 0.7], [0.8, 2.5, 0.6, -1.2, 1.3], [1.0, 4.0, -0.5, 2.0, 0.9], [0.3, 2.0, 1.5, 0.6, 2.2]],
    others: {
      'forgot-damping-shift': (g, w0, x0, v0, t) => { const wd = Math.sqrt(w0 * w0 - g * g); return Math.exp(-g * t) * (x0 * Math.cos(wd * t) + v0 / wd * Math.sin(wd * t)) },
      'undamped-frequency': (g, w0, x0, v0, t) => Math.exp(-g * t) * (x0 * Math.cos(w0 * t) + (v0 + g * x0) / w0 * Math.sin(w0 * t)),
      'envelope-twice-as-fast': (g, w0, x0, v0, t) => { const wd = Math.sqrt(w0 * w0 - g * g); return Math.exp(-2 * g * t) * (x0 * Math.cos(wd * t) + (v0 + g * x0) / wd * Math.sin(wd * t)) },
      'cosine-only': (g, w0, x0, v0, t) => Math.exp(-g * t) * x0 * Math.cos(Math.sqrt(w0 * w0 - g * g) * t)
    },
    messages: {
      'forgot-damping-shift': 'The sine coefficient is (v₀ + γx₀)/ω_d, not v₀/ω_d. The decaying factor e^(−γt) has slope −γx₀ at the start, and the sine term has to make up for it so that x′(0) is v₀.',
      'undamped-frequency': 'The oscillation runs at ω_d = √(ω₀² − γ²), lower than ω₀. The same frequency belongs in the cosine, in the sine and in the coefficient of the sine.',
      'envelope-twice-as-fast': 'The coefficient of x′ is 2γ, and the envelope is e^(−γt). The factor 2 belongs in the energy, which falls as e^(−2γt).',
      'cosine-only': 'A cosine alone has zero slope at t = 0 before the envelope acts. The sine term, with coefficient (v₀ + γx₀)/ω_d, carries the starting velocity.'
    }
  }),
  ['The two roots are −γ ± iω_d. The real solutions are e^(−γt) cos ω_d t and e^(−γt) sin ω_d t.', 'Set x(0) = x₀ for the cosine coefficient, then require x′(0) = v₀: the derivative of the cosine term at 0 is −γx₀ and that of the sine term is ω_d times its coefficient.'],
  'The envelope decays at γ, the oscillation runs at ω_d, and the sine coefficient (v₀ + γx₀)/ω_d is what makes the velocity right at the start. Each of the three pieces can be wrong independently.',
  ['A light damping and a small outward push.', 'A heavier damping and a large inward push.', 'A stiff spring with a strong damping.', 'A slow decay from rest.'])

// 3. Add two sinusoids with one complex sum.
const phasorAmpPhase = (A1, p1, A2, p2) => { const re = A1 * Math.cos(p1) + A2 * Math.cos(p2), im = A1 * Math.sin(p1) + A2 * Math.sin(p2); return [Math.hypot(re, im), Math.atan2(im, re)] }
const phasorValue = (A1, p1, A2, p2, wt) => { const [amp, phase] = phasorAmpPhase(A1, p1, A2, p2); return amp * Math.cos(wt + phase) }
export const phasorSumPractice = judged(dePractice2[de2.complex], de2.complex, 'Add two sinusoids of the same frequency',
  'Two voltages of the same frequency are A1·cos(ωt + p1) and A2·cos(ωt + p2), with the phases in radians. Implement phasor_sum(A1, p1, A2, p2, wt): return the value of their sum at the angle wt = ωt, found by writing the sum as one cosine, amplitude·cos(wt + phase). Add the two complex amplitudes A e^(ip), then read the length and the angle of the result.',
  'import math\n\ndef phasor_sum(A1, p1, A2, p2, wt):\n    pass',
  'import math\n\ndef phasor_sum(A1, p1, A2, p2, wt):\n    total = A1 * math.e ** (1j * p1) + A2 * math.e ** (1j * p2)\n    return abs(total) * math.cos(wt + math.atan2(total.imag, total.real))',
  symbolicProblem({
    fn: 'phasor_sum', reference: phasorValue, label: 'value of the sum',
    points: [[3.0, 0.0, 2.0, 1.2, 0.5], [1.5, 0.4, 2.5, 2.0, 1.3], [2.0, -0.8, 1.0, 0.6, 2.1], [4.0, 1.0, 3.0, -1.4, 0.2]],
    others: {
      'add-amplitudes': (A1, p1, A2, p2, wt) => (A1 + A2) * Math.cos(wt + phasorAmpPhase(A1, p1, A2, p2)[1]),
      'quadrature': (A1, p1, A2, p2, wt) => Math.hypot(A1, A2) * Math.cos(wt + phasorAmpPhase(A1, p1, A2, p2)[1]),
      'average-phase': (A1, p1, A2, p2, wt) => phasorAmpPhase(A1, p1, A2, p2)[0] * Math.cos(wt + (p1 + p2) / 2),
      'add-phases': (A1, p1, A2, p2, wt) => phasorAmpPhase(A1, p1, A2, p2)[0] * Math.cos(wt + p1 + p2)
    },
    messages: {
      'add-amplitudes': 'The two cosines reach their peaks at different times unless the phases are equal, so the amplitudes do not add. Add the complex amplitudes A e^(ip), which are arrows, and take the length.',
      'quadrature': 'Adding in quadrature is right only when the phases differ by a quarter turn. In general the length of the sum depends on the angle between the arrows: A₁² + A₂² + 2A₁A₂ cos(p₂ − p₁).',
      'average-phase': 'The phase of the sum is the angle of the summed arrow, which lies closer to the longer arrow. The mean of the two phases is right only for equal amplitudes.',
      'add-phases': 'Phases do not add when sinusoids are added. They add when two complex amplitudes are multiplied. For a sum, add the arrows and read the angle of the result.'
    }
  }),
  ['Write each cosine as the real part of A e^(ip) e^(iωt), then add the two complex numbers A e^(ip).', 'Python reads the length with abs and the angle with math.atan2(imag, real). Test with two equal arrows in the same direction: the amplitude should be A₁ + A₂ and the phase unchanged.'],
  'Sinusoids of one frequency are arrows that turn together, so they add as arrows. The amplitude is a length, the phase is an angle, and neither adds directly.',
  ['Two sources 1.2 rad apart.', 'Two sources with unequal amplitudes and phases.', 'A negative phase and a smaller second source.', 'A strong source and a weaker one on the other side.'])

// 4. The steady motion of a driven oscillator, which needs both its amplitude and its lag.
const steadyPosition = (gamma, w0, F, w, t) => { const re = w0 * w0 - w * w, im = 2 * gamma * w; return F / Math.hypot(re, im) * Math.cos(w * t - Math.atan2(im, re)) }
export const steadyStatePractice = judged(dePractice2[de2.forced], de2.forced, 'Find the steady motion of a driven oscillator',
  'An oscillator x″ + 2γ·x′ + ω₀²·x = F·cos(ωt) has been driven for a long time. Implement steady_position(gamma, w0, F, w, t): return its position at time t, which is amplitude·cos(ωt − lag) with the lag between 0 and π. Divide F by the complex number ω₀² − ω² + 2iγω to get the amplitude and the lag.',
  'import math\n\ndef steady_position(gamma, w0, F, w, t):\n    pass',
  'import math\n\ndef steady_position(gamma, w0, F, w, t):\n    c = F / (w0 * w0 - w * w + 2j * gamma * w)\n    return abs(c) * math.cos(w * t - math.atan2(-c.imag, c.real))',
  symbolicProblem({
    fn: 'steady_position', reference: steadyPosition, label: 'steady position',
    points: [[0.25, 2.0, 1.0, 1.5, 0.8], [0.4, 3.0, 2.0, 4.5, 1.1], [0.5, 2.5, 1.5, 3.0, 0.6], [0.3, 1.5, 0.8, 0.7, 2.3]],
    others: {
      'atan-quadrant': (gamma, w0, F, w, t) => F / Math.hypot(w0 * w0 - w * w, 2 * gamma * w) * Math.cos(w * t - Math.atan(2 * gamma * w / (w0 * w0 - w * w))),
      'gamma-not-2gamma': (gamma, w0, F, w, t) => steadyPosition(gamma / 2, w0, F, w, t),
      'no-lag': (gamma, w0, F, w, t) => F / Math.hypot(w0 * w0 - w * w, 2 * gamma * w) * Math.cos(w * t),
      'static-response': (gamma, w0, F, w, t) => F / (w0 * w0) * Math.cos(w * t)
    },
    messages: {
      'atan-quadrant': 'The lag passes 90° at ω₀ and tends to 180° for a fast drive. A plain arctangent of the ratio cannot see that the real part ω₀² − ω² has turned negative, so it returns a negative angle above resonance. Use atan2 with the two parts.',
      'gamma-not-2gamma': 'The damping term of the equation is 2γx′, so the imaginary part of the denominator is 2γω, not γω.',
      'no-lag': 'The steady motion has the drive’s frequency but is not in step with it: it lags by the angle of the denominator, so the cosine needs the phase shift.',
      'static-response': 'F/ω₀² is the response to a very slow drive. It ignores both the drive frequency and the damping, and gives no lag.'
    }
  }),
  ['Substitute x = Re(Ĉe^(iωt)): each derivative multiplies by iω, so the equation becomes (ω₀² − ω² + 2iγω)Ĉ = F.', 'The motion is Re(Ĉe^(iωt)) = |Ĉ|cos(ωt + arg Ĉ), so the lag is −arg Ĉ. At ω = ω₀ the lag must be exactly π/2, which is a good test.'],
  'The steady amplitude and lag come from one complex division. The amplitude is the length of the quotient and the lag is minus its angle, found with atan2 so that the quadrant is right on both sides of resonance.',
  ['A slow drive of a lightly damped system.', 'A fast drive, above resonance.', 'A drive slightly above ω₀.', 'A drive well below ω₀.'])

// 5. Where a resonance peaks, and how tall.
const peakFrequency = (gamma, w0) => Math.sqrt(w0 * w0 - 2 * gamma * gamma)
const peakAmplitude = (gamma, w0, F) => F / (2 * gamma * Math.sqrt(w0 * w0 - gamma * gamma))
export const resonancePeakPractice = judged(dePractice2[de2.resonance], de2.resonance, 'Locate the amplitude peak of a driven oscillator',
  'An oscillator x″ + 2γ·x′ + ω₀²·x = F·cos(ωt) has the steady amplitude F/√((ω₀² − ω²)² + 4γ²ω²), and 2γ² < ω₀² so that it has a peak. Implement two functions. peak_frequency(gamma, w0) returns the drive frequency that maximises the amplitude, and peak_amplitude(gamma, w0, F) returns that largest amplitude.',
  'import math\n\ndef peak_frequency(gamma, w0):\n    pass\n\ndef peak_amplitude(gamma, w0, F):\n    pass',
  'import math\n\ndef peak_frequency(gamma, w0):\n    return math.sqrt(w0 * w0 - 2 * gamma * gamma)\n\ndef peak_amplitude(gamma, w0, F):\n    return F / (2 * gamma * math.sqrt(w0 * w0 - gamma * gamma))',
  [...symbolicProblem({
    fn: 'peak_frequency', reference: peakFrequency, label: 'peak frequency',
    points: [[0.3, 2.0], [0.6, 3.0], [0.8, 2.5]],
    others: {
      'natural-frequency': (gamma, w0) => w0,
      'ringing-frequency': (gamma, w0) => Math.sqrt(w0 * w0 - gamma * gamma),
      'gamma-halved': (gamma, w0) => peakFrequency(gamma / 2, w0)
    },
    messages: {
      'natural-frequency': 'The amplitude peaks a little below ω₀, because the damping term 4γ²ω² grows with ω. The phase, not the amplitude, is exactly 90° at ω₀.',
      'ringing-frequency': 'The ringing frequency √(ω₀² − γ²) belongs to the free decay. The forced amplitude is largest at the lower frequency √(ω₀² − 2γ²).',
      'gamma-halved': 'In this equation 2γ is the coefficient of x′, so γ is half of it. The peak formulas take γ as given: the frequency is √(ω₀² − 2γ²).'
    }
  }), ...symbolicProblem({
    fn: 'peak_amplitude', reference: peakAmplitude, label: 'peak amplitude',
    points: [[0.3, 2.0, 1.0], [0.6, 3.0, 2.0], [0.5, 4.0, 3.0]],
    others: {
      'amplitude-at-w0': (gamma, w0, F) => F / (2 * gamma * w0),
      'gamma-halved': (gamma, w0, F) => peakAmplitude(gamma / 2, w0, F),
      'static-response': (gamma, w0, F) => F / (w0 * w0)
    },
    messages: {
      'amplitude-at-w0': 'F/(2γω₀) is the amplitude at ω₀, which is slightly below the true maximum F/(2γ√(ω₀² − γ²)).',
      'gamma-halved': 'In this equation 2γ is the coefficient of x′, so γ is half of it. The height is F/(2γ√(ω₀² − γ²)) with γ as given.',
      'static-response': 'F/ω₀² is the response to a very slow drive. On resonance the amplitude is larger by about the quality factor Q.'
    }
  })],
  ['Minimise the denominator squared, (ω₀² − ω²)² + 4γ²ω², as a function of ω²: set the derivative with respect to ω² to zero.', 'Substitute ω² = ω₀² − 2γ² back: the denominator becomes 4γ²(ω₀² − γ²).'],
  'There are three frequencies: the natural ω₀, the ringing √(ω₀² − γ²) and the amplitude peak √(ω₀² − 2γ²). Each belongs to a different question, and they differ at second order in the damping.',
  ['Peak frequency, lightly damped.', 'Peak frequency, moderately damped.', 'Peak frequency, near the limit for a peak.', 'Peak height, lightly damped.', 'Peak height, moderately damped.', 'Peak height with a stiff spring.'])

// 6. Build a response from several kicks.
const kickRef = (gamma, w0, kicks, t) => { const wd = Math.sqrt(w0 * w0 - gamma * gamma); return kicks.reduce((sum, [s, q]) => t > s ? sum + q * Math.exp(-gamma * (t - s)) * Math.sin(wd * (t - s)) / wd : sum, 0) }
const kickRaw = (gamma, w0, kicks, t, shape) => { const wd = Math.sqrt(w0 * w0 - gamma * gamma); return kicks.reduce((sum, [s, q]) => sum + shape(q, t - s, wd), 0) }
export const kickResponsePractice = judged(dePractice2[de2.impulse], de2.impulse, 'Add the responses to a series of kicks',
  'An oscillator x″ + 2γ·x′ + ω₀²·x = f(t) at rest is hit by kicks: a kick of strength q at time s changes the velocity by q at that instant. Implement kick_response(gamma, w0, kicks, t): kicks is a list of [time, strength] pairs and γ < ω₀. Return the position at time t. A kick of strength q at time s contributes q·h(t − s) once t > s, with h(τ) = e^(−γτ)·sin(ω_d τ)/ω_d, and nothing before.',
  'import math\n\ndef kick_response(gamma, w0, kicks, t):\n    pass',
  'import math\n\ndef kick_response(gamma, w0, kicks, t):\n    wd = math.sqrt(w0 * w0 - gamma * gamma)\n    total = 0.0\n    for time, strength in kicks:\n        if t > time:\n            tau = t - time\n            total += strength * math.exp(-gamma * tau) * math.sin(wd * tau) / wd\n    return total',
  symbolicProblem({
    fn: 'kick_response', reference: kickRef, label: 'position at time t',
    points: [[0.3, 2.0, [[1.0, 1.0], [3.0, -0.5], [6.0, 0.8]], 4.5], [0.5, 3.0, [[0.5, 2.0], [2.0, 1.0], [4.0, -1.0]], 3.0], [0.2, 1.5, [[0.0, 1.0], [2.5, 0.5], [7.0, 1.0]], 5.0], [0.8, 2.5, [[1.0, -1.0], [1.5, 2.0], [3.0, 1.0]], 2.0]],
    others: {
      'future-kicks': (g, w0, kicks, t) => kickRaw(g, w0, kicks, t, (q, tau, wd) => q * Math.exp(-g * tau) * Math.sin(wd * tau) / wd),
      'no-delay': (g, w0, kicks, t) => kickRaw(g, w0, kicks, t, (q, tau, wd) => q * Math.exp(-g * t) * Math.sin(wd * t) / wd),
      'strength-ignored': (g, w0, kicks, t) => kicks.reduce((sum, [s]) => t > s ? sum + Math.exp(-g * (t - s)) * Math.sin(Math.sqrt(w0 * w0 - g * g) * (t - s)) / Math.sqrt(w0 * w0 - g * g) : sum, 0),
      'undamped-response': (g, w0, kicks, t) => kicks.reduce((sum, [s, q]) => t > s ? sum + q * Math.sin(w0 * (t - s)) / w0 : sum, 0)
    },
    messages: {
      'future-kicks': 'A kick that has not happened yet cannot have an effect. The formula for h does not vanish at negative times, so the sum has to test t > s and skip those kicks.',
      'no-delay': 'Each kick rings from its own time. Use the time since that kick, t − s, in h, not the time t since the start.',
      'strength-ignored': 'A kick of strength q is q times as large as a unit kick. Multiply each response by its strength, which may be negative.',
      'undamped-response': 'The ring dies as e^(−γτ) and runs at ω_d = √(ω₀² − γ²), not at ω₀. Check the damping factor and the frequency in h.'
    }
  }),
  ['The impulse response is the free motion from x = 0, v = 1: h(τ) = e^(−γτ) sin(ω_d τ)/ω_d with ω_d = √(ω₀² − γ²).', 'Loop over the kicks, skip the ones with s ≥ t, and add q·h(t − s) for the others. Test with a single unit kick: the answer must be h(t − s).'],
  'The response to any series of kicks is the sum of delayed, scaled copies of one ring, counted only after each kick. That sum is the convolution of the force with h.',
  ['Three kicks, the last one still in the future.', 'A strong first kick and an inverted third.', 'A lightly damped oscillator with two later kicks.', 'A short time with a kick close behind another.'])

// 7. The application: read R and C from a ringdown.
const rlcGamma = (period, ratio) => Math.log(ratio) / period
const rlcResistance = (period, ratio, L) => 2 * L * rlcGamma(period, ratio)
const rlcCapacitance = (period, ratio, L) => { const wd = 2 * Math.PI / period, g = rlcGamma(period, ratio); return 1 / (L * (wd * wd + g * g)) }
export const rlcRingdownPractice = judged('math-book-de-rlc-ringdown', de2.damping, 'Find R and C from the ringdown of a series RLC circuit',
  'A series RLC circuit with a known inductance L (in henries) is struck by a step and rings: the charge obeys L·q″ + R·q′ + q/C = 0. A scope shows the period T of the ringing in seconds and the ratio of the sizes of successive peaks, ratio > 1. Implement rlc_resistance(period, ratio, L) in ohms and rlc_capacitance(period, ratio, L) in farads. The circuit is the damped spring with m = L, b = R and k = 1/C, so 2γ = R/L and ω₀² = 1/(LC).',
  'import math\n\ndef rlc_resistance(period, ratio, L):\n    pass\n\ndef rlc_capacitance(period, ratio, L):\n    pass',
  'import math\n\ndef rlc_resistance(period, ratio, L):\n    gamma = math.log(ratio) / period\n    return 2 * L * gamma\n\ndef rlc_capacitance(period, ratio, L):\n    gamma = math.log(ratio) / period\n    wd = 2 * math.pi / period\n    return 1 / (L * (wd * wd + gamma * gamma))',
  [...symbolicProblem({
    fn: 'rlc_resistance', reference: rlcResistance, label: 'resistance',
    points: [[0.002, 1.8, 0.05], [0.0005, 2.5, 0.01], [0.01, 1.4, 0.2]],
    others: {
      'resistance-without-2': (period, ratio, L) => L * rlcGamma(period, ratio),
      'decrement-per-peak': (period, ratio, L) => 2 * L * Math.log(ratio),
      'ratio-not-logged': (period, ratio, L) => 2 * L * ratio / period
    },
    messages: {
      'resistance-without-2': 'The equation is L q″ + R q′ + … , so dividing by L gives 2γ = R/L and R = 2Lγ.',
      'decrement-per-peak': 'ln(ratio) is the decay per period, γT, not the rate γ. Divide by the period to get γ in s⁻¹ before using R = 2Lγ.',
      'ratio-not-logged': 'The peaks fall by the factor e^(γT) each period, so γ = ln(ratio)/T. The ratio itself is not the exponent.'
    }
  }), ...symbolicProblem({
    fn: 'rlc_capacitance', reference: rlcCapacitance, label: 'capacitance',
    points: [[0.004, 3.0, 0.08], [0.002, 1.8, 0.05], [0.0005, 2.5, 0.01]],
    others: {
      'ringing-as-natural': (period, ratio, L) => { const wd = 2 * Math.PI / period; return 1 / (L * wd * wd) },
      'hertz-for-radians': (period, ratio, L) => { const wd = 1 / period, g = rlcGamma(period, ratio); return 1 / (L * (wd * wd + g * g)) }
    },
    messages: {
      'ringing-as-natural': 'The trace shows the ringing frequency ω_d, which is below the natural frequency ω₀ = 1/√(LC). Add γ² to ω_d²: C = 1/(L(ω_d² + γ²)). The error is small for a sharp ring and grows as the circuit becomes heavily damped.',
      'hertz-for-radians': 'The angular frequency is 2π divided by the period, not 1 divided by it. The factor 2π converts cycles to radians.'
    }
  })],
  ['Find γ from the decay per period: ln(ratio) = γT. The ringing frequency is ω_d = 2π/T.', 'Then R = 2Lγ, and ω₀² = ω_d² + γ² = 1/(LC) gives C.'],
  'A measured ring gives two numbers, the period and the decay, which are enough to find the two unknown component values of a circuit with a known inductance. The mechanical analogy turns the circuit into the oscillator of this tranche.',
  ['Resistance of a fast ring.', 'Resistance of a very fast ring with a small inductance.', 'Resistance of a slow ring with weak damping.', 'Capacitance of a strongly damped ring.', 'Capacitance of a fast ring.', 'Capacitance with a very short period.'])

// ---- Examples for the companion chapters --------------------------------------------------------------------------
const run = {
  char1: `import math
b, k = 4.0, 3.0
r1, r2 = -1.0, -3.0          # roots of r*r + 4*r + 3
x = lambda t: math.exp(r1 * t) - math.exp(r2 * t)     # x(0) = 0 and x'(0) = 2
best_t, best_x = 0.0, 0.0
for i in range(1, 3001):
    t = i * 0.001
    if x(t) > best_x:
        best_t, best_x = t, x(t)
print(round(best_t, 3), round(best_x, 5))
print(round(math.log(3) / 2, 3), round(2 / 3 ** 1.5, 5))`,
  char2: `import math
r, x0, v0 = -2.0, 1.0, 0.0

def distinct(t, eps):
    r1, r2 = r + eps, r - eps
    A = (r2 * x0 - v0) / (r2 - r1)
    B = (v0 - r1 * x0) / (r2 - r1)
    return A * math.exp(r1 * t) + B * math.exp(r2 * t), A

exact = lambda t: (x0 + (v0 - r * x0) * t) * math.exp(r * t)
for eps in (0.5, 0.05, 0.005):
    x, A = distinct(1.0, eps)
    print(eps, round(A, 2), round(x, 6), round(exact(1.0), 6))`,
  damp1: `import math
w0 = 3.0
for Q in (1.0, 2.0, 5.0, 20.0):
    gamma = w0 / (2 * Q)
    wd = math.sqrt(w0 * w0 - gamma * gamma)
    period = 2 * math.pi / wd
    peaks = 0
    while math.exp(-gamma * (peaks + 1) * period) > 0.05:
        peaks += 1
    print(Q, round(gamma, 4), round(period, 4), peaks, round(math.log(20) / (gamma * period), 2))`,
  damp2: `import math
peak1, peak2, period = 0.8, 0.5, 0.5
delta = math.log(peak1 / peak2)
gamma = delta / period
wd = 2 * math.pi / period
w0 = math.sqrt(wd * wd + gamma * gamma)
print(round(delta, 4), round(gamma, 4), round(wd, 4), round(w0, 4), round(w0 / (2 * gamma), 3))`,
  cx1: `import math
a, b, w = -7.0, 24.0, 3.0
c = a - 1j * b
phase = math.atan2(c.imag, c.real)
print(abs(c), round(phase, 4))
for t in (0.0, 0.3, 0.9):
    print(t, round(a * math.cos(w * t) + b * math.sin(w * t), 5), round(abs(c) * math.cos(w * t + phase), 5))`,
  cx2: `w, gamma, w0 = 2.0, 0.5, 3.0
p = (1j * w) ** 2 + 2 * gamma * (1j * w) + w0 * w0
print(p.real, p.imag, round(abs(p), 5))
print(w0 * w0 - w * w, 2 * gamma * w)`,
  forced1: `import math
gamma, w0, F, w = 0.5, 3.0, 2.0, 2.0
c = F / (w0 * w0 - w * w + 2j * gamma * w)
x = lambda t: (c * math.e ** (1j * w * t)).real
h = 1e-4
for t in (0.0, 0.7, 1.9):
    second = (x(t + h) - 2 * x(t) + x(t - h)) / (h * h)
    first = (x(t + h) - x(t - h)) / (2 * h)
    print(t, round(second + 2 * gamma * first + w0 * w0 * x(t), 4), round(F * math.cos(w * t), 4))
print(round(abs(c), 5), round(math.atan2(-c.imag, c.real), 5))`,
  forced2: `import math
gamma, w0 = 0.3, 2.5
for w in (1.0, 2.0, 3.0, 4.0):
    wrong = math.degrees(math.atan(2 * gamma * w / (w0 * w0 - w * w)))
    right = math.degrees(math.atan2(2 * gamma * w, w0 * w0 - w * w))
    print(w, round(wrong, 2), round(right, 2))`,
  res1: `import math
w0 = 2.0

def amp(w, gamma):
    return 1 / math.sqrt((w0 * w0 - w * w) ** 2 + 4 * gamma * gamma * w * w)

for gamma in (0.05, 0.2, 0.8):
    peak = max(amp(i * 0.001, gamma) for i in range(1, 4001))
    band = [i * 0.001 for i in range(1, 4001) if amp(i * 0.001, gamma) >= peak / math.sqrt(2)]
    print(gamma, round(w0 / (2 * gamma), 2), round(band[-1] - band[0], 3), 2 * gamma)`,
  res2: `import math
w0 = 2.0
for Q in (5, 20, 100):
    gamma = w0 / (2 * Q)
    t95 = math.log(20) / gamma
    print(Q, gamma, round(t95, 2), round(t95 * w0 / (2 * math.pi), 1))`,
  imp1: `import math
gamma, w0 = 0.2, 2.0
wd = math.sqrt(w0 * w0 - gamma * gamma)
period = 2 * math.pi / wd
h = lambda t: math.exp(-gamma * t) * math.sin(wd * t) / wd if t > 0 else 0.0

def response(t, spacing):
    return sum(h(t - n * spacing) for n in range(8))

for name, spacing in (("in step", period), ("half period", period / 2), ("single kick", 1000.0)):
    peak = max(response(i * 0.01, spacing) for i in range(0, 2500))
    print(name, round(spacing, 3), round(peak, 4))`,
  imp2: `import math
w0 = 2.0
for gamma in (0.1, 0.4, 1.0):
    wd = math.sqrt(w0 * w0 - gamma * gamma)
    step = lambda t: (1 - math.exp(-gamma * t) * (math.cos(wd * t) + gamma / wd * math.sin(wd * t))) / (w0 * w0)
    peak = max(step(i * 0.002) for i in range(0, 5000)) * w0 * w0
    print(gamma, round(peak - 1, 5), round(math.exp(-gamma * math.pi / wd), 5))`,
  rlc: `import math
period, ratio, L = 0.002, 1.8, 0.05
gamma = math.log(ratio) / period
wd = 2 * math.pi / period
R = 2 * L * gamma
C = 1 / (L * (wd * wd + gamma * gamma))
print(round(gamma, 2), round(wd, 2), round(R, 3), format(C, ".4e"))
print(round(1 / math.sqrt(L * C), 2), round(math.sqrt(wd * wd + gamma * gamma), 2), round(1 / (L * wd * wd) * 1e6, 4), round(C * 1e6, 4))`,
  lockin: `import math
gamma, w0, F, w = 0.25, 2.0, 1.0, 1.5
c = F / (w0 * w0 - w * w + 2j * gamma * w)
signal = lambda t: (c * math.e ** (1j * w * t)).real
period = 2 * math.pi / w
n = 4000
dt = 3 * period / n
a = b = 0.0
for i in range(n):
    t = (i + 0.5) * dt
    a += signal(t) * math.cos(w * t) * dt
    b += signal(t) * math.sin(w * t) * dt
a, b = a * 2 / (3 * period), b * 2 / (3 * period)
print(round(a, 5), round(b, 5))
print(round(math.hypot(a, b), 5), round(math.atan2(b, a), 5))
print(round(abs(c), 5), round(math.atan2(-c.imag, c.real), 5))`
}

// ---- Chapters ----------------------------------------------------------------------------------------------------
const heading = id => de2Part.reading[id].heading
const euler = ['MacTutor biography of Leonhard Euler', 'https://mathshistory.st-andrews.ac.uk/Biographies/Euler/']
// Each lesson opens with a prediction and a piece of history, develops a model with two worked questions, and ends with a new problem set.
const frames = {
  [de2.char]: {
    topic: 'Why the roots of a quadratic describe the motion of a cart',
    open: { title: 'A cart that must satisfy three terms at once',
      prose: ['A cart in oil obeys x″ + 3x′ + 2x = 0. Put x = e^(−2t) into it: the second derivative gives 4e^(−2t), the first gives −6e^(−2t) and the position gives 2e^(−2t), and the three terms add to zero at every instant. Try x = e^(−3t) and they do not.',
        'Before any method, how could you find the exponent that works, and how many such exponents should an equation of this kind have?'],
      check: { prompt: 'Which of these is a solution of x″ + 3x′ + 2x = 0?', choices: ['e^(−2t)', 'e^(−3t)', 'e^(2t)'], correct: 0,
        explain: 'For x = e^(rt) the equation needs r² + 3r + 2 = 0. At r = −2 that is 4 − 6 + 2 = 0, so the exponent works.',
        mistakes: { 1: 'At r = −3 the quadratic is 9 − 9 + 2 = 2, not 0, so e^(−3t) leaves a remainder.', 2: 'At r = 2 the quadratic is 4 + 6 + 2 = 12, not 0. Positive exponents grow, and nothing in this equation can balance them.' } },
      margin: { title: 'A polynomial in disguise', text: 'In the 1740s Euler showed that a linear equation with constant coefficients is solved by exponentials, whose exponents are the roots of a polynomial, and he found the extra solution t e^(rt) that appears when a root repeats. The characteristic equation you use here is that same polynomial.', source: euler } },
    model: { title: 'Substitute the exponential and read a quadratic', prose: ['Putting x = e^(rt) into x″ + bx′ + kx = 0 gives (r² + br + k)e^(rt) = 0, so the exponent has to be a root of the characteristic polynomial. Two different roots give two independent solutions, any combination of them is again a solution, and the solutions form a two-dimensional space whose coordinates are the two coefficients.',
      'The start has two numbers, x(0) and x′(0), which are the two equations that fix the two coefficients. Their determinant is the Wronskian, and it vanishes exactly when the two exponentials coincide, which is the repeated root. In the state picture (x, v) the same roots are the eigenvalues of [[0, 1], [−k, −b]], with eigenvectors (1, r).'],
      worked: ['For x″ + 4x′ + 3x = 0 with x(0) = 0 and x′(0) = 2, find x(t) and its largest value.', 'The roots of r² + 4r + 3 are −1 and −3. A + B = 0 and −A − 3B = 2 give A = 1 and B = −1, so x = e^(−t) − e^(−3t). The speed is zero when e^(2t) = 3, at t = ½ ln 3 = 0.549 s, where x = 2/3^(3/2) = 0.3849 m.'] },
    problems: { title: 'Problems · A trolley in oil', setting: ['A trolley in thick oil obeys x″ + 5x′ + 6x = 0, with x in metres and t in seconds.'],
      questions: [['Find the motion if it is released from x = 1 m with velocity −4 m/s toward the centre, and say when it crosses the centre.', 'The roots are −2 and −3. A + B = 1 and −2A − 3B = −4 give B = 2 and A = −1, so x = −e^(−2t) + 2e^(−3t). It crosses zero when 2e^(−3t) = e^(−2t), so e^(−t) = ½ and t = ln 2 = 0.693 s.'],
        ['Solve x″ + 6x′ + 9x = 0 with x(0) = 0 and x′(0) = 4, and find the largest displacement.', 'The double root is −3, so x = (A + Bt)e^(−3t). x(0) = 0 gives A = 0 and x′(0) = B = 4, so x = 4t e^(−3t). Its maximum is at t = 1/3 s and equals 4/(3e) = 0.4905 m.'],
        ['Write the equation whose general solution is Ae^(−t) + Be^(−5t).', 'The roots −1 and −5 give the polynomial (r + 1)(r + 5) = r² + 6r + 5, so the equation is x″ + 6x′ + 5x = 0.']] } },
  [de2.damping]: {
    topic: 'Three kinds of settling and what decides between them',
    open: { title: 'A door that creeps or slams',
      prose: ['A spring-loaded door with a damper on its hinge is pushed open and released. With a weak damper it swings through the closed position several times, with a strong one it creeps shut, and between the two there is a setting that closes it quickly without a rebound.',
        'The spring gives ω₀ = 3 s⁻¹ and the damper gives γ. What single number, built from γ and ω₀, tells you which of the three happens?'],
      check: { prompt: 'A door has γ = 2 s⁻¹ and ω₀ = 3 s⁻¹. What does it do when released from rest?', choices: ['It rings at √5 ≈ 2.24 rad/s and the swing decays', 'It creeps shut without ringing', 'It closes in the shortest time without ringing, as at critical damping'], correct: 0,
        explain: 'γ² − ω₀² = 4 − 9 = −5 is negative, so the roots are complex: −2 ± i√5. The door rings at √5 rad/s inside the envelope e^(−2t).',
        mistakes: { 1: 'Creeping needs γ > ω₀. Here γ = 2 is below ω₀ = 3, so the roots are complex and the door rebounds.', 2: 'Critical damping needs γ = ω₀ = 3 exactly. At γ = 2 the door is underdamped.' } },
      margin: { title: 'Roots with negative real parts', text: 'In his 1868 paper on governors, Maxwell showed that the speed regulator of an engine stays steady when all roots of its characteristic equation have negative real parts, and he asked which designs guarantee that. It is the same root condition that makes the door here come to rest.', source: ['MacTutor biography of James Clerk Maxwell', 'https://mathshistory.st-andrews.ac.uk/Biographies/Maxwell/'] } },
    model: { title: 'Let the sign of the discriminant choose the shape', prose: ['The roots of r² + 2γr + ω₀² = 0 are −γ ± √(γ² − ω₀²). Real roots, when γ ≥ ω₀, give decays with no oscillation. Complex roots give an oscillation at the imaginary part ω_d = √(ω₀² − γ²) inside an envelope e^(−γt), and the quality factor Q = ω₀/(2γ) says how many radians it rings per e-fold of the energy.',
      'Fastest return is a judgement about tolerance. Critical damping is the fastest decay that never overshoots, but a system that is allowed a small overshoot can enter a narrow band sooner, and the best damping ratio rises toward 1 as the band narrows.'],
      worked: ['A system has ω₀ = 5 s⁻¹ and γ = 3 s⁻¹. Give x(t) from x(0) = 1 at rest.', 'ω_d = √(25 − 9) = 4 s⁻¹. The cosine coefficient is x₀ = 1 and the sine coefficient is (v₀ + γx₀)/ω_d = 3/4, so x = e^(−3t)(cos 4t + 0.75 sin 4t). Check: x′(0) = −3 + 4(0.75) = 0.'] },
    problems: { title: 'Problems · A door closer with ω₀ = 4 s⁻¹', setting: ['A door closer has the natural frequency ω₀ = 4 s⁻¹ and an adjustable damper γ.'],
      questions: [['Find the damping for critical closing, and the position at t = 0.5 s when the door is released from rest at x = 1.', 'Critical damping needs γ = ω₀ = 4 s⁻¹, and x = (1 + 4t)e^(−4t). At t = 0.5 s that is 3e^(−2) = 0.406.'],
        ['With γ = 1 s⁻¹ the door rings. Find ω_d, Q and the fraction of the amplitude left after one period.', 'ω_d = √15 = 3.873 rad/s, Q = ω₀/(2γ) = 2, and T_d = 1.622 s. The amplitude falls by e^(−γT_d) = e^(−1.622) = 0.197.'],
        ['Two successive peaks are 0.6 and 0.3 rad and 0.8 s apart. Find γ, ω₀ and Q.', 'δ = ln 2 = 0.693, so γ = 0.866 s⁻¹. ω_d = 2π/0.8 = 7.854 rad/s, so ω₀ = √(ω_d² + γ²) = 7.902 rad/s and Q = ω₀/(2γ) = 4.56.']] } },
  [de2.complex]: {
    topic: 'Sinusoids as rotating arrows',
    open: { title: 'Two generators in opposition',
      prose: ['Two generators of the same frequency feed one line. One gives 3 cos ωt volts and the other 3 cos(ωt + π) volts: its peaks come when the first has its troughs.',
        'Without any trigonometry, what does the line carry? Then think about two generators whose phases differ by a quarter turn instead.'],
      check: { prompt: 'What is the sum of 3 cos ωt and 3 cos(ωt + π)?', choices: ['Zero at every time', 'A cosine of amplitude 6', 'A cosine of amplitude 3√2'], correct: 0,
        explain: 'cos(ωt + π) = −cos ωt, so the two cancel exactly. As arrows, the second points opposite to the first and the sum has length zero.',
        mistakes: { 1: 'A peak value of 6 needs both to peak together. A phase difference of π puts one’s peak at the other’s trough.', 2: '3√2 is the amplitude for a phase difference of π/2, a quarter turn, not π.' } },
      margin: { title: 'Rotation hiding in a series', text: 'Euler’s Introductio of 1748 gives the formula e^(ix) = cos x + i sin x, found by comparing the series of the exponential, the cosine and the sine. The formula is what turns every sinusoid into a rotation.', source: euler } },
    model: { title: 'Replace the wave by an arrow that turns', prose: ['A sinusoid a cos ωt + b sin ωt is the horizontal shadow of an arrow of length √(a² + b²) that turns at angular speed ω. Writing the arrow as a complex number Ĉ = a − ib and the turning as e^(iωt), the signal is Re(Ĉe^(iωt)), the length of Ĉ is the amplitude and its angle is the phase.',
      'Derivatives become multiplication by iω, and sums of sinusoids of one frequency become sums of arrows. An equation with constant coefficients then turns into an algebraic equation for Ĉ.'],
      worked: ['Add 2 cos ωt and 2 cos(ωt + 2π/3) as one cosine.', 'The arrows are 2 and 2e^(2πi/3) = −1 + i√3, which add to 1 + i√3. Its length is 2 and its angle is π/3, so the sum is 2 cos(ωt + π/3): two equal sinusoids 120° apart give one of the same size.'] },
    problems: { title: 'Problems · Sources on one line', setting: ['Sinusoidal sources of one frequency ω are added at a node, and each is written as a cosine with its phase.'],
      questions: [['Combine 4 cos ωt and 3 cos(ωt + π/2).', 'The arrows 4 and 3i are perpendicular, so the amplitude is √(16 + 9) = 5 and the phase is atan2(3, 4) = 0.6435 rad.'],
        ['Combine 6 cos ωt and 2 cos(ωt + π).', 'The second arrow is −2, so the sum is 4 cos ωt: amplitude 4 and phase 0.'],
        ['Find the amplitude of the second derivative of 3 cos 2t − 4 sin 2t.', 'The complex amplitude 3 + 4i has length 5. Two derivatives multiply it by (2i)² = −4, so the second derivative has amplitude 20, and x″ = −4x.']] } },
  [de2.forced]: {
    topic: 'The part of the motion that follows the drive',
    open: { title: 'A speaker cone after the music has started',
      prose: ['A loudspeaker cone is driven by an alternating current at 440 Hz. In the first fraction of a second it jerks, with a mixture of frequencies that depends on how it was started. After a while it moves at one frequency.',
        'Which frequency does the cone move at when the start-up has died away, and what in the equation decides how far it moves?'],
      check: { prompt: 'A damped oscillator has been driven for a long time. At what frequency does it move?', choices: ['The drive frequency', 'Its natural frequency ω₀', 'The ringing frequency ω_d of the free decay'], correct: 0,
        explain: 'The free solutions all carry e^(−γt) and die out. What remains is the particular solution, and the drive forces it to have the drive’s frequency.',
        mistakes: { 1: 'The natural frequency appears only in the transient, which has died out after a long time.', 2: 'The ringing frequency belongs to the free decay, which is also part of the transient.' } },
      margin: { title: 'Forced oscillation', text: 'Euler studied the forced oscillator already in 1739 and found that when the drive matches the natural frequency the solution does not stay bounded. The complex amplitude method of this chapter is a short route to the same result.', source: euler } },
    model: { title: 'Split the motion into a particular and a free part', prose: ['Looking for a steady response Re(Ĉe^(iωt)) turns the equation into (ω₀² − ω² + 2iγω)Ĉ = F. The amplitude is the length of Ĉ, and the motion lags the drive by the angle of the denominator, found with atan2 so that the quadrant is right on both sides of ω₀.',
      'The steady response cannot match an arbitrary start, so the full solution adds the free solution of the damped equation, with its two coefficients chosen to fit x(0) and x′(0). The free part decays as e^(−γt), and after a few multiples of 1/γ only the steady response is left.'],
      worked: ['Find the steady response of x″ + 4x′ + 13x = 26 cos 2t.', 'Here γ = 2, ω₀² = 13 and ω = 2, so Ĉ = 26/(13 − 4 + 8i) = 26/(9 + 8i). The amplitude is 26/√145 = 2.159 and the lag is atan2(8, 9) = 0.7266 rad = 41.6°, so x ≈ 2.159 cos(2t − 0.7266).'] },
    problems: { title: 'Problems · A driven spring', setting: ['A mass on a spring with damper obeys x″ + 2x′ + 10x = 5 cos 2t.'],
      questions: [['Find the steady amplitude and the lag.', 'γ = 1, ω₀² = 10 and ω = 2, so Ĉ = 5/(10 − 4 + 4i) = 5/(6 + 4i). The amplitude is 5/√52 = 0.6934 and the lag is atan2(4, 6) = 0.588 rad = 33.7°.'],
        ['At what drive frequency is the lag exactly 90°, and what is the amplitude there?', 'The real part ω₀² − ω² vanishes at ω = √10 = 3.162 rad/s, and the amplitude is F/(2γω) = 5/(2 · 3.162) = 0.7906.'],
        ['The system starts at rest at x = 0. How large is the transient at t = 0?', 'The steady position at t = 0 is Re Ĉ = 5·6/52 = 0.5769 m. The free part must cancel it, so the transient starts at −0.5769 m, and it fades as e^(−t).']] } },
  [de2.resonance]: {
    topic: 'Why some drive frequencies are far more effective',
    open: { title: 'Pushing a swing',
      prose: ['A child’s swing has a natural frequency ω₀ = 2 rad/s and very light damping, γ = 0.05 s⁻¹. You push it with the same gentle force, first at ω = 1 and then at ω = 2, and wait until the motion has settled.',
        'How do the two steady swings compare? The formula for the amplitude has a denominator with two parts, and your task is to see which part dominates in each case.'],
      check: { prompt: 'You push at ω = 1 and at ω = 2 (ω₀ = 2, γ = 0.05) with a force of the same size. Which swing is larger, and by roughly what factor?', choices: ['ω = 2, by a factor of about 15', 'ω = 1, because the pushes are twice as slow and gentle', 'The two are about the same'], correct: 0,
        explain: 'For a unit force the amplitudes are 1/√(9 + 0.01) = 0.333 at ω = 1 and 1/(2 · 0.05 · 2) = 5 at ω = 2, a ratio of 15.',
        mistakes: { 1: 'A slower push is not a better one. At ω = 1 the amplitude is only 0.333 for a unit force, against 5 at ω = 2.', 2: 'They differ by a factor of 15: 0.333 against 5 for a unit force.' } },
      margin: { title: 'Pushing in time', text: 'Galileo noted that a heavy pendulum can be set swinging by small puffs of breath if they are given in time with its swing, and that the same puffs out of time achieve nothing. It is the oldest clear description of resonance.', source: ['MacTutor biography of Galileo Galilei', 'https://mathshistory.st-andrews.ac.uk/Biographies/Galileo/'] } },
    model: { title: 'Find the smallest denominator', prose: ['The steady amplitude F/√((ω₀² − ω²)² + 4γ²ω²) is largest where the denominator is smallest. Setting the derivative with respect to ω² to zero gives ω_r² = ω₀² − 2γ² and a height F/(2γ√(ω₀² − γ²)). The phase lag is exactly 90° at ω₀, because there the real part vanishes.',
      'For light damping the height is Q times the static response and the half-power band has width about 2γ. With no damping the response at ω₀ grows in proportion to time, F t sin(ω₀t)/(2ω₀), and in practice something else stops it.'],
      worked: ['A resonance has ω₀ = 2 s⁻¹ and γ = 0.5 s⁻¹. Find the peak frequency and height, and the amplitude at ω₀.', 'ω_r = √(4 − 0.5) = 1.871 rad/s and the height is 1/(2 · 0.5 · √(4 − 0.25)) = 1/√3.75 = 0.5164. At ω₀ the amplitude is 1/(2 · 0.5 · 2) = 0.5, about 3% below the peak.'] },
    problems: { title: 'Problems · A resonance with Q = 50', setting: ['A resonant element has ω₀ = 100 rad/s and Q = 50.'],
      questions: [['Find γ, the bandwidth, and the amplitude at ω₀ compared with the static response.', 'γ = ω₀/(2Q) = 1 s⁻¹. The half-power bandwidth is about 2γ = 2 rad/s, and the amplitude at ω₀ is Q = 50 times the static response F/ω₀².'],
        ['By how much does the amplitude peak sit below ω₀?', 'ω_r = √(10⁴ − 2) = 99.99 rad/s, only 0.01 rad/s below ω₀, much narrower than the bandwidth.'],
        ['The same element with no damping is driven at ω₀. When does its envelope reach 50 times the static response?', 'The envelope F t/(2ω₀) equals 50F/ω₀² when t = 100/ω₀ = 1 s. The damped version needs about ln 20/γ = 3 s to reach 95% of its smaller steady height.']] } },
  [de2.impulse]: {
    topic: 'How one ring builds every response',
    open: { title: 'Striking a bell at two moments',
      prose: ['A bell is struck once with strength 1, and again 2 s later with strength 1. You listen at 1 s after the first strike, before the second one.',
        'Is the sound at that moment affected by the second strike? Then think about what the sound is a long time after both strikes.'],
      check: { prompt: 'A bell is struck at t = 0 and again at t = 2 s. Does the second strike affect the displacement at t = 1 s?', choices: ['No: the second strike has not happened yet', 'Yes: both strikes always count', 'Only if the damping is zero'], correct: 0,
        explain: 'A strike counts only from its own time on. At t = 1 s the second strike is still a second in the future.',
        mistakes: { 1: 'A strike counts only from its own time onward. Counting it earlier would let an effect precede its cause.', 2: 'Damping does not change causality. No response can precede its cause, whether damped or not.' } },
      margin: { title: 'Steps and spikes', text: 'In the 1880s and 1890s Heaviside developed operational methods for circuits and used a unit step that switches on at t = 0. The sharp spike, now written δ(t), became a standard tool after Dirac’s 1927 quantum-mechanical papers, and the response to it is the impulse response used here.', source: ['MacTutor biography of Oliver Heaviside', 'https://mathshistory.st-andrews.ac.uk/Biographies/Heaviside/'] } },
    model: { title: 'Find one ring, then add copies', prose: ['A unit kick sets the velocity to 1 and leaves the position at 0, so afterwards the oscillator follows the free solution that starts from x = 0 and v = 1. That free solution, h(t) = e^(−γt) sin(ω_d t)/ω_d, is the impulse response. A kick of strength q at time s contributes q h(t − s) from time s onward.',
      'Because the equation is linear and does not change with time, responses add. A force f(t) is a continuous sequence of kicks, so the response is the convolution ∫₀ᵗ h(t − s) f(s) ds, and the step response is the integral of h.'],
      worked: ['For γ = 1 and ω_d = 2, find the response at t = 1.5 s to a kick of strength 3 at t = 0.5 s.', 'The delay is 1 s, so x = 3h(1) = 3e^(−1) sin(2)/2 = 3 · 0.36788 · 0.90930/2 = 0.5018 m.'] },
    problems: { title: 'Problems · An oscillator with h(t) = e^(−t) sin(2t)/2', setting: ['An oscillator with γ = 1 s⁻¹ and ω_d = 2 rad/s has the impulse response h(t) = e^(−t) sin(2t)/2, so ω₀² = 5 s⁻².'],
      questions: [['Find h(π/4) and h(π/2).', 'h(π/4) = e^(−π/4) sin(π/2)/2 = 0.2280, and h(π/2) = e^(−π/2) sin(π)/2 = 0: the ring crosses zero after half a ringing period.'],
        ['A unit kick at t = 0 and a kick of strength −1 at t = π/4. What is the displacement at t = π/2?', 'x = h(π/2) − h(π/4) = 0 − 0.2280 = −0.2280 m.'],
        ['Find the long-time value of the step response to a unit force and the size of its first overshoot.', 'The long-time value is F/ω₀² = 0.2 m. The overshoot is the fraction e^(−πγ/ω_d) = e^(−π/2) = 0.208, so the first peak is 0.2 × 1.208 = 0.2416 m.']] } }
}
const chapter = (id, intro, before, parts) => {
  const { topic, open, model, problems } = frames[id]
  return { id, title: heading(id), topic, lesson: id, intro, before, practice: dePractice2[id], parts: [
    { id: id + '-predict', title: open.title, prose: open.prose, check: open.check, margin: open.margin },
    { id: id + '-model', title: model.title, prose: model.prose, worked: model.worked, source: ocw('second-order equations') },
    ...parts,
    { id: id + '-problems', title: problems.title, prose: problems.setting, questions: problems.questions }
  ] }
}

const charChapter = chapter(de2.char,
  'Turn a second-order linear equation into a quadratic, fit two starting numbers to two coefficients, and see why a repeated root needs a different second solution.',
  'Know the first-order lessons, and be able to solve a 2 × 2 linear system and find the roots of a quadratic.',
  [
    {
      id: 'two-roots-and-a-start', title: 'Fit the start and read the hump',
      prose: [
        'A cart at the centre of a spring in oil is knocked and given a speed of 2 m/s. Its equation is x″ + 4x′ + 3x = 0 with x(0) = 0 and x′(0) = 2. The roots of r² + 4r + 3 are −1 and −3, the start conditions A + B = 0 and −A − 3B = 2 give A = 1 and B = −1, and x = e^(−t) − e^(−3t): a single hump that returns to the centre without crossing it.',
        'The program scans for the top of the hump and finds it at 0.549 s with a height of 0.3849 m. Setting x′ = 0 gives e^(2t) = 3, so t = ½ ln 3 = 0.549 s, and the height is 2/3^(3/2) = 0.3849 m: the scan and the formula agree.'
      ],
      math: ['x = e^(−t) − e^(−3t)', 'x′ = 0  ⇒  e^(2t) = 3  ⇒  t = ½ ln 3'],
      example: { code: run.char1, observed: '0.549 0.3849\n0.549 0.3849', label: 'Find the top of the hump two ways' },
      questions: [['Why is x never negative for the cart that starts at the centre with positive speed?', 'The solution is A(e^(−t) − e^(−3t)) with A > 0, and e^(−t) > e^(−3t) for t > 0, so it stays positive and decays to 0. A start that is inward and fast enough can cross the centre once.'],
        ['What starting speed gives a hump of height 1 m?', 'The height scales with the speed: 0.3849 m for 2 m/s, so 1 m needs 2/0.3849 = 5.196 m/s, which is 3√3.']],
      source: ocw('second-order linear equations with constant coefficients')
    },
    {
      id: 'repeated-roots', title: 'Let two roots merge and find the extra solution',
      prose: [
        'For x″ + 4x′ + 4x = 0 the characteristic equation has the double root −2, and the solution is (A + Bt)e^(−2t). The factor t is what survives when two nearby roots −2 ± ε merge: the combination of e^((−2+ε)t) and e^((−2−ε)t) with large opposite coefficients is a difference quotient of e^(rt) in r, which tends to t e^(rt).',
        'The program fits x(0) = 1 and x′(0) = 0 with the roots −2 ± ε for three values of ε. The coefficient A is 1/ε + ½, so it grows as 2.5, 20.5 and 200.5, while the position at t = 1 tends to 0.406006, the value of the repeated-root solution (1 + 2t)e^(−2t).'
      ],
      example: { code: run.char2, observed: '0.5 2.5 0.434698 0.406006\n0.05 20.5 0.406288 0.406006\n0.005 200.5 0.406009 0.406006', label: 'Merge two roots and watch the coefficients grow' },
      questions: [['Why does a repeated root need exactly one extra function, not two?', 'The equation is second order, so its solution space is two-dimensional. One copy of e^(rt) supplies one dimension and t e^(rt) the second.'],
        ['Solve x″ + 6x′ + 9x = 0 with x(0) = 1 and x′(0) = 0.', 'The double root is −3, so x = (A + Bt)e^(−3t). x(0) = 1 gives A = 1, and x′(0) = −3A + B = 0 gives B = 3: x = (1 + 3t)e^(−3t).']],
      source: ocw('repeated roots and reduction of order')
    }
  ])

const dampingChapter = chapter(de2.damping,
  'Classify the motion of a damped oscillator from one number, count its ringing from Q, and run the measurement backward to get the constants from a trace.',
  'Read the previous chapter on the characteristic equation, and know the exponential function.',
  [
    {
      id: 'settling-and-ringing', title: 'Count the ringing from Q',
      prose: [
        'How many visible oscillations does an underdamped system make? Each period the peak shrinks by e^(−γT_d), so the n-th peak is e^(−nγT_d) times the first. The peaks stay above 5% while nγT_d < ln 20 = 2.996, so the count is the integer part of ln 20/(γT_d). For light damping γT_d is about π/Q, so the count is about 0.95 Q.',
        'The program counts peaks above 5% for ω₀ = 3 and four values of Q. A heavily damped Q = 1 makes none above 5% after the first period, Q = 2 gives 1, Q = 5 gives 4 and Q = 20 gives 19, and the last column shows ln 20/(γT_d) = 0.83, 1.85, 4.74 and 19.07, each just above the integer count.'
      ],
      math: ['n-th peak ∝ e^(−nγT_d),    γT_d ≈ π/Q', 'peaks above 5% ≈ ln 20/(γT_d) ≈ 0.95 Q'],
      example: { code: run.damp1, observed: '1.0 1.5 2.4184 0 0.83\n2.0 0.75 2.1631 1 1.85\n5.0 0.3 2.1049 4 4.74\n20.0 0.075 2.095 19 19.07', label: 'Count the peaks above 5% for four values of Q' },
      questions: [['A guitar string has Q = 200 at its note. About how many oscillations pass before the amplitude falls to 5%?', 'About 0.95 × 200 = 190 oscillations, which is why the note lasts for seconds.'],
        ['Why can critical damping be called Q = ½?', 'Q = ω₀/(2γ) and critical damping has γ = ω₀, so Q = ½. A Q below ½ is overdamped and a Q above it is underdamped.']],
      source: ocw('damped oscillations, quality factor')
    },
    {
      id: 'log-decrement-to-q', title: 'Read γ, ω₀ and Q from two peaks and a period',
      prose: [
        'A torsion pendulum is photographed: two successive peaks of 0.8 and 0.5 rad lie 0.5 s apart. The log decrement is δ = ln(0.8/0.5) = 0.47, so γ = δ/T_d = 0.94 s⁻¹. The ringing frequency is ω_d = 2π/T_d = 12.566 rad/s, and ω₀² = ω_d² + γ² gives ω₀ = 12.6015 rad/s.',
        'Then Q = ω₀/(2γ) = 6.703. Two numbers from the trace, the ratio of the peaks and the period, give all three constants. The measured-data lessons of the dynamics tranche do the same with real traces and uncertainties; here the inversion is the algebra of this chapter run backward.'
      ],
      math: ['δ = ln(x_n/x_(n+1)) = γT_d,    ω_d = 2π/T_d', 'ω₀ = √(ω_d² + γ²),    Q = ω₀/(2γ)'],
      example: { code: run.damp2, observed: '0.47 0.94 12.5664 12.6015 6.703', label: 'Recover the constants from two peaks and a period' },
      questions: [['The trace is read with ω₀ taken equal to ω_d. How wrong is Q?', 'Q = ω_d/(2γ) = 12.5664/1.88 = 6.684, which is 0.3% low. The error is small at this Q and grows as Q falls.'],
        ['Peaks of 1.0 and 0.2 are 2 s apart. Find γ.', 'δ = ln 5 = 1.609, so γ = 1.609/2 = 0.805 s⁻¹.']],
      source: ocw('damped oscillations, log decrement')
    }
  ])

const complexChapter = chapter(de2.complex,
  'Write a sinusoid as the real part of a rotating complex arrow, read amplitude and phase from its length and angle, and turn a differential operator into a polynomial.',
  'Know Euler’s formula from the calculus tranche, and be able to add and multiply complex numbers.',
  [
    {
      id: 'amplitude-and-phase', title: 'Turn −7 cos 3t + 24 sin 3t into one cosine',
      prose: [
        'For x = −7 cos 3t + 24 sin 3t the complex amplitude is Ĉ = a − ib = −7 − 24i. It lies in the third quadrant, so its angle is atan2(−24, −7) = −1.8546 rad, not the atan(24/7) = 1.2870 that a plain arctangent returns. Its length is 25.',
        'The program checks x(t) against 25 cos(3t − 1.8546) at three times and the values agree: −7, 14.44858 and 16.58562. Choosing the wrong quadrant would give a different wave.'
      ],
      example: { code: run.cx1, observed: '25.0 -1.8546\n0.0 -7.0 -7.0\n0.3 14.44858 14.44858\n0.9 16.58562 16.58562', label: 'Check the single cosine against the sum' },
      questions: [['Write 3 cos ωt − 4 sin ωt as one cosine.', 'Ĉ = a − ib = 3 + 4i, so the amplitude is 5 and the phase is atan2(4, 3) = 0.9273: 5 cos(ωt + 0.9273).'],
        ['In which quadrant is Ĉ when a < 0 and b < 0?', 'Ĉ = a − ib has a negative real part and a positive imaginary part, so it lies in the second quadrant and the phase is between π/2 and π.']],
      source: ocw('complex numbers and sinusoidal functions')
    },
    {
      id: 'derivative-as-multiplication', title: 'Turn a differential operator into a polynomial',
      prose: [
        'For a sinusoid Re(Ĉe^(iωt)) each derivative multiplies Ĉ by iω: x′ corresponds to iωĈ and x″ to (iω)²Ĉ = −ω²Ĉ. The operator D² + 2γD + ω₀² therefore acts on the complex amplitude as multiplication by p(iω) = ω₀² − ω² + 2iγω, the characteristic polynomial evaluated at iω.',
        'For ω = 2, γ = 0.5 and ω₀ = 3 the program computes p(2i) = 5 + 2i, of length 5.38516, and checks it against ω₀² − ω² = 5 and 2γω = 2. The forced response is the complex amplitude of the force divided by this number, which the next chapters use.'
      ],
      math: ['p(s) = s² + 2γs + ω₀²,    x = Re(Ĉe^(iωt)):  operator → p(iω)', 'p(iω) = ω₀² − ω² + 2iγω'],
      example: { code: run.cx2, observed: '5.0 2.0 5.38516\n5.0 2.0', label: 'Evaluate the characteristic polynomial at iω' },
      questions: [['What does p(iω) become at ω = ω₀?', 'p(iω₀) = 2iγω₀ is purely imaginary, so the response F/(2iγω₀) lags the force by exactly 90°.'],
        ['What is p(iω) for an undamped oscillator at ω = ω₀, and why does it matter?', 'It is zero, so the division F/p fails: there is no sinusoidal response at that frequency, and the solution grows like t sin(ω₀t).']],
      source: ocw('complex exponentials and the exponential response formula')
    }
  ])

const forcedChapter = chapter(de2.forced,
  'Find the steady response of a driven oscillator from one complex division, fit the transient to the start, and get the lag in the right quadrant.',
  'Read the previous chapters on damping and complex exponentials.',
  [
    {
      id: 'particular-and-free', title: 'Check the steady solution inside the equation',
      prose: [
        'For γ = 0.5, ω₀ = 3, F = 2 and ω = 2 the complex amplitude is Ĉ = 2/(9 − 4 + 2i) = 2/(5 + 2i), of length 0.37139 and angle −0.38051 rad, so the steady position is 0.37139 cos(2t − 0.38051) and the lag is 0.38051 rad.',
        'The program evaluates the steady x(t) = Re(Ĉe^(iωt)) and puts it into x″ + 2γx′ + ω₀²x by central differences. At t = 0, 0.7 and 1.9 s the left side equals the force 2 cos 2t: 2.0, 0.3399 and −1.5819. A particular solution that satisfies the equation exactly is the check that the complex division was done correctly.'
      ],
      example: { code: run.forced1, observed: '0.0 2.0 2.0\n0.7 0.3399 0.3399\n1.9 -1.5819 -1.5819\n0.37139 0.38051', label: 'Substitute the steady solution into the equation' },
      questions: [['The force is 2 sin 2t instead of 2 cos 2t. How does the steady solution change?', 'The real part of Ĉe^(iωt) answers the force Re(Fe^(iωt)) = F cos ωt. For F sin ωt use the force’s complex form −iF, which shifts the response by a quarter turn.'],
        ['How many arbitrary constants does the full solution carry, and what fixes them?', 'Two, from the free solution. The start x(0) and x′(0) fixes them, so the full motion begins at the right position and velocity.']],
      source: ocw('exponential response formula and sinusoidal driving')
    },
    {
      id: 'phase-lag-quadrant', title: 'Compute the lag in the right quadrant',
      prose: [
        'The lag is the angle of the denominator, δ = atan2(2γω, ω₀² − ω²). The arctangent of the ratio 2γω/(ω₀² − ω²) cannot see the sign of the denominator, so above ω₀ it jumps to a negative angle although the true lag has passed 90°.',
        'The program compares both for ω₀ = 2.5 and γ = 0.3. At ω = 1 and 2 they agree (6.52° and 28.07°). At ω = 3 the arctangent gives −33.21° and atan2 gives 146.79°, and at ω = 4 the arctangent gives −13.83° against 166.17°. The true lag runs smoothly from 0° to 180°, passing 90° at ω₀.'
      ],
      example: { code: run.forced2, observed: '1.0 6.52 6.52\n2.0 28.07 28.07\n3.0 -33.21 146.79\n4.0 -13.83 166.17', label: 'Compare arctangent and atan2 for the lag' },
      questions: [['A system has ω₀ = 2.5 and ω = 3, and a student reports a lag of −33°. What is physically wrong?', 'A negative lag would mean the motion leads the force, which a passive damped system cannot do. The quadrant was lost: the true lag is 180° − 33° = 147°.'],
        ['Where is the lag exactly 90°?', 'At ω = ω₀, where the real part ω₀² − ω² of the denominator vanishes, for any damping.']],
      source: ocw('phase lag of the sinusoidal response')
    }
  ])

const resonanceChapter = chapter(de2.resonance,
  'Locate the amplitude peak and measure its width, estimate how long a sharp resonance takes to build up, and see why an undamped resonance has no steady state.',
  'Read the previous chapter on the forced oscillator.',
  [
    {
      id: 'peak-and-width', title: 'Measure the bandwidth against 2γ',
      prose: [
        'The half-power band is the set of frequencies where the amplitude is at least 1/√2 of its peak, since power goes with the square of the amplitude. For light damping it has a width close to 2γ = ω₀/Q, and the approximation improves as Q grows.',
        'The program scans ω₀ = 2 for three dampings. With Q = 20 the measured band is 0.099 against 2γ = 0.1, with Q = 5 it is 0.403 against 0.4, and with Q = 1.25 it is 2.376 against 1.6. The shortcut is excellent for a sharp resonance and poor for a broad one.'
      ],
      example: { code: run.res1, observed: '0.05 20.0 0.099 0.1\n0.2 5.0 0.403 0.4\n0.8 1.25 2.376 1.6', label: 'Scan the half-power band for three dampings' },
      questions: [['A resonance at 1000 Hz has a half-power width of 5 Hz. What is Q, and when does the amplitude fall by a factor e?', 'Q ≈ f₀/Δf = 200. With γ = ω₀/(2Q) = 15.7 s⁻¹ the amplitude falls by e in 1/γ = 0.064 s.'],
        ['Why can a narrow resonance be both useful and dangerous?', 'A large Q gives a selective filter that responds strongly to one frequency, and the same large Q means that a small force at that frequency builds a large amplitude.']],
      source: ocw('resonance, bandwidth and quality factor')
    },
    {
      id: 'growth-on-resonance', title: 'Estimate how long the buildup takes',
      prose: [
        'Driven at ω₀ from rest, a damped system approaches its steady amplitude like 1 − e^(−γt) for light damping. It reaches 95% after t = ln 20/γ, about three time constants of the amplitude.',
        'The program converts that into cycles for three values of Q at ω₀ = 2. For Q = 5 the time is 14.98 s, 4.8 cycles. For Q = 20 it is 59.91 s, 19.1 cycles, and for Q = 100 it is 299.57 s, 95.4 cycles. A sharp resonance needs about 0.95 Q cycles of patient driving to reach nearly its full height, which is why a high-Q instrument has to be driven for a long time before its output settles.'
      ],
      example: { code: run.res2, observed: '5 0.2 14.98 4.8\n20 0.05 59.91 19.1\n100 0.01 299.57 95.4', label: 'Convert the buildup time to cycles' },
      questions: [['A mechanical oscillator has Q = 50 and ω₀ = 100 rad/s. How long does it take to reach 95% of its steady amplitude?', 'γ = ω₀/(2Q) = 1 s⁻¹, so t = ln 20 = 3.0 s.'],
        ['Why does a short burst at ω₀ produce a smaller response than steady driving?', 'The amplitude grows like 1 − e^(−γt) only while the drive lasts. A burst much shorter than 1/γ builds only the fraction γt of the steady height.']],
      source: ocw('resonance and transient response')
    }
  ])

const impulseChapter = chapter(de2.impulse,
  'Build the response to any force from one ring, see a sum of kicks as a matrix that is lower triangular, and get the overshoot of a step from the ringing frequency.',
  'Read the previous chapters, and know how to add functions and integrate a sum of strips.',
  [
    {
      id: 'kicks-and-convolution', title: 'Hit it in step and out of step',
      prose: [
        'Strike an oscillator at the same point of every ringing period and the responses add in phase. Strike it half a period later each time and consecutive strikes oppose each other. For γ = 0.2 and ω₀ = 2 the ringing period is T_d = 3.157 s, and the program sums the responses to eight unit kicks.',
        'In step, the largest displacement is 0.9153, more than twice the 0.4313 of a single kick. With half-period spacing (1.579 s) the largest value is 0.4313, the same as a single kick: each new strike removes most of what the last one added. This is resonance seen as repeated kicks, and it follows from nothing more than adding shifted copies of h.'
      ],
      example: { code: run.imp1, observed: 'in step 3.157 0.9153\nhalf period 1.579 0.4313\nsingle kick 1000.0 0.4313', label: 'Sum the responses to eight kicks at three spacings' },
      questions: [['Eight kicks in step give 0.9153, much less than eight times 0.4313. Why?', 'Each ring has decayed by the time the later kicks arrive, so the contributions are e^(−nγT_d) times the first. The sum 1 + e^(−0.63) + e^(−1.26) + … is about 2.1, not 8.'],
        ['Two kicks, +1 and −1, are a full period T_d apart. What follows the second kick?', 'The first kick’s ring at that moment has decayed, so h(t − T_d) = e^(γT_d)h(t). The total is (1 − e^(γT_d))h(t), an inverted ring about 0.88 times as large as a single kick would give here.']],
      source: ocw('unit impulse response and convolution')
    },
    {
      id: 'step-from-impulse', title: 'Get the overshoot of a step from the ringing',
      prose: [
        'A force switched on and held is a kick at every instant, so the step response is the running integral of h. For an underdamped system it overshoots the final value F/ω₀² and rings around it. The first peak comes at t = π/ω_d and overshoots by the fraction e^(−πγ/ω_d).',
        'The program finds the peak of the step response numerically for ω₀ = 2 and three dampings and compares it with the formula: the overshoot is 0.85447 for γ = 0.1, 0.52662 for γ = 0.4 and 0.16303 for γ = 1.0, and both columns agree to five places. The overshoot depends only on γ/ω_d, which is why design specifications for shock absorbers and servos talk about damping ratios.'
      ],
      example: { code: run.imp2, observed: '0.1 0.85447 0.85447\n0.4 0.52662 0.52662\n1.0 0.16303 0.16303', label: 'Compare the step overshoot with e^(−πγ/ω_d)' },
      questions: [['What overshoot does the formula give for critical damping?', 'The formula e^(−πγ/ω_d) tends to 0 as ω_d tends to 0, which is critical damping: no overshoot.'],
        ['What damping ratio gives a 10% overshoot?', 'Solve e^(−πγ/ω_d) = 0.1: πγ/ω_d = ln 10 = 2.303, so γ/ω_d = 0.733 and γ/ω₀ = 0.591.']],
      source: ocw('step response and overshoot')
    }
  ])

// ---- Applied parts for the shared supplement chapter (ids carry the de2- prefix so they cannot clash with other tranches) ----
const applied = [
  {
    id: 'de2-choose-the-form', title: 'Choose the form for a second-order problem',
    prose: [
      'A second-order problem has a few standard forms, and most of the skill is choosing among them from the wording. Ask what the question is about: the free motion after a knock, the steady response to a sinusoidal drive, or the response to an arbitrary force. Then reach for the tool built for that.',
      'The table pairs the wording with the tool. Name the tool before you read the middle column.'
    ],
    table: { caption: 'From the wording of a second-order problem to the tool', columns: ['The question asks', 'Tool', 'Why it fits'],
      rows: [['How does it move after a knock, and does it overshoot?', 'The sign of γ² − ω₀²', 'Over, critical and under give three shapes'],
        ['How fast does it ring and how long does it last?', 'ω_d and Q', 'The ringing frequency and the decay of the envelope'],
        ['What does it do under a steady sinusoidal drive?', 'Complex amplitude F/p(iω)', 'Derivatives become multiplication by iω'],
        ['Where is the amplitude largest and how wide is the peak?', 'ω_r, Q and the half-power band', 'Minimise the denominator; the width is about 2γ'],
        ['What does it do after an arbitrary force?', 'Impulse response and convolution', 'Add delayed rings weighted by the force']] },
    check: { prompt: 'A bell is struck once and you want to know how long it rings. Which tool answers that most directly?', choices: ['The envelope e^(−γt) and the quality factor Q', 'The complex amplitude F/p(iω)', 'The convolution of the force with h'], correct: 0,
      explain: 'The free ring after one strike is governed by the roots of the characteristic polynomial: the envelope e^(−γt) and Q = ω₀/(2γ) say how long it lasts.',
      mistakes: { 1: 'The complex amplitude answers the steady response to a continuing sinusoidal drive. A single strike has no steady drive.', 2: 'The convolution would give the response to any force, but a single strike is already one kick, and h itself is the answer.' } },
    source: ocw('second-order equations, modelling')
  },
  {
    id: 'de2-rlc-ringdown', title: 'Read a series RLC circuit as a damped spring',
    prose: [
      'A series RLC circuit obeys L q″ + R q′ + q/C = V(t), which is the damped oscillator with m = L, b = R and k = 1/C: so 2γ = R/L and ω₀² = 1/(LC). Charge plays the part of position and current the part of velocity, so everything in this tranche, over-, critical and underdamping, resonance and the impulse response, applies to the circuit directly.',
      'The state (q, I) moves by the matrix [[0, 1], [−1/(LC), −R/L]], whose eigenvalues are −γ ± iω_d with eigenvectors (1, −γ ± iω_d). Each eigenvector is a mode of the circuit, and the real motion is the sum of the two complex-conjugate modes. A scope shows the period and the decay, and with a known inductance those two numbers give R and C.'
    ],
    table: { caption: 'The analogy between a mass on a spring and a series RLC circuit', columns: ['Mechanical', 'Electrical', 'Role'],
      rows: [['mass m', 'inductance L', 'inertia'], ['damper b', 'resistance R', 'dissipation'], ['spring k', '1/C', 'restoring'], ['position x', 'charge q', 'state'], ['velocity v', 'current I', 'rate of change'], ['force F(t)', 'voltage V(t)', 'drive']] },
    example: { code: run.rlc, observed: '293.89 3141.59 29.389 2.0088e-06\n3155.31 3155.31 2.0264 2.0088', label: 'Read R and C from a ringdown' },
    questions: [['Using ω_d in place of ω₀ for C gives 2.0264 μF against 2.0088 μF. Is the error larger or smaller at lower Q?', 'Larger. C = 1/(L(ω_d² + γ²)) and the omitted γ² is a larger fraction of ω₀² as Q falls.']],
    check: { prompt: 'A series RLC circuit with a known inductance rings with a period of 2 ms, and each peak is 1.8 times smaller than the one before. What can you find?', choices: ['R and C, because the period and the decay fix ω_d and γ', 'Only R, because the period says nothing about C', 'Only C, because the decay needs a second measurement'], correct: 0,
      explain: 'The ratio of peaks fixes γ, so R = 2Lγ. The period fixes ω_d, and ω_d² + γ² = 1/(LC) gives C.',
      mistakes: { 1: 'The period fixes ω_d, which together with γ gives ω₀² = 1/(LC), so it does say something about C.', 2: 'The ratio of two successive peaks already fixes the decay rate γ, and R = 2Lγ follows from it.' } },
    source: ocw('second-order equations in circuits')
  },
  {
    id: 'de2-lock-in', title: 'Extract amplitude and phase with orthogonal projections',
    prose: [
      'Over a whole number of periods, cos ωt and sin ωt are orthogonal: the average of their product is 0, and each squared averages to ½. They are a basis for the sinusoids of frequency ω, and a steady signal x = a cos ωt + b sin ωt has the coordinates a and b. Multiplying the signal by each basis function and averaging, then doubling, reads off the coordinates: a = 2⟨x cos ωt⟩ and b = 2⟨x sin ωt⟩.',
      'The amplitude is then √(a² + b²) and the lag is atan2(b, a), the same answer as the complex division. Signals at other frequencies are orthogonal to the pair and average out, so this reads the response at a chosen frequency even in noise, which is how lock-in amplifiers work and the first step toward Fourier methods.'
    ],
    example: { code: run.lockin, observed: '0.48276 0.2069\n0.52523 0.40489\n0.52523 0.40489', label: 'Read amplitude and lag by orthogonal projection' },
    questions: [['Why does the average run over a whole number of periods?', 'Over a fraction of a period the squares of cos and sin do not average to ½ and their product does not average to 0, so the two projections leak into each other.']],
    check: { prompt: 'A steady signal averaged against cos ωt gives 0.30 and against sin ωt gives 0.40 (both already doubled). What are its amplitude and lag?', choices: ['Amplitude 0.50 and lag atan2(0.40, 0.30) = 0.927 rad', 'Amplitude 0.70 and lag 0.927 rad', 'Amplitude 0.50 and lag atan2(0.30, 0.40) = 0.644 rad'], correct: 0,
      explain: 'The two numbers are perpendicular coordinates, so the amplitude is the length √(0.30² + 0.40²) = 0.50, and x = amplitude(cos δ cos ωt + sin δ sin ωt) gives tan δ = 0.40/0.30.',
      mistakes: { 1: 'The two numbers are perpendicular coordinates, so the amplitude is their length 0.50, not their sum.', 2: 'The cosine coordinate is the horizontal one: a = amplitude · cos δ and b = amplitude · sin δ, so tan δ = b/a = 0.40/0.30, not the reverse.' } },
    source: ocw('Fourier coefficients and orthogonality of sinusoids')
  }
]

export const de2Book = {
  chapters: [charChapter, dampingChapter, complexChapter, forcedChapter, resonanceChapter, impulseChapter],
  practice: [overdampedPractice, underdampedPractice, phasorSumPractice, steadyStatePractice, resonancePeakPractice, kickResponsePractice],
  application: rlcRingdownPractice,
  applied
}
