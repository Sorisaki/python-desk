import test from 'node:test'
import assert from 'node:assert/strict'
import { bank, skills, tasksFor, taskKey, gradeAnswer, findTask, solutionNotes } from '../public/bank.mjs'
import { DAY, DEFAULTS, record, recordGrade, isFresh, summarize, comparison, schedule, recommend } from '../public/model.mjs'

const skill = 'expressions'
const [guided] = tasksFor(skill, 'guided')
const [check, second] = tasksFor(skill, 'independent')
const [firstReview, secondReview, thirdReview] = tasksFor(skill, 'delayed')
const [transfer] = tasksFor(skill, 'transfer')
const start = Date.UTC(2026, 0, 1)
const at = days => start + DAY * days
const passed = { results: [{ ok: true }] }
const missed = { results: [{ ok: false, category: 'empty-input' }] }
const grade = (events, task, days, good = true, id = crypto.randomUUID()) =>
  recordGrade(events, task, 'fixture-session', id, good ? passed : missed, at(days))
const add = (events, task, days, type, options = {}) =>
  record(events, task, 'fixture-session', { type, ...options }, at(days))

test('all six skills have the requested bank and a prerequisite path', () => {
  const counts = { worked: 1, guided: 1, independent: 2, delayed: 3, transfer: 1 }
  assert.equal(skills.length, 6)
  assert.equal(bank.length, 48)
  assert.equal(new Set(bank.map(taskKey)).size, bank.length)
  const prior = new Set()
  for (const skill of skills) {
    for (const requirement of skill.requires) assert.ok(prior.has(requirement))
    prior.add(skill.id)
    for (const [kind, count] of Object.entries(counts)) assert.equal(tasksFor(skill.id, kind).length, count)
  }
  for (const task of bank) {
    assert.equal(task.version, 1)
    assert.ok(task.difficulty)
    if (task.kind === 'worked') assert.ok(task.example.why && task.example.reasoning)
    else assert.ok(task.hints.length >= 2 && task.solution && solutionNotes[task.id] && (task.tests?.length || task.accepted?.length))
  }
  assert.equal(gradeAnswer(second, 'oops').results[0].ok, false)
})

test('seeded evidence shows 1/2 independent, 0/1 delayed, one guided pass, and a separate retry', () => {
  let events = add([], guided, 0, 'hint', { level: 1 })
  events = grade(events, guided, 0)
  events = grade(events, check, 1)
  events = grade(events, firstReview, 2, false)
  events = grade(events, firstReview, 2.01)
  events = add(events, second, 2.02, 'infrastructure')
  const report = summarize(events, skill, at(3))
  assert.deepEqual(report.independent, { passes: 1, attempts: 2 })
  assert.deepEqual(report.delayed, { passes: 0, attempts: 1 })
  assert.deepEqual(report.guided, { passes: 1, attempts: 1 })
  assert.deepEqual(report.retries, { passes: 1, attempts: 1 })
  assert.equal(report.status, 'Recheck suggested')
  assert.equal(report.recent.length, 4)
  assert.equal(report.recent[0].assistance[0], 'hint')
  assert.equal(events.at(-1).attempt, 1)
  assert.equal(isFresh(events, second), true)
  assert.equal(schedule(events, skill, at(2.5)).due, at(2.5))
})

test('windowed evidence counts distinct misses only after the latest independent pass', () => {
  assert.equal(summarize([], skill, at(0)).status, 'Too early to tell')
  let events = grade([], check, 0, false)
  assert.equal(summarize(events, skill, at(1)).status, 'Recheck suggested')
  assert.equal(recommend(events, at(1)).task, second)
  events = grade(events, check, 0.1, false)
  assert.equal(summarize(events, skill, at(1)).distinctMisses, 1)
  events = grade(events, second, 0.2, false)
  const report = summarize(events, skill, at(1))
  assert.equal(report.status, 'Focused practice')
  assert.deepEqual(report.recurring, [{ category: 'empty-input', tasks: 2 }])
  assert.match(recommend(events, at(1)).reason, /empty input/)
  events = grade(events, transfer, 1, true)
  assert.equal(summarize(events, skill, at(1)).distinctMisses, 0)
  assert.equal(summarize(events, skill, at(31)).status, 'Too early to tell')
})

test('holding up requires different dates, a delayed pass, and agreeable latest evidence', () => {
  const events = grade([], check, 0)
  assert.equal(summarize(grade(events, second, 1), skill, at(1)).status, 'Too early to tell')
  assert.equal(summarize(grade(events, firstReview, 0.25), skill, at(1)).status, 'Too early to tell')
  const stable = grade(events, firstReview, 1)
  assert.equal(summarize(stable, skill, at(1)).status, 'Holding up in recent checks')
  assert.equal(summarize(grade(stable, second, 2, false), skill, at(2)).status, 'Recheck suggested')
  assert.equal(summarize(stable, skill, at(1), { ...DEFAULTS, windowDays: 1 }).independent.attempts, 1)
})

test('reviews advance at 1, 3 and 7 days, shorten after a miss, and then offer a refresher', () => {
  assert.equal(schedule([], skill, at(0)), null)
  let events = grade([], check, 0)
  assert.equal(schedule(events, skill, at(0)).due, at(1))
  assert.equal(schedule(events, skill, at(0)).ready, false)
  assert.equal(recommend(events, at(1)).task, firstReview)
  events = grade(events, firstReview, 1)
  assert.equal(schedule(events, skill, at(1)).due, at(4))
  assert.equal(schedule(events, skill, at(4)).task, secondReview)
  events = grade(events, secondReview, 4)
  assert.equal(schedule(events, skill, at(4)).due, at(11))
  events = grade(events, thirdReview, 11)
  const exhausted = schedule(events, skill, at(18))
  assert.equal(exhausted.exhausted, true)
  assert.equal(exhausted.task.kind, 'refresher')
  assert.equal(isFresh(events, exhausted.task), false)
  assert.equal(recommend(events, at(18)).task.kind, 'refresher')
  const refreshed = grade(events, exhausted.task, 18)
  assert.equal(refreshed.at(-1).evidence, 'guided')
  assert.equal(schedule(refreshed, skill, at(18)).due, at(25))
  assert.deepEqual(summarize(refreshed, skill, at(18)).delayed, { passes: 3, attempts: 3 })
  const changed = { ...DEFAULTS, intervals: [2, 4, 8], missFactor: 0.25 }
  const late = grade(grade([], check, 0), firstReview, 2, false)
  assert.equal(schedule(late, skill, at(2.5), changed).due, at(2.5))
  assert.equal(schedule(late, skill, at(2.5), changed).tier, 0)
})

test('comparison needs at least five matched recent and previous observations', () => {
  let events = []
  for (const days of [2, 5, 7, 10, 13, 32, 34, 37, 42]) {
    events = grade(events, { ...check, variant: 'fixture-' + days }, days, days >= 30)
  }
  assert.deepEqual(comparison(events, skill, at(56)), [])
  events = grade(events, { ...transfer, difficulty: 'core', variant: 'wrong-type' }, 45)
  events = grade(events, { ...check, difficulty: 'stretch', variant: 'wrong-difficulty' }, 46)
  assert.deepEqual(comparison(events, skill, at(56)), [])
  events = grade(events, { ...check, variant: 'comparable' }, 49)
  assert.deepEqual(comparison(events, skill, at(56)), [{
    activity: 'independent', difficulty: 'core',
    current: { passes: 5, attempts: 5 }, previous: { passes: 0, attempts: 5 }
  }])
})

test('stable submission IDs deduplicate across persisted snapshots, while variants distinguish evidence', () => {
  let events = grade([], check, 0, true, 'submit-1')
  const snapshot = JSON.parse(JSON.stringify(events))
  assert.equal(grade(snapshot, check, 1, false, 'submit-1'), snapshot)
  const revised = { ...check, version: 2 }
  assert.equal(tasksFor(skill, 'independent', [check, revised])[0], revised)
  assert.equal(findTask(taskKey(check), [check, revised]), check)
  assert.equal(isFresh(events, revised), false)
  assert.equal(grade(events, revised, 1).at(-1).evidence, 'retry')
  assert.equal(grade(events, { ...revised, variant: 'new-rubric' }, 1).at(-1).evidence, 'independent')
  for (const type of ['hint', 'coached', 'skip', 'reveal', 'related-example']) {
    const tainted = add([], check, 0, type)
    assert.equal(isFresh(tainted, check), false)
    assert.equal(grade(tainted, check, 0).at(-1).evidence, 'guided')
  }
  events = add(events, transfer, 0, 'infrastructure')
  assert.equal(grade(events, transfer, 0).at(-1).activity, 'transfer')
  assert.equal(grade(events, transfer, 0).at(-1).evidence, 'independent')
  assert.equal(recordGrade(events, second, 'fixture-session', 'bad-output', { results: [] }, at(1)), events)
})

