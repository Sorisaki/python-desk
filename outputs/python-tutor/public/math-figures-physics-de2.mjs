// Interactive figures for Mathematics for Physics, tranche D2 (second-order linear equations).
// Each model is a pure exported function so the tests can check it against an independent calculation; each draw turns the
// model into SVG and a text equivalent. The plotting helpers come from the D1 figures file.
import { number, path, line, label, dot, svg, arrow } from './figure-kit.mjs'
import { round, box, frame, curve } from './math-figures-physics-de1.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const sample = (f, from, to, n = 400) => Array.from({ length: n + 1 }, (_, i) => f(from + (to - from) * i / n))

// Round a data range outwards to a tick step of 1, 2 or 5 times a power of ten, so that nothing is clipped.
export function niceAxis(low, high) {
  const span = Math.max(high - low, 1e-9), raw = span / 4, power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map(m => m * power).find(s => s >= raw)
  const lo = Math.floor(low / step) * step, hi = Math.ceil(high / step) * step
  const ticks = []
  for (let t = lo; t <= hi + step / 2; t += step) ticks.push(round(t, 6))
  return { lo, hi, ticks }
}
const rangeOf = (values, include = []) => niceAxis(Math.min(...values, ...include), Math.max(...values, ...include))

// ---------- Two roots, one repeated root, and what the start does ------------------------------------------------------
export const rateOptions = [-0.5, -1, -2, -3, -4]
export function charTrace(i1, i2, v0) {
  const r1 = rateOptions[i1], r2 = rateOptions[i2], repeated = i1 === i2
  const A = repeated ? 1 : (r2 - v0) / (r2 - r1), B = repeated ? v0 - r1 : (v0 - r1) / (r2 - r1)
  const first = t => A * Math.exp(r1 * t), second = repeated ? t => B * t * Math.exp(r1 * t) : t => B * Math.exp(r2 * t)
  return { r1, r2, repeated, b: -(r1 + r2), k: r1 * r2, A, B, determinant: repeated ? 0 : r2 - r1, v0, first, second, x: t => first(t) + second(t) }
}
function charFigure(s) {
  const m = charTrace(s.r1, s.r2, s.v0), T = 8
  const ys = sample(m.x, 0, T, 160).concat(sample(m.first, 0, T, 160), sample(m.second, 0, T, 160))
  const axis = rangeOf(ys, [0, 1]), b = box(340, 230, [0, T], [axis.lo, axis.hi])
  const body = frame(b, [0, 2, 4, 6, 8], axis.ticks, 't (s)', 'x (m)') + curve(b, m.first, 0, T, 'study-rule', 160) + curve(b, m.second, 0, T, 'study-tangent', 160) + curve(b, m.x, 0, T, 'study-curve', 160) + dot(b.tx(0), b.ty(1), 'study-new')
  const forms = m.repeated ? 'x = (' + number(round(m.A, 3)) + ' + ' + number(round(m.B, 3)) + ' t) e^(' + number(m.r1) + ' t)' : 'x = ' + number(round(m.A, 3)) + ' e^(' + number(m.r1) + ' t) + ' + number(round(m.B, 3)) + ' e^(' + number(m.r2) + ' t)'
  return { plot: svg(340, 230, 'The motion x(t) (solid) from x = 1 with speed ' + number(m.v0) + ' m/s, built from two parts (dashed and dotted) for the rates ' + number(m.r1) + ' and ' + number(m.r2), body),
    result: 'The rates ' + number(m.r1) + ' and ' + number(m.r2) + ' per second are the roots of r² + ' + number(m.b) + 'r + ' + number(m.k) + ' = 0, so the equation is x″ + ' + number(m.b) + 'x′ + ' + number(m.k) + 'x = 0. ' +
      (m.repeated ? 'The root is repeated, so the second building block is t e^(rt): with x(0) = 1 and x′(0) = ' + number(m.v0) + ' the motion is ' + forms + '. The determinant of the starting system is 0 for two copies of e^(rt), and the factor t repairs it.'
        : 'With x(0) = 1 and x′(0) = ' + number(m.v0) + ' the motion is ' + forms + '. The determinant r₂ − r₁ = ' + number(m.determinant) + ' of the starting system is not zero, so one set of coordinates A, B fits the start.') +
      ' At t = 2 s the position is ' + number(round(m.x(2), 4)) + ' m.',
    detail: '<p class="small">Solid: the whole motion. Dashed and dotted: its two building blocks A·e^(r₁t) and B·e^(r₂t), or A·e^(rt) and B·t·e^(rt) when the two rates are equal. The dot marks the start x = 1. A positive v₀ is a push away from the centre, and a negative one a push toward it, which can send the motion through zero once.</p>' }
}

// ---------- Over-, critical and underdamped motion from rest at x = 1 -------------------------------------------------
export const zetaOptions = [0.1, 0.3, 0.7, 1, 1.5, 3]
export function dampingTrace(zi, w0) {
  const zeta = zetaOptions[zi], gamma = zeta * w0, d = gamma * gamma - w0 * w0
  const kind = Math.abs(d) < 1e-12 ? 'critical' : d > 0 ? 'over' : 'under'
  let x, wd = null
  if (kind === 'under') { wd = Math.sqrt(-d); x = t => Math.exp(-gamma * t) * (Math.cos(wd * t) + gamma / wd * Math.sin(wd * t)) }
  else if (kind === 'over') { const s = Math.sqrt(d), r1 = -gamma + s, r2 = -gamma - s; x = t => (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1) }
  else x = t => Math.exp(-gamma * t) * (1 + gamma * t)
  let settle = 0
  for (let i = 0; i <= 12000; i++) { const t = i * 0.01; if (Math.abs(x(t)) > 0.02) settle = t }
  return { zeta, w0, gamma, kind, wd, Q: w0 / (2 * gamma), settle, x, envelope: t => Math.exp(-gamma * t), logDecrement: wd === null ? null : gamma * 2 * Math.PI / wd }
}
function dampingFigure(s) {
  const m = dampingTrace(s.zeta, s.w0), T = Math.min(120, Math.max(4, 2 * Math.ceil(0.8 * m.settle + 1))), b = box(340, 230, [0, T], [-1, 1])
  const marks = Array.from({ length: 5 }, (_, i) => round(T * i / 4, 2))
  const body = frame(b, marks, [-1, -0.5, 0, 0.5, 1], 't (s)', 'x / x₀') + line(b.tx(0), b.ty(0.02), b.tx(T), b.ty(0.02), 'study-grid') + line(b.tx(0), b.ty(-0.02), b.tx(T), b.ty(-0.02), 'study-grid') +
    (m.kind === 'under' ? curve(b, m.envelope, 0, T, 'study-tangent', 200) + curve(b, t => -m.envelope(t), 0, T, 'study-tangent', 200) : '') + curve(b, m.x, 0, T, 'study-curve', 300) + line(b.tx(m.settle), b.ty(-0.2), b.tx(m.settle), b.ty(0.2), 'study-new')
  return { plot: svg(340, 230, 'Position against time for a ' + m.kind + 'damped oscillator with ω₀ = ' + number(m.w0) + ' and damping ratio ' + number(m.zeta) + ', released from rest at x = 1', body),
    result: 'With ω₀ = ' + number(m.w0) + ' s⁻¹ and γ = ' + number(round(m.gamma, 3)) + ' s⁻¹ (ratio γ/ω₀ = ' + number(m.zeta) + ') the motion is ' + m.kind + 'damped, and ' +
      (m.kind === 'under' ? 'it rings at ω_d = ' + number(round(m.wd, 3)) + ' rad/s inside the envelope e^(−γt), with Q = ' + number(round(m.Q, 2)) + ' and a log decrement of ' + number(round(m.logDecrement, 3)) + ' between successive peaks. '
        : m.kind === 'critical' ? 'it is the double root x = (1 + γt)e^(−γt), which never crosses zero. ' : 'it is a sum of two decaying exponentials and never crosses zero. ') +
      'The motion stays within 2% of rest after ' + number(round(m.settle, 2)) + ' s.',
    detail: '<p class="small">Solid: x(t) from x(0) = 1 at rest. Dotted lines: ±2%, the band that defines the settling time (marked by the short vertical bar). Dashed: the envelope ±e^(−γt) when the motion rings. A damping ratio slightly below 1 settles sooner than exactly critical, at the price of a small overshoot.</p>' }
}

// ---------- Add two sinusoids of one frequency as two arrows ----------------------------------------------------------
export function phasorSum(A1, A2, dphi, wt) {
  const re = A1 + A2 * Math.cos(dphi), im = A2 * Math.sin(dphi)
  return { re, im, amplitude: Math.hypot(re, im), phase: Math.atan2(im, re), plain: A1 + A2, quadrature: Math.hypot(A1, A2),
    x: wt => re * Math.cos(wt) - im * Math.sin(wt), first: wt => A1 * Math.cos(wt), second: wt => A2 * Math.cos(wt + dphi), A1, A2, dphi, wt }
}
function phasorFigure(s) {
  const m = phasorSum(s.A1, s.A2, s.dphi, s.wt), scale = 13, o = [92, 108]
  const at = (r, th, from = o) => [from[0] + scale * r * Math.cos(th), from[1] - scale * r * Math.sin(th)]
  const tip1 = at(m.A1, m.wt), tip2 = at(m.A2, m.wt + m.dphi, tip1), tipSum = at(m.amplitude, m.wt + m.phase)
  const b = box(380, 216, [0, 2 * Math.PI], [-6.4, 6.4], { l: 214, r: 10, t: 14, b: 30 })
  let body = line(o[0] - 84, o[1], o[0] + 84, o[1], 'study-axis') + line(o[0], o[1] - 84, o[0], o[1] + 84, 'study-axis') +
    arrow(o, tip1, 'study-first') + arrow(tip1, tip2, 'study-second') + arrow(o, tipSum, 'study-scaled') + line(tipSum[0], tipSum[1], tipSum[0], o[1], 'study-grid') + dot(tipSum[0], o[1], 'study-dot', 3)
  body += frame(b, [0, 2, 4, 6], [-6, -3, 0, 3, 6], 'ωt (rad)', 'x') + curve(b, m.first, 0, 2 * Math.PI, 'study-rule', 120) + curve(b, m.second, 0, 2 * Math.PI, 'study-tangent', 120) + curve(b, m.x, 0, 2 * Math.PI, 'study-curve', 120) + dot(b.tx(m.wt), b.ty(m.x(m.wt)), 'study-new', 4)
  return { plot: svg(380, 216, 'Two arrows of lengths ' + number(m.A1) + ' and ' + number(m.A2) + ' with an angle of ' + number(m.dphi) + ' radians between them, turning together, and the waveforms of each and of their sum', body),
    result: 'The first sinusoid has amplitude ' + number(m.A1) + ' and the second ' + number(m.A2) + ', ' + number(m.dphi) + ' rad ahead. Adding the arrows gives the complex amplitude ' + number(round(m.re, 3)) + ' + ' + number(round(m.im, 3)) + 'i, of length ' + number(round(m.amplitude, 3)) + ' at angle ' + number(round(m.phase, 3)) + ' rad, so the sum is ' +
      number(round(m.amplitude, 3)) + ' cos(ωt + ' + number(round(m.phase, 3)) + '). At ωt = ' + number(m.wt) + ' its value is ' + number(round(m.x(m.wt), 3)) + '. Adding the amplitudes would give ' + number(round(m.plain, 3)) + ' and adding them in quadrature ' + number(round(m.quadrature, 3)) + ': both are right only for angles of 0 and π/2.',
    detail: '<p class="small">Left: the two arrows placed head to tail and their sum from the origin; the sum’s shadow on the horizontal axis is the value of the signal. Right: the two sinusoids (dashed, dotted) and their sum (solid). All three arrows turn together, so the shape of the picture never changes, only its orientation.</p>' }
}

// ---------- A forced oscillator: transient plus steady state ---------------------------------------------------------
export const gammaOptions = [0.1, 0.25, 0.5, 1]
const FORCED_W0 = 2
export function forcedTrace(gi, w) {
  const gamma = gammaOptions[gi], w0 = FORCED_W0, den = (w0 * w0 - w * w) ** 2 + 4 * gamma * gamma * w * w
  const amplitude = 1 / Math.sqrt(den), lag = Math.atan2(2 * gamma * w, w0 * w0 - w * w), wd = Math.sqrt(w0 * w0 - gamma * gamma)
  const steady = t => amplitude * Math.cos(w * t - lag)
  const h0 = -amplitude * Math.cos(lag), hv = -amplitude * w * Math.sin(lag)
  const total = t => steady(t) + Math.exp(-gamma * t) * (h0 * Math.cos(wd * t) + (hv + gamma * h0) / wd * Math.sin(wd * t))
  return { gamma, w0, w, amplitude, lag, wd, steady, total, transientAt: t => Math.exp(-gamma * t) }
}
function forcedFigure(s) {
  const m = forcedTrace(s.gamma, s.w), T = 30, ys = sample(m.total, 0, T, 600)
  const axis = rangeOf(ys, [0]), b = box(340, 230, [0, T], [axis.lo, axis.hi])
  const body = frame(b, [0, 10, 20, 30], axis.ticks, 't (s)', 'x (m)') + curve(b, m.steady, 0, T, 'study-tangent', 600) + curve(b, m.total, 0, T, 'study-curve', 600)
  const left = m.transientAt(T)
  return { plot: svg(340, 230, 'Position against time for an oscillator with ω₀ = 2, damping ' + number(m.gamma) + ' and drive frequency ' + number(m.w) + ', started at rest, with the steady-state motion dashed', body),
    result: 'With γ = ' + number(m.gamma) + ' s⁻¹ and a drive of F = 1 at ω = ' + number(m.w) + ' rad/s the steady motion has amplitude ' + number(round(m.amplitude, 4)) + ' and lags the drive by ' + number(round(m.lag * 180 / Math.PI, 1)) + '° (' + number(round(m.lag, 3)) + ' rad). ' +
      'The start-up transient rings at ω_d = ' + number(round(m.wd, 3)) + ' rad/s and is multiplied by e^(−γt), which is ' + number(round(left, 4)) + ' at t = ' + T + ' s' + (left > 0.05 ? ', so it is still visible at the end of the plot.' : ', so only the steady motion is left at the end of the plot.'),
    detail: '<p class="small">Solid: the whole motion from rest. Dashed: the steady-state motion Re(Ĉe^(iωt)). The two start apart and merge as the free part dies. Near ω = ω₀ with small damping the beating between the two frequencies ω and ω_d is easy to see before the transient fades.</p>' }
}

// ---------- Amplitude and phase curves, with the three frequencies marked -------------------------------------------
export const resonanceGammas = [0.05, 0.1, 0.2, 0.4, 0.8, 1.2]
export const resonanceAmplitude = (w, gamma, w0 = 2) => 1 / Math.sqrt((w0 * w0 - w * w) ** 2 + 4 * gamma * gamma * w * w)
export const resonanceLag = (w, gamma, w0 = 2) => Math.atan2(2 * gamma * w, w0 * w0 - w * w)
export function resonanceCurve(gi, w) {
  const gamma = resonanceGammas[gi], w0 = 2
  const wr = Math.sqrt(w0 * w0 - 2 * gamma * gamma), peak = 1 / (2 * gamma * Math.sqrt(w0 * w0 - gamma * gamma)), half = peak / Math.SQRT2
  let low = null, high = null
  for (let i = 0; i <= 4000; i++) { const x = i * 0.001; if (resonanceAmplitude(x, gamma) >= half) { if (low === null) low = x; high = x } }
  return { gamma, w0, w, wr, peak, wd: Math.sqrt(w0 * w0 - gamma * gamma), Q: w0 / (2 * gamma), low, high, bandwidth: high - low, amplitude: resonanceAmplitude(w, gamma), lag: resonanceLag(w, gamma) }
}
function resonanceFigure(s) {
  const m = resonanceCurve(s.gamma, s.w), yAxis = niceAxis(0, m.peak * 1.05), top = yAxis.hi
  const a = box(340, 150, [0, 4], [0, top], { l: 46, r: 12, t: 12, b: 22 }), p = box(340, 130, [0, 4], [0, 180], { l: 46, r: 12, t: 8, b: 28 })
  const curveA = curve(a, w => resonanceAmplitude(w, m.gamma), 0, 4, 'study-curve', 400)
  let body = frame(a, [0, 1, 2, 3, 4], yAxis.ticks, '', 'amplitude') + line(a.tx(m.low), a.ty(m.peak / Math.SQRT2), a.tx(m.high), a.ty(m.peak / Math.SQRT2), 'study-rule') + line(a.tx(2), a.ty(0), a.tx(2), a.ty(top), 'study-grid') + curveA + dot(a.tx(m.wr), a.ty(m.peak), 'study-dot', 3.5) + dot(a.tx(m.w), a.ty(m.amplitude), 'study-new', 4.5)
  body += '<g transform="translate(0,150)">' + frame(p, [0, 1, 2, 3, 4], [0, 90, 180], 'ω (rad/s)', 'lag (°)') + line(p.tx(2), p.ty(0), p.tx(2), p.ty(180), 'study-grid') + curve(p, w => resonanceLag(w, m.gamma) * 180 / Math.PI, 0, 4, 'study-curve', 400) + dot(p.tx(m.w), p.ty(m.lag * 180 / Math.PI), 'study-new', 4.5) + '</g>'
  return { plot: svg(340, 280, 'Steady amplitude and phase lag against drive frequency for ω₀ = 2 and damping ' + number(m.gamma) + ', with the current drive frequency marked', body),
    result: 'With γ = ' + number(m.gamma) + ' s⁻¹ the quality factor is Q = ' + number(round(m.Q, 2)) + '. The amplitude peaks at ω_r = ' + number(round(m.wr, 4)) + ' rad/s, a little below ω₀ = 2 and the ringing frequency ' + number(round(m.wd, 4)) + ', with height ' + number(round(m.peak, 4)) + '. The half-power band runs from ' + number(round(m.low, 3)) + ' to ' + number(round(m.high, 3)) + ' rad/s, a width of ' + number(round(m.bandwidth, 3)) + ' against 2γ = ' + number(round(2 * m.gamma, 3)) + '. ' +
      'At the drive frequency ω = ' + number(m.w) + ' rad/s the amplitude is ' + number(round(m.amplitude, 4)) + ' and the lag ' + number(round(m.lag * 180 / Math.PI, 1)) + '°, which is exactly 90° only at ω₀.',
    detail: '<p class="small">Top: steady amplitude for a unit force (the dot is the peak, the horizontal bar the half-power band, the vertical line ω₀). Bottom: phase lag, always 90° at ω₀ and swinging faster for smaller γ. The larger dots mark the drive frequency you chose. When γ is large enough that 2γ² approaches ω₀² the peak merges into the low-frequency plateau.</p>' }
}

// ---------- Two kicks make two shifted copies of the impulse response ------------------------------------------------
export const impulseGammas = [0.1, 0.3, 0.6, 1]
export function impulseTrace(gi, s2, q2) {
  const gamma = impulseGammas[gi], w0 = 2, wd = Math.sqrt(w0 * w0 - gamma * gamma)
  const h = t => t > 0 ? Math.exp(-gamma * t) * Math.sin(wd * t) / wd : 0
  const kicks = [[1, 1], [s2, q2]], response = ([s, q]) => t => q * h(t - s)
  const total = t => kicks.reduce((sum, kick) => sum + response(kick)(t), 0)
  let peak = 0, peakTime = 0
  for (let i = 0; i <= 1400; i++) { const t = i * 0.01; if (Math.abs(total(t)) > peak) { peak = Math.abs(total(t)); peakTime = t } }
  return { gamma, w0, wd, h, kicks, response, total, peak, peakTime }
}
function impulseFigure(s) {
  const m = impulseTrace(s.gamma, s.s2, s.q2), T = 14, ys = sample(m.total, 0, T, 700).concat(sample(m.response(m.kicks[0]), 0, T, 300), sample(m.response(m.kicks[1]), 0, T, 300))
  const axis = rangeOf(ys, [0]), b = box(340, 230, [0, T], [axis.lo, axis.hi])
  const body = frame(b, [0, 2, 4, 6, 8, 10, 12, 14], axis.ticks, 't (s)', 'x (m)') + curve(b, m.response(m.kicks[0]), 0, T, 'study-rule', 700) + curve(b, m.response(m.kicks[1]), 0, T, 'study-tangent', 700) + curve(b, m.total, 0, T, 'study-curve', 700) +
    m.kicks.map(([t, q]) => line(b.tx(t), b.ty(0), b.tx(t), b.ty(0) + (q >= 0 ? -12 : 12), 'study-new')).join('')
  return { plot: svg(340, 230, 'Response to a kick of strength 1 at 1 s and a kick of strength ' + number(m.kicks[1][1]) + ' at ' + number(m.kicks[1][0]) + ' s for damping ' + number(m.gamma) + ': each kick alone (dashed, dotted) and their sum (solid)', body),
    result: 'The first kick, of strength 1 at t = 1 s, rings as h(t − 1) with h(t) = e^(−γt) sin(ω_d t)/ω_d, ω_d = ' + number(round(m.wd, 3)) + ' rad/s. The second, of strength ' + number(m.kicks[1][1]) + ' at t = ' + number(m.kicks[1][0]) + ' s, adds its own shifted copy, and nothing before it happens. ' +
      'The sum reaches its largest size ' + number(round(m.peak, 4)) + ' m at t = ' + number(round(m.peakTime, 2)) + ' s. Responses add because the equation is linear, and shift because it does not change with time.',
    detail: '<p class="small">Short bars on the axis mark the kicks, up for positive strength and down for negative. Dashed and dotted: the response to each kick alone. Solid: their sum, which is also the convolution of the force with h. A second kick that arrives half a ringing period after the first and has the opposite sign reinforces it; one that arrives in step with it and has the same sign does too.</p>' }
}

const RATE_NAMES = rateOptions.map(r => number(r) + ' s⁻¹')
export const de2Figures = {
  deCharRoots: { title: 'Two exponentials, or one and its t-multiple, from the roots', prompt: 'Pick two rates and a starting speed. Before choosing equal rates, predict what the second building block must be and which determinant becomes zero.',
    controls: [choice('r1', 'First root r₁', RATE_NAMES, 1), choice('r2', 'Second root r₂', RATE_NAMES, 2), slider('v0', 'Starting speed x′(0), m/s', -3, 3, 0, 0.5)],
    draw: charFigure, key: 'Solid: the motion from x = 1. Dashed and dotted: the two building blocks. Equal roots replace the second exponential by t times the first.',
    places: { lesson: ['de-char-eq'], parts: ['two-roots-and-a-start'] } },
  deDampingCases: { title: 'Over-, critical and underdamped motion', prompt: 'Change the damping ratio. Before moving it, predict which setting settles into the ±2% band fastest, and which never crosses zero.',
    controls: [choice('zeta', 'Damping ratio γ/ω₀', zetaOptions.map(String), 2), slider('w0', 'Natural frequency ω₀, rad/s', 1, 4, 3, 0.5)],
    draw: dampingFigure, key: 'The solid curve is x(t) from rest at x = 1. The dotted band is ±2%. The dashed envelope appears when the motion rings.',
    places: { lesson: ['de-damping'], parts: ['settling-and-ringing'] } },
  dePhasorSum: { title: 'Add two sinusoids by adding two arrows', prompt: 'Change the angle between the arrows. Before moving it, predict the angle at which the sum is largest, and the angle at which it equals the quadrature value.',
    controls: [slider('A1', 'First amplitude', 1, 3, 3, 1), slider('A2', 'Second amplitude', 0, 3, 2, 1), slider('dphi', 'Angle between them, rad', 0, 3.2, 1.2, 0.4), slider('wt', 'Time ωt, rad', 0, 6, 0.5, 0.5)],
    draw: phasorFigure, key: 'Left: two arrows head to tail and their sum; its shadow on the horizontal axis is the signal. Right: both sinusoids (dashed, dotted) and their sum (solid).',
    places: { lesson: ['de-complex-exp'], parts: ['amplitude-and-phase'] } },
  deForcedMotion: { title: 'A driven oscillator: start-up, then steady state', prompt: 'Change the damping and the drive frequency. Before moving them, predict how long the transient lasts and where the steady curve is largest.',
    controls: [choice('gamma', 'Damping γ, s⁻¹', gammaOptions.map(String), 1), slider('w', 'Drive frequency ω, rad/s', 0.5, 4, 1.5, 0.25)],
    draw: forcedFigure, key: 'Solid: the whole motion from rest. Dashed: the steady-state motion. The difference is the transient, which decays as e^(−γt).',
    places: { lesson: ['de-forced'], parts: ['particular-and-free'] } },
  deResonanceCurves: { title: 'Amplitude and phase against drive frequency', prompt: 'Choose a damping. Before choosing, predict the height of the peak and the width of the band, then move the drive frequency to the peak.',
    controls: [choice('gamma', 'Damping γ, s⁻¹', resonanceGammas.map(String), 2), slider('w', 'Drive frequency ω, rad/s', 0.25, 4, 1.5, 0.05)],
    draw: resonanceFigure, key: 'Top: steady amplitude, with the peak dot, the half-power band and ω₀. Bottom: the phase lag, 90° at ω₀. The larger dots mark the chosen drive frequency.',
    places: { lesson: ['de-resonance'], parts: ['peak-and-width'] } },
  deKickResponse: { title: 'Responses to kicks add and shift', prompt: 'Place a second kick. Before placing it, predict whether it will cancel or reinforce the ringing of the first, and which delays make each happen.',
    controls: [choice('gamma', 'Damping γ, s⁻¹', impulseGammas.map(String), 1), slider('s2', 'Second kick time, s', 1.5, 8, 3, 0.5), slider('q2', 'Second kick strength', -2, 2, -0.5, 0.5)],
    draw: impulseFigure, key: 'Dashed and dotted: the response to each kick alone. Solid: their sum, which is also the convolution of the force with the impulse response.',
    places: { lesson: ['de-impulse'], parts: ['kicks-and-convolution'] } }
}
