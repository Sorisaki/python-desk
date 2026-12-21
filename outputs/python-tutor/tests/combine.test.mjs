import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { pythonCombine } from '../public/python-combine.mjs'
import { tracks } from '../public/tracks.mjs'
import { evaluateItem, evaluateQuiz } from '../public/learn-model.mjs'

test('record-combination unit follows Records and small functions and covers its objectives', () => {
  const { course, bank } = tracks.python
  const position = course.units.findIndex(unit => unit.id === 'python-combine-unit')
  assert.equal(course.units[position - 1].id, 'python-practical-unit')
  const objectives = new Set()
  for (const chapter of pythonCombine.chapters) {
    assert.equal(course.findChapter(chapter.id + '@1'), chapter)
    assert.equal(chapter.quiz.items.length, 5)
    const blocks = chapter.blocks.map(block => block.id)
    assert.deepEqual(new Set(chapter.quiz.items.map(item => item.objective)), new Set(blocks))
    for (const id of blocks) objectives.add(id)
    assert.deepEqual(bank.filter(task => task.skill === chapter.id && task.kind !== 'extra').map(task => task.kind),
      ['worked', 'guided', 'independent', 'delayed', 'delayed', 'delayed', 'transfer'])
  }
  assert.equal(pythonCombine.unit.quiz.items.length, 9)
  assert.deepEqual(new Set(pythonCombine.unit.quiz.items.map(item => item.objective)), objectives)
  assert.ok(pythonCombine.unit.quiz.items.some(item => item.kind === 'code'))
})

test('real Python verifies new examples, checkpoints, practice and quiz references and rejects pairing shortcuts', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const run = python.globals.get('run_task')
  const execute = (code, cases = null) => JSON.parse(run(code, JSON.stringify(cases)))
  const answer = item => item.kind === 'choice' ? String(item.correct) : item.solution
  for (const block of pythonCombine.chapters.flatMap(chapter => chapter.blocks)) {
    const { code, observed } = block.example
    assert.equal(execute(code).output.trim(), observed, block.id)
    assert.ok((await evaluateItem(block.checkpoint, answer(block.checkpoint), execute)).ok, block.id)
    assert.equal((await evaluateItem(block.checkpoint, 'wrong', execute)).ok, false, block.id)
  }
  for (const item of pythonCombine.bank.filter(task => task.kind !== 'worked')) {
    const grade = execute(item.solution, item.tests)
    assert.ok(grade.results?.every(row => row.ok), `${item.id}: ${JSON.stringify(grade)}`)
  }
  for (const form of [...pythonCombine.chapters.map(chapter => chapter.quiz), pythonCombine.unit.quiz]) {
    const answers = Object.fromEntries(form.items.map(item => [item.id, answer(item)]))
    const grade = await evaluateQuiz(form, { answers }, execute)
    assert.ok(grade.items.every(item => item.ok), form.id)
  }

  const assessment = pythonCombine.bank.find(task => task.id === 'py-combine-customer-totals')
  const integration = pythonCombine.unit.quiz.items.find(item => item.kind === 'code')
  for (const item of [assessment, integration]) {
    const name = item.tests[0].fn
    const alternative = `def ${name}(orders, refunds):
    totals = {}
    for side, entries in enumerate((orders, refunds)):
        for row in entries:
            values = totals.setdefault(row["customer"], [0, 0, 0])
            values[side] += row["cents"]
    for values in totals.values():
        values[2] = values[0] - values[1]
    return totals`
    const nested = `def ${name}(orders, refunds):
    totals = {}
    for order in orders:
        for refund in refunds:
            if order["customer"] == refund["customer"]:
                row = totals.setdefault(order["customer"], [0, 0, 0])
                row[0] += order["cents"]
                row[1] += refund["cents"]
                row[2] = row[0] - row[1]
    return totals`
    const hardcoded = `def ${name}(orders, refunds):\n    return ${JSON.stringify(item.tests[0].want)}`
    const grade = code => execute(code, item.tests).results.map(row => row.ok)
    assert.ok(grade(alternative).every(Boolean), `${name} alternative`)
    assert.equal(grade(nested)[0], false, `${name} nested pair fails on genuine many-to-many data`)
    assert.equal(grade(hardcoded)[0], true, `${name} hardcode matches only the worked fixture`)
    assert.ok(grade(hardcoded).slice(1).some(ok => !ok), `${name} hardcode fails other fixtures`)
  }
})
