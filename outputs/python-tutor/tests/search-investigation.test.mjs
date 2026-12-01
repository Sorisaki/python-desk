import assert from 'node:assert/strict'
import test from 'node:test'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { searchInvestigation, searchWitnessCode } from '../public/python-algorithms.mjs'
import { tracks } from '../public/tracks.mjs'

const bundled = loadPyodide().then(python => {
  python.runPython(harness)
  const run = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(run(code, JSON.stringify(cases)))
})

test('every displayed bound agrees with Python and proves the marked regions', async () => {
  const run = await bundled
  const { code, trace } = searchInvestigation
  const { output, error } = run(code + `
point, probes = boundary([${trace.values}], ${trace.limit})
for low, high, mid in probes:
    print(low, high, mid)
print(point, point)`)
  assert.equal(error, undefined)
  const frames = trace.steps.map(step => [...step.bounds, ...(step.probe === undefined ? [] : [step.probe])])
  assert.deepEqual(output.trim().split('\n').map(line => line.split(' ').map(Number)), frames)
  assert.ok(trace.steps.some(step => step.ask))
  for (const [i, [lo, hi]] of frames.entries()) {
    assert.ok(trace.values.slice(0, lo).every(value => value < trace.limit))
    assert.ok(trace.values.slice(hi).every(value => value >= trace.limit))
    if (i) assert.ok(hi - lo < frames[i - 1][1] - frames[i - 1][0])
  }
})

test('comparison output reports actual result indexes and probes for duplicates, a gap, a miss and empty input', async () => {
  const run = await bundled
  const result = run(searchInvestigation.comparison)
  assert.equal(result.error, undefined)
  assert.equal(result.output.trim(), `Duplicates exact: 2 | first by scan: 1 | first by narrowing: 1 | insertion: 1
  Probes · exact: 1 | first by narrowing: 3 | first by scan: 2
Between values exact: -1 | first by scan: 4 | first by narrowing: 4 | insertion: 4
  Probes · exact: 3 | first by narrowing: 3 | first by scan: 5
Above all values exact: -1 | first by scan: -1 | first by narrowing: -1 | insertion: 5
  Probes · exact: 2 | first by narrowing: 2 | first by scan: 5
Empty exact: -1 | first by scan: -1 | first by narrowing: -1 | insertion: 0
  Probes · exact: 0 | first by narrowing: 0 | first by scan: 0
Unordered arrival log · first qualifying arrival: 1 | scan probes: 2`)
})

test('learner witnesses expose an early return and the existing delayed exercise keeps its output contract', async () => {
  const run = await bundled
  assert.equal(searchWitnessCode('4, 1', '4'), null)
  assert.equal(searchWitnessCode('1, 4, nope', '4'), null)
  assert.equal(searchWitnessCode('1, 4', ''), null)
  assert.match(run(searchWitnessCode('1, 4, 4, 9', '4')).output, /index: 1\nStop-early version: 2\nThis input exposes the bug/)
  assert.match(run(searchWitnessCode('4', '4')).output, /Both versions agree/)
  const task = tracks.python.bank.find(item => item.id === searchInvestigation.practice)
  const original = run(task.solution, task.tests)
  assert.ok(original.results.every(item => item.ok))
  const alternate = `def first_setting(values, limit):
    for i, value in enumerate(values):
        if value >= limit:
            return i
    return -1`
  assert.ok(run(alternate, task.tests).results.every(item => item.ok))
  const wrong = alternate.replace('value >= limit', 'value == limit')
  assert.ok(run(wrong, task.tests).results.some(item => item.label === 'Interior gap' && !item.ok))
})
