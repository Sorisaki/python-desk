import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { isUnfinishedDraft } from '../public/model.mjs'
import { createLearnStore } from '../public/learn-model.mjs'
import { pythonCourse } from '../public/curriculum.mjs'
import { sqlTrack } from '../public/pilots.mjs'
import { createSqlEngine } from '../runtime/sql/engine.mjs'

test('practice resumes edited work and excludes untouched, graded, skipped and recovered submissions', () => {
  const task = { id: 'task', variant: 'original', starter: 'print()' }
  const blank = { code: task.starter, answer: '', why: '' }
  const edit = { ...blank, code: 'print(10)' }
  assert.equal(isUnfinishedDraft([], task, blank), false)
  assert.equal(isUnfinishedDraft([], task, { ...blank, code: 'print()\n' }), false)
  assert.equal(isUnfinishedDraft([], task, edit), true)
  assert.equal(isUnfinishedDraft([], task, { ...edit, lastSubmission: edit }), false)
  assert.equal(isUnfinishedDraft([], task, { ...edit, lastSubmission: blank }), true)
  assert.equal(isUnfinishedDraft([], task, { ...edit, dismissed: true }), false)
  assert.equal(isUnfinishedDraft([], { ...task, kind: 'worked' }, { ...blank, why: 'My reasoning', reasoning: true }), false)
  const recovered = { ...edit, pending: { ...edit, id: 'saved' } }
  assert.equal(isUnfinishedDraft([], task, recovered), true)
  assert.equal(isUnfinishedDraft([{ id: 'saved', type: 'grade' }], task, recovered), false)
  const skipped = [{ exercise: task.id, variant: task.variant, type: 'skip' }]
  assert.equal(isUnfinishedDraft(skipped, task, edit), false)
  assert.equal(isUnfinishedDraft(skipped, task, { ...edit, editedAt: 10 }), true)
  assert.equal(isUnfinishedDraft([], { ...task, refs: ['A1'] }, { ...blank, answer: '{"claim":"  "}' }), false)
})

test('a saved quiz resumes at its exact question and completed quiz drafts disappear', () => {
  const [quiz, other] = pythonCourse.quizzes
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
  let id = 0
  let tick = 0
  const desk = createLearnStore(storage, 'test.', { uuid: () => String(++id), now: () => new Date(tick++) })
  const draft = desk.start(quiz)
  desk.start(other)
  assert.equal(desk.resumableQuiz([quiz, other]), undefined)
  const answers = Object.fromEntries(quiz.items.map(item => [item.id, 'saved']))
  desk.save(quiz, draft.id, { paused: true, position: 2, answers })
  const afterReload = createLearnStore(storage, 'test.')
  assert.equal(afterReload.resumableQuiz([quiz, other]).draft.position, 2)
  const submitted = afterReload.quizDraft(quiz)
  assert.ok(afterReload.complete(quiz, submitted, { items: quiz.items.map(({ id, version, objective }) => ({ id, version, objective, ok: true })) }))
  assert.equal(afterReload.resumableQuiz([quiz, other]), undefined)
})

test('SQL reports row, duplicate and ordering differences without showing a withheld fixture', async () => {
  const wasmBinary = await readFile(new URL('../runtime/sql/sql-wasm-browser.wasm', import.meta.url))
  const run = await createSqlEngine({ wasmBinary })
  const [totals, , transfer] = sqlTrack.bank
  const missing = run(totals.solution.replace('LEFT JOIN', 'INNER JOIN'), totals.tests, totals.execution)
  assert.match(missing.caseDetail.summary, /missing/)
  assert.match(missing.caseDetail.actual, /^0 ×/)
  const extra = run(`SELECT * FROM (${totals.solution}) UNION ALL SELECT 'Zara',0`, totals.tests, totals.execution)
  assert.match(extra.caseDetail.summary, /unexpected row/)
  assert.match(extra.caseDetail.actual, /1 × \["Zara",0\]/)
  const duplicates = run(transfer.solution.replace('SELECT', 'SELECT DISTINCT'), transfer.tests, transfer.execution)
  assert.match(duplicates.caseDetail.summary, /wrong number/)
  assert.match(duplicates.caseDetail.expected, /^2 ×/)
  assert.match(duplicates.caseDetail.actual, /^1 ×/)
  const order = run(totals.solution + ' DESC', totals.tests, totals.execution)
  assert.match(order.caseDetail.summary, /out of order/)
  const oneCase = totals.tests[order.caseDetail.index]
  assert.ok(run(totals.solution, [oneCase], { ...totals.execution, feedbackRun: true }).results.every(row => row.ok))
  const hidden = run(totals.solution + ' DESC', [totals.tests.at(-1)], totals.execution)
  assert.equal(hidden.caseDetail, undefined)
  assert.match(hidden.results[0].detail, /out of order/)
})
