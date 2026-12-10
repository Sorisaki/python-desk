// Stages for the Oscillations and travelling waves chapter, built on calculus and linear algebra:
// simple harmonic motion is the real part of a rotating complex number (differentiating is a quarter turn);
// a spring with damping is the linear system Ẋ = AX whose eigenvalues decide spiral, critical or straight-line
// decay; and a string is N coupled beads, Mÿ = −Ky, whose eigenvectors (sampled sines) decouple the motion,
// so any start, a travelling pulse included, is a sum of modes found by orthogonal projection.
import { area, arrow, dot, fmt, mml, plot, poly, seg, signed, svg, text, ticks } from './physics-stage.mjs'
import { artDefs, crate, floor, wash } from './physics-art.mjs'

const halo = { cls: 'st-halo' }
const tau = 2 * Math.PI

// ---- Models --------------------------------------------------------------------------------------------
// The lesson's cart: +4 cm at t = 0, through zero moving left at 1 s, −4 cm at 2 s, period 4 s.
export const cycleLesson = { A: 4, T: 4, phase: 0 }
export function phasor({ A, T, phase }, t) {
  const omega = tau / T, angle = omega * t + phase * Math.PI / 180
  return { omega, angle, x: A * Math.cos(angle), y: A * Math.sin(angle), v: -A * omega * Math.sin(angle), a: -A * omega * omega * Math.cos(angle) }
}

// The lesson's spring: 0.50 kg on 50 N/m, so ω₀ = 10 rad/s and T = 2π/10 ≈ 0.63 s; released at rest from 4 or 8 cm.
export const springLesson = { m: 0.5, k: 50, b: 0, x0: 0.04 }
// Exact solution of m ẍ + b ẋ + k x = 0 from (x0, v0): X(t) = e^{At} X0, written by regime.
export function springModel({ m, k, b, x0, v0 = 0 }) {
  const w0 = Math.sqrt(k / m), gamma = b / (2 * m), disc = gamma * gamma - w0 * w0
  const A = [[0, 1], [-k / m, -b / m]]
  if (Math.abs(disc) < 1e-9 * w0 * w0) {
    const c = v0 + gamma * x0
    return { kind: 'critical', w0, gamma, A, lambdas: [[-gamma, 0], [-gamma, 0]], vectors: [[1, -gamma]],
      at: t => { const e = Math.exp(-gamma * t); return { x: e * (x0 + c * t), v: e * (v0 - gamma * c * t) } } }
  }
  if (disc < 0) {
    const wd = Math.sqrt(-disc), B = (v0 + gamma * x0) / wd
    return { kind: gamma > 0 ? 'under' : 'free', w0, gamma, wd, A, lambdas: [[-gamma, wd], [-gamma, -wd]], period: tau / wd,
      at: t => { const e = Math.exp(-gamma * t), c = Math.cos(wd * t), s = Math.sin(wd * t); return { x: e * (x0 * c + B * s), v: e * (v0 * c - (w0 * w0 * x0 + gamma * v0) / wd * s) } } }
  }
  const root = Math.sqrt(disc), l1 = -gamma + root, l2 = -gamma - root
  const c1 = (v0 - l2 * x0) / (l1 - l2), c2 = x0 - c1
  return { kind: 'over', w0, gamma, A, lambdas: [[l1, 0], [l2, 0]], vectors: [[1, l1], [1, l2]], coefficients: [c1, c2],
    at: t => { const e1 = Math.exp(l1 * t), e2 = Math.exp(l2 * t); return { x: c1 * e1 + c2 * e2, v: c1 * l1 * e1 + c2 * l2 * e2 } } }
}
export const criticalB = ({ m, k }) => 2 * Math.sqrt(k * m)
// Time window: at least 2 s, and at least three undamped periods for a soft spring set from Python.
export const springWindow = ({ m, k }) => Math.max(2, Math.ceil(3 * tau * Math.sqrt(Number(m) / Number(k))))

// A string of N equal beads, length L, wave speed v. Bead spacing a = L/(N+1) and ω₀ = v/a, so
// ÿ = −ω₀² K y with K = tridiag(−1, 2, −1). K's orthonormal eigenvectors are sampled sines and
// ω_k = 2ω₀ sin(kπ / 2(N+1)): the dispersion of the discrete string, ω ≈ v k_x for long waves.
export const stringLesson = { L: 12, v: 4, marker: 9, pulseAt: 3, width: 0.7, height: 1 }
export function beadString(N, { L, v } = stringLesson) {
  const a = L / (N + 1), w0 = v / a, norm = Math.sqrt(2 / (N + 1))
  const modes = Array.from({ length: N }, (_, i) => {
    const k = i + 1
    return { k, omega: 2 * w0 * Math.sin(k * Math.PI / (2 * (N + 1))), lambda: 4 * Math.sin(k * Math.PI / (2 * (N + 1))) ** 2,
      shape: Array.from({ length: N }, (_, j) => norm * Math.sin((j + 1) * k * Math.PI / (N + 1))) }
  })
  return { N, L, v, a, w0, modes, xs: Array.from({ length: N }, (_, j) => (j + 1) * a) }
}
const dotN = (p, q) => p.reduce((sum, value, i) => sum + value * q[i], 0)
export function startShape(chain, start, mode = 1, lesson = stringLesson) {
  const { N, xs, v } = chain
  if (start === 'one') return { y: xs.map((_, j) => j === 0 ? 1 : 0), u: xs.map(() => 0) }
  if (start === 'mode') { const shape = chain.modes[Math.min(N, Math.max(1, mode)) - 1].shape, peak = Math.max(...shape.map(Math.abs)); return { y: shape.map(s => s / peak), u: xs.map(() => 0) } }
  // A right-moving pulse: y = f(x), ẏ = −v f′(x).
  const f = x => lesson.height * Math.exp(-(((x - lesson.pulseAt) / lesson.width) ** 2))
  return { y: xs.map(f), u: xs.map(x => v * 2 * (x - lesson.pulseAt) / lesson.width ** 2 * f(x)) }
}
// Modal coordinates by orthogonal projection, then the exact motion: each mode is its own oscillator.
export function stringMotion(chain, start, mode) {
  const { y, u } = startShape(chain, start, mode)
  const c = chain.modes.map(m => dotN(m.shape, y)), d = chain.modes.map(m => dotN(m.shape, u))
  const q = t => chain.modes.map((m, i) => c[i] * Math.cos(m.omega * t) + d[i] / m.omega * Math.sin(m.omega * t))
  const at = t => { const coords = q(t); return chain.xs.map((_, j) => chain.modes.reduce((sum, m, i) => sum + coords[i] * m.shape[j], 0)) }
  return { y0: y, c, d, q, at }
}
export const markerIndex = (chain, x = stringLesson.marker) => Math.min(chain.N - 1, Math.max(0, Math.round(x / chain.a) - 1))

// ---- Small drawing helpers
// An equation row with break points: one row on a desktop (the breaks become spaces), one row per piece on a phone.
export const BR = Symbol('break')
export const line = (phone, ...parts) => {
  if (!phone) return [mml.row(...parts.map(part => part === BR ? mml.gap : part))]
  const pieces = [[]]
  for (const part of parts) part === BR ? pieces.push([]) : pieces.at(-1).push(part)
  return pieces.filter(piece => piece.length).map(piece => mml.row(...piece))
}
// Margins that make a plot's inner box square (plot() keeps 22 px above and 30 below the frame).
export const square = (w, h) => { const inner = h - 52, spare = Math.max(64, w - inner); return { left: spare / 2 + 14, right: spare / 2 - 14 } }
const springPath = (x0, x1, y, coils = 9, amp = 9) => {
  const lead = 12, step = (x1 - x0 - 2 * lead) / (coils * 2)
  let d = `M${x0.toFixed(1)},${y}H${(x0 + lead).toFixed(1)}`
  for (let i = 0; i < coils * 2; i++) d += `L${(x0 + lead + step * (i + 0.5)).toFixed(1)},${(y + (i % 2 ? amp : -amp)).toFixed(1)}`
  return `<path class="st-spring" d="${d}L${(x1 - lead).toFixed(1)},${y}H${x1.toFixed(1)}"/>`
}
export const matrixRows = rows => rows.map(row => row.map(value => mml.n(fmt(value, 2))))
const complex = ([re, im], digits = 2) => Math.abs(im) < 1e-9 ? fmt(re, digits) : `${Math.abs(re) < 1e-9 ? '' : fmt(re, digits) + ' '}${im < 0 ? '−' : Math.abs(re) < 1e-9 ? '' : '+'} ${fmt(Math.abs(im), digits)}i`.trim()

// ---- 1. A full cycle: a rotation seen edge-on ------------------------------------------------------------
const cycle = {
  id: 'physics-repeat-motion', title: 'A rotation seen edge-on', legend: ['position', 'velocity', 'acceleration'],
  initial: { ...cycleLesson, t: 0, _tab: 'phasor' },
  clock: state => ({ key: 't', min: 0, max: Number((2 * state.T).toFixed(2)), step: 0.05, unit: 's', label: 't (time)', speed: 1 }),
  normalize: state => ({ ...state, A: Number(state.A), T: Number(state.T), phase: Number(state.phase) }),
  controls: [
    { key: 'T', kind: 'range', label: 'Period T', min: 1, max: 8, step: 0.5, unit: ' s' },
    { key: 'A', kind: 'range', label: 'Amplitude A', min: 1, max: 6, step: 0.5, unit: ' cm' },
    { key: 'phase', kind: 'range', label: 'Phase φ', min: -180, max: 180, step: 15, unit: '°' }],
  steps: [
    { title: 'Predict the next two readings', text: 'The cart starts at +4 cm, passes zero moving left at 1 s and is back to its starting state at 4 s. Predict its [[position:displacement]] at 2 s and at 3 s before the trace appears.', set: { t: 1, _tab: 'phasor' } },
    { title: 'A cycle returns the whole state', text: 'At 1 s and at 3 s the cart is at zero, but moving opposite ways. In the plane of $(x, v/ω)$ those are opposite points of a circle. One cycle brings back the same point: position and [[velocity:velocity]] together.', set: { t: 3, _tab: 'phase', revealed: true } },
    { title: 'A rotation seen edge-on', text: 'Let $z = A e^(i(ωt + φ))$ turn steadily with angular frequency $ω = 2π/T$. Its shadow on the real axis, $Re z = A cos(ωt + φ)$, is the cart. One turn is one period.', set: { t: 0.6, _tab: 'phasor', revealed: true } },
    { title: 'Differentiating is a quarter turn', text: '$d/dt e^(iωt) = iω e^(iωt)$. Multiplying by $i$ turns the arrow 90° ahead, so the [[velocity:velocity]] phasor leads the position by a quarter cycle and is $ω$ times longer. That is why $v$ peaks as $x$ passes zero, and the [[acceleration:acceleration]], $i²ω² = −ω²$ times $x$, always points back.', set: { t: 1.4, _tab: 'phasor', revealed: true } },
    { title: 'Phase says where the clock starts', text: 'Change $φ$ and the whole trace slides along the time axis. A start at −4 cm moving right is $φ$ = 180°; a start at zero moving left is $φ$ = 90°. $A$, $ω$ and $φ$ are three numbers that fix every reading.', set: { t: 0, phase: 90, _tab: 'trace', revealed: true } }
  ],
  predict: {
    title: 'Predict the readings',
    prompt: 'Displacement of the lesson’s cart (cm):',
    when: state => state._step === 0,
    levels: () => [{ label: 'at 2 s', min: -6, max: 6, step: 0.5 }, { label: 'at 3 s', min: -6, max: 6, step: 0.5 }],
    verdict(state, [two, three]) {
      const at = s => phasor(state, s).x
      const right = Math.abs(two - at(2)) <= 0.5 && Math.abs(three - at(3)) <= 0.5
      return (right ? 'Right. ' : '') + `The cart reads ${fmt(at(2), 1)} cm at 2 s and ${fmt(at(3), 1)} cm at 3 s: half a cycle takes it to the far side, and at three quarters it crosses zero moving right.` +
        (Math.abs(two) < 0.5 && Math.abs(at(2)) > 1 ? ' A crossing at 1 s does not mean another crossing at 2 s; zero is crossed twice per cycle, at 1 s and 3 s.' : '')
    }
  },
  explain: {
    prompt: 'Why does the velocity of a simple harmonic oscillator peak when the displacement is zero?',
    expert: 'Write $x = Re(A e^(i(ωt + φ)))$. Differentiating multiplies the phasor by $iω$, a quarter turn ahead and $ω$ times longer, so $v = −Aω sin(ωt + φ)$. When the position phasor points straight up or down its shadow $x$ is zero, and then the velocity phasor lies along the real axis, so its shadow $v$ is as large as it can be.',
    ideas: [
      { text: 'Position is the shadow of a rotating arrow (phasor).', words: ['phasor', 'rotat', 'shadow', 'projection', 'circle', 'e^'] },
      { text: 'Differentiating multiplies by $iω$: a quarter turn ahead.', words: ['iω', 'quarter', '90', 'derivative', 'differentiat', 'leads'] },
      { text: 'So v is largest where x is zero, and zero at the turning points.', words: ['largest', 'maximum', 'max', 'turning'] }
    ]
  },
  python: {
    names: ['A', 'T', 'phase'],
    code: state => `from math import cos, pi, radians\n# Amplitude (cm), period (s), phase (degrees).\nA = ${state.A}\nT = ${state.T}\nphase = ${state.phase}\n\nomega = 2 * pi / T\nfor t in [0, 1, 2, 3, 4]:\n    print(t, round(A * cos(omega * t + radians(phase)), 2))`,
    read({ A, T, phase }) {
      if (![A, T, phase].every(Number.isFinite) || A < 1 || A > 6 || T < 1 || T > 8 || phase < -180 || phase > 180) return 'Keep A between 1 and 6 cm, T between 1 and 8 s and the phase between −180° and 180°.'
      return { A, T, phase, t: 0 }
    }
  },
  view(state, { w }) {
    const phone = w < 400, { A, T } = state
    const hide = this.predict.when(state) && !state.revealed
    // While predicting, the picture stops at 1 s so scrubbing the clock cannot give the answer away.
    const t = hide ? Math.min(state.t, 1) : state.t
    const now = phasor(state, t), omega = now.omega
    // Phasor: the complex plane, the rotating arrow, its shadow and the cart on a rail below.
    const h = phone ? 330 : 310, R = phone ? 92 : 100, cx = phone ? 180 : 200, cy = 128, s = R / 6
    let ph = seg(cx - R - 24, cy, cx + R + 24, cy, 'st-axis') + seg(cx, cy - R - 16, cx, cy + R + 8, 'st-axis') +
      text(cx + R + 26, cy + 4, 'Re', { cls: 'st-tick' }) + text(cx + 6, cy - R - 6, 'Im', { cls: 'st-tick' }) +
      `<circle class="st-guide" cx="${cx}" cy="${cy}" r="${(A * s).toFixed(1)}" fill="none"/>`
    const px = cx + now.x * s, py = cy - now.y * s
    ph += `<path class="st-arc" d="M${(cx + 18).toFixed(1)},${cy}A18,18 0 ${(now.angle % tau + tau) % tau > Math.PI ? 1 : 0},0 ${(cx + 18 * Math.cos(now.angle)).toFixed(1)},${(cy - 18 * Math.sin(now.angle)).toFixed(1)}"/>`
    ph += arrow(cx, cy, px, py, 'position', { width: 3 }) + text(px + (now.x >= 0 ? 8 : -8), py - 6, 'z', { anchor: now.x >= 0 ? 'start' : 'end', q: 'position', ...halo })
    // Velocity phasor iωz, drawn from the tip of z at a fixed scale (cm/s → px with ω folded in).
    const vs = s / Math.max(omega, 0.8)
    const vx = -now.y * omega * vs, vy = now.x * omega * vs
    ph += `<g class="st-faint">${arrow(px, py, px + vx, py - vy, 'velocity', { width: 2.5 })}</g>` + text(px + vx + 6, py - vy, 'iωz', { q: 'velocity', ...halo })
    ph += `<g class="st-dashed">${seg(px, py, px, cy + R + 30, 'st-guide')}</g>`
    const rail = cy + R + 40
    ph += seg(cx - 6.5 * s, rail, cx + 6.5 * s, rail, 'st-rail') + ticks(-6, 6, 2).map(v => seg(cx + v * s, rail - 3, cx + v * s, rail + 3, 'st-axis') + text(cx + v * s, rail + 16, fmt(v), { anchor: 'middle', cls: 'st-tick' })).join('')
    ph += `<rect class="art-cart-a" x="${(px - 13).toFixed(1)}" y="${rail - 20}" width="26" height="16" rx="3"/>`
    ph += arrow(px, rail - 26, px + now.v * s * 0.35, rail - 26, 'velocity', { width: 2.5 })
    ph += text(phone ? 10 : w - 14, phone ? 24 : 42, `x = ${hide ? '?' : signed(now.x, 2)} cm`, { anchor: phone ? 'start' : 'end', q: 'position', cls: 'st-strong' }) +
      text(phone ? 10 : w - 14, phone ? 44 : 62, `v = ${hide ? '?' : signed(now.v, 2)} cm/s`, { anchor: phone ? 'start' : 'end', q: 'velocity' }) +
      text(phone ? 10 : w - 14, phone ? 64 : 82, `ωt + φ = ${fmt(((now.angle * 180 / Math.PI) % 360 + 360) % 360, 0)}°`, { anchor: phone ? 'start' : 'end', cls: 'st-tick' })

    // Trace: x(t) and v(t)/ω over two periods; the period bracket joins two matching states.
    const end = 2 * T, G = plot({ w, h: 190, x: [0, end], y: [-6.5, 6.5], xTicks: ticks(0, end, end > 8 ? 2 : 1), yTicks: ticks(-6, 6, 3), xLabel: 't (s)', yLabel: 'x (cm)' })
    let trace = G.frame
    if (hide) trace += poly(ticks(0, Math.min(t, 1), 0.02).map(s2 => [G.X(s2), G.Y(phasor(state, s2).x)]), 'st-line q-position') + text(G.X(end * 0.6), G.Y(3), 'Predict 2 s and 3 s first', { anchor: 'middle', cls: 'st-tick' })
    else {
      trace += poly(ticks(0, end, end / 240).map(s2 => [G.X(s2), G.Y(phasor(state, s2).v / omega)]), 'st-line q-velocity st-thin st-faint')
      trace += poly(ticks(0, end, end / 240).map(s2 => [G.X(s2), G.Y(phasor(state, s2).x)]), 'st-line q-position')
      const t0 = Math.min(t, T)
      trace += seg(G.X(t0), G.Y(5.8), G.X(t0 + T), G.Y(5.8), 'st-line q-time st-thin') + text(G.X(t0 + T / 2), G.Y(5.8) - 5, 'T = ' + fmt(T) + ' s', { anchor: 'middle', cls: 'st-tick' }) +
        dot(G.X(t0), G.Y(phasor(state, t0).x), 'st-fill q-neutral', 3) + dot(G.X(t0 + T), G.Y(phasor(state, t0 + T).x), 'st-fill q-neutral', 3)
      trace += text(G.X(end) - 4, G.Y(-5.6), 'faint: v/ω', { anchor: 'end', q: 'velocity', cls: 'st-tick' })
    }
    trace += dot(G.X(t), G.Y(now.x), 'st-fill q-position') + G.cursor(t)

    // Phase plane: (x, v/ω) runs round a circle clockwise; a full cycle returns to the same point.
    const P = plot({ w, h: 240, x: [-7, 7], y: [-7, 7], xTicks: ticks(-6, 6, 3), yTicks: ticks(-6, 6, 3), xLabel: 'x (cm)', yLabel: 'v/ω (cm)', ...square(w, 240) })
    let phase = P.frame + `<ellipse class="st-guide" cx="${P.X(0).toFixed(1)}" cy="${P.Y(0).toFixed(1)}" rx="${(P.X(A) - P.X(0)).toFixed(1)}" ry="${(P.Y(0) - P.Y(A)).toFixed(1)}" fill="none"/>`
    if (!hide) {
      const trail = ticks(0, t, Math.max(t / 120, 0.01)).map(s2 => { const q = phasor(state, s2); return [P.X(q.x), P.Y(q.v / omega)] })
      if (trail.length > 1) phase += poly(trail, 'st-line q-position')
      for (const s2 of [1, 3].filter(v => v <= end)) { const q = phasor(state, s2); phase += dot(P.X(q.x), P.Y(q.v / omega), 'st-fill q-neutral', 3) + text(P.X(q.x) + 8, P.Y(q.v / omega) + (q.v < 0 ? 14 : -6), fmt(s2) + ' s', { cls: 'st-tick st-halo' }) }
    }
    phase += dot(P.X(now.x), P.Y(now.v / omega), 'st-fill q-velocity', 5)

    const rows = [
      ...line(phone, mml.v('x', 'position'), mml.paren(mml.v('t')), mml.o('='), mml.v('A'), mml.up('cos'), mml.paren(mml.row(mml.v('ω'), mml.v('t'), mml.o('+'), mml.v('φ'))), BR, mml.o('='),
        mml.up('Re'), mml.paren(mml.row(mml.v('A'), mml.sup(mml.v('e'), mml.row(mml.v('i'), mml.paren(mml.row(mml.v('ω'), mml.v('t'), mml.o('+'), mml.v('φ'))))))), mml.o('='), mml.n(hide ? '?' : signed(now.x, 2), 'position'), mml.u('cm')),
      ...line(phone, mml.v('ω'), mml.o('='), mml.frac(mml.row(mml.n(2), mml.v('π')), mml.v('T')), mml.o('='), mml.n(fmt(omega, 3)), mml.u('rad/s'), BR, mml.v('f'), mml.o('='), mml.frac(mml.n(1), mml.v('T')), mml.o('='), mml.n(fmt(1 / T, 3)), mml.u('Hz')),
      ...line(phone, mml.frac(mml.row(mml.d(mml.v('z'))), mml.row(mml.d(mml.v('t')))), mml.o('='), mml.v('i'), mml.v('ω'), mml.v('z'), BR, mml.v('v', 'velocity'), mml.o('='), mml.o('−'), mml.v('A'), mml.v('ω'), mml.up('sin'), mml.paren(mml.row(mml.v('ω'), mml.v('t'), mml.o('+'), mml.v('φ'))), mml.o('='), mml.n(hide ? '?' : signed(now.v, 2), 'velocity'), mml.u('cm/s')),
      ...line(phone, mml.dot(mml.v('x', 'acceleration'), 2), mml.o('='), mml.sup(mml.paren(mml.row(mml.v('i'), mml.v('ω'))), mml.n(2)), mml.v('x', 'position'), mml.o('='), mml.o('−'), mml.sup(mml.v('ω'), mml.n(2)), mml.v('x', 'position'), mml.o('='), mml.n(hide ? '?' : signed(now.a, 2), 'acceleration'), mml.u('cm/s²'))
    ]
    const summary = `Period ${fmt(T)} s, amplitude ${fmt(A)} cm, phase ${fmt(state.phase)}°. At ${fmt(t)} s the cart is ` +
      (hide ? 'at a displacement you are predicting.' : `at ${signed(now.x, 2)} cm moving ${Math.abs(now.v) < 0.01 ? 'neither way (a turning point)' : now.v > 0 ? 'right' : 'left'} at ${fmt(Math.abs(now.v), 2)} cm/s; the phasor has turned ${fmt(((now.angle * 180 / Math.PI) % 360 + 360) % 360, 0)}°.`)
    return {
      panels: [
        { id: 'phasor', label: 'Phasor', svg: svg(w, h, 'A rotating arrow in the complex plane whose shadow on the real axis is the cart. ' + summary, ph) },
        { id: 'trace', label: 'Trace', svg: svg(w, 190, hide ? 'Displacement against time, hidden after 1 s until you predict.' : `Displacement against time over two periods of ${fmt(T)} s, with v/ω faint.`, trace) },
        { id: 'phase', label: 'Phase plane', svg: svg(w, 240, `The state (x, v/ω) runs round a circle of radius ${fmt(A)} cm; a cycle returns to the same point.`, phase) }
      ], equation: mml.math(...rows), summary
    }
  }
}

// ---- 2. The spring: a linear system and its eigenvalues ------------------------------------------------------
const spring = {
  id: 'physics-spring-motion', title: 'The spring as a flow in phase space', legend: ['position', 'velocity', 'force', 'acceleration'],
  initial: { ...springLesson, t: 0, _tab: 'scene' },
  clock: state => ({ key: 't', min: 0, max: springWindow(state), step: 0.01, unit: 's', label: 't (time since release)', speed: 0.5 }),
  normalize: state => ({ ...state, m: Number(state.m), k: Number(state.k), b: Number(state.b), x0: Number(state.x0) }),
  controls: [
    { key: 'm', kind: 'select', label: 'Mass', options: [['0.5', '0.50 kg (lesson)'], ['2', '2.0 kg (four times)']] },
    { key: 'x0', kind: 'select', label: 'Release from', options: [['0.04', '4 cm'], ['0.08', '8 cm']] },
    { key: 'b', kind: 'range', label: 'Damping b', min: 0, max: 30, step: 0.5, unit: ' kg/s' }],
  steps: [
    { title: 'The pull grows with the stretch', text: 'Hooke’s law $F = −kx$: twice the stretch, twice the [[force:pull]] back toward equilibrium. Released at +4 cm, the cart starts at rest with its largest [[acceleration:acceleration]], $−k/m x$ = −4 m/s².', set: { t: 0, b: 0, _tab: 'scene' } },
    { title: 'Two coordinates, one linear map', text: 'Track the state $X = (x, v)$. Then $Ẋ = AX$ with $A = [[0, 1], [−k/m, 0]]$: the arrows show $AX$ at each point. Scale $v$ by $ω₀$ and every arrow is a quarter turn of $X$, so the state goes round a circle: a level set of $½kx² + ½mv²$.', set: { t: 0.2, b: 0, _tab: 'phase' } },
    { title: 'Eigenvalues ±iω₀ fix the period', text: '$det(A − λI) = λ² + k/m = 0$ gives $λ = ±i√(k/m)$. The motion is $e^(At) X₀$, a rotation at $ω₀$ = 10 rad/s. Because the system is linear, doubling $X₀$ doubles $X(t)$ at every time. Predict the periods before they are shown.', set: { t: 0.63, b: 0, _tab: 'phase' } },
    { title: 'Damping moves the eigenvalues left', text: 'Add $bẋ$ and $A$ gains $−b/m$ in its corner: $λ = −γ ± iω_d$ with $γ = b/(2m)$. The real part shrinks every turn by $e^(−γT)$, so the circle becomes a spiral and the trace sits inside an exponential envelope.', set: { t: 1.2, b: 2, _tab: 'eigen', revealed: true } },
    { title: 'Critical: the eigenvalues meet', text: 'At $b = 2√(km)$ = 10 kg/s the two eigenvalues collide on the real axis at $−ω₀$. The cart returns as fast as it can without overshooting: the design target for a door closer or a car’s suspension.', set: { t: 1, b: 10, _tab: 'eigen', revealed: true } },
    { title: 'Overdamped: two straight-line solutions', text: 'Past critical, both eigenvalues are real and $A$ has two real eigenvectors $(1, λ_±)$. Start on either line and the state slides straight to the origin along it. Every other start is a mix, and the slow eigenvector wins in the end.', set: { t: 0.6, b: 25, _tab: 'phase', revealed: true } }
  ],
  predict: {
    title: 'Predict the periods',
    prompt: 'Undamped spring, $k$ = 50 N/m. Period (s) for:',
    when: state => state._step === 2,
    // The Python model accepts k from 5 N/m, so the range covers the slowest answer for the active k.
    levels: state => {
      const top = Math.max(2, Math.ceil(tau * Math.sqrt(2 / state.k) * 1.25 * 2) / 2)
      return ['0.50 kg from 4 cm', '0.50 kg from 8 cm', '2.0 kg from 4 cm'].map(label => ({ label, min: 0, max: top, step: 0.01 }))
    },
    verdict(state, guesses) {
      const k = state.k, actual = [0.5, 0.5, 2].map(m => tau * Math.sqrt(m / k))
      const close = guesses.every((guess, i) => Math.abs(guess - actual[i]) <= 0.04)
      const amplitudeMistake = Math.abs(guesses[1] - 2 * guesses[0]) < 0.03 && guesses[0] > 0
      return (close ? 'All three right. ' : '') + `T = 2π√(m/k): ${actual.map(value => fmt(value, 2) + ' s').join(', ')}. ` +
        (amplitudeMistake ? 'Doubling the release doubles the force at every matching point, so the cart covers twice the distance in the same time: the period does not change. ' : '') +
        'Four times the mass halves ω₀ and doubles the period; the amplitude never enters the eigenvalues.'
    }
  },
  explain: {
    prompt: 'Why does the period of an ideal spring not depend on how far you pull it?',
    expert: 'The equation $mẍ = −kx$ is linear: if $x(t)$ is a motion, so is $2x(t)$. Released from twice as far, the cart follows twice the curve on the same clock. In matrix form the motion is $e^(At) X₀$, and $A$’s eigenvalues $±i√(k/m)$ set the period $2π√(m/k)$ without any reference to $X₀$. It holds only while the spring obeys Hooke’s law.',
    ideas: [
      { text: 'The equation is linear, so scaling a solution gives a solution.', words: ['linear', 'scal', 'twice', 'double', 'proportional'] },
      { text: 'Force (and acceleration) doubles with the displacement.', words: ['force doubles', 'acceleration doubles', 'proportional', 'hooke', '−kx', '-kx'] },
      { text: 'The period comes from $√(k/m)$, the eigenvalues, not from the amplitude.', words: ['√(k/m)', 'k/m', 'eigen', 'omega', 'ω'] },
      { text: 'It fails if the spring stops obeying Hooke’s law.', words: ['hooke', 'too far', 'nonlinear', 'limit', 'elastic'] }
    ]
  },
  python: {
    names: ['m', 'k', 'b'],
    code: state => `from math import sqrt, pi\n# Mass (kg), spring constant (N/m), damping (kg/s).\nm = ${state.m}\nk = ${state.k}\nb = ${state.b}\n\nw0 = sqrt(k / m)\ngamma = b / (2 * m)\nif gamma < w0:\n    wd = sqrt(w0**2 - gamma**2)\n    print("eigenvalues", -gamma, "±", round(wd, 3), "i; period", round(2 * pi / wd, 3), "s")\nelse:\n    r = sqrt(gamma**2 - w0**2)\n    print("real eigenvalues", round(-gamma + r, 3), round(-gamma - r, 3))`,
    read({ m, k, b }) {
      if (![m, k, b].every(Number.isFinite) || m < 0.1 || m > 5 || k < 5 || k > 500 || b < 0 || b > 60) return 'Keep m between 0.1 and 5 kg, k between 5 and 500 N/m and b between 0 and 60 kg/s.'
      return { m, k, b, t: 0 }
    }
  },
  view(state, { w }) {
    const phone = w < 400, hide = this.predict.when(state) && !state.revealed
    const model = springModel(state), now = model.at(state.t), { m, k, b, x0 } = state, w0 = model.w0
    const F = -k * now.x - b * now.v, cm = 100

    // Scene: wall, spring, crate on a floor; force and velocity arrows; a ruler in cm.
    const h = 200, ground = 150, wall = 22, eq = phone ? 190 : 270, pxPerCm = phone ? 9 : 12, size = 54
    const bx = eq + now.x * cm * pxPerCm
    let scene = wash('spring', w, h) + artDefs('spring') + floor('spring', 0, w, ground, 26) + `<rect class="art-wall" x="4" y="40" width="${wall - 4}" height="${ground - 40}" rx="2"/>`
    scene += springPath(wall, bx - size / 2, ground - size / 2) + crate('spring', bx - size / 2, ground - size, size)
    scene += seg(eq, ground + 6, eq, ground + 20, 'st-axis') + text(eq, ground + 34, 'equilibrium', { anchor: 'middle', cls: 'st-tick' })
    for (const c of [-8, -4, 4, 8]) if (eq + c * pxPerCm > wall + 20 && eq + c * pxPerCm < w - 10) scene += seg(eq + c * pxPerCm, ground + 8, eq + c * pxPerCm, ground + 14, 'st-axis') + text(eq + c * pxPerCm, ground + 34, signed(c, 0), { anchor: 'middle', cls: 'st-tick' })
    const fk = phone ? 14 : 18
    if (Math.abs(F * fk) > 14) scene += arrow(bx, ground - size - 14, bx + F * fk, ground - size - 14, 'force', { width: 3 }) + text(bx + F * fk + (F > 0 ? 6 : -6), ground - size - 10, 'F = ' + signed(F, 2) + ' N', { anchor: F > 0 ? 'start' : 'end', q: 'force', ...halo })
    else if (Math.abs(F) > 0.005) scene += text(bx, ground - size - 10, 'F = ' + signed(F, 2) + ' N', { anchor: 'middle', q: 'force', ...halo })
    if (Math.abs(now.v) > 0.005) scene += arrow(bx, ground - size / 2, bx + now.v * (phone ? 90 : 120), ground - size / 2, 'velocity', { width: 3 })
    scene += text(phone ? 30 : w - 14, phone ? 22 : 40, `x = ${signed(now.x * cm, 2)} cm   v = ${signed(now.v, 2)} m/s`, { anchor: phone ? 'start' : 'end', q: 'position', cls: 'st-halo' })

    // Phase plane in (x, v/ω₀), both in cm: the field AX, the trajectory, and the eigenvector lines when real.
    const lim = 9, P = plot({ w, h: 260, x: [-lim, lim], y: [-lim, lim], xTicks: ticks(-8, 8, 4), yTicks: ticks(-8, 8, 4), xLabel: 'x (cm)', yLabel: 'v/ω₀ (cm)', ...square(w, 260) })
    let phase = P.frame
    for (const gx of ticks(-8, 8, 2)) for (const gy of ticks(-8, 8, 2)) {
      if (!gx && !gy) continue
      // AX in scaled coordinates: (ẋ, v̇/ω₀) = (ω₀ y, −ω₀ x − (b/m) y) with y = v/ω₀.
      const dx = w0 * gy, dy = -w0 * gx - b / m * gy, n = Math.hypot(dx, dy), L = 9
      phase += arrow(P.X(gx), P.Y(gy), P.X(gx) + dx / n * L, P.Y(gy) - dy / n * L, 'neutral', { head: 4, width: 1 })
    }
    phase = `<g class="st-faint">${phase}</g>`
    if (model.vectors) for (const [a, c] of model.vectors) {
      const ys = c / w0, n = Math.hypot(a, ys), d = lim / Math.max(Math.abs(a / n), Math.abs(ys / n))
      phase += seg(P.X(-a / n * d), P.Y(-ys / n * d), P.X(a / n * d), P.Y(ys / n * d), 'st-line q-acceleration')
      phase += text(P.X(a / n * lim * 0.8) + 6, P.Y(ys / n * lim * 0.8), 'λ = ' + fmt(c, 1), { q: 'acceleration', cls: 'st-tick st-halo' })
    }
    const trail = ticks(0, state.t, Math.max(state.t / 200, 0.004)).map(s => { const q = model.at(s); return [P.X(q.x * cm), P.Y(q.v / w0 * cm)] })
    if (trail.length > 1) phase += poly(trail, 'st-line q-position')
    phase += dot(P.X(now.x * cm), P.Y(now.v / w0 * cm), 'st-fill q-velocity', 5)

    // Trace with the e^{−γt} envelope.
    const T2 = springWindow(state), G = plot({ w, h: 180, x: [0, T2], y: [-9, 9], xTicks: ticks(0, T2, T2 > 4 ? 1 : 0.5), yTicks: ticks(-8, 8, 4), xLabel: 't (s)', yLabel: 'x (cm)' })
    let trace = G.frame
    if (model.gamma > 0 && model.kind === 'under') {
      const amp = Math.hypot(x0, x0 * model.gamma / model.wd) * cm
      for (const sign of [1, -1]) trace += poly(ticks(0, T2, 0.02).map(s => [G.X(s), G.Y(sign * amp * Math.exp(-model.gamma * s))]), 'st-guide')
    }
    trace += poly(ticks(0, T2, T2 / 300).map(s => [G.X(s), G.Y(model.at(s).x * cm)]), 'st-line q-position') + dot(G.X(state.t), G.Y(now.x * cm), 'st-fill q-position') + G.cursor(state.t)
    if (model.period && !hide) trace += text(G.X(T2) - 4, 46, 'T = ' + fmt(model.period, 3) + ' s', { anchor: 'end', cls: 'st-tick' })

    // Eigenvalue plane: as b grows the pair slides round a circle of radius ω₀, meets at −ω₀, then splits on the axis.
    // Equal scales on both axes, so the undamped-to-critical path is visibly a circle of radius ω₀.
    const reach = Math.max(14, Math.ceil(1.4 * w0 / 2) * 2), lo = -2.6 * reach, ex = [lo, reach * 0.4], ey = [-reach, reach]
    const unit = Math.min((w - 64) / (ex[1] - ex[0]), 168 / (ey[1] - ey[0])), side = (w - unit * (ex[1] - ex[0])) / 2
    const E = plot({ w, h: 220, x: ex, y: ey, xTicks: ticks(Math.ceil(lo / 10) * 10, 0, 10), yTicks: ticks(-Math.floor(reach / 10) * 10, Math.floor(reach / 10) * 10, 10), xLabel: 'Re λ (1/s)', yLabel: 'Im λ (1/s)', left: side + 18, right: side - 18 })
    let eig = E.frame + seg(E.X(0), E.Y(ey[0]), E.X(0), E.Y(ey[1]), 'st-axis')
    const locus = ticks(0, 80, 0.25).map(bb => springModel({ ...state, b: bb })).filter(q => q.lambdas[1][0] >= lo)
    eig += poly(locus.map(q => [E.X(q.lambdas[0][0]), E.Y(q.lambdas[0][1])]), 'st-guide') + poly(locus.map(q => [E.X(q.lambdas[1][0]), E.Y(q.lambdas[1][1])]), 'st-guide')
    if (!hide) for (const [re, im] of model.lambdas) {
      eig += dot(E.X(Math.max(lo, re)), E.Y(im), 'st-fill q-acceleration', 5.5)
      if (re < lo) eig += text(E.X(lo) + 8, E.Y(im) - 8, '← ' + fmt(re, 1), { q: 'acceleration', cls: 'st-tick st-halo' })
    }
    eig += text(E.X(lo) + 2, 34, { free: 'undamped: ±iω₀', under: 'underdamped: spiral', critical: 'critical: repeated root', over: 'overdamped: two real roots' }[model.kind], { q: 'acceleration', cls: 'st-strong' })

    const lam = model.lambdas.map(z => complex(z, 2))
    const rows = [
      ...line(phone, mml.v('m'), mml.dot(mml.v('x', 'position'), 2), mml.o('+'), mml.v('b'), mml.dot(mml.v('x', 'position')), mml.o('+'), mml.v('k'), mml.v('x', 'position'), mml.o('='), mml.n(0), BR,
        mml.frac(mml.row(mml.d(mml.v('X'))), mml.row(mml.d(mml.v('t')))), mml.o('='), mml.v('A'), mml.v('X'), mml.o('='), mml.matrix(matrixRows(model.A)), mml.col([mml.v('x', 'position'), mml.v('v', 'velocity')])),
      ...line(phone, mml.up('det'), mml.paren(mml.row(mml.v('A'), mml.o('−'), mml.v('λ'), mml.v('I'))), mml.o('='), mml.sup(mml.v('λ'), mml.n(2)), mml.o('+'), mml.frac(mml.v('b'), mml.v('m')), mml.v('λ'), mml.o('+'), mml.frac(mml.v('k'), mml.v('m')), mml.o('='), mml.n(0), BR,
        mml.v('λ', 'acceleration'), mml.o('='), mml.n(hide ? '?' : lam[0], 'acceleration'), ...(lam[1] !== lam[0] && !hide ? [mml.t(', '), mml.n(lam[1], 'acceleration')] : [])),
      ...line(phone, mml.v('X'), mml.paren(mml.v('t')), mml.o('='), mml.sup(mml.v('e'), mml.row(mml.v('A'), mml.v('t'))), mml.sub(mml.v('X'), mml.n(0)), BR,
        ...(model.period ? [mml.v('T'), mml.o('='), mml.frac(mml.row(mml.n(2), mml.v('π')), mml.sub(mml.v('ω'), mml.v('d'))), mml.o('='), mml.n(hide ? '?' : fmt(model.period, 3)), mml.u('s')]
          : [mml.t(model.kind === 'critical' ? 'no oscillation: fastest return without overshoot' : 'no oscillation: two decaying exponentials')]))
    ]
    const summary = `${fmt(m, 2)} kg on ${fmt(k)} N/m with damping ${fmt(b, 1)} kg/s, released from ${fmt(x0 * cm)} cm. At ${fmt(state.t)} s: x = ${signed(now.x * cm, 2)} cm, v = ${signed(now.v, 2)} m/s, force ${signed(F, 2)} N. ` +
      (hide ? 'The period is hidden until you predict.' : { free: () => `Eigenvalues ±${fmt(model.wd, 2)}i: period ${fmt(model.period, 3)} s.`, under: () => `Eigenvalues ${lam[0]} and ${lam[1]}: a decaying spiral, period ${fmt(model.period, 3)} s.`, critical: () => `A repeated eigenvalue ${lam[0]}: critical damping.`, over: () => `Real eigenvalues ${lam[0]} and ${lam[1]}: overdamped.` }[model.kind]())
    return {
      panels: [
        { id: 'scene', label: 'The cart', svg: svg(w, h, 'A cart on a spring attached to a wall. ' + summary, scene) },
        { id: 'phase', label: 'Phase plane', svg: svg(w, 260, 'Phase plane of x and v/ω₀ with the arrows of AX and the path so far. ' + summary, phase) },
        { id: 'trace', label: 'Trace', svg: svg(w, 180, 'Displacement against time' + (model.kind === 'under' ? ' inside its exponential envelope.' : '.'), trace) },
        { id: 'eigen', label: 'Eigenvalues', svg: svg(w, 220, 'The eigenvalues of A in the complex plane, with the path they follow as damping grows.', eig) }
      ], equation: mml.math(...rows), summary
    }
  }
}

// The clock and trace cover a pulse's trip to the far end and back at the active wave speed (6 s at 4 m/s).
const stringHorizon = state => Number(state.N) <= 3 ? 24 : Math.max(6, Math.ceil(2 * stringLesson.L / (Number(state.v) || stringLesson.v)))
// ---- 3. Beads on a string: modes, then a travelling pulse --------------------------------------------------------
const string = {
  id: 'physics-wave-travel', title: 'From coupled beads to a wave', legend: ['displacement', 'velocity', 'energy'],
  initial: { N: 2, start: 'one', mode: 1, t: 0, v: stringLesson.v, _tab: 'scene' },
  clock: state => ({ key: 't', min: 0, max: stringHorizon(state), step: Number(state.N) <= 3 ? 0.05 : 0.01, unit: 's', label: 't (time)', speed: Number(state.N) <= 3 ? 3 : stringHorizon(state) / 8 }),
  normalize: state => ({ ...state, N: Number(state.N), mode: Math.min(Number(state.N), Math.max(1, Number(state.mode))), v: Number(state.v) }),
  controls: [
    { key: 'N', kind: 'select', label: 'Beads', options: [['2', '2'], ['3', '3'], ['8', '8'], ['40', '40']] },
    { key: 'start', kind: 'select', label: 'Start', options: [['one', 'pull the first bead'], ['mode', 'a single mode'], ['pulse', 'a right-moving pulse']] },
    { key: 'mode', kind: 'range', label: 'Mode k', min: 1, max: 8, step: 1, unit: '', when: state => state.start === 'mode' }],
  steps: [
    { title: 'Two beads, one coupling', text: 'Two equal beads on a taut string, ends fixed. Pull the first and let go. Watch the trace: its swing dies away while the second bead’s grows, then the [[energy:energy]] flows back. Neither bead has a steady period of its own.', set: { N: 2, start: 'one', t: 9, _tab: 'trace' } },
    { title: 'Motions that keep their shape', text: 'Newton’s law for both beads is $ÿ = −ω₀² K y$ with $K = [[2, −1], [−1, 2]]$. An eigenvector of $K$, $Kφ = λφ$, gives every bead an acceleration proportional to its own displacement, so the shape never changes. Here: together $(1, 1)$ with $λ = 1$, and opposed $(1, −1)$ with $λ = 3$.', set: { N: 2, start: 'mode', mode: 1, t: 3, _tab: 'scene' } },
    { title: 'Change basis and the beads decouple', text: '$K$ is symmetric, so its eigenvectors are orthogonal. Normalised, they form a new basis, and the modal coordinate is a projection, $c_k = φ_k · y(0)$. Pulling one bead is half of each mode. In the mode basis each coordinate is its own oscillator, at $ω₀$ and $√3 ω₀$, and their beat gives the sloshing.', set: { N: 2, start: 'one', t: 6, _tab: 'modes' } },
    { title: 'More beads: sampled sines', text: 'With 8 beads the eigenvectors of $K$ are sines sampled at the beads, $φ_k(j) ∝ sin(jkπ/9)$, still mutually orthogonal. Their frequencies, $ω_k = 2ω₀ sin(kπ/18)$, lie under the straight line $ω = v kπ/L$: long waves all travel at $v$, short ones lag behind.', set: { N: 8, start: 'mode', mode: 3, t: 1, _tab: 'modes' } },
    { title: 'A pulse is a sum of modes', text: 'Forty beads, a pulse launched to the right from 3 m at 4 m/s. Project it onto all 40 modes, let each oscillate on its own, add them back, and the sum travels. Predict when the crest reaches the marked bead at 9 m.', set: { N: 40, start: 'pulse', t: 0.5, _tab: 'scene' } },
    { title: 'The wave moves, the beads do not', text: 'The marked bead only goes up and down as the crest passes; the pattern carries energy along the string, not the beads. At the fixed end the pulse returns upside down, and short wavelengths trail behind because the discrete string disperses.', set: { N: 40, start: 'pulse', t: 3.6, _tab: 'trace', revealed: true } }
  ],
  predict: {
    title: 'Predict the arrival',
    prompt: 'The crest starts at 3 m and moves right at 4 m/s. When does it reach the bead at 9 m?',
    when: state => state._step === 4,
    // The Python model accepts v from 1 to 10 m/s, so the range follows the active speed.
    levels: state => [{ label: 'arrival time (s)', min: 0, max: Math.max(4, Math.ceil((stringLesson.marker - stringLesson.pulseAt) / state.v) + 1), step: 0.05 }],
    verdict(state, [guess]) {
      const arrival = (stringLesson.marker - stringLesson.pulseAt) / state.v
      return (Math.abs(guess - arrival) <= 0.1 ? 'Right on time. ' : '') + `The crest covers ${stringLesson.marker - stringLesson.pulseAt} m at ${fmt(state.v)} m/s: it arrives at ${fmt(arrival, 2)} s. ` +
        'Watch the marked bead: it rises and falls in place while the crest moves on.'
    }
  },
  explain: {
    prompt: 'Why does pulling one of two coupled beads produce a motion that sloshes back and forth, while starting in a mode does not?',
    expert: 'The equations $ÿ = −ω₀² K y$ couple the beads, but $K$ is symmetric, so it has an orthonormal basis of eigenvectors. In that basis the equations separate: each modal coordinate oscillates at its own frequency. A single mode keeps its shape forever. Pulling one bead projects onto both modes equally; they drift in and out of phase at the difference of their frequencies, and the energy beats between the beads.',
    ideas: [
      { text: 'The modes are eigenvectors of K (shapes that keep their form).', words: ['eigen', 'mode', 'keep', 'shape'] },
      { text: 'They are orthogonal, so the start projects onto them.', words: ['orthogonal', 'project', 'basis', 'component', 'dot'] },
      { text: 'Each mode oscillates at its own frequency.', words: ['own frequency', 'different frequenc', 'separately', 'independent', 'decouple'] },
      { text: 'Two frequencies drift in and out of phase: beats.', words: ['beat', 'phase', 'difference', 'interfer'] }
    ]
  },
  python: {
    names: ['N', 'L', 'v'],
    code: state => `from math import sin, pi\n# Beads, string length (m), wave speed (m/s). Fixed ends.\nN = ${state.N}\nL = ${stringLesson.L}\nv = ${state.v}\n\na = L / (N + 1)\nw0 = v / a\nfor k in range(1, min(N, 8) + 1):\n    print("mode", k, "omega", round(2 * w0 * sin(k * pi / (2 * (N + 1))), 3), "rad/s; ideal string", round(v * k * pi / L, 3))`,
    read({ N, L, v }) {
      if (L !== stringLesson.L) return 'The stage draws a 12 m string; change N (2, 3, 8 or 40) or v instead.'
      if (![2, 3, 8, 40].includes(N)) return 'Choose N = 2, 3, 8 or 40.'
      if (!Number.isFinite(v) || v < 1 || v > 10) return 'Choose v from 1 to 10 m/s.'
      return { N, v, t: 0 }
    }
  },
  view(state, { w }) {
    const phone = w < 400, hide = this.predict.when(state) && !state.revealed
    const chain = beadString(state.N, { L: stringLesson.L, v: state.v }), motion = stringMotion(chain, state.start, state.mode)
    // While predicting the arrival, the string stops at 0.5 s so the clock cannot give the answer away.
    const tNow = hide ? Math.min(state.t, 0.5) : state.t
    const y = motion.at(tNow), marker = state.start === 'pulse' ? markerIndex(chain) : -1
    const coords = motion.q(tNow)

    // Scene: the string, the beads, the marked bead; for a single mode the faint sine envelope.
    const h = 200, X0 = 20, X1 = w - 20, mid = 100, amp = 62, SX = x => X0 + x / chain.L * (X1 - X0)
    let scene = seg(X0, mid, X1, mid, 'st-guide') + `<rect class="art-wall" x="${X0 - 10}" y="${mid - 40}" width="10" height="80" rx="2"/><rect class="art-wall" x="${X1}" y="${mid - 40}" width="10" height="80" rx="2"/>`
    if (state.start === 'mode') {
      // The mode's own sine, with the eigenvector's normalisation √(2/(N+1)), so it passes through the beads at release.
      const k = state.mode, size = Math.abs(motion.c[k - 1]) * Math.sqrt(2 / (chain.N + 1))
      for (const sign of [1, -1]) scene += poly(ticks(0, chain.L, chain.L / 200).map(x => [SX(x), mid - sign * amp * size * Math.sin(k * Math.PI * x / chain.L)]), 'st-line q-displacement st-thin st-faint')
    }
    const pts = [[SX(0), mid], ...chain.xs.map((x, j) => [SX(x), mid - y[j] * amp]), [SX(chain.L), mid]]
    scene += poly(pts, 'st-line q-displacement')
    const r = state.N > 10 ? 3.2 : 8
    chain.xs.forEach((x, j) => { scene += dot(SX(x), mid - y[j] * amp, j === marker ? 'st-fill q-velocity' : 'st-ball', j === marker ? r + 2.5 : r) })
    if (marker >= 0) scene += seg(SX(chain.xs[marker]), mid - amp - 18, SX(chain.xs[marker]), mid + amp + 4, 'st-guide') + text(SX(chain.xs[marker]), mid + amp + 18, 'marked bead, 9 m', { anchor: 'middle', q: 'velocity', cls: 'st-tick' })
    scene += ticks(0, chain.L, 3).map(x => text(SX(x), h - 6, fmt(x) + ' m', { anchor: 'middle', cls: 'st-tick' })).join('')
    scene += text(14, 22, `t = ${fmt(tNow, 2)} s`, { cls: 'st-tick st-halo' })

    // Modes: signed modal coordinates now (and their starting size, outlined); the dispersion curve below.
    const n = chain.N, bw = (w - 70) / n, base = 74, cs = 52 / Math.max(...motion.c.map(Math.abs), ...motion.d.map((d, i) => Math.abs(d / chain.modes[i].omega)), 1e-9)
    let modes = text(14, 18, 'modal coordinates q_k(t) = φ_k · y(t)', { cls: 'st-tick' }) + seg(46, base, w - 20, base, 'st-axis')
    chain.modes.forEach((m, i) => {
      const x = 50 + i * bw, start = Math.hypot(motion.c[i], motion.d[i] / m.omega) * cs, value = coords[i] * cs
      if (start > 0.6) modes += `<rect class="st-bar-outline q-energy" x="${(x + bw * 0.15).toFixed(1)}" y="${(base - start).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${(2 * start).toFixed(1)}"/>`
      modes += `<rect class="st-bar q-displacement" x="${(x + bw * 0.25).toFixed(1)}" y="${Math.min(base, base - value).toFixed(1)}" width="${(bw * 0.5).toFixed(1)}" height="${Math.abs(value).toFixed(1)}" rx="1.5"/>`
      if (n <= 8 || (i + 1) % 5 === 0 || i === 0) modes += text(x + bw / 2, base + 64, String(i + 1), { anchor: 'middle', cls: 'st-tick' })
    })
    modes += text(30, base + 64, 'k', { anchor: 'end', cls: 'st-tick' })
    const kmax = n + 1, wmax = 2 * chain.w0 * 1.15
    const D = plot({ w, h: 170, x: [0, kmax], y: [0, wmax], xTicks: ticks(0, kmax, n > 10 ? 10 : 1), yTicks: ticks(0, wmax, wmax > 20 ? 10 : wmax > 6 ? 2 : 0.5), xLabel: 'mode k', yLabel: 'ω_k (rad/s)' })
    let disp = D.frame + seg(D.X(0), D.Y(0), D.X(Math.min(kmax, wmax / (state.v * Math.PI / chain.L))), D.Y(Math.min(wmax, state.v * Math.PI / chain.L * kmax)), 'st-guide') +
      text(D.X(kmax * 0.18), D.Y(Math.min(wmax, state.v * Math.PI / chain.L * kmax * 0.18)) - 8, 'ideal string ω = vkπ/L', { cls: 'st-tick' })
    disp += poly(ticks(0, kmax, kmax / 120).map(k => [D.X(k), D.Y(2 * chain.w0 * Math.sin(k * Math.PI / (2 * (n + 1))))]), 'st-line q-energy st-thin')
    chain.modes.forEach(m => { disp += dot(D.X(m.k), D.Y(m.omega), 'st-fill q-energy', n > 10 ? 2.4 : 4) })
    modes += `<g transform="translate(0 150)">${disp}</g>`

    // Trace: each bead for two or three beads; the marked bead for a pulse; otherwise the first bead.
    const end = stringHorizon(state), G = plot({ w, h: 170, x: [0, end], y: [-1.2, 1.2], xTicks: ticks(0, end, end > 10 ? 4 : 1), yTicks: ticks(-1, 1, 1), xLabel: 't (s)', yLabel: 'y' })
    let trace = G.frame
    const samples = ticks(0, end, end / 400).map(s => motion.at(s))
    const show = state.start === 'pulse' ? [marker] : state.N <= 3 ? chain.xs.map((_, j) => j) : [0]
    show.forEach((j, idx) => {
      const keep = hide ? samples.slice(0, Math.round(400 * tNow / end) + 1) : samples
      if (keep.length > 1) trace += poly(keep.map((ys, i) => [G.X(i * end / 400), G.Y(ys[j])]), 'st-line ' + (idx ? 'q-velocity st-thin' : state.start === 'pulse' ? 'q-velocity' : 'q-displacement'))
      trace += text(G.X(end) - 4, 32 + idx * 16, state.start === 'pulse' ? 'marked bead at 9 m' : 'bead ' + (j + 1), { anchor: 'end', q: idx || state.start === 'pulse' ? 'velocity' : 'displacement', cls: 'st-tick' })
    })
    if (hide) trace += text(G.X(end * 0.62), G.Y(0.7), 'Predict the arrival first', { anchor: 'middle', cls: 'st-tick' })
    trace += G.cursor(state.t)

    const small = n <= 3
    const K = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 2 : Math.abs(i - j) === 1 ? -1 : 0))
    const rows = [
      ...line(phone, mml.dot(mml.vec('y', 'displacement'), 2), mml.o('='), mml.o('−'), mml.sup(mml.sub(mml.v('ω'), mml.n(0)), mml.n(2)), mml.v('K'), mml.vec('y', 'displacement'), BR,
        ...(small ? [mml.v('K'), mml.o('='), mml.matrix(matrixRows(K))] : [mml.v('K'), mml.o('='), mml.up('tridiag'), mml.paren(mml.row(mml.n(-1), mml.t(', '), mml.n(2), mml.t(', '), mml.n(-1)))]), BR,
        mml.sub(mml.v('ω'), mml.n(0)), mml.o('='), mml.frac(mml.v('v'), mml.v('a')), mml.o('='), mml.n(fmt(chain.w0, 3)), mml.u('rad/s')),
      ...line(phone, mml.v('K'), mml.sub(mml.vec('φ'), mml.v('k')), mml.o('='), mml.sub(mml.v('λ'), mml.v('k')), mml.sub(mml.vec('φ'), mml.v('k')), BR,
        mml.sub(mml.v('φ'), mml.v('k')), mml.paren(mml.v('j')), mml.o('∝'), mml.up('sin'), mml.frac(mml.row(mml.v('j'), mml.v('k'), mml.v('π')), mml.row(mml.v('N'), mml.o('+'), mml.n(1))), BR,
        mml.sub(mml.v('ω'), mml.v('k')), mml.o('='), mml.n(2), mml.sub(mml.v('ω'), mml.n(0)), mml.up('sin'), mml.frac(mml.row(mml.v('k'), mml.v('π')), mml.row(mml.n(2), mml.paren(mml.row(mml.v('N'), mml.o('+'), mml.n(1)))))),
      ...line(phone, mml.vec('y', 'displacement'), mml.paren(mml.v('t')), mml.o('='), mml.sum(mml.row(mml.v('k'), mml.o('='), mml.n(1)), mml.v('N')), mml.sub(mml.v('q'), mml.v('k')), mml.paren(mml.v('t')), mml.sub(mml.vec('φ'), mml.v('k')), BR,
        mml.sub(mml.v('q'), mml.v('k')), mml.paren(mml.n(0)), mml.o('='), mml.sub(mml.vec('φ'), mml.v('k')), mml.o('·'), mml.vec('y', 'displacement'), mml.paren(mml.n(0)))
    ]
    if (small) rows.push(...line(phone, mml.v('ω'), mml.o('='), ...chain.modes.flatMap((m, i) => [...(i ? [mml.t(', ')] : []), mml.n(fmt(m.omega, 3), 'energy')]), mml.u('rad/s'), BR,
      mml.t('modes '), ...chain.modes.flatMap((m, i) => [...(i ? [mml.t(', ')] : []), mml.col(m.shape.map(s => fmt(s, 3)))])))
    if (state.start === 'pulse') rows.push(...line(phone, mml.t('crest at '), mml.v('x'), mml.o('≈'), mml.n(stringLesson.pulseAt), mml.o('+'), mml.v('v'), mml.v('t'), BR, mml.t('reaches 9 m at '), mml.v('t'), mml.o('='), mml.n(hide ? '?' : fmt((stringLesson.marker - stringLesson.pulseAt) / state.v, 2)), mml.u('s')))
    // Each mode's energy is ½(q̇² + ω²q²), constant in time: the modes do not exchange energy.
    const energy = motion.c.map((c, i) => (chain.modes[i].omega * c) ** 2 + motion.d[i] ** 2), total = energy.reduce((a, b) => a + b, 0)
    const top = energy.map((e, i) => [e / total, i + 1]).sort((a, b) => b[0] - a[0]).slice(0, 2)
    const summary = `${n} beads, ${state.start === 'one' ? 'first bead pulled' : state.start === 'mode' ? 'started in mode ' + state.mode : 'a pulse launched right from 3 m'}, t = ${fmt(state.t, 2)} s. ` +
      (state.start === 'pulse' ? (hide ? 'The marked bead’s trace is hidden until you predict. ' : `The marked bead at 9 m is at ${signed(y[marker], 2)}. `) : '') +
      `Mode ${top[0][1]} carries ${fmt(top[0][0] * 100, 0)}% of the energy` + (top[1] && top[1][0] > 0.01 ? `, mode ${top[1][1]} ${fmt(top[1][0] * 100, 0)}%.` : '.')
    return {
      panels: [
        { id: 'scene', label: 'The string', svg: svg(w, h, `A string with ${n} beads and fixed ends. ` + summary, scene) },
        { id: 'modes', label: 'Modes', svg: svg(w, 320, `Modal coordinates now, outlined by their starting size, and the dispersion curve of ${n} beads under the ideal string's straight line.`, modes) },
        { id: 'trace', label: 'Trace', svg: svg(w, 170, state.start === 'pulse' ? 'Displacement of the marked bead at 9 m against time.' : 'Displacement of the beads against time.', trace) }
      ], equation: mml.math(...rows), summary
    }
  }
}

export const oscillationStages = { [cycle.id]: cycle, [spring.id]: spring, [string.id]: string }
