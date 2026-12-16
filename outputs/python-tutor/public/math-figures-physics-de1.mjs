// Interactive figures for Mathematics for Physics, tranche D1 (the first-order toolkit of the differential equations route).
// Each model is a pure exported function so the tests can check it against an independent calculation; each draw turns the
// model into SVG and a text equivalent. The plotting helpers are exported for the figures of tranche D2.
import { number, path, line, label, dot, svg, arrow } from './figure-kit.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
export const round = (n, places = 4) => Number(n.toFixed(places))

// A plotting box: maps data coordinates to screen coordinates and draws the frame.
export function box(w, h, [x0, x1], [y0, y1], pad = { l: 46, r: 12, t: 14, b: 30 }) {
  const tx = x => pad.l + (x - x0) * (w - pad.l - pad.r) / (x1 - x0)
  const ty = y => h - pad.b - (y - y0) * (h - pad.t - pad.b) / (y1 - y0)
  const clampY = y => Math.max(y0, Math.min(y1, y))
  return { w, h, x0, x1, y0, y1, tx, ty, clampY }
}
export function frame(b, xticks, yticks, xname, yname) {
  let body = line(b.tx(b.x0), b.ty(b.y0), b.tx(b.x1), b.ty(b.y0), 'study-axis') + line(b.tx(b.x0), b.ty(b.y0), b.tx(b.x0), b.ty(b.y1), 'study-axis')
  if (b.y0 < 0 && b.y1 > 0) body += line(b.tx(b.x0), b.ty(0), b.tx(b.x1), b.ty(0), 'study-grid')
  for (const x of xticks) body += line(b.tx(x), b.ty(b.y0), b.tx(x), b.ty(b.y0) + 4, 'study-axis') + label(b.tx(x), b.ty(b.y0) + 16, number(x), 'middle', 'study-tick')
  for (const y of yticks) body += line(b.tx(b.x0) - 4, b.ty(y), b.tx(b.x0), b.ty(y), 'study-axis') + label(b.tx(b.x0) - 7, b.ty(y) + 4, number(y), 'end', 'study-tick')
  return body + label(b.tx(b.x1), b.h - 4, xname, 'end', 'study-tick') + label(4, 11, yname, 'start', 'study-tick')
}
export const curve = (b, f, from, to, cls = 'study-curve', n = 80) =>
  path(Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * i / n; return [b.tx(x), b.ty(b.clampY(f(x)))] }), cls)

// ---------- Slope field of dv/dt = g − kv, with Euler's path and the exact curve -----------------------
export const fieldSteps = [0.25, 0.5, 1, 2]
export function slopeTrace(k, v0, h) {
  const g = 9.8, vt = g / k, T = 10, n = Math.round(T / h)
  const exact = t => vt + (v0 - vt) * Math.exp(-k * t)
  const points = [[0, v0]]
  for (let i = 0; i < n; i++) { const [t, v] = points.at(-1); points.push([t + h, v + (g - k * v) * h]) }
  const eulerEnd = points.at(-1)[1]
  return { g, k, vt, v0, h, n, T, exact, points, eulerEnd, exactEnd: exact(T), error: eulerEnd - exact(T), slopeAtStart: g - k * v0 }
}
function slopeFieldFigure(s) {
  const h = fieldSteps[s.h], r = slopeTrace(s.k, s.v0, h), b = box(320, 230, [0, 10], [0, 40])
  const px = (b.tx(10) - b.tx(0)) / 10, py = (b.ty(0) - b.ty(40)) / 40
  let ticks = ''
  for (let t = 0.5; t < 10; t += 1) for (let v = 2.5; v < 40; v += 5) {
    const m = (r.g - r.k * v) * py / px, norm = Math.hypot(1, m), len = 9
    ticks += line(b.tx(t) - len / norm, b.ty(v) + len * m / norm, b.tx(t) + len / norm, b.ty(v) - len * m / norm, 'study-grid')
  }
  const body = frame(b, [0, 2, 4, 6, 8, 10], [0, 10, 20, 30, 40], 't (s)', 'v (m/s)') + ticks + line(b.tx(0), b.ty(r.vt), b.tx(10), b.ty(r.vt), 'study-tangent') +
    curve(b, r.exact, 0, 10) + path(r.points.map(([t, v]) => [b.tx(t), b.ty(b.clampY(v))]), 'study-rule') +
    r.points.map(([t, v]) => dot(b.tx(t), b.ty(b.clampY(v)), 'study-dot', 2.5)).join('') + dot(b.tx(0), b.ty(b.clampY(s.v0)), 'study-new')
  const stable = s.k * h < 1
  return { plot: svg(320, 230, 'Slope field of dv/dt = 9.8 − ' + number(s.k) + 'v with the exact solution from v = ' + number(s.v0) + ' (solid) and Euler steps of ' + number(h) + ' s (dashed with dots)', body),
    result: 'With k = ' + number(s.k) + ' per second the terminal speed is g/k = ' + number(round(r.vt, 2)) + ' m/s, where the slope is 0 (dotted line). The slope at the start v = ' + number(s.v0) + ' is ' + number(round(r.slopeAtStart, 2)) + ' m/s². At t = 10 s the exact speed is ' +
      number(round(r.exactEnd, 3)) + ' m/s and the walk with ' + r.n + ' steps of ' + number(h) + ' s gives ' + number(round(r.eulerEnd, 3)) + ' m/s, a difference of ' + number(round(r.error, 3)) + ' m/s.' +
      (stable ? '' : ' The step is as long as the relaxation time or longer (kh = ' + number(round(s.k * h, 2)) + '), so the walk overshoots the equilibrium and alternates around it.'),
    detail: '<p class="small">The short grey segments are the field: each has the slope g − kv, the same in every column. The dashed walk follows them in steps; the solid curve is the exact solution. Every start is squeezed toward the dotted equilibrium.</p>' }
}

// ---------- Phase line of dx/dt = x − x³ + c: equilibria, stability and where a start ends ----------------
export const wellRate = (x, c) => x - x ** 3 + c
export function wellTrace(x0, c) {
  const roots = []
  const f = x => wellRate(x, c), n = 4400
  for (let i = 0; i < n; i++) {
    let a = -2.2 + 4.4 * i / n, bb = -2.2 + 4.4 * (i + 1) / n
    if (f(a) * f(bb) < 0 || (f(a) === 0 && (roots.length === 0 || Math.abs(roots.at(-1).x - a) > 1e-6))) {
      for (let j = 0; j < 60; j++) { const m = (a + bb) / 2; if (f(a) * f(m) <= 0) bb = m; else a = m }
      const x = (a + bb) / 2, slope = 1 - 3 * x * x
      roots.push({ x, slope, stable: slope < 0 })
    }
  }
  let x = x0
  const h = 0.01
  const step = y => { const k1 = f(y), k2 = f(y + h / 2 * k1), k3 = f(y + h / 2 * k2), k4 = f(y + h * k3); return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4) }
  for (let i = 0; i < 1500; i++) x = step(x)
  const attractors = roots.filter(r => r.stable)
  const end = attractors.length ? attractors.reduce((best, r) => Math.abs(r.x - x) < Math.abs(best.x - x) ? r : best) : null
  return { roots, finalX: x, end, startRate: f(x0) }
}
function phaseLineFigure(s) {
  const r = wellTrace(s.x0, s.c), b = box(320, 220, [-2, 2], [-2.5, 2.5])
  let body = frame(b, [-2, -1, 0, 1, 2], [-2, 0, 2], 'x', 'dx/dt') + curve(b, x => wellRate(x, s.c), -2, 2, 'study-curve', 120)
  for (const root of r.roots) body += dot(b.tx(root.x), b.ty(0), root.stable ? 'study-dot' : 'study-new', 5)
  const dir = r.startRate >= 0 ? 1 : -1
  body += dot(b.tx(s.x0), b.ty(b.clampY(r.startRate)), 'study-dot', 3) + arrow([b.tx(s.x0), b.ty(0) - 12], [b.tx(s.x0) + dir * 26, b.ty(0) - 12], 'study-vector')
  const list = r.roots.map(root => number(round(root.x, 3)) + (root.stable ? ' (stable, f′ = ' : ' (unstable, f′ = ') + number(round(root.slope, 3)) + ')').join('; ')
  return { plot: svg(320, 220, 'Phase line of dx/dt = x − x³ + ' + number(s.c) + ': the rate f(x) with its zeros marked, filled for stable and open for unstable, and the start at x = ' + number(s.x0), body),
    result: 'Equilibria (zeros of f): ' + list + '. Starting at x = ' + number(s.x0) + ' the rate is ' + number(round(r.startRate, 3)) + ', so x ' + (r.startRate > 0 ? 'rises' : r.startRate < 0 ? 'falls' : 'does not move') + '. After 15 time units it is at ' +
      number(round(r.finalX, 4)) + (r.end ? ', at the stable equilibrium ' + number(round(r.end.x, 3)) + '.' : '.') + (r.roots.length === 3 ? ' The unstable equilibrium between the wells is the watershed: starts on either side end in different wells.' : ''),
    detail: '<p class="small">Filled dots: stable equilibria, where f falls through 0 (f′ < 0). The open dot is unstable, where f rises through 0. The heavy arrow shows the direction of motion at the start. A tilt c ≠ 0 moves the watershed away from 0.</p>' }
}

// ---------- RC circuit driven by a ramp or a sinusoid ------------------------------------------------------
export function rcTrace(tau, kind, w) {
  if (kind === 0) {
    const drive = t => t, out = t => t - tau + tau * Math.exp(-t / tau)
    return { kind, tau, drive, out, lag: tau, gap: tau, amplitude: null, delay: null }
  }
  const wt = w * tau, den = 1 + wt * wt
  const drive = t => Math.sin(w * t), out = t => (Math.sin(w * t) - wt * Math.cos(w * t) + wt * Math.exp(-t / tau)) / den
  return { kind, tau, drive, out, amplitude: 1 / Math.sqrt(den), delay: Math.atan(wt) / w, lag: null, gap: null }
}
function rcFigure(s) {
  const r = rcTrace(s.tau, s.kind, s.w), ramp = s.kind === 0, b = ramp ? box(320, 220, [0, 12], [0, 12]) : box(320, 220, [0, 12], [-1.25, 1.25])
  const body = frame(b, [0, 3, 6, 9, 12], ramp ? [0, 4, 8, 12] : [-1, 0, 1], 't (s)', 'volts') + curve(b, r.drive, 0, 12, 'study-tangent', 200) + curve(b, r.out, 0, 12, 'study-curve', 200)
  return { plot: svg(320, 220, 'The drive (dashed) and the capacitor voltage (solid) of an RC circuit with τ = ' + number(s.tau) + ' s driven by ' + (ramp ? 'a ramp of 1 V/s' : 'a sinusoid of angular frequency ' + number(s.w) + ' rad/s'), body),
    result: ramp ? 'For the ramp V = t with τ = ' + number(s.tau) + ' s the output is v = t − τ + τe^(−t/τ). Once the transient is gone it equals V(t − τ): the output runs ' + number(s.tau) + ' s late, a constant gap of ' + number(s.tau) + ' V. At t = 12 s the gap V − v is ' + number(round(12 - r.out(12), 4)) + ' V.' :
      'For V = sin ωt with ωτ = ' + number(round(s.w * s.tau, 3)) + ' the steady output has amplitude 1/√(1 + ω²τ²) = ' + number(round(r.amplitude, 4)) + ' and is delayed by arctan(ωτ)/ω = ' + number(round(r.delay, 4)) + ' s, which is a phase lag of ' + number(round(Math.atan(s.w * s.tau) * 180 / Math.PI, 2)) + '°.',
    detail: '<p class="small">Dashed: the drive V(t). Solid: the capacitor voltage v(t), starting from 0. The start-up bump is the transient e^(−t/τ), which depends on v(0) and dies out after a few time constants. Slow drives (small ωτ) are followed; fast drives are averaged away.</p>' }
}

// ---------- The family of solutions of y′ = 2√|y| through the origin -----------------------------------------
export const branchValue = (c, t) => t > c ? (t - c) ** 2 : 0
export const lipschitzRatio = y => 2 / Math.sqrt(y)
function branchFigure(s) {
  const b = box(320, 220, [0, 3], [0, 9]), y = 10 ** -s.depth
  let body = frame(b, [0, 1, 2, 3], [0, 3, 6, 9], 't', 'y') + line(b.tx(0), b.ty(0), b.tx(3), b.ty(0), 'study-tangent') + curve(b, t => branchValue(0, t), 0, 3, 'study-rule')
  if (s.c > 0) body += curve(b, t => branchValue(s.c, t), 0, 3, 'study-curve', 120) + dot(b.tx(s.c), b.ty(0), 'study-new', 5)
  else body += curve(b, t => branchValue(0, t), 0, 3, 'study-curve', 120)
  body += dot(b.tx(0), b.ty(0), 'study-dot', 4)
  return { plot: svg(320, 220, 'Solutions of y′ = 2√|y| that start at y = 0: the resting solution, y = t², and the one that leaves at t = ' + number(s.c), body),
    result: 'All three curves start at y(0) = 0 and satisfy y′ = 2√|y|: y = 0 for all t, y = t² (dashed), and y = (t − ' + number(s.c) + ')² for t > ' + number(s.c) + ' (solid), which rests until t = ' + number(s.c) + ' and then leaves. At t = 3 they give 0, 9 and ' + number(round(branchValue(s.c, 3), 3)) + '. ' +
      'The Lipschitz ratio |f(y) − f(0)|/|y| = 2/√y at y = 10^(−' + s.depth + ') is ' + number(round(lipschitzRatio(y), 1)) + ', and it grows without bound as y → 0.',
    detail: '<p class="small">The model does not say when the solution leaves 0. Moving the slider changes the departure time and the curve still solves the equation, so the starting state cannot determine the future.</p>' }
}

// ---------- Euler, midpoint and RK4 on y′ = −λy ------------------------------------------------------------
export const methodNames = ['Euler', 'Midpoint', 'RK4']
export const stepCounts = [2, 4, 8, 16, 32]
export const stepFactor = (method, z) => method === 0 ? 1 - z : method === 1 ? 1 - z + z * z / 2 : 1 - z + z * z / 2 - z ** 3 / 6 + z ** 4 / 24
export function stepTrace(method, lambda, n) {
  const h = 2 / n, z = lambda * h, factor = stepFactor(method, z), exact = Math.exp(-2 * lambda)
  const points = Array.from({ length: n + 1 }, (_, i) => [i * h, factor ** i])
  const error = Math.abs(factor ** n - exact)
  const half = n > 2 ? Math.abs(stepFactor(method, lambda * 4 / n) ** (n / 2) - exact) : null
  return { method, lambda, n, h, z, factor, exact, points, end: factor ** n, error, ratio: half === null || error === 0 ? null : half / error, stable: Math.abs(factor) < 1 }
}
function stepFigure(s) {
  const n = stepCounts[s.n], r = stepTrace(s.method, s.lambda, n), b = box(320, 220, [0, 2], [-1.5, 1.5])
  const body = frame(b, [0, 0.5, 1, 1.5, 2], [-1, 0, 1], 't', 'y') + curve(b, t => Math.exp(-s.lambda * t), 0, 2, 'study-curve', 120) + path(r.points.map(([t, y]) => [b.tx(t), b.ty(b.clampY(y))]), 'study-rule') +
    r.points.map(([t, y]) => dot(b.tx(t), b.ty(b.clampY(y)), 'study-dot', 2.5)).join('')
  return { plot: svg(320, 220, methodNames[s.method] + ' with ' + n + ' steps on y′ = −' + number(s.lambda) + 'y from y(0) = 1, against the exact solution (solid)', body),
    result: methodNames[s.method] + ' multiplies y by ' + number(round(r.factor, 5)) + ' each step (λh = ' + number(round(r.z, 3)) + '). After ' + n + ' steps y(2) = ' + number(Number(r.end.toPrecision(4))) + ' against the exact ' + number(Number(r.exact.toPrecision(4))) + '.' +
      (r.stable ? (r.factor < 0 ? ' The factor is negative: the values shrink but alternate in sign, which the true solution never does.' : '') : ' The factor has size above 1, so the numbers grow although the true solution decays: the step is beyond the stability limit.') +
      (r.ratio !== null && r.stable ? ' Halving the step would multiply the error by ' + number(round(1 / r.ratio, 3)) + ' going from ' + n / 2 + ' to ' + n + ' steps (an error ratio of ' + number(round(r.ratio, 2)) + ').' : ''),
    detail: '<p class="small">Dots: the stepping method. Solid curve: e^(−λt). Values outside ±1.5 are clipped to the frame. A method of order p divides its error by about 2ᵖ when the number of steps doubles, as long as the step is inside the stability limit.</p>' }
}

export const de1Figures = {
  deSlopeField: { title: 'A slope field and a walk along it', prompt: 'Change the starting speed and the step length. Before moving the step slider, predict what a step as long as the relaxation time does to the walk.',
    controls: [slider('k', 'Drag rate k, per second', 0.2, 1, 0.5, 0.1), slider('v0', 'Starting speed, m/s', 0, 40, 0, 5), choice('h', 'Step length', fieldSteps.map(h => number(h) + ' s'), 1)],
    draw: slopeFieldFigure, key: 'The grey segments are the slope field, the same in every column. The dashed walk follows the segments; the solid curve is exact. The dotted line is the equilibrium g/k.',
    places: { lesson: ['de-slope-field'], parts: ['field-by-hand'] } },
  dePhaseLine: { title: 'The phase line of a bead in a double well', prompt: 'Move the start across the hilltop. Before moving it, predict at which value of the start the bead changes wells, and how a tilt c moves it.',
    controls: [slider('x0', 'Starting position x₀', -1.8, 1.8, 0.2, 0.1), slider('c', 'Tilt c', -0.3, 0.3, 0, 0.1)],
    draw: phaseLineFigure, key: 'The curve is the rate f(x) = x − x³ + c. Filled dots are stable equilibria and the open dot is unstable. The arrow shows the direction of motion at the start.',
    places: { lesson: ['de-equilibria'], parts: ['linearise-at-equilibrium'] } },
  deRcDrive: { title: 'An RC circuit follows a ramp late and filters a sinusoid', prompt: 'Change the time constant. Before moving the slider, predict the size of the constant gap between a ramp and the output, and what happens to the amplitude at high frequency.',
    controls: [slider('tau', 'Time constant τ, s', 0.5, 4, 2, 0.5), choice('kind', 'Drive', ['Ramp V = t', 'Sinusoid V = sin ωt'], 0), slider('w', 'Angular frequency ω (sinusoid), rad/s', 0.25, 4, 1, 0.25)],
    draw: rcFigure, key: 'Dashed: the drive. Solid: the capacitor voltage, starting from 0. For a ramp the output runs τ seconds late; for a sinusoid it has amplitude 1/√(1 + ω²τ²).',
    places: { lesson: ['de-integrating-factor'], parts: ['ramp-and-lag'] } },
  deBranching: { title: 'A model with many futures', prompt: 'Slide the departure time. Before moving it, predict whether the curve that leaves 0 later is still a solution.',
    controls: [slider('c', 'Departure time c, s', 0, 2.5, 1, 0.5), slider('depth', 'Test the ratio at y = 10⁻ⁿ, n =', 0, 8, 2, 1)],
    draw: branchFigure, key: 'All three curves start at 0 and solve y′ = 2√|y|. The ratio 2/√y that Lipschitz uniqueness needs bounded grows without limit near y = 0.',
    places: { lesson: ['de-uniqueness'], parts: ['non-unique-solutions'] } },
  deStepMethods: { title: 'Euler, midpoint and RK4 on a decay', prompt: 'Choose a method and double the steps. Before changing λ, predict the number of steps at which Euler stops oscillating in sign.',
    controls: [choice('method', 'Method', methodNames, 0), choice('n', 'Number of steps over 2 s', stepCounts.map(String), 2), slider('lambda', 'Decay rate λ, per second', 1, 30, 10, 1)],
    draw: stepFigure, key: 'Dots are the stepping method and the solid curve is e^(−λt). A method of order p divides its error by 2ᵖ when the steps double. Beyond the stability limit the dots grow.',
    places: { lesson: ['de-euler-rk4'], parts: ['order-of-a-method'] } }
}
