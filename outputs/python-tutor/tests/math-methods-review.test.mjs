import assert from 'node:assert/strict'
import test from 'node:test'
import { methods, reviewSession } from '../public/math-methods-review.mjs'
import { mathBooks, strands } from '../public/math-model.mjs'

const book = mathBooks['physics-maths']
const ids = strands.find(s => s.id === 'physics-maths').blocks.map(b => b.id)

test('the four sets of numbers cover every working method with distinct diagnostic answers', () => {
  assert.deepEqual(Object.keys(methods), ids)
  assert.deepEqual(book.groups.flatMap(g => g.chapters), book.chapters.map(c => c.id))
  for (const n of [3, 4, 5, 6]) {
    const answers = [
      3*n, 2*n*4/2, n*(4+4), n, 4*n*(1-0.5**2), -(2*n+3), n*3*2,
      -2*n, 3*n-4, -n, n+1, (2*n+2-2)/2, n-1, 3*n,
      2*(n*n-1), -n, (2-1+1)*n, -(1+1)*n, -n/2*4, 2*n, n*n, n*n, -n,
      n-1, n, 2*n, n, 1-2*n, n+1, 4*n, 5*n, 84*n, 20*n, 4*n,
      n, n, 2*n, n*n-20, n, n,
      2*n, 10*n*n, n, 6*n, n, 5*n
    ]
    for (const [i, id] of ids.entries()) {
      const item = methods[id](n)
      assert.equal(item.answer, answers[i], id)
      assert.equal(new Set([item.answer, ...item.slips.map(s => s[0])]).size, 3, id)
      assert.ok(item.hint && item.solution && item.slips.every(s => s[1]), id)
    }
  }
  for (const id of ids) assert.equal(new Set([3,4,5,6].map(n => methods[id](n).answer)).size, 4, id)
})

test('a correction gets a new variant after two other items, then leaves the review list', () => {
  const run = reviewSession(ids.slice(0, 4), 3)
  const first = run.current
  run.advance(true)
  assert.deepEqual(run.summary.revisit, [first.id])
  run.advance(false)
  run.advance(false)
  assert.equal(run.current.id, first.id)
  assert.notEqual(run.current.answer, first.answer)
  assert.equal(run.current.retry, true)
  run.advance(false)
  run.advance(false)
  assert.deepEqual(run.summary, { independent: 4, revisit: [], remaining: 0 })
})

test('needing help on every item ends with chapter recommendations and never loops', () => {
  const run = reviewSession(ids)
  for (let i = 0; i < ids.length * 2; i++) {
    assert.ok(run.current)
    run.advance(true)
  }
  assert.equal(run.current, undefined)
  assert.deepEqual(run.summary, { independent: 0, revisit: ids, remaining: 0 })
})
