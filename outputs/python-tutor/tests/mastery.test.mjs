import test from 'node:test'
import assert from 'node:assert/strict'
import { bank, skills, tasksFor } from '../public/bank.mjs'
import { DAY, recordGrade } from '../public/model.mjs'
import { EXAM_KINDS, MASTERY, checksFor, masteryReport, buildExam, scoreExam } from '../public/mastery.mjs'

const start = Date.UTC(2026, 0, 1)
const at = days => start + DAY * days
const passed = { results: [{ ok: true }] }
const missed = { results: [{ ok: false, category: 'empty-input' }] }
const grade = (events, task, days, good = true, id = crypto.randomUUID()) =>
  recordGrade(events, task, 'fixture-session', id, good ? passed : missed, at(days))

test('checks cover independent, delayed and transfer tasks for every skill', () => {
  for (const skill of skills) {
    const checks = checksFor(skill.id)
    assert.equal(checks.length, 6)
    assert.ok(checks.every(task => EXAM_KINDS.includes(task.kind)))
  }
})

test('an empty history reports no mastery and an unready course', () => {
  const report = masteryReport([], { now: at(1) })
  assert.equal(report.score, 0)
  assert.equal(report.ready, false)
  assert.ok(report.skills.every(row => row.status === 'No checks yet' || row.status === 'In progress' || row.status === 'Needs practice'))
  assert.ok(report.skills.every(row => row.passed === 0))
})

test('passes on one day only reach a recheck status, not Mastered', () => {
  const [expressions] = skills
  const checks = checksFor(expressions.id).slice(0, 5)
  let events = []
  for (const task of checks) events = grade(events, task, 0)
  const row = masteryReport(events, { now: at(1) }).skills.find(entry => entry.id === expressions.id)
  assert.equal(row.passed, 5)
  assert.equal(row.days, 1)
  assert.equal(row.status, 'Passed once; recheck on another day')
})

test('spaced passes across two days reach Mastered', () => {
  const [expressions] = skills
  const checks = checksFor(expressions.id)
  let events = []
  checks.slice(0, 3).forEach(task => { events = grade(events, task, 0) })
  checks.slice(3).forEach(task => { events = grade(events, task, 3) })
  const row = masteryReport(events, { now: at(4) }).skills.find(entry => entry.id === expressions.id)
  assert.equal(row.passed, 6)
  assert.equal(row.status, 'Mastered')
})

test('guided and retry attempts never count toward readiness', () => {
  const [guided] = tasksFor('expressions', 'guided')
  let events = grade([], guided, 0)
  const [check] = checksFor('expressions')
  events = grade(events, check, 0)
  events = grade(events, check, 1)
  const row = masteryReport(events, { now: at(2) }).skills.find(entry => entry.id === 'expressions')
  assert.equal(row.total, 6)
  assert.ok(row.passed <= 1)
})

test('evidence outside the window stops counting', () => {
  const [check] = checksFor('expressions')
  const events = grade([], check, 0)
  const later = at(MASTERY.windowDays + 5)
  const row = masteryReport(events, { now: later }).skills.find(entry => entry.id === 'expressions')
  assert.equal(row.passed, 0)
})

test('an exam draws only fresh checks, interleaves skills and reports any shortfall', () => {
  const [check] = checksFor('expressions')
  const events = grade([], check, 0)
  const exam = buildExam(events, { now: at(1), length: 12, seed: 7 })
  assert.equal(exam.tasks.some(task => task.id === check.id && task.variant === check.variant), false)
  assert.equal(new Set(exam.tasks.map(task => task.id + '@' + task.variant)).size, exam.tasks.length)
  for (let i = 1; i < exam.tasks.length; i++) {
    if (exam.tasks.length > 1) assert.notEqual(exam.tasks[i].skill, exam.tasks[i - 1].skill)
  }
  assert.equal(exam.timeLimitMinutes, exam.length * MASTERY.minutesPerItem)
  assert.equal(exam.shortfall, 12 - exam.length)
})

test('the same seed rebuilds the same exam paper', () => {
  const a = buildExam([], { now: at(0), seed: 42 }).tasks.map(task => task.id + '@' + task.variant)
  const b = buildExam([], { now: at(0), seed: 42 }).tasks.map(task => task.id + '@' + task.variant)
  const c = buildExam([], { now: at(0), seed: 43 }).tasks.map(task => task.id + '@' + task.variant)
  assert.deepEqual(a, b)
  assert.notDeepEqual(a, c)
})

test('a short bank reports the shortfall in plain words', () => {
  const small = bank.filter(task => task.skill === 'expressions' && EXAM_KINDS.includes(task.kind))
  const exam = buildExam([], { now: at(0), items: small, skills: [skills[0]], length: 12 })
  assert.equal(exam.length, 6)
  assert.equal(exam.shortfall, 6)
  assert.match(exam.note, /shorter/)
})

test('scoreExam grades the paper and per skill', () => {
  const exam = buildExam([], { now: at(0), seed: 3 })
  const results = exam.tasks.map((task, index) => ({ task, ok: index % 4 !== 0 }))
  const score = scoreExam(results)
  assert.equal(score.total, exam.tasks.length)
  assert.equal(score.passed, results.filter(row => row.ok).length)
  assert.equal(score.ready, score.passed / score.total >= MASTERY.examPass)
  assert.equal(Object.values(score.bySkill).reduce((sum, row) => sum + row.total, 0), score.total)
  assert.equal(scoreExam([]).percent, 0)
})
