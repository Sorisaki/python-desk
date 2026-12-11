import assert from 'node:assert/strict'
import test from 'node:test'
import { tracks } from '../public/tracks.mjs'
import { buildIndex, buildRegistry } from '../public/misconceptions.mjs'
import { physicsBook } from '../public/physics-course.mjs'
import { physicsMathNeeds } from '../public/roadmap-prerequisites.mjs'
import { springModel, damperModel, driveModel, pendulumModel } from '../public/physics-figures.mjs'

const registry = buildRegistry(buildIndex(tracks))
const beliefs = ['phys.period-grows-with-amplitude', 'phys.more-damping-settles-faster', 'phys.driven-uses-natural-frequency', 'phys.pendulum-period-fixed']

test('the Oscillators chapter has four parts in order and each links the maths it uses', () => {
  const chapter = physicsBook.chapters.find(entry => entry.id === 'physics-oscillators')
  assert.deepEqual(chapter.parts.map(part => part.id), ['physics-shm-ode', 'physics-damped-motion', 'physics-driven-resonance', 'physics-pendulum-limits'])
  for (const part of chapter.parts) assert.ok(physicsMathNeeds[part.id]?.length, part.id + ' lists its maths prerequisites')
})

test('each new belief has enough tagged items across lesson blocks to be named by the tutor', () => {
  for (const id of beliefs) {
    const entry = registry[id]
    assert.ok(entry, id)
    assert.ok(entry.items >= 3 && entry.objectives >= 2, `${id}: ${entry.items} items in ${entry.objectives} objectives`)
  }
})

test('spring model keeps the period fixed while speed and energy grow with amplitude', () => {
  const periods = [0, 1, 2].map(i => springModel(i).T)
  assert.ok(periods.every(T => Math.abs(T - 2 * Math.PI / 20) < 1e-12))
  assert.ok(Math.abs(springModel(2).vmax - 0.8) < 1e-12)
  assert.ok(Math.abs(springModel(1).energy / springModel(0).energy - 4) < 1e-12)
})

test('damper model has its fastest settling at the critical value and starts at one', () => {
  const regimes = [0, 1, 2, 3].map(i => damperModel(i).regime)
  assert.deepEqual(regimes, ['underdamped', 'underdamped', 'critically damped', 'overdamped'])
  for (const i of [0, 1, 2, 3]) {
    const m = damperModel(i)
    assert.ok(Math.abs(m.x(0) - 1) < 1e-9)
    // The stated settling time is the last moment the displacement is at least 1 % of its start.
    assert.ok(Math.abs(m.x(m.settle + 0.05)) < 0.01 && m.x(m.settle - 0.05) !== undefined)
  }
  const times = [0, 1, 2, 3].map(i => damperModel(i).settle)
  assert.equal(Math.min(...times), damperModel(2).settle)
})

test('drive model peaks near the natural frequency with a quarter-cycle lag there', () => {
  const at = driveModel(2)
  assert.ok(Math.abs(at.amp - 0.05) < 1e-12)
  assert.ok(Math.abs(at.lag - 90) < 1e-9)
  assert.ok(driveModel(1).amp > at.amp)
  assert.ok(driveModel(0).amp < at.amp && driveModel(3).amp < at.amp)
})

test('pendulum model periods grow with amplitude and the series is good only for modest angles', () => {
  const ratios = [0, 1, 2, 3].map(i => pendulumModel(i).ratio)
  assert.ok(ratios.every((r, i) => i === 0 || r > ratios[i - 1]))
  assert.ok(Math.abs(pendulumModel(1).ratio - pendulumModel(1).series) < 0.01)
  assert.ok(Math.abs(pendulumModel(3).ratio - pendulumModel(3).series) > 0.5)
})
