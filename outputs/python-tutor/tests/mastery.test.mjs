import test from 'node:test'
import assert from 'node:assert/strict'
import { DAY, record, recordGrade } from '../public/model.mjs'
import { taskKey } from '../public/bank.mjs'
import { evidenceFor, practiceEvidence, checkpointEvidence, quizEvidence, skillIndex, coursePrefix } from '../public/evidence.mjs'
import { MASTERY, masteryReport, buildExam, scoreExam, examHistory, readiness, wilson, isCold } from '../public/mastery.mjs'
import { tracks } from '../public/tracks.mjs'

const HOUR = 3600000
const start = Date.UTC(2026, 0, 5, 9)
const at = hours => new Date(start + hours * HOUR)
const task = (skill, kind, n, objective = skill + '-lesson') =>
  ({ id: `${skill}-${kind}-${n}`, version: 1, variant: 'original', skill, kind, objective, title: `${skill} ${kind} ${n}`, prompt: '' })
const skills = [{ id: 'loops', title: 'Loops', requires: [] }, { id: 'lists', title: 'Lists', requires: [] }, { id: 'dicts', title: 'Dicts', requires: [] }]
const bank = skills.flatMap(({ id }) => [
  task(id, 'independent', 1), task(id, 'independent', 2), task(id, 'independent', 3), task(id, 'transfer', 1),
  task(id, 'delayed', 1), task(id, 'delayed', 2), task(id, 'worked', 1), task(id, 'guided', 1)
])
const find = (skill, kind, n) => bank.find(item => item.id === `${skill}-${kind}-${n}`)
const pass = { results: [{ ok: true }] }
const miss = { results: [{ ok: false, category: 'off-by-one' }] }
let serial = 0
const grade = (events, item, hours, ok = true, session = 's') =>
  recordGrade(events, item, session, 'g' + (++serial), ok ? pass : miss, at(hours))
const track = { bank, skills, course: { chapters: [], quizzes: [] } }
const stream = events => evidenceFor({ course: 'python', track, events })
const report = (events, options = {}) => masteryReport(stream(events), { now: at(24 * 30), items: bank, skills, ...options })
const row = (result, id) => result.skills.find(entry => entry.id === id)

test('evidence: Practice grades keep strength, exam sessions are marked, other events drop out', () => {
  let events = grade([], find('loops', 'independent', 1), 0)
  events = grade(events, find('loops', 'independent', 1), 1, false)
  events = record(events, find('loops', 'guided', 1), 's', { type: 'hint', id: 'h1', level: 1 }, at(2))
  events = grade(events, find('loops', 'guided', 1), 3)
  events = grade(events, find('lists', 'independent', 1), 4, true, 'exam:7-123')
  const rows = practiceEvidence(events, { course: 'python', track })
  assert.deepEqual(rows.map(row => [row.strength, row.first, row.source]), [
    ['independent', true, 'practice'], ['retry', false, 'practice'], ['guided', false, 'practice'], ['independent', true, 'exam']
  ])
  assert.equal(rows[0].item, 'loops-independent-1@1@original')
  assert.equal(rows[0].objective, 'loops-lesson')
  assert.equal(rows[1].category, 'off-by-one')
  assert.equal(typeof rows[0].at, 'number')
  assert.equal(coursePrefix('physics'), 'python-desk.physics.v1.')
})

test('evidence: checkpoints and quizzes map objectives to skills and keep raw responses', () => {
  const course = { chapters: [{ id: 'loops', blocks: [{ id: 'loop-block' }] }], quizzes: [{ id: 'q', version: 2, chapter: 'loops', items: [{ id: 'q1', kind: 'choice' }, { id: 'q2', kind: 'short' }] }] }
  const skillsOf = skillIndex({ course, bank: [] })
  assert.equal(skillsOf.get('loop-block'), 'loops')
  const checkpoints = [
    { id: 'c1', item: 'k@1', objective: 'loop-block', action: 'response', answer: ' Two ', grade: { ok: false }, at: at(0).toISOString() },
    { id: 'c2', item: 'k@1', objective: 'loop-block', action: 'response', answer: '3', grade: { ok: true }, at: at(1).toISOString() },
    { id: 'c3', item: 'e@1', objective: 'loop-block', action: 'response', answer: 'because', grade: { ok: null, selfReview: true }, at: at(1).toISOString() },
    { id: 'c4', item: 'k@1', objective: 'loop-block', action: 'skip', answer: null, at: at(2).toISOString() }
  ]
  const cp = checkpointEvidence(checkpoints, { course: 'python', skills: skillsOf })
  assert.deepEqual(cp.map(row => [row.ok, row.first, row.response, row.skill]), [[false, true, 'two', 'loops'], [true, false, '3', 'loops'], [null, true, 'because', 'loops']])
  const results = [{ id: 'r1', quiz: 'q', version: 2, kind: 'first', at: at(3).toISOString(), answers: { q1: '2', q2: ' Range ' },
    items: [{ id: 'q1', version: 1, objective: 'loop-block', ok: false }, { id: 'q2', version: 1, objective: 'loop-block', ok: true }] }]
  const qz = quizEvidence(results, { course: 'python', track: { course }, skills: skillsOf })
  assert.deepEqual(qz.map(row => [row.id, row.item, row.response, row.first, row.activity]), [['r1/q1', 'q1@1', '2', true, 'choice'], ['r1/q2', 'q2@1', 'range', true, 'short']])
  const all = evidenceFor({ course: 'python', track: { course, bank: [] }, checkpoints, quizResults: results })
  assert.deepEqual(all.map(row => row.id), ['c1', 'c2', 'c3', 'r1/q1', 'r1/q2'])
})

test('mastery: no evidence is not started; three passes in one sitting only earn a recheck', () => {
  assert.equal(row(report([]), 'loops').status, 'not-started')
  let events = []
  for (const [n, kind] of [[1, 'independent'], [2, 'independent'], [1, 'transfer']]) events = grade(events, find('loops', kind, n), 1 + n * 0.1)
  const loops = row(report(events), 'loops')
  assert.equal(loops.status, 'recheck')
  assert.equal(loops.spaced, false)
  assert.ok(loops.missing.some(text => text.includes('a day later')))
})

test('mastery: passes spread over a day with a transfer pass and 80% rate is mastered', () => {
  let events = grade([], find('loops', 'independent', 1), 0)
  events = grade(events, find('loops', 'independent', 2), 26)
  events = grade(events, find('loops', 'transfer', 1), 50)
  const loops = row(report(events), 'loops')
  assert.equal(loops.status, 'mastered')
  assert.equal(loops.items, 3)
  assert.deepEqual(loops.missing, [])
})

test('mastery: two minutes across midnight do not count as two days', () => {
  const late = Date.UTC(2026, 0, 5, 23, 59) - start
  let events = grade([], find('loops', 'independent', 1), late / HOUR)
  events = grade(events, find('loops', 'independent', 2), late / HOUR + 0.02)
  events = grade(events, find('loops', 'transfer', 1), late / HOUR + 0.04)
  assert.equal(row(report(events), 'loops').status, 'recheck')
})

test('mastery: no transfer pass, or a low pass rate, blocks mastery', () => {
  let events = grade([], find('lists', 'independent', 1), 0)
  events = grade(events, find('lists', 'independent', 2), 30)
  events = grade(events, find('lists', 'independent', 3), 60)
  const lists = row(report(events), 'lists')
  assert.equal(lists.status, 'learning')
  assert.ok(lists.missing.includes('pass a transfer problem'))
  let weak = grade([], find('dicts', 'independent', 1), 0, false)
  weak = grade(weak, find('dicts', 'independent', 2), 30, false)
  weak = grade(weak, find('dicts', 'transfer', 1), 60)
  assert.equal(row(report(weak), 'dicts').status, 'needs-practice')
})

test('mastery: a skill spaced review says is fading drops out of mastered', () => {
  let events = grade([], find('loops', 'independent', 1), 0)
  events = grade(events, find('loops', 'independent', 2), 26)
  events = grade(events, find('loops', 'transfer', 1), 50)
  const review = new Map([['loops-lesson', { retrievability: 0.6 }]])
  const loops = row(report(events, { review }), 'loops')
  assert.equal(loops.status, 'fading')
  assert.equal(loops.retention, 0.6)
})

test('mastery: a skill with fewer checks than the minimum needs only what it has', () => {
  const small = [task('tiny', 'independent', 1), task('tiny', 'transfer', 1)]
  let events = grade([], small[0], 0)
  events = grade(events, small[1], 30)
  const result = masteryReport(evidenceFor({ course: 'c', track: { bank: small }, events }), { now: at(100), items: small, skills: [{ id: 'tiny', title: 'Tiny' }] })
  assert.equal(result.skills[0].required, 2)
  assert.equal(result.skills[0].status, 'mastered')
})

test('exam: fresh non-delayed items only, interleaved, weakest skill first, and reproducible', () => {
  let events = grade([], find('loops', 'independent', 1), 0)
  events = grade(events, find('dicts', 'independent', 1), 1, false)
  events = grade(events, find('dicts', 'independent', 2), 2, false)
  const evidence = stream(events)
  const paper = buildExam(events, evidence, { seed: 42, startedAt: at(10), items: bank, skills, length: 4 })
  assert.equal(paper.length, 4)
  assert.ok(paper.tasks.every(item => ['independent', 'transfer'].includes(item.kind)))
  assert.ok(paper.tasks.every(item => item.skill !== 'lists'), 'an unstudied skill stays out while others are studied')
  assert.equal(paper.tasks[0].skill, 'dicts')
  for (let i = 1; i < paper.length; i++) assert.notEqual(paper.tasks[i].skill, paper.tasks[i - 1].skill)
  assert.ok(paper.tasks.every(item => !events.some(event => event.exercise === item.id)))
  const later = grade(events, paper.tasks[0], 11, true, paper.session)
  const again = buildExam(later, stream(later), { seed: 42, startedAt: at(10), items: bank, skills, length: 4 })
  assert.deepEqual(again.tasks.map(taskKey), paper.tasks.map(taskKey))
  assert.equal(paper.session, 'exam:' + paper.id + '-4')
})

test('exam: rested items fill the paper once fresh ones run out; revealed or recent ones never do', () => {
  const loopsChecks = bank.filter(item => item.skill === 'loops' && ['independent', 'transfer'].includes(item.kind))
  let events = []
  loopsChecks.forEach((item, index) => { events = grade(events, item, index) })
  events = record(events, loopsChecks[0], 's', { type: 'reveal', id: 'r1', revealed: true }, at(5))
  const solo = [skills[0]]
  const soon = buildExam(events, stream(events), { startedAt: at(24 * 10), items: bank, skills: solo, length: 4 })
  assert.equal(soon.length, 0)
  assert.match(soon.note, /No exam items/)
  const later = at(24 * 30)
  assert.equal(isCold(events, loopsChecks[0], later), false, 'revealed')
  assert.equal(isCold(events, loopsChecks[1], later), true)
  const paper = buildExam(events, stream(events), { startedAt: later, items: bank, skills: solo, length: 4 })
  assert.equal(paper.length, 3)
  assert.equal(paper.cold, 3)
  assert.equal(paper.shortfall, 1)
  assert.ok(paper.entries.every(entry => entry.cold))
})

test('exam: a cold retest counts toward spacing and pass rate but not as a new item', () => {
  let events = grade([], find('loops', 'independent', 1), 0)
  events = grade(events, find('loops', 'independent', 2), 1)
  events = grade(events, find('loops', 'transfer', 1), 2)
  events = grade(events, find('loops', 'independent', 1), 24 * 25, true, 'exam:1-2')
  const evidence = stream(events)
  const loops = masteryReport(evidence, { now: at(24 * 26), items: bank, skills }).skills[0]
  assert.equal(loops.items, 3)
  assert.equal(loops.passes, 4)
  assert.equal(loops.status, 'mastered')
  // A same-day Practice retry is not a cold retest and adds nothing.
  const retry = grade(events.slice(0, 3), find('loops', 'independent', 1), 3)
  assert.equal(masteryReport(stream(retry), { now: at(24 * 26), items: bank, skills }).skills[0].passes, 3)
})

test('exam scoring: Wilson interval, first grade per item, and readiness needs a recent passed paper', () => {
  const { low, high } = wilson(10, 12)
  assert.ok(Math.abs(low - 0.6) < 0.03 && Math.abs(high - 0.94) < 0.03, `${low} ${high}`)
  assert.deepEqual(wilson(0, 0), { low: 0, high: 0 })
  const session = 'exam:9-100-3'
  let events = []
  const order = [['loops', 'independent', 1, 0], ['loops', 'independent', 2, 26], ['loops', 'transfer', 1, 50]]
  for (const [skill, kind, n, hours] of order) events = grade(events, find(skill, kind, n), hours, true, session)
  events = grade(events, find('loops', 'transfer', 1), 51, false, session)
  const [paper] = examHistory(stream(events))
  assert.equal(paper.total, 3)
  assert.equal(paper.percent, 100)
  assert.equal(paper.passedPaper, true)
  const one = [{ id: 'loops', title: 'Loops' }]
  assert.equal(readiness(stream(events), { now: at(60), items: bank, skills: one }).ready, true)
  assert.equal(readiness(stream(events), { now: at(24 * (MASTERY.examValidDays + 5)), items: bank, skills: one }).examReady, false)
  assert.equal(scoreExam([{ ok: true, skill: 'a' }, { ok: false, skill: 'a' }]).passedPaper, false)
})

test('every course can build an exam and a mastery report from its real bank', () => {
  for (const [course, track] of Object.entries(tracks)) {
    const evidence = evidenceFor({ course, track })
    const result = masteryReport(evidence, { items: track.bank, skills: track.skills })
    assert.ok(result.total > 0, course)
    assert.ok(result.skills.every(row => row.status === 'not-started'), course)
    const paper = buildExam([], evidence, { items: track.bank, skills: track.skills, seed: 3 })
    assert.ok(paper.length >= 8, `${course} has ${paper.length} exam items`)
    assert.ok(paper.tasks.every(item => item.kind !== 'delayed'), course)
  }
})

test('exam: a paper cut short is unfinished and never counts as passed', () => {
  const session = 'exam:5-100-4'
  let events = grade([], find('loops', 'independent', 1), 0, true, session)
  events = grade(events, find('loops', 'transfer', 1), 1, true, session)
  const [paper] = examHistory(stream(events))
  assert.equal(paper.complete, false)
  assert.equal(paper.expected, 4)
  assert.equal(paper.percent, 100)
  assert.equal(paper.passedPaper, false)
  const result = readiness(stream(events), { now: at(2), items: bank, skills: [{ id: 'loops', title: 'Loops' }] })
  assert.equal(result.examReady, false)
  assert.equal(result.lastExam, null)
})
