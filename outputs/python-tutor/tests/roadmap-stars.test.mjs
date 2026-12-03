import test from 'node:test'
import assert from 'node:assert/strict'
import { DAY, FLOOR, HOLDS, FADE_DAYS, starState, lessonPasses, restingToShow, courseStars, skySummary } from '../public/roadmap-stars.mjs'

const t0 = Date.parse('2026-01-01T10:00:00Z')
const pass = (days, extra = {}) => ({ type: 'grade', evidence: 'independent', outcome: 'pass', exercise: 'a', at: new Date(t0 + days * DAY).toISOString(), ...extra })

test('earned levels come from checkpoints and practice, and never need practice to light', () => {
  assert.equal(starState({}).level, 'open')
  assert.equal(starState({ tried: true }).level, 'tried')
  assert.equal(starState({ tried: true, correct: true }).level, 'verified')
  assert.equal(starState({ correct: true }, [pass(0)], t0).level, 'practised')
  assert.equal(starState({ correct: true }, [pass(0), pass(3)], t0 + 3 * DAY).level, 'recalled')
})

test('stars without practice never rest, however long ago', () => {
  const state = starState({ tried: true, correct: true }, [], t0 + 5000 * DAY)
  assert.equal(state.glow, 1)
  assert.equal(state.resting, false)
})

test('a practised star holds, then fades slowly to a floor and stops', () => {
  const passes = [pass(0)]
  assert.equal(starState({ correct: true }, passes, t0 + HOLDS[0] * DAY).glow, 1)
  const half = starState({ correct: true }, passes, t0 + (HOLDS[0] + FADE_DAYS / 2) * DAY)
  assert.ok(half.resting && half.glow > FLOOR && half.glow < 1)
  assert.equal(starState({ correct: true }, passes, t0 + (HOLDS[0] + FADE_DAYS) * DAY).glow, FLOOR)
  const ancient = starState({ correct: true }, passes, t0 + 4000 * DAY)
  assert.equal(ancient.glow, FLOOR)
  assert.equal(ancient.level, 'practised', 'resting never lowers the earned level')
})

test('each recall on a later day lengthens the next hold', () => {
  const once = [pass(0), pass(10)]
  assert.equal(starState({}, once, t0 + (10 + HOLDS[1]) * DAY).resting, false)
  assert.equal(starState({}, once, t0 + (10 + HOLDS[1] + 1) * DAY).resting, true)
  const many = [pass(0), pass(10), pass(60), pass(200), pass(600)]
  assert.equal(starState({}, many, t0 + 600 * DAY).recalls, 4)
  assert.equal(starState({}, many, t0 + (600 + HOLDS.at(-1)) * DAY).resting, false)
})

test('passes close together are one practice, not several recalls', () => {
  const state = starState({}, [pass(0), pass(0.1)], t0 + DAY)
  assert.equal(state.level, 'practised')
  assert.equal(state.recalls, 0)
  const daily = starState({}, [0, 1, 2, 3, 4, 5, 6].map(d => pass(d)), t0 + 7 * DAY)
  assert.equal(daily.recalls, 1, 'a week of daily practice counts as one recall')
})

test('one review brings a resting star fully back', () => {
  const now = t0 + 100 * DAY
  assert.ok(starState({}, [pass(0)], now).resting)
  assert.equal(starState({}, [pass(0), pass(100)], now).glow, 1)
})

test('only independent passes on the lesson’s own tasks count', () => {
  const events = [pass(0), pass(1, { exercise: 'b' }), pass(2, { evidence: 'guided' }), pass(3, { outcome: 'miss' }), pass(4, { type: 'hint' })]
  assert.deepEqual(lessonPasses(events, new Set(['a']), t0 + 10 * DAY).map(e => e.at), [events[0].at])
  assert.equal(lessonPasses(events, new Set(['a']), t0 - DAY).length, 0, 'future events are ignored')
})

test('at most three resting stars are pointed out, most faded first', () => {
  const stars = [0.9, 0.6, 1, 0.7, 0.8, 0.65].map((glow, i) => ({ id: 's' + i, glow, resting: glow < 1, restsOn: i }))
  assert.deepEqual(restingToShow(stars).map(s => s.id), ['s1', 's5', 's3'])
})

test('course stars follow course order and link practice through task objectives', () => {
  const row = { unit: { id: 'u' }, chapters: [{ chapter: { id: 'c' }, blocks: [
    { block: { id: 'b1', objective: 'One' }, tried: true, correct: true },
    { block: { id: 'b2', objective: 'Two' }, tried: false, correct: false }
  ] }] }
  const stars = courseStars([row], [pass(0)], [{ id: 'a', objective: 'b1' }], t0 + DAY)
  assert.deepEqual(stars.map(s => [s.id, s.level]), [['b1', 'practised'], ['b2', 'open']])
  assert.deepEqual(skySummary(stars), { lit: 1, total: 2, resting: 0 })
  const tried = courseStars([{ ...row, chapters: [{ ...row.chapters[0], blocks: [{ block: { id: 'b3', objective: 'Three' }, tried: true, correct: false }] }] }])
  assert.equal(skySummary(tried).lit, 0, 'a wrong answer kindles a star but does not light it')
})

test('a lesson with no fresh task left keeps its light, since no review could count', () => {
  const row = { unit: { id: 'u' }, chapters: [{ chapter: { id: 'c' }, blocks: [{ block: { id: 'b1', objective: 'One' }, tried: true, correct: true }] }] }
  const bank = [{ id: 'a', objective: 'b1' }]
  const late = t0 + 200 * DAY
  assert.equal(courseStars([row], [pass(0)], bank, late, () => true)[0].resting, true)
  const spent = courseStars([row], [pass(0)], bank, late, () => false)[0]
  assert.equal(spent.resting, false)
  assert.equal(spent.glow, 1)
  assert.equal(spent.level, 'practised')
})
