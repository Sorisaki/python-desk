import assert from 'node:assert/strict'
import test from 'node:test'
import { contentKey } from '../public/course.mjs'
import { evaluateItem, hasAnswer } from '../public/learn-model.mjs'
import { HAND_NUMBERS, handItems, hasHandProblem } from '../public/math-hand.mjs'
import { mathTrack, strands } from '../public/math-model.mjs'
import { pickItem, reviewPool } from '../public/review-session.mjs'
import { tracks } from '../public/tracks.mjs'

const physicsMaths = strands.find(strand => strand.id === 'physics-maths').blocks.map(block => block.id)

test('every Mathematics for physics lesson has four by-hand questions that grade their own answers and slips', async () => {
  for (const id of physicsMaths) {
    const items = handItems(id)
    assert.equal(items.length, HAND_NUMBERS.length, id)
    assert.equal(new Set(items.map(item => item.accepted[0])).size, items.length, id + ' has four different answers')
    for (const item of items) {
      assert.equal(item.objective, id)
      assert.ok(hasAnswer(item, item.solution), item.id)
      const right = await evaluateItem(item, item.solution)
      assert.deepEqual([right.ok, right.detail], [true, undefined], item.id)
      assert.equal(Object.keys(item.mistakes).length, 2, item.id)
      for (const [wrong, message] of Object.entries(item.mistakes))
        assert.deepEqual(await evaluateItem(item, wrong), { ok: false, detail: message }, item.id + ' ' + wrong)
    }
  }
  assert.deepEqual(handItems('no-such-lesson'), [])
  assert.equal(hasHandProblem('constructor'), false)
})

test('a number can be written the usual ways, and anything else is not taken as an answer', async () => {
  const item = handItems('mp-lin-dot-cross')[0]
  assert.equal(item.solution, '-6')
  for (const same of ['-6', '−6', '– 6', ' -6.0 ', '-06', '-6.']) assert.equal((await evaluateItem(item, same)).ok, true, same)
  assert.equal((await evaluateItem(item, '+6')).ok, false)
  for (const text of ['', '-6 N m', '2 x -3', 'six', '-', '.', '1e1']) assert.equal(hasAnswer(item, text), false, text)
})

test('Review alternates new numbers with the checkpoint, and other courses keep their questions', () => {
  const pool = reviewPool(mathTrack.course)
  for (const chapter of mathTrack.course.chapters) for (const block of chapter.blocks) {
    const items = pool.get(block.id)
    const keys = items.map(contentKey)
    assert.equal(new Set(keys).size, keys.length, block.id)
    assert.ok(keys.includes(contentKey(block.checkpoint)), block.id)
    if (!physicsMaths.includes(block.id)) continue
    assert.ok(items.length >= 5, block.id)
    // Answering each question in turn asks every one before any repeats: numbers first, then the checkpoint.
    const reviews = []
    for (let day = 1; day <= items.length; day += 1)
      reviews.push({ item: contentKey(pickItem(items, reviews)), at: new Date(day * 864e5).toISOString() })
    assert.deepEqual(reviews.map(entry => entry.item), keys, block.id)
    assert.deepEqual(items.slice(0, 2).map(item => item.format ?? item.kind), ['number', 'choice'], block.id)
  }
  assert.equal(tracks.python.course.reviewItems, undefined)
})
