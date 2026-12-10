// Interference chapter stages (visual overhaul): superposed pulses conserve energy and split it as the
// linear algebra says; the first-order wave system's eigenvectors are the two travelling directions; the
// Fourier coefficients of a pluck match numerical projection, Parseval gives the error, and Gram–Schmidt
// makes the polynomial basis orthonormal; beats, the spectrum's resolution and the Doppler shift follow theory.
import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsStages } from '../public/physics-stages.mjs'
import { initialState, stageMarkup } from '../public/physics-stage.mjs'
import {
  basisFunctions, beatRate, doppler, fitCoefficients, fundamental, gramCosines, guitarLesson, heardPitch, meetTime, overlapKineticShare,
  overlapLesson, pluckCoefficient, pluckShape, pulses, resolved, spectrum, stringEnergy, stringModes, survivesTouch
} from '../public/physics-stages-interference.mjs'

const near = (actual, expected, label, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} ≠ ${expected}`)
const ids = ['physics-wave-superpose', 'physics-wave-nodes', 'physics-wave-sound']

test('superposition: the pulses solve the wave equation, energy is conserved, and the overlap split is 100% / 0%', () => {
  const state = { h2: -3, v: 2 }, meet = meetTime(state)
  near(meet, 1.5, 'the lesson pulses meet at 1.5 s')
  // y_tt = v² y_xx by central differences at a few points and times.
  for (const [x, t] of [[4.2, 0.4], [6.1, 1.5], [7.3, 2.2]]) {
    const h = 1e-3, y = (xx, tt) => pulses(state, tt).y(xx)
    const ytt = (y(x, t + h) - 2 * y(x, t) + y(x, t - h)) / (h * h), yxx = (y(x + h, t) - 2 * y(x, t) + y(x - h, t)) / (h * h)
    near(ytt, state.v ** 2 * yxx, `wave equation at (${x}, ${t})`, 1e-3)
    near(pulses(state, t).yt(x), (y(x, t + h) - y(x, t - h)) / (2 * h), 'yt is ∂y/∂t', 1e-4)
  }
  const start = stringEnergy(state, 0), mid = stringEnergy(state, meet)
  near(start.K, start.U, 'a lone travelling pulse has equal kinetic and potential energy', 1e-6)
  near(mid.K + mid.U, start.K + start.U, 'energy is conserved through the overlap', 1e-6)
  near(mid.U, 0, 'inverted pulses: no potential energy at full overlap', 1e-9)
  const up = stringEnergy({ h2: 3, v: 2 }, meet)
  near(up.K, 0, 'upright pulses: no kinetic energy at full overlap', 1e-9)
  for (const h2 of [-4.5, -1.5, 1.5, 4]) { const e = stringEnergy({ h2, v: 2 }, meet); near(e.K / (e.K + e.U), overlapKineticShare(h2), 'share formula, h2 = ' + h2, 1e-6) }
  // The first-order system's matrix [[0,1],[1,0]]: (1, −1) has eigenvalue −1 (moves right), (1, 1) eigenvalue +1 (moves left).
  const right = pulses({ h2: 0, v: 2 }, 0.7), left = pulses({ h2: 3, v: 2 }, 0.7), x = 4.3
  const u = right.yx(x), w = right.yt(x) / 2
  near(u + w, 0, 'a right-mover lies along (1, −1)', 1e-12)
  const xl = 7.6, ul = left.yx(xl) - right.yx(xl), wl = (left.yt(xl) - right.yt(xl)) / 2
  near(ul - wl, 0, 'a left-mover lies along (1, 1)', 1e-12)
  const def = physicsStages['physics-wave-superpose']
  assert.match(def.predict.verdict(initialState(def), [100, 0]), /^Both right\./)
})

test('standing waves: f₁ = 110 Hz, coefficients match numerical projection, Parseval gives the error, the touch keeps even modes', () => {
  near(fundamental(guitarLesson), 110, 'f₁ = v/2L')
  const N = 4000, p = 0.2
  for (const n of [1, 2, 3, 7]) {
    let sum = 0
    for (let i = 0; i <= N; i++) sum += (i === 0 || i === N ? 0.5 : 1) * pluckShape(i / N, p) * Math.sin(n * Math.PI * i / N)
    near(pluckCoefficient(n, p), 2 * sum / N, 'c_' + n + ' = (2/L)∫ y₀ φ_n dx', 1e-5)
  }
  near(pluckCoefficient(2, 0.5), 0, 'a middle pluck has no even modes', 1e-12)
  // The partial sum converges to the pluck, and its error is what Parseval says.
  const model = stringModes({ p, terms: 12, touch: false })
  let err = 0, norm = 0
  for (let i = 0; i <= N; i++) { const s = i / N, wgt = i === 0 || i === N ? 0.5 : 1; err += wgt * (pluckShape(s, p) - model.partial(s, 0)) ** 2; norm += wgt * pluckShape(s, p) ** 2 }
  near(model.error, Math.sqrt(err / norm), 'Parseval error', 2e-3)
  near(model.exact(0.37, 0), pluckShape(0.37, p), '200 modes reproduce the pluck', 0.02)
  assert.deepEqual([1, 2, 3, 4].map(survivesTouch), [false, true, false, true])
  const touched = stringModes({ p, terms: 12, touch: true })
  assert.equal(touched.coefficients.find(c => c.kept && Math.abs(c.c) > 1e-9).f, 220, 'the touch leaves 220 Hz lowest')
  const def = physicsStages['physics-wave-nodes']
  assert.match(def.predict.verdict(initialState(def), [143, 220]), /^Both right\./)
})

test('bases: sines and Gram–Schmidt polynomials are orthonormal, raw polynomials are not, and only orthogonal coefficients stay put', () => {
  const identity = rows => rows.every((row, i) => row.every((value, j) => Math.abs(value - (i === j ? 1 : 0)) < 1e-6))
  assert.ok(identity(gramCosines(basisFunctions('sine', 4), 4)), 'sines are orthogonal')
  assert.ok(identity(gramCosines(basisFunctions('gs', 4), 4)), 'Gram–Schmidt output is orthogonal')
  assert.ok(gramCosines(basisFunctions('poly', 3))[0][1] > 0.9, 'raw polynomials are nearly parallel')
  const target = Array.from({ length: 401 }, (_, i) => pluckShape(i / 400, 0.2))
  for (const kind of ['sine', 'gs']) near(fitCoefficients(kind, target, 3).c[0], fitCoefficients(kind, target, 6).c[0], kind + ': c₁ is final', 1e-9)
  assert.ok(Math.abs(fitCoefficients('poly', target, 3).c[0] - fitCoefficients('poly', target, 6).c[0]) > 0.05, 'raw polynomials: c₁ drifts')
  // Every basis spans the same polynomials at a given size, so raw and orthogonalised fits agree as functions.
  const fit = kind => { const { B, c } = fitCoefficients(kind, target, 5); return target.map((_, i) => B.reduce((acc, f, k) => acc + c[k] * f[i], 0)) }
  const a = fit('poly'), b = fit('gs')
  near(Math.max(...a.map((value, i) => Math.abs(value - b[i]))), 0, 'same span, same fit', 1e-6)
})

test('sound: beats at |Δf|, pitch at the mean, peaks resolve once T ≥ 1/Δf, and the Doppler shift is f/(1 − u/c)', () => {
  const lesson = { f1: 258, f2: 262 }
  assert.equal(beatRate(lesson), 4)
  assert.equal(heardPitch(lesson), 260)
  // Envelope zero at 0.125 s: the summed signal over a carrier cycle there is tiny.
  const sum = t => Math.cos(2 * Math.PI * 258 * t) + Math.cos(2 * Math.PI * 262 * t)
  assert.ok(Math.max(...Array.from({ length: 40 }, (_, i) => Math.abs(sum(0.125 + i / 40 / 2000)))) < 0.013, 'silence at 0.125 s')
  const freqs = [258, 260, 262]
  const long = spectrum({ ...lesson, window: 1000 }, freqs), short = spectrum({ ...lesson, window: 150 }, freqs)
  near(long[0], 1, 'a unit tone peaks at 1', 0.01)
  assert.ok(long[1] < 0.05, 'one second separates the peaks')
  assert.ok(short[1] > short[0], '150 ms merges them into one peak at the mean')
  assert.equal(resolved({ ...lesson, window: 250 }), true)
  assert.equal(resolved({ ...lesson, window: 240 }), false)
  const d = doppler({ f1: 258, u: 40 })
  near(d.ahead, 258 / (1 - 40 / 343), 'ahead', 1e-9)
  near(d.behind, 258 / (1 + 40 / 343), 'behind', 1e-9)
  const def = physicsStages['physics-wave-sound']
  assert.match(def.predict.verdict(initialState(def), [4, 260]), /^Both right\./)
  assert.match(def.predict.verdict(initialState(def), [2, 260]), /twice per envelope cycle/)
  // Codex round: the beat slider covers every rate the tone controls allow.
  const widest = { ...initialState(def), f1: 250, f2: 270 }
  assert.ok(def.predict.levels(widest)[0].max >= beatRate(widest), 'the beat slider reaches 20 per second')
  assert.match(def.predict.verdict(widest, [20, 260]), /^Both right\./)
})

test('every Interference stage renders each step at both widths, and Listen describes what it plays', () => {
  for (const id of ids) {
    const def = physicsStages[id]
    def.steps.forEach((step, index) => {
      for (const w of [560, 360]) {
        const view = def.view(def.normalize({ ...initialState(def), ...step.set, _step: index }), { w })
        const all = view.equation + view.summary + view.panels.map(panel => panel.svg).join('')
        assert.doesNotMatch(all, /NaN|undefined|Infinity|style=/, `${id} step ${index} at ${w}`)
        assert.ok(view.panels.every(panel => /aria-label="[^"]{12,}"/.test(panel.svg)), `${id} panels are labelled`)
      }
    })
    assert.match(stageMarkup(def), new RegExp(`data-physics-stage="${id}"`))
    assert.equal(typeof def.python.read(Object.fromEntries(def.python.names.map(name => [name, null])), initialState(def)), 'string', id + ' rejects nulls')
  }
  const nodes = physicsStages['physics-wave-nodes'], sound = physicsStages['physics-wave-sound']
  assert.match(stageMarkup(nodes), /data-stage-listen/)
  const touched = nodes.listen({ p: 0.2, terms: 12, touch: true })
  assert.ok(touched.tones.every(tone => Math.round(tone.f / 110) % 2 === 0), 'the touched string plays only even harmonics')
  near(touched.tones.reduce((acc, tone) => acc + tone.gain, 0), 1, 'gains sum to one')
  assert.equal(nodes.listen({ p: 0.5, terms: 12, touch: true }).tones.length, 0, 'a middle pluck touched at the middle is silent')
  assert.deepEqual(sound.listen({ f1: 258, f2: 262, u: 0, _tab: 'beats' }).tones.map(tone => tone.f), [258, 262])
  assert.equal(sound.listen({ f1: 258, f2: 262, u: 40, _tab: 'doppler' }).tones.length, 2)
  assert.match(stageMarkup(physicsStages['physics-wave-superpose']), /^(?![\s\S]*data-stage-listen)/, 'no Listen without a sound')
  assert.equal(overlapLesson.h2, -3)
})

test('Codex round: every Interference clock plays its whole run in a few seconds (speed is clock units per real second)', () => {
  for (const id of ids) {
    const def = physicsStages[id]
    const clock = def.clock(initialState(def)), seconds = (clock.max - clock.min) / (clock.speed ?? 1)
    assert.ok(seconds >= 2 && seconds <= 30, `${id} plays in ${seconds} s`)
  }
})
