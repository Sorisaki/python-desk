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
import { listStateBank, listStateSkill } from '../public/python-list-state.mjs'
import { tracks } from '../public/tracks.mjs'
import { cTrack } from '../public/c-course.mjs'
import { DAY, DEFAULTS, isFresh, recommend, recordGrade, schedule, summarize } from '../public/model.mjs'

const anchor = Date.UTC(2030, 0, 1)
const at = offset => anchor + offset * DAY
const pass = { results: [{ ok: true }] }
const miss = { results: [{ ok: false, category: 'return' }] }

for (const { skills, bank } of [pythonPractical, cppPractical, pythonCombine, pythonAlgorithms, pythonStructures, pythonStreams,
  { skills: [listStateSkill], bank: listStateBank }, { skills: cTrack.skills.filter(skill => !skill.optional), bank: cTrack.bank }]) {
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

test('shared-list assessments reject plausible mistakes and accept different correct approaches', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const run = python.globals.get('run_task')
  const grade = (task, code) => JSON.parse(run(code, JSON.stringify(task.tests)))
  const alternatives = {
    'py-list-state-proof': `def make_proof(pages, mark):
    return pages + [mark]`,
    'py-list-state-manifest': `def loading_plan(booked, waiting, capacity):
    plan = list(booked)
    for parcel in waiting:
        if len(plan) >= capacity:
            break
        plan.append(parcel)
    return plan`,
    'py-list-state-live': listStateBank.find(task => task.id === 'py-list-state-live').solution.replace('schedule.append(departure)', 'schedule += [departure]'),
    'py-list-state-sample': `def retest_batch(readings, low, high):
    return [x for x in readings if low <= x <= high]`,
    'py-list-state-take': `def add_cue(rows, position, cue):
    result = rows.copy()
    if 0 <= position < len(rows):
        result[position] = rows[position] + [cue]
    return result`,
    'py-list-state-transfer': `def split_dispatch(queue, count):
    return [[[name, rank + 1] for name, rank in queue[:count]], queue[count:]]`,
    'py-extra-mark-shelf': `def mark_shelf(count, position, label):
    return [[label] if index == position else [] for index in range(count)]`
  }
  const extra = tracks.python.bank.find(task => task.id === 'py-extra-mark-shelf')
  for (const task of [...listStateBank, extra]) {
    for (const code of [task.solution, alternatives[task.id]]) {
      const result = grade(task, code)
      assert.equal(result.results.length, task.tests.length, task.id)
      assert.ok(result.results.every(row => row.ok), task.id + ' ' + JSON.stringify(result))
    }
  }
  const get = id => listStateBank.find(task => task.id === 'py-list-state-' + id)
  const proof = get('proof')
  const mutation = grade(proof, proof.starter)
  assert.equal(mutation.caseDetail.inputChanged, true)
  assert.equal(mutation.results[0].category, 'mutation')
  assert.equal(grade(get('live'), get('live').starter).results[0].ok, false)
  const rebindDisplay = get('live').starter.replace('schedule = schedule + [departure]', 'entry_display = entry_display + [departure]')
  assert.equal(grade(get('live'), rebindDisplay).results[0].ok, false)
  assert.deepEqual(grade(extra, extra.starter).results.map(row => row.ok), [false, true, true, true])
  for (const [task, code, category] of [
    [get('manifest'), 'def loading_plan(booked, waiting, capacity):\n    booked.extend(waiting[:max(0, capacity - len(booked))])\n    return booked', 'mutation'],
    [get('manifest'), 'def loading_plan(booked, waiting, capacity):\n    return ["W", "B", "A"]', 'return'],
    [get('sample'), get('sample').solution.replace('low <= value <= high', 'low < value < high'), 'return'],
    [get('take'), `def add_cue(rows, position, cue):
    result = rows.copy()
    if 0 <= position < len(result):
        result[position].append(cue)
    return result`, 'mutation'],
    [get('transfer'), `def split_dispatch(queue, count):
    part = queue[:count]
    for row in part:
        row[1] += 1
    return [part, queue[count:]]`, 'mutation']
  ]) {
    assert.ok(grade(task, code).results.some(row => !row.ok && row.category === category), task.id)
  }
})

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
