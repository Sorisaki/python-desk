// Interactive figures for Mathematics for Physics, tranche D2 (second-order linear equations).
// Each model is a pure exported function so the tests can check it against an independent calculation; each draw turns the
// model into SVG and a text equivalent. The plotting helpers come from the D1 figures file.
import { number, path, line, label, dot, svg, arrow } from './figure-kit.mjs'
import { lastEntry, modalPlane, plates, rootPanel, settlingPlot } from './study-planes.mjs'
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
  const v = repeated ? t => (B + r1 * (1 + B * t)) * Math.exp(r1 * t)
    : t => r1 * first(t) + r2 * second(t)
  return { r1, r2, repeated, v, b: -(r1 + r2), k: r1 * r2, A, B, determinant: repeated ? 0 : r2 - r1, v0, first, second, x: t => first(t) + second(t) }
}
function charFigure(s) {
  const m = charTrace(s.r1, s.r2, s.v0), T = 8
  const ys = sample(m.x, 0, T, 160).concat(sample(m.first, 0, T, 160), sample(m.second, 0, T, 160))
  const axis = rangeOf(ys, [0, 1]), b = box(320, 242, [0, T], [axis.lo, axis.hi], { l: 40, r: 16, t: 32, b: 36 })
  const t = s.time ?? 0
  const body = frame(b, [0, 2, 4, 6, 8], axis.ticks, 't (s)', 'x (m)') +
    curve(b, m.first, 0, T, 'study-tangent', 160) + curve(b, m.second, 0, T, 'mode-guide', 160) +
    curve(b, m.x, 0, T, 'study-curve', 160) +
    line(b.tx(t), b.ty(axis.lo), b.tx(t), b.ty(axis.hi), 'study-leg') +
    dot(b.tx(t), b.ty(m.x(t)), 'plate-marker', 5)
  const plane = modalPlane(m, t)
  const signedB = (m.B < 0 ? ' − ' : ' + ') + number(Math.abs(m.B))
  const forms = m.repeated ? 'x = (' + number(m.A) + signedB + ' t) e^(' + number(m.r1) + ' t)' : 'x = ' + number(round(m.A, 3)) + ' e^(' + number(m.r1) + ' t)' + signedB + ' e^(' + number(m.r2) + ' t)'
  const start = 'With x(0) = 1 m and v(0) = ' + number(s.v0) + ' m/s, ' + forms + '.'
  const result = `At ${number(t)} s the cart is at ${round(m.x(t), 4)} m with velocity ${round(m.v(t), 4)} m/s. ${start}`
  const graph = svg(b.w, b.h, 'The two terms of the motion and their sum from 0 to 8 seconds. ' + result, body)
  const detail = `<p>The roots ${number(m.r1)} and ${number(m.r2)} per second give x″ + ${number(m.b)}x′ + ${number(m.k)}x = 0. ${plane.text}</p>
    <details class="study-disclosure"><summary>Why does the determinant vanish?</summary>
    <p>At release the two exponentials give columns (1, r₁) and (1, r₂). Their determinant W(0) = r₂ − r₁ is ${number(m.determinant)}. Choose equal rates and the two arrows lie along a single line. Replace one exponential by t times itself and the second column becomes (0, 1), giving the new pair W(0) = 1.</p>
    <p>In 1882 Thomas Muir named these determinants Wronskians after Józef Hoëné Wroński, who used them in his work on series.</p>
    <a href="https://mathshistory.st-andrews.ac.uk/Biographies/Wronski/">MacTutor · Józef Hoëné Wroński</a></details>`
  return { plot: plates(graph, plane.plot), result, detail }
}

// ---------- Over-, critical and underdamped motion from rest at x = 1 -------------------------------------------------
// Keep existing model indices stable. The selector orders the added lesson cases by ratio.
export const zetaOptions = [0.1, 0.3, 0.7, 1, 1.5, 3, 0.2, 0.5, 0.8, 0.6]
const ratios = [...zetaOptions].sort((a, b) => a - b)
export function dampingTrace(zi, w0) {
  return dampedMotion(zetaOptions[zi], w0, 0.02)
}
function dampedMotion(zeta, w0, tol) {
  const gamma = zeta * w0, d = gamma * gamma - w0 * w0
  const kind = Math.abs(d) < 1e-12 ? 'critical' : d > 0 ? 'over' : 'under'
  let x, wd = null
  if (kind === 'under') { wd = Math.sqrt(-d); x = t => Math.exp(-gamma * t) * (Math.cos(wd * t) + gamma / wd * Math.sin(wd * t)) }
  else if (kind === 'over') { const s = Math.sqrt(d), r1 = -gamma + s, r2 = -gamma - s; x = t => (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1) }
  else x = t => Math.exp(-gamma * t) * (1 + gamma * t)
  const settle = lastEntry(x, gamma, w0, tol)
  return { zeta, w0, gamma, kind, wd, Q: w0 / (2 * gamma), settle, x,
    envelope: wd ? t => w0 / wd * Math.exp(-gamma * t) : null,
    logDecrement: wd === null ? null : gamma * 2 * Math.PI / wd }
}
// Match the 21 ratios in the lesson's best-damping experiment. Each time
// is the last boundary crossing, not the previous sample on the 5 ms grid.
export function compareDampers(w0, tol) {
  const cases = Array.from({ length: 21 }, (_, i) => dampedMotion((10 + i) / 30, w0, tol))
  const best = cases.reduce((a, b) => a.settle < b.settle ? a : b)
  return { cases, best, critical: cases.at(-1) }
}

function settlingComparison(m, tol) {
  const { cases, best, critical } = compareDampers(m.w0, tol)
  const top = Math.ceil(Math.max(...cases.map(d => d.settle)))
  const X = z => 33 + 360 * (z - 1 / 3), Y = t => 137 - 100 * t / top
  const ticks = [0, top / 2, top].map(t =>
    label(25, Y(t) + 4, number(t), 'end') + line(33, Y(t), 273, Y(t), 'study-grid')).join('')
  const axis = [1 / 3, 0.5, 2 / 3, 5 / 6, 1].map(z =>
    line(X(z), 137, X(z), 142, 'study-axis') + label(X(z), 157, number(z))).join('')
  const marks = cases.map(d => {
    const x = X(d.zeta), y = Y(d.settle)
    return (d === best ? dot(x, y, 'root-ring', 7) : '') +
      (d.zeta === m.zeta ? dot(x, y, 'plate-ghost', 4) : dot(x, y, 'study-dot', 3))
  }).join('')
  const summary = 'Among 21 ratios the fastest is ' + round(best.zeta, 3) + ' (γ = ' + round(best.gamma, 3) +
    ' s⁻¹). It settles in ' + best.settle.toFixed(3) + ' s. Critical damping takes ' + critical.settle.toFixed(3) + ' s.'
  const picture = svg(300, 190, summary, label(150, 18, 'Settling time (s) · 21 dampers', 'middle', 'plate-title') +
    ticks + axis + line(33, 37, 33, 137, 'study-axis') + line(33, 137, 273, 137, 'study-axis') +
    line(273, 37, 273, 137, 'study-tangent') + marks + label(150, 180, 'Damping ratio γ / ω₀'))
  const rows = cases.map(d => '<tr><td>' + round(d.zeta, 3) + '</td><td>' + round(d.gamma, 3) +
    '</td><td>' + d.settle.toFixed(3) + '</td></tr>').join('')
  return { picture, summary, table: '<details class="study-disclosure"><summary>Read the 21 times</summary>' +
    '<table><caption>Release from rest, ±' + tol * 100 + '% band</caption><thead><tr><th>γ / ω₀</th><th>γ (s⁻¹)</th><th>Time (s)</th></tr></thead><tbody>' +
    rows + '</tbody></table></details>' }
}

const bands = [10, 5, 2, 1, 0.5, 0.1, 0.001]
function dampingFigure(s) {
  const percent = bands[s.band ?? 2], tol = percent / 100
  const m = dampedMotion(ratios[s.zeta], s.w0, tol)
  const roots = rootPanel(m.gamma, m.w0), comparison = settlingComparison(m, tol)
  const description = m.wd ? 'It rings at ' + number(m.wd) + ' rad/s. The log decrement is ' + number(m.logDecrement) + '.'
    : m.kind === 'critical' ? 'The repeated root gives x = (1 + γt)e^(−γt).' : 'The slower exponential controls the tail.'
  return { plot: plates(settlingPlot(m, Math.ceil(m.settle * 1.35), tol), roots.plot) + comparison.picture,
    result: `At ω₀ = ${number(m.w0)} rad/s and γ = ${number(m.gamma)} s⁻¹ the motion is ${m.kind === 'critical' ? 'critically ' : m.kind}damped. Q = ${round(m.Q, 3)}. ${description} It stays within ${percent}% of rest after ${m.settle.toFixed(3)} s. ${comparison.summary}`,
    detail: '<p>' + roots.text + ' On the complex plane both coordinates are divided by ω₀. A dot inside a ring marks a double root.</p>' +
      '<p>On the time comparison the large ring marks the fastest sample. The dashed line marks critical damping. A hollow point marks your ratio if it falls on the grid. The time jumps when another swing escapes the band.</p>' + comparison.table }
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
  deTrialRate: { title: 'Which exponential makes all three terms cancel?',
    prompt: 'Try −3 and −2 for the cart in oil. Predict the sign of the sum before moving the marker.',
    controls: [choice('family', 'Polynomial p(r)', ['r² + 3r + 2', 'r² + 4r + 4', 'r² + 2r + 2']), slider('rate', 'Trial rate r (s⁻¹)', -3, 0, -3, 0.25)],
    draw: trialFigure, key: 'Read the height of the dot as the signed sum. Negative terms extend left and positive terms right.',
    places: { lesson: [], parts: ['de-char-eq-model'] } },
  deMergingModes: { title: 'Where does the second solution go?',
    prompt: 'Bring the roots −2 ± ε together. Predict which grows faster, the individual terms or the motion they produce.',
    controls: [choice('gap', 'Half gap ε', ['0.5', '0.05', '0.005']), slider('time', 'Time (s)', 0, 3, 1, 0.1)],
    draw: mergingFigure, key: 'The scale for the two terms grows with their coefficients. The sum stays on a fixed scale. Its dashed reference is (1 + 2t)e⁻²ᵗ.',
    places: { lesson: [], parts: ['repeated-roots'] } },
  deCharRoots: { title: 'Two exponentials, or one and its t-multiple, from the roots', prompt: 'Pick two rates and a starting speed. Before choosing equal rates, predict what the second building block must be and which determinant becomes zero.',
    controls: [choice('r1', 'First root r₁', RATE_NAMES, 1), choice('r2', 'Second root r₂', RATE_NAMES, 2), slider('v0', 'Starting velocity (m/s)', -3, 3, 0, 0.5), slider('time', 'Time (s)', 0, 4, 0)],
    draw: charFigure, key: 'Both dots mark the same instant. The dashed and dotted curves add to the solid motion. Match each exponential to its line of slope r in the state plane.',
    places: { lesson: ['de-char-eq'], parts: ['two-roots-and-a-start'] } },
  deDampingCases: { title: 'Over-, critical and underdamped motion', prompt: 'Release the mass from rest. Which ratio settles fastest in the ±2% band? Predict where the fastest point will move if you narrow the band.',
    controls: [choice('zeta', 'Damping ratio γ/ω₀', ratios.map(String), ratios.indexOf(0.8)), slider('w0', 'Natural frequency ω₀, rad/s', 1, 5, 3, 0.5),
      choice('band', 'Settling band', bands.map(b => '±' + b + '%'), 2)],
    draw: dampingFigure, key: 'The dot marks final entry even when the band is thinner than a pixel. Dashed curves bound the oscillations. The lesson’s programs report the last sample outside, up to one time step earlier.',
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

// Euler's substitution and the limit of two nearly coincident modes (R10-11).
const polynomials = [[3, 2], [4, 4], [2, 2]]
function trialFigure({ family, rate }) {
  const [b, k] = polynomials[family]
  const p = r => r ** 2 + b * r + k
  const f = box(288, 220, [-3.5, 0.5], [-1, 8], { l: 31, r: 15, t: 37, b: 33 })
  const graph = label(144, 17, 'Euler’s polynomial · 1739', 'middle', 'plate-title') +
    frame(f, [-3, -2, -1, 0], [0, 2, 4, 6, 8], 'r', '') +
    line(f.tx(-3.5), f.ty(0), f.tx(0.5), f.ty(0), 'study-axis') +
    curve(f, p, -3.5, 0.5, 'study-curve') +
    line(f.tx(rate), f.ty(0), f.tx(rate), f.ty(p(rate)), 'study-tangent') +
    dot(f.tx(rate), f.ty(p(rate)), 'plate-marker', 5)
  // A quarter-step trial can give sixteenths. Keep every digit in the sum.
  const exact = n => String(n).replace('-', '−')
  const terms = [rate ** 2, b * rate, k, p(rate)]
  const names = ['r²', b + 'r', String(k), 'p(r)']
  const bars = label(144, 17, 'Terms at t = 0', 'middle', 'plate-title') + line(154, 32, 154, 190, 'study-axis') +
    terms.map((n, i) => {
      const y = 52 + i * 39
      return label(38, y + 4, names[i], 'end') +
        `<rect x="${154 + Math.min(n, 0) * 8}" y="${y - 6}" width="${8 * Math.abs(n)}" height="12" class="${i === 3 ? 'study-dot' : n < 0 ? 'plate-alternate' : 'plate-primary'}"/>` +
        label(278, y + 4, exact(n), 'end')
    }).join('')
  const result = `At r = ${number(rate)}, the terms ${terms.slice(0, 3).map(exact).join(', ')} sum to ${exact(p(rate))}. ` +
    (p(rate) === 0 ? 'They cancel at every time. This exponential is a solution.' : 'The exponential never vanishes, so this trial fails.')
  return { plot: plates(svg(288, 220, 'p(r) = r² + ' + b + 'r + ' + k + ' with the trial rate marked.', graph),
    svg(288, 220, result, bars)), result,
    detail: '<p>Substitute e<sup>rt</sup> into the equation. The residual is p(r)e<sup>rt</sup>. ' +
      ['The curve crosses zero twice.', 'The curve just touches zero. The root is repeated.', 'The curve stays above zero. Neither root is real.'][family] +
      '</p><details class="study-disclosure"><summary>Euler’s letter to Basel</summary><p>In 1739 Euler wrote to his former teacher Johann Bernoulli about turning a differential equation into a polynomial. Each differentiation of an exponential contributes one more factor of the rate. A double root forced him to ask where a second solution could come from.</p><a href="https://mathshistory.st-andrews.ac.uk/Miscellaneous/messages/09-15/">MacTutor · 15 September 1739</a></details>' }
}

export function mergingModes(epsilon) {
  const A = 0.5 + 1 / epsilon, B = 1 - A
  const first = t => A * Math.exp((-2 + epsilon) * t)
  const second = t => B * Math.exp((-2 - epsilon) * t)
  return { A, B, first, second, sum: t => first(t) + second(t), limit: t => (1 + 2 * t) * Math.exp(-2 * t) }
}

function mergingFigure({ gap, time }) {
  const epsilon = [0.5, 0.05, 0.005][gap], m = mergingModes(epsilon)
  const panel = (title, bounds, ticks, curves) => {
    const f = box(285, 194, [0, 3], bounds, { l: 45, r: 16, t: 40, b: 36 })
    return svg(285, 194, title, label(142, 18, title, 'middle', 'plate-title') +
      frame(f, [0, 1, 2, 3], ticks, 't (s)', '') +
      line(f.tx(time), 40, f.tx(time), 158, 'study-leg') +
      curves.map(([fn, cls]) => curve(f, fn, 0, 3, cls) + dot(f.tx(time), f.ty(fn(time)), 'plate-marker', 4)).join(''))
  }
  const scale = Math.ceil(m.A)
  const terms = panel('Opposing terms (m)', [-scale, scale], [-scale, 0, scale], [[m.first, 'study-tangent'], [m.second, 'mode-guide']])
  const sum = panel('Sum and limit (m)', [0, 1], [0, 0.5, 1], [[m.sum, 'study-curve'], [m.limit, 'study-tangent']])
  const result = `At ε = ${epsilon}, A = ${m.A} and B = ${number(m.B)}. At ${number(time)} s the terms ${m.first(time).toFixed(6)} m and ${m.second(time).toFixed(6)} m add to ${m.sum(time).toFixed(6)} m. The double root gives ${m.limit(time).toFixed(6)} m.`
  const straight = panel('After removing the decay', [0, 7], [0, 1, 3, 5, 7], [[t => 1 + 2 * t, 'study-curve']])
  return { plot: plates(terms, sum), result,
    detail: '<details class="study-disclosure"><summary>Why does a straight line survive?</summary>' +
      '<p>At the double root put x = e<sup>−2t</sup>u. The terms in u and u′ cancel, leaving u″ = 0. With x(0) = 1 and x′(0) = 0 the straight line is u = 1 + 2t. At the cursor u = ' + number(1 + 2 * time) + '.</p>' +
      straight + '<a href="https://scholarlycommons.pacific.edu/euler-works/62/">Euler Archive · E62</a></details>' }
}
