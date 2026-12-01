import assert from 'node:assert/strict'
import test from 'node:test'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { findTask, gradeAnswer, tasksFor } from '../public/bank.mjs'
import { evaluateItem, evaluateQuiz } from '../public/learn-model.mjs'
import { isFresh, recordGrade } from '../public/model.mjs'
import { lessonStudy } from '../public/python-study.mjs'
import { tracks } from '../public/tracks.mjs'

const { course, bank } = tracks.python
const bundled = loadPyodide().then(python => {
  const version = python.runPython('import sys\nsys.version.split()[0]')
  assert.match(version, /^3\.14\./)
  python.runPython(harness)
  const run = python.globals.get('run_task')
  return { version, execute: (code, tests = null) => JSON.parse(run(code, JSON.stringify(tests))) }
})
const answer = item => item.kind === 'choice' ? String(item.correct) : item.solution
function checkRun(execute, code, expected, id) {
  const result = execute(code)
  if (/^\w+Error$/.test(expected ?? '')) {
    assert.equal(result.category, expected, id)
  } else {
    assert.ok(!result.error, id + ': ' + result.error)
    if (expected !== undefined) assert.equal(result.output.trimEnd(), expected, id)
  }
}

test('bundled Python checks the assembled examples and every assessment reference', async context => {
  const { execute, version } = await bundled
  const blocks = course.chapters.flatMap(chapter => [...chapter.blocks, chapter.extension, chapter.study].filter(Boolean))
  let lessonExamples = 0
  for (const { id, example, checkpoint } of blocks) {
    if (example.code) {
      checkRun(execute, example.code, example.observed ?? example.output, id)
      lessonExamples++
    }
    if (checkpoint.snippet) checkRun(execute, checkpoint.snippet, checkpoint.observedError ?? checkpoint.observed, checkpoint.id)
    const correct = await evaluateItem(checkpoint, answer(checkpoint) ?? 'Compare reasoning', execute)
    assert.ok(checkpoint.kind === 'explain' ? correct.selfReview : correct.ok, checkpoint.id)
  }

  for (const task of bank) {
    if (task.kind === 'worked' && task.example?.code) {
      const result = execute(task.example.code)
      assert.ok(!result.error, task.id + ': ' + result.error)
    } else if (task.accepted) {
      assert.equal(gradeAnswer(task, task.solution).results[0].ok, true, task.id)
    } else {
      const result = execute(task.solution, task.tests)
      assert.equal(result.results?.length, task.tests.length, task.id + ': ' + (result.error ?? 'incomplete result'))
      assert.ok(result.results.every(row => row.ok), task.id + ': ' + JSON.stringify(result.caseDetail))
    }
  }

  for (const quiz of course.quizzes) {
    for (const item of quiz.items) {
      if (item.snippet) checkRun(execute, item.snippet, item.observedError ?? item.observed, item.id)
    }
    const answers = Object.fromEntries(quiz.items.map(item => [item.id, answer(item)]))
    const result = await evaluateQuiz(quiz, { answers }, execute)
    assert.equal(result.items?.length, quiz.items.length, quiz.id)
    assert.ok(result.items.every(item => item.ok), quiz.id)
  }
  context.diagnostic(`CPython ${version}. ${lessonExamples} runnable lesson examples, ${blocks.length} checkpoints, ${bank.length} Practice records, and ${course.quizzes.length} quiz forms.`)
})

test('print-order version 2 checks both outcomes and keeps the old task address and evidence', async () => {
  const { execute } = await bundled
  const original = findTask('py-sort-print-jobs@1@original', bank)
  const current = findTask('py-sort-print-jobs@2@original', bank)
  assert.equal(tasksFor(current.skill, 'independent', bank)[0], current)
  const alternate = `def print_order(jobs):
    return [label for priority, label in sorted(jobs, key=lambda job: job[0])]`
  const mutating = `def print_order(jobs):
    jobs.sort(key=lambda job: job[0])
    return [job[1] for job in jobs]`
  const nestedMutation = `def print_order(jobs):
    result = [label for priority, label in sorted(jobs, key=lambda job: job[0])]
    if jobs:
        jobs[0][1] = "changed"
    return result`
  const typeMutation = nestedMutation.replace('jobs[0][1] = "changed"', 'jobs[0][0] = float(jobs[0][0])')
  const oldGrade = execute(mutating, original.tests)
  assert.ok(oldGrade.results.every(row => row.ok))
  for (const code of [current.solution, alternate]) {
    assert.ok(execute(code, current.tests).results.every(row => row.ok))
  }
  for (const code of [mutating, nestedMutation, typeMutation]) {
    const failure = execute(code, current.tests)
    assert.equal(failure.results[0].category, 'mutation')
    assert.equal(failure.caseDetail.inputChanged, true)
    assert.match(failure.caseDetail.actual, /Input after the call:/)
  }
  const history = recordGrade([], original, 'historical', 'v1-grade', oldGrade, Date.UTC(2030, 0, 1))
  assert.equal(isFresh(history, current), false)
})

test('the unscored division comparison and unchanged quiz forms give specific feedback', async () => {
  const { execute } = await bundled
  const block = course.objectiveFor('py-test-compose').block
  assert.equal(execute(block.example.code).output.trimEnd(), '6.5 0')
  assert.equal(execute(block.example.code.replace(' / ', ' // ')).output.trimEnd(), '6 0')
  const { history } = lessonStudy[block.id]
  assert.match(history.url, /^https:\/\/peps\.python\.org\/pep-0238\//)
  assert.match(history.prediction.answer, /9\.5/)
  const quiz = course.findQuiz('python-practical-quiz@1')
  const item = quiz.items.find(item => item.id === 'q-py-unit-zero')
  assert.ok((await evaluateItem(item, '1', execute)).ok)
  const miss = await evaluateItem(item, '0', execute)
  assert.equal(miss.ok, false)
  assert.match(miss.detail, /divisor.*3/)
})
