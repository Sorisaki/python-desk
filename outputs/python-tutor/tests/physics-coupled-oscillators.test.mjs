import assert from 'node:assert/strict'
import test from 'node:test'
import { tracks } from '../public/tracks.mjs'
import { buildIndex, buildRegistry } from '../public/misconceptions.mjs'
import { physicsBook } from '../public/physics-course.mjs'
import { physicsMathNeeds } from '../public/roadmap-prerequisites.mjs'
import { twoMassModel, projectionModel, moleculeModel, chainModel } from '../public/physics-figures.mjs'

const registry = buildRegistry(buildIndex(tracks))
const beliefs = ['phys.coupled-keeps-own-frequency', 'phys.mode-plain-dot', 'phys.free-body-all-modes-vibrate', 'phys.chain-harmonics-exact']

test('the Coupled oscillators chapter has four parts in order and each links the maths it uses', () => {
  const chapter = physicsBook.chapters.find(entry => entry.id === 'physics-coupled-oscillators')
  assert.deepEqual(chapter.parts.map(part => part.id), ['physics-two-masses', 'physics-mode-expansion', 'physics-molecule-modes', 'physics-chain-limit'])
  for (const part of chapter.parts) assert.ok(physicsMathNeeds[part.id]?.length, part.id + ' lists its maths prerequisites')
  assert.ok(physicsMathNeeds['physics-mode-expansion'].includes('de-generalised-eig'))
  assert.ok(physicsMathNeeds['physics-molecule-modes'].includes('de-generalised-eig'))
  assert.ok(physicsMathNeeds['physics-two-masses'].includes('de-system-eig'))
})

test('each new belief has enough tagged items across lesson blocks to be named by the tutor', () => {
  for (const id of beliefs) {
    const entry = registry[id]
    assert.ok(entry, id)
    assert.ok(entry.items >= 3 && entry.objectives >= 2, `${id}: ${entry.items} items in ${entry.objectives} objectives`)
  }
})

test('the two-mass model has the mode frequencies of the lesson and beats only when both modes are excited', () => {
  const strong = twoMassModel(2, 0)
  assert.ok(Math.abs(strong.w1 - 10) < 1e-12 && Math.abs(strong.w2 - 20) < 1e-12)
  assert.ok(Math.abs(strong.x1(0) - 0.02) < 1e-12 && Math.abs(strong.x2(0)) < 1e-12)
  const weak = twoMassModel(0, 0)
  assert.ok(Math.abs(weak.transfer - 6.437) < 0.001)
  // At the half-beat the left block's carrier amplitude is zero in the envelope sense: the swing has moved across.
  const inPhase = twoMassModel(2, 1)
  assert.ok([0.3, 1.1, 2.7].every(t => Math.abs(inPhase.x1(t) - inPhase.x2(t)) < 1e-12))
})

test('only the mass-weighted projection rebuilds the starting displacement', () => {
  for (const start of [0, 1]) {
    assert.ok(projectionModel(1, start).error < 1e-12)
    assert.ok(projectionModel(0, start).error > 1e-3)
  }
  const weighted = projectionModel(1, 0)
  assert.ok(Math.abs(weighted.c[0] - 0.01) < 1e-12 && Math.abs(weighted.c[1] - 0.01) < 1e-12)
})

test('the molecule modes keep the centre of mass fixed except the translation, which has zero frequency', () => {
  const [sym, asym, shift] = [0, 1, 2].map(moleculeModel)
  assert.equal(sym.cm, 0)
  assert.equal(asym.cm, 0)
  assert.equal(shift.cm, 5)
  assert.equal(shift.omega, 0)
  assert.deepEqual(shift.stretch, [0, 0])
  assert.ok(Math.abs(asym.omega - Math.sqrt(125)) < 1e-12)
})

test('the chain falls below the string line as the mode number grows and never passes its ceiling', () => {
  for (const size of [0, 1, 2]) {
    const ratios = [0, 1, 2].map(pick => chainModel(size, pick).ratio)
    assert.ok(ratios[0] > ratios[1] && ratios[1] > ratios[2])
    assert.ok(chainModel(size, 2).chain < chainModel(size, 2).ceiling)
  }
  assert.ok(Math.abs(chainModel(0, 2).chain - 19.319) < 0.001)
})
