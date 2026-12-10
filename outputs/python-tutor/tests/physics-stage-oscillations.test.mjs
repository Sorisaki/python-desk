// Oscillations chapter stages (visual overhaul): the phasor reproduces the lesson's cart, the spring's exact
// solution matches a fine numerical integration in every damping regime and its eigenvalues are A's, and the
// bead string's modes are orthonormal eigenvectors of K whose sum carries a pulse at the wave speed.
import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsStages } from '../public/physics-stages.mjs'
import { initialState, stageMarkup } from '../public/physics-stage.mjs'
import { beadString, criticalB, cycleLesson, markerIndex, phasor, springLesson, springModel, stringLesson, stringMotion } from '../public/physics-stages-oscillations.mjs'

const near = (actual, expected, label, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} ≠ ${expected}`)

test('phasor: the lesson cart reads +4, 0, −4, 0, +4 cm at 0 to 4 s, and v is the derivative of x', () => {
  ;[4, 0, -4, 0, 4].forEach((x, t) => near(phasor(cycleLesson, t).x, x, 'x at ' + t + ' s', 1e-12))
  assert.ok(phasor(cycleLesson, 1).v < 0 && phasor(cycleLesson, 3).v > 0, 'opposite directions at the two crossings')
  for (const t of [0.3, 1.7, 2.9]) {
    const h = 1e-5, numeric = (phasor(cycleLesson, t + h).x - phasor(cycleLesson, t - h).x) / (2 * h)
    near(phasor(cycleLesson, t).v, numeric, 'v = dx/dt at ' + t, 1e-6)
    near(phasor(cycleLesson, t).a, -((2 * Math.PI / 4) ** 2) * phasor(cycleLesson, t).x, 'a = −ω²x', 1e-12)
  }
  const def = physicsStages['physics-repeat-motion']
  const verdict = def.predict.verdict(initialState(def), [-4, 0])
  assert.match(verdict, /^Right\./)
})

test('spring: T = 0.63 s for the lesson, independent of amplitude; exact solution matches RK4 in all regimes', () => {
  const lesson = springModel(springLesson)
  near(lesson.period, 2 * Math.PI * 0.1, 'T = 2π√(m/k)', 1e-12)
  near(springModel({ ...springLesson, x0: 0.08 }).period, lesson.period, 'amplitude does not change T')
  near(springModel({ ...springLesson, m: 2 }).period, 2 * lesson.period, 'four times the mass doubles T', 1e-12)
  near(springModel({ ...springLesson, x0: 0.08 }).at(0.37).x, 2 * lesson.at(0.37).x, 'linearity', 1e-12)
  near(Math.sqrt(springLesson.k) * 0.04, Math.abs(Math.min(...Array.from({ length: 700 }, (_, i) => lesson.at(i / 1000).v))) * Math.sqrt(springLesson.m), 'top speed 0.4 m/s', 2e-4)
  assert.equal(criticalB(springLesson), 10)
  for (const b of [0, 2, 10, 25]) {
    const model = springModel({ ...springLesson, b }), { m, k } = springLesson
    assert.equal(model.kind, b === 0 ? 'free' : b < 10 ? 'under' : b === 10 ? 'critical' : 'over')
    // Eigenvalues satisfy det(A − λI) = λ² + (b/m)λ + k/m = 0.
    for (const [re, im] of model.lambdas) { near(re * re - im * im + b / m * re + k / m, 0, 'real part, b = ' + b, 1e-9); near(2 * re * im + b / m * im, 0, 'imaginary part', 1e-9) }
    let x = springLesson.x0, v = 0
    const f = (x, v) => [v, (-k * x - b * v) / m], dt = 1e-4
    for (let i = 0; i < 12000; i++) {
      const [a1, b1] = f(x, v), [a2, b2] = f(x + a1 * dt / 2, v + b1 * dt / 2), [a3, b3] = f(x + a2 * dt / 2, v + b2 * dt / 2), [a4, b4] = f(x + a3 * dt, v + b3 * dt)
      x += dt / 6 * (a1 + 2 * a2 + 2 * a3 + a4); v += dt / 6 * (b1 + 2 * b2 + 2 * b3 + b4)
    }
    near(model.at(1.2).x, x, 'x(1.2 s), b = ' + b, 1e-9); near(model.at(1.2).v, v, 'v(1.2 s), b = ' + b, 1e-8)
  }
  // Overdamped eigenvectors (1, λ) are eigenvectors of A.
  const over = springModel({ ...springLesson, b: 25 })
  for (const [one, l] of over.vectors) { const [r1, r2] = over.A.map(row => row[0] * one + row[1] * l); near(r1, l * one, 'A φ = λ φ (1)', 1e-9); near(r2, l * l, 'A φ = λ φ (2)', 1e-9) }
})

test('bead string: modes are orthonormal eigenvectors of K, ω₂/ω₁ = √3 for two beads, and a pulse reaches 9 m at 1.5 s', () => {
  for (const N of [2, 3, 8, 40]) {
    const chain = beadString(N)
    for (const a of chain.modes) {
      const Kphi = a.shape.map((value, j) => 2 * value - (a.shape[j - 1] ?? 0) - (a.shape[j + 1] ?? 0))
      Kphi.forEach((value, j) => near(value, a.lambda * a.shape[j], `K φ = λ φ, N = ${N}, k = ${a.k}`, 1e-12))
      near(a.omega, chain.w0 * Math.sqrt(a.lambda), 'ω_k = ω₀√λ_k', 1e-12)
      for (const b of chain.modes) near(a.shape.reduce((s, value, j) => s + value * b.shape[j], 0), a.k === b.k ? 1 : 0, 'orthonormal', 1e-12)
    }
  }
  const two = beadString(2)
  near(two.modes[1].omega / two.modes[0].omega, Math.sqrt(3), 'ω₂/ω₁', 1e-12)
  const sloshing = stringMotion(two, 'one')
  near(sloshing.c[0], sloshing.c[1], 'pulling one bead is equal parts of both modes', 1e-12)
  // Energy leaves the first bead: near the beat half-period the first bead is almost still.
  const beat = Math.PI / (two.modes[1].omega - two.modes[0].omega)
  const window = Array.from({ length: 200 }, (_, i) => Math.abs(sloshing.at(beat - 2 + i / 50)[0]))
  assert.ok(Math.min(...Array.from({ length: 12 }, (_, i) => Math.max(...window.slice(i * 16, i * 16 + 40))))< 0.35, 'the first bead’s swing collapses mid-beat')
  // A single mode keeps its shape.
  const mode = stringMotion(beadString(8), 'mode', 3), shape0 = mode.at(0), later = mode.at(0.77), ratio = later[1] / shape0[1]
  later.forEach((value, j) => near(value, ratio * shape0[j], 'shape kept', 1e-12))
  // The pulse: the marked bead peaks near 1.5 s.
  const chain = beadString(40), pulse = stringMotion(chain, 'pulse'), j = markerIndex(chain)
  const times = Array.from({ length: 301 }, (_, i) => i / 100), ys = times.map(t => pulse.at(t)[j])
  const peak = times[ys.indexOf(Math.max(...ys))]
  near(peak, (stringLesson.marker - stringLesson.pulseAt) / stringLesson.v, 'arrival', 0.08)
  near(chain.xs[j], 9, 'marked bead at 9 m', 0.15)
})

test('every Oscillations stage renders each step at both widths with no gaps in the numbers', () => {
  for (const id of ['physics-repeat-motion', 'physics-spring-motion', 'physics-wave-travel']) {
    const def = physicsStages[id]
    def.steps.forEach((step, index) => {
      for (const w of [560, 360]) {
        const view = def.view({ ...initialState(def), ...step.set, _step: index }, { w })
        const all = view.equation + view.summary + view.panels.map(panel => panel.svg).join('')
        assert.doesNotMatch(all, /NaN|undefined|Infinity|style=/, `${id} step ${index} at ${w}`)
        assert.ok(view.panels.every(panel => /aria-label="[^"]{12,}"/.test(panel.svg)), `${id} panels are labelled`)
      }
    })
    assert.match(stageMarkup(def), new RegExp(`data-physics-stage="${id}"`))
    assert.equal(typeof def.python.read(Object.fromEntries(def.python.names.map(name => [name, null])), initialState(def)), 'string', id + ' rejects nulls')
  }
})

test('Codex round: prediction ranges cover accepted parameters, and a mode envelope passes through its beads', () => {
  const string = physicsStages['physics-wave-travel']
  const slow = { ...initialState(string), v: 1 }
  assert.ok(string.predict.levels(slow)[0].max >= 6, 'a 6 s arrival fits')
  const spring = physicsStages['physics-spring-motion']
  const soft = { ...initialState(spring), k: 5 }
  assert.ok(spring.predict.levels(soft).every(level => level.max >= 2 * Math.PI * Math.sqrt(2 / 5)), 'a 3.97 s period fits')
  assert.ok(spring.clock(soft).max >= 3 * 2 * Math.PI * Math.sqrt(0.5 / 5) - 1e-9, 'the clock runs three periods')
  const def = string, state = { ...initialState(def), N: 8, start: 'mode', mode: 3, t: 0 }
  const svgText = def.view(state, { w: 560 }).panels[0].svg
  const ys = [...svgText.matchAll(/<path class="st-line q-displacement st-thin st-faint" d="M([^"]+)"/g)].flatMap(m => m[1].split('L').map(pt => Number(pt.split(',')[1])))
  assert.ok(ys.length > 0 && ys.every(y => y >= 0 && y <= 200), 'envelope stays inside the scene')
  const beads = beadString(8), motion = stringMotion(beads, 'mode', 3), size = Math.abs(motion.c[2]) * Math.sqrt(2 / 9)
  beads.xs.forEach((x, j) => near(Math.abs(motion.y0[j]), Math.abs(size * Math.sin(3 * Math.PI * x / beads.L)), 'bead on its envelope', 1e-9))
})

test('the pulse clock stretches with a slower wave, so the crest still reaches the marked bead', () => {
  const string = physicsStages['physics-wave-travel']
  for (const v of [1, 4, 10]) {
    const state = string.normalize({ ...initialState(string), N: 40, start: 'pulse', v })
    const arrival = (stringLesson.marker - stringLesson.pulseAt) / v
    assert.ok(string.clock(state).max >= arrival + 2, `v = ${v}: clock reaches past the arrival at ${arrival} s`)
  }
  assert.equal(string.clock(string.normalize({ ...initialState(string), N: 40, start: 'pulse' })).max, 6, 'the lesson speed keeps its 6 s window')
})
