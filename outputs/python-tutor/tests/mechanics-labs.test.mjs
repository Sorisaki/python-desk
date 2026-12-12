import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsTrack } from '../public/physics-course.mjs'
import { physicsMathNeeds } from '../public/roadmap-prerequisites.mjs'
import { bridges, mechanicsGuide, mechanicsLinks } from '../public/mechanics-bridges.mjs'
import { fieldLab, labs } from '../public/mechanics-labs.mjs'
import { lessonProse } from '../public/lesson-notes.mjs'

test('each early lesson has a two-way Maths route, a separate answer and a labelled derivation', () => {
  const chapters = physicsTrack.course.chapters.slice(0, 3)
  assert.equal(Object.keys(bridges).length, 11)
  for (const chapter of chapters) for (const block of chapter.blocks) {
    const { maths, steps } = bridges[block.id]
    assert.ok(physicsMathNeeds[block.id].includes(maths))
    assert.ok(mechanicsLinks(maths).includes('/physics#learn/' + chapter.id + '@1/' + block.id))
    const html = lessonProse(block.prose, mechanicsGuide(block.id))
    assert.ok(html.includes('/math#learn/math-physics@1/' + maths))
    assert.match(html, /predict-prompt.*predict-answer.*<\/details>.*<math .*Follow the derivation/s)
    assert.equal(steps.length, block.prose.length - 3)
    assert.doesNotMatch(html, /undefined|NaN|Infinity/)
  }
  assert.equal(mechanicsGuide('constructor'), undefined)
  assert.equal(mechanicsLinks('unrelated'), '')
})

test('every instrument has a reachable target, an alternative description and a consistent table at every tick', () => {
  for (const [id, lab] of Object.entries(labs)) {
    const html = fieldLab(id)
    assert.ok(bridges[id])
    assert.match(html, /<svg .*role="img" aria-label=".{25,}"/)
    assert.ok(!html.includes(lab.explain))
    assert.equal(lab.model(lab.start, false).hit, false)
    const [min, max, step] = lab.range
    let hits = 0
    for (let i = 0; i <= Math.round((max - min) / step); i++) {
      const m = lab.model(min + i * step, true)
      assert.doesNotMatch(JSON.stringify(m), /NaN|Infinity|undefined/)
      assert.equal(m.row.length, lab.columns.length)
      if (m.hit) hits++
    }
    assert.ok(hits > 0, id)
  }
})

test('fixed vector lengths survive turning either sensor, including a near-null reading', () => {
  for (const [id, north, angle, length] of [['measure', 4, 143, 5], ['components', -8, 37, 10]]) {
    const lab = labs['physics-' + id]
    assert.ok(Math.abs(lab.model(90).value - north) < 1e-9)
    assert.ok(lab.model(angle).hit)
    for (const a of [0, 27, 90, angle, 180]) {
      const readings = lab.model(a).row.slice(1).map(s => Number(s.replace('−', '-')))
      assert.ok(Math.abs(Math.hypot(...readings) - length) < 0.001)
    }
  }
})

test('camera trades cubic truncation error against worst-case position error', () => {
  const { model } = labs['physics-graphs']
  assert.equal(model(0.5).value, 3.25)
  for (const h of [0.1, 0.2, 0.3, 0.5, 1]) {
    const worst = ((1 + h) ** 3 + 0.016 - ((1 - h) ** 3 - 0.016)) / (2 * h) - 3
    assert.equal(model(h).hit, h === 0.2)
    assert.ok(Math.abs(Number(model(h).row[2]) - worst) < 0.00051)
  }
})

test('equal triangles restore position or momentum depending on the vertical axis', () => {
  const rover = labs['physics-samples'], cart = labs['physics-impulse']
  assert.equal(rover.model(2).value, 2)
  assert.deepEqual(rover.model(4).row, ['4', '0', '8'])
  assert.deepEqual(cart.model(2).row, ['2', '−1', '−0.5'])
  assert.equal(cart.model(1.5).value, 0)
})
