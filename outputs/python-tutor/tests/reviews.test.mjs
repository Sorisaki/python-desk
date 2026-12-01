import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { pythonPractical } from '../public/python-practical.mjs'
import { cppPractical } from '../public/cpp-practical.mjs'
import { pythonCombine } from '../public/python-combine.mjs'
import { pythonAlgorithms } from '../public/python-algorithms.mjs'
import { pythonStructures } from '../public/python-structures.mjs'
import { pythonStreams } from '../public/python-streams.mjs'
import { DAY, DEFAULTS, isFresh, recommend, recordGrade, schedule, summarize } from '../public/model.mjs'

const anchor = Date.UTC(2030, 0, 1)
const at = offset => anchor + offset * DAY
const pass = { results: [{ ok: true }] }
const miss = { results: [{ ok: false, category: 'return' }] }

for (const { skills, bank } of [pythonPractical, cppPractical, pythonCombine, pythonAlgorithms, pythonStructures, pythonStreams]) {
  for (const skill of skills) {
    test(`${skill.title}: three fresh due reviews, a shorter retry gap, and a refresher`, () => {
      const original = bank.find(task => task.skill === skill.id && task.kind === 'independent')
      const delayed = bank.filter(task => task.skill === skill.id && task.kind === 'delayed')
      assert.ok(delayed.length >= 3)
      assert.equal(new Set(delayed.map(task => task.id)).size, delayed.length)
      // Other skills have no history in this fixture and do not create competing dues.
      const root = { ...skill, requires: [] }
      const add = (events, task, result, day) => recordGrade(events, task, 'review-test', `score-${events.length}`, result, at(day))
      const starting = add([], original, pass, 0)
      const next = (events, now) => recommend(events, now, DEFAULTS, bank, [root])
      const scheduled = (events, now) => schedule(events, skill.id, now, DEFAULTS, bank)
      function expectDue(events, day, task, tier, shortened = false) {
        const due = at(day)
        assert.equal(scheduled(events, due - 1).ready, false)
        assert.equal(next(events, due - 1).due, undefined)
        assert.deepEqual(scheduled(events, due), {
          due, tier, shortened, exhausted: task.kind === 'refresher', task, ready: true
        })
        assert.equal(next(events, due).due, due)
        assert.deepEqual(next(events, due).task, task)
        assert.equal(isFresh(events, task), task.kind === 'delayed')
      }
      let events = starting
      for (const [tier, day] of [1, 4, 11].entries()) {
        expectDue(events, day, delayed[tier], tier)
        events = add(events, delayed[tier], pass, day)
      }
      assert.equal(summarize(events, skill.id, at(11)).delayed.passes, 3)
      // If more reviews are authored later, use them before expecting exhaustion.
      let day = 11
      for (const task of delayed.slice(3)) {
        day += 7
        events = add(events, task, pass, day)
      }
      const refresherDay = day + 7
      const refresher = scheduled(events, at(refresherDay)).task
      expectDue(events, refresherDay, refresher, delayed.length)
      assert.match(next(events, at(refresherDay)).reason, /fresh review items/)
      const before = summarize(events, skill.id, at(refresherDay))
      const refreshed = add(events, refresher, pass, refresherDay)
      const after = summarize(refreshed, skill.id, at(refresherDay))
      assert.deepEqual(after.independent, before.independent)
      assert.deepEqual(after.delayed, before.delayed)
      assert.notEqual(refreshed.at(-1).evidence, 'independent')

      const missed = add(add(starting, delayed[0], pass, 1), delayed[1], miss, 4)
      expectDue(missed, 5.5, delayed[2], 1, true)
      assert.match(next(missed, at(5.5)).reason, /shorter gap/)
      const recovered = add(missed, delayed[2], pass, 5.5)
      assert.equal(scheduled(recovered, at(5.5)).due, at(12.5))
    })
  }
}

test('Build and test small functions: real Python distinguishes empty handoffs and boundary tests', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const run = python.globals.get('run_task')
  for (const [id, alternative, misconception] of [
    ['py-check-delivery-status', `def delivery_status(readings):
    count = 0
    for reading in readings:
        if reading >= 1:
            count += 1
    status = "missing"
    if readings:
        status = "ready" if count else "rejected"
    return [status, count]`, 'def delivery_status(readings):\n    count = sum(reading >= 1 for reading in readings)\n    return ["ready", count] if count else ["missing", 0]'],
    ['py-check-limit-test', 'def belt_case(limit):\n    weight = limit\n    return [weight, weight <= limit]', 'def belt_case(limit):\n    return [limit + 1, False]']
  ]) {
    const task = pythonPractical.bank.find(item => item.id === id)
    const grade = code => JSON.parse(run(code, JSON.stringify(task.tests)))
    assert.ok(grade(task.solution).results.every(row => row.ok), id)
    assert.ok(grade(alternative).results.every(row => row.ok), id)
    assert.ok(grade(misconception).results.some(row => !row.ok), id)
  }
})
