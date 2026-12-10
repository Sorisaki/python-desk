// Stages for the Interference, standing waves and sound chapter, built on calculus and linear algebra:
// superposition is the linearity of the wave equation, whose first-order form splits any state into right- and
// left-moving parts along two eigenvectors; standing waves are the eigenfunctions of −d²/dx² with fixed ends, and a
// pluck is found from them by orthogonal projection (Fourier series), with Gram–Schmidt showing why orthogonality
// makes every coefficient final; and a spectrum is a change of basis from samples to frequencies (the DFT), whose
// resolution is limited by the listening time.
import { area, arrow, dot, fmt, mml, plot, poly, seg, signed, svg, text, ticks } from './physics-stage.mjs'
import { BR, line } from './physics-stages-oscillations.mjs'

const halo = { cls: 'st-halo' }
const tau = 2 * Math.PI
// Second partial derivative ∂²top/∂bottom².
const partial2 = (top, bottom) => `<mfrac><mrow><msup><mo>∂</mo><mn>2</mn></msup>${top}</mrow><mrow><mo>∂</mo><msup>${bottom}<mn>2</mn></msup></mrow></mfrac>`
const rect = (cls, x, y, width, height) => `<rect class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, width).toFixed(1)}" height="${Math.max(0, height).toFixed(1)}"/>`

// ---- 1. Superposition: two pulses on a long string ------------------------------------------------------
// The lesson's pulses: 3 mm upright from 3 m moving right, 3 mm inverted from 9 m moving left, on a 12 m
// string with μ = 0.02 kg/m. Shape f(s) = exp(−(s/w)²) with w = 0.8 m; they overlap exactly at 6 m.
export const overlapLesson = { h1: 3, h2: -3, v: 2, a: 3, b: 9, width: 0.8, L: 12, mu: 0.02 }
const bump = (s, w) => Math.exp(-((s / w) ** 2))
const bumpSlope = (s, w) => -2 * s / (w * w) * bump(s, w)
// y(x, t) = f(x − vt) + g(x + vt), in mm; slopes in mm/m and ∂y/∂t in mm/s.
export function pulses({ h2, v }, t, lesson = overlapLesson) {
  const { h1, a, b, width } = lesson
  const s1 = x => x - a - v * t, s2 = x => x - b + v * t
  return {
    right: x => h1 * bump(s1(x), width),
    left: x => h2 * bump(s2(x), width),
    y: x => h1 * bump(s1(x), width) + h2 * bump(s2(x), width),
    yx: x => h1 * bumpSlope(s1(x), width) + h2 * bumpSlope(s2(x), width),
    yt: x => -v * h1 * bumpSlope(s1(x), width) + v * h2 * bumpSlope(s2(x), width)
  }
}
export const meetTime = ({ v }, lesson = overlapLesson) => (lesson.b - lesson.a) / (2 * v)
// Energy densities (µJ/m) ½μ(∂y/∂t)² and ½T(∂y/∂x)² with T = μv², and their integrals (µJ) by the trapezoid rule.
export function stringEnergy(state, t, lesson = overlapLesson) {
  const p = pulses(state, t, lesson), mu = lesson.mu, T = mu * state.v ** 2
  const kinetic = x => 0.5 * mu * (p.yt(x) * 1e-3) ** 2 * 1e6, potential = x => 0.5 * T * (p.yx(x) * 1e-3) ** 2 * 1e6
  const n = 1200, dx = lesson.L / n
  let K = 0, U = 0
  for (let i = 0; i <= n; i++) { const wgt = i === 0 || i === n ? 0.5 : 1; K += wgt * kinetic(i * dx) * dx; U += wgt * potential(i * dx) * dx }
  return { K, U, kinetic, potential }
}
// Share of the energy that is kinetic at full overlap, for a second pulse of height h2 (same shape): with β = h2/h1,
// ∂y/∂x = (1 + β)f′ and ∂y/∂t = −v(1 − β)f′ there, so the share is (1 − β)² / ((1 − β)² + (1 + β)²).
export const overlapKineticShare = (h2, lesson = overlapLesson) => { const beta = h2 / lesson.h1; return (1 - beta) ** 2 / ((1 - beta) ** 2 + (1 + beta) ** 2) }

const superpose = {
  id: 'physics-wave-superpose', title: 'Superposition is linearity', legend: ['displacement', 'velocity', 'kinetic', 'potential'],
  initial: { h2: overlapLesson.h2, v: overlapLesson.v, t: 0.9, _tab: 'string' },
  clock: state => ({ key: 't', min: 0, max: Number((6 / state.v).toFixed(2)), step: 0.01, unit: 's', label: 't (time)', speed: 0.6 }),
  normalize: state => ({ ...state, h2: Number(state.h2), v: Number(state.v) }),
  controls: [
    { key: 'h2', kind: 'range', label: 'Second pulse height', min: -4.5, max: 4.5, step: 0.5, unit: ' mm' },
    { key: 'v', kind: 'range', label: 'Wave speed v', min: 1, max: 3, step: 0.5, unit: ' m/s' }],
  steps: [
    { title: 'Add at the same place', text: 'A 3 mm pulse moves right from 3 m; an inverted 3 mm pulse moves left from 9 m. Where they overlap, read each pulse at the same position and add the signed [[displacement:displacements]]. The faint curves are the two pulses; the bold curve is their sum.', set: { t: 1.1, _tab: 'string' } },
    { title: 'Predict the flat string', text: 'At 1.5 s the pulses overlap exactly and the string is flat. Before the energy appears: what share of the string’s energy is [[kinetic:kinetic]] at that instant? And if the second pulse were upright instead?', set: { t: 1.2, _tab: 'string' } },
    { title: 'Flat, but moving fastest', text: 'Velocities superpose too. On one side of the centre both pulses push the string down, on the other both pull it up, so $∂y/∂t$ doubles while $∂y/∂x$ cancels. All the energy is [[kinetic:kinetic]] for that instant, and a moment later both pulses re-emerge unchanged.', set: { t: 1.5, _tab: 'energy', revealed: true } },
    { title: 'Linearity is the whole story', text: 'The wave equation $∂²y/∂t² = v² ∂²y/∂x²$ is linear: if $y₁$ and $y₂$ are solutions, so is $y₁ + y₂$. Make the second pulse upright: at full overlap the slopes add and the velocities cancel, so the energy is all [[potential:potential]]. Nothing is destroyed in either case.', set: { t: 1.5, h2: 3, _tab: 'energy', revealed: true } },
    { title: 'Two eigenvectors, two directions', text: 'Write $u = ∂y/∂x$ and $w = 1/v ∂y/∂t$. Then $∂/∂t (u, w) = vA ∂/∂x (u, w)$ with $A = [[0, 1], [1, 0]]$. Its eigenvalues $±1$ are the two speeds $±v$; its eigenvectors $(1, −1)$ and $(1, 1)$ split any state into a right-moving and a left-moving part. The space-time picture shows each part riding its own line.', set: { t: 3, _tab: 'spacetime', revealed: true } },
    { title: 'Unequal pulses pass through too', text: 'Make the second pulse −1.5 mm. The overlap cancels only part of the first, yet each pulse leaves with its own height and shape: in the eigenvector basis the two parts never interact.', set: { t: 2.1, h2: -1.5, _tab: 'spacetime', revealed: true } }
  ],
  predict: {
    title: 'Predict the energy split',
    prompt: 'At full overlap, the share of the energy that is kinetic (%):',
    when: state => state._step === 1,
    levels: () => [{ label: 'inverted second pulse', min: 0, max: 100, step: 5 }, { label: 'upright second pulse', min: 0, max: 100, step: 5 }],
    verdict(state, [inverted, upright]) {
      const a = 100 * overlapKineticShare(-overlapLesson.h1), b = 100 * overlapKineticShare(overlapLesson.h1)
      const right = Math.abs(inverted - a) <= 5 && Math.abs(upright - b) <= 5
      return (right ? 'Both right. ' : '') + `Inverted: ${fmt(a, 0)}% kinetic. The displacements cancel, so the string is flat, but the velocities add, so it moves fastest. Upright: ${fmt(b, 0)}% kinetic. The displacements add while the velocities cancel, so for an instant the string stands still at twice the height.` +
        (inverted < 50 ? ' A flat string is not a string at rest: cancellation of y says nothing about ∂y/∂t.' : '')
    }
  },
  explain: {
    prompt: 'Two equal pulses, one inverted, overlap and the string goes flat. Where has the energy gone, and why do the pulses come back?',
    expert: 'Nowhere: the displacements cancel but the velocities add, so the energy is all kinetic at that instant. The wave equation is linear, so the sum of the two travelling solutions is the solution; each keeps moving at its own velocity and re-emerges unchanged. In first-order form the state splits along two eigenvectors of A, one moving right at v and one left at −v, and those parts never mix.',
    ideas: [
      { text: 'The string is flat but moving: the velocities add.', words: ['moving', 'velocit', 'kinetic', 'fastest'] },
      { text: 'Energy is conserved: all kinetic at that instant.', words: ['kinetic', 'conserv', 'energy'] },
      { text: 'The wave equation is linear, so solutions add.', words: ['linear', 'sum', 'superpos', 'add'] },
      { text: 'Each pulse is a separate solution that continues unchanged.', words: ['unchanged', 'continue', 'pass through', 'eigen', 'independent', 'separate'] }
    ]
  },
  python: {
    names: ['h2', 'v'],
    code: state => `from math import exp\n# Second pulse height (mm, negative = inverted) and wave speed (m/s). The first pulse is +3 mm.\nh1 = 3\nh2 = ${state.h2}\nv = ${state.v}\n\nmu, w = 0.02, 0.8          # kg/m and pulse width (m)\nT = mu * v**2              # tension (N)\nt = 3 / v                  # the moment of full overlap\nslope = lambda s: -2 * s / w**2 * exp(-(s / w)**2)\nK = U = 0\ndx = 0.01\nfor i in range(1201):\n    x = i * dx\n    d1, d2 = slope(x - 3 - v * t), slope(x - 9 + v * t)\n    yx = (h1 * d1 + h2 * d2) / 1000           # dy/dx\n    yt = (-v * h1 * d1 + v * h2 * d2) / 1000  # dy/dt (m/s)\n    K += 0.5 * mu * yt**2 * dx\n    U += 0.5 * T * yx**2 * dx\nprint("kinetic", round(K * 1e6, 3), "uJ; potential", round(U * 1e6, 3), "uJ")`,
    read({ h2, v }) {
      if (![h2, v].every(Number.isFinite) || h2 < -4.5 || h2 > 4.5 || v < 1 || v > 3) return 'Keep the second height between −4.5 and 4.5 mm and v between 1 and 3 m/s.'
      return { h2, v }
    }
  },
  view(state, { w }) {
    const phone = w < 400, hide = this.predict.when(state) && !state.revealed
    // While predicting, the picture stops before full overlap so the clock cannot give the answer away.
    const meet = meetTime(state), t = hide ? Math.min(state.t, meet - 0.3 / state.v) : state.t
    const p = pulses(state, t), L = overlapLesson.L, xs = ticks(0, L, L / 300)

    // The string: the two pulses faint, their sum bold, and ∂y/∂t as arrows along it.
    const h = 230, X0 = 18, X1 = w - 18, mid = 118, mm = 11, SX = x => X0 + x / L * (X1 - X0)
    let scene = seg(X0, mid, X1, mid, 'st-guide')
    scene += `<g class="st-faint st-dashed">${poly(xs.map(x => [SX(x), mid - p.right(x) * mm]), 'st-line q-displacement st-thin')}${poly(xs.map(x => [SX(x), mid - p.left(x) * mm]), 'st-line q-displacement st-thin')}</g>`
    scene += poly(xs.map(x => [SX(x), mid - p.y(x) * mm]), 'st-line q-displacement')
    const vs = phone ? 3.2 : 4
    for (const x of ticks(0.2, L - 0.2, phone ? 0.4 : 0.3)) {
      const yt = p.yt(x)
      if (Math.abs(yt) * vs > 5) scene += arrow(SX(x), mid - p.y(x) * mm, SX(x), mid - p.y(x) * mm - yt * vs, 'velocity', { head: 6, width: 1.8 })
    }
    const peakY = Math.max(...xs.map(x => Math.abs(p.y(x)))), peakV = Math.max(...xs.map(x => Math.abs(p.yt(x))))
    if (!hide && peakY < 0.2 && peakV > 1) scene += text(SX(L / 2), mid + 58, 'flat, but moving fastest', { anchor: 'middle', q: 'velocity', cls: 'st-strong st-halo' })
    if (!hide && Math.abs(state.h2 - overlapLesson.h1) < 1e-9 && Math.abs(t - meet) < 0.02) scene += text(SX(L / 2), mid + 58, 'twice the height, at rest', { anchor: 'middle', q: 'displacement', cls: 'st-strong st-halo' })
    const cR = overlapLesson.a + state.v * t, cL = overlapLesson.b - state.v * t
    if (cR < cL - 1.6) scene += text(SX(cR), mid - 3.4 * mm - 14, 'first →', { anchor: 'middle', cls: 'st-tick' }) + text(SX(cL), mid + (state.h2 < 0 ? 1 : -1) * (Math.abs(state.h2) + 0.4) * mm + (state.h2 < 0 ? 14 : -6), '← second', { anchor: 'middle', cls: 'st-tick' })
    scene += ticks(0, L, 2).map(x => text(SX(x), h - 6, fmt(x) + ' m', { anchor: 'middle', cls: 'st-tick' })).join('')
    scene += text(14, 22, `t = ${fmt(t, 2)} s`, { cls: 'st-tick st-halo' }) + text(14, 40, 'arrows: ∂y/∂t', { q: 'velocity', cls: 'st-tick st-halo' })

    // Energy densities along the string, and their integrals.
    const E = stringEnergy(state, t), bound = 0.5 * overlapLesson.mu * (state.v * (overlapLesson.h1 + Math.abs(state.h2)) * 1.1e-3 / overlapLesson.width) ** 2 * 1e6
    const top = Math.max(0.5, Math.ceil(bound * 1.1 * 4) / 4)
    const G = plot({ w, h: 230, x: [0, L], y: [0, top], xTicks: ticks(0, L, 2), yTicks: ticks(0, top, top > 2 ? 1 : 0.5), xLabel: 'x (m)', yLabel: 'energy density (µJ/m)' })
    let energy = G.frame
    if (hide) energy += text(G.X(L / 2), G.Y(top / 2), 'Predict the split first', { anchor: 'middle', cls: 'st-tick' })
    else {
      energy += area([[G.X(0), G.Y(0)], ...xs.map(x => [G.X(x), G.Y(E.potential(x))]), [G.X(L), G.Y(0)]], 'st-area q-potential')
      energy += area([[G.X(0), G.Y(0)], ...xs.map(x => [G.X(x), G.Y(E.kinetic(x))]), [G.X(L), G.Y(0)]], 'st-area q-kinetic')
      energy += poly(xs.map(x => [G.X(x), G.Y(E.potential(x))]), 'st-line q-potential st-fine') + poly(xs.map(x => [G.X(x), G.Y(E.kinetic(x))]), 'st-line q-kinetic st-fine')
      // A stacked bar of the two integrals: the total never changes.
      const total = E.K + E.U, bx = G.X(0) + 8, bw = (G.X(L) - G.X(0)) * 0.42, by = 40
      energy += rect('st-bar q-kinetic', bx, by, bw * E.K / total, 10) + rect('st-bar q-potential', bx + bw * E.K / total, by, bw * E.U / total, 10)
      energy += text(bx, by - 6, `∫ kinetic ${fmt(E.K, 2)} + ∫ potential ${fmt(E.U, 2)} = ${fmt(total, 2)} µJ`, { cls: 'st-tick st-halo' })
    }

    // Space-time: the string at a stack of earlier times; each crest rides a line x = x₀ ± vt.
    const end = 6 / state.v, S = plot({ w, h: 280, x: [0, L], y: [0, end], xTicks: ticks(0, L, 2), yTicks: ticks(0, end, end > 4 ? 1 : 0.5), xLabel: 'x (m)', yLabel: 't (s)', top: 30 })
    let st = S.frame
    st += seg(S.X(overlapLesson.a), S.Y(0), S.X(Math.min(L, overlapLesson.a + state.v * end)), S.Y(Math.min(end, (L - overlapLesson.a) / state.v)), 'st-line q-velocity st-thin st-faint')
    st += seg(S.X(overlapLesson.b), S.Y(0), S.X(Math.max(0, overlapLesson.b - state.v * end)), S.Y(Math.min(end, overlapLesson.b / state.v)), 'st-line q-velocity st-thin st-faint')
    const rowH = (S.Y(0) - S.Y(end)) / 12, scale = rowH * 0.55 / 3
    for (const tk of ticks(0, end, end / 12)) {
      if (hide && tk > t + 1e-9) break
      const q = pulses(state, tk)
      st += poly(xs.map(x => [S.X(x), S.Y(tk) - q.y(x) * scale]), 'st-line q-displacement st-fine' + (Math.abs(tk - t) < end / 24 ? '' : ' st-faint'))
    }
    st += seg(S.X(0), S.Y(t), S.X(L), S.Y(t), 'st-now')
    st += text(S.X(overlapLesson.a) + 6, S.Y(0) - 8, 'x = 3 + vt', { q: 'velocity', cls: 'st-tick st-halo' }) + text(S.X(overlapLesson.b) - 6, S.Y(0) - 8, 'x = 9 − vt', { anchor: 'end', q: 'velocity', cls: 'st-tick st-halo' })

    const share = E.K / (E.K + E.U)
    const rows = [
      ...line(phone, partial2(mml.v('y', 'displacement'), mml.v('t')), mml.o('='), mml.sup(mml.v('v'), mml.n(2)), partial2(mml.v('y', 'displacement'), mml.v('x')), BR,
        mml.v('y', 'displacement'), mml.o('='), mml.v('f'), mml.paren(mml.row(mml.v('x'), mml.o('−'), mml.v('v'), mml.v('t'))), mml.o('+'), mml.v('g'), mml.paren(mml.row(mml.v('x'), mml.o('+'), mml.v('v'), mml.v('t'))), mml.t(',  '), mml.v('v'), mml.o('='), mml.n(fmt(state.v)), mml.u('m/s')),
      ...line(phone, mml.partial('', mml.v('t')), mml.col([mml.v('u'), mml.v('w', 'velocity')]), mml.o('='), mml.v('v'), mml.matrix([[mml.n(0), mml.n(1)], [mml.n(1), mml.n(0)]]), mml.partial('', mml.v('x')), mml.col([mml.v('u'), mml.v('w', 'velocity')]), BR,
        mml.v('u'), mml.o('='), mml.partial(mml.v('y'), mml.v('x')), mml.t(', '), mml.v('w', 'velocity'), mml.o('='), mml.frac(mml.n(1), mml.v('v')), mml.partial(mml.v('y'), mml.v('t'))),
      ...line(phone, mml.v('λ'), mml.o('='), mml.n('−1'), mml.o(':'), mml.col(['1', '−1']), mml.t(' moves right'), BR, mml.v('λ'), mml.o('='), mml.n('+1'), mml.o(':'), mml.col(['1', '1']), mml.t(' moves left')),
      ...line(phone, mml.v('E'), mml.o('='), mml.int(mml.n(0), mml.v('L')), mml.paren(mml.row(mml.frac(mml.v('μ'), mml.n(2)), mml.sup(mml.paren(mml.partial(mml.v('y'), mml.v('t'))), mml.n(2)), mml.o('+'), mml.frac(mml.v('T'), mml.n(2)), mml.sup(mml.paren(mml.partial(mml.v('y'), mml.v('x'))), mml.n(2)))), mml.d(mml.v('x')), BR,
        mml.o('='), mml.n(hide ? '?' : fmt(E.K, 2), 'kinetic'), mml.o('+'), mml.n(hide ? '?' : fmt(E.U, 2), 'potential'), mml.u('µJ'))
    ]
    const summary = `First pulse +3 mm moving right, second ${signed(state.h2, 1)} mm moving left, both at ${fmt(state.v)} m/s; they overlap fully at ${fmt(meet, 2)} s. At ${fmt(t, 2)} s ` +
      (hide ? 'the energy split is hidden until you predict.' : `the string's energy is ${fmt(share * 100, 0)}% kinetic and ${fmt(100 - share * 100, 0)}% potential, ${fmt(E.K + E.U, 2)} µJ in all.`)
    return {
      panels: [
        { id: 'string', label: 'The string', svg: svg(w, h, 'Two pulses on a string, faint, and their sum, bold, with arrows for the string’s velocity. ' + summary, scene) },
        { id: 'energy', label: 'Energy', svg: svg(w, 230, hide ? 'Energy along the string, hidden until you predict.' : 'Kinetic and potential energy density along the string, with their totals. ' + summary, energy) },
        { id: 'spacetime', label: 'Space-time', svg: svg(w, 280, 'The string drawn at twelve moments, stacked upward in time; each pulse rides a straight line x = x₀ ± vt.', st) }
      ], equation: mml.math(...rows), summary
    }
  }
}

// ---- 2. Standing waves: eigenfunctions of a fixed string, and projection onto them --------------------------
// The lesson's guitar string: L = 0.65 m, v = 143 m/s, so f₁ = v/2L = 110 Hz. Plucked 4 mm at a fraction p of its length.
export const guitarLesson = { L: 0.65, v: 143, h: 4, p: 0.2 }
export const fundamental = ({ L, v } = guitarLesson) => v / (2 * L)
// Fourier sine coefficient of the triangular pluck: c_n = 2h sin(nπp) / (n²π² p(1 − p)).
export const pluckCoefficient = (n, p, h = guitarLesson.h) => 2 * h * Math.sin(n * Math.PI * p) / (n * n * Math.PI * Math.PI * p * (1 - p))
export const pluckShape = (s, p, h = guitarLesson.h) => s <= p ? h * s / p : h * (1 - s) / (1 - p)
// A light touch at the middle forces a node there, so only modes with sin(nπ/2) = 0 (even n) keep ringing.
export const survivesTouch = n => n % 2 === 0
export function stringModes({ p, terms, touch }, lesson = guitarLesson) {
  const f1 = fundamental(lesson), keep = n => !touch || survivesTouch(n)
  const coefficients = Array.from({ length: 12 }, (_, i) => ({ n: i + 1, c: pluckCoefficient(i + 1, p, lesson.h), f: (i + 1) * f1, kept: keep(i + 1), used: i + 1 <= terms && keep(i + 1) }))
  // y(s, t) with s = x/L and t in ms; "full" sums 200 modes as the exact motion.
  const sum = (s, tms, count) => { let y = 0; for (let n = 1; n <= count; n++) if (keep(n)) y += pluckCoefficient(n, p, lesson.h) * Math.sin(n * Math.PI * s) * Math.cos(tau * n * f1 * tms / 1000); return y }
  // ‖y₀‖² = ∫ y₀² dx and Parseval: ‖y₀ − y_N‖² = ‖y₀‖² − (L/2) Σ c_n² (both for the kept target).
  const keptNorm = (lesson.L / 2) * Array.from({ length: 4000 }, (_, i) => i + 1).filter(keep).reduce((acc, n) => acc + pluckCoefficient(n, p, lesson.h) ** 2, 0)
  const captured = (lesson.L / 2) * coefficients.filter(c => c.used).reduce((acc, c) => acc + c.c ** 2, 0)
  return { f1, coefficients, partial: (s, tms) => sum(s, tms, terms), exact: (s, tms) => sum(s, tms, 200), error: Math.sqrt(Math.max(0, keptNorm - captured) / Math.max(keptNorm, 1e-12)) }
}

// Polynomial bases on [0, 1] that vanish at both ends, b_k(s) = s^k(1 − s), raw or after Gram–Schmidt.
const GRID = 400
const gridS = Array.from({ length: GRID + 1 }, (_, i) => i / GRID)
const inner = (f, g) => { let sum = 0; for (let i = 0; i <= GRID; i++) sum += (i === 0 || i === GRID ? 0.5 : 1) * f[i] * g[i]; return sum / GRID }
const solve = (A, b) => {
  const n = b.length, M = A.map((row, i) => [...row, b[i]])
  for (let c = 0; c < n; c++) {
    let pivot = c
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[pivot][c])) pivot = r
    ;[M[c], M[pivot]] = [M[pivot], M[c]]
    for (let r = c + 1; r < n; r++) { const k = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j] }
  }
  const x = Array(n).fill(0)
  for (let r = n - 1; r >= 0; r--) x[r] = (M[r][n] - M[r].slice(r + 1, n).reduce((acc, value, j) => acc + value * x[r + 1 + j], 0)) / M[r][r]
  return x
}
export const POLY_MAX = 8
// Every basis is scaled to unit length on [0, 1], so coefficients in different bases are comparable.
const unit = f => { const n = Math.sqrt(inner(f, f)); return f.map(value => value / n) }
export function basisFunctions(kind, count) {
  if (kind === 'sine') return Array.from({ length: count }, (_, k) => unit(gridS.map(s => Math.sin((k + 1) * Math.PI * s))))
  const raw = Array.from({ length: count }, (_, k) => unit(gridS.map(s => s ** (k + 1) * (1 - s))))
  if (kind === 'poly') return raw
  // Modified Gram–Schmidt: subtract from each new function its projection on the ones already made orthogonal.
  const done = []
  for (const b of raw) {
    let e = [...b]
    for (const q of done) { const k = inner(e, q) / inner(q, q); e = e.map((value, i) => value - k * q[i]) }
    done.push(unit(e))
  }
  return done
}
// Least-squares coefficients of the target in the first `count` basis functions: the normal equations G c = r.
export function fitCoefficients(kind, target, count) {
  const B = basisFunctions(kind, count), G = B.map(f => B.map(g => inner(f, g))), r = B.map(f => inner(f, target))
  return { B, G, c: solve(G, r) }
}
// Cosines between basis functions: the identity exactly when the basis is orthogonal.
export const gramCosines = (B, size = 3) => B.slice(0, size).map(f => B.slice(0, size).map(g => inner(f, g) / Math.sqrt(inner(f, f) * inner(g, g))))

const standing = {
  id: 'physics-wave-nodes', title: 'Standing waves are eigenfunctions', legend: ['displacement', 'energy', 'time'],
  initial: { p: guitarLesson.p, terms: 1, basis: 'sine', touch: false, t: 0, _tab: 'string' },
  // Speed is clock units per real second: 4 ms of string time a second, so a 110 Hz cycle takes about 2.3 s.
  clock: () => ({ key: 't', min: 0, max: 20, step: 0.05, unit: 'ms', label: 't (time since the pluck)', speed: 4 }),
  normalize: state => {
    const basis = ['sine', 'poly', 'gs'].includes(state.basis) ? state.basis : 'sine'
    const terms = Math.max(1, Math.min(basis === 'sine' ? 12 : POLY_MAX, Math.round(Number(state.terms))))
    return { ...state, p: Number(state.p), basis, terms }
  },
  controls: [
    { key: 'p', kind: 'range', label: 'Pluck at (fraction of L)', min: 0.1, max: 0.5, step: 0.05, unit: '' },
    { key: 'terms', kind: 'range', label: 'Terms used', min: 1, max: 12, step: 1, unit: '' },
    { key: 'basis', kind: 'select', label: 'Basis', options: [['sine', 'sines (the modes)'], ['poly', 'polynomials sᵏ(1 − s)'], ['gs', 'polynomials after Gram–Schmidt']] },
    { key: 'touch', kind: 'toggle', label: 'Touch the middle lightly' }],
  steps: [
    { title: 'Fixed ends choose the shapes', text: 'Try $y = φ(x) cos ωt$ in $∂²y/∂t² = v² ∂²y/∂x²$. It works only if $−φ″ = (ω/v)² φ$ with $φ(0) = φ(L) = 0$: an eigenvalue problem for $−d²/dx²$. Its solutions are $sin(nπx/L)$, a whole number of half-waves. One term already resembles the [[displacement:pluck]].', set: { terms: 1, t: 0, _tab: 'string' } },
    { title: 'Predict the guitar string', text: 'A 0.65 m guitar string sounds its first mode at 110 Hz. Predict the wave speed on it, and the lowest frequency still ringing after you touch its exact middle lightly.', set: { terms: 1, t: 0, _tab: 'string' } },
    { title: 'Each mode keeps its shape', text: '$k_n = nπ/L$ and $ω_n = v k_n$, so $f_n = nv/(2L) = n × 110$ Hz. Play the clock with three terms: every mode swings in place at its own frequency, and its [[displacement:nodes]] never move. The pluck’s shape changes because the modes drift out of step.', set: { terms: 3, t: 2.3, _tab: 'string', revealed: true } },
    { title: 'Orthogonal projection finds the recipe', text: '$∫₀ᴸ sin(mπx/L) sin(nπx/L) dx = L/2 δ_mn$: the modes are orthogonal. So the amount of mode $n$ in the pluck is a projection, $c_n = 2/L ∫₀ᴸ y₀ sin(nπx/L) dx$, found without knowing any other coefficient. The bars are the recipe; Parseval turns the missing bars into the error.', set: { terms: 6, p: 0.2, t: 0, _tab: 'projection', revealed: true } },
    { title: 'The touch removes the odd modes', text: 'A light touch at the middle forces a node there. Odd modes have an antinode at the middle and die away; even ones already have a node and keep ringing. The lowest is now 220 Hz, an octave up. Plucked exactly at the middle, the string has no even modes at all, so the touch would silence it.', set: { terms: 12, p: 0.2, touch: true, t: 0, _tab: 'projection', revealed: true } },
    { title: 'Without orthogonality, coefficients drift', text: 'Fit the same pluck with polynomials sᵏ(1 − s) that also vanish at both ends. Their Gram matrix is far from diagonal, so each new term changes every earlier [[energy:coefficient]]: the lines on the Basis view wander.', set: { basis: 'poly', terms: 6, t: 0, _tab: 'basis', revealed: true } },
    { title: 'Gram–Schmidt restores it, but only sines are modes', text: 'Subtract from each polynomial its projections on the ones before: $e_k = b_k − Σ_(j<k) ⟨b_k, e_j⟩/⟨e_j, e_j⟩ e_j$. Now the Gram matrix is the identity and coefficients stop drifting. Yet only the sines are eigenfunctions of $−d²/dx²$, so only they evolve in time on their own: the symmetric operator hands us an orthogonal basis that also decouples the motion.', set: { basis: 'gs', terms: 6, t: 0, _tab: 'basis', revealed: true } }
  ],
  predict: {
    title: 'Predict the string',
    prompt: '0.65 m string, first mode 110 Hz:',
    when: state => state._step === 1,
    levels: () => [{ label: 'wave speed (m/s)', min: 0, max: 300, step: 1 }, { label: 'lowest after a light touch at the middle (Hz)', min: 0, max: 500, step: 5 }],
    verdict(state, [speed, lowest]) {
      const v = 2 * guitarLesson.L * 110, right = Math.abs(speed - v) <= 3 && Math.abs(lowest - 220) <= 5
      return (right ? 'Both right. ' : '') + `One half-wave fits, so λ₁ = 2L = 1.30 m and v = fλ = ${fmt(v, 0)} m/s. The touch forces a node at the middle; the first mode needs an antinode there and dies, the second already has a node and rings at 220 Hz.` +
        (Math.abs(lowest - 330) <= 5 ? ' 330 Hz is the third mode, which has an antinode at the middle too.' : '') + (Math.abs(lowest - 55) <= 5 ? ' A node in the middle does not halve the frequency: it removes modes, and the survivors are higher.' : '')
    }
  },
  explain: {
    prompt: 'Why are the coefficients of a Fourier sine series found one at a time, and why are sines the right basis for a fixed string?',
    expert: 'The sines are orthogonal on $[0, L]$, so projecting the pluck onto one of them picks out its coefficient alone, $c_n = 2/L ∫₀ᴸ y₀ sin(nπx/L) dx$, and adding more terms never changes earlier ones. They are also eigenfunctions of $−d²/dx²$ with fixed ends, so each one evolves on its own as $cos(ω_n t)$. Gram–Schmidt can make any basis orthogonal, but only the eigenfunctions also decouple the time evolution.',
    ideas: [
      { text: 'The sines are orthogonal on the string.', words: ['orthogonal', 'perpendicular', 'inner product', 'δ', 'zero integral'] },
      { text: 'A coefficient is a projection, independent of the others.', words: ['project', 'independent', 'one at a time', 'does not change', 'final'] },
      { text: 'Sines are eigenfunctions (modes) of the fixed string.', words: ['eigen', 'mode', 'boundary', 'fixed end'] },
      { text: 'Each mode evolves on its own at its own frequency.', words: ['own frequency', 'cos', 'decouple', 'separately', 'nf'] }
    ]
  },
  python: {
    names: ['p', 'terms'],
    code: state => `from math import sin, pi\n# Pluck position (fraction of L) and the number of sine terms kept.\np = ${state.p}\nterms = ${state.terms}\nh, L, v = 4, 0.65, 143    # mm, m, m/s\n\nprint("f1 =", round(v / (2 * L), 1), "Hz")\nfor n in range(1, terms + 1):\n    c = 2 * h * sin(n * pi * p) / (n**2 * pi**2 * p * (1 - p))\n    print("mode", n, round(n * v / (2 * L)), "Hz  c =", round(c, 3), "mm")`,
    read({ p, terms }) {
      if (![p, terms].every(Number.isFinite) || p < 0.1 || p > 0.5 || terms < 1 || terms > 12) return 'Keep p between 0.1 and 0.5 and use 1 to 12 terms.'
      return { p, terms: Math.round(terms), basis: 'sine' }
    }
  },
  listen(state) {
    const model = stringModes(state), kept = model.coefficients.filter(c => c.used && Math.abs(c.c) > 1e-6)
    const total = kept.reduce((acc, c) => acc + Math.abs(c.c), 0) || 1
    return {
      label: kept.length ? `Playing the plucked string: ${kept.map(c => fmt(c.f, 0)).join(', ')} Hz, with the strengths of the bars.` : 'Nothing rings: every mode in this pluck has been removed.',
      tones: kept.map(c => ({ f: c.f, gain: Math.abs(c.c) / total, duration: 2.6 / Math.sqrt(c.n), decay: true }))
    }
  },
  view(state, { w }) {
    const phone = w < 400, hide = this.predict.when(state) && !state.revealed
    const model = stringModes(state), Lm = guitarLesson.L, sine = state.basis === 'sine'
    const tms = sine ? state.t : 0

    // The string: the exact shape (dashed) and the chosen fit; nodes marked for the touch.
    const h = 220, X0 = 22, X1 = w - 22, mid = 100, scale = 15, SX = s => X0 + s * (X1 - X0)
    const ss = ticks(0, 1, 1 / 240)
    let scene = seg(X0, mid, X1, mid, 'st-guide') + `<rect class="art-wall" x="${X0 - 10}" y="${mid - 30}" width="10" height="60" rx="2"/><rect class="art-wall" x="${X1}" y="${mid - 30}" width="10" height="60" rx="2"/>`
    const exact = ss.map(s => model.exact(s, tms))
    scene += `<g class="st-dashed">${poly(ss.map((s, i) => [SX(s), mid - exact[i] * scale]), 'st-line q-neutral st-thin st-faint')}</g>`
    let fit
    if (sine) fit = ss.map(s => model.partial(s, tms))
    else {
      const target = gridS.map(s => model.exact(s, 0)), { B, c } = fitCoefficients(state.basis, target, state.terms)
      const values = gridS.map((_, i) => B.reduce((acc, f, k) => acc + c[k] * f[i], 0))
      fit = ss.map(s => values[Math.round(s * GRID)])
    }
    scene += poly(ss.map((s, i) => [SX(s), mid - fit[i] * scale]), 'st-line q-displacement')
    if (state.touch) scene += seg(SX(0.5), mid - 40, SX(0.5), mid - 12, 'st-line q-force') + text(SX(0.5), mid - 46, 'light touch: a node', { anchor: 'middle', q: 'force', cls: 'st-tick st-halo' })
    if (sine && state.terms === 1 && !state.touch) scene += dot(SX(0), mid, 'st-fill q-neutral', 3.5) + dot(SX(1), mid, 'st-fill q-neutral', 3.5)
    scene += text(14, 22, sine ? `t = ${fmt(tms, 2)} ms` : 'shape at release (a polynomial fit has no time evolution of its own)', { cls: 'st-tick st-halo' })
    scene += ticks(0, 0.6, 0.1).map(x => text(SX(x / Lm), h - 10, fmt(x, 1) + ' m', { anchor: 'middle', cls: 'st-tick' })).join('')
    scene += text(w - 14, h - 34, `bold: ${state.terms} ${sine ? 'mode' : 'term'}${state.terms > 1 ? 's' : ''}; dashed: the exact motion`, { anchor: 'end', cls: 'st-tick' })

    // Projection: the sine coefficients c_n (mm), with the ones in use solid; Parseval's error.
    const P = plot({ w, h: 230, x: [0.3, 12.7], y: [-2, 4], xTicks: ticks(1, 12, 1), yTicks: ticks(-2, 4, 1), xLabel: 'n', yLabel: 'c_n (mm)' })
    let proj = P.frame
    const bw = (P.X(1) - P.X(0)) * 0.56
    for (const c of model.coefficients) {
      const x = P.X(c.n) - bw / 2, y0 = P.Y(0), y1 = P.Y(Math.max(-2, Math.min(4, c.c)))
      proj += rect(c.used ? 'st-bar q-displacement' : 'st-bar-outline q-displacement', x, Math.min(y0, y1), bw, Math.abs(y1 - y0))
      if (!c.kept && Math.abs(c.c) > 0.05) proj += seg(x - 2, Math.min(y0, y1) - 2, x + bw + 2, Math.max(y0, y1) + 2, 'st-line q-force st-thin')
      if (!phone || c.n % 2) proj += text(P.X(c.n), P.Y(-2) - 4, hide ? '' : fmt(c.f, 0), { anchor: 'middle', cls: 'st-tick' })
    }
    proj += text(P.X(12.6), 36, hide ? 'frequencies hidden until you predict' : `frequency (Hz) under each bar; error ‖y − y_N‖/‖y‖ = ${fmt(model.error * 100, 1)}%`, { anchor: 'end', cls: 'st-tick st-halo' })
    if (state.touch) proj += text(P.X(12.6), 54, 'struck through: odd modes damped by the touch', { anchor: 'end', q: 'force', cls: 'st-tick st-halo' })

    // Basis: how the first three coefficients move as terms are added, and the Gram matrix of cosines.
    const count = sine ? Math.min(state.terms, 12) : state.terms
    const target = gridS.map(s => model.exact(s, 0))
    const paths = [0, 1, 2].map(() => [])
    for (let k = 1; k <= count; k++) {
      const { c } = fitCoefficients(state.basis, target, k)
      for (let j = 0; j < 3; j++) if (j < k) paths[j].push([k, c[j]])
    }
    const flat = paths.flat().map(([, value]) => value), lo = Math.min(-1, ...flat), hi = Math.max(1, ...flat)
    const span = Math.max(Math.abs(lo), Math.abs(hi)), lim = span > 40 ? Math.ceil(span / 20) * 20 : span > 8 ? Math.ceil(span / 4) * 4 : Math.ceil(span)
    const B = plot({ w, h: 210, x: [0.6, Math.max(2, count) + 0.4], y: [-lim, lim], xTicks: ticks(1, Math.max(2, count), 1), yTicks: ticks(-lim, lim, lim / 2), xLabel: 'terms used', yLabel: 'first three coefficients' })
    let basis = B.frame
    const tone = ['q-displacement', 'q-energy', 'q-velocity']
    paths.forEach((path, j) => {
      if (path.length > 1) basis += poly(path.map(([k, value]) => [B.X(k), B.Y(value)]), 'st-line st-fine ' + tone[j])
      for (const [k, value] of path) basis += dot(B.X(k), B.Y(value), 'st-fill ' + tone[j], 3)
      if (path.length) basis += text(B.X(path.at(-1)[0]) + 6, Math.min(B.Y(-lim) - 16, Math.max(30, B.Y(path.at(-1)[1]) + 4)), 'c' + (j + 1), { q: tone[j].slice(2), cls: 'st-tick st-halo' })
    })
    const cos = gramCosines(basisFunctions(state.basis, Math.max(3, count)))
    const cell = phone ? 40 : 46, gx = w - 3 * cell - 20, gy = phone ? 262 : 226, gt = phone ? 222 : 226
    let gram = text(gx - 10, gy + cell * 1.5 + 4, 'cos θ_ij', { anchor: 'end', cls: 'st-tick' })
    cos.forEach((row, i) => row.forEach((value, j) => {
      gram += rect('st-bar-outline q-' + (Math.abs(value - (i === j ? 1 : 0)) < 0.01 ? 'energy' : 'force'), gx + j * cell, gy + i * cell, cell - 3, cell - 3)
      gram += text(gx + j * cell + cell / 2 - 1.5, gy + i * cell + cell / 2 + 3, fmt(value, 2), { anchor: 'middle', cls: 'st-tick' })
    }))
    gram += text(14, gt + 14, { sine: 'sines: orthogonal, and modes', poly: 'raw polynomials: not orthogonal', gs: 'after Gram–Schmidt: orthogonal' }[state.basis], { cls: 'st-strong' })
    gram += text(14, gt + 32, { sine: 'each evolves as cos ω_n t on its own', poly: 'each new term shifts the earlier ones', gs: 'but not eigenfunctions: no mode-by-mode motion' }[state.basis], { cls: 'st-tick' })
    basis += gram

    const c3 = model.coefficients.slice(0, 3)
    const rows = [
      ...line(phone, mml.v('y', 'displacement'), mml.o('='), mml.v('φ'), mml.paren(mml.v('x')), mml.up('cos'), mml.v('ω'), mml.v('t'), mml.o('⇒'), mml.o('−'), mml.sup(mml.v('φ'), mml.o('″')), mml.o('='), mml.sup(mml.paren(mml.frac(mml.v('ω'), mml.v('v'))), mml.n(2)), mml.v('φ'), mml.t(', '), BR, mml.v('φ'), mml.paren(mml.n(0)), mml.o('='), mml.v('φ'), mml.paren(mml.v('L')), mml.o('='), mml.n(0)),
      ...line(phone, mml.sub(mml.v('φ'), mml.v('n')), mml.o('='), mml.up('sin'), mml.frac(mml.row(mml.v('n'), mml.v('π'), mml.v('x')), mml.v('L')), mml.t(',  '), mml.sub(mml.v('f'), mml.v('n')), mml.o('='), mml.frac(mml.row(mml.v('n'), mml.v('v')), mml.row(mml.n(2), mml.v('L'))), mml.o('='), mml.v('n'), mml.o('×'), mml.n(hide ? '?' : fmt(model.f1, 0)), mml.u('Hz')),
      ...line(phone, mml.int(mml.n(0), mml.v('L')), mml.sub(mml.v('φ'), mml.v('m')), mml.sub(mml.v('φ'), mml.v('n')), mml.d(mml.v('x')), mml.o('='), mml.frac(mml.v('L'), mml.n(2)), mml.sub(mml.v('δ'), mml.row(mml.v('m'), mml.v('n'))), BR,
        mml.sub(mml.v('c', 'energy'), mml.v('n')), mml.o('='), mml.frac(mml.n(2), mml.v('L')), mml.int(mml.n(0), mml.v('L')), mml.sub(mml.v('y', 'displacement'), mml.n(0)), mml.sub(mml.v('φ'), mml.v('n')), mml.d(mml.v('x')), mml.o(':'), mml.sp,
        ...c3.flatMap((c, i) => [...(i ? [mml.t(', ')] : []), mml.n(fmt(c.c, 2), 'energy')]), mml.u('mm')),
      ...line(phone, mml.v('y', 'displacement'), mml.paren(mml.row(mml.v('x'), mml.t(','), mml.v('t'))), mml.o('='), mml.sum(mml.row(mml.v('n')), ''), mml.sub(mml.v('c', 'energy'), mml.v('n')), mml.sub(mml.v('φ'), mml.v('n')), mml.paren(mml.v('x')), mml.up('cos'), mml.sub(mml.v('ω'), mml.v('n')), mml.v('t'), BR,
        mml.frac(mml.row(mml.o('‖'), mml.v('y'), mml.o('−'), mml.sub(mml.v('y'), mml.v('N')), mml.o('‖')), mml.row(mml.o('‖'), mml.v('y'), mml.o('‖'))), mml.o('='), mml.n(fmt(model.error * 100, 1)), mml.u('%'))
    ]
    if (!sine) {
      const g = gramCosines(basisFunctions(state.basis, 3)).map(row => row.map(value => mml.n(fmt(value, 2))))
      rows.push(...line(phone, ...(state.basis === 'gs' ? [mml.sub(mml.v('e'), mml.v('k')), mml.o('='), mml.sub(mml.v('b'), mml.v('k')), mml.o('−'), mml.sum(mml.row(mml.v('j'), mml.o('<'), mml.v('k')), ''), mml.frac(mml.row(mml.o('⟨'), mml.sub(mml.v('b'), mml.v('k')), mml.t(', '), mml.sub(mml.v('e'), mml.v('j')), mml.o('⟩')), mml.row(mml.o('⟨'), mml.sub(mml.v('e'), mml.v('j')), mml.t(', '), mml.sub(mml.v('e'), mml.v('j')), mml.o('⟩'))), mml.sub(mml.v('e'), mml.v('j')), BR] : [mml.sub(mml.v('b'), mml.v('k')), mml.o('='), mml.sup(mml.v('s'), mml.v('k')), mml.paren(mml.row(mml.n(1), mml.o('−'), mml.v('s'))), BR]),
        mml.t('cosines '), mml.matrix(g)))
    }
    const used = model.coefficients.filter(c => c.used)
    const summary = `Guitar string 0.65 m, plucked 4 mm at ${fmt(state.p, 2)} of its length${state.touch ? ', touched lightly at the middle' : ''}. ` +
      (sine ? `${state.terms} sine term${state.terms > 1 ? 's' : ''} (${used.length} ringing) capture all but ${fmt(model.error * 100, 1)}% of the shape. ` : `${state.terms} ${state.basis === 'gs' ? 'orthogonalised' : 'raw'} polynomial terms fit the shape at release. `) +
      (hide ? 'The frequencies are hidden until you predict.' : `Lowest ringing frequency ${fmt(model.coefficients.find(c => c.kept && Math.abs(c.c) > 1e-9)?.f ?? 0, 0)} Hz.`)
    return {
      panels: [
        { id: 'string', label: 'The string', svg: svg(w, h, 'A guitar string fixed at both ends: the exact motion dashed and the sum of the chosen terms bold. ' + summary, scene) },
        { id: 'projection', label: 'Projection', svg: svg(w, 230, 'Bars of the sine coefficients of the pluck for modes 1 to 12, solid where used. ' + summary, proj) },
        { id: 'basis', label: 'Basis', svg: svg(w, (phone ? 262 : 226) + 3 * (phone ? 40 : 46) + 8, `How the first three coefficients change as terms are added, in the ${state.basis === 'sine' ? 'sine' : state.basis === 'gs' ? 'Gram–Schmidt' : 'raw polynomial'} basis, and the cosines between the first three basis functions.`, basis) }
      ], equation: mml.math(...rows), summary
    }
  }
}

// ---- 3. Sound: beats, a spectrum as a change of basis, and a moving source -----------------------------------
export const soundLesson = { f1: 258, f2: 262, window: 250, u: 0, c: 343 }
// Beats: cos a + cos b = 2 cos((a − b)/2) cos((a + b)/2): a tone at the mean inside an envelope at |f₁ − f₂|.
export const beatRate = ({ f1, f2 }) => Math.abs(f1 - f2)
export const heardPitch = ({ f1, f2 }) => (f1 + f2) / 2
// The spectrum of a window of T ms sampled at fs: |X(f)| scaled so a lone unit tone peaks at 1.
const FS = 2000
const spectrumCache = new Map()
export function spectrum({ f1, f2, window }, freqs) {
  const key = [f1, f2, window, freqs[0], freqs.at(-1), freqs.length].join('|')
  if (spectrumCache.has(key)) return spectrumCache.get(key)
  const N = Math.round(FS * window / 1000), x = Array.from({ length: N }, (_, n) => Math.cos(tau * f1 * n / FS) + Math.cos(tau * f2 * n / FS))
  const out = freqs.map(f => { let re = 0, im = 0; for (let n = 0; n < N; n++) { const a = tau * f * n / FS; re += x[n] * Math.cos(a); im -= x[n] * Math.sin(a) } return 2 * Math.hypot(re, im) / N })
  if (spectrumCache.size > 60) spectrumCache.clear()
  spectrumCache.set(key, out)
  return out
}
// Two peaks are told apart once the window lasts about 1/|Δf| (the first zero of one sits on the other's peak).
export const resolved = ({ f1, f2, window }) => window / 1000 >= 1 / Math.max(beatRate({ f1, f2 }), 1e-9) - 1e-9
// A source moving at u toward (ahead) or away from (behind) a still listener: f_obs = f c/(c ∓ u).
export const doppler = ({ f1, u, c = soundLesson.c }) => ({ ahead: f1 * c / (c - u), behind: f1 * c / (c + u) })

const sound = {
  id: 'physics-wave-sound', title: 'Beats, spectra and a moving source', legend: ['displacement', 'energy', 'velocity', 'time'],
  initial: { ...soundLesson, t: 0.05, _tab: 'beats' },
  clock: () => ({ key: 't', min: 0, max: 1, step: 0.001, unit: 's', label: 't (time)', speed: 0.25 }),
  normalize: state => ({ ...state, f1: Number(state.f1), f2: Number(state.f2), window: Number(state.window), u: Number(state.u) }),
  controls: [
    { key: 'f1', kind: 'range', label: 'Tone 1', min: 250, max: 270, step: 0.5, unit: ' Hz' },
    { key: 'f2', kind: 'range', label: 'Tone 2', min: 250, max: 270, step: 0.5, unit: ' Hz' },
    { key: 'window', kind: 'range', label: 'Listening window', min: 50, max: 1000, step: 10, unit: ' ms' },
    { key: 'u', kind: 'range', label: 'Source speed (Doppler)', min: 0, max: 120, step: 5, unit: ' m/s' }],
  steps: [
    { title: 'Predict what you hear', text: 'Two tuning forks sound 258 Hz and 262 Hz together. Before the trace appears, predict how many times a second the loudness swells, and the pitch you hear.', set: { t: 0.05, _tab: 'beats' } },
    { title: 'A sum is a product', text: '$cos 2πf₁t + cos 2πf₂t = 2 cos(2π ½Δf t) cos(2π f̄ t)$. You hear the mean, 260 Hz, inside a slow envelope. The loudness peaks whenever the envelope is ±2, twice per envelope cycle: $|f₁ − f₂|$ = 4 beats a second, with silence at 0.125 s.', set: { t: 0.125, _tab: 'beats', revealed: true } },
    { title: 'Up close: the carrier inside the envelope', text: 'Zoom to 20 ms. The two [[displacement:pressure]] waves start in step and slip by a quarter cycle every $1/(4Δf)$ = 62.5 ms. In step they add; half a cycle apart they cancel. Scrub the clock and watch the slip.', set: { t: 0.11, _tab: 'zoom', revealed: true } },
    { title: 'A spectrum is a change of basis', text: 'Sample one second at 2000 Hz: 2000 numbers. The vectors $e^(2πikn/N)$ are orthogonal, so projecting the samples on them, $X_k = Σ_n x_n e^(−2πikn/N)$, is just a rotation of coordinates: nothing is lost, and the two tones stand out as two [[energy:peaks]].', set: { window: 1000, _tab: 'spectrum', revealed: true } },
    { title: 'Short listening blurs the peaks', text: 'Shorten the window to 150 ms. The bins are now $1/T$ ≈ 6.7 Hz apart and each peak is about that wide, so 258 and 262 Hz merge into one. Separating two frequencies $Δf$ apart takes about $1/Δf$ of listening: 250 ms here, one beat.', set: { window: 150, _tab: 'spectrum', revealed: true } },
    { title: 'A moving source squeezes the crests', text: 'Move the source at 40 m/s toward a listener on the right. Each crest leaves from further along, so they bunch up ahead and spread behind. Emitted at $τ$, a crest arrives at $t = τ + (D − uτ)/c$, so $dt/dτ = 1 − u/c$ and the heard frequency is $f/(1 − u/c)$. The speed of sound has not changed.', set: { u: 40, _tab: 'doppler', revealed: true } }
  ],
  predict: {
    title: 'Predict what you hear',
    prompt: '258 Hz and 262 Hz sounded together:',
    when: state => state._step === 0,
    // Both tones range over 250–270 Hz, so the beat rate can reach 20 per second; the slider covers all of it.
    levels: () => [{ label: 'loudness swells per second', min: 0, max: 20, step: 0.5 }, { label: 'pitch you hear (Hz)', min: 250, max: 270, step: 1 }],
    verdict(state, [beats, pitch]) {
      const b = beatRate(state), f = heardPitch(state), right = Math.abs(beats - b) <= 0.5 && Math.abs(pitch - f) <= 1
      return (right ? 'Both right. ' : '') + `The envelope 2 cos(2π·${fmt(b / 2, 2)}·t) swells to full size ${fmt(b, 1)} times a second (it reaches +2 and −2 once each per cycle), and the tone inside it is the mean, ${fmt(f, 1)} Hz.` +
        (Math.abs(beats - b / 2) <= 0.25 && b > 0 ? ' Half the difference is the envelope’s own frequency, but loudness peaks twice per envelope cycle.' : '') + (Math.abs(beats - 2 * b) <= 0.5 ? ' The beat rate is the difference, not twice it.' : '')
    }
  },
  explain: {
    prompt: 'Why can a short recording not tell 258 Hz from 262 Hz, while a one-second recording can?',
    expert: 'A spectrum projects the samples onto orthogonal complex exponentials, a change of basis. With a window of length T the exponentials that stay orthogonal are spaced 1/T apart, and each tone spreads over about 1/T. Two tones 4 Hz apart drift a full cycle apart only after 1/4 s; before that they look like one tone, so separating them takes about 1/Δf of listening.',
    ideas: [
      { text: 'A spectrum is a projection onto orthogonal exponentials (a change of basis).', words: ['project', 'orthogonal', 'basis', 'fourier', 'dft', 'transform'] },
      { text: 'The frequency spacing (resolution) is about 1/T.', words: ['1/t', 'resolution', 'spacing', 'bin', 'width'] },
      { text: 'Tones Δf apart need about 1/Δf to drift a cycle apart.', words: ['1/δf', '1/Δf', 'drift', 'beat', 'quarter second', '0.25', '250'] }
    ]
  },
  python: {
    names: ['f1', 'f2', 'window'],
    code: state => `from math import cos, sin, pi, hypot\n# Two tones (Hz) and the listening window (ms), sampled at 2000 Hz.\nf1 = ${state.f1}\nf2 = ${state.f2}\nwindow = ${state.window}\n\nfs = 2000\nN = round(fs * window / 1000)\nx = [cos(2 * pi * f1 * n / fs) + cos(2 * pi * f2 * n / fs) for n in range(N)]\nprint("beats per second", abs(f1 - f2), "; pitch", (f1 + f2) / 2, "Hz; bins", round(1000 / window, 2), "Hz apart")\nfor k in range(N // 2):\n    f = k * fs / N\n    if 240 <= f <= 280:\n        re = sum(x[n] * cos(2 * pi * k * n / N) for n in range(N))\n        im = sum(x[n] * sin(2 * pi * k * n / N) for n in range(N))\n        if 2 * hypot(re, im) / N > 0.4:\n            print(round(f, 2), "Hz", round(2 * hypot(re, im) / N, 2))`,
    read({ f1, f2, window }) {
      if (![f1, f2, window].every(Number.isFinite) || f1 < 250 || f1 > 270 || f2 < 250 || f2 > 270 || window < 50 || window > 1000) return 'Keep both tones between 250 and 270 Hz and the window between 50 and 1000 ms.'
      return { f1, f2, window }
    }
  },
  listen(state) {
    if (state._tab === 'doppler' && state.u > 0) {
      const d = doppler(state)
      return { label: `A source passing at ${fmt(state.u)} m/s: ${fmt(d.ahead, 1)} Hz as it approaches, then ${fmt(d.behind, 1)} Hz as it recedes.`,
        tones: [{ f: d.ahead, gain: 0.8, duration: 1.4 }, { f: d.behind, gain: 0.8, start: 1.4, duration: 1.4 }] }
    }
    return { label: `Playing ${fmt(state.f1, 1)} and ${fmt(state.f2, 1)} Hz together for four seconds: listen for ${fmt(beatRate(state), 1)} beats a second.`,
      tones: [{ f: state.f1, gain: 0.5, duration: 4 }, { f: state.f2, gain: 0.5, duration: 4 }] }
  },
  view(state, { w }) {
    const phone = w < 400, hide = this.predict.when(state) && !state.revealed
    const { f1, f2 } = state, b = beatRate(state), fbar = heardPitch(state), t = state.t
    const envelope = s => 2 * Math.cos(Math.PI * (f1 - f2) * s)

    // Beats: one second of the envelope band (the 260 Hz carrier is too dense to draw at this scale).
    const G = plot({ w, h: 210, x: [0, 1], y: [-2.4, 2.4], xTicks: ticks(0, 1, 0.25), yTicks: ticks(-2, 2, 1), xLabel: 't (s)', yLabel: 'pressure (sum of two unit tones)' })
    let beats = G.frame
    if (hide) beats += text(G.X(0.5), G.Y(0.4), 'Predict the beats and the pitch first', { anchor: 'middle', cls: 'st-tick' })
    else {
      const ss = ticks(0, 1, 1 / 400), top = ss.map(s => [G.X(s), G.Y(Math.abs(envelope(s)))]), bottom = ss.map(s => [G.X(s), G.Y(-Math.abs(envelope(s)))])
      beats += area([...top, ...bottom.reverse()], 'st-area q-displacement')
      beats += `<g class="st-dashed">${poly(ss.map(s => [G.X(s), G.Y(envelope(s))]), 'st-line q-energy st-thin')}</g>`
      if (b > 0) for (const s of ticks(0, 1, 1 / b)) beats += dot(G.X(s), G.Y(Math.abs(envelope(s))), 'st-fill q-energy', 3)
      beats += text(G.X(1) - 4, 36, `${fmt(b, 1)} swells a second; tone ${fmt(fbar, 1)} Hz`, { anchor: 'end', cls: 'st-tick st-halo' })
    }
    beats += G.cursor(t)

    // Zoom: 20 ms around now, the two tones faint and their sum bold.
    const z0 = Math.max(0, Math.min(1 - 0.02, t - 0.01)), Z = plot({ w, h: 210, x: [0, 20], y: [-2.4, 2.4], xTicks: ticks(0, 20, 5), yTicks: ticks(-2, 2, 1), xLabel: `ms after ${fmt(z0 * 1000, 0)} ms`, yLabel: 'pressure' })
    const zs = ticks(0, 20, 20 / 500)
    let zoom = Z.frame + `<g class="st-faint">${poly(zs.map(m => [Z.X(m), Z.Y(Math.cos(tau * f1 * (z0 + m / 1000)))]), 'st-line q-displacement st-fine')}${poly(zs.map(m => [Z.X(m), Z.Y(Math.cos(tau * f2 * (z0 + m / 1000)))]), 'st-line q-velocity st-fine')}</g>`
    zoom += poly(zs.map(m => [Z.X(m), Z.Y(Math.cos(tau * f1 * (z0 + m / 1000)) + Math.cos(tau * f2 * (z0 + m / 1000)))]), 'st-line q-displacement')
    if (!hide) zoom += `<g class="st-dashed">${poly(zs.map(m => [Z.X(m), Z.Y(envelope(z0 + m / 1000))]), 'st-line q-energy st-thin')}${poly(zs.map(m => [Z.X(m), Z.Y(-envelope(z0 + m / 1000))]), 'st-line q-energy st-thin')}</g>`
    zoom += Z.cursor((t - z0) * 1000)
    const slip = ((f2 - f1) * t % 1 + 1) % 1
    zoom += text(Z.X(20) - 4, 36, `tone 2 has slipped ${fmt(slip * 360, 0)}° on tone 1`, { anchor: 'end', cls: 'st-tick st-halo' })

    // Spectrum: |X(f)| from 240 to 280 Hz, with the DFT bins (spacing 1/T) as dots.
    const freqs = ticks(240, 280, 0.1), mag = spectrum(state, freqs), S = plot({ w, h: 230, x: [240, 280], y: [0, 2.2], xTicks: ticks(240, 280, 10), yTicks: ticks(0, 2, 0.5), xLabel: 'f (Hz)', yLabel: '|X(f)| (scaled)' })
    let spec = S.frame + area([[S.X(240), S.Y(0)], ...freqs.map((f, i) => [S.X(f), S.Y(Math.min(2.2, mag[i]))]), [S.X(280), S.Y(0)]], 'st-area q-energy') + poly(freqs.map((f, i) => [S.X(f), S.Y(Math.min(2.2, mag[i]))]), 'st-line q-energy st-fine')
    const df = 1000 / state.window, bins = ticks(Math.ceil(240 / df) * df, 280, df).filter(f => f <= 280)
    if (bins.length <= 120) { const binMag = spectrum(state, bins); bins.forEach((f, i) => { spec += seg(S.X(f), S.Y(0), S.X(f), S.Y(Math.min(2.2, binMag[i])), 'st-line q-time st-fine') + dot(S.X(f), S.Y(Math.min(2.2, binMag[i])), 'st-fill q-time', 2.4) }) }
    for (const f of [f1, f2]) spec += seg(S.X(f), S.Y(2.12), S.X(f), S.Y(1.98), 'st-line q-displacement')
    spec += text(S.X(280) - 4, 36, resolved(state) ? `T = ${fmt(state.window)} ms ≥ 1/Δf: two peaks` : `T = ${fmt(state.window)} ms < 1/Δf = ${fmt(1000 / Math.max(b, 1e-9), 0)} ms: one blur`, { anchor: 'end', cls: 'st-strong st-halo' })
    spec += text(S.X(280) - 4, 54, `bins every 1/T = ${fmt(df, 2)} Hz`, { anchor: 'end', q: 'time', cls: 'st-tick st-halo' })

    // Doppler: wavefronts from a moving source, bunched ahead and spread behind. Scaled: λ₀ is 30 px.
    const h = 230, cy = 112, lam = phone ? 22 : 30, ratio = state.u / soundLesson.c, sx = w / 2 + (phone ? 10 : 20), phase = (t * 3) % 1
    let dop = seg(10, cy, w - 10, cy, 'st-guide')
    for (let k = 0; k < 9; k++) {
      const age = k + phase, radius = age * lam, centre = sx - age * lam * ratio
      if (radius > 2) dop += `<circle class="st-line q-displacement st-fine${k > 5 ? ' st-faint' : ''}" cx="${centre.toFixed(1)}" cy="${cy}" r="${radius.toFixed(1)}" fill="none"/>`
    }
    dop += `<rect class="art-cart-a" x="${sx - 12}" y="${cy - 9}" width="24" height="18" rx="4"/>`
    if (state.u > 0) dop += arrow(sx, cy - 26, sx + 18 + state.u * 0.4, cy - 26, 'velocity', { width: 2.5 }) + text(sx + 22 + state.u * 0.4, cy - 22, `u = ${fmt(state.u)} m/s`, { q: 'velocity', ...halo })
    const d = doppler(state)
    dop += text(w - 12, h - 30, `ahead: ${fmt(d.ahead, 1)} Hz`, { anchor: 'end', cls: 'st-strong st-halo' }) + text(12, h - 30, `behind: ${fmt(d.behind, 1)} Hz`, { cls: 'st-strong st-halo' })
    dop += text(w - 12, h - 12, `λ ahead ${fmt((soundLesson.c - state.u) / f1, 3)} m`, { anchor: 'end', cls: 'st-tick st-halo' }) + text(12, h - 12, `λ behind ${fmt((soundLesson.c + state.u) / f1, 3)} m`, { cls: 'st-tick st-halo' })
    dop += text(12, 22, `source ${fmt(f1, 1)} Hz; sound speed ${soundLesson.c} m/s in still air`, { cls: 'st-tick st-halo' })

    const rows = [
      ...line(phone, mml.up('cos'), mml.n(2), mml.v('π'), mml.sub(mml.v('f'), mml.n(1)), mml.v('t'), mml.o('+'), mml.up('cos'), mml.n(2), mml.v('π'), mml.sub(mml.v('f'), mml.n(2)), mml.v('t'), BR, mml.o('='),
        mml.n(2), mml.up('cos'), mml.paren(mml.row(mml.n(2), mml.v('π'), mml.frac(mml.row(mml.v('Δ'), mml.v('f')), mml.n(2)), mml.v('t'))), mml.up('cos'), mml.paren(mml.row(mml.n(2), mml.v('π'), mml.v('f̄'), mml.v('t')))),
      ...line(phone, mml.t('beats '), mml.o('='), mml.o('|'), mml.sub(mml.v('f'), mml.n(1)), mml.o('−'), mml.sub(mml.v('f'), mml.n(2)), mml.o('|'), mml.o('='), mml.n(hide ? '?' : fmt(b, 1), 'energy'), mml.u('Hz'), BR,
        mml.v('f̄'), mml.o('='), mml.n(hide ? '?' : fmt(fbar, 1)), mml.u('Hz')),
      ...line(phone, mml.sub(mml.v('X', 'energy'), mml.v('k')), mml.o('='), mml.sum(mml.row(mml.v('n'), mml.o('='), mml.n(0)), mml.row(mml.v('N'), mml.o('−'), mml.n(1))), mml.sub(mml.v('x', 'displacement'), mml.v('n')), mml.sup(mml.v('e'), mml.row(mml.o('−'), mml.n(2), mml.v('π'), mml.v('i'), mml.v('k'), mml.v('n'), mml.o('/'), mml.v('N'))), BR,
        mml.sup(mml.v('F'), mml.o('*')), mml.v('F'), mml.o('='), mml.v('N'), mml.v('I')),
      ...line(phone, mml.v('N'), mml.o('='), mml.n(Math.round(FS * state.window / 1000)), mml.t(',  '), mml.v('Δ'), mml.sub(mml.v('f'), mml.up('bin')), mml.o('='), mml.frac(mml.n(1), mml.v('T')), mml.o('='), mml.n(fmt(df, 2)), mml.u('Hz')),
      ...line(phone, mml.v('t'), mml.o('='), mml.v('τ'), mml.o('+'), mml.frac(mml.row(mml.v('D'), mml.o('−'), mml.v('u', 'velocity'), mml.v('τ')), mml.v('c')), mml.o('⇒'), mml.frac(mml.row(mml.d(mml.v('τ'))), mml.row(mml.d(mml.v('t')))), mml.o('='), mml.frac(mml.n(1), mml.row(mml.n(1), mml.o('−'), mml.v('u', 'velocity'), mml.o('/'), mml.v('c'))), BR,
        mml.sub(mml.v('f'), mml.up('obs')), mml.o('='), mml.v('f'), mml.frac(mml.row(mml.d(mml.v('τ'))), mml.row(mml.d(mml.v('t')))), mml.o('='), mml.n(fmt(d.ahead, 1)), mml.u('Hz'))
    ]
    const summary = `Tones ${fmt(f1, 1)} and ${fmt(f2, 1)} Hz. ` + (hide ? 'The beat rate and pitch are hidden until you predict. ' : `You hear ${fmt(fbar, 1)} Hz swelling ${fmt(b, 1)} times a second. `) +
      `A ${fmt(state.window)} ms window ${resolved(state) ? 'separates the two peaks' : 'blurs them into one'}. A source at ${fmt(state.u)} m/s is heard at ${fmt(d.ahead, 1)} Hz ahead and ${fmt(d.behind, 1)} Hz behind.`
    return {
      panels: [
        { id: 'beats', label: 'Beats', svg: svg(w, 210, hide ? 'One second of the summed tones, hidden until you predict.' : `One second of two summed tones: a band of the ${fmt(fbar, 1)} Hz tone inside an envelope that swells ${fmt(b, 1)} times a second.`, beats) },
        { id: 'zoom', label: 'Zoom', svg: svg(w, 210, 'Twenty milliseconds of the two tones, faint, and their sum, bold.', zoom) },
        { id: 'spectrum', label: 'Spectrum', svg: svg(w, 230, `The spectrum of a ${fmt(state.window)} ms recording from 240 to 280 Hz, with the DFT bins as dots. ` + (resolved(state) ? 'Two peaks are separate.' : 'The two peaks merge.'), spec) },
        { id: 'doppler', label: 'Doppler', svg: svg(w, h, `Wavefronts from a source moving right at ${fmt(state.u)} m/s: bunched ahead, spread behind.`, dop) }
      ], equation: mml.math(...rows), summary
    }
  }
}

export const interferenceStages = { [superpose.id]: superpose, [standing.id]: standing, [sound.id]: sound }
