// Stages for the Work, energy, momentum and impulse chapter, built on calculus and linear algebra:
// work is a line integral approximated by Riemann sums of dot products; force is minus the gradient of a
// potential; motion is a trajectory in phase space whose equilibria are classified by the eigenvalues of a
// Jacobian; impulse is the time integral of force; and a collision is a linear map on the velocity vector
// whose eigenvectors (total momentum, relative velocity) diagonalise it. Lesson numbers are checked by tests.
import { area, arrow, dot, fmt, mml, plot, poly, seg, signed, svg, text, ticks } from './physics-stage.mjs'
import { artDefs, pin, puck, wash } from './physics-art.mjs'

const g0 = 10
const halo = { cls: 'st-halo' }
const dotv = (a, b) => a[0] * b[0] + a[1] * b[1]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const scale = (a, k) => [a[0] * k, a[1] * k]
const norm = a => Math.hypot(a[0], a[1])
const unit = a => { const n = norm(a) || 1; return [a[0] / n, a[1] / n] }

// ---- 1. Work as a line integral ------------------------------------------------------------------------------
// A 2 kg sled moving at 2 m/s (K = 4 J) is dragged from A to B along one of three paths, seen from above.
export const workLesson = { m: 2, v0: 2, P: 5, f: 1, rope: { F: 10, angle: 60 }, k: 2 }

const span = force => force === 'rope' ? 4 : 3
// Each path is r(u) for u in [0, 1], with its derivative; arc length comes from integrating |r'(u)|.
export function pathAt(path, u, L) {
  if (path === 'arc') {
    const a = Math.PI * (1 - u), R = L / 2
    return { r: [R + R * Math.cos(a), R * Math.sin(a)], dr: [R * Math.PI * Math.sin(a), -R * Math.PI * Math.cos(a)] }
  }
  if (path === 'detour') {
    const h = L / 2, total = 2 * h + L, s = u * total
    if (s < h) return { r: [0, s], dr: [0, total] }
    if (s < h + L) return { r: [s - h, h], dr: [total, 0] }
    return { r: [L, h - (s - h - L)], dr: [0, -total] }
  }
  return { r: [u * L, 0], dr: [L, 0] }
}
export const pathLength = (path, L) => path === 'arc' ? Math.PI * L / 2 : path === 'detour' ? 2 * L : L

// The force on the sled at a point, given the direction of motion (friction opposes it).
export function forceAt(force, r, tangent, { P = workLesson.P, f = workLesson.f } = {}) {
  if (force === 'rope') {
    // The rope keeps 60° to the x axis: the same geometry as the lesson's tilted rope, laid flat.
    const a = workLesson.rope.angle * Math.PI / 180
    return { total: [workLesson.rope.F * Math.cos(a), workLesson.rope.F * Math.sin(a)], parts: [['rope', [workLesson.rope.F * Math.cos(a), workLesson.rope.F * Math.sin(a)]]] }
  }
  if (force === 'spring') {
    const peg = [1.5, -0.8]
    const F = scale(sub(r, peg), -workLesson.k)
    return { total: F, parts: [['spring', F]] }
  }
  const pull = [P, 0], drag = scale(tangent, -f)
  return { total: [pull[0] + drag[0], pull[1] + drag[1]], parts: [['pull', pull], ['friction', drag]] }
}

// Work of each force from A to the point at parameter u, by a fine midpoint sum (the "exact" value), and the
// N-slice Riemann sum Σ F(r_i*) · Δr_i that the stage draws.
export function workAlong(state, uEnd = 1, n = 600) {
  const L = span(state.force), totals = {}
  let net = 0
  for (let i = 0; i < n; i++) {
    const u0 = uEnd * i / n, u1 = uEnd * (i + 1) / n, mid = pathAt(state.path, (u0 + u1) / 2, L)
    const step = sub(pathAt(state.path, u1, L).r, pathAt(state.path, u0, L).r)
    const F = forceAt(state.force, mid.r, unit(mid.dr), state)
    for (const [name, vector] of F.parts) totals[name] = (totals[name] ?? 0) + dotv(vector, step)
    net += dotv(F.total, step)
  }
  return { totals, net }
}
export function riemann(state, slices) {
  const L = span(state.force), pieces = []
  for (let i = 0; i < slices; i++) {
    const a = pathAt(state.path, i / slices, L).r, b = pathAt(state.path, (i + 1) / slices, L).r
    const mid = pathAt(state.path, (i + 0.5) / slices, L)
    const F = forceAt(state.force, mid.r, unit(sub(b, a)), state)
    pieces.push({ a, b, mid: mid.r, F: F.total, w: dotv(F.total, sub(b, a)) })
  }
  return { pieces, sum: pieces.reduce((total, piece) => total + piece.w, 0) }
}

// ---- 2. Energy landscapes and phase space --------------------------------------------------------------------
// A bead on a frictionless wire y(x). Along the arc length s the motion obeys s'' = −g dy/ds − b s'.
export const tracks = {
  chute: { label: 'steep chute', X: 7, y: x => x < 5 ? 5 - x : 0, dy: x => x < 5 ? -1 : 0, d2y: () => 0 },
  curve: { label: 'long curve', X: 12, y: x => x < 10 ? 5 * (1 - x / 10) ** 2 : 0, dy: x => x < 10 ? -(1 - x / 10) : 0, d2y: x => x < 10 ? 0.1 : 0 },
  waves: { label: 'hills and valleys', X: 16, y: x => 2 - 2 * Math.cos(Math.PI * x / 4), dy: x => 2 * Math.PI / 4 * Math.sin(Math.PI * x / 4), d2y: x => 2 * (Math.PI / 4) ** 2 * Math.cos(Math.PI * x / 4) }
}

// Arc-length table for a track: s_i, x_i and slope dy/ds at each sample.
const tables = {}
export function trackTable(name) {
  if (tables[name]) return tables[name]
  const track = tracks[name], n = 1600, xs = [], ss = [0]
  for (let i = 0; i <= n; i++) xs.push(track.X * i / n)
  for (let i = 1; i <= n; i++) {
    const mid = (xs[i] + xs[i - 1]) / 2
    ss.push(ss[i - 1] + (xs[i] - xs[i - 1]) * Math.hypot(1, track.dy(mid)))
  }
  return (tables[name] = { xs, ss, length: ss[n] })
}
export function xAt(name, s) {
  const { xs, ss } = trackTable(name)
  if (s <= 0) return 0
  if (s >= ss.at(-1)) return xs.at(-1)
  let lo = 0, hi = ss.length - 1
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ss[mid] < s) lo = mid; else hi = mid }
  return xs[lo] + (xs[hi] - xs[lo]) * (s - ss[lo]) / (ss[hi] - ss[lo])
}
const slopeS = (name, s) => { const p = tracks[name].dy(xAt(name, s)); return p / Math.hypot(1, p) }

// Integrate the motion. 'symplectic' updates speed then position (semi-implicit Euler), which keeps the energy
// of an undamped orbit bounded; 'euler' updates both from the old state and pumps energy in.
export function simulate({ track, v0 = 0, s0, b = 0, g = g0, integrator = 'symplectic', T, dt = 0.004 }) {
  const { length } = trackTable(track)
  let s = s0 ?? (track === 'waves' ? length / 2 : 0), v = v0, t = 0
  const samples = [{ t, s, v, q: 0 }]
  let heat = 0
  const end = T ?? 30
  while (t < end - 1e-9) {
    const a = -g * slopeS(track, s) - b * v
    if (integrator === 'euler') { s += v * dt; v += a * dt } else { v += a * dt; s += v * dt }
    heat += b * v * v * dt
    t += dt
    if (s >= length) { s = length; samples.push({ t, s, v, q: heat }); break }
    if (s <= 0) { s = 0; v = Math.abs(v); }
    if (samples.length < 1e5 && Math.round(t / dt) % 5 === 0) samples.push({ t, s, v, q: heat })
  }
  return samples
}
export const sampleAt = (samples, t) => samples.find(sample => sample.t >= t - 1e-9) ?? samples.at(-1)
export const heightAt = (track, s) => tracks[track].y(xAt(track, s))

const bottomOf = track => trackTable(track).ss[Math.round(1600 * (track === 'chute' ? 5 / 7 : 10 / 12))]
export const bottomSpeed = (track, b = 0, g = g0) => {
  const hit = simulate({ track, b, g, T: 20 }).find(sample => sample.s >= bottomOf(track))
  return hit ? { v: hit.v, t: hit.t } : null
}
// The drag that brings a bead down the long curve at 8 m/s instead of 10 (the lesson's 30 kg child).
export const curveDrag = (() => {
  let lo = 0, hi = 2
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if ((bottomSpeed('curve', mid)?.v ?? 0) > 8) lo = mid; else hi = mid
  }
  return (lo + hi) / 2
})()

// Linearisation about an equilibrium s*: d/dt (δs, δv) = J (δs, δv) with J = [[0, 1], [−g y''(s*), 0]].
// Linearise s̈ = −g y′(s) − b ṡ at an equilibrium (y′ = 0, where d²y/ds² = d²y/dx²): J = [[0, 1], [−g y″, −b]].
// Valleys are centres without drag and stable spirals (or nodes) with it; hilltops are saddles either way.
export function linearise(track, x, g = g0, b = 0) {
  const k = g * tracks[track].d2y(x), J = [[0, 1], [-k, -b]], disc = b * b - 4 * k
  if (k > 0 && disc < 0) {
    const w = Math.sqrt(-disc) / 2
    return { J, kind: b > 0 ? 'focus' : 'centre', re: -b / 2, omega: w, period: 2 * Math.PI / w }
  }
  if (k > 0) { const r = Math.sqrt(disc) / 2; return { J, kind: 'node', lambdas: [-b / 2 + r, -b / 2 - r] } }
  const r = Math.sqrt(disc) / 2, up = -b / 2 + r, down = -b / 2 - r
  return { J, kind: 'saddle', lambda: up, lambdas: [up, down], vectors: [[1, up], [1, down]] }
}

// ---- 3. Impulse and collisions --------------------------------------------------------------------------------
export const ballLesson = { m: 0.5, v: 6 }
export function pulse({ outcome, T, shape }) {
  const J = -ballLesson.m * ballLesson.v * (outcome === 'bounce' ? 2 : 1)
  const peak = shape === 'square' ? J / T : Math.PI * J / (2 * T)
  const F = t => t < 0 || t > T ? 0 : shape === 'square' ? peak : peak * Math.sin(Math.PI * t / T)
  const impulse = t => t <= 0 ? 0 : t >= T ? J : shape === 'square' ? peak * t : peak * T / Math.PI * (1 - Math.cos(Math.PI * t / T))
  return { J, peak, average: J / T, F, impulse, p: t => ballLesson.m * ballLesson.v + impulse(t) }
}

export const cartLesson = { m1: 2, v1: 3, m2: 1, v2: -3 }
// The collision map v' = M v for restitution e, in three bases: plain velocities, mass-weighted velocities
// u = D v (where kinetic energy is |u|²/2 and M is symmetric) and the orthonormal eigenbasis (n̂, n̂⊥),
// where M is diagonal: total momentum is kept (eigenvalue 1) and relative velocity is reversed and scaled (−e).
export function collision(e, { m1, m2 } = cartLesson) {
  const M = m1 + m2
  const Mv = [[(m1 - e * m2) / M, (1 + e) * m2 / M], [(1 + e) * m1 / M, (m2 - e * m1) / M]]
  const n = unit([Math.sqrt(m1), Math.sqrt(m2)]), perp = [-n[1], n[0]]
  const Mu = [[n[0] * n[0] - e * perp[0] * perp[0], n[0] * n[1] - e * perp[0] * perp[1]], [n[0] * n[1] - e * perp[0] * perp[1], n[1] * n[1] - e * perp[1] * perp[1]]]
  return { Mv, Mu, n, perp, eigen: [1, -e], D: [Math.sqrt(m1), Math.sqrt(m2)] }
}
export const apply = (A, x) => [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]]
export function afterCollision(e, carts = cartLesson) {
  const v = [carts.v1, carts.v2], { Mv } = collision(e, carts), out = apply(Mv, v)
  const K = (a, b) => 0.5 * carts.m1 * a * a + 0.5 * carts.m2 * b * b
  return { v: out, p: carts.m1 * out[0] + carts.m2 * out[1], p0: carts.m1 * v[0] + carts.m2 * v[1], K0: K(...v), K: K(...out) }
}

// ---- Shared drawing ------------------------------------------------------------------------------------------
const matrixRows = A => A.map(row => row.map(value => mml.n(fmt(value, 3))))

// ---- Stage 1: work -------------------------------------------------------------------------------------------
// Starting kinetic energy: the sled's 4 J, raised for the rope and the spring if any path would otherwise need
// negative kinetic energy somewhere (the sled is launched faster so it can complete every path).
export function startEnergy(state) {
  const base = 0.5 * workLesson.m * workLesson.v0 ** 2
  if (state.force === 'sled') return base
  const lowest = Math.min(...['straight', 'arc', 'detour'].flatMap(path => ticks(0, 1, 1 / 60).map(u => workAlong({ ...state, path }, u, 60).net)))
  return Math.max(base, Math.ceil(-lowest) + 1)
}

const work = {
  id: 'physics-work', title: 'Work along a path', legend: ['force', 'velocity', 'energy', 'kinetic'],
  initial: { force: 'sled', path: 'straight', slices: 6, s: 1.5, P: workLesson.P, f: workLesson.f, _tab: 'scene' },
  clock: state => ({ key: 's', min: 0, max: Number(pathLength(state.path, span(state.force)).toFixed(2)), step: 0.01, unit: 'm', label: 's (distance along the path)', speed: 1.2 }),
  normalize: state => ({ ...state, slices: Number(state.slices) }),
  controls: [
    { key: 'force', kind: 'select', label: 'Forces', resets: true, options: [['sled', 'pull 5 N east + friction 1 N'], ['rope', 'rope 10 N at 60°'], ['spring', 'spring to a peg']] },
    { key: 'path', kind: 'select', label: 'Path', options: [['straight', 'straight'], ['arc', 'semicircle'], ['detour', 'three-sided detour']] },
    { key: 'slices', kind: 'range', label: 'Slices N', min: 1, max: 48, step: 1 }],
  steps: [
    { title: 'Only the component along the motion counts', text: 'Split the [[force:force]] into a part along the unit tangent $T̂$ and a part perpendicular to it: $F = (F·T̂) T̂ + F_⊥$. That is an orthogonal projection. The perpendicular part can steer the sled but cannot change its [[kinetic:kinetic energy]].', set: { force: 'rope', path: 'straight', slices: 1, s: 2 } },
    { title: 'A dot product per slice', text: 'Along a straight path a constant force does work F·(B − A). On this sled the 5 N pull does +15 J and friction −3 J over 3 m, so the [[kinetic:kinetic energy]] rises from 4 J to 16 J and the speed doubles to 4 m/s.', set: { force: 'sled', path: 'straight', slices: 1, s: 3 } },
    { title: 'Slice a curved path', text: 'On a curve, cut the path into $N$ chords $Δrᵢ$ and add $F(rᵢ*)·Δrᵢ$. With $N = 4$ the chords cut corners, so friction’s share is too small.', set: { force: 'sled', path: 'arc', slices: 4, s: 2.4, _tab: 'integrand' } },
    { title: 'Let the slices shrink', text: 'As $N$ grows the Riemann sum converges to the line integral $W = ∫ F·dr = ∫₀ᴸ (F·T̂) ds$: the signed [[energy:area]] under the tangential component.', set: { force: 'sled', path: 'arc', slices: 48, s: 4.71, _tab: 'integrand' } },
    { title: 'Which work depends on the path?', text: 'Predict the work done by the pull and by friction on the three-sided detour before it is drawn.', set: { force: 'sled', path: 'detour', slices: 12, s: 6, _tab: 'scene' } },
    { title: 'A force that gives the work back', text: 'A spring to a peg is a gradient field, $F = −∇U$ with $U = ½k |r − r_peg|²$. It does positive work, then negative, and its total depends only on the endpoints. A and B are equally far from the peg, so the total is zero along every path. (The sled starts here with 6 J, enough to climb the spring’s potential on every path.)', set: { force: 'spring', path: 'arc', slices: 24, s: 4.71, _tab: 'integrand' } }
  ],
  predict: {
    title: 'Predict the work on the detour',
    prompt: 'The detour goes 1.5 m north, 3 m east and 1.5 m south under the pull and friction shown. Predict the work done by each force from A to B.',
    when: state => state._step === 4,
    // Ranges cover the active pull and friction (the Python model accepts P up to 20 N and f up to 5 N).
    levels: state => {
      const reach = Math.max(20, Math.ceil(Math.max(Number(state.P) * 3, Number(state.f) * 6) / 5) * 5 + 5)
      return [{ label: 'by the pull (J)', min: -reach, max: reach, step: 1 }, { label: 'by friction (J)', min: -reach, max: reach, step: 1 }]
    },
    // The expected answers follow the active pull and friction, which the Python model may have changed.
    verdict(state, [pull, friction]) {
      const P = Number(state.P), f = Number(state.f), wantPull = P * 3, wantFriction = -f * 6
      const right = Math.abs(pull - wantPull) < 0.5 && Math.abs(friction - wantFriction) < 0.5
      return (right ? 'Both right. ' : '') + `The pull is constant, so the slices telescope: Σ P·Δrᵢ = P·(B − A) = ${fmt(P)} × 3 = ${signed(wantPull)} J, whatever the path. ` +
        `Friction always opposes the motion, so each slice costs f |Δrᵢ| and the total is −f × length = −${fmt(f)} × 6 = ${fmt(wantFriction)} J. ` +
        (Math.abs(pull - wantPull) >= 0.5 ? 'The north and south legs are perpendicular to the pull: zero work there. ' : '') + 'A force whose work depends only on the endpoints is conservative.'
    }
  },
  explain: {
    prompt: 'Why does the steady pull do the same work on every path from A to B, while friction does not?',
    expert: 'Work is the sum of $F·Δr$ over the slices. For a constant force that sum collapses: $Σ F·Δrᵢ = F·Σ Δrᵢ = F·(B − A)$, which depends only on the endpoints. Friction is not constant: it always points against the current direction of motion, so every slice costs $f |Δrᵢ|$ and the total is $f$ times the path length. A longer path costs more.',
    ideas: [
      { text: 'Work is a sum (integral) of dot products F·Δr.', words: ['dot', 'sum', 'integral', 'slice', 'component'] },
      { text: 'For a constant force the displacements add to B − A.', words: ['b − a', 'b - a', 'endpoints', 'displacement', 'telescop', 'constant'] },
      { text: 'Friction opposes the motion on every slice.', words: ['oppos', 'against', 'opposite'] },
      { text: 'So friction’s work grows with path length.', words: ['length', 'longer', 'distance travelled', 'path length'] }
    ]
  },
  python: {
    names: ['P', 'f', 'W'],
    code: state => `# Pull east (N) and friction (N) on the 2 kg sled; it slides 3 m east from 2 m/s.\nP = ${state.P}\nf = ${state.f}\nd = 3\n\nW = (P - f) * d          # the dot products F·Δr added along a straight path\nK = 0.5 * 2 * 2**2 + W\nprint("net work", W, "J; final speed", (2 * K / 2) ** 0.5 if K > 0 else 0, "m/s")`,
    read({ P, f }) {
      if (![P, f].every(Number.isFinite) || !(P >= 0 && P <= 20 && f >= 0 && f <= 5)) return 'Choose a pull from 0 to 20 N and a friction from 0 to 5 N.'
      // The stage moves the sled along a prescribed path, so its kinetic energy must stay non-negative on every path.
      const K0 = 0.5 * workLesson.m * workLesson.v0 ** 2
      const stops = ['straight', 'arc', 'detour'].find(path => ticks(0, 1, 1 / 60).some(u => K0 + workAlong({ force: 'sled', path, P, f }, u, 60).net < -1e-9))
      if (stops) return `With P = ${fmt(P)} N and f = ${fmt(f)} N the sled runs out of its 4 J of kinetic energy before the end of the ${stops === 'detour' ? 'detour' : stops === 'arc' ? 'semicircle' : 'straight path'}. Use more pull or less friction.`
      return { P, f, force: 'sled', path: 'straight', s: 3 }
    }
  },
  view(state, { w }) {
    const phone = w < 400, h = phone ? 250 : 260, L = span(state.force), length = pathLength(state.path, L)
    const hide = this.predict.when(state) && !state.revealed
    const u = Math.min(1, state.s / length)
    const sc = phone ? 62 : 78, ox = phone ? 70 : 120, oy = phone ? 170 : 175
    const X = x => ox + x * sc, Y = y => oy - y * sc
    const here = pathAt(state.path, u, L), T = unit(here.dr)
    const F = forceAt(state.force, here.r, T, state)
    const R = riemann(state, state.slices)
    const exact = workAlong(state, 1), sofar = workAlong(state, u)
    const K0 = startEnergy(state)

    // Scene: the plane from above, the path, its chords, and the force split along the tangent.
    let scene = wash('work', w, h) + artDefs('work')
    for (let x = -1; x <= L + 1; x++) scene += seg(X(x), 12, X(x), h - 10, 'st-grid')
    for (let y = -2; y <= 2; y++) scene += seg(8, Y(y), w - 8, Y(y), 'st-grid')
    const curve = ticks(0, 1, 0.01).map(v => pathAt(state.path, v, L).r)
    scene += poly(curve.map(([x, y]) => [X(x), Y(y)]), 'st-line q-neutral st-thin')
    if (state.force === 'spring') scene += pin(X(1.5), Y(-0.8)) + text(X(1.5) + 10, Y(-0.8) + 4, 'peg', { cls: 'st-tick st-halo' }) +
      seg(X(1.5), Y(-0.8), X(here.r[0]), Y(here.r[1]), 'st-guide')
    for (const piece of R.pieces) {
      scene += seg(X(piece.a[0]), Y(piece.a[1]), X(piece.b[0]), Y(piece.b[1]), 'st-line q-energy') + dot(X(piece.a[0]), Y(piece.a[1]), 'st-fill q-energy', 2.5)
      if (state.slices <= 12) scene += `<g class="st-faint">${arrow(X(piece.mid[0]), Y(piece.mid[1]), X(piece.mid[0] + piece.F[0] * 0.07), Y(piece.mid[1] + piece.F[1] * 0.07), 'force', { width: 1.6, head: 6 })}</g>`
    }
    scene += text(X(0) - 8, Y(0) + 18, 'A', { anchor: 'end', cls: 'st-strong st-halo' }) + text(X(L) + 8, Y(0) + 18, 'B', { cls: 'st-strong st-halo' })
    const px = X(here.r[0]), py = Y(here.r[1]), k = phone ? 7 : 9
    const along = dotv(F.total, T), parallel = scale(T, along), perpendicular = sub(F.total, parallel)
    scene += puck('work', px, py, 9)
    scene += arrow(px, py, px + F.total[0] * k, py - F.total[1] * k, 'force', { width: 3 }) + text(px + F.total[0] * k + 6, py - F.total[1] * k - 4, 'F', { q: 'force', cls: 'st-strong st-halo' })
    scene += `<g class="st-dashed">${arrow(px, py, px + parallel[0] * k, py - parallel[1] * k, 'energy', { width: 2.5 })}${arrow(px + parallel[0] * k, py - parallel[1] * k, px + F.total[0] * k, py - F.total[1] * k, 'neutral', { width: 1.5, head: 6 })}</g>`
    scene += arrow(px, py, px + T[0] * 34, py - T[1] * 34, 'velocity', { width: 2 }) + text(px + T[0] * 34 + 4, py - T[1] * 34 + 14, 'T̂', { q: 'velocity', cls: 'st-halo' })
    scene += text(phone ? 10 : 14, 22, `F·T̂ = ${signed(along, 2)} N  (along)`, { q: 'energy', cls: 'st-halo' }) + text(phone ? 10 : 14, 40, `|F⊥| = ${fmt(norm(perpendicular), 2)} N  (no work)`, { cls: 'st-tick st-halo' })

    // Integrand: the tangential component against distance, its signed area, and the Riemann rectangles.
    const samples = ticks(0, 1, 0.005).map(v => { const p = pathAt(state.path, v, L), t = unit(p.dr); return [v * length, dotv(forceAt(state.force, p.r, t, state).total, t)] })
    const values = samples.map(([, value]) => value)
    const top = Math.max(2, Math.ceil(Math.max(...values) + 1)), bottom = Math.min(-2, Math.floor(Math.min(...values) - 1))
    const G = plot({ w, h: 220, x: [0, Math.ceil(length)], y: [bottom, top], xTicks: ticks(0, Math.ceil(length), 1), yTicks: ticks(bottom, top, Math.max(1, Math.round((top - bottom) / 5))), xLabel: 's (m)', yLabel: 'F·T̂ (N)' })
    let integrand = G.frame
    const shaded = samples.filter(([s]) => s <= state.s)
    if (shaded.length > 1) integrand += area([[G.X(0), G.Y(0)], ...shaded.map(([s, value]) => [G.X(s), G.Y(value)]), [G.X(shaded.at(-1)[0]), G.Y(0)]], 'st-area q-energy')
    integrand += poly(samples.map(([s, value]) => [G.X(s), G.Y(value)]), 'st-line q-energy')
    // One rectangle per slice: its width is the chord length and its area is that slice's F·Δr.
    let s0 = 0
    for (const piece of R.pieces) {
      const width = norm(sub(piece.b, piece.a)), height = width ? piece.w / width : 0
      integrand += `<rect class="st-bar-outline q-energy" x="${G.X(s0).toFixed(1)}" y="${Math.min(G.Y(0), G.Y(height)).toFixed(1)}" width="${(G.X(s0 + width) - G.X(s0)).toFixed(1)}" height="${Math.abs(G.Y(height) - G.Y(0)).toFixed(1)}"/>`
      s0 += width
    }
    integrand += G.cursor(state.s) + text(w - 20, 36, `Σ (N = ${state.slices}) = ${hide ? '?' : signed(R.sum, 2)} J`, { anchor: 'end', q: 'energy', cls: 'st-halo' }) +
      text(w - 20, 54, `∫ F·dr = ${hide ? '?' : signed(exact.net, 2)} J`, { anchor: 'end', cls: 'st-strong st-halo' })

    // Kinetic energy along the path: K(s) = K₀ + ∫₀ˢ F·dr.
    const Ks = samples.map(([s]) => [s, K0 + workAlong(state, s / length, 120).net])
    const kTop = Math.max(20, Math.ceil(Math.max(...Ks.map(([, value]) => value)) / 5) * 5)
    const KG = plot({ w, h: 200, x: [0, Math.ceil(length)], y: [0, kTop], xTicks: ticks(0, Math.ceil(length), 1), yTicks: ticks(0, kTop, 5), xLabel: 's (m)', yLabel: 'K (J)' })
    const Know = K0 + sofar.net
    const kinetic = KG.frame + (hide ? text(KG.X(length / 2), KG.Y(kTop / 2), 'Hidden until you predict', { anchor: 'middle', cls: 'st-tick' }) :
      poly(Ks.map(([s, value]) => [KG.X(s), KG.Y(Math.max(0, value))]), 'st-line q-kinetic') + dot(KG.X(state.s), KG.Y(Math.max(0, Know)), 'st-fill q-kinetic')) + KG.cursor(state.s)

    const parts = Object.entries(exact.totals).map(([name, value]) => `${name} ${hide ? '?' : signed(value, 2)} J`).join(', ')
    const equation = mml.math(
      mml.row(mml.v('W'), mml.o('='), mml.int(mml.v('C')), mml.vec('F', 'force'), mml.o('·'), mml.d(mml.vec('r')), mml.o('='),
        mml.int(mml.n(0), mml.v('L')), mml.paren(mml.row(mml.vec('F', 'force'), mml.o('·'), mml.hat('T', 'velocity'))), mml.d(mml.v('s'))),
      mml.row(mml.o('≈'), mml.sum(mml.row(mml.v('i'), mml.o('='), mml.n(1)), mml.n(state.slices)), mml.vec('F', 'force'), mml.paren(mml.sub(mml.vec('r'), mml.v('i'))), mml.o('·'), mml.sub(mml.row(mml.o('Δ'), mml.vec('r')), mml.v('i'))),
      mml.row(mml.t(`sum ${hide ? '?' : signed(R.sum, 2)} J, integral ${hide ? '?' : signed(exact.net, 2)} J`)),
      mml.row(mml.vec('F', 'force'), mml.o('='), mml.paren(mml.row(mml.vec('F', 'force'), mml.o('·'), mml.hat('T', 'velocity'))), mml.hat('T', 'velocity'), mml.o('+'), mml.sub(mml.vec('F', 'force'), mml.o('⊥')), mml.o('='),
        mml.col([fmt(parallel[0], 2), fmt(parallel[1], 2)], 'energy'), mml.o('+'), mml.col([fmt(perpendicular[0], 2), fmt(perpendicular[1], 2)])),
      mml.row(mml.v('K', 'kinetic'), mml.o('='), mml.sub(mml.v('K'), mml.n(0)), mml.o('+'), mml.v('W'), mml.o('='), mml.n(fmt(K0)), mml.o('+'), mml.sn(hide ? 0 : sofar.net), mml.o('='), mml.n(hide ? '?' : fmt(Know, 2), 'kinetic'), mml.u('J')))
    const summary = `${state.force === 'sled' ? 'Pull and friction' : state.force === 'rope' ? 'The rope' : 'The spring'} on the ${state.path} path, ${fmt(length, 2)} m long. ` +
      `At s = ${fmt(state.s)} m the force has ${signed(along, 2)} N along the path and ${fmt(norm(perpendicular), 2)} N across it. ` +
      `The ${state.slices}-slice sum is ${hide ? 'hidden' : signed(R.sum, 2) + ' J'}; the integral from A to B is ${hide ? 'hidden' : signed(exact.net, 2) + ' J'} (${parts}).`
    return {
      panels: [
        { id: 'scene', label: 'From above', svg: svg(w, h, 'A sled path from A to B seen from above, cut into chords, with the force split along and across the path. ' + summary, scene) },
        { id: 'integrand', label: 'F·T̂ along the path', svg: svg(w, 220, 'The force component along the path against distance; the shaded area so far is the work done. ' + summary, integrand) },
        { id: 'kinetic', label: 'Kinetic energy', svg: svg(w, 200, `Kinetic energy along the path, starting at ${fmt(K0)} J.`, kinetic) }
      ], equation, summary
    }
  }
}

// ---- Stage 2: energy landscape and phase space ---------------------------------------------------------------
// A race runs until both slides have reached the bottom, whatever g the Python model chose.
const raceEnd = state => Math.max(...['chute', 'curve'].map(name => bottomSpeed(name, state.drag ? curveDrag : 0, state.g)?.t ?? 3)) + 0.5
// On the hills track a fast launch can leave the wire's end; the clock then stops at that moment.
const wavesEnd = state => Number(Math.min(12, energyRun(state).at(-1).t).toFixed(2))
const energyRun = state => simulate({ track: state.track, v0: state.track === 'waves' ? Number(state.v0) : 0, b: state.drag ? curveDrag : 0, g: state.g, integrator: state.integrator, T: state.track === 'waves' ? 12 : raceEnd(state), dt: state.integrator === 'euler' ? 0.02 : 0.004 })
const energy = {
  id: 'physics-energy', title: 'Energy landscape and phase space', legend: ['velocity', 'force', 'kinetic', 'potential', 'thermal'],
  initial: { track: 'chute', t: 0, v0: 6, drag: false, integrator: 'symplectic', g: g0, _tab: 'scene' },
  clock: state => ({ key: 't', min: 0, max: state.track === 'waves' ? wavesEnd(state) : Number(raceEnd(state).toFixed(2)), step: 0.01, unit: 's', label: 't (time)', speed: 1 }),
  normalize: state => ({ ...state, v0: Number(state.v0), g: Number(state.g) }),
  controls: [
    { key: 'track', kind: 'select', label: 'Track', options: [['chute', 'steep chute (drop 5 m)'], ['curve', 'long curve (drop 5 m)'], ['waves', 'hills and valleys']] },
    { key: 'v0', kind: 'range', label: 'Launch speed', when: state => state.track === 'waves', min: 0, max: 12, step: 0.1, unit: ' m/s' },
    { key: 'drag', kind: 'toggle', label: 'Friction' },
    { key: 'integrator', kind: 'select', label: 'Integrator', options: [['symplectic', 'semi-implicit Euler'], ['euler', 'explicit Euler']] }],
  steps: [
    { title: 'Two slides, one drop', text: 'Both slides drop 5 m and the wire’s normal force is perpendicular to the motion, so only gravity does work. Predict each bead’s [[velocity:speed]] at the bottom before the race runs.', set: { track: 'chute', t: 0, _tab: 'scene' } },
    { title: 'Energy pays for speed', text: 'Along the arc length $s$ the energy per kilogram is $½ṡ² + g y(s)$. The gap between the energy line and the [[potential:potential curve]] is the [[kinetic:kinetic energy]]. The curve is longer and slower, but it ends at the same 10 m/s.', set: { track: 'curve', t: 2.2, _tab: 'landscape', revealed: true } },
    { title: 'Force is minus the slope', text: 'The [[force:force]] along the wire is $F = −dU/ds = −mg dy/ds$: steep potential, strong push downhill, and zero force where the curve is flat.', set: { track: 'curve', t: 1, _tab: 'landscape', revealed: true } },
    { title: 'Friction drains the energy line', text: 'Add friction and the energy line sinks as [[thermal:thermal energy]] builds. Tuned so the bead leaves the long curve at 8 m/s, a 30 kg child turns 1500 − 960 = 540 J into internal energy.', set: { track: 'curve', drag: true, t: 3.4, _tab: 'landscape', revealed: true } },
    { title: 'Phase space: every motion is a curve', text: 'Plot $(s, ṡ)$ instead of $(t, s)$. Undamped motion stays on a level set of $E(s, ṡ) = ½ṡ² + g y(s)$: closed loops around each valley, open curves above the hills.', set: { track: 'waves', v0: 6, t: 6, _tab: 'phase', revealed: true } },
    { title: 'Linearise: eigenvectors at the hilltop', text: 'Near an equilibrium, where $y′ = 0$, the motion is approximately linear, with Jacobian $J = [[0, 1], [−g y″, 0]]$. In a valley its eigenvalues are $±iω$: small loops with period $2π/ω$. On a hilltop they are $±λ$, and near it the eigenvectors $(1, ±λ)$ are the tangents of the stable and unstable manifolds: the directions along which motion arrives at the hilltop or escapes from it.', set: { track: 'waves', v0: 8.9, t: 10, _tab: 'phase', revealed: true } },
    { title: 'Break the integrator', text: 'Explicit Euler steps from the old slope each time, and every step adds a little energy. The orbit spirals outward, a numerical artefact rather than physics. Semi-implicit Euler keeps the energy within a narrow band.', set: { track: 'waves', v0: 6, integrator: 'euler', t: 12, _tab: 'phase', revealed: true } }
  ],
  predict: {
    title: 'Predict the speeds at the bottom',
    prompt: 'Each bead starts from rest and drops 5 m (g as set, 10 m/s² in the lesson). How fast is each going at the bottom?',
    when: state => state._step === 0,
    levels: state => {
      const top = Math.max(15, Math.ceil(Math.sqrt(2 * Number(state.g) * 5) / 5) * 5 + 5)
      return [{ label: 'steep chute (m/s)', min: 0, max: top, step: 0.5 }, { label: 'long curve (m/s)', min: 0, max: top, step: 0.5 }]
    },
    // g follows the active model (the Python editor may change it); the answer is √(2gh) for both slides.
    verdict(state, [steep, gentle]) {
      const g = Number(state.g), v = Math.sqrt(2 * g * 5), close = x => Math.abs(x - v) <= 0.5
      if (state.drag) {
        // With friction the shape matters again: each bead's speed comes from the active simulation.
        const [chute, curve] = ['chute', 'curve'].map(name => bottomSpeed(name, curveDrag, g).v)
        const right = Math.abs(steep - chute) <= 0.5 && Math.abs(gentle - curve) <= 0.5
        return (right ? 'Both right. ' : '') + `With friction on, the chute reaches ${fmt(chute, 2)} m/s and the long curve ${fmt(curve, 2)} m/s, both below √(2gh) = ${fmt(v, 2)} m/s. ` +
          'Friction’s work grows with the time and distance spent sliding, so the longer path loses more: the energy balance now needs the path.'
      }
      return (close(steep) && close(gentle) ? 'Both right. ' : '') + `Both reach √(2gh) = √(2 × ${fmt(g)} × 5) = ${fmt(v, 2)} m/s. ` +
        (steep !== gentle ? 'The shapes differ, but only the drop enters the energy balance. ' : '') + 'The chute wins on time, not on speed.'
    }
  },
  explain: {
    prompt: 'Why can the energy method give the speed at the bottom without knowing the shape of the slide, and when does it stop working?',
    expert: 'The wire’s normal force is perpendicular to the velocity, so it does no work; gravity’s work is $−ΔU = mgh$ whatever the path, because gravity is a gradient field. So $½mv² = mgh$ and $v = √(2gh)$. Friction is not a gradient: its work depends on the path length, the energy line sinks, and the shape matters again.',
    ideas: [
      { text: 'The normal force does no work (perpendicular to the motion).', words: ['normal', 'perpendicular', 'no work'] },
      { text: 'Gravity’s work depends only on the height change.', words: ['height', 'drop', 'mgh', 'path independ', 'conservative'] },
      { text: 'So $½mv² = mgh$ gives the speed.', words: ['½mv²', '1/2', 'kinetic', '√', 'sqrt'] },
      { text: 'Friction breaks it: its work depends on the path.', words: ['friction', 'path', 'dissipat', 'thermal', 'heat'] }
    ]
  },
  python: {
    names: ['g', 'h', 'v'],
    code: state => `# Speed at the bottom of a frictionless slide that drops h metres.\nimport math\ng = ${state.g}\nh = 5\nv = math.sqrt(2 * g * h)\nprint("speed at the bottom", round(v, 2), "m/s")`,
    read({ g, h }) {
      if (h !== 5) return 'Both slides drop 5 m; change g instead (1 to 30 m/s²).'
      if (!Number.isFinite(g) || !(g >= 1 && g <= 30)) return 'Choose g from 1 to 30 m/s².'
      return { g, t: 0 }
    }
  },
  view(state, { w }) {
    const phone = w < 400, h = 240, track = tracks[state.track], table = trackTable(state.track)
    const hide = this.predict.when(state) && !state.revealed
    const run = energyRun(state), now = sampleAt(run, state.t)
    const x = xAt(state.track, now.s), y = track.y(x), g = state.g
    const E0 = 0.5 * run[0].v ** 2 + g * heightAt(state.track, run[0].s)

    // Scene: the wire (and, for the race, the other slide), the bead and its velocity along the tangent.
    const X0 = phone ? 26 : 40, xs = (w - X0 - 20) / track.X, ys = state.track === 'waves' ? 32 : 30, Y0 = h - 34
    const SX = v => X0 + v * xs, SY = v => Y0 - v * ys
    let scene = wash('energy', w, h) + artDefs('energy')
    const racing = state.track !== 'waves'
    const drawTrack = (name, cls) => poly(ticks(0, tracks[name].X, tracks[name].X / 200).map(v => [X0 + v * (w - X0 - 20) / tracks[name].X, SY(tracks[name].y(v))]), cls)
    if (racing) {
      const other = state.track === 'chute' ? 'curve' : 'chute'
      const otherRun = simulate({ track: other, b: state.drag ? curveDrag : 0, g, T: raceEnd(state) }), otherNow = sampleAt(otherRun, state.t)
      const ox = xAt(other, otherNow.s)
      scene += `<g class="st-faint">${drawTrack(other, 'st-line q-neutral')}${dot(X0 + ox * (w - X0 - 20) / tracks[other].X, SY(tracks[other].y(ox)) - 7, 'st-fill q-neutral', 6)}</g>` +
        text(w - 20, 40, tracks[other].label + (hide ? '' : ': ' + fmt(Math.abs(otherNow.v), 1) + ' m/s'), { anchor: 'end', cls: 'st-tick st-halo' })
    }
    scene += drawTrack(state.track, 'st-line q-potential') + seg(X0, Y0, w - 20, Y0, 'st-axis')
    const slope = track.dy(x), tx = 1 / Math.hypot(1, slope), ty = slope / Math.hypot(1, slope)
    const nx = -ty * 8, ny = tx * 8
    const bx = SX(x) - nx * 0.9, by = SY(y) - ny * 0.9
    scene += puck('energy', bx, by, 8)
    const vk = phone ? 4 : 5
    scene += arrow(bx, by, bx + tx * now.v * vk, by - ty * now.v * vk * (ys / xs), 'velocity', { width: 3 }) +
      text(14, 22, tracks[state.track].label + ': ' + (hide ? '? m/s' : fmt(Math.abs(now.v), 1) + ' m/s') + ' at t = ' + fmt(state.t) + ' s', { q: 'velocity', cls: 'st-halo' })
    scene += text(X0 - 6, SY(5) + 4, '5 m', { anchor: 'end', cls: 'st-tick' }) + seg(X0 - 3, SY(5), X0 + 3, SY(5), 'st-axis')

    // Landscape: U/m = g y(s) against arc length, the energy line, K/m as the gap, and −dU/ds as an arrow.
    const L = table.length
    // The vertical range follows the active gravity and launch, so the starting energy line stays in view.
    const eTop = Math.max(70, Math.ceil(Math.max(E0, g * Math.max(...table.ss.map(s => heightAt(state.track, s)))) * 1.1 / 10) * 10)
    const LG = plot({ w, h: 220, x: [0, Math.ceil(L)], y: [0, eTop], xTicks: ticks(0, Math.ceil(L), L > 12 ? 4 : 2), yTicks: ticks(0, eTop, eTop > 140 ? 40 : eTop > 70 ? 20 : 10), xLabel: 's (m)', yLabel: 'energy per kg (J/kg)' })
    const curveU = ticks(0, L, L / 240).map(s => [s, g * heightAt(state.track, s)])
    const Enow = 0.5 * now.v ** 2 + g * y
    let landscape = LG.frame + area([[LG.X(0), LG.Y(0)], ...curveU.map(([s, value]) => [LG.X(s), LG.Y(value)]), [LG.X(L), LG.Y(0)]], 'st-area q-potential') +
      poly(curveU.map(([s, value]) => [LG.X(s), LG.Y(value)]), 'st-line q-potential')
    if (!hide) {
      landscape += seg(LG.X(0), LG.Y(E0), LG.X(L), LG.Y(E0), 'st-guide') + text(LG.X(L) - 2, LG.Y(E0) - 6, 'starting energy', { anchor: 'end', cls: 'st-tick' })
      landscape += seg(LG.X(now.s), LG.Y(g * y), LG.X(now.s), LG.Y(Enow), 'st-line q-kinetic') + text(LG.X(now.s) + 6, LG.Y((g * y + Enow) / 2), 'K/m', { q: 'kinetic', cls: 'st-halo' })
      if (now.q > 0.01) landscape += seg(LG.X(now.s), LG.Y(Enow), LG.X(now.s), LG.Y(E0), 'st-line q-thermal st-thin') + text(LG.X(now.s) + 6, LG.Y((Enow + E0) / 2), 'thermal', { q: 'thermal', cls: 'st-halo' })
      const dUds = g * slopeS(state.track, now.s), fx = LG.X(now.s), fy = LG.Y(g * y)
      landscape += seg(fx - 30, fy + dUds * 30 * (LG.Y(0) - LG.Y(1)) / (LG.X(1) - LG.X(0)) * -1 * -1, fx + 30, fy - dUds * 30 * (LG.Y(0) - LG.Y(1)) / (LG.X(1) - LG.X(0)), 'st-guide') +
        arrow(fx, fy - 10, fx - Math.sign(dUds) * Math.min(50, Math.abs(dUds) * 6), fy - 10, 'force', { width: 2.5 }) + text(fx, fy - 18, '−dU/ds', { anchor: 'middle', q: 'force', cls: 'st-halo' })
    }
    landscape += dot(LG.X(now.s), LG.Y(g * y), 'st-fill q-potential')

    // Phase portrait: level sets of E(s, ṡ), the trajectory so far, and the equilibria with their eigenvectors.
    const vmax = 14, PG = plot({ w, h: 260, x: [0, Math.ceil(L)], y: [-vmax, vmax], xTicks: ticks(0, Math.ceil(L), L > 12 ? 4 : 2), yTicks: ticks(-vmax, vmax, 7), xLabel: 's (m)', yLabel: 'ṡ (m/s)' })
    let phase = PG.frame
    for (const level of [10, 25, 40, 55, 70, 90]) {
      for (const sign of [1, -1]) {
        let run2 = []
        const flush = () => { if (run2.length > 1) phase += poly(run2, 'st-line q-neutral st-faint st-thin'); run2 = [] }
        for (const s of ticks(0, L, L / 300)) {
          const k = 2 * (level - g * heightAt(state.track, s))
          if (k >= 0 && Math.sqrt(k) <= vmax) run2.push([PG.X(s), PG.Y(sign * Math.sqrt(k))]); else flush()
        }
        flush()
      }
    }
    const trail = run.filter(sample => sample.t <= state.t)
    if (trail.length > 1 && !hide) phase += poly(trail.map(sample => [PG.X(sample.s), PG.Y(Math.max(-vmax, Math.min(vmax, sample.v)))]), 'st-line q-velocity')
    phase += dot(PG.X(now.s), PG.Y(Math.max(-vmax, Math.min(vmax, now.v))), 'st-fill q-velocity')
    let lin = null
    if (state.track === 'waves') {
      for (const ex of [4, 8, 12]) {
        const es = table.ss[Math.round(1600 * ex / 16)], info = linearise('waves', ex, g, state.drag ? curveDrag : 0)
        if (info.kind === 'saddle') {
          for (const [a, b] of info.vectors) { const n = Math.hypot(a, b), d = 2.2; phase += seg(PG.X(es - a / n * d * 3), PG.Y(-b / n * d * 3), PG.X(es + a / n * d * 3), PG.Y(b / n * d * 3), 'st-line q-acceleration') }
          phase += dot(PG.X(es), PG.Y(0), 'st-fill q-acceleration', 4) + text(PG.X(es), PG.Y(0) + 18, 'saddle', { anchor: 'middle', q: 'acceleration', cls: 'st-halo' })
        } else phase += dot(PG.X(es), PG.Y(0), 'st-fill q-potential', 4) + text(PG.X(es), PG.Y(0) + 18, info.kind === 'centre' ? 'centre' : 'stable spiral', { anchor: 'middle', q: 'potential', cls: 'st-halo' })
      }
      const nearest = [4, 8, 12].reduce((best, ex) => Math.abs(ex - x) < Math.abs(best - x) ? ex : best, 8)
      lin = { x: nearest, ...linearise('waves', nearest, g, state.drag ? curveDrag : 0) }
    }
    const drift = 0.5 * now.v ** 2 + g * y + now.q - E0
    phase += text(w - 20, 36, `E now − E start = ${signed(drift, 2)} J/kg${state.drag ? ' (heat counted)' : ''}`, { anchor: 'end', cls: 'st-tick st-halo' })

    const rows = [
      mml.row(mml.frac(mml.v('E'), mml.v('m')), mml.o('='), mml.frac(mml.n(1), mml.n(2)), mml.sup(mml.v('ṡ', 'velocity'), mml.n(2)), mml.o('+'), mml.v('g'), mml.v('y', 'potential'), mml.paren(mml.v('s')), mml.o('='),
        mml.n(hide ? '?' : fmt(0.5 * now.v ** 2, 1), 'kinetic'), mml.o('+'), mml.n(fmt(g * y, 1), 'potential'), mml.u('J/kg')),
      // Per unit mass, as simulate() integrates it: b is the drag rate in 1/s.
      mml.row(mml.v('s̈'), mml.o('='), mml.o('−'), mml.frac(mml.n(1), mml.v('m')), mml.frac(mml.row(mml.d(mml.v('U', 'potential'))), mml.row(mml.d(mml.v('s')))), ...(state.drag ? [mml.o('−'), mml.v('b'), mml.v('ṡ')] : []), mml.o('='),
        mml.o('−'), mml.v('g'), mml.frac(mml.row(mml.d(mml.v('y'))), mml.row(mml.d(mml.v('s')))), ...(state.drag ? [mml.o('−'), mml.n(fmt(curveDrag, 3)), mml.v('ṡ')] : []))
    ]
    if (racing && state.drag) rows.push(mml.row(mml.frac(mml.n(1), mml.n(2)), mml.sup(mml.v('ṡ', 'velocity'), mml.n(2)), mml.o('+'), mml.v('g'), mml.v('y', 'potential'), mml.o('+'), mml.frac(mml.v('Q', 'thermal'), mml.v('m')), mml.o('='),
      mml.n(fmt(0.5 * now.v ** 2, 1), 'kinetic'), mml.o('+'), mml.n(fmt(g * y, 1), 'potential'), mml.o('+'), mml.n(fmt(now.q, 1), 'thermal'), mml.o('='), mml.n(fmt(E0, 1)), mml.u('J/kg')))
    if (racing && !state.drag) rows.push(mml.row(mml.sub(mml.v('v', 'velocity'), mml.t('bottom')), mml.o('='), `<msqrt><mn>2</mn><mi>g</mi><mi>h</mi></msqrt>`, mml.o('='), `<msqrt><mn>2</mn><mo>×</mo><mn>${fmt(g)}</mn><mo>×</mo><mn>5</mn></msqrt>`, mml.o('='), mml.n(hide ? '?' : fmt(Math.sqrt(2 * g * 5), 2), 'velocity'), mml.u('m/s')))
    if (lin) rows.push(mml.row(mml.v('J'), mml.o('='), mml.matrix(matrixRows(lin.J))), lin.kind === 'centre' || lin.kind === 'focus'
      ? mml.row(mml.v('λ'), mml.o('='), ...(lin.kind === 'focus' ? [mml.n(fmt(lin.re, 3))] : []), mml.o('±'), mml.v('i'), mml.n(fmt(lin.omega, 3)), mml.gap, mml.v('T'), mml.o('='), mml.frac(mml.row(mml.n(2), mml.v('π')), mml.v('ω')), mml.o('='), mml.n(fmt(lin.period, 3)), mml.u('s'))
      : lin.kind === 'node' ? mml.row(mml.v('λ'), mml.o('='), mml.n(fmt(lin.lambdas[0], 3)), mml.t(', '), mml.n(fmt(lin.lambdas[1], 3)))
        : mml.row(mml.v('λ'), mml.o('='), mml.n(signed(lin.lambdas[0], 3)), mml.t(', '), mml.n(fmt(lin.lambdas[1], 3)), mml.gap, mml.vec('v'), mml.o('='), mml.col([1, signed(lin.lambdas[0], 3)]), mml.t(', '), mml.col([1, fmt(lin.lambdas[1], 3)])))
    const equation = mml.math(...rows)
    const summary = `${tracks[state.track].label}, t = ${fmt(state.t)} s: the bead is ${fmt(now.s, 2)} m along the wire at height ${fmt(y, 2)} m, moving at ${hide ? 'a speed you are predicting' : fmt(Math.abs(now.v), 2) + ' m/s'}. ` +
      (state.drag ? `Friction has turned ${fmt(now.q, 1)} J/kg into thermal energy. ` : '') +
      (lin ? (lin.kind === 'centre' ? `The nearest valley is a centre: small oscillations have period ${fmt(lin.period, 2)} s. `
        : lin.kind === 'focus' ? `The nearest valley is a stable spiral: eigenvalues ${fmt(lin.re, 2)} ± ${fmt(lin.omega, 2)}i, so small oscillations decay. `
          : lin.kind === 'node' ? 'The nearest valley is a stable node. '
            : Math.abs(lin.lambdas[0] + lin.lambdas[1]) < 1e-9 ? `The nearest hilltop is a saddle with eigenvalues ±${fmt(lin.lambda, 2)} per second. ` : `The nearest hilltop is a saddle with eigenvalues ${signed(lin.lambdas[0], 2)} and ${fmt(lin.lambdas[1], 2)} per second. `) : '') +
      (state.integrator === 'euler' ? `Explicit Euler has drifted the energy by ${signed(drift, 2)} J/kg.` : '')
    return {
      panels: [
        { id: 'scene', label: 'The wire', svg: svg(w, h, 'A bead sliding on a wire. ' + summary, scene) },
        { id: 'landscape', label: 'Energy landscape', svg: svg(w, 220, 'Potential energy per kilogram against distance along the wire, with the energy line and the kinetic gap. ' + summary, landscape) },
        { id: 'phase', label: 'Phase space', svg: svg(w, 260, 'Phase portrait: speed against position along the wire, with energy level curves and the trajectory so far. ' + summary, phase) }
      ], equation, summary
    }
  }
}

// ---- Stage 3: impulse and the collision map ------------------------------------------------------------------
const impulse = {
  id: 'physics-impulse', title: 'Impulse and the collision map', legend: ['force', 'momentum', 'velocity', 'kinetic'],
  initial: { scene: 'wall', outcome: 'stop', T: 0.01, shape: 'sine', t: 0.01, e: 0, basis: 'mass', _tab: 'scene' },
  clock: state => state.scene === 'wall' ? { key: 't', min: 0, max: Number(state.T), step: Number(state.T) / 100, unit: 's', label: 't (time in contact)', speed: Number(state.T) / 2 } : { key: 't', min: 0, max: 2, step: 0.01, unit: 's', label: 't (time)', speed: 0.8 },
  normalize: state => ({ ...state, T: Number(state.T), e: Number(state.e) }),
  controls: [
    { key: 'scene', kind: 'select', label: 'Scene', options: [['wall', 'ball hits a wall'], ['carts', 'two carts collide']] },
    { key: 'outcome', kind: 'select', label: 'Ball', when: state => state.scene === 'wall', options: [['stop', 'stops dead'], ['bounce', 'bounces back at 6 m/s']] },
    { key: 'T', kind: 'range', label: 'Contact time', when: state => state.scene === 'wall', min: 0.005, max: 0.06, step: 0.005, unit: ' s' },
    { key: 'shape', kind: 'select', label: 'Force shape', when: state => state.scene === 'wall', options: [['sine', 'smooth (half sine)'], ['square', 'constant']] },
    { key: 'e', kind: 'range', label: 'Restitution e', when: state => state.scene === 'carts', min: 0, max: 1, step: 0.05 },
    { key: 'basis', kind: 'select', label: 'Coordinates', when: state => state.scene === 'carts', options: [['velocity', 'velocities (v₁, v₂)'], ['mass', 'mass-weighted (√m v)'], ['eigen', 'eigenbasis (n̂, n̂⊥)']] }],
  steps: [
    { title: 'Impulse is an area', text: 'The wall’s [[force:force]] rises and falls over 0.01 s. The impulse $J = ∫ F dt$ is the area under $F(t)$, and it equals the change in [[momentum:momentum]]: $p(t)$ is the running integral of $F(t)$, and $F$ is its slope. Predict the impulse for each ball first.', set: { scene: 'wall', outcome: 'stop', T: 0.01, t: 0.01, _tab: 'force' } },
    { title: 'Reversing costs twice', text: 'Bouncing back at 6 m/s takes p from +3 to −3 kg·m/s: an impulse of −6 N·s, twice the stop, though the speed is unchanged.', set: { scene: 'wall', outcome: 'bounce', T: 0.01, t: 0.01, _tab: 'force', revealed: true } },
    { title: 'Padding spreads the same area', text: 'Stretch the contact to 0.05 s. The area stays −6 N·s, so the average force drops from 600 N to 120 N, and the peak of the smooth pulse drops by the same factor.', set: { scene: 'wall', outcome: 'bounce', T: 0.05, t: 0.05, _tab: 'force', revealed: true } },
    { title: 'A collision is a linear map', text: 'For two carts, the velocities after are a matrix times the velocities before: $v′ = Mv$. With the carts latched ($e = 0$), the 2 kg cart at +3 m/s and the 1 kg cart at −3 m/s both leave at +1 m/s, and [[kinetic:kinetic energy]] falls from 13.5 J to 1.5 J.', set: { scene: 'carts', e: 0, t: 2, basis: 'velocity', _tab: 'space', revealed: true } },
    { title: 'Change basis: energy becomes a circle', text: 'Use $u = (√m₁ v₁, √m₂ v₂)$. Kinetic energy is then $|u|²/2$, a circle, and total [[momentum:momentum]] is $u·(√m₁, √m₂)$, a line. In these coordinates $M$ is symmetric.', set: { scene: 'carts', e: 0, t: 2, basis: 'mass', _tab: 'space', revealed: true } },
    { title: 'Eigenvectors diagonalise the collision', text: 'Rotate to the orthonormal basis $n̂ ∝ (√m₁, √m₂)$ and $n̂_⊥$. $M$ becomes $diag(1, −e)$. Along $n̂$ (total [[momentum:momentum]]) nothing changes; along $n̂_⊥$ (relative motion) the component is reversed and multiplied by $e$. A latch ($e = 0$) projects $u$ onto the momentum line.', set: { scene: 'carts', e: 0, t: 2, basis: 'eigen', _tab: 'space', revealed: true } },
    { title: 'Elastic: a reflection', text: 'With $e = 1$, $M$ is the reflection $2n̂n̂ᵀ − I$. It keeps $|u|$, so the after point stays on the energy circle: −1 and +5 m/s, with momentum +3 and kinetic energy 13.5 J kept.', set: { scene: 'carts', e: 1, t: 2, basis: 'mass', _tab: 'space', revealed: true } }
  ],
  predict: {
    title: 'Predict the impulse',
    prompt: 'A 0.5 kg ball hits the wall at +6 m/s. What impulse does the wall give it in each case?',
    when: state => state._step === 0,
    levels: () => [{ label: 'stops dead (N·s)', min: -8, max: 8, step: 0.5 }, { label: 'bounces back (N·s)', min: -8, max: 8, step: 0.5 }],
    verdict(state, [stop, bounce]) {
      return (stop === -3 && bounce === -6 ? 'Both right. ' : '') + 'Impulse is the change in momentum: 0 − 3 = −3 N·s for the stop, and −3 − 3 = −6 N·s for the bounce. ' +
        (bounce === 2 * stop && stop !== -3 ? 'You had the ratio; check the sign: the wall pushes toward negative x. ' : '') + 'It is the area under F(t), whatever the force’s shape.'
    }
  },
  explain: {
    prompt: 'In the eigenbasis the collision matrix is diag(1, −e). What does each eigenvalue say physically?',
    expert: 'The eigenvector $n̂ ∝ (√m₁, √m₂)$ measures total momentum; eigenvalue 1 means the collision leaves it unchanged, because the contact forces are internal. The orthogonal eigenvector $n̂_⊥$ measures relative motion; eigenvalue $−e$ means the carts separate along it at e times the closing speed. With $e = 1$ kinetic energy ($|u|²$) is kept and M is a reflection; with $e = 0$ the relative component is removed, a projection onto the momentum line.',
    ideas: [
      { text: 'Eigenvalue 1: total momentum is unchanged.', words: ['momentum', 'conserv', 'unchanged', 'eigenvalue 1'] },
      { text: 'The contact forces are internal.', words: ['internal', 'equal and opposite', 'third law'] },
      { text: 'Eigenvalue −e: relative velocity reverses and scales by e.', words: ['relative', 'separat', 'restitution', 'revers'] },
      { text: '$e = 1$ is a reflection keeping energy; $e = 0$ is a projection.', words: ['reflect', 'project', 'energy', 'circle'] }
    ]
  },
  python: {
    names: ['e', 'v1_after', 'v2_after'],
    code: state => `# 2 kg cart at +3 m/s meets a 1 kg cart at -3 m/s. e is the restitution (0 latch, 1 elastic).\nm1, v1, m2, v2 = 2, 3, 1, -3\ne = ${state.e}\nM = m1 + m2\n# v' = A v with A from momentum conservation and v2' - v1' = -e (v2 - v1)\nA = [[(m1 - e*m2)/M, (1 + e)*m2/M], [(1 + e)*m1/M, (m2 - e*m1)/M]]\nv1_after = A[0][0]*v1 + A[0][1]*v2\nv2_after = A[1][0]*v1 + A[1][1]*v2\nprint("after:", v1_after, v2_after, "momentum", m1*v1_after + m2*v2_after)`,
    read({ e }) {
      if (!Number.isFinite(e) || !(e >= 0 && e <= 1)) return 'Choose e from 0 to 1.'
      return { e, scene: 'carts', t: 2 }
    }
  },
  view(state, { w }) {
    const phone = w < 400
    const hide = this.predict.when(state) && !state.revealed
    if (state.scene === 'wall') {
      const P = pulse(state), t = state.t, h = 200
      // Scene: the ball squashed against the wall, with the wall's force on it.
      const wx = w - (phone ? 60 : 90), cy = 110, squash = Math.sin(Math.PI * Math.min(1, t / state.T)) * (state.outcome === 'bounce' ? 9 : 7)
      let scene = wash('wall', w, h) + `<rect class="art-wall" x="${wx}" y="30" width="18" height="150" rx="3"/>` + `<ellipse class="art-ball" cx="${wx - 26 + squash / 2}" cy="${cy}" rx="${26 - squash / 2}" ry="${26 + squash / 3}"/>`
      const Fnow = P.F(t), vNow = P.p(t) / ballLesson.m
      scene += arrow(wx - 26, cy + 40, wx - 26 + Fnow / (phone ? 22 : 16), cy + 40, 'force', { width: 3.5 }) + text(wx - 30, cy + 62, 'F = ' + fmt(Fnow, 0) + ' N', { anchor: 'end', q: 'force', ...halo })
      scene += arrow(wx - 26, cy - 44, wx - 26 + vNow * 10, cy - 44, 'velocity', { width: 3 }) + text(wx - 30, cy - 54, 'v = ' + signed(vNow, 2) + ' m/s', { anchor: 'end', q: 'velocity', ...halo })
      scene += text(14, 24, `0.5 kg ball, contact ${fmt(state.T * 1000, 0)} ms, ${state.outcome === 'bounce' ? 'bounces' : 'stops'}`, { cls: 'st-tick st-halo' })
      // F(t) with its area so far; p(t) as the running integral.
      const fMax = Math.max(Math.abs(P.peak), 100), fTop = Math.ceil(fMax * 1.15 / 100) * 100
      const FG = plot({ w, h: 220, x: [0, state.T * 1000], y: [-fTop, 0], xTicks: ticks(0, state.T * 1000, state.T * 1000 / 5), yTicks: ticks(-fTop, 0, fTop / 4), xLabel: 't (ms)', yLabel: 'F (N)' })
      const pts = ticks(0, state.T, state.T / 120).map(s => [s, P.F(s)])
      let force = FG.frame
      if (!hide) {
        const done = pts.filter(([s]) => s <= t)
        if (done.length > 1) force += area([[FG.X(0), FG.Y(0)], ...done.map(([s, value]) => [FG.X(s * 1000), FG.Y(value)]), [FG.X(done.at(-1)[0] * 1000), FG.Y(0)]], 'st-area q-momentum')
        force += poly(pts.map(([s, value]) => [FG.X(s * 1000), FG.Y(value)]), 'st-line q-force') + seg(FG.X(0), FG.Y(P.average), FG.X(state.T * 1000), FG.Y(P.average), 'st-guide') +
          text(FG.X(state.T * 1000) - 4, FG.Y(P.average) + 14, 'average ' + fmt(P.average, 0) + ' N', { anchor: 'end', cls: 'st-tick st-halo' }) +
          text(w / 2, FG.Y(-fTop) - 8, `area so far = ${signed(P.impulse(t), 2)} N·s`, { anchor: 'middle', q: 'momentum', cls: 'st-halo' })
      } else force += text(FG.X(state.T * 500), FG.Y(-fTop / 2), 'Hidden until you predict', { anchor: 'middle', cls: 'st-tick' })
      force += FG.cursor(t * 1000)
      const pG = plot({ w, h: 190, x: [0, state.T * 1000], y: [-4, 4], xTicks: ticks(0, state.T * 1000, state.T * 1000 / 5), yTicks: ticks(-4, 4, 2), xLabel: 't (ms)', yLabel: 'p (kg·m/s)' })
      const momentum = pG.frame + (hide ? '' : poly(pts.map(([s]) => [pG.X(s * 1000), pG.Y(P.p(s))]), 'st-line q-momentum') + dot(pG.X(t * 1000), pG.Y(P.p(t)), 'st-fill q-momentum')) + pG.cursor(t * 1000)
      const equation = mml.math(
        mml.row(mml.v('J', 'momentum'), mml.o('='), mml.int(mml.n(0), mml.v('T')), mml.v('F', 'force'), mml.paren(mml.v('t')), mml.d(mml.v('t')), mml.o('='), mml.row(mml.o('Δ'), mml.v('p', 'momentum')), mml.o('='),
          mml.n(hide ? '?' : fmt(P.J, 2), 'momentum'), mml.u('N·s')),
        mml.row(mml.v('F', 'force'), mml.o('='), mml.frac(mml.row(mml.d(mml.v('p', 'momentum'))), mml.row(mml.d(mml.v('t')))), mml.gap, mml.sub(mml.v('F'), mml.t('avg')), mml.o('='), mml.frac(mml.v('J'), mml.v('T')), mml.o('='),
          mml.n(hide ? '?' : fmt(P.average, 0), 'force'), mml.u('N'), ...(state.shape === 'sine' ? [mml.gap, mml.sub(mml.v('F'), mml.t('peak')), mml.o('='), mml.frac(mml.row(mml.v('π'), mml.v('J')), mml.row(mml.n(2), mml.v('T'))), mml.o('='), mml.n(hide ? '?' : fmt(P.peak, 0), 'force'), mml.u('N')] : [])))
      const summary = `Contact lasts ${fmt(state.T * 1000, 0)} ms. ${hide ? 'The impulse is hidden until you predict.' : `The impulse is ${fmt(P.J, 2)} N·s, the average force ${fmt(P.average, 0)} N${state.shape === 'sine' ? ' and the peak ' + fmt(P.peak, 0) + ' N' : ''}.`} At t = ${fmt(t * 1000, 1)} ms the ball has momentum ${fmt(P.p(t), 2)} kg·m/s.`
      return {
        panels: [
          { id: 'scene', label: 'The ball', svg: svg(w, h, 'A ball pressed against a wall. ' + summary, scene) },
          { id: 'force', label: 'F(t) and its area', svg: svg(w, 220, 'Force against time during contact; the shaded area so far is the impulse. ' + summary, force) },
          { id: 'momentum', label: 'p(t)', svg: svg(w, 190, 'Momentum against time: the running integral of the force. ' + summary, momentum) }
        ], equation, summary
      }
    }

    // Two carts: the track, then velocity space in the chosen basis.
    const { m1, m2, v1, v2 } = cartLesson, after = afterCollision(state.e), C = collision(state.e)
    const t = state.t, before = t < 1
    const x1 = before ? -3 + v1 * t * 1 : -3 + v1 + after.v[0] * (t - 1), x2 = before ? 3 + v2 * t : 3 + v2 + after.v[1] * (t - 1)
    const h = 150, sc = phone ? 22 : 34, cx = w / 2
    let scene = wash('carts', w, h) + seg(10, 110, w - 10, 110, 'st-axis')
    const cart = (x, width, label, cls) => `<rect class="${cls}" x="${(cx + x * sc - width).toFixed(1)}" y="${110 - 34}" width="${width}" height="30" rx="4"/>` + text(cx + x * sc - width / 2, 98, label, { anchor: 'middle', cls: 'st-strong' })
    scene += cart(x1, 56, '2 kg', 'art-cart-a') + cart(x2 + 1.7, 40, '1 kg', 'art-cart-b')
    const vNow = before ? [v1, v2] : after.v
    scene += arrow(cx + x1 * sc - 28, 62, cx + x1 * sc - 28 + vNow[0] * 9, 62, 'velocity', { width: 3 }) + arrow(cx + (x2 + 1.7) * sc - 20, 62, cx + (x2 + 1.7) * sc - 20 + vNow[1] * 9, 62, 'velocity', { width: 3 })
    scene += text(14, 40, before ? `before: v = (${signed(v1)}, ${signed(v2)}) m/s` : `after: v′ = (${signed(after.v[0], 2)}, ${signed(after.v[1], 2)}) m/s`, { q: 'velocity', cls: 'st-halo' }) +
      text(w - 14, 40, `p = ${signed(before ? after.p0 : after.p, 2)} kg·m/s   K = ${fmt(before ? after.K0 : after.K, 2)} J`, { anchor: 'end', cls: 'st-tick st-halo' })

    // Velocity space. Each basis is a linear change of coordinates of the same two points (before and after).
    const S = phone ? 300 : 300, mid = S / 2, k = phone ? 16 : 18
    const toScreen = ([a, b]) => [w / 2 + a * k, mid - b * k]
    const D = C.D
    const coords = vector => state.basis === 'velocity' ? vector : state.basis === 'mass' ? [D[0] * vector[0], D[1] * vector[1]] :
      [dotv([D[0] * vector[0], D[1] * vector[1]], C.n), dotv([D[0] * vector[0], D[1] * vector[1]], C.perp)]
    const axis = state.basis === 'velocity' ? ['v₁', 'v₂'] : state.basis === 'mass' ? ['√m₁ v₁', '√m₂ v₂'] : ['along n̂', 'along n̂⊥']
    let space = wash('space', w, S) + seg(16, mid, w - 16, mid, 'st-axis') + seg(w / 2, 10, w / 2, S - 10, 'st-axis') +
      text(w - 18, mid - 6, axis[0], { anchor: 'end', cls: 'st-tick' }) + text(w / 2 + 6, 20, axis[1], { cls: 'st-tick' })
    // The energy level set (ellipse in plain velocities, circle otherwise) and the momentum line.
    const ring = ticks(0, 2 * Math.PI, Math.PI / 90).map(a => {
      const radius = Math.sqrt(2 * after.K0), u = [radius * Math.cos(a), radius * Math.sin(a)]
      return toScreen(coords([u[0] / D[0], u[1] / D[1]]))
    })
    space += poly(ring, 'st-line q-kinetic st-thin') + text(ring[20][0] + 6, ring[20][1] - 6, 'K = 13.5 J', { q: 'kinetic', cls: 'st-halo' })
    const lineAt = s => { const base = scale(C.n, after.p0 / (C.n[0] * D[0] + C.n[1] * D[1]) * 1), u = [base[0] + C.perp[0] * s, base[1] + C.perp[1] * s]; return toScreen(coords([u[0] / D[0], u[1] / D[1]])) }
    space += seg(...lineAt(-9), ...lineAt(9), 'st-line q-momentum') + text(lineAt(-6.5)[0] + 8, lineAt(-6.5)[1], 'p = +3', { q: 'momentum', cls: 'st-halo' })
    // Eigen-directions through the origin, and the orthogonal decomposition of the before point.
    const dir = vector => toScreen(coords([vector[0] / D[0], vector[1] / D[1]]))
    space += `<g class="st-dashed">${seg(...dir(scale(C.n, -8)), ...dir(scale(C.n, 8)), 'st-guide')}${seg(...dir(scale(C.perp, -8)), ...dir(scale(C.perp, 8)), 'st-guide')}</g>` +
      text(dir(scale(C.n, 5.5))[0], dir(scale(C.n, 5.5))[1] + 16, 'n̂ (λ = 1)', { anchor: 'middle', cls: 'st-tick st-halo' }) +
      text(dir(scale(C.perp, 5.5))[0] - 8, dir(scale(C.perp, 5.5))[1], `n̂⊥ (λ = ${fmt(-state.e, 2)})`, { anchor: 'end', cls: 'st-tick st-halo' })
    const b0 = [v1, v2], a0 = after.v
    const uB = [D[0] * b0[0], D[1] * b0[1]], along = scale(C.n, dotv(uB, C.n))
    space += `<g class="st-dashed">${seg(...toScreen(coords(b0)), ...dir(along), 'st-line q-neutral st-thin')}</g>`
    space += dot(...toScreen(coords(b0)), 'st-fill q-velocity', 5.5) + text(toScreen(coords(b0))[0] + 8, toScreen(coords(b0))[1] - 8, 'before', { q: 'velocity', cls: 'st-halo' })
    if (!before || state.t >= 1) space += dot(...toScreen(coords(a0)), 'st-fill q-acceleration', 5.5) + text(toScreen(coords(a0))[0] - 8, toScreen(coords(a0))[1] + 16, 'after', { anchor: 'end', q: 'acceleration', cls: 'st-halo' }) +
      `<g class="st-faint">${arrow(...toScreen(coords(b0)), ...toScreen(coords(a0)), 'acceleration', { width: 2 })}</g>`

    const M = state.basis === 'velocity' ? C.Mv : state.basis === 'mass' ? C.Mu : [[1, 0], [0, -state.e]]
    const name = state.basis === 'velocity' ? 'M' : state.basis === 'mass' ? 'DMD⁻¹' : 'QᵀDMD⁻¹Q'
    const equation = mml.math(
      mml.row(mml.t(name + ' = '), mml.matrix(matrixRows(M))),
      mml.row(mml.vec('v', 'velocity'), mml.o('′'), mml.o('='), mml.v('M'), mml.vec('v', 'velocity'), mml.o('='), mml.matrix(matrixRows(C.Mv)), mml.col([v1, v2], 'velocity'), mml.o('='), mml.col([fmt(after.v[0], 2), fmt(after.v[1], 2)], 'velocity')),
      mml.row(mml.hat('n'), mml.o('='), mml.frac(mml.n(1), `<msqrt><msub><mi>m</mi><mn>1</mn></msub><mo>+</mo><msub><mi>m</mi><mn>2</mn></msub></msqrt>`), mml.col(['<msqrt><mn>2</mn></msqrt>', '<mn>1</mn>']), mml.gap,
        mml.gap),
      mml.row(mml.v('K', 'kinetic'), mml.o(':'), mml.n(fmt(after.K0, 2)), mml.o('→'), mml.n(fmt(after.K, 2), 'kinetic'), mml.u('J'), mml.gap, mml.v('p', 'momentum'), mml.o(':'), mml.n(fmt(after.p0, 2)), mml.o('→'), mml.n(fmt(after.p, 2), 'momentum')))
    const summary = `Restitution e = ${fmt(state.e, 2)}. Before: (${signed(v1)}, ${signed(v2)}) m/s; after: (${signed(after.v[0], 2)}, ${signed(after.v[1], 2)}) m/s. ` +
      `Momentum stays ${fmt(after.p, 2)} kg·m/s; kinetic energy goes from ${fmt(after.K0, 2)} J to ${fmt(after.K, 2)} J. ` +
      `In the ${state.basis === 'eigen' ? 'eigenbasis the collision matrix is diag(1, ' + fmt(-state.e, 2) + ')' : state.basis === 'mass' ? 'mass-weighted coordinates energy is a circle and the matrix is symmetric' : 'plain velocities energy is an ellipse'}.`
    return {
      panels: [
        { id: 'scene', label: 'The carts', svg: svg(w, h, 'Two carts on a track. ' + summary, scene) },
        { id: 'space', label: 'Velocity space', svg: svg(w, S, 'The velocities before and after as points, with the energy level set and the momentum line. ' + summary, space) }
      ], equation, summary
    }
  }
}

export const energyStages = { [work.id]: work, [energy.id]: energy, [impulse.id]: impulse }
