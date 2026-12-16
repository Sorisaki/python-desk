// Interactive figures for Mathematics for physics, tranche D4 (Fourier series and first PDEs). Models are pure
// and exported for tests; each draw turns a model into SVG and a text equivalent (figure-kit.mjs contract).
import { number, path, line, label, dot, svg } from './figure-kit.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const round = (n, places = 4) => Number(n.toFixed(places))
const clean = n => Math.abs(n) < 5e-10 ? 0 : n
const num = n => number(clean(n))

function box(w, h, [x0, x1], [y0, y1], pad = { l: 46, r: 12, t: 14, b: 30 }) {
  const tx = x => pad.l + (x - x0) * (w - pad.l - pad.r) / (x1 - x0)
  const ty = y => h - pad.b - (y - y0) * (h - pad.t - pad.b) / (y1 - y0)
  const clampY = y => Math.max(y0, Math.min(y1, y))
  return { w, h, x0, x1, y0, y1, tx, ty, clampY }
}
function frame(b, xticks, yticks, xname, yname) {
  let body = line(b.tx(b.x0), b.ty(b.y0), b.tx(b.x1), b.ty(b.y0), 'study-axis') + line(b.tx(b.x0), b.ty(b.y0), b.tx(b.x0), b.ty(b.y1), 'study-axis')
  if (b.y0 < 0 && b.y1 > 0) body += line(b.tx(b.x0), b.ty(0), b.tx(b.x1), b.ty(0), 'study-grid')
  for (const x of xticks) body += line(b.tx(x), b.ty(b.y0), b.tx(x), b.ty(b.y0) + 4, 'study-axis') + label(b.tx(x), b.ty(b.y0) + 16, number(x), 'middle', 'study-tick')
  for (const y of yticks) body += line(b.tx(b.x0) - 4, b.ty(y), b.tx(b.x0), b.ty(y), 'study-axis') + label(b.tx(b.x0) - 7, b.ty(y) + 4, number(y), 'end', 'study-tick')
  return body + label(b.tx(b.x1), b.h - 4, xname, 'end', 'study-tick') + label(4, 11, yname, 'start', 'study-tick')
}
const curve = (b, f, from, to, cls = 'study-curve', n = 120) =>
  path(Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * i / n; return [b.tx(x), b.ty(b.clampY(f(x)))] }), cls)

// ---------- Project a shape onto the sine modes ------------------------------------------------------
export const projectionShapes = [
  { name: 'a parabola 4x(1 − x)', f: x => 4 * x * (1 - x) },
  { name: 'a triangle plucked at 0.3', f: x => x <= 0.3 ? x / 0.3 : (1 - x) / 0.7 },
  { name: 'a box of height 1', f: () => 1 }
]
export function projectionModel(shape, modes) {
  const strips = 600, dx = 1 / strips, f = projectionShapes[shape].f
  const xs = Array.from({ length: strips }, (_, i) => (i + 0.5) * dx)
  const coefficients = Array.from({ length: modes }, (_, k) => 2 * xs.reduce((sum, x) => sum + f(x) * Math.sin((k + 1) * Math.PI * x), 0) * dx)
  const partial = x => coefficients.reduce((sum, c, k) => sum + c * Math.sin((k + 1) * Math.PI * x), 0)
  const error = Math.sqrt(xs.reduce((sum, x) => sum + (f(x) - partial(x)) ** 2, 0) * dx)
  // The leftover f minus the partial sum is orthogonal to every mode that was used.
  const overlap = Math.max(...coefficients.map((_, k) => Math.abs(xs.reduce((sum, x) => sum + (f(x) - partial(x)) * Math.sin((k + 1) * Math.PI * x), 0) * dx)))
  return { coefficients, partial, error, overlap, f }
}
function projectionFigure(s) {
  const m = projectionModel(s.shape, s.modes), b = box(320, 210, [0, 1], [-0.2, 1.4])
  const body = frame(b, [0, 0.5, 1], [0, 0.5, 1], 'x / L', 'u') + curve(b, m.f, 0, 1) + curve(b, m.partial, 0, 1, 'study-rule')
  return {
    plot: svg(320, 210, 'The shape ' + projectionShapes[s.shape].name + ' and its projection onto the first ' + s.modes + ' sine modes', body),
    result: 'The projection of ' + projectionShapes[s.shape].name + ' on the first ' + s.modes + (s.modes === 1 ? ' mode has coefficient ' : ' modes has coefficients ') +
      m.coefficients.slice(0, 5).map(c => num(round(c))).join(', ') + (s.modes > 5 ? ', …' : '') + '. The root-mean-square distance between the shape and the projection is ' + num(round(m.error)) +
      '. The leftover has overlap at most ' + num(round(m.overlap, 6)) + ' with every mode used: the leftover is orthogonal to them, as the least-squares condition requires.',
    detail: '<p class="small">Solid curve: the shape. Dashed curve: the sum of the projections. Each added mode shrinks the distance; for the box the corners at the ends stay far off, because every sine mode is 0 there.</p>'
  }
}

// ---------- Partial sums of the square wave ---------------------------------------------------------
export const squarePartial = (x, N) => { let sum = 0; for (let n = 1; n <= N; n += 2) sum += 4 / (n * Math.PI) * Math.sin(n * x); return sum }
export function squareModel(N) {
  let peak = 0
  // The first maximum sits at x = π / (N + 1), so scan out to twice that.
  for (let k = 1; k <= 400; k++) peak = Math.max(peak, squarePartial(2 * Math.PI / (N + 1) * k / 400, N))
  let power = 1
  for (let n = 1; n <= N; n += 2) power -= 0.5 * (4 / (n * Math.PI)) ** 2
  return { peak, overshoot: peak - 1, rms: Math.sqrt(Math.max(0, power)), last: 4 / (Math.min(N, N % 2 ? N : N - 1) * Math.PI) }
}
function squareFigure(s) {
  const m = squareModel(s.N), near = s.view === 1, hi = Math.max(0.9, 4 / (s.N + 1) + 0.1)
  const b = near ? box(320, 210, [-0.1, hi], [-0.4, 1.4]) : box(320, 210, [-Math.PI, Math.PI], [-1.5, 1.5])
  const target = near ? line(b.tx(-0.1), b.ty(-1), b.tx(0), b.ty(-1), 'study-grid') + line(b.tx(0), b.ty(-1), b.tx(0), b.ty(1), 'study-grid') + line(b.tx(0), b.ty(1), b.tx(hi), b.ty(1), 'study-grid')
    : line(b.tx(-Math.PI), b.ty(-1), b.tx(0), b.ty(-1), 'study-grid') + line(b.tx(0), b.ty(-1), b.tx(0), b.ty(1), 'study-grid') + line(b.tx(0), b.ty(1), b.tx(Math.PI), b.ty(1), 'study-grid')
  const body = frame(b, near ? [0, round(hi / 2, 1), round(hi, 1)] : [-3, 0, 3], [-1, 0, 1], 'x', 'f') + target + curve(b, x => squarePartial(x, s.N), b.x0, b.x1, 'study-curve', 400)
  return {
    plot: svg(320, 210, 'The sum of the first ' + s.N + ' terms of the square wave series, ' + (near ? 'near the jump' : 'over one period'), body),
    result: 'With terms up to harmonic ' + s.N + ' the highest value of the partial sum is ' + num(round(m.peak)) + ', an overshoot of ' + num(round(m.overshoot)) + ' above the wave height 1, which is ' + num(round(m.overshoot / 2 * 100, 1)) + ' % of the jump of 2. ' +
      'The rms error from Parseval’s relation is ' + num(round(m.rms)) + '. More terms lower the rms error but the peak stays near 1.179.',
    detail: '<p class="small">Grey lines: the square wave. Curve: the partial sum. Switch to the view near the jump to see the overshoot get narrower and keep its height as N grows.</p>'
  }
}

// ---------- A sampled tone and its spectrum ----------------------------------------------------------
export function toneSpectrum(cycles, n) {
  const x = Array.from({ length: n }, (_, j) => Math.cos(2 * Math.PI * cycles * j / n))
  const magnitude = Array.from({ length: n / 2 + 1 }, (_, k) => {
    let re = 0, im = 0
    for (let j = 0; j < n; j++) { re += x[j] * Math.cos(2 * Math.PI * k * j / n); im -= x[j] * Math.sin(2 * Math.PI * k * j / n) }
    return Math.hypot(re, im) / n
  })
  const folded = ((cycles % n) + n) % n, alias = folded > n / 2 ? n - folded : folded
  const peak = magnitude.indexOf(Math.max(...magnitude))
  const total = magnitude.reduce((sum, v, k) => sum + (k === 0 || k === n / 2 ? v * v : 2 * v * v), 0)
  const nearest = Math.round(alias), onGrid = Math.abs(alias - nearest) < 1e-9
  return { x, magnitude, alias, peak, onGrid, total }
}
function toneFigure(s) {
  const n = [8, 16][s.n], t = toneSpectrum(s.cycles, n), b = box(320, 200, [0, n / 2 + 1], [0, 0.6])
  let body = frame(b, Array.from({ length: n / 2 + 1 }, (_, k) => k).filter(k => k % 2 === 0), [0, 0.25, 0.5], 'bin k', '|X|/N')
  t.magnitude.forEach((v, k) => { body += line(b.tx(k + 0.5), b.ty(0), b.tx(k + 0.5), b.ty(Math.min(0.6, v)), 'study-curve') + dot(b.tx(k + 0.5), b.ty(Math.min(0.6, v)), 'study-dot', 3) })
  const fell = s.cycles > n / 2
  return {
    plot: svg(320, 200, 'The spectrum of a cosine of ' + number(s.cycles) + ' cycles per window sampled ' + n + ' times', body),
    result: 'A cosine of ' + number(s.cycles) + ' cycles per window, sampled ' + n + ' times, has its largest bin at k = ' + t.peak + ' with |X|/N = ' + num(round(t.magnitude[t.peak], 3)) + '. ' +
      (fell ? 'The tone is above the limit of ' + n / 2 + ' cycles per window, so it shows up as an alias at ' + number(t.alias) + '. ' : '') +
      (t.onGrid ? 'It fits a whole number of cycles, so all of its amplitude sits in one bin (and its mirror).' : 'It does not fit a whole number of cycles, so its energy leaks: only ' + num(round(100 * t.magnitude[t.peak] ** 2 * 2 / t.total, 0)) + ' % of the power is in the largest bin pair.'),
    detail: '<p class="small">Bars: |X_k| / N for the bins from 0 up to N/2. A real signal has a mirror image above N/2, not drawn. Move the tone through N/2 to watch it fold back.</p>'
  }
}

// ---------- A plucked string ------------------------------------------------------------------------
export const pluckAt = (a, x) => x <= a ? x / a : (1 - x) / (1 - a)
export const pluckAmplitude = (a, n) => 2 * Math.sin(n * Math.PI * a) / (Math.PI ** 2 * n * n * a * (1 - a))
export const stringSeries = (a, x, tFraction, modes) => { let sum = 0; for (let n = 1; n <= modes; n++) sum += pluckAmplitude(a, n) * Math.sin(n * Math.PI * x) * Math.cos(n * Math.PI * 2 * tFraction); return sum }
export function stringTravelling(a, x, tFraction) {
  const odd = s => { const r = ((s % 2) + 2) % 2; return r <= 1 ? pluckAt(a, r) : -pluckAt(a, 2 - r) }
  return 0.5 * (odd(x - 2 * tFraction) + odd(x + 2 * tFraction))
}
function stringFigure(s) {
  const a = s.a, b = box(320, 210, [0, 1], [-1.2, 1.2])
  const body = frame(b, [0, 0.5, 1], [-1, 0, 1], 'x / L', 'u / h') + curve(b, x => pluckAt(a, x), 0, 1, 'study-grid') +
    curve(b, x => stringSeries(a, x, s.t, s.modes), 0, 1, 'study-curve', 200) + curve(b, x => stringTravelling(a, x, s.t), 0, 1, 'study-rule', 200)
  const amplitudes = Array.from({ length: 6 }, (_, k) => pluckAmplitude(a, k + 1))
  const missing = Array.from({ length: 6 }, (_, k) => k + 1).filter(n => Math.abs(amplitudes[n - 1]) < 1e-9)
  return {
    plot: svg(320, 210, 'A string plucked at ' + number(a) + ' of its length, shown at ' + number(s.t) + ' of a period with ' + s.modes + ' modes', body),
    result: 'The first six mode amplitudes (in units of the pluck height) are ' + amplitudes.map(v => num(round(v, 3))).join(', ') + '. ' +
      (missing.length ? 'Mode' + (missing.length > 1 ? 's ' : ' ') + missing.join(', ') + ' vanish' + (missing.length > 1 ? '' : 'es') + ', because the pluck point is a node of ' + (missing.length > 1 ? 'them' : 'it') + '. ' : 'No low mode is missing for this pluck point. ') +
      'At ' + number(s.t) + ' of a period the sum of ' + s.modes + ' modes gives the centre value ' + num(round(stringSeries(a, 0.5, s.t, s.modes), 4)) + ', and the two travelling pulses give ' + num(round(stringTravelling(a, 0.5, s.t), 4)) + '.',
    detail: '<p class="small">Grey line: the initial triangle. Solid curve: the sum of the standing waves. Dashed curve: the two travelling pulses. They agree once enough modes are kept; at half a period the string is the initial shape turned upside down and mirrored.</p>'
  }
}

// ---------- A cooling rod ----------------------------------------------------------------------------
export const rod = { L: 0.2, alpha: 1.0e-4, T0: 100 }
export const rodTemperature = (x, t, terms) => { let sum = 0; for (let k = 0, n = 1; k < terms; k++, n += 2) sum += 4 * rod.T0 / (n * Math.PI) * Math.sin(n * Math.PI * x / rod.L) * Math.exp(-rod.alpha * (n * Math.PI / rod.L) ** 2 * t); return sum }
export const rodTau = n => rod.L ** 2 / (rod.alpha * n * n * Math.PI ** 2)
function rodFigure(s) {
  const b = box(320, 210, [0, rod.L], [0, 130]), terms = [1, 3, 10, 100][s.terms]
  const body = frame(b, [0, 0.1, 0.2], [0, 50, 100], 'x (m)', 'T (°C)') + curve(b, x => rodTemperature(x, s.t, 1), 0, rod.L, 'study-rule', 160) + curve(b, x => rodTemperature(x, s.t, terms), 0, rod.L, 'study-curve', 160)
  const centre = rodTemperature(rod.L / 2, s.t, 100), one = rodTemperature(rod.L / 2, s.t, 1)
  return {
    plot: svg(320, 210, 'The temperature of the rod at t = ' + number(s.t) + ' s from ' + terms + ' odd modes, and from the first mode alone', body),
    result: 'At t = ' + number(s.t) + ' s the middle of the rod is at ' + num(round(centre, 2)) + ' °C, and the first mode alone gives ' + num(round(one, 2)) + ' °C. The time constants are τ₁ = ' + num(round(rodTau(1), 1)) + ' s, τ₃ = ' + num(round(rodTau(3), 1)) + ' s and τ₅ = ' + num(round(rodTau(5), 1)) + ' s: each higher mode decays n² times faster, so the profile becomes the first mode alone as time passes.',
    detail: '<p class="small">Solid curve: the sum of the chosen number of odd modes (the ends are held at 0 °C). Dashed curve: the first mode alone. With few modes the sum at t = 0 is a poor fit to the uniform 100 °C start, and the difference between the curves shrinks quickly.</p>'
  }
}

// ---------- Relaxation towards Laplace's solution -----------------------------------------------------
export function relaxModel(cells, sweeps) {
  let u = Array.from({ length: cells + 1 }, () => new Array(cells + 1).fill(0))
  for (let i = 1; i < cells; i++) u[cells][i] = 100
  let change = 0
  for (let s = 0; s < sweeps; s++) {
    const next = u.map(row => row.slice())
    change = 0
    for (let j = 1; j < cells; j++) for (let i = 1; i < cells; i++) { next[j][i] = (u[j - 1][i] + u[j + 1][i] + u[j][i - 1] + u[j][i + 1]) / 4; change = Math.max(change, Math.abs(next[j][i] - u[j][i])) }
    u = next
  }
  return { column: u.map(row => row[cells / 2]), centre: u[cells / 2][cells / 2], change }
}
export const plateSeries = (x, y, modes = 199) => { let sum = 0; for (let n = 1; n <= modes; n += 2) sum += 400 / (n * Math.PI) * Math.sin(n * Math.PI * x) * Math.sinh(n * Math.PI * y) / Math.sinh(n * Math.PI); return sum }
function relaxFigure(s) {
  const cells = [6, 12][s.cells], m = relaxModel(cells, s.sweeps), b = box(320, 210, [0, 1], [0, 105])
  let points = ''
  m.column.forEach((v, j) => { points += dot(b.tx(j / cells), b.ty(v), 'study-dot', 3) })
  const body = frame(b, [0, 0.5, 1], [0, 50, 100], 'y (height)', 'T (°C)') + curve(b, y => plateSeries(0.5, y), 0, 1, 'study-curve', 120) + path(m.column.map((v, j) => [b.tx(j / cells), b.ty(v)]), 'study-rule') + points
  return {
    plot: svg(320, 210, 'The temperature up the middle line of the plate after ' + s.sweeps + ' sweeps on a grid of ' + cells + ' cells, against the series solution', body),
    result: 'After ' + s.sweeps + ' sweeps on ' + cells + ' cells the centre of the plate is at ' + num(round(m.centre, 3)) + ' °C (the exact value is 25 °C by symmetry). The largest change in the last sweep was ' + num(round(m.change, 5)) + ' °C. ' +
      (s.sweeps === 0 ? 'Only the heated edge is set so far; nothing has spread yet.' : m.change < 1e-3 ? 'The relaxation has nearly stopped changing.' : 'The heat is still spreading down from the top edge.'),
    detail: '<p class="small">Solid curve: the series solution up the middle line x = 1/2. Dots joined by a dashed line: the grid values after the sweeps. A grid with twice as many cells needs about four times as many sweeps to settle.</p>'
  }
}

export const fourierFigures = {
  functionProjection: { title: 'A shape and its projection onto the sine modes', prompt: 'Choose a shape and add modes one at a time. Before moving the slider, predict which coefficients of the box are zero.',
    controls: [choice('shape', 'Shape', projectionShapes.map(item => item.name), 0), slider('modes', 'Number of sine modes', 1, 15, 3, 1)],
    draw: projectionFigure, key: 'The solid curve is the shape and the dashed curve is the sum of its projections on the first modes. The leftover is orthogonal to every mode used.',
    places: { lesson: ['de-function-inner-product'], parts: ['project-onto-modes'] } },
  squareWavePartial: { title: 'Partial sums of the square wave', prompt: 'Raise N and switch to the view near the jump. Before moving the slider, predict whether the highest point of the curve comes down as N grows.',
    controls: [slider('N', 'Highest harmonic N', 1, 61, 5, 2), choice('view', 'View', ['One period', 'Near the jump'], 0)],
    draw: squareFigure, key: 'Grey lines are the square wave and the curve is the partial sum. The overshoot narrows and keeps its height of about 9 % of the jump.',
    places: { lesson: ['de-fourier-series'], parts: ['parseval-and-gibbs'] } },
  dftTone: { title: 'The spectrum of a sampled tone', prompt: 'Move the tone through the limit of N/2 cycles per window. Before moving the slider, predict where a tone of 5 cycles shows up when there are 8 samples.',
    controls: [slider('cycles', 'Cycles per window', 0, 12, 3, 0.5), choice('n', 'Samples N', ['8', '16'], 0)],
    draw: toneFigure, key: 'Each bar is |X_k| / N for one bin from 0 to N/2. A tone above N/2 cycles folds back, and a tone off the grid of whole cycles leaks.',
    places: { lesson: ['de-fourier-complex'], parts: ['dft-aliasing'] } },
  pluckedString: { title: 'A plucked string as a sum of standing waves', prompt: 'Move the pluck point and the time. Before moving the point, predict which harmonics vanish for a pluck at 0.5.',
    controls: [slider('a', 'Pluck position a / L', 0.1, 0.9, 0.3, 0.1), slider('t', 'Time in periods (0 to 1)', 0, 1, 0.1, 0.1), slider('modes', 'Modes in the sum', 1, 12, 12, 1)],
    draw: stringFigure, key: 'Grey line: the initial triangle. Solid curve: the sum of standing waves. Dashed curve: the two travelling pulses. They agree once enough modes are used.',
    places: { lesson: ['de-wave-separation'], parts: ['pluck-amplitudes'] } },
  rodCooling: { title: 'A cooling rod and its modes', prompt: 'Run the time forward. Before moving the slider, predict at what time the profile is already close to the first mode alone.',
    controls: [slider('t', 'Time t, s', 0, 120, 10, 5), choice('terms', 'Odd modes in the sum', ['1', '3', '10', '100'], 3)],
    draw: rodFigure, key: 'Solid curve: the sum of the chosen odd modes. Dashed curve: the first mode alone. Mode n decays n² times faster than mode 1.',
    places: { lesson: ['de-heat'], parts: ['decay-rates'] } },
  plateRelaxation: { title: 'Relaxation on a heated plate', prompt: 'Add sweeps. Before moving the slider, predict how many sweeps 12 cells need compared with 6.',
    controls: [slider('sweeps', 'Sweeps', 0, 200, 20, 10), choice('cells', 'Grid cells per side', ['6', '12'], 1)],
    draw: relaxFigure, key: 'The solid curve is the series solution up the middle of the plate. The dashed line joins the grid values after the sweeps.',
    places: { lesson: ['de-laplace'], parts: ['relaxation'] } }
}
