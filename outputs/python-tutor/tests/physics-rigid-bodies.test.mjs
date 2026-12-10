import assert from 'node:assert/strict'
import test from 'node:test'
import { tracks } from '../public/tracks.mjs'
import { buildIndex, buildRegistry } from '../public/misconceptions.mjs'
import { physicsBook } from '../public/physics-course.mjs'
import { physicsMathNeeds } from '../public/roadmap-prerequisites.mjs'
import { rollingWheelModel, rodAxisModel, skaterModel, tensorSpinModel } from '../public/physics-figures.mjs'

const registry = buildRegistry(buildIndex(tracks))
const beliefs = ['phys.rolling-contact-moves', 'phys.inertia-ignores-axis', 'phys.spin-needs-torque', 'phys.l-parallel-omega']

test('the Rigid bodies chapter has four parts in order and each links the maths it uses', () => {
  const chapter = physicsBook.chapters.find(entry => entry.id === 'physics-rigid-bodies')
  assert.deepEqual(chapter.parts.map(part => part.id), ['physics-rotation', 'physics-inertia', 'physics-angular-momentum', 'physics-spin-axes'])
  for (const part of chapter.parts) assert.ok(physicsMathNeeds[part.id]?.length, part.id + ' lists its maths prerequisites')
  assert.ok(physicsMathNeeds['physics-spin-axes'].includes('mp-lin-principal-axes'))
})

test('each new belief has enough tagged items across lesson blocks to be named by the tutor', () => {
  for (const id of beliefs) {
    const entry = registry[id]
    assert.ok(entry, id)
    assert.ok(entry.items >= 3 && entry.objectives >= 2, `${id}: ${entry.items} items in ${entry.objectives} objectives`)
  }
})

test('rolling-wheel model matches the rolling constraint', () => {
  const rolling = rollingWheelModel(0)
  assert.equal(rolling.bottom, 0)
  assert.equal(rolling.top, 2 * rolling.v)
  assert.equal(rolling.omega * rolling.R, rolling.v)
  assert.equal(rollingWheelModel(1).bottom, 3)
  assert.ok(rollingWheelModel(2).bottom < 0)
})

test('rod model agrees with the integral and the parallel-axis theorem', () => {
  const steps = 20000, M = 3, L = 1.2
  const integral = about => { let sum = 0; for (let i = 0; i < steps; i++) { const x = (i + 0.5) / steps * L - about; sum += M / steps * x * x } return sum }
  for (const index of [0, 2, 4]) {
    const model = rodAxisModel(index)
    assert.ok(Math.abs(model.I - integral(L / 2 + model.d)) < 1e-6)
    assert.ok(Math.abs(model.alpha * model.I - model.tau) < 1e-12)
  }
  assert.ok(Math.abs(rodAxisModel(4).I - M * L * L / 3) < 1e-12)
})

test('skater model conserves angular momentum and raises the kinetic energy', () => {
  const out = skaterModel(0), tucked = skaterModel(2)
  assert.equal(out.L, 8)
  assert.ok(Math.abs(tucked.I * tucked.omega - 8) < 1e-12)
  assert.ok(Math.abs(tucked.omega - 5) < 1e-12)
  assert.ok(Math.abs(tucked.kinetic - out.kinetic - 12) < 1e-9)
})

test('tensor model finds L = Iω and which spins are along a principal axis', () => {
  assert.deepEqual(tensorSpinModel(0).L, [8, -2, 0])
  assert.ok(Math.abs(tensorSpinModel(0).angle - 14.04) < 0.01)
  assert.deepEqual(tensorSpinModel(1).L, [6, 6, 0])
  assert.equal(tensorSpinModel(1).principal, true)
  assert.equal(tensorSpinModel(2).principal, true)
  assert.equal(tensorSpinModel(3).principal, false)
})
