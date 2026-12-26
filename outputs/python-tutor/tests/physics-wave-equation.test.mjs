import assert from 'node:assert/strict'
import test from 'node:test'
import { tracks } from '../public/tracks.mjs'
import { buildIndex, buildRegistry } from '../public/misconceptions.mjs'
import { physicsBook } from '../public/physics-course.mjs'
import { physicsMathNeeds } from '../public/roadmap-prerequisites.mjs'
import { splitModel, junctionModel, pluckModel, groupModel } from '../public/physics-figures.mjs'

const registry = buildRegistry(buildIndex(tracks))
const beliefs = ['phys.released-shape-moves-one-way', 'phys.junction-pulse-cannot-grow', 'phys.pluck-point-does-not-matter', 'phys.group-moves-with-crests']

test('the wave equation chapter has four parts in order and each links the maths it uses', () => {
  const chapter = physicsBook.chapters.find(entry => entry.id === 'physics-wave-equation')
  assert.deepEqual(chapter.parts.map(part => part.id), ['physics-string-equation', 'physics-reflect-transmit', 'physics-string-fourier', 'physics-dispersion'])
  for (const part of chapter.parts) assert.ok(physicsMathNeeds[part.id]?.length, part.id + ' lists its maths prerequisites')
  assert.ok(physicsMathNeeds['physics-string-fourier'].includes('de-fourier-series'))
  assert.ok(physicsMathNeeds['physics-wave-nodes'].includes('de-wave-separation'), 'the earlier standing-wave part links back to separation of variables')
})

test('each new belief has enough tagged items across lesson blocks to be named by the tutor', () => {
  for (const id of beliefs) {
    const entry = registry[id]
    assert.ok(entry, id)
    assert.ok(entry.items >= 3 && entry.objectives >= 2, `${id}: ${entry.items} items in ${entry.objectives} objectives`)
  }
})

test('a released bump splits into two halves and a matched start stays whole', () => {
  const rest = splitModel(3, 0), moving = splitModel(3, 1)
  assert.ok(Math.abs(rest.y(1.6) - 5) < 1e-9 && Math.abs(rest.y(0.4) - 5) < 1e-9 && rest.y(1) < 1e-9)
  assert.ok(Math.abs(moving.y(1.6) - 10) < 1e-9)
})

test('the junction factors keep height continuous and account for all the energy', () => {
  for (const i of [0, 1, 2, 3]) {
    const m = junctionModel(i)
    assert.ok(Math.abs(1 + m.r - m.t) < 1e-12, 'heights match at the knot')
    assert.ok(Math.abs((1 - m.r) / m.c1 - m.t / m.c2) < 1e-12, 'slopes match at the knot')
    assert.ok(Math.abs(m.reflected + m.transmitted - 1) < 1e-12)
  }
  assert.ok(junctionModel(0).t > 1 && junctionModel(3).r < -0.8)
})

test('a mode with a node at the pluck point is absent and more modes come closer to the shape', () => {
  assert.ok(Math.abs(pluckModel(2, 0).b(5)) < 1e-9)
  assert.ok(Math.abs(pluckModel(0, 0).b(2)) < 1e-9)
  assert.ok(Math.abs(pluckModel(2, 0).b(1) - 7.444) < 0.001)
  const errors = [0, 1, 2, 3].map(terms => pluckModel(2, terms).worst)
  assert.ok(errors.every((e, i) => i === 0 || e < errors[i - 1]))
})

test('the group moves at half the crest speed on deep water', () => {
  const m = groupModel(2)
  assert.ok(Math.abs(m.vg / m.vp - 0.5) < 0.002)
  assert.ok(Math.abs(m.envelope(m.envelopeAt) - 1) < 1e-9)
})
