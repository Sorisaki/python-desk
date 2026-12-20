// Interactive figures for the Maths strands. Models are pure and exported for tests; drawing turns
// model output into SVG and a text equivalent. Figure definitions follow the contract in figure-kit.mjs.
import { number, pair, path, line, label, dot, svg, arrow } from './figure-kit.mjs'
import { physicsFigures } from './math-physics-parts.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const group = (legend, controls) => ({ type: 'group', legend, controls })
const clean = n => n === 0 ? 0 : n // avoid −0 in text

// ---------- Linear algebra: moves -------------------------------------------------------------
export const moveA = [3, -2]
export function moveTrace(b, k) {
  const a = moveA
  const terms = [a[0] * b[0], a[1] * b[1]]
  return { a, b, sum: [a[0] + b[0], a[1] + b[1]], scaled: a.map(n => clean(k * n)), terms, dot: terms[0] + terms[1] }
}

function plane(extent, size, step = 1) {
  const c = size / 2, unit = (size / 2 - 14) / extent
  const to = ([x, y]) => [c + x * unit, c - y * unit]
  let body = ''
  for (let n = -extent; n <= extent; n += step) {
    const [gx] = to([n, 0]), [, gy] = to([0, n])
    body += line(gx, 14, gx, size - 14, n ? 'study-grid' : 'study-axis') + line(14, gy, size - 14, gy, n ? 'study-grid' : 'study-axis')
    if (n && n % 2 === 0) body += label(gx, c + 13, number(n), 'middle', 'study-tick') + label(c - 6, gy + 4, number(n), 'end', 'study-tick')
  }
  return { to, body: body + label(size - 8, c - 5, 'x', 'end') + label(c + 6, 12, 'y', 'start') }
}

function moves(s) {
  const t = moveTrace([s.bx, s.by], s.k)
  const { to, body } = plane(8, 260)
  const o = to([0, 0])
  const plot = svg(260, 260, 'Move a ' + pair(t.a) + ', move b ' + pair(t.b) + ' drawn from the tip of a, their sum ' + pair(t.sum) + ', and ' + number(s.k) + ' times a ' + pair(t.scaled),
    body + arrow(o, to(t.scaled), 'study-scaled') + arrow(o, to(t.a), 'study-first') + arrow(to(t.a), to(t.sum), 'study-second') + arrow(o, to(t.sum), 'study-vector'))
  const sign = t.dot > 0 ? 'positive, so the moves lean the same way' : t.dot < 0 ? 'negative, so the moves lean against each other' : 'zero, so the moves are perpendicular or one of them is zero'
  return { plot, result: 'a + b = ' + pair(t.a) + ' + ' + pair(t.b) + ' = ' + pair(t.sum) + '. ' + number(s.k) + 'a = ' + pair(t.scaled) + '. a · b = ' + number(t.terms[0]) + ' + ' + (t.terms[1] < 0 ? '(' + number(t.terms[1]) + ')' : number(t.terms[1])) + ' = ' + number(t.dot) + ', ' + sign + '.',
    detail: '<ul class="study-legend"><li><span class="study-swatch study-first"></span>a = ' + pair(t.a) + ', from the origin</li><li><span class="study-swatch study-second"></span>b, drawn from the tip of a</li><li><span class="study-swatch study-vector"></span>a + b, from the origin</li><li><span class="study-swatch study-scaled"></span>' + number(s.k) + 'a</li></ul>' }
}

// ---------- Linear algebra: transformed grid ---------------------------------------------------
// Adapted from contributions/2026-12-01-linear-grid/model.js. Integers in [−2, 2] keep the arithmetic exact.
const inRange = n => Number.isInteger(n) && n >= -2 && n <= 2
const isPair = v => Array.isArray(v) && v.length === 2 && inRange(v[0]) && inRange(v[1])
export function transform(A, v) {
  if (!Array.isArray(A) || A.length !== 2 || !isPair(A[0]) || !isPair(A[1]) || !isPair(v)) throw new RangeError('Expected a 2-by-2 matrix and a pair of integers in [−2, 2].')
  return [clean(A[0][0] * v[0] + A[0][1] * v[1]), clean(A[1][0] * v[0] + A[1][1] * v[1])]
}
export function gridFrame(A, v) {
  const result = transform(A, v), first = transform(A, [1, 0]), second = transform(A, [0, 1])
  const segments = []
  for (let k = -2; k <= 2; k++) for (const [start, end] of [[[k, -2], [k, 2]], [[-2, k], [2, k]]])
    segments.push({ source: [start, end], image: [transform(A, start), transform(A, end)] })
  // Both panels share one viewport derived from the whole source patch, never from the hidden result.
  const extent = Math.max(3, 2 * (Math.abs(first[0]) + Math.abs(second[0])) + 0.8, 2 * (Math.abs(first[1]) + Math.abs(second[1])) + 0.8)
  return { first, second, result, segments, extent, scaledFirst: first.map(n => clean(n * v[0])), scaledSecond: second.map(n => clean(n * v[1])) }
}
export const gridScreen = (point, extent) => [180 + point[0] * 150 / extent, 180 - point[1] * 150 / extent]
export const gridPresets = [['Shear', [1, 1, 0, 1]], ['Quarter turn', [0, -1, 1, 0]], ['Reflect in the x-axis', [1, 0, 0, -1]], ['Collapse onto the x-axis', [1, 0, 0, 0]], ['Identity', [1, 0, 0, 1]], ['Custom', null]]

function gridPanel(f, v, input, show) {
  const to = p => gridScreen(p, f.extent), o = to([0, 0])
  let body = line(30, 180, 330, 180, 'study-axis') + line(180, 30, 180, 330, 'study-axis')
  const step = f.extent > 5 ? 2 : 1
  for (let k = step; k <= Math.floor(f.extent); k += step) for (const n of [-k, k]) {
    const [xp] = to([n, 0]), [, yp] = to([0, n])
    body += line(xp, 176, xp, 184, 'study-axis') + line(176, yp, 184, yp, 'study-axis') + label(xp, 199, number(n), 'middle', 'study-tick study-big') + label(170, yp + 5, number(n), 'end', 'study-tick study-big')
  }
  body += label(338, 185, 'x', 'start', 'study-big') + label(186, 24, 'y', 'start', 'study-big')
  for (const seg of f.segments) {
    const [p, q] = (input ? seg.source : seg.image).map(to)
    body += p[0] === q[0] && p[1] === q[1] ? dot(p[0], p[1], 'study-gridpoint', 2) : line(p[0], p[1], q[0], q[1], 'study-mesh')
  }
  if (input || show) body += arrow(o, to(input ? v : f.result), 'study-vector')
  body += arrow(o, to(input ? [1, 0] : f.first), 'study-first') + arrow(o, to(input ? [0, 1] : f.second), 'study-second')
  return body
}

function grid(s) {
  const A = [[s.a, s.b], [s.c, s.d]], v = [s.x, s.y], f = gridFrame(A, v)
  const name = (input, text) => '<figure><figcaption>' + (input ? 'Input grid' : 'After the matrix') + '</figcaption>' + svg(360, 360, text, gridPanel(f, v, input, s.revealed)) + '</figure>'
  const plot = '<div class="study-pair">' +
    name(true, 'Input: e₁ = (1, 0), e₂ = (0, 1), v = ' + pair(v)) +
    name(false, 'Output: Ae₁ = ' + pair(f.first) + ', Ae₂ = ' + pair(f.second) + (s.revealed ? ', Av = ' + pair(f.result) : ', Av hidden until you reveal it')) + '</div>'
  const columns = 'Rows ' + pair(A[0]) + ' and ' + pair(A[1]) + ' send e₁ to ' + pair(f.first) + ' and e₂ to ' + pair(f.second) + '.'
  if (!s.revealed) return { plot, result: columns + ' Predict where v = ' + pair(v) + ' lands, then reveal.' }
  const guess = s.prediction, agrees = guess.every((n, i) => n === f.result[i])
  return { plot, result: columns + ' Av = ' + number(v[0]) + ' × ' + pair(f.first) + ' + ' + number(v[1]) + ' × ' + pair(f.second) + ' = ' + pair(f.scaledFirst) + ' + ' + pair(f.scaledSecond) + ' = ' + pair(f.result) + '.',
    detail: '<p>Your prediction ' + pair(guess) + (agrees ? ' matches.' : ' differs. Compare it with the two weighted columns above.') + ' Changing any control hides the answer again.</p>' }
}

function gridChange(key, values) {
  const next = { ...values }
  if (key === 'preset') {
    const preset = gridPresets[values.preset][1]
    if (preset) [next.a, next.b, next.c, next.d] = preset
  } else if ('abcd'.includes(key)) {
    const found = gridPresets.findIndex(([, m]) => m && m.every((n, i) => n === [values.a, values.b, values.c, values.d][i]))
    next.preset = found < 0 ? gridPresets.length - 1 : found
  }
  return next
}

// ---------- Linear algebra: determinant as signed area ----------------------------------------
export function areaTrace(a, b, c, d) {
  const det = clean(a * d - b * c)
  return { first: [a, c], second: [b, d], corner: [a + b, c + d], det, factor: Math.abs(det), effect: det > 0 ? 'kept' : det < 0 ? 'flipped' : 'collapsed' }
}
function area(s) {
  const t = areaTrace(s.a, s.b, s.c, s.d)
  const { to, body } = plane(4, 280)
  const o = to([0, 0]), poly = pts => '<polygon class="study-area" points="' + pts.map(p => to(p).map(v => Number(v.toFixed(2))).join(',')).join(' ') + '"/>'
  const square = '<polygon class="study-leg" fill="none" points="' + [[0, 0], [1, 0], [1, 1], [0, 1]].map(p => to(p).join(',')).join(' ') + '"/>'
  const plot = svg(280, 280, 'Unit square and its image, the parallelogram with edges ' + pair(t.first) + ' and ' + pair(t.second) + ', signed area ' + number(t.det),
    body + square + poly([[0, 0], t.first, t.corner, t.second]) + arrow(o, to(t.first), 'study-first') + arrow(o, to(t.second), 'study-second'))
  const meaning = t.det === 0 ? 'The columns lie on one line, so the square is flattened and has no area.' :
    'Every area is multiplied by ' + number(t.factor) + (t.det > 0 ? ' and the orientation is kept.' : ', and the square is turned over.')
  return { plot, result: 'det = ad − bc = ' + number(s.a) + ' × ' + number(s.d) + ' − ' + number(s.b) + ' × ' + number(s.c) + ' = ' + number(t.det) + '. ' + meaning,
    detail: '<ul class="study-legend"><li><span class="study-swatch study-first"></span>Column 1 = image of e₁ = ' + pair(t.first) + '</li><li><span class="study-swatch study-second"></span>Column 2 = image of e₂ = ' + pair(t.second) + '</li><li>Fourth corner ' + pair(t.corner) + '</li></ul>' }
}

// ---------- Linear algebra: undoing a rule -------------------------------------------------------
export const undoPresets = [['Shear: add y to x', [1, 1, 0, 1]], ['Double x', [2, 0, 0, 1]], ['Quarter turn', [0, -1, 1, 0]], ['Reflect in the x-axis', [1, 0, 0, -1]], ['Collapse: [[1, 1], [1, 1]]', [1, 1, 1, 1]]]
const fraction = (n, d) => { if (d < 0) { n = -n; d = -d } if (n === 0) return '0'; const g = (x, y) => y ? g(y, x % y) : Math.abs(x), k = g(n, d); return number(n / k) + (d / k === 1 ? '' : '/' + d / k) }
export function undoTrace(preset, v) {
  const [a, b, c, d] = undoPresets[preset][1], det = a * d - b * c
  const output = [clean(a * v[0] + b * v[1]), clean(c * v[0] + d * v[1])]
  if (!det) return { det, output, inverse: null, back: null, twin: [v[0] + 1, v[1] - 1] }
  const inverse = [[d, -b], [-c, a]].map(row => row.map(n => fraction(n, det)))
  const back = [clean((d * output[0] - b * output[1]) / det), clean((-c * output[0] + a * output[1]) / det)]
  return { det, output, inverse, back, twin: null }
}
function undoFigure(s) {
  const v = [s.x, s.y], t = undoTrace(s.preset, v)
  const { to, body } = plane(4, 280), o = to([0, 0])
  let marks = arrow(o, to(v), 'study-first') + arrow(o, to(t.output), 'study-vector')
  if (t.twin) marks += arrow(o, to(t.twin), 'study-second')
  else marks += arrow(to(t.output), to(v), 'study-scaled')
  const name = undoPresets[s.preset][0]
  const plot = svg(280, 280, name + ': input ' + pair(v) + ' goes to ' + pair(t.output) + (t.twin ? ', and so does ' + pair(t.twin) : ', and the inverse returns it to ' + pair(t.back)), body + marks)
  const result = t.twin ? 'det = 0, so there is no inverse. Both ' + pair(v) + ' and ' + pair(t.twin) + ' land on ' + pair(t.output) + ', so nothing can tell which input to give back.' :
    'A sends ' + pair(v) + ' to ' + pair(t.output) + '. det = ' + number(t.det) + ', so A⁻¹ = [[' + t.inverse[0].join(', ') + '], [' + t.inverse[1].join(', ') + ']] and A⁻¹' + pair(t.output) + ' = ' + pair(t.back) + '.'
  return { plot, result, detail: '<ul class="study-legend"><li><span class="study-swatch study-first"></span>Input v</li><li><span class="study-swatch study-vector"></span>Output Av</li><li>' +
    (t.twin ? '<span class="study-swatch study-second"></span>A second input with the same output' : '<span class="study-swatch study-scaled"></span>The inverse carries Av back to v') + '</li></ul>' }
}

// ---------- Calculus: chords and secants on s(t) = t² -----------------------------------------
export const position = t => t * t
export function chordTrace(start, end) {
  const rise = position(end) - position(start), run = end - start
  return { start, end, rise, run, rate: run === 0 ? null : rise / run }
}
const secantPosition = (t, kind) => kind === 1 ? 4 + Math.abs(t - 2) : kind === 2 ? 4 + (t - 2) ** 2 : position(t)
// All available widths are binary fractions. Keep the exact values in both differences.
const exact = n => String(n).replace('-', '−')
export function secantTrace(h, side, curveKind = 0) {
  const t = side ? 2 - h : 2 + h
  const slope = (secantPosition(t, curveKind) - 4) / (t - 2)
  return { t, slope, error: curveKind === 1 ? null : slope - (curveKind === 2 ? 0 : 4) }
}

export function secantWindow(h, kind) {
  const left = secantTrace(h, 1, kind), right = secantTrace(h, 0, kind)
  const central = (secantPosition(right.t, kind) - secantPosition(left.t, kind)) / (2 * h)
  return { left, right, central }
}

const tx = t => 46 + 62 * t, sy = s => 196 - 10 * s
function axes() {
  return line(46, 18, 46, 196, 'study-axis') + line(46, 196, 314, 196, 'study-axis') +
    [0, 1, 2, 3, 4].map(t => line(tx(t), 196, tx(t), 201, 'study-axis') + label(tx(t), 213, t)).join('') +
    [0, 4, 8, 12, 16].map(s => line(41, sy(s), 46, sy(s), 'study-axis') + label(37, sy(s) + 4, s, 'end')).join('') +
    label(312, 226, 'Time t (s)', 'end') + label(8, 12, 'Position s (m)', 'start')
}
const curve = () => path(Array.from({ length: 43 }, (_, i) => [tx(i / 10), sy(position(i / 10))]), 'study-curve')
// The visible part of a line through (t0, s0) with slope m, clipped to 0 ≤ t ≤ 4.3 and −1 ≤ s ≤ 17.5.
function slopeLine(t0, s0, m, cls) {
  const ts = [0, 4.3]
  if (m) ts.push(t0 + (-1 - s0) / m, t0 + (17.5 - s0) / m)
  const inside = ts.filter(t => t >= 0 && t <= 4.3 && s0 + m * (t - t0) >= -1.0001 && s0 + m * (t - t0) <= 17.5001).sort((a, b) => a - b)
  const [a, b] = [inside[0], inside.at(-1)]
  return line(tx(a), sy(s0 + m * (a - t0)), tx(b), sy(s0 + m * (b - t0)), cls)
}

function chord(s) {
  const c = chordTrace(s.start, s.end)
  const [a, b] = [c.start, c.end], body = axes() + curve() +
    (c.run ? line(tx(a), sy(position(a)), tx(b), sy(position(a)), 'study-leg') + line(tx(b), sy(position(a)), tx(b), sy(position(b)), 'study-leg') +
      line(tx(a), sy(position(a)), tx(b), sy(position(b)), 'study-rule') : '') + dot(tx(a), sy(position(a))) + dot(tx(b), sy(position(b)))
  const result = c.run === 0 ? 'Both readings are at ' + number(a) + ' s. The duration is zero, so there is no average velocity to compute.' :
    'From ' + number(a) + ' s to ' + number(b) + ' s the position changes from ' + number(position(a)) + ' m to ' + number(position(b)) + ' m. Rise ' + number(c.rise) + ' m ÷ run ' + number(c.run) + ' s = ' + number(c.rate) + ' m/s.'
  return { plot: svg(320, 230, 'Position graph s = t squared with a chord from ' + number(a) + ' s to ' + number(b) + ' s', body), result,
    detail: c.run < 0 ? '<p class="small">The end is earlier than the start. Both differences change sign, so the rate is unchanged.</p>' : '' }
}

function secant({ curve: kind = 0, side, h, reference }) {
  const { left, right, central } = secantWindow(h, kind)
  const selected = side ? left : right
  const at = t => secantPosition(t, kind)
  const y = s => kind ? 184 - 31 * (s - 3) : sy(s)
  const point = t => [tx(t), y(at(t))]
  const axis = kind ? line(tx(0), 24, tx(0), 184, 'study-axis') + line(tx(0), 184, tx(4), 184, 'study-axis') +
    [3, 4, 5, 6, 7, 8].map(s => label(36, y(s) + 4, s, 'end')).join('') +
    [0, 1, 2, 3, 4].map(t => label(tx(t), 201, t)).join('') +
    label(312, 222, 'Time t (s)', 'end') + label(8, 14, 'Position s (m)', 'start') : axes()
  const shape = path(Array.from({ length: 65 }, (_, i) => point(i / 16)), 'study-curve')
  const segment = (r, active) => line(...point(2), ...point(r.t), active ? 'study-rule' : 'motion-first') +
    dot(...point(r.t), active ? 'study-dot' : 'plate-ghost', 4)
  const base = axis + shape
  const focus = dot(...point(2), 'plate-marker', 4)
  const value = exact(selected.slope) + ' m/s'
  if (!reference) {
    const tangent = kind === 0 ? slopeLine(2, 4, 4, 'study-tangent') : ''
    const body = base + tangent + segment(selected, true) + focus
    const result = 'Second point at t = ' + exact(selected.t) + ' s. Secant slope = (' + exact(at(selected.t)) +
      ' − 4) ÷ (' + exact(selected.t) + ' − 2) = ' + value + '.'
    return { plot: svg(320, 230, result, body), result, detail: kind === 0
      ? '<p class="small">The dashed tangent has slope 4 m/s. This estimate is ' + exact(h) + ' m/s ' + (side ? 'below' : 'above') + ' it.</p>' : '' }
  }

  // The window moves on both sides at once. Keep the original measurement in the readout
  // even if the learner subsequently selects another width or another curve.
  const first = secantTrace(reference.h, reference.side, reference.curve)
  const widths = ['Left', 'Across both', 'Right'].map((name, i) => {
    const x = [49, 160, 270][i]
    const cls = i === 1 ? '' : (i === 0) === Boolean(side) ? 'motion-current' : 'motion-original'
    return label(x, 248, name) + label(x, 267, exact([left.slope, central, right.slope][i]) + ' m/s', 'middle', cls)
  }).join('')
  const body = base + line(...point(left.t), ...point(right.t), 'motion-across') +
    segment(left, side === 1) + segment(right, side === 0) + focus + widths
  const result = 'At h = ' + exact(h) + ' s, the left slope is ' + exact(left.slope) + ' m/s and the right slope is ' +
    exact(right.slope) + ' m/s. The average velocity across both halves is ' + exact(central) + ' m/s.'
  const why = [
    'The two slopes are 4 − h and 4 + h. Both approach 4 m/s as h shrinks.',
    'Equal end positions give a zero average. At the sharp turn the two slopes stay −1 and +1 m/s for every width. There is no instantaneous velocity in this ideal model.',
    'Equal end positions still give zero. This time the slopes are −h and +h. Both approach zero, so the cart really does stop for an instant.'
  ][kind]
  return { plot: svg(320, 278, result, body), result,
    detail: '<p class="small">' + why + '</p><p class="small">First reading · ' + (reference.side ? 'left' : 'right') +
      ' at h = ' + exact(reference.h) + ' s gave ' + exact(first.slope) + ' m/s.</p>' }
}

function secantChallenge({ curve, side, h }) {
  const other = side ? 'right' : 'left'
  return {
    question: curve ? 'If the cart returns to the same position, must it stop at the turn?' :
      'At this width, will the slope on the ' + other + ' be nearer to 4 m/s or just as far away?',
    label: 'Compare from the ' + other, values: { side: 1 - side },
    reflect: (h === 0.125 ? 'Widen the window.' : 'Shrink the window.') +
      ' Switch between the corner and the rounded turn. Which slopes can tell the two apart?'
  }
}

function secantTransfer({ curve }) {
  if (curve === 0) return {
    question: 'For a different cart, the left and right slopes in m/s are 6 − 2h and 6 + 2h, with h in seconds. What velocity do they approach?',
    choices: [
      ['0 m/s', 'The gap goes to zero. What value remains in each expression?'],
      ['6 m/s', 'Both corrections vanish as h shrinks. The two slopes approach the same velocity.'],
      ['No common limit', 'The readings differ at every positive width. Check how their gap changes when h halves.']
    ], answer: 1
  }
  return {
    question: 'A runner’s position is 7 m one second before a turn and 7 m one second after. What can those two readings establish?',
    choices: [
      ['Zero average velocity', 'The displacement over 2 s is zero. More information about the turn is needed for the instantaneous velocity.'],
      ['Zero speed throughout', 'Two equal positions can be separated by a trip out and back.'],
      ['A sharp corner', 'A rounded turn can have the same two endpoints. Compare the slopes closer to the turn.']
    ], answer: 0
  }
}

// ---------- Calculus: tangent-line prediction on s(t) = t² ------------------------------------
export function tangentTrace(t0, h) {
  const prediction = position(t0) + 2 * t0 * h, actual = position(t0 + h)
  return { t0, h, slope: 2 * t0, prediction, actual, gap: actual - prediction }
}
function tangentFigure(s) {
  const r = tangentTrace(s.t0, s.h), t = s.t0 + s.h
  const body = axes() + curve() + slopeLine(s.t0, position(s.t0), r.slope, 'study-tangent') +
    (s.h ? line(tx(t), sy(r.prediction), tx(t), sy(r.actual), 'study-leg') + dot(tx(t), sy(r.prediction), 'study-new', 3.5) : '') + dot(tx(s.t0), sy(position(s.t0))) + dot(tx(t), sy(r.actual))
  return { plot: svg(320, 230, 'Tangent line at t = ' + number(s.t0) + ' with slope ' + number(r.slope) + '; prediction ' + number(r.prediction) + ' m and model ' + number(r.actual) + ' m at t = ' + number(t), body),
    result: 'At ' + number(s.t0) + ' s the cart is at ' + number(position(s.t0)) + ' m moving at ' + number(r.slope) + ' m/s. Prediction for ' + number(t) + ' s: ' + number(position(s.t0)) + ' + ' + number(r.slope) + ' × ' + (s.h < 0 ? '(' + number(s.h) + ')' : number(s.h)) + ' = ' + number(r.prediction) + ' m. The model gives ' + number(r.actual) + ' m, a gap of ' + number(r.gap) + ' m = h².',
    detail: '<p class="small">Values rounded to two decimal places. The gap is h² for every starting time, because the curve bends upward.</p>' }
}

// ---------- Calculus: Euler steps for growth at a rate equal to the amount --------------------
export const eulerCounts = [1, 2, 4, 8, 16]
export function eulerTrace(n, model = 0) {
  const rate = model === 1 ? -3 : 1, exact = model === 1 ? Math.exp(-3) : Math.E
  const h = 1 / n, points = [[0, 1]]
  for (let i = 1; i <= n; i++) { const [, y] = points.at(-1); points.push([i * h, y + h * rate * y]) }
  const value = points.at(-1)[1]
  return { h, points, value, exact, error: value - exact }
}
const ex = t => 46 + 250 * t, ey = y => 196 - 58 * y
function eulerFigure(s) {
  const model = s.model ?? 0, n = eulerCounts[s.steps], r = eulerTrace(n, model)
  if (model === 1) {
    const dy = y => 196 - (y + 2.2) * 178 / 3.4
    const frame = line(46, 18, 46, 196, 'study-axis') + line(46, dy(0), 306, dy(0), 'study-axis') +
      [0, 0.25, 0.5, 0.75, 1].map(t => line(ex(t), dy(0), ex(t), dy(0) + 5, 'study-axis') + label(ex(t), 213, number(t))).join('') +
      [-2, -1, 0, 1].map(y => line(41, dy(y), 46, dy(y), 'study-axis') + label(37, dy(y) + 4, number(y), 'end')).join('') +
      label(306, 226, 'Time t', 'end') + label(8, 12, 'Amount y', 'start')
    const exact = path(Array.from({ length: 41 }, (_, i) => [ex(i / 40), dy(Math.exp(-3 * i / 40))]), 'study-curve')
    const steps = path(r.points.map(([t, y]) => [ex(t), dy(y)]), 'study-rule') + r.points.map(([t, y]) => dot(ex(t), dy(y), 'study-dot', 3)).join('')
    return { plot: svg(320, 230, 'Exact decay y = e^(−3t) and ' + n + ' Euler steps reaching ' + number(r.value) + ' at t = 1', frame + exact + steps + dot(ex(1), dy(r.exact), 'study-new', 4)),
      result: n + (n > 1 ? ' steps of h = ' + number(r.h) + ' reach ' : ' step of h = 1 reaches ') + number(Number(r.value.toFixed(4))) + ' at t = 1 (exact e⁻³ ≈ 0.0498). ' + (r.value < 0 ? 'This large step overshoots below zero!' : n === 2 ? 'The step oscillates through negative values before landing above exact.' : 'Smaller steps stay positive and track the decay.'),
      detail: '<p class="small">Values along the path: ' + r.points.map(([t, y]) => 'y(' + number(t) + ') = ' + number(Number(y.toFixed(3)))).join(', ') + '.</p>' }
  }
  const frame = line(46, 18, 46, 196, 'study-axis') + line(46, 196, 306, 196, 'study-axis') +
    [0, 0.25, 0.5, 0.75, 1].map(t => line(ex(t), 196, ex(t), 201, 'study-axis') + label(ex(t), 213, number(t))).join('') +
    [0, 1, 2, 3].map(y => line(41, ey(y), 46, ey(y), 'study-axis') + label(37, ey(y) + 4, y, 'end')).join('') +
    label(306, 226, 'Time t', 'end') + label(8, 12, 'Amount y', 'start')
  const exact = path(Array.from({ length: 41 }, (_, i) => [ex(i / 40), ey(Math.exp(i / 40))]), 'study-curve')
  const steps = path(r.points.map(([t, y]) => [ex(t), ey(y)]), 'study-rule') + r.points.map(([t, y]) => dot(ex(t), ey(y), 'study-dot', 3)).join('')
  return { plot: svg(320, 230, 'Exact growth curve and ' + n + ' Euler steps reaching ' + number(r.value) + ' at t = 1', frame + exact + steps + dot(ex(1), ey(Math.E), 'study-new', 4)),
    result: n + (n > 1 ? ' steps of h = ' + number(r.h) + ' reach ' : ' step of h = 1 reaches ') + r.value.toFixed(4) + ' at t = 1. The exact value is e ≈ 2.7183, so the error is ' + r.error.toFixed(4).replace('-', '−') + '.',
    detail: '<p class="small">Values along the path: ' + r.points.map(([t, y]) => 'y(' + number(t) + ') = ' + y.toFixed(3)).join(', ') + '. Each segment uses the slope at its left end, so the path falls below the curve.</p>' }
}

// ---------- Linear algebra: eigenvector directions ----------------------------------------------
export const eigenPresets = [['Symmetric stretch [[2, 1], [1, 2]]', [2, 1, 1, 2]], ['[[4, 1], [2, 3]]', [4, 1, 2, 3]], ['Shear [[1, 1], [0, 1]]', [1, 1, 0, 1]],
  ['Quarter turn [[0, −1], [1, 0]]', [0, -1, 1, 0]], ['Flatten [[1, 2], [2, 4]]', [1, 2, 2, 4]]]
export function eigenvalues(a, b, c, d) {
  const trace = a + d, det = a * d - b * c, disc = trace * trace - 4 * det
  if (disc < 0) return []
  if (disc === 0) return [trace / 2]
  const r = Math.sqrt(disc)
  return [(trace + r) / 2, (trace - r) / 2]
}
// A nonzero solution of (A − λI)v = 0, read from a row of A − λI.
export const eigenDirection = (a, b, c, d, l) => b !== 0 ? [b, l - a] : c !== 0 ? [l - d, c] : l === a ? [1, 0] : [0, 1]
export function eigenTrace(preset, v) {
  const [a, b, c, d] = eigenPresets[preset][1], [x, y] = v
  const output = [clean(a * x + b * y), clean(c * x + d * y)]
  const zero = x === 0 && y === 0, kept = !zero && output[0] * y - output[1] * x === 0
  const values = eigenvalues(a, b, c, d)
  return { output, zero, lambda: kept ? clean(x !== 0 ? output[0] / x : output[1] / y) : null, trace: a + d, det: a * d - b * c,
    values, directions: values.map(l => eigenDirection(a, b, c, d, l)) }
}
const signed = (n, unit = '') => (n < 0 ? ' − ' : ' + ') + (Math.abs(n) === 1 && unit ? '' : number(Math.abs(n))) + unit
function eigenFigure(s) {
  const v = [s.x, s.y], t = eigenTrace(s.preset, v)
  const reach = Math.max(4, ...v.map(Math.abs), ...t.output.map(Math.abs))
  const extent = reach > 6 ? 2 * Math.ceil(reach / 2) : reach + (reach % 2)
  const { to, body } = plane(extent, 280, extent > 6 ? 2 : 1), o = to([0, 0])
  let lines = ''
  for (const [dx, dy] of t.directions) {
    const k = extent / Math.hypot(dx, dy)
    lines += line(...to([-k * dx, -k * dy]), ...to([k * dx, k * dy]), 'study-leg')
  }
  const plot = svg(280, 280, eigenPresets[s.preset][0] + ': input ' + pair(v) + ' goes to ' + pair(t.output) +
    (t.directions.length ? '; dashed lines mark the directions the matrix keeps' : '; no direction is kept'),
    body + lines + arrow(o, to(t.output), 'study-vector') + arrow(o, to(v), 'study-first'))
  const result = t.zero ? 'v = (0, 0) has no direction, so it cannot be an eigenvector. Choose a nonzero input.' :
    t.lambda === null ? 'A sends ' + pair(v) + ' to ' + pair(t.output) + ', which lies on a different line through the origin. This input is not an eigenvector.' :
    'A sends ' + pair(v) + ' to ' + pair(t.output) + ' = ' + number(t.lambda) + ' × ' + pair(v) + '. The input keeps its line, so it is an eigenvector with eigenvalue ' + number(t.lambda) +
      (t.lambda === 0 ? ': this direction is flattened onto the origin.' : t.lambda < 0 ? ', and the arrow is reversed.' : '.')
  const equation = 'λ²' + (t.trace ? signed(-t.trace, 'λ') : '') + (t.det ? signed(t.det) : '') + ' = 0'
  const values = !t.values.length ? equation + ' has no real solution, so every arrow turns.' :
    equation + ' gives ' + (t.values.length === 1 ? 'only λ = ' + number(t.values[0]) + ', so one direction is kept.' : 'λ = ' + t.values.map(number).join(' and λ = ') + '.')
  return { plot, result, detail: '<p class="small">Trace ' + number(t.trace) + ', determinant ' + number(t.det) + '. ' + values + '</p><ul class="study-legend"><li><span class="study-swatch study-first"></span>Input v</li><li><span class="study-swatch study-vector"></span>Output Av</li></ul>' }
}

// ---------- Linear algebra: least-squares line ---------------------------------------------------
export const fitSets = [['Lesson readings (0, 0), (1, 3), (2, 3)', [[0, 0], [1, 3], [2, 3]]], ['Readings (0, 1), (2, 3), (4, 8)', [[0, 1], [2, 3], [4, 8]]]]
export function fitTrace(points, c, m) {
  const residuals = points.map(([x, y]) => clean(y - (c + m * x)))
  return { residuals, total: residuals.reduce((a, r) => a + r, 0), squares: residuals.reduce((a, r) => a + r * r, 0) }
}
export function bestFit(points) {
  const n = points.length, sx = points.reduce((a, [x]) => a + x, 0), sy = points.reduce((a, [, y]) => a + y, 0)
  const sxx = points.reduce((a, [x]) => a + x * x, 0), sxy = points.reduce((a, [x, y]) => a + x * y, 0), det = n * sxx - sx * sx
  return det ? { c: (sxx * sy - sx * sxy) / det, m: (n * sxy - sx * sy) / det } : null
}
const fx = x => 46 + 62 * x, fy = y => 196 - 17.8 * (y + 1)
const lineName = (c, m) => 'y = ' + (m ? (c ? number(c) + signed(m, 'x') : (m < 0 ? '−' : '') + (Math.abs(m) === 1 ? '' : number(Math.abs(m))) + 'x') : number(c))
const keepIn = y => Math.max(-1, Math.min(9, y))
function fitLine(c, m) {
  const ts = [0, 4]
  if (m) ts.push((-1 - c) / m, (9 - c) / m)
  const inside = ts.filter(x => x >= 0 && x <= 4 && c + m * x >= -1.0001 && c + m * x <= 9.0001).sort((p, q) => p - q)
  return inside.length ? line(fx(inside[0]), fy(c + m * inside[0]), fx(inside.at(-1)), fy(c + m * inside.at(-1)), 'study-rule') : ''
}
function fitFigure(s) {
  const points = fitSets[s.set][1], t = fitTrace(points, s.c, s.m), best = bestFit(points), least = fitTrace(points, best.c, best.m).squares
  const frame = line(46, 18, 46, 196, 'study-axis') + line(46, 196, 306, 196, 'study-axis') + line(46, fy(0), 306, fy(0), 'study-grid') +
    [0, 1, 2, 3, 4].map(x => line(fx(x), 196, fx(x), 201, 'study-axis') + label(fx(x), 213, x)).join('') +
    [0, 2, 4, 6, 8].map(y => line(41, fy(y), 46, fy(y), 'study-axis') + label(37, fy(y) + 4, y, 'end')).join('') + label(306, 226, 'x', 'end') + label(8, 12, 'y', 'start')
  const legs = points.map(([x, y]) => line(fx(x), fy(keepIn(y)), fx(x), fy(keepIn(s.c + s.m * x)), 'study-leg')).join('')
  const plot = svg(320, 230, 'Readings ' + points.map(pair).join(', ') + ' with the line ' + lineName(s.c, s.m) + ' and its residuals', frame + fitLine(s.c, s.m) + legs + points.map(([x, y]) => dot(fx(x), fy(y))).join(''))
  const atBest = Math.abs(t.squares - least) < 1e-9
  return { plot, result: 'Line ' + lineName(s.c, s.m) + '. Residuals ' + t.residuals.map(number).join(', ') + ', adding to ' + number(t.total) +
      '. Sum of squares ' + number(t.squares) + (atBest ? '. This is the least-squares line.' : ', against ' + number(least) + ' for the best line.'),
    detail: '<p class="small">' + (atBest ? 'The residuals add to zero and x × residual adds to zero: the miss is perpendicular to both columns.' :
      'Not yet the best line. Its intercept and slope are both multiples of 0.25, so the sliders can reach it exactly. Try changing one slider at a time.') + '</p>' }
}

// ---------- Calculus: a running total and its rate -----------------------------------------------
export const accumulationPresets = [['v(t) = 2t', t => 2 * t, t => t * t], ['v(t) = 3 − t', t => 3 - t, t => 3 * t - t * t / 2], ['v(t) = t² ÷ 4', t => t * t / 4, t => t ** 3 / 12]]
export function accumulationTrace(preset, t) {
  const [, v, A] = accumulationPresets[preset]
  return { v: clean(v(t)), A: clean(A(t)) }
}
function accumulateFigure(s) {
  const [name, v, A] = accumulationPresets[s.preset], r = accumulationTrace(s.preset, s.t), ts = Array.from({ length: 41 }, (_, i) => i / 10)
  const ax = t => 46 + 62 * t
  const panel = (f, top, bottom) => {
    const values = ts.map(f), low = Math.min(0, ...values), high = Math.max(0, ...values)
    return { low, high, y: value => bottom - (value - low) * (bottom - top) / (high - low) }
  }
  const rate = panel(v, 22, 126), total = panel(A, 168, 272)
  const shade = '<polygon class="study-area" points="' + [[0, 0], ...ts.filter(t => t <= s.t).map(t => [t, v(t)]), [s.t, v(s.t)], [s.t, 0]]
    .map(([t, y]) => Number(ax(t).toFixed(2)) + ',' + Number(rate.y(y).toFixed(2))).join(' ') + '"/>'
  const graph = (p, f) => path(ts.map(t => [ax(t), p.y(f(t))]), 'study-curve')
  const half = Math.min(0.5, (total.high - total.low) / 4 / Math.max(Math.abs(r.v), 1e-9))
  const frame = [rate, total].map(p => line(46, p.y(p.high), 46, p.y(p.low), 'study-axis') + line(46, p.y(0), 294, p.y(0), 'study-axis')).join('') +
    [0, 1, 2, 3, 4].map(t => line(ax(t), 272, ax(t), 277, 'study-axis') + label(ax(t), 290, t)).join('') +
    label(8, 14, 'Rate v (m/s)', 'start') + label(8, 160, 'Running total A (m)', 'start') + label(312, 310, 'Time t (s)', 'end') +
    [rate, total].map(p => label(40, p.y(p.high) + 4, number(p.high), 'end', 'study-tick') + label(40, p.y(p.low) + 4, number(p.low), 'end', 'study-tick')).join('')
  const body = frame + shade + graph(rate, v) + graph(total, A) + line(ax(s.t), rate.y(v(s.t)), ax(s.t), total.y(A(s.t)), 'study-grid') +
    line(ax(s.t - half), total.y(r.A - r.v * half), ax(s.t + half), total.y(r.A + r.v * half), 'study-tangent') + dot(ax(s.t), rate.y(r.v)) + dot(ax(s.t), total.y(r.A), 'study-new')
  const trend = r.v > 0 ? 'rising at ' + number(r.v) + ' m/s' : r.v < 0 ? 'falling at ' + number(-r.v) + ' m/s' : 'level for a moment: the rate is zero, so the total is at a peak, a dip or a pause'
  return { plot: svg(320, 316, name + ': shaded area up to t = ' + number(s.t) + ' is ' + number(r.A) + ' m; the running total is ' + trend, body),
    result: 'Up to t = ' + number(s.t) + ' s the signed area under ' + name + ' is A(' + number(s.t) + ') = ' + number(r.A) + ' m. The running total is ' + trend + (r.v ? ', the height of the rate graph at that moment.' : '.'),
    detail: '<p class="small">Area above the time axis adds to the total and area below it subtracts. The dashed segment on the lower graph has slope v(t).</p>' }
}

// ---------- Calculus: bisection and Newton's method on t² − 2 ------------------------------------
export const rootF = t => t * t - 2
export function newtonTrace(t0, n) {
  const guesses = [t0]
  for (let i = 0; i < n && guesses.at(-1) !== 0; i++) { const t = guesses.at(-1); guesses.push(t - rootF(t) / (2 * t)) }
  return guesses
}
export function bisectTrace(lo, hi, n) {
  if (rootF(lo) * rootF(hi) > 0) return null
  const brackets = [[lo, hi]]
  for (let i = 0; i < n; i++) { const [a, b] = brackets.at(-1), mid = (a + b) / 2; brackets.push(rootF(mid) < 0 ? [mid, b] : [a, mid]) }
  return brackets
}
const small = n => n >= 0.001 ? String(Number(n.toPrecision(3))) : n === 0 ? '0' : n.toExponential(1).replace('-', '−')
const nx = t => 46 + 62 * t, ny = y => 196 - (y + 3) * 178 / 17
function newtonFigure(s) {
  const frame = line(46, 18, 46, 196, 'study-axis') + line(46, 196, 306, 196, 'study-axis') + line(46, ny(0), 306, ny(0), 'study-axis') +
    [0, 1, 2, 3, 4].map(t => line(nx(t), 196, nx(t), 201, 'study-axis') + label(nx(t), 213, t)).join('') +
    [-2, 0, 4, 8, 12].map(y => line(41, ny(y), 46, ny(y), 'study-axis') + label(37, ny(y) + 4, number(y), 'end')).join('') +
    label(306, 226, 't', 'end') + label(8, 12, 'f(t) = t² − 2', 'start') + path(Array.from({ length: 41 }, (_, i) => [nx(i / 10), ny(rootF(i / 10))]), 'study-curve')
  const root = Math.SQRT2
  if (s.method === 0) {
    if (s.start === 0) {
      const marks = line(nx(0), ny(-2), nx(2.5), ny(-2), 'study-tangent') + dot(nx(0), ny(-2), 'study-new', 4)
      return { plot: svg(320, 230, 'Newton’s method at t₀ = 0: horizontal tangent line at (0, −2) never reaches zero', frame + marks),
        result: 'At t₀ = 0, the tangent slope is f′(0) = 0, so the tangent line stays flat at −2 and never crosses zero. Newton’s step divides by zero.',
        detail: '<p class="small">Switch to bisection on [0, 2] or choose a nonzero starting guess such as t₀ = 2.</p>' }
    }
    const guesses = newtonTrace(s.start, s.steps)
    let marks = ''
    guesses.slice(0, -1).forEach((t, i) => {
      const next = guesses[i + 1], show = next >= 0 && next <= 4.2
      if (show) marks += line(nx(t), ny(rootF(t)), nx(next), ny(0), 'study-tangent') + line(nx(next), ny(0), nx(next), ny(Math.min(14, rootF(next))), 'study-leg')
      marks += dot(nx(t), ny(rootF(t)), 'study-dot', 3)
    })
    const last = guesses.at(-1), outside = last < 0 || last > 4.2
    return { plot: svg(320, 230, 'Newton’s method on t² − 2 from ' + number(s.start) + ': guesses ' + guesses.map(g => g.toFixed(4)).join(', '), frame + marks + (outside ? '' : dot(nx(last), ny(rootF(last)), 'study-new', 4))),
      result: (s.steps ? s.steps + (s.steps === 1 ? ' tangent step from ' + number(s.start) + ' reaches' : ' tangent steps from ' + number(s.start) + ' reach') + ' t = ' : 'The start is t = ') + last.toFixed(6) + '. The error |t − √2| is ' + small(Math.abs(last - root)) + '.',
      detail: '<p class="small">Guesses: ' + guesses.map(g => g.toFixed(6)).join(' → ') + '. Each dashed tangent line runs from the curve to where it crosses zero, which is the next guess.</p>' }
  }
  const brackets = bisectTrace(0, s.start, s.steps)
  if (!brackets) return { plot: svg(320, 230, 'f(0) and f(' + number(s.start) + ') are both negative, so there is no bracket', frame + dot(nx(0), ny(-2)) + dot(nx(s.start), ny(rootF(s.start)))),
    result: 'f(0) = −2 and f(' + number(s.start) + ') = ' + number(rootF(s.start)) + ' are both negative, so [0, ' + number(s.start) + '] is not a bracket. Bisection cannot start until the two ends have opposite signs.', detail: '' }
  const [lo, hi] = brackets.at(-1)
  const marks = brackets.slice(1).map(([a, b], i) => { const [pa, pb] = brackets[i], mid = (pa + pb) / 2; return dot(nx(mid), ny(rootF(mid)), 'study-dot', 3) }).join('') +
    line(nx(lo), ny(0), nx(hi), ny(0), 'study-rule') + line(nx(lo), ny(0), nx(lo), ny(rootF(lo)), 'study-leg') + line(nx(hi), ny(0), nx(hi), ny(rootF(hi)), 'study-leg')
  return { plot: svg(320, 230, 'Bisection on [0, ' + number(s.start) + '] after ' + s.steps + ' halvings: bracket [' + lo.toFixed(4) + ', ' + hi.toFixed(4) + ']', frame + marks),
    result: 'After ' + s.steps + (s.steps === 1 ? ' halving' : ' halvings') + ' the bracket is [' + lo.toFixed(6) + ', ' + hi.toFixed(6) + '], width ' + small(hi - lo) + '. The root √2 ≈ 1.414214 is still inside.',
    detail: '<p class="small">Small dots are the midpoints tested. The heavy segment on the axis is the current bracket; its ends have opposite signs.</p>' }
}

// ---------- Discrete: truth tables as regions --------------------------------------------------
export const expressions = [
  ['p and q', (p, q) => p && q], ['p or q', (p, q) => p || q], ['not (p and q)', (p, q) => !(p && q)], ['(not p) or (not q)', (p, q) => !p || !q],
  ['not (p or q)', (p, q) => !(p || q)], ['(not p) and (not q)', (p, q) => !p && !q], ['if p then q', (p, q) => !p || q], ['p and not q', (p, q) => p && !q]
]
export const logicRows = (left, right) => [[false, false], [false, true], [true, false], [true, true]].map(([p, q]) =>
  ({ p, q, left: expressions[left][1](p, q), right: expressions[right][1](p, q) }))
// Region paths for circles p (centre 95, 80) and q (centre 155, 80), radius 50, meeting at (125, 40) and (125, 120).
const regions = {
  'false,false': 'M8,8H242V152H8Z M125,40 A50,50 0 1,0 125,120 A50,50 0 1,0 125,40Z',
  'false,true': 'M125,40 A50,50 0 1,1 125,120 A50,50 0 0,0 125,40Z',
  'true,false': 'M125,40 A50,50 0 1,0 125,120 A50,50 0 0,1 125,40Z',
  'true,true': 'M125,40 A50,50 0 0,1 125,120 A50,50 0 0,1 125,40Z'
}
const tf = b => b ? 'True' : 'False'
function logic(s) {
  const rows = logicRows(s.left, s.right)
  const panel = (index, key) => {
    const shaded = rows.filter(r => r[key]).map(r => '<path class="study-region" fill-rule="evenodd" d="' + regions[r.p + ',' + r.q] + '"/>').join('')
    const where = rows.filter(r => r[key]).map(r => 'p ' + tf(r.p).toLowerCase() + ', q ' + tf(r.q).toLowerCase())
    return '<figure><figcaption>' + expressions[index][0] + '</figcaption>' + svg(250, 160, expressions[index][0] + ' is true where ' + (where.length ? where.join('; ') : 'nowhere'),
      shaded + '<rect class="study-frame" x="8" y="8" width="234" height="144"/><circle class="study-set" cx="95" cy="80" r="50"/><circle class="study-set" cx="155" cy="80" r="50"/>' +
      label(30, 28, 'p') + label(220, 28, 'q')) + '</figure>'
  }
  const differ = rows.filter(r => r.left !== r.right)
  const table = '<div class="table-scroll" role="region" aria-label="Truth table for both expressions" tabindex="0"><table><thead><tr><th scope="col">p</th><th scope="col">q</th><th scope="col">' + expressions[s.left][0] + '</th><th scope="col">' + expressions[s.right][0] + '</th></tr></thead><tbody>' +
    rows.map(r => '<tr' + (r.left !== r.right ? ' class="study-mismatch"' : '') + '><th scope="row">' + tf(r.p) + '</th><td>' + tf(r.q) + '</td><td>' + tf(r.left) + '</td><td>' + tf(r.right) + (r.left !== r.right ? ' ≠' : '') + '</td></tr>').join('') + '</tbody></table></div>'
  return { plot: '<div class="study-pair">' + panel(s.left, 'left') + panel(s.right, 'right') + '</div>',
    result: differ.length ? 'Not equivalent. They disagree when ' + differ.map(r => 'p is ' + tf(r.p).toLowerCase() + ' and q is ' + tf(r.q).toLowerCase()).join(', and when ') + '.' : 'Equivalent. The shaded regions match, so the columns agree on all four rows.',
    detail: table }
}

// ---------- Discrete: product rule as a tree ---------------------------------------------------
export function treeCount(choices) {
  return { product: choices.reduce((p, k) => p * k, 1), sum: choices.reduce((p, k) => p + k, 0) }
}
function treeFigure(s) {
  const choices = [s.first, s.second, s.third], { product, sum } = treeCount(choices)
  const levels = [[{ x: 195 }]]
  choices.forEach((k, i) => {
    const count = levels[i].length * k, gap = 265 / count
    levels.push(Array.from({ length: count }, (_, j) => ({ x: 62 + gap * (j + 0.5), parent: Math.floor(j / k) })))
  })
  const y = i => 18 + i * 44
  let body = ''
  levels.forEach((row, i) => { if (i) row.forEach(n => { body += line(levels[i - 1][n.parent].x, y(i - 1), n.x, y(i), 'study-edge') }) })
  levels.forEach((row, i) => row.forEach(n => { body += dot(n.x, y(i), i === 3 ? 'study-new' : 'study-gridpoint', i === 3 ? 3.5 : 3) }))
  body += [1, 2, 3].map(i => label(4, y(i) + 4, 'Stage ' + i, 'start', 'study-tick')).join('')
  return { plot: svg(330, 160, 'Choice tree with ' + choices.join(', ') + ' choices at the three stages and ' + product + ' leaves', body),
    result: 'Each path from the top to a leaf is one outcome. ' + choices.join(' × ') + ' = ' + product + ' outcomes. Adding the choices would give ' + choices.join(' + ') + ' = ' + sum + (product === sum ? ', which happens to agree here.' : ', which counts branches at single stages, not whole paths.'),
    detail: '<p class="small">Nodes per level: ' + levels.map(row => row.length).join(', ') + '.</p>' }
}

// ---------- Discrete: odd numbers build squares -----------------------------------------------
export function oddLayers(n) {
  const layers = Array.from({ length: n }, (_, i) => 2 * i + 1)
  return { layers, total: layers.reduce((a, b) => a + b, 0) }
}
function oddsFigure(s) {
  const n = s.n, { layers, total } = oddLayers(n), size = 24, left = (240 - n * size) / 2, top = (220 - n * size) / 2
  let body = ''
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const layer = Math.max(r, c), newest = layer === n - 1
    body += dot(left + c * size + size / 2, top + (n - 1 - r) * size + size / 2, newest ? 'study-new' : 'study-gridpoint', newest ? 6 : 5)
  }
  return { plot: svg(240, 220, n + ' by ' + n + ' square of ' + total + ' dots; the newest L-shaped layer has ' + layers.at(-1) + ' dots', body),
    result: 'Layers ' + layers.join(' + ') + ' = ' + total + ' = ' + n + '². The newest layer has 2 × ' + n + ' − 1 = ' + layers.at(-1) + ' dots: ' + (n - 1) + ' along the top, ' + (n - 1) + ' up the side and 1 in the corner.',
    detail: n > 1 ? '<p class="small">Inductive step from k = ' + (n - 1) + ': ' + (n - 1) + '² + ' + layers.at(-1) + ' = ' + total + ' = ' + n + '².</p>' : '<p class="small">Base case: one dot, 1 = 1².</p>' }
}

// ---------- Discrete: halving search window ----------------------------------------------------
export const searchItems = [3, 8, 12, 15, 21, 30, 42]
export function searchTrace(items, target) {
  let lo = 0, hi = items.length
  const passes = [{ lo, hi }]
  while (lo < hi) {
    const mid = (lo + hi) >> 1, smaller = items[mid] < target
    if (smaller) lo = mid + 1; else hi = mid
    passes.at(-1).mid = mid
    passes.at(-1).smaller = smaller
    passes.push({ lo, hi })
  }
  return passes
}
function search(s) {
  const passes = searchTrace(searchItems, s.target), shown = Math.min(s.pass, passes.length - 1), state = passes[shown]
  const cells = searchItems.map((item, i) => {
    const x = 14 + i * 44, zone = i < state.lo ? 'study-below' : i >= state.hi ? 'study-above' : 'study-open'
    return '<rect class="' + zone + (i === state.mid && state.hi > state.lo ? ' study-probe' : '') + '" x="' + x + '" y="34" width="40" height="40" rx="4"/>' +
      label(x + 20, 59, item) + label(x + 20, 92, i, 'middle', 'study-tick')
  }).join('')
  const marker = (i, text, y) => { const x = 14 + i * 44 - 2; return line(x, 26, x, 80, 'study-now') + label(x, y, text) }
  const body = cells + marker(state.lo, 'lo', 18) + (state.hi !== state.lo ? marker(state.hi, 'hi', 18) : '') + label(14, 118, 'Position', 'start', 'study-tick')
  const head = shown === 0 ? 'Before the first pass: lo = 0 and hi = 7. Both known regions are empty.' : 'After pass ' + shown + ': lo = ' + state.lo + ' and hi = ' + state.hi + '.'
  const next = state.lo < state.hi ? ' Next probe: items[' + state.mid + '] = ' + searchItems[state.mid] + (state.smaller ? ' < ' : ' ≥ ') + s.target + ', so ' + (state.smaller ? 'lo becomes ' + (state.mid + 1) : 'hi becomes ' + state.mid) + '.' :
    ' The window is empty, so the loop stops. Position ' + state.lo + (state.lo < searchItems.length ? ' holds the first item at least ' + s.target + '.' : ' is the length of the list: no item is at least ' + s.target + '.')
  return { plot: svg(330, 126, 'Sorted list with the search window from ' + state.lo + ' to ' + state.hi, body),
    result: head + ' Every item before lo is smaller than ' + s.target + '; every item from hi onward is at least ' + s.target + '.' + next,
    detail: s.pass > shown ? '<p class="small">This search finished after ' + (passes.length - 1) + ' passes, so later passes show the final window.</p>' : '' }
}

// ---------- Discrete: parity machine -----------------------------------------------------------
export const parityInputs = ['1011', '0110', '1101', '0000', '1111']
export function parityTrace(bits) {
  const states = ['even']
  for (const bit of bits) states.push(bit === '1' ? (states.at(-1) === 'even' ? 'odd' : 'even') : states.at(-1))
  return states
}
function machine(s) {
  const bits = parityInputs[s.input], states = parityTrace(bits), read = s.read, state = states[read], used = read ? bits[read - 1] : null, from = read ? states[read - 1] : null
  const node = (name, x) => '<circle class="study-state' + (state === name ? ' study-current' : '') + '" cx="' + x + '" cy="74" r="30"/>' +
    (name === 'even' ? '<circle class="study-state-ring" cx="' + x + '" cy="74" r="24"/>' : '') + label(x, 79, name)
  const hot = (f, b) => used === b && from === f ? ' study-used' : ''
  const body = '<path class="study-edge' + hot('even', '1') + '" d="M108,56 Q165,18 222,56"/><polygon class="study-head' + hot('even', '1') + '" points="222,56 210,52 215,61"/>' + label(165, 30, '1') +
    '<path class="study-edge' + hot('odd', '1') + '" d="M222,92 Q165,130 108,92"/><polygon class="study-head' + hot('odd', '1') + '" points="108,92 120,96 115,87"/>' + label(165, 128, '1') +
    '<path class="study-edge' + hot('even', '0') + '" d="M64,52 C40,6 116,6 92,52"/><polygon class="study-head' + hot('even', '0') + '" points="92,52 85,43 95,42"/>' + label(78, 14, '0') +
    '<path class="study-edge' + hot('odd', '0') + '" d="M238,52 C214,6 290,6 266,52"/><polygon class="study-head' + hot('odd', '0') + '" points="266,52 259,43 269,42"/>' + label(252, 14, '0') +
    node('even', 78) + node('odd', 252) + label(78, 120, 'start, accept', 'middle', 'study-tick') +
    [...bits].map((b, i) => '<rect class="' + (i < read ? 'study-below' : 'study-open') + (i === read - 1 ? ' study-probe' : '') + '" x="' + (105 + i * 32) + '" y="146" width="28" height="28" rx="3"/>' + label(119 + i * 32, 165, b)).join('') +
    label(100, 165, 'Input', 'end', 'study-tick')
  const result = read === 0 ? 'Start in even before reading ' + bits + '.' :
    'Read symbol ' + read + ' (' + used + '): step["' + from + '"]["' + used + '"] = ' + state + '.' + (read === bits.length ? ' Input finished in ' + state + ', so it is ' + (state === 'even' ? 'accepted.' : 'rejected.') : '')
  return { plot: svg(330, 184, 'Parity machine in state ' + state + ' after reading ' + read + ' of ' + bits.length + ' symbols', body), result,
    detail: '<p class="small">States so far: ' + states.slice(0, read + 1).join(' → ') + '.</p>' }
}

// ---------- Discrete: Pascal's triangle ---------------------------------------------------------
export function pascalRows(n) {
  const rows = [[1]]
  for (let r = 1; r <= n; r++) rows.push(Array.from({ length: r + 1 }, (_, c) => c === 0 || c === r ? 1 : rows[r - 1][c - 1] + rows[r - 1][c]))
  return rows
}
function pascalFigure(s) {
  const n = s.n, k = Math.min(s.k, n), rows = pascalRows(n), value = rows[n][k]
  const at = (r, c) => [165 + (c - r / 2) * 34, 22 + r * 22]
  const parents = k > 0 && k < n ? [[n - 1, k - 1], [n - 1, k]] : []
  let body = ''
  rows.forEach((row, r) => row.forEach((entry, c) => {
    const [x, y] = at(r, c), target = r === n && c === k, parent = parents.some(([pr, pc]) => pr === r && pc === c)
    if (target || parent) body += '<rect class="' + (target ? 'study-below study-probe' : 'study-below') + '" x="' + (x - 16) + '" y="' + (y - 13) + '" width="32" height="18" rx="4"/>'
    body += label(x, y, entry, 'middle', target || parent ? 'study-big' : '')
  }))
  body += label(4, at(n, 0)[1], 'n = ' + n, 'start', 'study-tick')
  const sum = rows[n].reduce((a, b) => a + b, 0)
  const result = parents.length
    ? 'C(' + n + ', ' + k + ') = C(' + (n - 1) + ', ' + (k - 1) + ') + C(' + (n - 1) + ', ' + k + ') = ' + rows[n - 1][k - 1] + ' + ' + rows[n - 1][k] + ' = ' + value + '. Groups with one fixed item plus groups without it.'
    : 'C(' + n + ', ' + k + ') = 1. ' + (k === 0 ? 'There is one way to choose nothing.' : 'There is one way to choose everything.')
  return { plot: svg(330, 22 + n * 22 + 14, 'Pascal’s triangle to row ' + n + ' with C(' + n + ', ' + k + ') = ' + value + ' highlighted' + (parents.length ? ' above its two parents' : ''), body),
    result, detail: '<p class="small">Row ' + n + ': ' + rows[n].join(', ') + '. Its sum is ' + sum + ' = 2' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[n] + ', one entry for each subset size.' +
      (s.k > n ? ' k cannot exceed n, so k = ' + n + ' is shown.' : '') + '</p>' }
}

// ---------- Discrete: stepping around a clock ---------------------------------------------------
export const gcd = (a, b) => b ? gcd(b, a % b) : a
export function clockWalk(m, step) {
  const visited = [0]
  for (let p = step % m; p !== 0; p = (p + step) % m) visited.push(p)
  return visited
}
function clockFigure(s) {
  const m = s.m, step = s.step, walk = clockWalk(m, step), centre = [120, 115], radius = 85
  const at = i => [centre[0] + radius * Math.sin(2 * Math.PI * i / m), centre[1] - radius * Math.cos(2 * Math.PI * i / m)]
  let body = '<circle class="study-set" cx="' + centre[0] + '" cy="' + centre[1] + '" r="' + radius + '"/>'
  body += path([...walk, 0].map(at), 'study-rule')
  for (let i = 0; i < m; i++) {
    const [x, y] = at(i), hit = walk.includes(i), out = [centre[0] + (radius + 17) * Math.sin(2 * Math.PI * i / m), centre[1] - (radius + 17) * Math.cos(2 * Math.PI * i / m) + 4]
    body += dot(x, y, hit ? 'study-new' : 'study-gridpoint', hit ? 6 : 4) + label(out[0], out[1], i, 'middle', hit ? '' : 'study-tick')
  }
  const g = gcd(m, step)
  return { plot: svg(240, 230, 'Clock of ' + m + ' positions; steps of ' + step + ' from 0 visit ' + walk.length + ' positions: ' + walk.join(', '), body),
    result: 'Steps of ' + step + ' modulo ' + m + ' visit ' + walk.join(', ') + ', then return to 0. That is ' + walk.length + (walk.length === 1 ? ' position.' : ' positions.') + (walk.length === m ? ' Every position is reached.' : ' The others are never reached.'),
    detail: '<p class="small">gcd(' + m + ', ' + step + ') = ' + g + ' and ' + m + ' ÷ ' + g + ' = ' + m / g + '. With only ' + m + ' positions, some position must repeat within ' + m + ' steps: the pigeonhole principle.</p>' }
}

// ---------- Discrete: three recurrences ---------------------------------------------------------
export const recurrencePresets = [
  ['Tower moves: M(n) = 2M(n − 1) + 1', 1, (prev, n) => 2 * prev + 1, n => 2 ** n - 1, '2ⁿ − 1'],
  ['Pairs: W(n) = W(n − 1) + (n − 1)', 0, (prev, n) => prev + n - 1, n => n * (n - 1) / 2, 'n(n − 1)/2'],
  ['Halving probes: P(n) = 1 + P(n // 2)', 1, null, n => n.toString(2).length, 'the number of binary digits of n']
]
export function recurrenceTerms(preset, n) {
  const [, first, rule] = recurrencePresets[preset], terms = [first]
  for (let i = 2; i <= n; i++) terms.push(rule ? rule(terms.at(-1), i) : 1 + terms[Math.floor(i / 2) - 1])
  return terms
}
function recurrenceFigure(s) {
  const [name, , , closed, form] = recurrencePresets[s.preset], terms = recurrenceTerms(s.preset, s.n), top = Math.max(1, ...terms)
  let body = line(20, 160, 320, 160, 'study-axis')
  terms.forEach((t, i) => {
    const h = 130 * t / top, x = 26 + i * 29
    body += '<rect class="' + (i === terms.length - 1 ? 'study-carried study-probe' : 'study-carried') + '" x="' + x + '" y="' + (160 - h) + '" width="22" height="' + h + '"/>' +
      label(x + 11, 154 - h, t, 'middle', 'study-tick') + label(x + 11, 174, i + 1, 'middle', 'study-tick')
  })
  const last = terms.at(-1)
  return { plot: svg(330, 182, name + ' for n = 1 to ' + s.n + ': ' + terms.join(', '), body),
    result: name + ' gives ' + terms.join(', ') + '. The closed form ' + form + ' gives ' + closed(s.n) + ' at n = ' + s.n + (closed(s.n) === last ? ', which agrees.' : '.'),
    detail: '<p class="small">Bars share one scale up to ' + top + '. ' + (s.n > 1 ? 'From n = ' + (s.n - 1) + ' to ' + s.n + ' the term grows by ' + (last - terms.at(-2)) + '.' : 'This is the starting value.') + '</p>' }
}

// ---------- Discrete: breadth-first search ------------------------------------------------------
export const graphAdj = { A: ['B', 'C'], B: ['A', 'D'], C: ['A', 'D'], D: ['B', 'C', 'E'], E: ['D'], F: ['G'], G: ['F'] }
const graphAt = { A: [40, 95], B: [105, 45], C: [105, 145], D: [170, 95], E: [240, 95], F: [300, 40], G: [300, 150] }
export function bfsTrace(adj, start) {
  const dist = { [start]: 0 }, queue = [start], steps = [{ taken: null, queue: [...queue], dist: { ...dist } }]
  while (queue.length) {
    const v = queue.shift()
    for (const w of adj[v] ?? []) if (!(w in dist)) { dist[w] = dist[v] + 1; queue.push(w) }
    steps.push({ taken: v, queue: [...queue], dist: { ...dist } })
  }
  return steps
}
function bfsFigure(s) {
  const names = Object.keys(graphAdj), start = names[s.start], steps = bfsTrace(graphAdj, start), shown = Math.min(s.taken, steps.length - 1), step = steps[shown]
  const done = new Set(steps.slice(1, shown + 1).map(x => x.taken))
  let body = ''
  for (const v of names) for (const w of graphAdj[v]) if (v < w) body += line(...graphAt[v], ...graphAt[w], 'study-edge' + (step.taken && (v === step.taken || w === step.taken) && step.dist[v] !== undefined && step.dist[w] !== undefined ? ' study-used' : ''))
  for (const v of names) {
    const [x, y] = graphAt[v], cls = done.has(v) ? 'study-below' : step.queue.includes(v) ? 'study-state study-current' : 'study-state'
    body += '<circle class="' + cls + '" cx="' + x + '" cy="' + y + '" r="17"/>' + label(x, y + 4, v) +
      (v in step.dist ? label(x, y + 31, 'd = ' + step.dist[v], 'middle', 'study-tick') : '')
  }
  const known = names.filter(v => v in step.dist).map(v => v + ' ' + step.dist[v]).join(', ')
  const finished = !step.queue.length, missing = names.filter(v => !(v in step.dist))
  const result = (shown === 0 ? 'Start: ' + start + ' has distance 0 and is the only vertex in the queue.' : 'Took ' + step.taken + ' from the front of the queue. Queue now: ' + (step.queue.join(', ') || 'empty') + '.') +
    (finished ? ' The search is finished.' + (missing.length ? ' Never reached: ' + missing.join(', ') + '.' : ' Every vertex was reached.') : '')
  return { plot: svg(340, 190, 'Graph with vertices A to G during breadth-first search from ' + start + '; distances so far ' + known, body), result,
    detail: '<p class="small">Distances so far: ' + known + '.' + (s.taken > shown ? ' This search took ' + (steps.length - 1) + ' vertices in all, so later steps show the final state.' : '') + '</p>' }
}

// ---------- Discrete: topological order ---------------------------------------------------------
export const buildAdj = {
  fetch: ['compile', 'docs'],
  compile: ['test', 'package'],
  docs: ['release'],
  test: ['release'],
  package: ['release'],
  release: []
}
export const topoPresets = [
  ['Build tasks', buildAdj],
  ['Add test → fetch', { ...buildAdj, test: [...buildAdj.test, 'fetch'] }],
  ['Empty graph (0 tasks)', {}]
]
const buildAt = { fetch: [39, 77], compile: [142, 105], docs: [142, 174], test: [246, 37], package: [246, 108], release: [340, 160] }

export function kahnTrace(adj) {
  const vertices = [...new Set([...Object.keys(adj), ...Object.values(adj).flat()])]
  const indeg = Object.fromEntries(vertices.map(v => [v, 0]))
  for (const successors of Object.values(adj)) for (const w of successors) indeg[w]++
  const queue = vertices.filter(v => indeg[v] === 0)
  const order = []
  const snapshot = taken => ({ taken, queue: [...queue], indeg: { ...indeg }, order: [...order] })
  const steps = [snapshot(null)]
  while (queue.length) {
    const v = queue.shift()
    order.push(v)
    const successors = Object.hasOwn(adj, v) ? adj[v] : []
    for (const w of successors) {
      indeg[w]--
      if (indeg[w] === 0) queue.push(w)
    }
    steps.push(snapshot(v))
  }
  return steps
}

function topoFigure(s) {
  const [, adj] = topoPresets[s.preset]
  const names = Object.keys(adj)
  if (!names.length) {
    return {
      plot: svg(380, 212, 'Empty dependency graph with 0 tasks and no cycle.', label(190, 108, '0 tasks · vacuously acyclic', 'middle', 'study-tick')),
      result: 'Empty graph: 0 tasks, queue empty, order []. Every task (0 of 0) was taken with no cycle.',
      detail: '<p class="small">Zero vertices and zero dependencies: no cycle exists.</p>'
    }
  }
  const steps = kahnTrace(adj)
  const shown = Math.min(s.taken, steps.length - 1)
  const { taken, queue, indeg, order } = steps[shown]
  const radius = 30
  const edges = []
  let body = ''
  for (const v of names) for (const w of adj[v]) {
    const [x, y] = buildAt[v], [u, t] = buildAt[w]
    const trim = (radius + 2) / Math.hypot(u - x, t - y)
    body += arrow([x + trim * (u - x), y + trim * (t - y)],
      [u - trim * (u - x), t - trim * (t - y)], 'study-edge')
    edges.push(v + ' → ' + w)
  }
  for (const v of names) {
    const [x, y] = buildAt[v]
    const cls = order.includes(v) ? 'study-below' : queue.includes(v) ? 'study-state study-current' : 'study-state'
    body += dot(x, y, cls, radius) + label(x, y - 1, v) +
      label(x, y + 14, 'in ' + indeg[v], 'middle', 'study-tick')
  }
  const remaining = names.filter(v => !order.includes(v))
  let result = (taken === null ? 'Starting state.' : 'Took ' + taken + ' from the front of the queue.') +
    ' Queue: ' + (queue.join(', ') || 'empty') + '. Order so far: ' + (order.join(', ') || 'empty') + '.'
  if (!queue.length) result += remaining.length
    ? ' No task is ready, so the order stops short. Still waiting: ' + remaining.join(', ') + '. A cycle among them blocks the rest.'
    : ' Every task was taken.'
  const degrees = names.map(v => v + ' = ' + indeg[v]).join(', ')
  return {
    plot: svg(380, 212, 'Build task dependency graph. ' + result + ' In-degrees: ' + degrees + '.', body),
    result,
    detail: '<p class="small">In-degrees: ' + degrees + '.</p><p class="small">Dependencies: ' + edges.join(', ') + '.</p>'
  }
}

// ---------- Discrete: a fixed number of bits on a clock ----------------------------------------
const mod = (a, m) => ((a % m) + m) % m
export function bitsTrace(width, x, add) {
  const m = 2 ** width, half = m / 2, start = mod(x, m), end = mod(start + add, m)
  const signed = u => u >= half ? u - m : u
  const bits = u => u.toString(2).padStart(width, '0')
  return { m, start, end, startBits: bits(start), endBits: bits(end), signedStart: signed(start), signedEnd: signed(end),
    fits: x >= -half && x < m, unsignedWrap: start + add !== end, signedWrap: signed(start) + add !== signed(end),
    steps: Array.from({ length: Math.min(add, m) + 1 }, (_, i) => mod(start + i, m)) }
}
function bitsFigure(s) {
  const width = s.width, t = bitsTrace(width, s.x, s.add), centre = [130, 122], radius = 78
  const angle = i => 2 * Math.PI * (i + 0.5) / t.m
  const at = (i, r = radius) => [centre[0] + r * Math.sin(angle(i)), centre[1] - r * Math.cos(angle(i))]
  const breakAt = (i, cls) => { const a = 2 * Math.PI * i / t.m; return line(centre[0] + 52 * Math.sin(a), centre[1] - 52 * Math.cos(a), centre[0] + 104 * Math.sin(a), centre[1] - 104 * Math.cos(a), cls) }
  let body = '<circle class="study-set" cx="' + centre[0] + '" cy="' + centre[1] + '" r="' + radius + '"/>'
  body += breakAt(0, 'study-axis') + breakAt(t.m / 2, 'study-rule')
  if (s.add > 0) body += path(t.steps.map(i => at(i)), 'study-rule')
  for (let i = 0; i < t.m; i++) {
    const [x, y] = at(i), [ox, oy] = at(i, radius + 24), [ix, iy] = at(i, radius - 24)
    const mark = i === t.end ? 'study-new' : i === t.start ? 'study-dot' : 'study-gridpoint'
    body += dot(x, y, mark, i === t.start || i === t.end ? 6 : 4) + label(ox, oy + 4, i.toString(2).padStart(width, '0'), 'middle', i === t.start || i === t.end ? '' : 'study-tick') +
      label(ix, iy + 4, number(i >= t.m / 2 ? i - t.m : i), 'middle', 'study-tick')
  }
  const sumU = t.start + s.add, sumS = t.signedStart + s.add
  const stored = (t.fits ? '' : s.x + ' does not fit in ' + width + ' bits, so only ' + t.startBits + ' is kept. ') +
    number(s.x) + ' is stored as ' + t.startBits + '. '
  const result = stored + (s.add === 0 ? 'Add something to move around the circle.' :
    'Adding ' + s.add + ' moves ' + s.add + (s.add === 1 ? ' step' : ' steps') + ' to ' + t.endBits + '. Unsigned: ' + t.start + ' + ' + s.add + ' = ' + sumU +
    (t.unsignedWrap ? ', but ' + t.endBits + ' reads ' + t.end + ': it wrapped past 0.' : ', correct.') + ' Signed: ' + number(t.signedStart) + ' + ' + s.add + ' = ' + number(sumS) +
    (t.signedWrap ? ', but ' + t.endBits + ' reads ' + number(t.signedEnd) + ': it crossed the signed break.' : ', correct.'))
  return { plot: svg(260, 246, width + '-bit patterns around a circle. ' + number(s.x) + ' is stored as ' + t.startBits + '; adding ' + s.add + ' reaches ' + t.endBits +
      ', which reads ' + t.end + ' unsigned and ' + number(t.signedEnd) + ' signed', body), result,
    detail: '<p class="small">' + width + ' bits have ' + t.m + ' patterns. Unsigned range 0 to ' + (t.m - 1) + ', breaking between ' + (t.m - 1) + ' and 0 (thin line). Two’s complement range ' + number(-t.m / 2) + ' to ' + (t.m / 2 - 1) + ', breaking between ' + (t.m / 2 - 1) + ' and ' + number(-t.m / 2) + ' (heavy line).</p>' }
}

// ---------- Discrete: bitwise operators on four bits --------------------------------------------
export const bitwiseOps = [['and', '&'], ['or', '|'], ['xor', '^'], ['clear (and not)', '& ~'], ['shift left', '<<'], ['shift right', '>>']]
export function bitwiseTrace(op, a, b, width = 4) {
  const m = 2 ** width, bits = u => u.toString(2).padStart(width, '0'), shift = op >= 4
  const full = [a & b, a | b, a ^ b, a & ~b & (m - 1), a * 2 ** b, Math.floor(a / 2 ** b)][op]
  const result = full % m
  const lost = op === 4 ? Math.floor(full / m) : op === 5 ? a % 2 ** Math.min(b, width) : 0
  return { symbol: bitwiseOps[op][1], shift, aBits: bits(a), bBits: shift ? null : bits(b), result, resultBits: bits(result),
    lost, changed: [...bits(result)].filter((bit, i) => bit !== bits(a)[i]).length }
}
const bitwiseRules = [
  'A result bit is 1 only where a and b both have a 1. Used as a mask, b keeps the bits of a where it has a 1 and clears the rest.',
  'A result bit is 1 where a or b has a 1. Used as a mask, b sets the bits where it has a 1 and leaves the others.',
  'A result bit is 1 where a and b differ. Used as a mask, b flips the bits of a where it has a 1.',
  'The 1s of b are cleared in a, and every other bit of a is kept.'
]
function bitwiseFigure(s) {
  const t = bitwiseTrace(s.op, s.a, s.b), places = [8, 4, 2, 1], x0 = 70, w = 40
  const cell = (bit, x, y, probe) => '<rect class="' + (bit === '1' ? 'study-below' : 'study-open') + (probe ? ' study-probe' : '') + '" x="' + x + '" y="' + y + '" width="34" height="30" rx="3"/>' + label(x + 17, y + 20, bit)
  const row = (name, bitString, y, value, probe = () => false) => label(x0 - 10, y + 20, name, 'end', 'study-tick') +
    [...bitString].map((bit, i) => cell(bit, x0 + i * w, y, probe(i))).join('') + label(x0 + 4 * w + 6, y + 20, '= ' + value, 'start')
  let body = places.map((p, i) => label(x0 + i * w + 17, 16, p, 'middle', 'study-tick')).join('')
  body += row('a', t.aBits, 26, s.a)
  body += t.shift ? label(x0 + 2 * w, 92, t.symbol + ' ' + s.b, 'middle') : row(t.symbol === '& ~' ? '~b' : 'b', t.symbol === '& ~' ? (~s.b & 15).toString(2).padStart(4, '0') : t.bBits, 70, t.symbol === '& ~' ? (~s.b & 15) : s.b)
  body += line(x0 - 6, 112, x0 + 4 * w, 112, 'study-axis')
  body += row('result', t.resultBits, 120, t.result, i => t.resultBits[i] !== t.aBits[i])
  const expression = t.aBits + ' ' + t.symbol + (t.shift ? ' ' + s.b : (t.symbol === '& ~' ? '' : ' ') + t.bBits) + ' = ' + t.resultBits + ' = ' + t.result + '.'
  let result = expression + ' '
  if (!t.shift) result += bitwiseRules[s.op]
  else if (s.op === 4) result += t.lost ? 'Without the four-bit limit it would be ' + s.a + ' × ' + 2 ** s.b + ' = ' + s.a * 2 ** s.b + '. The bits worth ' + t.lost * 16 + ' fell off the top, so only ' + t.result + ' = ' + s.a * 2 ** s.b + ' mod 16 is kept.' :
    'Every bit moves ' + s.b + (s.b === 1 ? ' place' : ' places') + ' to the left, which multiplies by 2' + (s.b === 1 ? '' : ' to the power ' + s.b) + ': ' + s.a + ' × ' + 2 ** s.b + ' = ' + t.result + '.'
  else result += 'Every bit moves ' + s.b + (s.b === 1 ? ' place' : ' places') + ' to the right, which is ' + s.a + ' // ' + 2 ** s.b + ' = ' + t.result + '.' + (t.lost ? ' The low bits, worth ' + t.lost + ', fell off the bottom.' : '')
  result += ' Outlined result bits differ from a: ' + (t.changed === 1 ? '1 changed.' : t.changed + ' changed.')
  return { plot: svg(260, 160, 'Four-bit ' + bitwiseOps[s.op][0] + ': ' + expression, body), result,
    detail: '<p class="small">In hexadecimal, one digit for four bits: a = 0x' + s.a.toString(16) + (t.shift ? '' : ', b = 0x' + s.b.toString(16)) + ', result = 0x' + t.result.toString(16) + '.</p>' }
}

export const mathFigures = {
  moves: { title: 'Add and scale two moves', prompt: 'Move a is fixed at (3, −2). Before changing b, predict the sum and the sign of the dot product. Find a nonzero b that makes the dot product zero.',
    presets: [
      { label: 'Default (3,−2) + (−1,4)', values: { bx: -1, by: 4, k: -2 } },
      { label: 'Perpendicular (dot = 0)', values: { bx: 2, by: 3, k: 1 } },
      { label: 'Opposite (cancel to 0)', values: { bx: -3, by: 2, k: 1 } },
      { label: 'Zero vector b = (0,0)', values: { bx: 0, by: 0, k: -2 } }
    ],
    controls: [group('Move b', [slider('bx', 'Horizontal', -4, 4, -1), slider('by', 'Vertical', -4, 4, 4)]), slider('k', 'Scale a by', -2, 2, -2)],
    draw: moves, key: 'Move b starts at the tip of a, so the sum arrow joins the origin to where the route ends. Both axes use the same scale.',
    places: { lesson: ['math-vector-arithmetic'], parts: ['add-and-scale'] } },
  grid: { title: 'Where the unit arrows go', prompt: 'A matrix moves the whole grid. Its first column is where e₁ = (1, 0) lands and its second column is where e₂ = (0, 1) lands. Predict where v lands, then reveal. Then change one column and find an input that is unaffected.',
    presets: [
      { label: 'Shear (default)', values: { preset: 0, x: 1, y: 2 } },
      { label: 'Reflection (det = −1)', values: { preset: 2, x: 1, y: 2 } },
      { label: 'Collapse onto x-axis (det = 0)', values: { preset: 3, x: 1, y: 2 } },
      { label: 'Vertical input lost in collapse', values: { preset: 3, x: 0, y: 2 } }
    ],
    controls: [choice('preset', 'Starting rule', gridPresets.map(([n]) => n)),
      group('Matrix rows', [slider('a', 'Row 1, column 1', -2, 2, 1), slider('b', 'Row 1, column 2', -2, 2, 1), slider('c', 'Row 2, column 1', -2, 2, 0), slider('d', 'Row 2, column 2', -2, 2, 1)]),
      group('Input v', [slider('x', 'x', -2, 2, 1), slider('y', 'y', -2, 2, 2)])],
    predict: { fields: [{ key: 'px', name: 'Predicted x', min: -8, max: 8 }, { key: 'py', name: 'Predicted y', min: -8, max: 8 }], button: 'Reveal the output' },
    change: gridChange, draw: grid, key: 'Solid arrow: e₁ and its image. Dashed arrow: e₂ and its image. Heavy arrow: v. Both panels share one scale; only the patch −2 ≤ x, y ≤ 2 is drawn.',
    places: { lesson: ['math-matrix-rows'], parts: ['row-column-views'] } },
  chord: { title: 'Read an average rate from a chord', prompt: 'The cart follows s = t². Pick two readings. Predict the rise, the run and their ratio before moving the second reading. Compare two intervals of the same length.',
    presets: [
      { label: '1 s to 3 s (4 m/s)', values: { start: 1, end: 3 } },
      { label: 'Reverse 3 s to 1 s', values: { start: 3, end: 1 } },
      { label: 'Zero duration (undefined)', values: { start: 2, end: 2 } }
    ],
    controls: [slider('start', 'First reading (s)', 0, 4, 1, 0.5), slider('end', 'Second reading (s)', 0, 4, 3, 0.5)],
    draw: chord, key: 'The curve is the position rule. The straight chord joins the two readings; its steepness is the average velocity. Dotted legs show the run and rise.',
    places: { lesson: ['math-average-rate'], parts: ['average-velocity'] } },
  secant: { title: 'Shrink a secant towards the tangent', prompt: 'At 2 s a cart is at 4 m. Can you tell if it stops? Drag across the graph or change the width to inspect nearby positions.',
    presets: [
      { label: 'Smooth right (h = 1)', values: { curve: 0, side: 0, h: 1 } },
      { label: 'Smooth left (h = 0.5)', values: { curve: 0, side: 1, h: 0.5 } },
      { label: 'Sharp turn', values: { curve: 1, side: 0, h: 0.5 } },
      { label: 'Rounded turn', values: { curve: 2, side: 0, h: 0.5 } }
    ],
    controls: [slider('h', 'Width h (s)', 0.125, 2, 1, 0.125), choice('side', 'Second point', ['Right of 2 (2 + h)', 'Left of 2 (2 − h)']), choice('curve', 'Curve', ['Smooth s(t) = t²', 'Corner s(t) = |t − 2| + 4', 'Rounded s(t) = (t − 2)² + 4'], 0)],
    draw: secant, followUp: secantChallenge, transfer: secantTransfer,
    scrub: { values(x) {
      const offset = (x - tx(2)) / 62
      return { h: Math.max(1, Math.min(16, Math.round(Math.abs(offset) * 8))) / 8, side: offset < 0 ? 1 : 0 }
    } },
    key: 'The solid segment uses the selected side. In comparison the dashed segment uses the other side. The dotted chord spans both halves.',
    places: { lesson: ['math-secant-refinement', 'physics-graphs'], parts: ['secant-and-tangent', 'physics-graphs'] } },
  logic: { title: 'Compare two expressions as regions', prompt: 'Each circle holds the cases where its proposition is true. Predict whether the shaded regions will match, then choose a tempting mistake and find the rows where it fails.',
    presets: [
      { label: 'De Morgan 1 (equivalent)', values: { left: 2, right: 3 } },
      { label: 'Tempting mistake (2 rows differ)', values: { left: 2, right: 5 } },
      { label: 'Vacuous truth (if p then q)', values: { left: 6, right: 0 } }
    ],
    controls: [choice('left', 'Left expression', expressions.map(([n]) => n), 2), choice('right', 'Right expression', expressions.map(([n]) => n), 3)],
    draw: logic, key: 'Shading marks every case where the expression is true. Each of the four regions is one row of the truth table; rows marked ≠ disagree.',
    places: { lesson: ['math-logic-truth-tables'], parts: ['equivalence'] } },
  window: { title: 'Watch the search window keep its invariant', prompt: 'Before advancing, predict lo and hi after the next pass. Try a target that is in the list, one between items, and one larger than every item.',
    presets: [
      { label: 'Target 21 (found at 4)', values: { target: 21, pass: 3 } },
      { label: 'Target 10 (between items)', values: { target: 10, pass: 3 } },
      { label: 'Target 45 (past end)', values: { target: 45, pass: 3 } }
    ],
    controls: [slider('target', 'Target', 0, 45, 21), slider('pass', 'Passes completed', 0, 3, 0)],
    draw: search, key: 'Filled cells before lo are known to be smaller than the target. Dashed cells from hi onward are known to be at least the target. Open cells are undecided; the outlined cell is the next probe.',
    places: { lesson: ['math-loop-invariant'], parts: ['search-window'] } },
  parity: { title: 'Run the parity machine one symbol at a time', prompt: 'Predict the state after each symbol before advancing. Which inputs end in the accepting state?',
    presets: [
      { label: '1011 (odd · rejected)', values: { input: 0, read: 4 } },
      { label: '0110 (even · accepted)', values: { input: 1, read: 4 } },
      { label: '0000 (stays even)', values: { input: 3, read: 4 } }
    ],
    controls: [choice('input', 'Input', parityInputs), slider('read', 'Symbols read', 0, 4, 0)],
    draw: machine, key: 'The highlighted circle is the current state. The double circle marks the accepting state. The last transition used is drawn heavier.',
    places: { lesson: ['math-state-machine'], parts: ['run-the-machine'] } },
  area: { title: 'Watch the unit square change area', prompt: 'The dashed square has area 1. Predict ad − bc before changing a slider, then find a matrix with no zero entries that flattens the square, and one that turns it over.',
    presets: [
      { label: 'Stretch-shear (det = 2)', values: { a: 2, b: 1, c: 0, d: 1 } },
      { label: 'Reflection (det < 0)', values: { a: 1, b: 0, c: 0, d: -1 } },
      { label: 'No zeros yet det = 0', values: { a: 1, b: 2, c: 1, d: 2 } },
      { label: 'Zero column (det = 0)', values: { a: 2, b: 0, c: 1, d: 0 } }
    ],
    controls: [group('Matrix rows', [slider('a', 'Row 1, column 1', -2, 2, 2), slider('b', 'Row 1, column 2', -2, 2, 1), slider('c', 'Row 2, column 1', -2, 2, 0), slider('d', 'Row 2, column 2', -2, 2, 1)])],
    draw: area, key: 'Dashed outline: the unit square. Shaded: its image. Solid arrow: column 1. Dashed arrow: column 2. Both axes use the same scale.',
    places: { lesson: ['math-determinant-area'], parts: ['square-to-parallelogram'] } },
  undo: { title: 'Send an input out and bring it back', prompt: 'Predict where v lands and what the inverse matrix will be. Then choose the collapsing rule and find a second input with the same output.',
    presets: [
      { label: 'Shear (invertible)', values: { preset: 0, x: 1, y: 1 } },
      { label: 'Reflection (self-inverse)', values: { preset: 3, x: 1, y: 2 } },
      { label: 'Singular det = 0 (no inverse)', values: { preset: 4, x: 1, y: 1 } }
    ],
    controls: [choice('preset', 'Rule A', undoPresets.map(([n]) => n)), group('Input v', [slider('x', 'x', -2, 2, 1), slider('y', 'y', -2, 2, 1)])],
    draw: undoFigure, key: 'Solid arrow: input v. Heavy arrow: output Av. Dotted arrow: the inverse carrying Av back to v. For the collapsing rule a dashed arrow shows another input with the same output.',
    places: { lesson: ['math-inverse-undo'], parts: ['undo-simple-rules'] } },
  tangent: { title: 'Predict along the tangent line', prompt: 'Choose a starting time and a step. Predict the tangent-line value and the gap to the curve before moving the step. Does the gap depend on the starting time?',
    presets: [
      { label: 'Forward h = 0.5', values: { t0: 2, h: 0.5 } },
      { label: 'Backward h = −0.5', values: { t0: 2, h: -0.5 } },
      { label: 'Large step h = 1 (gap = 1)', values: { t0: 2, h: 1 } }
    ],
    controls: [slider('t0', 'Starting time (s)', 1, 3, 2, 0.5), slider('h', 'Step h (s)', -1, 1, 0.5, 0.25)],
    draw: tangentFigure, key: 'Solid curve: s = t². Dashed line: the tangent at the starting time. Dotted segment: the gap between the prediction (small dot) and the model.',
    places: { lesson: ['math-tangent-line'], parts: ['tangent-prediction'] } },
  euler: { title: 'Follow Euler’s steps under the curve', prompt: 'Predict whether the steps end above or below the curve, and roughly how much the error shrinks when you double the number of steps.',
    presets: [
      { label: 'Growth (4 steps)', values: { model: 0, steps: 2 } },
      { label: 'Decay overshoot (1 step)', values: { model: 1, steps: 0 } },
      { label: 'Decay oscillation (2 steps)', values: { model: 1, steps: 1 } },
      { label: 'Decay settled (16 steps)', values: { model: 1, steps: 4 } }
    ],
    controls: [choice('steps', 'Number of steps', eulerCounts.map(n => n + (n === 1 ? ' step' : ' steps')), 1), choice('model', 'Model', ['Growth y′ = y', 'Fast decay y′ = −3y'], 0)],
    draw: eulerFigure, key: 'Solid curve: the exact amount. Straight segments: Euler steps, each using the slope at its left end. The highlighted dot marks the exact value at t = 1.',
    places: { lesson: ['math-euler-steps'], parts: ['euler-by-hand'] } },
  eigen: { title: 'Find the arrows a matrix only stretches', prompt: 'Pick a rule and an input. Predict whether Av stays on the line through v before looking, then hunt for every input that does. Which rule has no such input at all?',
    presets: [
      { label: 'Stretch λ = 3 along (1,1)', values: { preset: 0, x: 1, y: 1 } },
      { label: 'Quarter turn (no real λ)', values: { preset: 3, x: 1, y: 0 } },
      { label: 'Shear (only 1 line)', values: { preset: 2, x: 1, y: 0 } },
      { label: 'Singular λ = 0 along (2,−1)', values: { preset: 4, x: 2, y: -1 } }
    ],
    controls: [choice('preset', 'Rule A', eigenPresets.map(([n]) => n)), group('Input v', [slider('x', 'x', -2, 2, 1), slider('y', 'y', -2, 2, 0)])],
    draw: eigenFigure, key: 'Thin arrow: input v. Heavy arrow: output Av. Dotted lines: the directions A keeps, one for each real eigenvalue. Both axes use the same scale.',
    places: { lesson: ['math-eigen-directions'], parts: ['stretch-not-turn'] } },
  fit: { title: 'Find the line that misses the readings least', prompt: 'Start from the flat line. Predict which way to tilt it, then move c and m to make the sum of squared residuals as small as you can. What do the residuals add to when you get there?',
    presets: [
      { label: 'Flat line (sum r = 0, not best)', values: { set: 0, c: 2, m: 0 } },
      { label: 'Best least-squares line', values: { set: 0, c: 0.5, m: 1.5 } },
      { label: 'Second dataset best line', values: { set: 1, c: 0.5, m: 1.75 } }
    ],
    controls: [choice('set', 'Readings', fitSets.map(([n]) => n)), slider('c', 'Intercept c', -1, 2, 2, 0.25), slider('m', 'Slope m', -1, 3, 0, 0.25)],
    draw: fitFigure, key: 'Dots: the readings. Solid line: y = c + mx. Dotted segments: the residuals, each reading’s distance above or below the line.',
    places: { lesson: ['math-least-squares'], parts: ['no-exact-solution'] } },
  accumulate: { title: 'Watch a running total grow at the rate', prompt: 'Predict the running total and whether it is rising or falling before moving t. For v(t) = 3 − t, where does the total stop rising?',
    presets: [
      { label: 'v(t) = 2t at t = 2', values: { preset: 0, t: 2 } },
      { label: 'Peak where v(3) = 0', values: { preset: 1, t: 3 } },
      { label: 'Negative rate drops A(4)', values: { preset: 1, t: 4 } }
    ],
    controls: [choice('preset', 'Rate', accumulationPresets.map(([n]) => n)), slider('t', 'Time t (s)', 0, 4, 2, 0.25)],
    draw: accumulateFigure, key: 'Upper graph: the rate, with the area so far shaded. Lower graph: the running total of that area. The dashed segment touching the lower graph has slope equal to the rate at t.',
    places: { lesson: ['math-accumulation-rate'], parts: ['running-total'] } },
  newton: { title: 'Halve a bracket or follow tangent lines', prompt: 'Choose a method and a start. Predict the next guess or bracket before adding a step. How many steps does each method need to look settled at this scale?',
    presets: [
      { label: 'Newton from t₀ = 4', values: { method: 0, start: 4, steps: 2 } },
      { label: 'Zero-slope trap (t₀ = 0)', values: { method: 0, start: 0, steps: 1 } },
      { label: 'Bisection non-bracket [0, 1]', values: { method: 1, start: 1, steps: 3 } },
      { label: 'Bisection bracket [0, 2]', values: { method: 1, start: 2, steps: 5 } }
    ],
    controls: [choice('method', 'Method', ['Newton from the start', 'Bisection on [0, start]']), slider('start', 'Start t₀', 0, 4, 4, 0.5), slider('steps', 'Steps', 0, 5, 1)],
    draw: newtonFigure, key: 'Solid curve: f(t) = t² − 2, which crosses zero at √2. Newton: dashed tangent lines lead from each guess to the next. Bisection: the heavy segment is the bracket that still contains the root.',
    places: { lesson: ['math-newton-roots'], parts: ['tangent-step'] } },
  tree: { title: 'Count the leaves of a choice tree', prompt: 'Predict the number of leaves before changing a stage. What happens to the count when one stage has a single choice?',
    presets: [
      { label: '2 × 3 × 2 = 12', values: { first: 2, second: 3, third: 2 } },
      { label: '1 × 1 × 1 = 1 (product < sum)', values: { first: 1, second: 1, third: 1 } },
      { label: '3 × 3 × 3 = 27', values: { first: 3, second: 3, third: 3 } }
    ],
    controls: [slider('first', 'Choices at stage 1', 1, 3, 2), slider('second', 'Choices at stage 2', 1, 3, 3), slider('third', 'Choices at stage 3', 1, 3, 2)],
    draw: treeFigure, key: 'Each level is one stage. Every node splits into the same number of branches, so the leaves (highlighted) number the product of the stage sizes.',
    places: { lesson: ['math-product-rule'], parts: ['stages-and-choices'] } },
  odds: { title: 'Grow a square one odd layer at a time', prompt: 'Predict how many dots the next L-shaped layer adds, and the total, before moving the slider.',
    presets: [
      { label: 'Base case n = 1', values: { n: 1 } },
      { label: 'n = 4 (16 dots)', values: { n: 4 } },
      { label: 'n = 8 (64 dots)', values: { n: 8 } }
    ],
    controls: [slider('n', 'Layers n', 1, 8, 4)],
    draw: oddsFigure, key: 'Each L-shaped layer is the next odd number of dots. The highlighted layer is the newest; together the layers fill an n by n square.',
    places: { lesson: ['math-induction'], parts: ['odd-squares'] } },
  pascal: { title: 'Build Pascal’s triangle from two parents', prompt: 'Predict C(n, k) from the two entries above it before moving a slider. Which entries have only one parent?',
    presets: [
      { label: 'C(5, 2) = 10', values: { n: 5, k: 2 } },
      { label: 'Empty set C(5, 0) = 1', values: { n: 5, k: 0 } },
      { label: 'Clamped k > n (k = 8, n = 3)', values: { n: 3, k: 8 } }
    ],
    controls: [slider('n', 'Row n', 1, 8, 5), slider('k', 'Entry k', 0, 8, 2)],
    draw: pascalFigure, key: 'Row n lists C(n, 0) to C(n, n). The outlined entry is C(n, k); the shaded entries above it are the two counts Pascal’s rule adds.',
    places: { lesson: ['math-combinations'], parts: ['pascals-rule'] } },
  clock: { title: 'Step around a clock of remainders', prompt: 'Start at 0 and keep adding the step modulo m. Predict how many positions you visit before returning to 0. Which steps reach every position on a 12-hour clock?',
    presets: [
      { label: 'Non-coprime: step 8 mod 12 (gcd 4)', values: { m: 12, step: 8 } },
      { label: 'Coprime: step 5 mod 12 (gcd 1)', values: { m: 12, step: 5 } },
      { label: 'Zero step mod 12 (stuck at 0)', values: { m: 12, step: 12 } }
    ],
    controls: [slider('m', 'Modulus m', 2, 12, 12), slider('step', 'Step', 1, 12, 8)],
    draw: clockFigure, key: 'Positions 0 to m − 1 sit around the circle. Filled dots are visited; the line joins them in order and returns to 0.',
    places: { lesson: ['math-modular'], parts: ['pigeonhole'] } },
  recurrence: { title: 'Grow three recurrences side by side', prompt: 'Choose a recurrence and predict the next bar before raising n. Which one would you want counting the work of your program?',
    presets: [
      { label: 'Exponential 2ⁿ − 1', values: { preset: 0, n: 8 } },
      { label: 'Quadratic n(n − 1)/2', values: { preset: 1, n: 8 } },
      { label: 'Logarithmic halving probes', values: { preset: 2, n: 10 } }
    ],
    controls: [choice('preset', 'Recurrence', recurrencePresets.map(([name]) => name)), slider('n', 'Terms n', 1, 10, 6)],
    draw: recurrenceFigure, key: 'Bar n is the nth term. The newest bar has a heavy outline. Bars share one vertical scale, set by the largest term shown.',
    places: { lesson: ['math-recurrence'], parts: ['compare-recurrences'] } },
  bfs: { title: 'Search a graph breadth first', prompt: 'Choose a start. Before each step, predict which vertex leaves the queue next and which neighbours get a distance. Which vertices are never reached?',
    presets: [
      { label: 'From A (F, G unreachable)', values: { start: 0, taken: 7 } },
      { label: 'From F (only F, G reached)', values: { start: 5, taken: 3 } },
      { label: 'From D (central hub)', values: { start: 3, taken: 5 } }
    ],
    controls: [choice('start', 'Start vertex', Object.keys(graphAdj)), slider('taken', 'Vertices taken from the queue', 0, 7, 0)],
    draw: bfsFigure, key: 'Shaded circles have been taken from the queue. Heavy outlines are waiting in the queue. Plain circles are not yet seen. d is the fewest edges from the start.',
    places: { lesson: ['math-graphs'], parts: ['adjacency-list'] } },
  topo: { title: 'Take build tasks from the queue', prompt: 'Before moving the slider, predict which task leaves the front of the queue and which in-degrees fall to zero. Then add test → fetch and predict which tasks can start.',
    presets: [
      { label: 'Acyclic build (6 tasks)', values: { preset: 0, taken: 6 } },
      { label: 'Cycle test → fetch (stalled)', values: { preset: 1, taken: 6 } },
      { label: 'Empty graph (0 tasks)', values: { preset: 2, taken: 0 } }
    ],
    controls: [choice('preset', 'Dependencies', topoPresets.map(([name]) => name)), slider('taken', 'Tasks taken from the queue', 0, 6, 0)],
    draw: topoFigure, key: 'Shaded circles with thin outlines have been taken. Heavy outlines mark tasks in the queue. Plain circles are still waiting for prerequisites. Each arrow points from a prerequisite to the task that needs it. “in” is the number of prerequisites a task is still waiting for, its remaining in-degree.',
    places: { lesson: ['math-topological-order'], parts: ['kahn'] } },
  bits: { title: 'Wrap around a circle of bit patterns', prompt: 'Pick a width, store a number and add to it. Before moving the add slider, predict the pattern you land on and whether the unsigned or the signed reading goes wrong.',
    presets: [
      { label: 'Signed break (3 + 2 in 3 bits)', values: { width: 3, x: 3, add: 2 } },
      { label: 'Unsigned wrap (3 + 5 in 3 bits)', values: { width: 3, x: 3, add: 5 } },
      { label: 'Overflow fit (9 in 2 bits)', values: { width: 2, x: 9, add: 0 } }
    ],
    controls: [slider('width', 'Bits', 2, 4, 3), slider('x', 'Number to store', -8, 15, 3), slider('add', 'Add', 0, 15, 2)],
    draw: bitsFigure, key: 'Each dot is one bit pattern, written outside the circle, with its two’s complement value inside. Adding moves clockwise. The thin line is where unsigned values wrap (from the largest to 0); the heavy line is where signed values wrap (from the largest positive to the most negative).',
    places: { lesson: ['math-binary-representation'], parts: ['overflow'] } },
  bitwise: { title: 'Combine two numbers bit by bit', prompt: 'Choose an operator and set b. Before looking at the result row, predict each result bit from the two bits above it, column by column.',
    presets: [
      { label: 'AND mask (12 & 10)', values: { op: 0, a: 12, b: 10 } },
      { label: 'Left shift drops top bit (12 << 1)', values: { op: 4, a: 12, b: 1 } },
      { label: 'Right shift floor (13 >> 2)', values: { op: 5, a: 13, b: 2 } },
      { label: 'Clear mask (12 & ~10)', values: { op: 3, a: 12, b: 10 } }
    ],
    controls: [choice('op', 'Operator', bitwiseOps.map(([name, symbol]) => name + ' (' + symbol.replace(' ', '') + ')')), slider('a', 'a', 0, 15, 12), slider('b', 'b, or the shift amount', 0, 15, 10)],
    draw: bitwiseFigure, key: 'Each row is a four-bit number with place values 8, 4, 2 and 1. Filled cells hold 1. The operator works on each column on its own, except a shift, which moves every bit sideways. Outlined result cells differ from a.',
    places: { lesson: ['math-bitwise'], parts: ['bit-truth-tables'] } }
}

// ---------- Discrete: summarise repeated timings ---------------------------------------------------
export const spreadRuns = { old: [12, 11, 13, 12, 30, 12, 11, 13, 12], new: [11, 13, 9, 12, 10, 11, 12, 10, 11] }
const middleOf = s => s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
// The first k runs of a version, with the fifth run of the old version replaced by `slow`.
export function spreadSummary(values) {
  const s = [...values].sort((a, b) => a - b), half = Math.floor(s.length / 2)
  const median = middleOf(s), mean = s.reduce((t, x) => t + x, 0) / s.length
  if (!half) return { sorted: s, median, mean, q1: null, q3: null, iqr: null, flagged: [] }
  const q1 = middleOf(s.slice(0, half)), q3 = middleOf(s.slice(s.length - half)), iqr = q3 - q1
  return { sorted: s, median, mean, q1, q3, iqr, flagged: s.filter(x => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr) }
}
export function spreadTrace(k, slow) {
  const old = spreadRuns.old.slice(0, k).map((x, i) => i === 4 ? slow : x), runs = spreadRuns.new.slice(0, k)
  const a = spreadSummary(old), b = spreadSummary(runs), gap = a.median - b.median
  const verdict = k === 1 ? 'single' : Math.abs(gap) > Math.max(a.iqr, b.iqr) ? 'larger' : 'within'
  return { old: a, new: b, gap, verdict }
}
function spreadFigure(s) {
  const t = spreadTrace(s.k, s.slow), px = v => 40 + (v - 8) * 8.4, rows = [['old', t.old, 44], ['new', t.new, 132]]
  let body = line(px(8), 200, px(42), 200, 'study-axis') + [8, 12, 16, 20, 24, 28, 32, 36, 40].map(v => line(px(v), 200, px(v), 205, 'study-axis') + label(px(v), 218, v)).join('') + label(px(42), 234, 'ms', 'end', 'study-tick')
  for (const [name, summary, y] of rows) {
    body += label(30, y + 4, name, 'end', 'study-tick')
    if (summary.iqr !== null) body += '<rect class="study-area" x="' + Number(px(summary.q1).toFixed(2)) + '" y="' + (y - 12) + '" width="' + Number(Math.max(1, px(summary.q3) - px(summary.q1)).toFixed(2)) + '" height="24" rx="2"/>'
    body += line(px(summary.median), y - 16, px(summary.median), y + 16, 'study-rule')
    const seen = {}
    for (const v of summary.sorted) {
      const n = seen[v] = (seen[v] ?? 0) + 1
      body += dot(px(v), y + 22 + (n - 1) * 6, summary.flagged.includes(v) ? 'study-dot study-probe' : 'study-dot', 3)
    }
    body += '<polygon class="study-head" points="' + [[px(summary.mean), y - 20], [px(summary.mean) - 4, y - 27], [px(summary.mean) + 4, y - 27]].map(p => p.map(v => Number(v.toFixed(2))).join(',')).join(' ') + '"/>'
  }
  const describe = (name, x) => name + ': median ' + number(x.median) + ' ms, mean ' + number(x.mean) + ' ms' + (x.iqr === null ? ', no spread from one run' : ', IQR ' + number(x.iqr) + ' ms (Q1 ' + number(x.q1) + ', Q3 ' + number(x.q3) + ')') + (x.flagged.length ? ', flagged ' + x.flagged.join(' and ') : '') + '.'
  const verdict = { single: 'With one run each there is no spread to compare against, so the difference could be noise in either direction.',
    within: 'The medians differ by ' + number(Math.abs(t.gap)) + ' ms, no more than the wider IQR: small next to how much single runs vary. Whether it is more than chance also depends on the number of runs, which needs a test.',
    larger: 'The medians differ by ' + number(Math.abs(t.gap)) + ' ms, more than either IQR: a typical run of one version beats a typical run of the other by more than runs usually vary. Whether it is more than chance also depends on the number of runs, which needs a test.' }[t.verdict]
  return { plot: svg(340, 242, s.k + ' runs of each version, the old version’s fifth run at ' + s.slow + ' ms', body),
    result: describe('Old', t.old) + ' ' + describe('New', t.new) + ' ' + verdict,
    detail: '<p class="small">Sorted runs. Old: ' + t.old.sorted.join(', ') + '. New: ' + t.new.sorted.join(', ') + '.</p>' }
}
mathFigures.spread = { title: 'Summarise two sets of timings', prompt: 'Add runs one at a time and make the old version’s fifth run slower. Before each change, predict which of the median, the mean and the IQR will move. How do the medians and IQRs settle as runs are added?',
  presets: [
    { label: 'Skewed 30 ms outlier (9 runs)', values: { k: 9, slow: 30 } },
    { label: 'Extreme 40 ms spike (median holds)', values: { k: 9, slow: 40 } },
    { label: 'Clean symmetric (fifth = 12 ms)', values: { k: 9, slow: 12 } },
    { label: 'Single run trap (k = 1)', values: { k: 1, slow: 30 } }
  ],
  controls: [slider('k', 'Runs of each version', 1, 9, 9), slider('slow', 'Old version’s fifth run (ms)', 12, 40, 30, 2)],
  draw: spreadFigure, key: 'Each dot is one run, stacked where runs tie. The shaded box spans Q1 to Q3, the vertical line is the median and the small triangle marks the mean. An outlined dot is flagged by the 1.5 × IQR rule.',
  places: { lesson: ['math-measurement-spread'], parts: ['middle-of-sorted'] } }

// ---------- Linear algebra: elimination on an augmented matrix --------------------------------------
export const eliminatePresets = [
  ['Unique solution', [[2, 1, 1, 3], [4, 3, 3, 7], [8, 7, 9, 19]]],
  ['Zero first pivot: swap rows', [[0, 2, 1, 7], [1, 1, 1, 6], [2, 1, 3, 13]]],
  ['Contradiction: no solution', [[1, 1, 1, 3], [1, 2, 3, 6], [2, 3, 4, 10]]],
  ['Repeated equation: many solutions', [[1, 1, 1, 3], [1, 2, 3, 6], [2, 3, 4, 9]]],
  ['Two zero rows: 0 = 1 and 0 = 0', [[1, 1, 1, 0], [2, 2, 2, 1], [3, 3, 3, 0]]]
]
const tidy = v => Math.abs(v) < 1e-12 ? 0 : Number(v.toFixed(12))
// Every state of forward elimination: swap only when a pivot is exactly zero, as the lesson's first example does.
export function eliminateTrace(preset) {
  let m = eliminatePresets[preset][1].map(row => [...row])
  const states = [{ rows: m, op: 'Start: each row is one equation, and the last column holds the right-hand side.', changed: null, pivot: null }]
  const n = m.length
  for (let col = 0; col < n; col++) {
    let p = col
    while (p < n && m[p][col] === 0) p++
    if (p === n) continue
    if (p !== col) {
      m = m.map(row => [...row]);
      [m[col], m[p]] = [m[p], m[col]]
      states.push({ rows: m, op: 'Swap row ' + col + ' and row ' + p + ', because the pivot position held 0.', changed: [col, p], pivot: [col, col] })
    }
    for (let r = col + 1; r < n; r++) {
      if (m[r][col] === 0) continue
      const k = m[r][col] / m[col][col]
      m = m.map(row => [...row])
      m[r] = m[r].map((v, j) => tidy(v - k * m[col][j]))
      states.push({ rows: m, op: 'Row ' + r + ' minus ' + number(k) + ' × row ' + col + ' clears the entry under the pivot ' + number(m[col][col]) + '.', changed: [r], pivot: [col, col] })
    }
  }
  // Every row of zero coefficients must be read: one 0 = c with c ≠ 0 rules out all solutions.
  const zeroRows = m.map((row, i) => i).filter(i => m[i].slice(0, n).every(v => v === 0))
  const clash = zeroRows.find(i => m[i][n] !== 0)
  let verdict, x = null
  if (clash !== undefined) verdict = 'none'
  else if (zeroRows.length) verdict = 'many'
  else {
    verdict = 'unique'
    x = Array(n).fill(0)
    for (let i = n - 1; i >= 0; i--) x[i] = tidy((m[i][n] - m[i].slice(i + 1, n).reduce((t, v, j) => t + v * x[i + 1 + j], 0)) / m[i][i])
  }
  return { states, verdict, x, zeroRows, clash: clash ?? null }
}
function eliminateFigure(s) {
  const t = eliminateTrace(s.preset), k = Math.min(s.step, t.states.length - 1), state = t.states[k], done = k === t.states.length - 1
  const cx = j => 40 + j * 62 + (j === 3 ? 14 : 0), cy = i => 46 + i * 44
  let body = ['x', 'y', 'z', '= b'].map((h, j) => label(cx(j), 20, h, 'middle', 'study-tick')).join('') + line(cx(3) - 38, 26, cx(3) - 38, 166, 'study-axis')
  state.rows.forEach((row, i) => {
    body += label(8, cy(i) + 5, 'r' + i, 'start', 'study-tick')
    if (state.changed?.includes(i)) body += '<rect class="study-area" x="18" y="' + (cy(i) - 16) + '" width="' + (cx(3) + 26 - 18) + '" height="30" rx="3"/>'
    row.forEach((v, j) => {
      if (state.pivot && state.pivot[0] === i && state.pivot[1] === j) body += '<rect class="study-probe" x="' + (cx(j) - 22) + '" y="' + (cy(i) - 15) + '" width="44" height="28" rx="3" fill="none"/>'
      body += label(cx(j), cy(i) + 5, number(v))
    })
  })
  const rows = state.rows.map(r => '[' + r.map(number).join(', ') + ']').join(', ')
  let result = 'Step ' + k + ' of ' + (t.states.length - 1) + '. ' + state.op
  if (done) result += t.verdict === 'unique' ? ' The matrix is now upper triangular, so back substitution from the bottom row gives (x, y, z) = ' + pair(t.x) + '.'
    : t.verdict === 'none' ? ' Row ' + t.clash + ' now says 0x + 0y + 0z = ' + number(state.rows[t.clash][3]) + ', which no numbers satisfy: the system has no solution' + (t.zeroRows.length > 1 ? ', even though another zero row says 0 = 0.' : '.')
    : ' Every row of zero coefficients reads 0 = 0: those equations repeated the others, so a free variable remains and there are infinitely many solutions.'
  else result += ' Move the slider on to see the next row operation.'
  return { plot: svg(300, 176, eliminatePresets[s.preset][0] + ', step ' + k + ': rows ' + rows, body), result,
    detail: '<p class="small">Rows after this step: ' + rows + '.</p>' }
}
mathFigures.eliminate = { title: 'Clear the entries below each pivot', prompt: 'Before each step, predict the multiplier: the entry to clear divided by the pivot. Then choose the singular systems and predict what each row of zeros will say, and what that means, before you reach the end.',
  presets: [
    { label: 'Lesson example (unique)', values: { preset: 0, step: 3 } },
    { label: 'Zero pivot forces a swap', values: { preset: 1, step: 1 } },
    { label: 'Contradiction 0 = 1', values: { preset: 2, step: 3 } },
    { label: 'Repeated row 0 = 0', values: { preset: 3, step: 3 } },
    { label: '0 = 0 beside 0 = 1', values: { preset: 4, step: 3 } }
  ],
  controls: [choice('preset', 'System', eliminatePresets.map(([name]) => name)), slider('step', 'Row operations done', 0, 3, 0)],
  draw: eliminateFigure, key: 'Each row is one equation, with the right-hand side after the vertical line. The outlined cell is the current pivot. The shaded row is the one the last operation changed.',
  places: { lesson: ['math-elimination'], parts: ['row-operations'] } }

// ---------- Number theory: divisor pairs as rectangles ---------------------------------------------
export function divisorPairs(n) {
  const found = []
  for (let d = 1; d * d <= n; d++) if (n % d === 0) found.push([d, n / d])
  return found
}
function divisorsFigure(s) {
  const n = s.n, found = divisorPairs(n), root = Math.floor(Math.sqrt(n)), u = Math.min(250 / n, 24)
  let y = 12, body = ''
  for (const [d, e] of found) {
    const w = Number((e * u).toFixed(2)), h = Number(Math.max(d * u, 2).toFixed(2))
    body += '<rect class="' + (d === e ? 'study-below study-probe' : 'study-below') + '" x="12" y="' + y + '" width="' + w + '" height="' + h + '" rx="1"/>' +
      label(12 + w + 8, y + h / 2 + 4, d + ' × ' + e, 'start', 'study-tick')
    y += h + 10
  }
  const divisors = [...found.map(([d]) => d), ...found.map(([, e]) => e).reverse().filter((e, i, all) => !(i === 0 && found.at(-1)[0] === e))]
  const square = found.at(-1)[0] === found.at(-1)[1]
  return { plot: svg(360, Math.max(60, y + 4), 'Rectangles of area ' + n + ': ' + found.map(([d, e]) => d + ' by ' + e).join(', '), body),
    result: n + ' has ' + found.length + (found.length === 1 ? ' divisor pair: ' : ' divisor pairs: ') + found.map(([d, e]) => d + ' × ' + e).join(', ') + '. Its divisors are ' + divisors.join(', ') + ', ' + divisors.length + ' in all.' +
      (square ? ' ' + n + ' is a perfect square, so the pair ' + root + ' × ' + root + ' gives one divisor, not two, and the count is odd.' : '') +
      (found.length === 1 && n > 1 ? ' Only 1 and ' + n + ' divide it, so it is prime.' : ''),
    detail: '<p class="small">math.isqrt(' + n + ') = ' + root + ', so a search only tries d = 1 to ' + root + '. Every divisor above ' + root + ' is the partner of one below it.</p>' }
}

// ---------- Number theory: Euclid as cutting squares off a rectangle ---------------------------------
export function squareCuts(a, b) {
  const cuts = []
  let x = 0, y = 0, w = a, h = b
  while (w && h) {
    if (w >= h) { cuts.push({ side: h, x, y }); x += h; w -= h }
    else { cuts.push({ side: w, x, y }); y += w; h -= w }
  }
  return cuts
}
export function squareDivisions(a, b) {
  const rows = []
  let [p, q] = a >= b ? [a, b] : [b, a]
  while (q) { rows.push([p, Math.floor(p / q), q, p % q]); [p, q] = [q, p % q] }
  return { rows, gcd: p }
}
function squaresFigure(s) {
  const cuts = squareCuts(s.a, s.b), { rows, gcd } = squareDivisions(s.a, s.b), u = Math.min(320 / s.a, 200 / s.b)
  let body = '<rect class="study-set" x="10" y="10" width="' + Number((s.a * u).toFixed(2)) + '" height="' + Number((s.b * u).toFixed(2)) + '"/>'
  let group = 0
  cuts.forEach((cut, i) => {
    if (i && cut.side !== cuts[i - 1].side) group++
    const size = cut.side * u, last = cut.side === gcd
    body += '<rect class="' + (last ? 'study-new' : group % 2 ? 'study-open' : 'study-below') + '" x="' + Number((10 + cut.x * u).toFixed(2)) + '" y="' + Number((10 + cut.y * u).toFixed(2)) +
      '" width="' + Number(size.toFixed(2)) + '" height="' + Number(size.toFixed(2)) + '"/>'
    if (size >= 16) body += label(10 + cut.x * u + size / 2, 10 + cut.y * u + size / 2 + 4, cut.side)
  })
  return { plot: svg(340, Number((20 + s.b * u).toFixed(2)), 'A ' + s.a + ' by ' + s.b + ' rectangle cut into ' + cuts.length + ' squares, the smallest ' + gcd + ' by ' + gcd, body),
    result: 'The ' + s.a + ' × ' + s.b + ' rectangle splits into ' + cuts.length + (cuts.length === 1 ? ' square' : ' squares') + ' of sides ' + cuts.map(cut => cut.side).join(', ') + '. ' +
      'Each run of equal squares is one division: ' + rows.map(([p, q, d, r]) => p + ' = ' + q + ' × ' + d + ' + ' + r).join('; ') + '. ' +
      'The smallest square, ' + gcd + ' × ' + gcd + ', fits both sides exactly, so gcd(' + s.a + ', ' + s.b + ') = ' + gcd + ', found in ' + rows.length + (rows.length === 1 ? ' division.' : ' divisions.'),
    detail: '<p class="small">Euclid’s algorithm with % cuts a whole run of equal squares in one step, so it takes ' + rows.length + (rows.length === 1 ? ' step' : ' steps') + ' here rather than ' + cuts.length + '.</p>' }
}

// ---------- Number theory: the extended Euclid table -------------------------------------------------
const bracketed = v => v < 0 ? '(' + number(v) + ')' : number(v)
export const bezoutPresets = [[252, 105], [1071, 462], [30, 12], [17, 5], [89, 55]]
export function extendedRows(a, b) {
  const rows = [{ q: null, r: a, s: 1, t: 0 }, { q: null, r: b, s: 0, t: 1 }]
  while (rows.at(-1).r) {
    const [old, recent] = rows.slice(-2), q = Math.floor(old.r / recent.r)
    rows.push({ q, r: old.r - q * recent.r, s: old.s - q * recent.s, t: old.t - q * recent.t })
  }
  return rows
}
function bezoutFigure(s) {
  const [a, b] = bezoutPresets[s.preset], all = extendedRows(a, b), shown = all.slice(0, Math.min(s.shown, all.length))
  const columns = [['q', 30], ['r', 85], ['s', 140], ['t', 195], [a + 's + ' + b + 't', 285]]
  let body = columns.map(([name, x]) => label(x, 18, name, 'middle', 'study-tick')).join('') + line(8, 25, 352, 25, 'study-axis')
  shown.forEach((row, i) => {
    const y = 44 + i * 22, latest = i === shown.length - 1 && i > 1
    if (latest) body += '<rect class="study-open study-probe" x="8" y="' + (y - 15) + '" width="344" height="21" rx="3"/>'
    body += [[row.q === null ? 'start' : row.q, 30], [row.r, 85], [number(row.s), 140], [number(row.t), 195], [number(a * row.s + b * row.t), 285]].map(([v, x]) => label(x, y, v)).join('')
  })
  const done = shown.length === all.length, answer = all.at(-2), zero = all.at(-1), latest = shown.at(-1)
  const result = done ? 'The r column reached 0, so the row before it is the answer: gcd(' + a + ', ' + b + ') = ' + answer.r + ' = ' + a + ' × ' + bracketed(answer.s) + ' + ' + b + ' × ' + bracketed(answer.t) +
      '. The zero row, ' + a + ' × ' + bracketed(zero.s) + ' + ' + b + ' × ' + bracketed(zero.t) + ' = 0, can be added to it any number of times to give other pairs.' :
    shown.length <= 2 ? 'The two starting rows say ' + a + ' = ' + a + ' × 1 + ' + b + ' × 0 and ' + b + ' = ' + a + ' × 0 + ' + b + ' × 1. Show another row to take the first step.' :
    'The newest row is the row two above minus ' + latest.q + ' times the row above it. It keeps the rule: ' + a + ' × ' + bracketed(latest.s) + ' + ' + b + ' × ' + bracketed(latest.t) + ' = ' + latest.r + '.'
  return { plot: svg(360, 34 + shown.length * 22, 'Extended Euclid table for ' + a + ' and ' + b + ', ' + shown.length + ' of ' + all.length + ' rows shown', body), result,
    detail: '<p class="small">' + all.length + ' rows in all, so Euclid’s algorithm takes ' + (all.length - 2) + (all.length === 3 ? ' step' : ' steps') + ' on this pair. Every row satisfies r = ' + a + 's + ' + b + 't, so the last column always equals r.</p>' }
}

Object.assign(mathFigures, {
  divisors: { title: 'Draw every rectangle of area n', prompt: 'Each divisor pair d × n/d is a rectangle with whole-number sides and area n. Before moving the slider, predict how many rectangles 36, 37 and 48 have, and which numbers have one that is a square.',
    presets: [
      { label: 'Square 36 (9 divisors)', values: { n: 36 } },
      { label: 'Prime 37 (only 1 × 37)', values: { n: 37 } },
      { label: 'Unit 1 (1 divisor)', values: { n: 1 } },
      { label: 'Composite 60 (12 divisors)', values: { n: 60 } }
    ],
    controls: [slider('n', 'n', 1, 60, 36)],
    draw: divisorsFigure, key: 'Each bar is a rectangle d units tall and n/d units wide, drawn to one scale, with d at most √n. An outlined bar is a square.',
    places: { lesson: ['nt-divisibility'], parts: ['divisor-pairs'] } },
  squares: { title: 'Cut squares off a rectangle', prompt: 'Cut the largest possible square off the rectangle, again and again. Before changing the sides, predict the side of the last, smallest square. Try 21 × 13, then 34 × 21.',
    presets: [
      { label: '21 × 8 (gcd 1)', values: { a: 21, b: 8 } },
      { label: 'Fibonacci 34 × 21 (7 steps)', values: { a: 34, b: 21 } },
      { label: 'Square 12 × 12 (1 step)', values: { a: 12, b: 12 } }
    ],
    controls: [slider('a', 'Width a', 1, 34, 21), slider('b', 'Height b', 1, 34, 8)],
    draw: squaresFigure, key: 'Squares are shaded in runs: each run of equal squares is one division in Euclid’s algorithm. The outlined squares have side gcd(a, b).',
    places: { lesson: ['nt-gcd-euclid'], parts: ['worst-case'] } },
  bezout: { title: 'Fill the extended Euclid table', prompt: 'Show one row at a time. Before each new row, predict q and the new r, s and t, and check that the last column still equals r.',
    presets: [
      { label: '252 & 105 (full table)', values: { preset: 0, shown: 5 } },
      { label: 'Coprime 17 & 5 (gcd 1)', values: { preset: 3, shown: 6 } },
      { label: 'Fibonacci 89 & 55', values: { preset: 4, shown: 11 } }
    ],
    controls: [choice('preset', 'Pair', bezoutPresets.map(([a, b]) => a + ' and ' + b)), slider('shown', 'Rows shown', 2, 11, 3)],
    draw: bezoutFigure, key: 'Each row holds r with coefficients s and t. The last column works out a·s + b·t, which always equals r. The outlined row is the newest.',
    places: { lesson: ['nt-bezout'], parts: ['track-coefficients'] } }
})

// ---------- Discrete: fractions that come close to √2 but never reach it ----------------------------
const isqrt = n => { let r = Math.floor(Math.sqrt(n)); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++; return r }
export function nearestRootTwo(q) {
  const low = isqrt(2 * q * q), miss = p => p * p - 2 * q * q
  const p = Math.abs(miss(low)) <= Math.abs(miss(low + 1)) ? low : low + 1
  return { p, q, miss: miss(p), low, high: low + 1 }
}
function rootTwoFigure(s) {
  const t = nearestRootTwo(s.q), X = 30, top = 50, zero = 128, scale = 2, px = q => 40 + q * 9.4
  let body = ''
  for (const v of [-40, -20, 20, 40]) body += line(px(0.4), zero - v * scale, px(X + 0.6), zero - v * scale, 'study-grid') + label(px(0.4) - 4, zero - v * scale + 4, number(v), 'end', 'study-tick')
  for (let q = 1; q <= X; q++) {
    const m = nearestRootTwo(q).miss, h = Math.max(Math.abs(m) * scale, 1.5), y = m > 0 ? zero - h : zero
    body += '<rect class="' + (q === s.q ? 'study-new' : 'study-below') + '" x="' + Number((px(q) - 3.6).toFixed(2)) + '" y="' + Number(y.toFixed(2)) + '" width="7.2" height="' + Number(h.toFixed(2)) + '"/>'
  }
  body += line(px(0.4), zero, px(X + 0.6), zero, 'study-rule') + label(px(0.4) - 4, zero + 4, '0', 'end', 'study-tick')
  body += label(px(t.q), t.miss > 0 ? zero - t.miss * scale - 6 : zero - t.miss * scale + 14, number(t.miss), 'middle')
  for (const v of [1, 10, 20, 30]) body += label(px(v), zero + top * scale + 8, v, 'middle', 'study-tick')
  body += label(px(X + 0.6), zero + top * scale + 22, 'q', 'end', 'study-tick') + label(px(0.4) - 4, 12, 'p² − 2q²', 'start', 'study-tick')
  const ratio = (t.p / t.q).toFixed(5)
  return { plot: svg(340, 250 + 18, 'Bars of p² − 2q² for the closest whole number p to √2 q, q from 1 to 30. None reaches 0. For q = ' + t.q + ' it is ' + number(t.miss), body),
    result: 'For q = ' + t.q + ' the closest whole number p is ' + t.p + ': ' + t.p + '² − 2 × ' + t.q + '² = ' + (t.p * t.p) + ' − ' + (2 * t.q * t.q) + ' = ' + number(t.miss) + '. ' +
      (Math.abs(t.miss) === 1 ? 'It misses by 1, as close as whole numbers can get, ' : 'It misses by ' + Math.abs(t.miss) + ', ') +
      'but never by 0: if p² = 2q² in lowest terms, both p and q would be even.',
    detail: '<p class="small">' + t.p + '/' + t.q + ' = ' + ratio + ', while √2 = 1.41421 to five places. Every bar has a height: no q from 1 to 30 gives p² = 2q², and the proof rules out every q.</p>' }
}
mathFigures.rootTwo = { title: 'Look for a fraction equal to √2', prompt: 'For each denominator q, take the whole number p closest to √2 × q, and measure the miss p² − 2q². Before moving the slider, predict whether any bar reaches zero height, and which q give a miss of only 1.',
  presets: [
    { label: 'Near miss 17/12 (+1)', values: { q: 12 } },
    { label: 'Near miss 41/29 (−1)', values: { q: 29 } },
    { label: 'Wide miss q = 10', values: { q: 10 } }
  ],
  controls: [slider('q', 'Denominator q', 1, 30, 12)],
  draw: rootTwoFigure, key: 'One bar for each q from 1 to 30. Its height is p² − 2q² for the closest p, drawn above the line when p/q is too big and below when it is too small. The highlighted bar is the chosen q, with its value. A bar of height 0, on the heavy line, would be a fraction equal to √2.',
  places: { lesson: ['math-proof-contradiction'], parts: ['root-two'] } }

// ---------- Number theory: the sieve of Eratosthenes on 1 to 100 -------------------------------------
export const sievePrimes = [2, 3, 5, 7]
export function sieveState(steps, n = 100) {
  const crossedBy = Array(n + 1).fill(0)
  for (const p of sievePrimes.slice(0, steps)) for (let m = p * p; m <= n; m += p) if (!crossedBy[m]) crossedBy[m] = p
  const left = []
  for (let k = 2; k <= n; k++) if (!crossedBy[k]) left.push(k)
  return { crossedBy, left, next: left.find(k => k > (sievePrimes[steps - 1] ?? 1)) }
}
function sieveFigure(s) {
  const { crossedBy, left, next } = sieveState(s.steps), p = sievePrimes[s.steps - 1], w = 33, h = 23
  let body = ''
  for (let k = 1; k <= 100; k++) {
    const x = 6 + ((k - 1) % 10) * w, y = 6 + Math.floor((k - 1) / 10) * h, by = crossedBy[k]
    const cls = k === 1 ? 'study-open' : by && by === p ? 'study-above' : by ? 'study-open' : k === p ? 'study-below study-probe' : 'study-below'
    body += '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + (w - 3) + '" height="' + (h - 3) + '" rx="2"/>' +
      label(x + (w - 3) / 2, y + 15, k, 'middle', by || k === 1 ? 'study-tick' : '')
  }
  const done = s.steps === sievePrimes.length
  const crossedNow = crossedBy.filter(by => by && by === p).length
  return { plot: svg(340, 240, 'Numbers 1 to 100 after crossing out the multiples of ' + (s.steps ? sievePrimes.slice(0, s.steps).join(', ') : 'nothing') + '. ' + left.length + ' numbers are still unmarked', body),
    result: (s.steps ? 'Crossing out multiples of ' + p + ', starting at ' + p + ' × ' + p + ' = ' + p * p + ', removes ' + crossedNow + ' more ' + (crossedNow === 1 ? 'number' : 'numbers') + '. ' : 'Nothing is crossed out yet, and 1 is not prime. ') +
      left.length + ' numbers from 2 to 100 are still unmarked. ' +
      (done ? 'The next unmarked number is ' + next + ', and ' + next + ' × ' + next + ' = ' + next * next + ' > 100, so every unmarked number is prime: ' + left.length + ' primes.' :
        'The next unmarked number, ' + next + ', is prime; its multiples are crossed out next, starting at ' + next * next + '.'),
    detail: '<p class="small">Dashed cells were crossed out in this step; faint cells earlier. Every composite up to 100 has a prime factor at most 10, so the primes 2, 3, 5 and 7 are enough.</p>' }
}

// ---------- Number theory: factor trees that always end at the same primes ---------------------------
export const treeNumber = 360
export function splitPairs(n) {
  const pairs = []
  for (let d = 2; d * d <= n; d++) if (n % d === 0) pairs.push([d, n / d])
  return pairs
}
export function factorTree(n, first) {
  const grow = (m, pair) => {
    const split = pair ?? splitPairs(m).at(-1)
    return split ? { value: m, children: split.map(part => grow(part)) } : { value: m, children: [] }
  }
  return grow(n, splitPairs(n)[first - 1])
}
export const treeLeaves = node => node.children.length ? node.children.flatMap(treeLeaves) : [node.value]
function factorTreeFigure(s) {
  const pairs = splitPairs(treeNumber), tree = factorTree(treeNumber, s.first), leaves = treeLeaves(tree)
  let slot = 0, depth = 0, edges = '', nodes = ''
  const place = (node, level) => {
    depth = Math.max(depth, level)
    node.level = level
    if (!node.children.length) node.x = 30 + slot++ * (300 / Math.max(leaves.length - 1, 1))
    else { node.children.forEach(child => place(child, level + 1)); node.x = node.children.reduce((sum, child) => sum + child.x, 0) / node.children.length }
  }
  place(tree, 0)
  const y = level => 20 + level * 42
  const draw = node => {
    for (const child of node.children) { edges += line(node.x, y(node.level) + 10, child.x, y(child.level) - 10, 'study-axis'); draw(child) }
    const width = String(node.value).length * 8 + 14
    nodes += '<rect class="' + (node.children.length ? 'study-open' : 'study-below study-probe') + '" x="' + Number((node.x - width / 2).toFixed(2)) + '" y="' + (y(node.level) - 10) + '" width="' + width + '" height="20" rx="4"/>' +
      label(node.x, y(node.level) + 4, node.value)
  }
  draw(tree)
  const [d, e] = pairs[s.first - 1], sorted = [...leaves].sort((a, b) => a - b)
  return { plot: svg(360, y(depth) + 18, 'Factor tree of ' + treeNumber + ' starting from ' + d + ' × ' + e + ', ending at the primes ' + sorted.join(', '), edges + nodes),
    result: 'Starting from ' + treeNumber + ' = ' + d + ' × ' + e + ', the tree ends at the primes ' + leaves.join(', ') + '. In order: ' + sorted.join(' × ') + ' = 2³ × 3² × 5, the same for every first split.',
    detail: '<p class="small">' + treeNumber + ' can be split into two factors above 1 in ' + pairs.length + ' ways. After the first split, each composite is split into its two factors closest to its square root. Outlined boxes are primes.</p>' }
}

Object.assign(mathFigures, {
  sieve: { title: 'Sieve the numbers up to 100', prompt: 'Cross out the multiples of each prime in turn. Before each step, predict the first number it crosses out and how many numbers it removes. Why does the sieve stop after 7?',
    presets: [
      { label: 'Start (1 is not prime)', values: { steps: 0 } },
      { label: 'After p = 2 (from 4)', values: { steps: 1 } },
      { label: 'Done at p = 7 (25 primes)', values: { steps: 4 } }
    ],
    controls: [slider('steps', 'Primes used', 0, 4, 0)],
    draw: sieveFigure, key: 'Shaded cells are still unmarked. Dashed cells were crossed out in the latest step, faint cells in an earlier one. The outlined cell is the prime whose multiples were just crossed out.',
    places: { lesson: ['nt-primes'], parts: ['sieve'] } },
  factorTree: { title: 'Split 360 any way you like', prompt: 'Choose how to split 360 first. Before moving the slider, predict the primes at the bottom of the tree. Does the first split change them?',
    presets: [
      { label: 'Split 2 × 180', values: { first: 1 } },
      { label: 'Split 15 × 24', values: { first: 10 } },
      { label: 'Split 18 × 20', values: { first: 11 } }
    ],
    controls: [slider('first', 'First split', 1, 11, 7)],
    draw: factorTreeFigure, key: 'Each box splits into two factors whose product it is. Boxes with a heavy outline are primes, which cannot split further.',
    places: { lesson: ['nt-factorization'], parts: ['unique-factorisation'] } }
})

// ---------- Number theory: a shift cipher as addition on a wheel of 26 letters -----------------------
const letter = x => String.fromCharCode(65 + (((x % 26) + 26) % 26))
export const shiftText = (text, k) => [...text].map(ch => ch >= 'A' && ch <= 'Z' ? letter(ch.charCodeAt(0) - 65 + k) : ch).join('')
function shiftWheelFigure(s) {
  const k = s.k, cx = 170, cy = 140, message = 'MEET AT NOON', used = new Set(message.replace(/ /g, ''))
  let body = '<circle class="study-set" cx="' + cx + '" cy="' + cy + '" r="98"/>'
  for (let x = 0; x < 26; x++) {
    const angle = -Math.PI / 2 + x * 2 * Math.PI / 26, cos = Math.cos(angle), sin = Math.sin(angle)
    const ox = cx + 116 * cos, oy = cy + 116 * sin, ix = cx + 78 * cos, iy = cy + 78 * sin
    if (used.has(letter(x))) body += '<circle class="study-below study-probe" cx="' + Number(ox.toFixed(2)) + '" cy="' + Number(oy.toFixed(2)) + '" r="10"/>'
    body += label(ox, oy + 4, letter(x)) + label(ix, iy + 4, letter(x + k), 'middle', used.has(letter(x)) ? '' : 'study-tick')
  }
  body += label(cx, cy - 4, 'k = ' + k) + label(cx, cy + 14, 'outer → inner', 'middle', 'study-tick')
  const secret = shiftText(message, k), back = (26 - k) % 26
  return { plot: svg(340, 280, 'Shift wheel with key ' + k + ': the outer ring is plaintext and the inner ring ciphertext. ' + message + ' becomes ' + secret, body),
    result: (k === 0 ? 'Key 0 sends every letter to itself, so the message is unchanged. ' : 'With key ' + k + ', A → ' + letter(k) + ', E → ' + letter(4 + k) + ' and Z → ' + letter(25 + k) + '. ') +
      message + ' becomes ' + secret + '. Decrypting adds ' + back + (k ? ', which is −' + k + ' mod 26.' : '.'),
    detail: '<p class="small">There are only 26 keys, one per position of the inner ring. Two turns of the wheel make one turn, so encrypting twice never gives a 27th cipher.</p>' }
}

// ---------- Number theory: the multiplication table mod m with units and zero divisors ---------------
const gcdOf = (a, b) => { while (b) [a, b] = [b, a % b]; return a }
export function unitsMod(m) {
  const units = []
  for (let a = 1; a < m; a++) if (gcdOf(a, m) === 1) units.push([a, [...Array(m).keys()].find(s => a * s % m === 1)])
  const zeroDivisors = []
  for (let a = 1; a < m; a++) if (gcdOf(a, m) > 1) zeroDivisors.push(a)
  return { units, zeroDivisors }
}
function unitsFigure(s) {
  const m = s.m, cell = Math.min(20, 300 / m), x0 = 30, y0 = 26, { units, zeroDivisors } = unitsMod(m)
  let body = ''
  for (let b = 0; b < m; b++) body += label(x0 + (b + 0.5) * cell, y0 - 8, b, 'middle', 'study-tick')
  for (let a = 0; a < m; a++) {
    const unit = gcdOf(a, m) === 1
    body += label(x0 - 6, y0 + (a + 0.5) * cell + 4, a, 'end', unit ? '' : 'study-tick')
    for (let b = 0; b < m; b++) {
      const v = a * b % m, x = Number((x0 + b * cell).toFixed(2)), y = Number((y0 + a * cell).toFixed(2))
      const cls = v === 1 ? 'study-below study-probe' : a && b && v === 0 ? 'study-above' : unit ? 'study-below' : 'study-open'
      body += '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + Number((cell - 1.5).toFixed(2)) + '" height="' + Number((cell - 1.5).toFixed(2)) + '"/>'
      if (cell >= 18) body += label(x + cell / 2 - 0.75, y + cell / 2 + 3.5, v, 'middle', 'study-tick')
    }
  }
  return { plot: svg(340, Number((y0 + m * cell + 8).toFixed(2)), 'Multiplication table modulo ' + m + '. ' + units.length + ' rows are units: ' + units.map(([a]) => a).join(', '), body),
    result: 'Modulo ' + m + ' the units are ' + units.map(([a]) => a).join(', ') + ' (' + units.length + ' of them), with inverses ' + units.map(([a, inv]) => a + ' → ' + inv).join(', ') + '. ' +
      (zeroDivisors.length ? 'The zero divisors ' + zeroDivisors.join(', ') + ' share a factor with ' + m + ', so their rows contain 0 more than once and no 1.' : m + ' is prime, so every number from 1 to ' + (m - 1) + ' is a unit.'),
    detail: '<p class="small">A row contains 1 exactly when gcd(a, ' + m + ') = 1. Each unit row holds every residue once, so dividing by a unit is always possible.</p>' }
}

// ---------- Number theory: the Chinese Remainder grid -------------------------------------------------
export const crtPairs = [[3, 5], [4, 6], [5, 7]]
export function crtCells(a, b) {
  const lcm = a * b / gcdOf(a, b), cells = new Map()
  for (let x = 0; x < lcm; x++) cells.set((x % a) + ',' + (x % b), x)
  return { lcm, cells }
}
function crtFigure(s) {
  const [a, b] = crtPairs[s.pair], { lcm, cells } = crtCells(a, b), x = s.x, cell = Math.min(40, 300 / b), x0 = 34, y0 = 30
  const ra = x % a, rb = x % b
  let body = label(x0 + b * cell / 2, 12, 'x mod ' + b, 'middle', 'study-tick') + label(4, 12, 'x mod ' + a + ' ↓', 'start', 'study-tick')
  for (let j = 0; j < b; j++) body += label(x0 + (j + 0.5) * cell, y0 - 4, j, 'middle', 'study-tick')
  for (let i = 0; i < a; i++) {
    body += label(x0 - 6, y0 + (i + 0.5) * cell + 4, i, 'end', 'study-tick')
    for (let j = 0; j < b; j++) {
      const v = cells.get(i + ',' + j), chosen = i === ra && j === rb
      body += '<rect class="' + (chosen ? 'study-below study-probe' : v === undefined ? 'study-open' : 'study-below') + '" x="' + Number((x0 + j * cell).toFixed(2)) + '" y="' + Number((y0 + i * cell).toFixed(2)) +
        '" width="' + Number((cell - 2).toFixed(2)) + '" height="' + Number((cell - 2).toFixed(2)) + '" rx="2"/>'
      body += label(x0 + (j + 0.5) * cell - 1, y0 + (i + 0.5) * cell + 4, v === undefined ? '—' : v, 'middle', v === undefined ? 'study-tick' : '')
    }
  }
  const empty = a * b - lcm
  return { plot: svg(340, Number((y0 + a * cell + 8).toFixed(2)), 'Grid of remainders mod ' + a + ' and mod ' + b + '; ' + lcm + ' of ' + a * b + ' cells are filled', body),
    result: 'x = ' + x + ' leaves ' + ra + ' mod ' + a + ' and ' + rb + ' mod ' + b + ', so it lands in the cell holding ' + (x % lcm) + (x >= lcm ? ', since ' + x + ' ≡ ' + (x % lcm) + ' (mod ' + lcm + ')' : '') + '. ' +
      (empty ? a + ' and ' + b + ' share the factor ' + gcdOf(a, b) + ', so the pattern repeats every ' + lcm + ' and ' + empty + ' of the ' + a * b + ' cells stay empty: their remainders disagree mod ' + gcdOf(a, b) + '.' :
        a + ' and ' + b + ' are coprime, so the numbers 0 to ' + (lcm - 1) + ' fill every cell exactly once.'),
    detail: '<p class="small">Each cell is a pair (x mod ' + a + ', x mod ' + b + '). The Chinese Remainder Theorem says every cell is hit exactly once by 0 to ' + (a * b - 1) + ' when the moduli are coprime.</p>' }
}

Object.assign(mathFigures, {
  shiftWheel: { title: 'Turn the shift-cipher wheel', prompt: 'The inner ring turns by the key. Before moving the slider, predict what MEET AT NOON becomes with key 3, and which key undoes it.',
    controls: [slider('k', 'Key k', 0, 25, 3)],
    draw: shiftWheelFigure, key: 'Read outward to inward: each outer letter encrypts to the inner letter beside it. Circled letters appear in the message.',
    places: { lesson: ['nt-residues'], parts: ['shift-cipher'] } },
  unitsTable: { title: 'Find the units in a multiplication table', prompt: 'Change the modulus. Before each change, predict which rows contain a 1, and which contain a 0 away from the edge. Try 10, 12 and 13.',
    controls: [slider('m', 'Modulus m', 2, 16, 10)],
    draw: unitsFigure, key: 'Row a, column b shows a × b mod m. Shaded rows are units. A heavily outlined cell is a 1, marking an inverse pair. A dashed cell is a 0 made from two nonzero numbers, a zero divisor.',
    places: { lesson: ['nt-inverse'], parts: ['units'] } },
  crtGrid: { title: 'Place numbers by their two remainders', prompt: 'Each x goes in the cell for its pair of remainders. Before moving x, predict its cell. Then switch to 4 and 6 and predict how many cells stay empty.',
    controls: [choice('pair', 'Moduli', crtPairs.map(([a, b]) => a + ' and ' + b)), slider('x', 'x', 0, 34, 23)],
    draw: crtFigure, key: 'Rows are x mod the first modulus and columns x mod the second. Each cell shows the smallest x that lands there; a dash means no x ever does. The heavily outlined cell is the chosen x.',
    places: { lesson: ['nt-crt'], parts: ['construct'] } }
})

// ---------- Number theory, Part D: square and multiply, power cycles, and primality witnesses ----------
export function powerModTrace(a, n, m) {
  const passes = []
  let result = 1 % m, base = a % m, squarings = 0, mults = 0, e = n
  while (e) {
    const bit = e % 2
    if (bit) { result = result * base % m; mults++ }
    base = base * base % m; squarings++
    passes.push({ bit, result, base })
    e = Math.floor(e / 2)
  }
  return { result, mults, squarings, passes }
}
function powerBitsFigure(s) {
  const { n, a, m } = s, t = powerModTrace(a, n, m), width = Math.max(340, 60 + t.passes.length * 46)
  let body = ''
  t.passes.forEach((p, i) => {
    const x = 30 + i * 46, y = 60
    body += '<rect class="' + (p.bit ? 'study-probe' : 'study-open') + '" x="' + x + '" y="' + y + '" width="36" height="36" rx="4"/>'
    body += label(x + 18, y + 23, p.bit, 'middle', '')
    body += label(x + 18, y - 8, 'pass ' + (i + 1), 'middle', 'study-tick')
    body += label(x + 18, y + 56, p.bit ? 'S, M' : 'S', 'middle', 'study-tick')
  })
  body += label(30, 150, 'base after squaring: ' + t.passes.map(p => p.base).join(', '), 'start', 'study-tick')
  body += label(30, 170, 'result after each pass: ' + t.passes.map(p => p.result).join(', '), 'start', 'study-tick')
  return {
    plot: svg(width, 190, 'Bits of ' + n + ' read from the lowest up, with the squaring and multiplying passes for ' + a + '^' + n + ' mod ' + m, body),
    result: a + '^' + n + ' mod ' + m + ' = ' + t.result + '. In binary ' + n + ' is ' + n.toString(2) + ', which takes ' + t.squarings + ' squarings and ' + t.mults + ' multiplications, against ' + Math.max(n - 1, 0) + ' for the naive method.',
    detail: '<p class="small">Each pass squares the base (S). An outlined box is a 1 bit, which also multiplies the base into the result (M). Passes run from the lowest bit up.</p>'
  }
}

export function cycleOf(a, m) {
  // Distinct powers in order of appearance: stop at 1 for a unit, or at the first repeated residue otherwise.
  const powers = []
  let x = 1 % m
  for (let k = 1; k <= m; k++) {
    x = x * a % m
    if (powers.includes(x)) break
    powers.push(x)
    if (x === 1) break
  }
  const unit = gcdOf(a, m) === 1
  return { unit, order: unit ? powers.length : null, powers }
}
function powerCyclesFigure(s) {
  const { m, a } = s, t = cycleOf(a, m), cx = 170, cy = 150, r = 105
  let body = '<circle class="study-set" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>'
  const at = (x, radius) => { const ang = -Math.PI / 2 + x * 2 * Math.PI / m; return [Number((cx + radius * Math.cos(ang)).toFixed(2)), Number((cy + radius * Math.sin(ang)).toFixed(2))] }
  for (let x = 0; x < m; x++) {
    const [px, py] = at(x, r), step = t.powers.indexOf(x) + 1
    body += '<circle class="' + (step ? 'study-probe' : 'study-open') + '" cx="' + px + '" cy="' + py + '" r="11"/>'
    body += label(px, py + 4, x, 'middle', step ? '' : 'study-tick')
  }
  t.powers.forEach((v, i) => { const [ox, oy] = at(v, r + 22); body += label(ox, oy + 4, i + 1, 'middle', 'study-tick') })
  body += label(cx, cy - 4, a + '^k mod ' + m, 'middle', 'study-tick')
  const phi = unitsMod(m).units.length
  return {
    plot: svg(340, 300, 'Residues mod ' + m + ' on a wheel, with the powers of ' + a + ' numbered in order', body),
    result: t.unit
      ? a + ' has order ' + t.order + ' mod ' + m + ': its powers ' + t.powers.join(', ') + ' repeat. There are φ(' + m + ') = ' + phi + ' units, and the order divides that number.'
      : a + ' shares a factor with ' + m + ', so none of its powers is 1 mod ' + m + '. Its powers visit ' + t.powers.length + ' residues (' + t.powers.join(', ') + ') and then repeat.',
    detail: '<p class="small">The order of a is the least k with a^k ≡ 1 (mod m). Euler’s theorem says a^φ(m) ≡ 1 for units, so the order always divides φ(m).</p>'
  }
}

export function modPow(a, e, m) {
  let result = 1 % m, base = a % m
  while (e > 0) { if (e % 2 === 1) result = result * base % m; base = base * base % m; e = Math.floor(e / 2) }
  return result
}
export function millerRabinPasses(n, a) {
  let d = n - 1, s = 0
  while (d % 2 === 0) { d /= 2; s++ }
  let x = modPow(a, d, n)
  if (x === 1 || x === n - 1) return true
  for (let r = 0; r < s - 1; r++) { x = x * x % n; if (x === n - 1) return true }
  return false
}
export function baseVerdicts(n) {
  const out = []
  for (let a = 2; a <= Math.min(40, n - 2); a++) out.push({ a, fermat: modPow(a, n - 1, n) === 1, mr: millerRabinPasses(n, a) })
  return out
}
function baseGridFigure(s) {
  const n = [91, 97, 341, 561][s.n], verdicts = baseVerdicts(n), cols = 10, cell = 30
  let body = ''
  verdicts.forEach(({ a, fermat, mr }, i) => {
    const x = 12 + (i % cols) * 32, y = 30 + Math.floor(i / cols) * 36
    body += '<rect class="' + (mr ? 'study-probe' : fermat ? 'study-above' : 'study-open') + '" x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" rx="3"/>'
    body += label(x + cell / 2, y + cell / 2 + 4, a, 'middle', mr || fermat ? '' : 'study-tick')
  })
  const rows = Math.ceil(verdicts.length / cols), h = 30 + rows * 36 + 40
  body += label(12, h - 26, 'Outlined: passes both tests. Shaded: passes Fermat, caught by Miller–Rabin.', 'start', 'study-tick')
  body += label(12, h - 10, 'Open: Fermat catches it.', 'start', 'study-tick')
  const f = verdicts.filter(v => v.fermat).length, g = verdicts.filter(v => v.mr).length, truth = (() => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true })()
  return {
    plot: svg(340, h, 'Bases from 2 to ' + Math.min(40, n - 2) + ' for n = ' + n + ', each marked by whether it passes the Fermat and Miller–Rabin tests', body),
    result: n + ' is ' + (truth ? 'prime' : 'composite') + '. The Fermat test accepts ' + f + ' of the ' + verdicts.length + ' bases from 2 to ' + Math.min(40, n - 2) + '; Miller–Rabin accepts ' + g + '. ' +
      (truth ? 'A prime passes every base.' : g === 0 ? 'Miller–Rabin rejects every base, so each one is a witness.' : 'These ' + g + ' bases do not expose n, so one base alone is never a proof.'),
    detail: '<p class="small">A base that Miller–Rabin accepts also passes Fermat, so the outlined cells are a subset of the shaded and outlined ones together. Only a witness proves n composite.</p>'
  }
}

Object.assign(mathFigures, {
  powerBits: { title: 'Square and multiply, bit by bit', prompt: 'Change the exponent. Before moving a slider, predict the number of squarings, which is the number of binary digits of n, and the number of multiplications, which is the number of 1 bits.',
    controls: [slider('n', 'Exponent n', 1, 64, 13), slider('a', 'Base a', 2, 9, 2), slider('m', 'Modulus m', 5, 99, 13)],
    draw: powerBitsFigure, key: 'Each box is one bit of n, read from the lowest bit up. Each pass squares the base (S). An outlined box is a 1 bit, which also multiplies the base into the result (M).',
    places: { lesson: ['nt-fast-power'], parts: ['square-and-multiply'] } },
  powerCycles: { title: 'Walk the powers of a around a wheel', prompt: 'Pick a modulus and a base. Before moving the sliders, predict the order of the base: the first power that returns to 1.',
    controls: [slider('m', 'Modulus m', 3, 13, 7), slider('a', 'Base a', 2, 12, 3)],
    draw: powerCyclesFigure, key: 'Each number on the rim is a residue. Outlined residues are the powers of a, numbered in the order they appear. The cycle closes when a power returns to 1.',
    places: { lesson: ['nt-fermat-euler'], parts: ['power-cycles'] } },
  baseGrid: { title: 'Which bases fool the Fermat test', prompt: 'Choose a number. Before reading the result, predict how many bases pass the Fermat test, and whether any base passes Miller–Rabin for a composite.',
    controls: [choice('n', 'Number n', ['91', '97', '341', '561'], 3)],
    draw: baseGridFigure, key: 'Each cell is a base a. Outlined: the base passes both tests. Shaded: it passes Fermat, but Miller–Rabin catches the composite. Open: Fermat catches it.',
    places: { lesson: ['nt-primality'], parts: ['miller-rabin'] } }
})

Object.assign(mathFigures, physicsFigures)
