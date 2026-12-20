// Interactive figures for Mathematics for physics, tranche M1. Models are pure and exported for tests.
// Figure definitions follow the contract in figure-kit.mjs and are merged into mathFigures by math-figures.mjs.
import { number, path, line, label, dot, svg, arrow } from './figure-kit.mjs'
import { harmonicMotion as shmCoefficients, plates, pushChallenge, pushTransfer, releaseMark, statePlane } from './study-planes.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const round = (n, places = 4) => Number(n.toFixed(places))
const clean = n => n === 0 ? 0 : n

// A plotting box: maps data coordinates to screen coordinates and draws the frame.
function box(w, h, [x0, x1], [y0, y1], pad = { l: 51, r: 22, t: 34, b: 52 }) {
  const tx = x => pad.l + (x - x0) * (w - pad.l - pad.r) / (x1 - x0)
  const ty = y => h - pad.b - (y - y0) * (h - pad.t - pad.b) / (y1 - y0)
  const clampY = y => Math.max(y0, Math.min(y1, y))
  return { w, h, x0, x1, y0, y1, tx, ty, clampY }
}
function frame(b, xticks, yticks, xname, yname) {
  let body = line(b.tx(b.x0), b.ty(b.y0), b.tx(b.x1), b.ty(b.y0), 'study-axis') + line(b.tx(b.x0), b.ty(b.y0), b.tx(b.x0), b.ty(b.y1), 'study-axis')
  if (b.x0 < 0 && b.x1 > 0) body += line(b.tx(0), b.ty(b.y0), b.tx(0), b.ty(b.y1), 'study-grid')
  if (b.y0 < 0 && b.y1 > 0) body += line(b.tx(b.x0), b.ty(0), b.tx(b.x1), b.ty(0), 'study-grid')
  for (const x of xticks) body += line(b.tx(x), b.ty(b.y0), b.tx(x), b.ty(b.y0) + 4, 'study-axis') + label(b.tx(x), b.ty(b.y0) + 24, number(x), 'middle', 'study-tick')
  for (const y of yticks) body += line(b.tx(b.x0) - 4, b.ty(y), b.tx(b.x0), b.ty(y), 'study-axis') + label(b.tx(b.x0) - 7, b.ty(y) + 4, number(y), 'end', 'study-tick')
  return body + label((b.tx(b.x0) + b.tx(b.x1)) / 2, b.h - 6, xname) + label(b.tx(b.x0), 17, yname, 'start')
}
const curve = (b, f, from, to, cls = 'study-curve', n = 80) =>
  path(Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * i / n; return [b.tx(x), b.ty(b.clampY(f(x)))] }), cls)

// ---------- Derivative rules: the kinetic energy of a mass on a spring -----------------------------
export const spring = { m: 2, A: 0.3, w: 4 }
export const kineticEnergy = t => 0.5 * spring.m * (spring.A * spring.w * Math.cos(spring.w * t)) ** 2
export const kineticRate = t => -spring.m * spring.A ** 2 * spring.w ** 3 * Math.sin(spring.w * t) * Math.cos(spring.w * t)
export const centralSteps = [0.5, 0.2, 0.1, 0.01]
export function kineticModel(t, h) {
  const central = (kineticEnergy(t + h) - kineticEnergy(t - h)) / (2 * h)
  const rule = kineticRate(t)
  return { t, h, K: kineticEnergy(t), speed: spring.A * spring.w * Math.cos(spring.w * t), rule, central, gap: central - rule }
}
function derivativeFigure(s) {
  const h = centralSteps[s.h], r = kineticModel(s.t, h), b = box(320, 220, [-0.5, 2], [0, 1.6])
  // Keep the scale fixed for the largest central difference, including t − h < 0.
  // Shorten each end independently so the tangent retains its physical slope.
  const endpoint = direction => {
    const slope = direction * r.rule
    const dt = tangentReach(r.K, slope, b.y1, b.y0)
    return [b.tx(s.t + direction * dt), b.ty(r.K + slope * dt)]
  }
  const tangent = line(...endpoint(-1), ...endpoint(1), 'study-tangent')
  const chord = line(b.tx(s.t - h), b.ty(kineticEnergy(s.t - h)), b.tx(s.t + h), b.ty(kineticEnergy(s.t + h)), 'study-rule')
  const body = frame(b, [-0.5, 0, 0.5, 1, 1.5, 2], [0, 0.8, 1.6], 't (s)', 'K (J)') + curve(b, kineticEnergy, b.x0, b.x1, 'study-curve', 160) + tangent + chord +
    dot(b.tx(s.t), b.ty(r.K)) + dot(b.tx(s.t - h), b.ty(kineticEnergy(s.t - h)), 'study-new', 3) + dot(b.tx(s.t + h), b.ty(kineticEnergy(s.t + h)), 'study-new', 3)
  return { plot: svg(320, 220, 'Kinetic energy K(t) of a mass on a spring at t = ' + number(s.t) + ' s: rule slope ' + number(round(r.rule)) + ' W, central difference slope ' + number(round(r.central)) + ' W', body),
    result: 'At t = ' + number(s.t) + ' s the velocity is v = Aω cos ωt = ' + number(round(r.speed)) + ' m/s and K = ' + number(round(r.K)) + ' J. The chain rule gives dK/dt = −mA²ω³ sin(ωt) cos(ωt) = ' + number(round(r.rule, 4)) +
      ' W (the dashed tangent). A central difference with h = ' + number(h) + ' s gives ' + number(round(r.central, 4)) + ' W (the solid chord), a gap of ' + number(round(r.gap, 4)) + ' W.',
    detail: '<p class="small">m = 2 kg, A = 0.3 m, ω = 4 rad/s. For small h, the leading error scales as h². Try reducing h from 0.1 s to 0.01 s. At t = 0 and wherever sin(ωt)cos(ωt) = 0 the rule gives 0, so a wrong factor would hide there.</p>' }
}

// ---------- FTC: midpoint strips under a force pulse ------------------------------------------------
export const pulse = { F0: 10, T: 0.2 }
export const pulseForce = t => pulse.F0 * Math.sin(Math.PI * t / pulse.T)
export const pulseExact = 2 * pulse.F0 * pulse.T / Math.PI
export function impulseSum(n) {
  const h = pulse.T / n
  let total = 0
  for (let i = 0; i < n; i++) total += pulseForce((i + 0.5) * h) * h
  return { n, h, sum: total, exact: pulseExact, error: total - pulseExact }
}
function riemannFigure(s) {
  const r = impulseSum(s.n), b = box(320, 200, [0, pulse.T], [0, 11])
  let strips = ''
  for (let i = 0; i < s.n; i++) {
    const mid = (i + 0.5) * r.h, top = pulseForce(mid)
    strips += '<rect class="study-below" x="' + round(b.tx(i * r.h), 2) + '" y="' + round(b.ty(top), 2) + '" width="' + round(b.tx(r.h) - b.tx(0), 2) + '" height="' + round(b.ty(0) - b.ty(top), 2) + '"/>'
  }
  const body = frame(b, [0, 0.05, 0.1, 0.15, 0.2], [0, 5, 10], 't (s)', 'F (N)') + strips + curve(b, pulseForce, 0, pulse.T)
  return { plot: svg(320, 200, s.n + ' midpoint strips under the force pulse F0 sin(πt/T): sum ' + number(round(r.sum, 5)) + ' N·s', body),
    result: s.n + (s.n === 1 ? ' strip gives ' : ' strips give ') + number(round(r.sum, 5)) + ' N·s. The fundamental theorem with the substitution u = πt/T gives 2F₀T/π = ' + number(round(r.exact, 5)) + ' N·s. The error is ' + number(round(r.error, 6)) + ' N·s.',
    detail: '<p class="small">F₀ = 10 N, T = 0.2 s. Four times as many strips cut the error about sixteen-fold, since the midpoint rule is second order.</p>' }
}

// ---------- Taylor: how far does sin θ ≈ θ reach? --------------------------------------------------
export const sinApprox = (terms, x) => {
  let total = 0, term = x
  for (let k = 0; k < terms; k++) { total += term; term *= -x * x / ((2 * k + 2) * (2 * k + 3)) }
  return total
}
export const taylorOrders = ['θ (linear)', 'θ − θ³/6', 'θ − θ³/6 + θ⁵/120']
export function taylorModel(theta, order) {
  const exact = Math.sin(theta), approx = sinApprox(order + 1, theta)
  return { theta, exact, approx, percent: 100 * (approx - exact) / exact }
}
function taylorFigure(s) {
  const r = taylorModel(s.theta, s.order), b = box(320, 220, [0, 3.2], [-2.5, 3.5])
  const body = frame(b, [0, 1, 2, 3], [-2, -1, 0, 1, 2, 3], 'θ (rad)', 'value') + curve(b, Math.sin, 0, 3.2) + curve(b, x => sinApprox(s.order + 1, x), 0, 3.2, 'study-tangent') +
    line(b.tx(s.theta), b.ty(b.y0), b.tx(s.theta), b.ty(3.5), 'study-leg') + dot(b.tx(s.theta), b.ty(r.exact)) + dot(b.tx(s.theta), b.ty(b.clampY(r.approx)), 'study-new')
  return { plot: svg(320, 220, 'sin θ (solid) and the approximation ' + taylorOrders[s.order] + ' (dashed) at θ = ' + number(s.theta) + ' rad: errors ' + number(round(r.percent, 2)) + ' percent', body),
    result: 'At θ = ' + number(s.theta) + ' rad, sin θ = ' + number(round(r.exact, 5)) + ' and ' + taylorOrders[s.order] + ' = ' + number(round(r.approx, 5)) + ', an error of ' + number(round(r.percent, 3)) + ' %. ' +
      (Math.abs(r.percent) < 1 ? 'That is inside a 1 % budget.' : 'That is outside a 1 % budget.'),
    detail: '<p class="small">The relative error of the linear model is about θ²/6, so it passes 1 % near θ = 0.24 rad. Each extra term widens the reach of the model, and every polynomial eventually leaves the curve.</p>' }
}

// ---------- exp and trig: the two-dimensional solution space of x'' = −ω²x --------------------------
export { shmCoefficients }
// Time extent of the dashed segment with slope v0 at t = 0: 0.35 s, shortened so the segment stays inside the plot and keeps its slope.
export function tangentReach(x0, v0, lim, low = -lim) {
  if (v0 === 0) return 0.35
  const room = v0 > 0 ? lim - x0 : x0 - low
  return Math.min(0.35, room / Math.abs(v0))
}
function oscillatorFigure(s) {
  const r = shmCoefficients(s.x0, s.v0, s.w)
  const first = s.reference && shmCoefficients(s.reference.x0, s.reference.v0, s.reference.w)
  const lim = Math.max(0.5, Math.ceil(Math.max(r.A, first?.A ?? 0) * 4) / 4)
  const b = box(320, 200, [0, 3], [-lim, lim])
  const reach = tangentReach(s.x0, s.v0, lim)
  const env = line(b.tx(0), b.ty(r.A), b.tx(3), b.ty(r.A), 'study-grid') + line(b.tx(0), b.ty(-r.A), b.tx(3), b.ty(-r.A), 'study-grid')
  const body = frame(b, [0, 1, 2, 3], [-lim, -lim / 2, 0, lim / 2, lim], 't (s)', 'x (m)') + env + curve(b, r.position, 0, 3, 'study-curve', 160) +
    (first ? curve(b, first.position, 0, 3, 'motion-first', 160) : '') +
    dot(b.tx(0), b.ty(b.clampY(s.x0)), 'study-new') + line(b.tx(0), b.ty(s.x0), b.tx(reach), b.ty(s.x0 + s.v0 * reach), 'study-tangent')
  const phase = r.A ? 'The phase is ' + number(r.phase) + ' rad, so x = ' + number(r.A) + ' cos(' + number(s.w) + 't ' +
    (r.phase < 0 ? '+ ' : '− ') + number(Math.abs(r.phase)) + ').' : 'The block stays at equilibrium. There is no defined phase.'
  const result = 'With x₀ = ' + number(s.x0) + ' m, v₀ = ' + number(s.v0) + ' m/s and ω = ' + number(s.w) + ' rad/s, a = x₀ = ' + number(r.a) +
    ' m and b = v₀/ω = ' + number(r.b) + ' m. The amplitude is √(a² + b²) = ' + number(r.A) + ' m. ' + phase
  const graph = svg(320, 200, result, body)
  if (!first) return { plot: graph, result,
    detail: '<p class="small">The two numbers x₀ and v₀ pick one curve from the family a cos ωt + b sin ωt.</p>' }

  const { to, axes } = statePlane(lim, lim, 'v₀ / ω (m)')
  const marked = axes + (r.A ? dot(140, 136, 'phase-orbit', 104 * r.A / lim) : '') +
    releaseMark(to, first) + line(...to(0, 0), ...to(r.a, r.b), 'study-rule') + dot(...to(r.a, r.b), 'plate-marker', 5)
  const key = 'The square and dashed curve show the first release at (' + number(first.a) + ', ' + number(first.b) + ') m with amplitude ' +
    number(first.A) + ' m. The dot marks the current release.'
  const reversed = s.v0 !== 0 && s.v0 === -s.reference.v0 && s.x0 === s.reference.x0 && s.w === s.reference.w
  const detail = reversed ? '<p class="small">Only b changes sign. The sine term reverses while the cosine stays fixed. The two motions trace each other backwards in time.</p>' : ''
  return { plot: plates(svg(280, 270, key, marked), graph), result: result + ' ' + key, detail }
}

// ---------- First-order ODE: linear drag, exact solution against Euler steps ------------------------
export const dragSteps = [3, 6, 12, 30]
export function dragModel(m, bCoef, n) {
  const g = 9.8, tau = m / bCoef, vt = g * tau, T = 3 * tau, dt = T / n
  const exact = t => vt * (1 - Math.exp(-t / tau))
  const points = [[0, 0]]
  for (let i = 0; i < n; i++) { const [t, v] = points.at(-1); points.push([t + dt, v + (g - v / tau) * dt]) }
  const eulerEnd = points.at(-1)[1]
  return { g, tau, vt, T, dt, exact, points, exactEnd: exact(T), eulerEnd, error: eulerEnd - exact(T) }
}
function dragFigure(s) {
  const r = dragModel(s.m, s.b, dragSteps[s.n]), b = box(320, 220, [0, r.T], [0, r.vt * 1.1])
  const body = frame(b, [0, r.T / 3, 2 * r.T / 3, r.T], [0, r.vt], 't (s)', 'v (m/s)') +
    line(b.tx(0), b.ty(r.vt), b.tx(r.T), b.ty(r.vt), 'study-grid') + curve(b, r.exact, 0, r.T) + path(r.points.map(([t, v]) => [b.tx(t), b.ty(v)]), 'study-rule') +
    r.points.map(([t, v]) => dot(b.tx(t), b.ty(v), 'study-dot', 2.5)).join('')
  return { plot: svg(320, 220, 'Falling with linear drag: exact curve and ' + dragSteps[s.n] + ' Euler steps; terminal speed ' + number(round(r.vt, 2)) + ' m/s', body),
    result: 'For m = ' + number(s.m) + ' kg and b = ' + number(s.b) + ' kg/s, the terminal speed is gτ = ' + number(round(r.vt, 2)) + ' m/s with τ = m/b = ' + number(round(r.tau, 2)) + ' s. At t = 3τ = ' + number(round(r.T, 2)) + ' s the exact speed is ' + number(round(r.exactEnd, 3)) +
      ' m/s and ' + dragSteps[s.n] + ' Euler steps give ' + number(round(r.eulerEnd, 3)) + ' m/s, an error of ' + number(round(r.error, 3)) + ' m/s.',
    detail: '<p class="small">The exact curve is v = gτ(1 − e^(−t/τ)), which reaches 95 % of the terminal speed at t = 3τ. For small steps at a fixed end time, doubling the step count roughly halves the Euler error.</p>' }
}

// ---------- Gradient: force from a potential in the plane ----------------------------------------
export const potential = (x, y) => 2 * x * x + x * y + y * y
export const gradU = (x, y) => [4 * x + y, x + 2 * y]
export function gradientModel(x, y) {
  const g = gradU(x, y), size = Math.hypot(...g), force = g.map(v => clean(-v)), toOrigin = Math.hypot(x, y)
  const angle = toOrigin === 0 || size === 0 ? null : Math.acos(Math.max(-1, Math.min(1, (force[0] * -x + force[1] * -y) / (size * toOrigin)))) * 180 / Math.PI
  return { g, size, force, angle, U: potential(x, y) }
}
// One scale for both arrows (the gradient and the force are equal and opposite), reduced where needed so both tips stay inside the plot.
export function arrowScale(x, y, g, edge = 3.3, base = 0.22) {
  let scale = base
  for (const [p, component] of [[x, g[0]], [y, g[1]]]) if (component !== 0) scale = Math.min(scale, (edge - Math.abs(p)) / Math.abs(component))
  return scale
}
function gradientFigure(s) {
  const r = gradientModel(s.x, s.y), b = box(280, 280, [-4.4, 4.4], [-4.4, 4.4], { l: 14, r: 14, t: 14, b: 14 })
  let body = line(b.tx(b.x0), b.ty(0), b.tx(b.x1), b.ty(0), 'study-grid') + line(b.tx(0), b.ty(b.y0), b.tx(0), b.ty(b.y1), 'study-grid')
  for (const c of [1, 3, 6, 10, 15]) {
    const pts = Array.from({ length: 121 }, (_, i) => { const a = 2 * Math.PI * i / 120, q = potential(Math.cos(a), Math.sin(a)), rad = Math.sqrt(c / q); return [b.tx(rad * Math.cos(a)), b.ty(rad * Math.sin(a))] })
    body += path(pts, 'study-leg')
  }
  const p = [b.tx(s.x), b.ty(s.y)], scale = arrowScale(s.x, s.y, r.g)
  body += line(p[0], p[1], b.tx(0), b.ty(0), 'study-grid') + arrow(p, [b.tx(s.x + scale * r.g[0]), b.ty(s.y + scale * r.g[1])], 'study-second') +
    arrow(p, [b.tx(s.x + scale * r.force[0]), b.ty(s.y + scale * r.force[1])], 'study-vector') + dot(p[0], p[1], 'study-new') + dot(b.tx(0), b.ty(0), 'study-dot', 3)
  const text = r.angle === null ? 'At the origin the gradient is zero: the minimum of U is an equilibrium.' :
    'The force points ' + number(round(r.angle, 1)) + '° away from the direction straight to the origin' + (r.angle < 0.5 ? ', along it.' : ', so it does not aim at the minimum.')
  return { plot: svg(280, 280, 'Level curves of U = 2x² + xy + y² with the gradient (dashed arrow) and force (solid arrow) at (' + number(s.x) + ', ' + number(s.y) + ')', body),
    result: 'At (' + number(s.x) + ', ' + number(s.y) + ') m, U = ' + number(round(r.U)) + ' J and ∇U = (4x + y, x + 2y) = (' + number(round(r.g[0])) + ', ' + number(round(r.g[1])) + ') N, with length ' + number(round(r.size)) + ' N. The force F = −∇U = (' + number(round(r.force[0])) + ', ' + number(round(r.force[1])) + ') N. ' + text,
    detail: '<p class="small">Both arrows use the same scale of ' + number(scale) + ' m of plot distance per newton. The gradient crosses each level curve at a right angle and points uphill. The force is its opposite.</p>' }
}

// ---------- Line integral: work along paths with a conservative or a swirling field --------------------
export const fields = [
  { name: '(2xy, x²), conservative', f: (x, y) => [2 * x * y, x * x], exact: () => 1 },
  { name: '(−y, x), swirling', f: (x, y) => [-y, x], exact: bend => -bend / 3 }
]
export const pathPoint = (bend, t) => [t, t + bend * (t - t * t)]
export const pathVelocity = (bend, t) => [1, 1 + bend * (1 - 2 * t)]
export function pathWork(field, bend, n = 400) {
  const h = 1 / n
  let total = 0
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * h, [x, y] = pathPoint(bend, t), [dx, dy] = pathVelocity(bend, t), [fx, fy] = fields[field].f(x, y)
    total += (fx * dx + fy * dy) * h
  }
  return { work: total, exact: fields[field].exact(bend) }
}
function pathFigure(s) {
  const r = pathWork(s.field, s.bend), line0 = pathWork(s.field, 0), b = box(280, 280, [-0.1, 1.3], [-0.1, 1.3], { l: 24, r: 14, t: 14, b: 24 })
  let body = line(b.tx(-0.1), b.ty(0), b.tx(1.3), b.ty(0), 'study-grid') + line(b.tx(0), b.ty(-0.1), b.tx(0), b.ty(1.3), 'study-grid') +
    path(Array.from({ length: 61 }, (_, i) => { const [x, y] = pathPoint(s.bend, i / 60); return [b.tx(x), b.ty(Math.max(-0.1, Math.min(1.3, y)))] }), 'study-curve')
  for (let i = 1; i <= 5; i++) {
    const t = i / 6, [x, y] = pathPoint(s.bend, t), [fx, fy] = fields[s.field].f(x, y), p = [b.tx(x), b.ty(y)]
    body += arrow(p, [b.tx(x + 0.18 * fx), b.ty(y + 0.18 * fy)], 'study-vector') + dot(p[0], p[1], 'study-dot', 2.5)
  }
  body += dot(b.tx(0), b.ty(0), 'study-new') + dot(b.tx(1), b.ty(1), 'study-new') + label(b.tx(0), 272, 'start') + label(b.tx(1), 20, 'end')
  const same = Math.abs(r.work - line0.work) < 1e-3
  return { plot: svg(280, 280, 'Path from (0, 0) to (1, 1) bending by ' + number(s.bend) + ' in the field ' + fields[s.field].name + ', with force arrows along it; work ' + number(round(r.work)) + ' J', body),
    result: 'In the field ' + fields[s.field].name + ' the work along this path is ' + number(round(r.work, 4)) + ' J (exact value ' + number(round(r.exact, 4)) + ' J). Along the straight line it is ' + number(round(line0.work, 4)) + ' J. ' +
      (s.bend === 0 ? 'This is the straight path itself, so there is nothing to compare yet: bend the path and watch whether the work changes.' :
        same ? 'The two agree on this bend. A field with a potential gives the same work on every path, but agreement on one bend does not prove there is a potential. Try other bends.' : 'They differ, so this field has no potential: one change of route is enough to show that the work depends on the route.'),
    detail: '<p class="small">The path is r(t) = (t, t + s(t − t²)) for t from 0 to 1. Each arrow shows the local force at a scale of 0.18 plot units per force unit.</p>' }
}

export const physicsCalculusFigures = {
  mpDerivative: { title: 'Compare the chain rule with a central difference', prompt: 'Slide t and shrink h. Before moving anything, predict the sign of dK/dt at t = 0.4 s, then check the dashed tangent and the solid chord.',
    controls: [slider('t', 'Time t (s)', 0, 1.5, 0.3, 0.05), choice('h', 'Half-width h of the central difference (s)', centralSteps.map(number), 2)],
    draw: derivativeFigure, key: 'The curve is the kinetic energy K(t). The dashed line has the slope from the chain-rule formula. The solid chord joins the two points used by the central difference.',
    places: { lesson: ['mp-calc-derivative-rules'], parts: ['chain-rule-in-physics'] } },
  mpRiemann: { title: 'Fill the area under a force pulse with midpoint strips', prompt: 'Start with 4 strips and predict the error when you use 16. Then compare the sum with the exact impulse from the fundamental theorem.',
    controls: [slider('n', 'Number of strips', 1, 40, 4)],
    draw: riemannFigure, key: 'Each shaded strip has the force at its midpoint as its height and one slice of time as its width. The curve is F(t).',
    places: { lesson: ['mp-calc-ftc-substitution'], parts: ['slices-and-sums'] } },
  mpTaylor: { title: 'See how far a Taylor polynomial of sin θ reaches', prompt: 'Predict the largest angle at which θ stays within 1 % of sin θ, then slide θ to find it. Add terms and see how the reach changes.',
    controls: [slider('theta', 'Angle θ (rad)', 0.05, 3, 1, 0.05), choice('order', 'Approximation', taylorOrders)],
    draw: taylorFigure, key: 'The solid curve is sin θ. The dashed curve is the chosen polynomial. The vertical line marks θ, and the dots mark the two values being compared.',
    places: { lesson: ['mp-calc-taylor'], parts: ['regime-and-error'] } },
  mpOscillator: { title: 'Build a motion from two initial conditions', prompt: 'Set x₀ and v₀ and predict the amplitude before reading it. Then change ω and see which of a and b moves.',
    controls: [slider('x0', 'Initial position x₀ (m)', -0.5, 0.5, 0.2, 0.05), slider('v0', 'Initial velocity v₀ (m/s)', -1.5, 1.5, 0.6, 0.1), slider('w', 'Angular frequency ω (rad/s)', 1, 6, 3, 0.5)],
    draw: oscillatorFigure, followUp: s => pushChallenge('v0', s.v0), transfer: pushTransfer,
    key: 'The curve is x(t) = a cos ωt + b sin ωt. The grey lines mark the amplitude. The short dashed segment at t = 0 has slope v₀.',
    places: { lesson: ['mp-calc-exp-trig'], parts: ['oscillator-solutions'] } },
  mpDrag: { title: 'Compare the exact drag solution with Euler steps', prompt: 'Predict the terminal speed for the values shown, then use more Euler steps and watch the error. Try a heavier mass.',
    controls: [slider('m', 'Mass m (kg)', 0.5, 5, 2, 0.5), slider('b', 'Drag coefficient b (kg/s)', 0.1, 2, 0.5, 0.1), choice('n', 'Euler steps over 3τ', dragSteps.map(String), 1)],
    draw: dragFigure, key: 'The solid curve is v = gτ(1 − e^(−t/τ)). The line of dots joins the Euler estimates. The faint horizontal line is the terminal speed gτ.',
    places: { lesson: ['mp-calc-first-order-ode'], parts: ['check-a-solution'] } },
  mpGradient: { title: 'Find the force from the gradient of a potential', prompt: 'Move the point and predict where the force will point before reading it. Find a point where the force does aim at the origin.',
    controls: [slider('x', 'x (m)', -2, 2, 1, 0.25), slider('y', 'y (m)', -2, 2, 1, 0.25)],
    draw: gradientFigure, key: 'The thin curves are lines of constant U. The dashed arrow is the gradient and the solid arrow is the force −∇U. The faint line runs from the point to the origin.',
    places: { lesson: ['mp-calc-gradient'], parts: ['gradient-and-force'] } },
  mpPath: { title: 'Compute work along bent paths', prompt: 'Predict whether bending the path changes the work in each field, then test both. Which field has a potential?',
    controls: [choice('field', 'Force field', fields.map(entry => entry.name)), slider('bend', 'Bend s of the path', -1.5, 1.5, 0, 0.25)],
    draw: pathFigure, key: 'The curve is the path from (0, 0) to (1, 1). The arrows are the force at five points along it. The bend s moves the middle of the path and keeps its ends fixed.',
    places: { lesson: ['mp-calc-line-integral'], parts: ['conservative-forces'] } }
}
