import assert from 'node:assert/strict'
import test from 'node:test'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { tracks } from '../public/tracks.mjs'
import { taskKey } from '../public/bank.mjs'
import { diagnose, explainMisses } from '../public/diagnose.mjs'
import { buildIndex, buildRegistry } from '../public/misconceptions.mjs'
import { pythonMutants, pythonMutantTags } from '../public/misconceptions-python.mjs'
import { practiceEvidence, wrongOutput } from '../public/evidence.mjs'
import { recordGrade } from '../public/model.mjs'

const bank = new Map(tracks.python.bank.map(task => [taskKey(task), task]))
const runPython = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases) => JSON.parse(execute(code, JSON.stringify(cases)))
})

// A real grade event, built the way the app builds it.
function graded(task, feedback, id, now) {
  return recordGrade([], task, 'session-' + id, id, feedback, now ?? new Date(Date.UTC(2026, 11, 1, 9)))[0]
}

test('every mutant program gives the response its tag is keyed on', async () => {
  const run = await runPython
  for (const mutant of pythonMutants) {
    const task = bank.get(mutant.task)
    assert.ok(task, mutant.task)
    const feedback = run(mutant.code, task.tests)
    assert.ok(feedback.results.some(row => !row.ok), 'a mutant must fail: ' + mutant.task)
    const response = wrongOutput({ outcome: 'miss', feedback })
    assert.equal(pythonMutantTags[mutant.task][response], mutant.misconception, mutant.task + ' → ' + response)
  }
  for (const [key, tags] of Object.entries(pythonMutantTags)) {
    assert.ok(bank.has(key), key)
    for (const response of Object.keys(tags)) {
      assert.ok(pythonMutants.some(m => m.task === key && m.misconception === tags[response]), 'a tag with no program: ' + response)
    }
  }
})

test('solutions never carry a wrong-output response', async () => {
  const run = await runPython
  for (const key of Object.keys(pythonMutantTags)) {
    const task = bank.get(key)
    const feedback = run(task.solution, task.tests)
    assert.equal(wrongOutput({ outcome: 'pass', feedback }), null)
  }
})

test('a failed grade keeps the first failing case and a pass keeps none', () => {
  const task = bank.get('functions-inches@1@original')
  const miss = graded(task, { results: [{ ok: false, category: 'return' }], caseDetail: { index: 0, input: 'inches(2, 3)', expected: '260', actual: 'None' } }, 'a')
  assert.equal(practiceEvidence([miss], { course: 'python', track: tracks.python })[0].response, 'inches(2, 3) => none')
  const pass = graded(task, { results: [{ ok: true }] }, 'b')
  assert.equal(practiceEvidence([pass], { course: 'python', track: tracks.python })[0].response, null)
  assert.equal(wrongOutput({ outcome: 'miss', feedback: { results: [{ ok: false }] } }), null)
})

test('printing instead of returning on three tasks names the belief; correct code never does', () => {
  const index = buildIndex(tracks)
  const registry = buildRegistry(index)
  const none = { 'functions-repair-return': 'coupon(9)', 'functions-trip': 'trip_fare(6, 3)', 'functions-inches': 'inches(2, 3)' }
  const events = Object.entries(none).flatMap(([id, input], n) => {
    const task = bank.get(id + '@1@original')
    return [graded(task, { results: [{ ok: false, category: 'return' }], caseDetail: { index: 0, input, expected: 'x', actual: 'None' } }, 'p' + n, new Date(Date.UTC(2026, 11, 1, 9 + n)))]
  })
  const evidence = practiceEvidence(events, { course: 'python', track: tracks.python })
  const row = diagnose(evidence, { index, registry }).find(entry => entry.misconception === 'py.print-is-return')
  assert.equal(row.status, 'named')
  const clean = Object.keys(none).map((id, n) => graded(bank.get(id + '@1@original'), { results: [{ ok: true }] }, 'c' + n, new Date(Date.UTC(2026, 11, 1, 9 + n))))
  const calm = diagnose(practiceEvidence(clean, { course: 'python', track: tracks.python }), { index, registry })
  assert.ok(calm.every(entry => entry.status !== 'named' && entry.status !== 'suspected'))
})

test('an exam miss is explained by status, never by one answer alone', () => {
  const index = buildIndex(tracks)
  const task = bank.get('functions-trip@1@original')
  const miss = practiceEvidence([graded(task, { results: [{ ok: false, category: 'return' }], caseDetail: { index: 0, input: 'trip_fare(6, 3)', expected: 'True', actual: 'None' } }, 'x')],
    { course: 'python', track: tracks.python })
  const rows = diagnose(miss, { index, registry: buildRegistry(index) })
  const [fit] = explainMisses(miss, { index, rows })
  assert.equal(fit.misconception, 'py.print-is-return')
  assert.equal(fit.status, 'suspected')
})
