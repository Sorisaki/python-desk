import assert from 'node:assert/strict'
import test from 'node:test'
import { arcLength, checkpointsLabel, progressArcs } from '../public/roadmap-atlas.mjs'

test('progress arcs are proportional, show a sliver once started and never exceed a full ring', () => {
  assert.equal(arcLength(0, 51), 0)
  assert.equal(arcLength(3, 0), 0)
  assert.equal(arcLength(1, 51), 3, 'one of 51 still shows a visible sliver')
  assert.equal(arcLength(17, 51), 33.3)
  assert.equal(arcLength(51, 51), 100)
  assert.equal(arcLength(60, 51), 100)
})

test('a taught star ring draws a track, a tried arc and a verified arc; planned areas draw none', () => {
  assert.equal(progressArcs({ status: 'planned' }), '')
  const fresh = progressArcs({ total: 10, tried: 0, correct: 0 })
  assert.match(fresh, /atlas-progress-track/)
  assert.doesNotMatch(fresh, /atlas-progress-tried|atlas-progress-correct/)
  const started = progressArcs({ total: 10, tried: 4, correct: 1 })
  assert.match(started, /class="atlas-progress-tried"[^>]*stroke-dasharray="40 100"/)
  assert.match(started, /class="atlas-progress-correct"[^>]*stroke-dasharray="10 100"/)
  assert.match(started, /aria-hidden="true"/)
  assert.equal(checkpointsLabel({ total: 10, tried: 4 }), '4 of 10 checkpoints tried')
  assert.equal(checkpointsLabel({ status: 'planned' }), '')
})
