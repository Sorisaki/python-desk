import assert from 'node:assert/strict'
import test from 'node:test'
import { contentKey } from '../public/course.mjs'
import { evaluateItem, hasAnswer } from '../public/learn-model.mjs'
import { HAND_NUMBERS, handItems, hasHandProblem } from '../public/math-hand.mjs'
import { handProblems } from '../public/math-hand-problems.mjs'
import { mathTrack, strands } from '../public/math-model.mjs'
import { pickItem, reviewPool } from '../public/review-session.mjs'
import { tracks } from '../public/tracks.mjs'

const blockIds = id => strands.find(strand => strand.id === id).blocks.map(block => block.id)
const physicsMaths = blockIds('physics-maths')
const worked = [...physicsMaths, ...Object.keys(handProblems)]

test('every lesson with a rule has four by-hand questions that grade their own answers and slips', async () => {
  for (const id of worked) {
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
    if (!worked.includes(block.id)) continue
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

// Each answer again, found another way: by counting, stepping or measuring instead of by the rule's formula.
const slope = (f, x, h) => (f(x + h) - f(x - h)) / (2*h)
const subsets = (items, k) => k === 0 ? [[]] : items.flatMap((item, i) => subsets(items.slice(i + 1), k - 1).map(rest => [item, ...rest]))
const orders = items => items.length ? items.flatMap((item, i) => orders([...items.slice(0, i), ...items.slice(i + 1)]).map(rest => [item, ...rest])) : [[]]
const range = m => Array.from({ length: m }, (_, i) => i)
const recount = {
  'math-average-rate': n => { const s = t => t*t - 10*t; return (s(n) - s(1)) / (n - 1) },
  'math-secant-refinement': n => { const s = t => 2*n*t*t; return (s(3.5) - s(3)) / 0.5 - slope(s, 3, 1) },
  'math-signed-accumulation': n => [[2, -n, n], [3, n, 3*n]].reduce((total, [width, a, b]) => total + width*(a + b)/2, 0),
  'math-accumulation-rate': n => (10 + 4*n - 10) / (3 - 2),
  'math-tangent-line': n => { const f = x => n*x*x; return f(3) - (f(1) + slope(f, 1, 1)*2) },
  'math-euler-steps': n => { let y = 0; for (let i = 0; i < 2; i += 1) y += 0.5*(4*n - y); return y },
  'math-newton-roots': n => { const f = x => x*x - (2*n - 1); return 1 - f(1)/slope(f, 1, 1) },
  'math-logic-truth-tables': n => range(2**(n + 1)).filter(row => !(row & 1) || row === 2**(n + 1) - 1).length,
  'math-loop-invariant': n => { let a = 20, b = 3; while (a !== 0) { a -= 2; b += n } return b },
  'math-induction': n => { const sum = k => range(k).reduce((total, i) => total + 3*(i + 1) - 2, 0); return sum(2*n + 1) - sum(2*n) },
  // The first total for which even the fairest sharing overfills a shelf.
  'math-proof-contradiction': n => { let total = 0; while (Math.ceil(total / 7) <= n) total += 1; return total },
  'math-product-rule': n => range(n**3*10).filter(code => new Set([code % n, Math.floor(code/n) % n, Math.floor(code/n/n) % n]).size === 3).length,
  'math-combinations': n => subsets(range(n + 3), 3).filter(team => !(team.includes(0) && team.includes(1))).length,
  'math-recurrence': n => { let t = n; for (let k = 2; k <= 4; k += 1) t = 2*t + 1; return t },
  'math-modular': n => Number((8n**100n + 10n*BigInt(n)) % 7n),
  'math-graphs': n => { // Eight computers in a ring of near neighbours, four of them each with one spare end; count real cables.
    const degrees = [...Array(8).fill(n), 1, 1, 1, 1]
    const cables = []
    const left = degrees.map((degree, id) => ({ id, degree }))
    for (;;) {
      left.sort((a, b) => b.degree - a.degree)
      const [first] = left
      if (!first.degree) return cables.length
      for (const other of left.slice(1, 1 + first.degree)) { assert.ok(other.degree > 0, 'the network exists'); other.degree -= 1; cables.push([first.id, other.id]) }
      first.degree = 0
    }
  },
  'math-topological-order': n => orders(range(n + 1)).filter(order => order[0] === 0).length
}

test('every Numerical Calculus and Discrete Maths answer agrees with an independent count', () => {
  assert.deepEqual(Object.keys(handProblems), Object.keys(recount))
  for (const [id, again] of Object.entries(recount)) for (const n of HAND_NUMBERS) {
    const { answer, solution, slips } = handProblems[id](n)
    assert.ok(Number.isInteger(answer), id)
    assert.ok(Math.abs(again(n) - answer) < 1e-9, `${id} ${n}: ${again(n)} is not ${answer}`)
    assert.equal(new Set([answer, ...slips.map(([value]) => value)]).size, 3, id + ' ' + n)
    assert.doesNotMatch(solution, /undefined|NaN|--|− ?−/, id)
  }
})

test('the lessons still without a by-hand problem are the ones waiting for their assigned reading', () => {
  const waiting = strands.flatMap(strand => strand.blocks).map(block => block.id).filter(id => !hasHandProblem(id))
  assert.deepEqual(waiting, [...blockIds('linear'), 'math-binary-representation', 'math-bitwise', 'math-state-machine',
    'math-measurement-spread', ...blockIds('number-theory')])
})
