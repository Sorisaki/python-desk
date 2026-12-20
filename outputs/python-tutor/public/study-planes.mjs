// Coordinate conventions shared by Physics and Mathematics for physics.
// x increases rightward, v (or v/ω₀) upward. All transforms below are linear.
import { arrow, dot, label, line, number, path, svg } from './figure-kit.mjs'

export const plates = (...panels) => '<div class="linked-plots">' + panels.join('') + '</div>'

export function statePlane(xMax, yMax, vertical) {
  const to = (x, y) => [140 + 104 * x / xMax, 136 - 104 * y / yMax]
  const axes = line(23, 136, 257, 136, 'study-axis') + line(140, 23, 140, 249, 'study-axis') +
    label(140, 15, vertical, 'middle', 'plate-title') + label(277, 141, 'x', 'end') +
    label(244, 261, number(xMax) + ' m', 'end') + label(36, 261, number(-xMax) + ' m', 'start') +
    [36, 244].map(x => line(x, 131, x, 141, 'study-axis')).join('') +
    [32, 240].map(y => line(135, y, 145, y, 'study-axis')).join('')
  return { axes, to }
}

// Both courses start from the same signed legs. Maths subtracts the phase in the
// cosine. Physics adds it, so the two phase labels have opposite signs.
export function harmonicMotion(x0, v0, w) {
  const a = x0, b = v0 / w, A = Math.hypot(a, b)
  return { a, b, A, phase: A ? Math.atan2(b, a) : null,
    position: t => a * Math.cos(w * t) + b * Math.sin(w * t) }
}

export function releaseMark(to, first) {
  const [x, y] = to(first.a, first.b)
  return line(...to(0, 0), x, y, 'motion-first') +
    `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" class="release-square"/>`
}

export function pushChallenge(key, speed) {
  return speed === 0 ? {
    question: 'The block starts at rest. How far could it get if you gave it a push?',
    label: 'Add a push', values: { [key]: 0.3 },
    reflect: 'Which leg of the starting triangle grew? What does that do to the amplitude?'
  } : {
    question: 'Reverse only the starting velocity. Where will the release point move? Will the amplitude change?',
    label: 'Reverse the push', values: { [key]: -speed },
    reflect: 'Compare the first quarter of a cycle. When do the two blocks next meet?'
  }
}

export function pushTransfer({ reference }) {
  if ((reference.v0 ?? reference.speed) === 0) return {
    question: 'A different spring starts at equilibrium with a push of −0.8 m/s. Its angular frequency is 10 rad/s. What is its amplitude?',
    choices: [
      ['0 m', 'The starting position is zero. The block also has a nonzero starting velocity.'],
      ['−0.08 m', 'That is the signed sine coefficient. The radius is a length.'],
      ['0.08 m', 'The starting point is (0, −0.08) m. Its distance from the origin gives the amplitude.']
    ], answer: 2
  }
  return {
    question: 'An ideal spring starts at +3 cm with velocity −0.4 m/s and angular frequency 10 rad/s. Where is the block a quarter of a period later?',
    choices: [
      ['+3 cm', 'That is the release position. After a quarter turn its cosine contribution vanishes.'],
      ['−4 cm', 'One quarter turn carries the starting vertical coordinate onto the horizontal axis. The velocity divided by angular frequency gives −0.04 m.'],
      ['−5 cm', '5 cm is the amplitude. The block did not start at equilibrium, so a quarter turn need not end at an extreme.']
    ], answer: 1
  }
}

// Normalising by ω₀ keeps the semicircle round and the fast root on screen
// even when γ = 3ω₀. The printed roots are always in inverse seconds.
export function rootPair(gamma, w0) {
  const d = gamma ** 2 - w0 ** 2
  if (d < 0) return [[-gamma, Math.sqrt(-d)], [-gamma, -Math.sqrt(-d)]]
  return [[-gamma + Math.sqrt(d), 0], [-gamma - Math.sqrt(d), 0]]
}

export function rootPanel(gamma, w0) {
  const [a, b] = rootPair(gamma, w0)
  const pair = a[1] ? number(a[0]) + ' ± ' + number(a[1]) + 'i'
    : a[0] === b[0] ? number(a[0]) + ' twice' : number(a[0]) + ' and ' + number(b[0])
  const summary = 'Roots in s⁻¹ · ' + pair
  const xy = ([re, im]) => [243 + 36 * re / w0, 106 - 36 * im / w0]
  const body = label(140, 20, summary, 'middle', 'plate-title') +
    label(140, 44, 'Complex plane · r / ω₀') +
    line(18, 106, 268, 106, 'study-axis') + line(243, 58, 243, 157, 'study-axis') +
    label(273, 95, 'Re', 'end') + label(255, 64, 'Im', 'start') +
    `<path class="study-tangent" d="M243 70A36 36 0 0 0 243 142M27 106H243"/>` +
    [-6, -4, -2, -1, 0].map(n => {
      const x = xy([n * w0, 0])[0]
      return line(x, 101, x, 111, 'study-axis') + label(x, 175, number(n))
    }).join('') +
    label(251, 75, 'i', 'start') + label(251, 148, '−i', 'start') +
    dot(...xy(a), 'plate-marker', 5.5) + dot(...xy(b), 'root-ring', 7) +
    label(140, 204, a[1] ? 'Opposite imaginary parts' : a[0] === b[0] ? 'Two roots meet at −1' : 'The root nearer zero decays slowly')
  const text = 'The characteristic roots are ' + pair + ' in inverse seconds. ' +
    (a[1] ? 'They lie on the left semicircle of radius ω₀.' : a[0] === b[0] ? 'They coincide at −ω₀.' : 'Both are negative and real.')
  return { plot: svg(280, 218, text, body), text }
}

// Use x′ from the same two basis solutions as x(t), including the t factor
// when the two directions coalesce.
export function modalPlane(m, time) {
  const states = Array.from({ length: 161 }, (_, i) => [m.x(i / 20), m.v(i / 20)])
  const a = [m.A, m.A * m.r1], b = [m.B, m.B * m.r2]
  const points = m.repeated ? states : [...states, a, b]
  const limit = j => Math.max(1, Math.ceil(Math.max(...points.map(p => Math.abs(p[j]))) * 2) / 2)
  const X = limit(0), V = limit(1)
  const { axes, to } = statePlane(X, V, 'v (m/s)')
  const direction = (r, cls) => {
    const x = Math.min(X, V / Math.abs(r))
    return line(...to(-x, -r * x), ...to(x, r * x), cls)
  }
  const start = to(1, m.v0)
  const body = axes + label(150, 36, number(V), 'start') +
    direction(m.r1, 'study-tangent') + (m.repeated ? '' :
      direction(m.r2, 'mode-guide') + line(...to(...b), ...start, 'study-leg') +
      line(...to(0, 0), ...to(...b), 'study-leg') +
      arrow(to(0, 0), to(...a), 'study-first') + arrow(to(...a), start, 'study-second')) +
    path(states.map(p => to(...p)), 'study-curve') + dot(...to(0, 0), 'plate-ghost', 4) + dot(...start, 'plate-ghost', 6) +
    dot(...to(m.x(time), m.v(time)), 'plate-marker', 5) +
    label(140, 285, m.repeated ? 'Identical columns · W(0) = 0' : 'W(0) = r₂ − r₁ = ' + number(m.determinant), 'middle', 'plate-title')
  const text = m.repeated
    ? 'One eigenline remains. Two copies of the same exponential have Wronskian zero. Multiplying the second copy by t restores an independent solution.'
    : 'At release (1, ' + number(m.v0) + ') = ' + number(m.A) + '(1, ' + number(m.r1) + ') ' +
      (m.B < 0 ? '− ' : '+ ') + number(Math.abs(m.B)) + '(1, ' + number(m.r2) + '). The two arrows add to the start of the solid path.'
  return { plot: svg(280, 298, text, body), text }
}

// Release at x = 1, v = 0. Extrema in the ringing case occur exactly
// half a period apart. Bisect after the last one outside the tolerance.
export function lastEntry(x, gamma, w0, tolerance) {
  let low = 0, high = 1
  if (gamma < w0) {
    const half = Math.PI / Math.sqrt(w0 ** 2 - gamma ** 2)
    low = Math.floor(-Math.log(tolerance) / (gamma * half)) * half
    high = low + half
  } else {
    while (Math.abs(x(high)) > tolerance) high *= 2
  }
  for (let i = 0; i < 48; i++) {
    const mid = (low + high) / 2
    if (Math.abs(x(mid)) > tolerance) low = mid
    else high = mid
  }
  return high
}

export function settlingPlot(m, end, tol) {
  const X = t => 33 + t / end * 228, Y = x => 116 - 69 * x
  const curve = (fn, cls) => {
    const samples = Array.from({ length: 321 }, (_, i) => [i * end / 320, fn(i * end / 320)])
    return path(samples.filter(([, y]) => Math.abs(y) <= 1).map(([t, y]) => [X(t), Y(y)]), cls)
  }
  const x = X(m.settle)
  const title = 'Final entry · ' + m.settle.toFixed(3) + ' s'
  const body = label(140, 20, title, 'middle', 'plate-title') +
    label(33, 39, 'x / x₀', 'start') + label(261, 39, '±' + tol * 100 + '% band', 'end') +
    line(33, 47, 33, 185, 'study-axis') + line(33, 185, 261, 185, 'study-axis') +
    [1, 0, -1].map(n => label(25, Y(n) + 4, number(n), 'end')).join('') +
    [0, end / 2, end].map(t => label(X(t), 206, number(t) + ' s')).join('') +
    `<rect class="plate-primary" x="33" y="${Y(tol)}" width="228" height="${138 * tol}"/>` +
    (m.envelope ? [1, -1].map(sign => curve(t => sign * m.envelope(t), 'study-tangent')).join('') : '') +
    line(x, 47, x, 185, 'study-now') + curve(m.x, 'study-curve') + dot(x, Y(m.x(m.settle)), 'plate-marker', 5)
  return svg(280, 218, title + '. Displacement as a fraction of the release position over ' + end + ' s.', body)
}
