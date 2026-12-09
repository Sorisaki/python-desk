import test from 'node:test'
import assert from 'node:assert/strict'
import { AGAIN, DAY, GOOD, WEIGHTS, daysUntil, rate, retrievability } from '../public/fsrs.mjs'
import { RETENTION, dueObjectives, ratedEvidence, reviewState } from '../public/review-model.mjs'

const close = (actual, expected, digits = 3) => assert.ok(Math.abs(actual - expected) < 10 ** -digits, `${actual} ≈ ${expected}`)
const t0 = Date.parse('2026-01-01T10:00:00Z')
const at = days => t0 + days * DAY
const record = (objective, days, ok, extra = {}) => ({ objective, at: new Date(at(days)).toISOString(), ok, source: 'checkpoint', strength: 'checkpoint', ...extra })

test('FSRS-6 uses the 21 published default weights', () => {
  assert.equal(WEIGHTS.length, 21)
  assert.equal(WEIGHTS[2], 2.3065)
  assert.equal(WEIGHTS[20], 0.1542)
})

test('stability is the time for recall to fall to 90 percent', () => {
  close(retrievability(7, 7), 0.9, 9)
  close(daysUntil(7, 0.9), 7, 9)
  assert.equal(retrievability(0, 3), 1)
  assert.ok(daysUntil(7, 0.8) > daysUntil(7, 0.9))
})

test('a first rating sets the published initial state', () => {
  const good = rate(null, GOOD)
  assert.equal(good.stability, 2.3065)
  close(good.difficulty, 6.4133 - Math.exp(0.8334 * 2) + 1, 9)
  assert.equal(rate(null, AGAIN).stability, 0.212)
})

test('passing on time grows stability as worked by hand from the FSRS-6 formula', () => {
  // S' = S (1 + e^w8 (11 - D) S^-w9 (e^((1 - R) w10) - 1)) with R = 0.9 at t = S.
  const first = rate(null, GOOD)
  const second = rate(first, GOOD, first.stability)
  close(second.stability, 11.9091, 3)
  close(rate(second, GOOD, second.stability).stability, 49.6559, 3)
})

test('a miss cuts stability and a same-day pass does not inflate it', () => {
  const twice = rate(rate(null, GOOD), GOOD, 2.3065)
  const lapsed = rate(twice, AGAIN, 24)
  assert.ok(lapsed.stability < 2, 'a lapse brings the lesson back within two days')
  assert.ok(lapsed.difficulty > twice.difficulty)
  assert.equal(rate(rate(null, GOOD), GOOD, 0.1).stability, 2.3065)
  assert.ok(rate(rate(null, GOOD), AGAIN, 0.1).stability < 2.3065)
})

test('an empty history gives no state and no due date', () => {
  assert.equal(reviewState([], at(10)).size, 0)
  assert.equal(dueObjectives(reviewState([], at(10)), at(10)).length, 0)
})

test('guided, retry, ungraded and future records do not rate memory', () => {
  const evidence = [
    record('a', 0, true, { strength: 'guided' }),
    record('a', 1, false, { strength: 'retry' }),
    record('a', 2, null),
    { objective: 'a', at: at(3), ok: true },
    record('a', 30, true),
    record('', 4, true)
  ]
  const rated = ratedEvidence(evidence, at(10))
  assert.equal(rated.length, 1)
  assert.equal(rated[0].at, at(3))
})

test('replay is deterministic, whatever order the logs arrive in', () => {
  const evidence = [record('a', 0, true), record('a', 3, false), record('a', 5, true), record('b', 1, true),
    record('a', 5, true, { order: 2, id: 'late' }), record('a', 5, false, { order: 1, id: 'early' })]
  const forward = reviewState(evidence, at(20))
  const backward = reviewState([...evidence].reverse(), at(20))
  assert.deepEqual([...forward.entries()].sort(), [...backward.entries()].sort())
  assert.equal(forward.get('a').reviews, 5)
  assert.equal(forward.get('a').lapses, 2)
})

test('due follows retention, a miss brings it forward, and the most faded comes first', () => {
  const kept = reviewState([record('a', 0, true), record('a', 3, true)], at(3)).get('a')
  close((kept.due - kept.last) / DAY, kept.stability, 6)
  assert.ok(kept.restsFrom > kept.due, 'a star rests only well after the review is due')
  const missed = reviewState([record('a', 0, true), record('a', 3, false)], at(3)).get('a')
  assert.ok(missed.due < kept.due)
  const states = reviewState([record('a', 0, true), record('b', 0, true), record('b', 2, true), record('c', 40, true)], at(30))
  assert.deepEqual(dueObjectives(states, at(30)).map(state => state.objective), ['a', 'b'])
  assert.equal(states.get('c'), undefined, 'a future record is not yet evidence')
  assert.equal(RETENTION, 0.9)
})

test('replaying a large history stays fast', () => {
  const evidence = []
  for (let objective = 0; objective < 400; objective += 1) {
    for (let day = 0; day < 50; day += 1) evidence.push(record('o' + objective, day * 3, (objective + day) % 5 !== 0))
  }
  const start = performance.now()
  const states = reviewState(evidence, at(200))
  const elapsed = performance.now() - start
  assert.equal(states.size, 400)
  assert.ok(elapsed < 500, `20,000 records replayed in ${elapsed.toFixed(1)} ms`)
})

test('Practice times a delayed check by the lesson schedule when one is given', async () => {
  const { recordGrade, schedule } = await import('../public/model.mjs')
  const { bank } = (await import('../public/tracks.mjs')).tracks.python
  const tickets = bank.find(task => task.id === 'expressions-tickets')
  const events = recordGrade([], tickets, 's', 'g1', { results: [{ ok: true }] }, at(0))
  const fixed = schedule(events, 'expressions', at(1), undefined, bank)
  assert.equal(fixed.due, at(1), 'without a schedule the first fixed gap of one day applies')
  const states = new Map([
    ['expressions-order', { objective: 'expressions-order', due: at(6), lastOk: true }],
    ['expressions-values', { objective: 'expressions-values', due: at(3), lastOk: false }]
  ])
  const timed = schedule(events, 'expressions', at(3), undefined, bank, states)
  assert.equal(timed.due, at(3))
  assert.equal(timed.ready, true)
  assert.equal(timed.shortened, true)
  assert.equal(timed.task.objective, 'expressions-values', 'the most overdue lesson’s own delayed check is offered')
  assert.equal(schedule(events, 'expressions', at(2), undefined, bank, states).ready, false)
})

test('a star rests when its lesson’s predicted recall falls below 80 percent', async () => {
  const { starState } = await import('../public/roadmap-stars.mjs')
  const pass = days => ({ type: 'grade', evidence: 'independent', outcome: 'pass', exercise: 'a', at: new Date(at(days)).toISOString() })
  const restsFrom = at(8)
  assert.equal(starState({ correct: true }, [pass(0)], at(7), restsFrom).resting, false)
  const resting = starState({ correct: true }, [pass(0)], at(20), restsFrom)
  assert.equal(resting.resting, true)
  assert.equal(resting.level, 'practised', 'resting never takes an earned level away')
  assert.ok(resting.glow >= 0.6)
  assert.equal(resting.restsOn, restsFrom)
  assert.equal(starState({ correct: true }, [], at(400), restsFrom).resting, false, 'only practised stars rest')
})

test('a refresher still sets a cooldown once a skill’s fresh delayed checks are used up', async () => {
  const { recordGrade, schedule } = await import('../public/model.mjs')
  const { getRefresher } = await import('../public/bank.mjs')
  const { bank } = (await import('../public/tracks.mjs')).tracks.python
  const ok = { results: [{ ok: true }] }
  let events = recordGrade([], bank.find(task => task.id === 'expressions-tickets'), 's', 'g0', ok, at(0))
  for (const [index, task] of bank.filter(task => task.skill === 'expressions' && task.kind === 'delayed').entries()) {
    events = recordGrade(events, task, 's', 'd' + index, ok, at(1 + index))
  }
  const states = new Map([['expressions-order', { objective: 'expressions-order', due: at(5), lastOk: true }]])
  const before = schedule(events, 'expressions', at(10), undefined, bank, states)
  assert.equal(before.exhausted, true)
  assert.equal(before.ready, true, 'an overdue lesson with no fresh checks offers the refresher')
  events = recordGrade(events, getRefresher('expressions', bank), 's', 'r1', ok, at(10))
  const after = schedule(events, 'expressions', at(10), undefined, bank, states)
  assert.equal(after.ready, false, 'the refresher just done is not offered again at once')
})

test('a delayed check is timed by its own lesson, not by an overdue lesson without one', async () => {
  const { recordGrade, schedule } = await import('../public/model.mjs')
  const { bank } = (await import('../public/tracks.mjs')).tracks.python
  const events = recordGrade([], bank.find(task => task.id === 'expressions-tickets'), 's', 'g0', { results: [{ ok: true }] }, at(0))
  const states = new Map([
    ['expressions-update', { objective: 'expressions-update', due: at(2), lastOk: true }],
    ['expressions-values', { objective: 'expressions-values', due: at(20), lastOk: true }],
    ['expressions-order', { objective: 'expressions-order', due: at(30), lastOk: true }]
  ])
  const review = schedule(events, 'expressions', at(10), undefined, bank, states)
  assert.equal(review.ready, false, 'expressions-update has no delayed check, so it does not open another lesson’s')
  assert.equal(review.due, at(20))
  assert.equal(review.task.objective, 'expressions-values')
})

test('chapter diagnostics never start or move a schedule', () => {
  const rows = [
    { id: 'd', objective: 'expressions-values', at: 0, ok: true, strength: 'diagnostic', source: 'diagnostic' },
    { id: 'c', objective: 'expressions-order', at: 0, ok: true, strength: 'checkpoint', source: 'checkpoint' }
  ]
  assert.deepEqual([...reviewState(rows, DAY).keys()], ['expressions-order'])
})
