// Interactive figures for Mathematics for physics, tranche D3 (systems and the phase plane). Each model is a pure
// exported function so the tests can check it against an independent calculation; each draw turns the model into SVG
// and a text equivalent that carries every number the picture shows.
import { number, pair, line, label, svg, arrow, path, dot } from './figure-kit.mjs'
import { plates, statePlane } from './study-planes.mjs'
import { sys } from './math-physics-systems-a.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const clean = n => Math.abs(n) < 5e-10 ? 0 : n
const num = n => number(clean(n))
const range = (from, to, step) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step)

// A plot frame with its own scale on each axis. The bounds are chosen from the extremes over every slider position,
// so the picture does not rescale during a drag.
function frame([x0, x1, y0, y1], w = 260, h = 200) {
  const to = ([x, y]) => [30 + (x - x0) / (x1 - x0) * (w - 44), 12 + (y1 - y) / (y1 - y0) * (h - 34)]
  const [left, top] = to([x0, y1]), [right, bottom] = to([x1, y0])
  let body = line(left, top, right, top, 'study-grid') + line(left, bottom, right, bottom, 'study-grid') + line(left, top, left, bottom, 'study-grid') + line(right, top, right, bottom, 'study-grid')
  if (x0 < 0 && x1 > 0) body += line(to([0, y0])[0], top, to([0, y0])[0], bottom, 'study-axis')
  if (y0 < 0 && y1 > 0) body += line(left, to([x0, 0])[1], right, to([x0, 0])[1], 'study-axis')
  return { to, body, w, h }
}
const extent = (points, pad = 0.08) => {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1])
  const [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const px = (b - a) * pad || 1, py = (d - c) * pad || 1
  return [a - px, b + px, c - py, d + py]
}

// ---------- 1. The two plates: eigenlines and a trajectory ------------------------------------------------------------
export const plateMatrix = [[-4, 2], [1, -3]]
export const plateModes = { slow: { lambda: -2, v: [1, 1] }, fast: { lambda: -5, v: [2, -1] } }
export const plateBounds = [-8, 8, -8, 8]
export function plateTrace(angle, t) {
  const start = [6 * Math.cos(angle * Math.PI / 180), 6 * Math.sin(angle * Math.PI / 180)]
  const slowC = (start[0] + 2 * start[1]) / 3, fastC = (start[0] - start[1]) / 3
  const at = s => [slowC * Math.exp(-2 * s) * 1 + fastC * Math.exp(-5 * s) * 2, slowC * Math.exp(-2 * s) - fastC * Math.exp(-5 * s)]
  return { start, slowC, fastC, at, state: at(t), path: range(0, 1.5, 0.05).map(at) }
}
function plateFigure(s) {
  const m = plateTrace(s.angle, s.t), f = frame(plateBounds)
  const now = f.to(m.state)
  const slowPart = [m.slowC * Math.exp(-2 * s.t), m.slowC * Math.exp(-2 * s.t)], fastPart = [2 * m.fastC * Math.exp(-5 * s.t), -m.fastC * Math.exp(-5 * s.t)]
  const plot = svg(260, 200, 'The plate plane: the slow eigenline along (1, 1), the fast eigenline along (2, −1), and the trajectory from the start ' + pair(m.start) + ', now at ' + pair(m.state),
    f.body + line(...f.to([-8, -8]), ...f.to([8, 8]), 'study-leg') + line(...f.to([-8, 4]), ...f.to([8, -4]), 'study-leg') +
    label(...f.to([-1, 6.6]), 'slow (1, 1)', 'end') + label(...f.to([7.6, -4.9]), 'fast (2, −1)', 'end') +
    path(m.path.map(f.to), 'study-curve') + dot(...f.to(m.start), 'study-new', 3) + dot(now[0], now[1], 'study-dot', 5) +
    label(f.to([0, 0])[0] + 6, f.to([0, 8])[1] + 12, 'x₂', 'start') + label(f.to([8, 0])[0] - 4, f.to([0, 0])[1] - 6, 'x₁', 'end'))
  return {
    plot,
    result: 'Start ' + pair(m.start) + ' K. In the eigenvector frame the start is ' + num(m.slowC) + ' (1, 1) + ' + num(m.fastC) + ' (2, −1). At t = ' + num(s.t) + ' h the state is ' + pair(m.state) + ' K: the slow part is ' + pair(slowPart) + ' and the fast part is ' + pair(fastPart) + '. ' +
      (Math.abs(m.fastC) < 1e-9 ? 'The start lies on the slow eigenline, so the state never leaves it.' : Math.abs(m.slowC) < 1e-9 ? 'The start lies on the fast eigenline, so the state never leaves it.' : 'Both modes are present: the fast one dies five-halves as fast, so the path bends onto the slow line.'),
    detail: '<p class="small">The dotted lines are the two eigenlines. A path that starts on one stays on it. Any other path is a sum of the two parts and ends up along the slow line.</p>'
  }
}

// ---------- 2. The damped oscillator: a spiral in the (x, v) plane ---------------------------------------------------
export function spiralTrace(gamma, t) {
  const omega = Math.sqrt(5 - gamma * gamma)
  const at = s => [Math.exp(-gamma * s) * (Math.cos(omega * s) + gamma / omega * Math.sin(omega * s)), -(5 / omega) * Math.exp(-gamma * s) * Math.sin(omega * s)]
  return { omega, at, state: at(t), path: range(0, 6, 0.05).map(at), period: 2 * Math.PI / omega, peakRatio: Math.exp(-2 * Math.PI * gamma / omega) }
}
const spiralGammas = range(0.2, 2.0, 0.2)
export const spiralBounds = (() => {
  const points = spiralGammas.flatMap(g => spiralTrace(g, 0).path)
  const [a, b, c, d] = extent(points, 0.12)
  return [a, b, c, d]
})()
function spiralFigure(s) {
  const m = spiralTrace(s.gamma, s.t), f = frame(spiralBounds), now = f.to(m.state)
  const done = range(0, s.t, 0.05).map(m.at)
  const plot = svg(260, 200, 'The damped oscillator in the position–velocity plane: a spiral toward the origin, now at ' + pair(m.state),
    f.body + path(m.path.map(f.to), 'study-leg') + (done.length > 1 ? path(done.map(f.to), 'study-curve') : '') + dot(...f.to([1, 0]), 'study-new', 3) + dot(now[0], now[1], 'study-dot', 5) +
    label(f.to([spiralBounds[1], 0])[0] - 2, f.to([0, 0])[1] - 6, 'x', 'end') + label(f.to([0, spiralBounds[3]])[0] + 8, f.to([0, spiralBounds[3]])[1] + 10, 'v', 'start'))
  return {
    plot,
    result: 'With ω₀² = 5 and γ = ' + num(s.gamma) + ' the eigenvalues are −' + num(s.gamma) + ' ± ' + num(m.omega) + 'i, so the oscillator turns once every ' + num(m.period) + ' s inside the envelope e^(−' + num(s.gamma) + ' t) = ' + num(Math.exp(-s.gamma * s.t)) + ' at t = ' + num(s.t) + ' s. The state is x = ' + num(m.state[0]) + ', v = ' + num(m.state[1]) + '. Each peak is ' + num(m.peakRatio) + ' times the one before it.',
    detail: '<p class="small">The start is x = 1, v = 0. The dotted curve is the whole path to 6 s, the solid curve the part travelled so far. The velocity axis is scaled differently from the position axis.</p>'
  }
}

// ---------- 3. The matrix exponential acting on a square --------------------------------------------------------------
export const expKinds = [
  { name: 'Real, 0.5 and −0.5', a: [[0.5, 1], [0, -0.5]] },
  { name: 'Repeated, defective', a: [[-0.5, 1], [0, -0.5]] },
  { name: 'Repeated, scalar', a: [[-0.5, 0], [0, -0.5]] },
  { name: 'Complex, −0.3 ± i', a: [[-0.3, 1], [-1, -0.3]] }
]
export function expmSeries(a, t, terms = 60) {
  const n = a.length
  let term = a.map((_, i) => a.map((__, j) => +(i === j))), total = term.map(r => [...r])
  for (let k = 1; k < terms; k++) {
    term = term.map(row => a[0].map((_, j) => row.reduce((sum, v, m) => sum + v * a[m][j], 0) * t / k))
    total = total.map((row, i) => row.map((v, j) => v + term[i][j]))
  }
  return total
}
const corners = [[0, 0], [1, 0], [1, 1], [0, 1]]
const act = (m, p) => [m[0][0] * p[0] + m[0][1] * p[1], m[1][0] * p[0] + m[1][1] * p[1]]
export const expModel = (kind, t) => {
  const e = expmSeries(expKinds[kind].a, t)
  return { e, corners: corners.map(p => act(e, p)), det: e[0][0] * e[1][1] - e[0][1] * e[1][0], trace: expKinds[kind].a[0][0] + expKinds[kind].a[1][1] }
}
const expTimes = range(0, 2, 0.25)
export const expBounds = expKinds.map((_, kind) => {
  const points = expTimes.flatMap(t => expModel(kind, t).corners.concat([[1, 1]]))
  const [a, b, c, d] = extent(points, 0.1)
  const half = Math.max(b - a, d - c) / 2, mx = (a + b) / 2, my = (c + d) / 2
  return [mx - half, mx + half, my - half, my + half]
})
function expFigure(s) {
  const m = expModel(s.kind, s.t), f = frame(expBounds[s.kind], 260, 260), o = f.to([0, 0])
  const plot = svg(260, 260, 'The unit square and its image under the matrix exponential after ' + num(s.t) + ' time units: ' + expKinds[s.kind].name,
    f.body + '<polygon class="study-area" points="' + m.corners.map(p => f.to(p).map(v => Number(v.toFixed(2))).join(',')).join(' ') + '"/>' +
    path(corners.concat([corners[0]]).map(f.to), 'study-leg') + arrow(o, f.to(m.corners[1]), 'study-first') + arrow(o, f.to(m.corners[3]), 'study-second'))
  const e = m.e
  return {
    plot,
    result: expKinds[s.kind].name + ' eigenvalues. At t = ' + num(s.t) + ' the exponential is [[' + num(e[0][0]) + ', ' + num(e[0][1]) + '], [' + num(e[1][0]) + ', ' + num(e[1][1]) + ']]. The image of the first basis vector is ' + pair([e[0][0], e[1][0]]) + ' and of the second is ' + pair([e[0][1], e[1][1]]) + '. The area of the image is ' + num(m.det) + ', which equals e^(trace × t) = e^(' + num(m.trace) + ' × ' + num(s.t) + ') = ' + num(Math.exp(m.trace * s.t)) + '.',
    detail: '<p class="small">The dotted outline is the unit square at t = 0. The solid arrow is the image of the first basis vector and the dashed arrow of the second. The area always changes by e to the power trace × t, whatever the eigenvalues are.</p>'
  }
}

// ---------- 4. The trace–determinant plane ----------------------------------------------------------------------------
export function classifyTD(trace, det) {
  const disc = trace * trace - 4 * det
  if (det < 0) return { kind: 'saddle', fate: 'unstable', eigen: [(trace - Math.sqrt(disc)) / 2, (trace + Math.sqrt(disc)) / 2], real: true }
  if (det === 0) return { kind: 'line of equilibria', fate: 'neutral', eigen: [Math.min(0, trace), Math.max(0, trace)], real: true }
  if (trace === 0) return { kind: 'centre', fate: 'closed orbits', eigen: [0, Math.sqrt(det)], real: false }
  const stable = trace < 0, kind = disc > 0 ? 'node' : disc < 0 ? 'spiral' : 'degenerate node'
  return { kind: (stable ? 'stable ' : 'unstable ') + kind, fate: stable ? 'stable' : 'unstable', eigen: disc >= 0 ? [(trace - Math.sqrt(disc)) / 2, (trace + Math.sqrt(disc)) / 2] : [trace / 2, Math.sqrt(-disc) / 2], real: disc >= 0 }
}
// Exact solution of x′ = v, v′ = T v − D x. Removing exp(Tt/2)
// leaves a pure oscillator, a straight line or two real exponentials.
export function planeState(T, D, x, v, t) {
  const a = T / 2, q = a * a - D, h = Math.sqrt(Math.abs(q))
  const c = q < 0 ? Math.cos(h * t) : Math.cosh(h * t)
  const s = q === 0 ? t : (q < 0 ? Math.sin(h * t) : Math.sinh(h * t)) / h
  const e = Math.exp(a * t)
  return [e * (c * x + s * (v - a * x)), e * (c * v + s * (a * v - D * x))]
}

function portrait(T, D, c) {
  const { axes, to } = statePlane(1, 2, 'v (m/s)')
  let body = axes + label(152, 35, '2', 'start')
  if (c.real) for (const r of new Set(c.eigen)) {
    const x = r ? Math.min(1, 2 / Math.abs(r)) : 1
    body += line(...to(-x, -r * x), ...to(x, r * x), 'mode-guide')
  }
  // Start near each axis. For sources, trace backwards from the boundary
  // to obtain a longer visible path. Arrows always point forward in time.
  const direction = T > 0 ? -1 : 1
  const dt = direction * 0.05 / Math.max(1, Math.abs(T) / 2)
  const starts = D === 0 ? [[-0.6, 1], [0.6, -1], [-0.4, -1], [0.4, 1]]
    : T === 0 && D > 0 ? [[0.85, 0], [0.56, 0], [0.27, 0]]
    : [[0.88, 0], [-0.88, 0], [0, 1.1], [0, -1.1]]
  for (const [x, v] of starts) {
    const points = []
    for (let i = 0; i <= 200; i++) {
      const t = dt * i
      if (T === 0 && D > 0 && t > 2 * Math.PI / Math.sqrt(D) + 0.05) break
      const [u, w] = planeState(T, D, x, v, t)
      if (Math.abs(u) > 1 || Math.abs(w) > 2) break
      points.push(to(u, w))
    }
    const j = Math.min(8, points.length - 1)
    if (j < 1) continue
    const [u, w] = planeState(T, D, x, v, dt * j)
    const length = Math.hypot(2 * w, T * w - D * u)
    if (!length) continue
    // Draw a short tangent at a sampled point, never a chord across an orbit.
    const [px, py] = points[j]
    body += path(points, 'study-curve') +
      arrow([px - 24 * w / length, py + 12 * (T * w - D * u) / length], [px, py], 'study-first')
  }
  const behaviour = D < 0 ? 'In on one line, out on the other' : D === 0 ? 'Rest along the horizontal axis'
    : T === 0 ? 'Closed orbits' : (c.real ? 'No ringing' : 'Spiral') + (T < 0 ? ' · inward' : ' · outward')
  return svg(280, 296, 'Position and velocity. ' + behaviour, body + label(140, 286, behaviour))
}

function traceDetFigure({ trace: T, det: D }) {
  const c = classifyTD(T, D)
  const to = (t, d) => [165 + 21 * t, 148 - 20 * d]
  const body = label(140, 18, 'Determinant D', 'middle', 'plate-title') +
    '<rect class="plate-tint" x="39" y="48" width="126" height="100"/>' +
    line(39, 148, 249, 148, 'study-axis') + line(165, 48, 165, 228, 'study-axis') +
    [-6, -4, -2, 0, 2, 4].map(t => label(to(t, 0)[0], 250, num(t))).join('') +
    [-4, -2, 0, 2, 4].map(d => label(27, to(0, d)[1] + 4, num(d), 'end')).join('') +
    path(range(-4.4, 4, 0.1).map(r => to(r, r * r / 4)), 'study-tangent') +
    arrow(to(4, D), to(-6, D), 'study-second') + dot(...to(T, D), 'plate-marker', 6) +
    label(140, 272, 'Trace T') + label(140, 292, '← increasing friction')
  const plot = plates(svg(280, 300, 'Trace ' + num(T) + ', determinant ' + num(D) + '. Increasing friction moves the point left at constant height.', body),
    portrait(T, D, c))
  const eigen = c.real ? c.eigen.map(num).join(' and ') : num(c.eigen[0]) + ' ± ' + num(c.eigen[1]) + 'i'
  const explanation = D < 0 ? 'One rate stays positive for every friction. A thicker syrup cannot stabilise the hilltop.'
    : D === 0 ? 'With no restoring force every point at rest is an equilibrium.'
    : 'At fixed stiffness the transition from ringing to critical damping is at c = 2√D = ' + num(2 * Math.sqrt(D)) + '.'
  return { plot, result: `T = ${num(T)}, D = ${num(D)} and T² − 4D = ${num(T * T - 4 * D)}. The eigenvalues are ${eigen}. The portrait shows ${c.kind.startsWith('unstable') ? 'an' : 'a'} ${c.kind}.`,
    detail: '<p>For the bead, T = −c and D = k. ' + explanation + ' The portrait uses x′ = v and v′ = T v − D x. Dotted lines show real eigendirections.</p>' }
}

// ---------- 5. The pendulum: full motion against the linearised motion -----------------------------------------------
const pendulumCache = new Map()
export function pendulumTraces(theta0, damping) {
  const key = theta0 + ':' + damping
  if (pendulumCache.has(key)) return pendulumCache.get(key)
  const f = ([q, w]) => [w, -4 * Math.sin(q) - damping * w]
  let state = [theta0, 0]
  const nonlinear = [[0, theta0]]
  for (let i = 1; i <= 600; i++) {
    const h = 0.01
    const k1 = f(state), k2 = f(state.map((v, j) => v + h / 2 * k1[j])), k3 = f(state.map((v, j) => v + h / 2 * k2[j])), k4 = f(state.map((v, j) => v + h * k3[j]))
    state = state.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]))
    if (i % 10 === 0) nonlinear.push([i / 100, state[0]])
  }
  const w = Math.sqrt(4 - damping * damping / 4)
  const linear = nonlinear.map(([t]) => [t, Math.exp(-damping * t / 2) * theta0 * (Math.cos(w * t) + damping / (2 * w) * Math.sin(w * t))])
  const result = { nonlinear, linear, omega: w }
  pendulumCache.set(key, result)
  return result
}
const pendulumBound = 3.4
function linearFigure(s) {
  const m = pendulumTraces(s.theta0, s.damping), f = frame([0, 6, -pendulumBound, pendulumBound], 260, 200)
  const i = Math.round(s.t * 10), [tn, nl] = m.nonlinear[i], [, li] = m.linear[i]
  const x = f.to([tn, nl])[0]
  const plot = svg(260, 200, 'Pendulum angle against time from ' + num(s.theta0) + ' radians: the full equation (solid) and the linearised equation (dashed)',
    f.body + path(m.linear.map(f.to), 'study-tangent') + path(m.nonlinear.map(f.to), 'study-curve') + line(x, f.to([0, pendulumBound])[1], x, f.to([0, -pendulumBound])[1], 'study-now') +
    dot(x, f.to([tn, nl])[1], 'study-dot', 5) + label(f.to([6, 0])[0], f.to([0, 0])[1] - 6, 't', 'end') + label(f.to([0, pendulumBound])[0] + 8, f.to([0, pendulumBound])[1] + 10, 'θ', 'start'))
  const periodLinear = 2 * Math.PI / m.omega
  return {
    plot,
    result: 'Released from rest at ' + num(s.theta0) + ' rad with g/L = 4 and damping ' + num(s.damping) + ' per second. At t = ' + num(s.t) + ' s the full equation gives θ = ' + num(nl) + ' rad and the linearised one gives ' + num(li) + ' rad, a difference of ' + num(nl - li) + ' rad. The linear period is ' + num(periodLinear) + ' s' +
      (s.damping === 0 ? ', and the true period at this amplitude is ' + num(truePeriod(s.theta0)) + ' s, ' + num(truePeriod(s.theta0) / periodLinear * 100 - 100) + ' % longer.' : '.'),
    detail: '<p class="small">The solid curve solves θ″ = −4 sin θ − cθ′ and the dashed curve solves θ″ = −4θ − cθ′. They agree for small angles and drift apart as the amplitude grows, because sin θ is smaller than θ.</p>'
  }
}
// Period of the undamped pendulum with g/L = 4: 4 K(sin(θ0/2)) / 2 by the arithmetic-geometric mean.
export function truePeriod(theta0) {
  const k = Math.sin(theta0 / 2)
  let a = 1, b = Math.sqrt(1 - k * k)
  for (let i = 0; i < 40; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]
  return 4 * (Math.PI / (2 * a)) / 2
}

// ---------- 6. Normal modes of a chain of three masses ---------------------------------------------------------------
export function jacobiJS(m) {
  const n = m.length, a = m.map(r => [...r]), q = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)))
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) off += a[i][j] ** 2
    if (off < 1e-26) break
    for (let p = 0; p < n - 1; p++) for (let r = p + 1; r < n; r++) {
      if (Math.abs(a[p][r]) < 1e-300) continue
      const th = 0.5 * Math.atan2(2 * a[p][r], a[r][r] - a[p][p]), c = Math.cos(th), sn = Math.sin(th)
      for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][r]; a[k][p] = c * x - sn * y; a[k][r] = sn * x + c * y }
      for (let k = 0; k < n; k++) { const x = a[p][k], y = a[r][k]; a[p][k] = c * x - sn * y; a[r][k] = sn * x + c * y }
      for (let k = 0; k < n; k++) { const x = q[k][p], y = q[k][r]; q[k][p] = c * x - sn * y; q[k][r] = sn * x + c * y }
    }
  }
  const order = [...a.keys()].sort((i, j) => a[i][i] - a[j][j])
  return { values: order.map(i => a[i][i]), vectors: order.map(i => q.map(row => row[i])) }
}
// Modes of masses between two walls with n + 1 springs. `weighted` false leaves the masses out (a deliberate wrong model).
export function chainModes(masses, springs, weighted = true) {
  const n = masses.length, root = masses.map(m => weighted ? Math.sqrt(m) : 1)
  const k = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? springs[i] + springs[i + 1] : Math.abs(i - j) === 1 ? -springs[Math.max(i, j)] : 0))
  const sym = k.map((row, i) => row.map((v, j) => v / (root[i] * root[j])))
  const { values, vectors } = jacobiJS(sym)
  return { values, shapes: vectors.map(y => y.map((v, i) => v / root[i])), plain: vectors }
}
export function modesModel(middle, mode, phase) {
  const masses = [1, middle, 1], { values, shapes } = chainModes(masses, [1, 1, 1, 1])
  const big = shapes[mode].reduce((a, b) => Math.abs(b) > Math.abs(a) ? b : a), shape = shapes[mode].map(v => v / big)
  const weighted = (p, q) => masses.reduce((sum, m, i) => sum + m * p[i] * q[i], 0)
  const plainDot = (p, q) => p.reduce((sum, v, i) => sum + v * q[i], 0)
  const unitShapes = shapes.map(p => p.map(v => v / Math.sqrt(weighted(p, p))))
  return {
    masses, omega: Math.sqrt(values[mode]), omegas: values.map(Math.sqrt), shape, display: shape.map(v => v * Math.cos(phase * Math.PI / 180)),
    weightedPairs: [[0, 1], [0, 2], [1, 2]].map(([i, j]) => weighted(unitShapes[i], unitShapes[j])),
    plainPairs: [[0, 1], [0, 2], [1, 2]].map(([i, j]) => plainDot(unitShapes[i], unitShapes[j]) / Math.sqrt(plainDot(unitShapes[i], unitShapes[i]) * plainDot(unitShapes[j], unitShapes[j])))
  }
}
function modesFigure(s) {
  const m = modesModel(s.middle, s.mode, s.phase)
  const w = 260, y = 62, wall = 12, step = 58
  let body = line(wall, y - 36, wall, y + 36, 'study-axis') + line(wall + 4 * step, y - 36, wall + 4 * step, y + 36, 'study-axis')
  const centres = m.display.map((d, i) => wall + (i + 1) * step + d * 20)
  const sizes = m.masses.map(mass => 10 + 7 * Math.sqrt(mass))
  body += path([[wall, y], ...centres.map(c => [c, y]), [wall + 4 * step, y]], 'study-leg')
  centres.forEach((c, i) => { body += '<rect class="study-carried" x="' + Number((c - sizes[i] / 2).toFixed(2)) + '" y="' + Number((y - sizes[i] / 2).toFixed(2)) + '" width="' + Number(sizes[i].toFixed(2)) + '" height="' + Number(sizes[i].toFixed(2)) + '"/>' })
  const bars = m.shape.map((v, i) => { const x0 = 40 + i * 70, base = 150; return '<rect class="' + (v >= 0 ? 'study-new' : 'study-open') + '" x="' + x0 + '" y="' + Number((v >= 0 ? base - v * 36 : base).toFixed(2)) + '" width="32" height="' + Number((Math.abs(v) * 36).toFixed(2)) + '"/>' + label(x0 + 16, base + 36 + 0, 'm' + (i + 1), 'middle') }).join('')
  const plot = svg(w, 200, 'Three masses between two walls in mode ' + (s.mode + 1) + ', shown ' + num(s.phase) + ' degrees into the cycle, with the mode shape as bars below',
    body + line(30, 150, 240, 150, 'study-axis') + bars)
  const wp = m.weightedPairs.map(num).join(', '), pp = m.plainPairs.map(num).join(', ')
  return {
    plot,
    result: 'Masses 1, ' + num(s.middle) + ' and 1 kg with all four springs 1 N/m. Mode ' + (s.mode + 1) + ' has ω = ' + num(m.omega) + ' rad/s and shape φ = ' + pair(m.shape) + ' (scaled so the largest entry is ±1). The three frequencies are ' + m.omegas.map(num).join(', ') + ' rad/s. Mass-weighted products of the mode pairs (1, 2), (1, 3), (2, 3) are ' + wp + '; the plain cosines of the angles between the shapes are ' + pp + '.',
    detail: '<p class="small">The squares show the masses at the chosen point of the cycle, with displacements exaggerated. The bars below show the shape φ. With a heavy middle mass the shapes stop being perpendicular in the plain sense but stay perpendicular for the mass-weighted product.</p>'
  }
}

export const systemsFigures = {
  plateDecouple: { title: 'Two plates: the eigenlines of the heat system', prompt: 'Rotate the start around the circle of radius 6 K. Before moving the angle slider, predict which two starts keep the state on a straight line through the origin.',
    controls: [slider('angle', 'Direction of the start, degrees', 0, 345, 0, 15), slider('t', 'Time, hours', 0, 1.5, 0.3, 0.1)],
    draw: plateFigure, key: 'The dotted lines are the slow and the fast eigenline. The solid curve is the path from the small dot, which is the start, and the large dot is the state now.',
    places: { lesson: [sys.eigen], parts: ['fast-and-slow'] } },
  oscillatorSpiral: { title: 'A damped oscillator as a spiral', prompt: 'Raise the damping and watch the spiral. Before moving the slider, predict whether the turning rate rises or falls.',
    controls: [slider('gamma', 'Damping γ per second', 0.2, 2, 1, 0.2), slider('t', 'Time, seconds', 0, 6, 1, 0.5)],
    draw: spiralFigure, key: 'The horizontal axis is the position x and the vertical axis the velocity v. The small dot is the start, and the solid curve is the path so far.',
    places: { lesson: [sys.complex], parts: ['spiral-envelope'] } },
  expSquare: { title: 'The matrix exponential acting on a square', prompt: 'Pick a matrix and let time run. Before moving the slider, predict the area of the image for the scalar case.',
    controls: [choice('kind', 'Matrix', expKinds.map(k => k.name), 0), slider('t', 'Time', 0, 2, 1, 0.25)],
    draw: expFigure, key: 'The solid arrow is e^(At) times the first basis vector, the dashed arrow is e^(At) times the second, and the shaded shape is the image of the unit square.',
    places: { lesson: [sys.expm], parts: ['series-and-flow'] } },
  traceDetPlane: { title: 'The trace–determinant plane', prompt: 'Move the point and read the verdict. Before moving a slider, predict the region where solutions die away in an oscillation.',
    presets: [{ label: 'Valley · no friction', values: { trace: 0, det: 4 } },
      { label: 'Valley · critical', values: { trace: -4, det: 4 } }, { label: 'Hilltop · syrup', values: { trace: -5, det: -4 } }],
    controls: [slider('trace', 'Trace T', -6, 4, -1, 0.5), slider('det', 'Determinant D', -4, 5, 2, 0.5)],
    draw: traceDetFigure, key: 'The shaded quadrant gives decay. Above the dashed parabola D = T²/4 the roots are complex. Below it they are real. Follow the arrows in the portrait to read the motion.',
    places: { lesson: [sys.plane], parts: ['trace-det-plane'] } },
  pendulumLinearised: { title: 'The pendulum and its linearisation', prompt: 'Raise the starting angle. Before moving the slider, predict when the two curves part company.',
    controls: [slider('theta0', 'Starting angle, radians', 0.2, 3, 0.4, 0.2), slider('t', 'Time, seconds', 0, 6, 3, 0.5), choice('damping', 'Damping', ['None', '0.3 per second'], 0)],
    draw: s => linearFigure({ ...s, damping: [0, 0.3][s.damping] }), key: 'The solid curve is the full equation and the dashed curve the linearised one. The vertical line marks the chosen time.',
    places: { lesson: [sys.linearise], parts: ['where-linearisation-fails'] } },
  chainModes: { title: 'Normal modes of three masses', prompt: 'Make the middle mass heavier and step through the modes. Before moving the slider, predict what happens to the highest frequency.',
    controls: [slider('middle', 'Middle mass, kg', 0.5, 4, 2, 0.5), choice('mode', 'Mode', ['1 (slowest)', '2', '3 (fastest)'], 0), slider('phase', 'Point in the cycle, degrees', 0, 360, 0, 30)],
    draw: modesFigure, key: 'The squares are the masses, drawn with displacements exaggerated, and the bars show the mode shape. Check the products in the readout.',
    places: { lesson: [sys.modes], parts: ['mass-weighted-product'] } }
}
