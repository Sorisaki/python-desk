import test from 'node:test'
import assert from 'node:assert/strict'
import { DAY } from '../public/fsrs.mjs'
import { evidenceFor, loadEvidence } from '../public/evidence.mjs'
import { REVIEW_KEY, createReviewLog, optionOrder, pickItem, reviewPlan, reviewPool } from '../public/review-session.mjs'
import { contentKey } from '../public/course.mjs'
import { tracks } from '../public/tracks.mjs'
import { roadmapCourses } from '../public/roadmap-graph.mjs'

const t0 = Date.parse('2026-01-01T10:00:00Z')
const iso = days => new Date(t0 + days * DAY).toISOString()

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: key => data.has(key) ? data.get(key) : null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key),
    get length() { return data.size },
    key: index => [...data.keys()][index],
    data
  }
}

const course = tracks.python.course
const block = course.chapters[0].blocks[0]
const checkpoint = block.checkpoint
const checkpointEvent = (days, ok, extra = {}) => ({ id: 'c' + days, item: contentKey(checkpoint), objective: checkpoint.objective,
  action: 'response', at: iso(days), grade: { ok }, ...extra })

test('the review log appends to its own key and never touches another', () => {
  const storage = memoryStorage({ 'python-desk.v1.learn.checkpoints': '[{"id":"keep"}]', 'python-desk.v1.events': '[]' })
  const before = new Map(storage.data)
  let n = 0
  const log = createReviewLog(storage, 'python-desk.v1.', { now: () => new Date(iso(3)), uuid: () => 'r' + (n += 1) })
  log.add(checkpoint, '6', { ok: true })
  log.add(checkpoint, '7', { ok: false })
  assert.equal(log.key, 'python-desk.v1.' + REVIEW_KEY)
  assert.deepEqual(log.entries().map(entry => [entry.id, entry.ok, entry.objective]), [['r1', true, checkpoint.objective], ['r2', false, checkpoint.objective]])
  for (const [key, value] of before) assert.equal(storage.data.get(key), value, key + ' unchanged')
  assert.equal(storage.data.size, before.size + 1)
})

test('a damaged review log reads as empty instead of breaking the app', () => {
  const storage = memoryStorage({ ['p.' + REVIEW_KEY]: '{not json' })
  assert.deepEqual(createReviewLog(storage, 'p.').entries(), [])
})

test('course evidence keeps the first answer and marks retries and help', () => {
  const task = tracks.python.bank.find(candidate => candidate.objective === block.id)
  const evidence = evidenceFor({
    course: 'python', track: tracks.python,
    checkpoints: [checkpointEvent(0, false), checkpointEvent(0.01, true), { action: 'skip', item: 'x', at: iso(0) },
      checkpointEvent(1, true, { id: 'self', grade: { ok: null, selfReview: true } }), checkpointEvent(3, true)],
    events: [{ id: 'g1', type: 'grade', exercise: task.id, evidence: 'guided', outcome: 'pass', at: iso(1) },
      { id: 'g2', type: 'grade', exercise: task.id, evidence: 'independent', outcome: 'pass', at: iso(2) },
      { id: 'h', type: 'hint', exercise: task.id, at: iso(2) }],
    reviews: [{ id: 'r', item: contentKey(checkpoint), objective: checkpoint.objective, at: iso(3.5), ok: true, answer: '6' }]
  })
  const strengths = Object.fromEntries(evidence.map(record => [record.id, record.strength]))
  // The self-reviewed row never counts, so it neither starts the retry window nor changes its strength.
  assert.deepEqual(strengths, { c0: 'checkpoint', 'c0.01': 'retry', self: 'checkpoint', c3: 'checkpoint', r: 'review', g1: 'guided', g2: 'independent' })
  assert.equal(evidence.find(record => record.id === 'self').ok, null)
  assert.ok(evidence.every(record => record.objective === block.id))
  assert.equal(evidence.find(record => record.id === 'r').source, 'review')
  assert.equal(evidence.find(record => record.id === 'r').first, false)
  // The retry rule never changes `first`, which the diagnosing tutor reads.
  assert.deepEqual(evidence.filter(record => record.source === 'checkpoint').map(record => record.first), [true, false, false, false])
})

test('a retry window ends after a day, is measured from the counted answer, and a review resets it', () => {
  const rows = evidenceFor({
    course: 'python', track: tracks.python,
    checkpoints: [checkpointEvent(0, false), checkpointEvent(0.5, true, { id: 'half' }), checkpointEvent(0.99, true, { id: 'late' }),
      checkpointEvent(1, true, { id: 'day' })]
  })
  assert.deepEqual(Object.fromEntries(rows.map(row => [row.id, row.strength])),
    { c0: 'checkpoint', half: 'retry', late: 'retry', day: 'checkpoint' })
  const afterReview = evidenceFor({
    course: 'python', track: tracks.python, checkpoints: [checkpointEvent(0, true), checkpointEvent(2.2, true, { id: 'later' })],
    reviews: [{ id: 'r', item: contentKey(checkpoint), objective: checkpoint.objective, at: iso(2), ok: true }]
  })
  assert.equal(afterReview.find(row => row.id === 'later').strength, 'retry')
})

test('stored evidence reads every course key, ignores damaged ones, and feeds the schedule', () => {
  const prefix = 'python-desk.v1.'
  const storage = memoryStorage({
    [prefix + 'learn.checkpoints']: JSON.stringify([checkpointEvent(0, true)]),
    [prefix + 'learn.reviews']: JSON.stringify([{ id: 'r', item: contentKey(checkpoint), objective: checkpoint.objective, at: iso(5), ok: true }]),
    [prefix + 'events']: '{not json', [prefix + 'learn.results']: '{"not":"an array"}'
  })
  const rows = loadEvidence(storage, 'python', tracks.python)
  assert.deepEqual(rows.map(row => row.source), ['checkpoint', 'review'])
  assert.equal(reviewPlan({ course, evidence: rows, now: t0 + 6 * DAY }).states.get(block.id).reviews, 2)
})

test('every course has review questions for its lessons, and only gradable kinds', () => {
  const seen = new Set()
  for (const { id, course: assembled } of roadmapCourses()) {
    if (seen.has(assembled)) continue
    seen.add(assembled)
    const pool = reviewPool(assembled)
    const blocks = assembled.chapters.flatMap(chapter => chapter.blocks)
    assert.ok(pool.size >= blocks.length * 0.6, `${id}: ${pool.size} of ${blocks.length} lessons reviewable`)
    for (const items of pool.values()) for (const item of items) assert.ok(['choice', 'short'].includes(item.kind))
  }
})

test('repeated reviews rotate through a lesson’s questions', () => {
  const items = reviewPool(course).get(block.id)
  assert.ok(items.length >= 2, 'the first lesson has a checkpoint and a quiz question')
  assert.equal(pickItem(items, []), items[0])
  const asked = [{ item: contentKey(items[0]), at: iso(1) }]
  assert.notEqual(pickItem(items, asked), items[0])
})

test('the plan lists due lessons most faded first and nothing before study', () => {
  assert.equal(reviewPlan({ course, evidence: [], now: t0 }).due, 0)
  const second = course.chapters[0].blocks[1]
  const evidence = [
    { id: 'a', objective: block.id, at: iso(0), ok: true, strength: 'checkpoint' },
    { id: 'b', objective: second.id, at: iso(0), ok: false, strength: 'checkpoint' }
  ]
  const early = reviewPlan({ course, evidence, now: t0 + 0.5 * DAY })
  assert.deepEqual(early.queue.map(entry => entry.state.objective), [second.id])
  assert.equal(early.next.objective, block.id)
  const later = reviewPlan({ course, evidence, now: t0 + 5 * DAY })
  assert.deepEqual(later.queue.map(entry => entry.state.objective), [second.id, block.id])
  assert.ok(later.queue.every(entry => entry.item.objective === entry.state.objective))
})

test('choice options are shuffled stably and keep every option', () => {
  const item = { id: 'x', version: 1, options: ['a', 'b', 'c', 'd', 'e'] }
  const order = optionOrder(item, 'seed')
  assert.deepEqual([...order].sort(), [0, 1, 2, 3, 4])
  assert.deepEqual(optionOrder(item, 'seed'), order)
  const orders = new Set(['1', '2', '3', '4', '5', '6'].map(seed => optionOrder(item, seed).join()))
  assert.ok(orders.size > 1)
})
