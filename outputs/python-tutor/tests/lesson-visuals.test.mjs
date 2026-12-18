import test from 'node:test'
import assert from 'node:assert/strict'
import { compassModel } from '../public/physics-compass.mjs'
import { springState } from '../public/physics-spring.mjs'
import { damperModel } from '../public/physics-figures.mjs'
import { charTrace, compareDampers, dampingTrace, mergingModes, zetaOptions } from '../public/math-figures-physics-de2.mjs'
import { shmCoefficients } from '../public/math-figures-physics-calculus.mjs'
import { planeState } from '../public/math-figures-physics-systems.mjs'
import { rootPair } from '../public/study-planes.mjs'
import { figureCatalog, lessonFigures, partFigures } from '../public/study-figures.mjs'

const near = (x, y, eps = 1e-9) => assert.ok(Math.abs(x - y) < eps, x + ' vs ' + y)

test('Ørsted’s four orientations follow I × r. Cancelling the north component gives a right angle', () => {
  for (const [south, above, east] of [[0, 0, -100], [0, 1, 100], [1, 0, 100], [1, 1, -100]]) {
    const m = compassModel({ south, above, cancel: 0 })
    assert.equal(m.east, east)
    assert.equal(m.north, 25)
    near(m.angle, Math.sign(east) * 75.963756532)
    near(compassModel({ south, above, cancel: 1 }).angle, Math.sign(east) * 90)
  }
  assert.doesNotMatch(lessonFigures('physics-magnetic-sources'), /physMagForcePath/)
  assert.match(lessonFigures('physics-magnetic-force'), /physMagForcePath/)
  assert.match(partFigures('physics-magnetic-sources'), /physFieldPatterns/)
})

test('spring coordinates reproduce both initial data, the turning point and a clockwise quarter turn', () => {
  for (const [x, v] of [[0.02, 0.3], [-0.04, 0.6], [0, -0.45], [0.01, 0], [0, 0]]) {
    const m = springState(x, v, 0)
    const maths = shmCoefficients(x, v, m.w)
    if (m.A) near(m.phase, -maths.phase)
    near(m.x, x)
    near(m.v, v)
    const quarter = springState(x, v, 0.25)
    near(quarter.x, v / 20)
    near(quarter.v, -20 * x)
    for (let i = 0; i <= 100; i++) {
      const { kinetic, potential, x: position, t } = springState(x, v, i / 100)
      near(position, maths.position(t))
      near(kinetic + potential, 100 * x * x + 0.25 * v * v)
    }
    if (m.A) {
      near(springState(x, v, m.turn / m.T).v, 0)
      near(m.A * Math.cos(m.phase), x)
      near(-20 * m.A * Math.sin(m.phase), v)
      near(springState(x, v, -m.elapsed).x, 0)
      assert.ok(springState(x, v, -m.elapsed).v > 0)
    } else {
      assert.equal(m.phase, null)
      assert.equal(m.turn, null)
    }
  }
  const m = springState(0.02, 0.3, 0)
  near(m.energy, 0.0625)
  near(m.A, 0.025)
  near(m.elapsed, 0.14758361765)
})

test('the roots satisfy both parts of the quadratic and the dot marks final entry, including overshoot', () => {
  const check = (m, band) => {
    for (const [re, im] of rootPair(m.gamma, m.w0)) {
      near(re * re - im * im + 2 * m.gamma * re + m.w0 ** 2, 0)
      near(2 * im * (re + m.gamma), 0)
    }
    near(Math.abs(m.x(m.settle)), band)
    assert.ok(Math.abs(m.x(m.settle - 1e-5)) > band)
    for (let i = 1; i < 1500; i++) assert.ok(Math.abs(m.x(m.settle + i / 50)) <= band)
  }
  for (const i of [0, 1, 2, 3]) check(damperModel(i), 0.01)
  for (const i of zetaOptions.keys()) check(dampingTrace(i, 3), 0.02)
  near(damperModel(2).settle, 1.327670414)
  near(damperModel(3).settle, 4.455618083)
  assert.ok(dampingTrace(zetaOptions.indexOf(0.8), 3).settle < dampingTrace(zetaOptions.indexOf(1), 3).settle)
})

test('the fastest of the 21 dampers follows the lesson’s independent 5 ms scan as tolerance shrinks', () => {
  for (const [tol, ratio, sampled] of [[0.1, 0.6, 0.78], [0.02, 0.8, 1.25], [0.001, 28 / 30, 2.335], [0.00001, 29 / 30, 3.625]]) {
    const { cases, best, critical } = compareDampers(3, tol)
    assert.equal(cases.length, 21)
    near(best.zeta, ratio)
    assert.ok(best.settle >= sampled && best.settle <= sampled + 0.005)
    assert.ok(best.settle < critical.settle)
    for (const d of cases) near(Math.abs(d.x(d.settle)), tol)
  }
})

test('the modal velocity is the slope of the trace and the merging terms converge to Euler’s solution', () => {
  for (const pair of [[1, 2], [2, 2], [0, 4]]) {
    const m = charTrace(...pair, 0.5)
    for (const t of [0, 0.25, 1, 3]) near(m.v(t), (m.x(t + 1e-5) - m.x(t - 1e-5)) / 2e-5, 1e-7)
  }
  let error = 1
  for (const gap of [0.5, 0.05, 0.005]) {
    const m = mergingModes(gap)
    near(m.sum(0), 1)
    near(m.A * (-2 + gap) + m.B * (-2 - gap), 0)
    const difference = Math.abs(m.sum(1) - 3 / Math.exp(2))
    assert.ok(difference < error)
    error = difference
  }
  assert.ok(error < 3e-6)
})

test('portraits solve the companion system on either side of the parabola and on both axes', () => {
  for (const [T, D] of [[0, 4], [-4, 4], [-5, -4], [2, 4], [2, 0], [0, 0], [-1, 2]]) {
    const at = t => planeState(T, D, 0.45, -0.32, t)
    near(at(0)[0], 0.45)
    near(at(0)[1], -0.32)
    const [x, v] = at(0.3), h = 1e-5
    near((at(0.3 + h)[0] - at(0.3 - h)[0]) / (2 * h), v, 1e-7)
    near((at(0.3 + h)[1] - at(0.3 - h)[1]) / (2 * h), T * v - D * x, 1e-7)
  }
  const at = (trace, det) => figureCatalog.traceDetPlane.draw({ trace, det }).result
  assert.match(at(-5, -4), /saddle/)
  assert.match(at(-4, 4), /degenerate node/)
  assert.match(at(-5, 4), /stable node/)
  assert.match(at(0, 4), /centre/)
})
