import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { bank, gradeAnswer } from '../public/bank.mjs'

const python = await loadPyodide()
python.runPython(harness)
const runTask = python.globals.get('run_task')
const run = (code, tests = null) => JSON.parse(runTask(code, JSON.stringify(tests)))
const get = id => bank.find(task => task.id === id)
const passes = result => result.results?.every(row => row.ok) === true

test('Python explains one failed case and can inspect the same passing case on rerun', () => {
  const cases = [
    { fn: 'double', args: [5], want: 10, label: 'Five', category: 'result' },
    { fn: 'double', args: [-3], want: -6, label: 'Negative', category: 'result' }
  ]
  const mismatch = run('def double(value):\n    return value + 1', cases)
  assert.deepEqual(mismatch.caseDetail, { index: 0, input: 'double(5)', expected: '10', actual: '6' })
  assert.equal(mismatch.results.filter(row => !row.ok).length, 2)
  const rerun = JSON.parse(runTask('def double(value):\n    return value * 2', JSON.stringify([cases[0]]), true))
  assert.ok(passes(rerun))
  assert.equal(rerun.caseDetail.actual, '10')
  const mutation = run('def clear(values):\n    values.clear()\n    return 0', [{ fn: 'clear', args: [[5, 7]], want: 2, category: 'result', label: 'List' }])
  assert.equal(mutation.caseDetail.input, 'clear([5, 7])')
})

for (const task of bank) {
  test('reference: ' + task.id, () => {
    if (task.example) {
      assert.equal(run(task.example.code).output.trim(), task.example.output)
    } else if (task.accepted) {
      assert.ok(passes(gradeAnswer(task, task.solution)))
      assert.ok(!passes(gradeAnswer(task, 'impossible')))
      const proof = run(task.source)
      if (task.solution.endsWith('Error')) assert.equal(proof.category, task.solution)
      else assert.ok(passes(gradeAnswer(task, proof.output)), JSON.stringify(proof))
    } else {
      assert.ok(passes(run(task.solution, task.tests)), task.title)
      assert.ok(!passes(run(task.starter, task.tests)), 'starter must need learner work')
    }
  })
}

test('deterministic grading accepts alternatives and catches plausible errors', () => {
  const alternatives = [
    ['expressions-notebooks', 'notebooks = 4\nprice = 3\nfee = 2\nprint(sum([price] * notebooks) + fee)'],
    ['conditionals-garden', 'moisture = 30\nprint("wait" if moisture >= 30 else "water")'],
    ['loops-pages', 'print(sum(day * 3 for day in range(1, 6)))'],
    ['functions-inches', 'def inches(feet, extra):\n    return sum((extra, feet * 12))'],
    ['lists-odd', 'def odd_counts(counts):\n    result = []\n    for number in counts:\n        if number % 2:\n            result.append(number)\n    return result'],
    ['debugging-first-match', 'def has_green(colors):\n    for item in colors:\n        if item == "green":\n            return True\n    return False']
  ]
  for (const [id, source] of alternatives) assert.ok(passes(run(source, get(id).tests)), id)
  const wrong = [
    ['expressions-notebooks', 'print(14)', 'arithmetic'],
    ['conditionals-garden', 'print("wait")', 'branch'],
    ['loops-pages', 'print(sum(day * 3 for day in range(1, 5)))', 'accumulator'],
    ['functions-inches', 'def inches(feet, extra):\n    print(feet * 12 + extra)', 'return'],
    ['lists-endpoints', 'def endpoints(stops):\n    return [stops[0], stops[-1]]', 'IndexError'],
    ['debugging-quality', 'def accepted(readings):\n    return sum(1 for n in readings if n > 50)', 'boundary']
  ]
  for (const [id, source, category] of wrong) assert.ok(run(source, get(id).tests).results.some(row => !row.ok && row.category === category), id)
  assert.ok(passes(gradeAnswer(get('lists-trace-append'), '[ 7,4,  6, ]')))
})

test('runtime limits imports, files, and Python internals and trims output', () => {
  assert.equal(run('import math\nprint(math.sqrt(9))').output, '3.0\n')
  for (const module of ['os', 'js', 'socket', 'urllib', 'pyodide']) {
    assert.equal(run('import ' + module).category, 'ImportError')
  }
  assert.equal(run('open("file.txt")').category, 'NameError')
  assert.equal(run('print((1).__class__)').category, 'PermissionError')
  assert.equal(run('print(secret_key)').category, 'NameError')
  assert.equal(run('print(1 / 0)').category, 'ZeroDivisionError')
  assert.equal(run('print("a" * 100000)').output.length, 8017)
  assert.match(run('print("a" * 100000)').output, /\[Output trimmed\]$/)
})

