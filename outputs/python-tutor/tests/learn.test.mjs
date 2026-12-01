import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { bank, taskKey, tasksFor } from '../public/bank.mjs'
import { recordGrade, summarize, schedule, recommend, DAY } from '../public/model.mjs'
import { chapters, quizzes, units, contentKey, objectiveFor, lessonLink } from '../public/curriculum.mjs'
import { createLearnStore, evaluateItem, evaluateQuiz, objectiveEvidence } from '../public/learn-model.mjs'
import { studyPaths } from '../public/python-study.mjs'
import { tracks } from '../public/tracks.mjs'

const python = await loadPyodide()
python.runPython(harness)
const runTask = python.globals.get('run_task')
const run = (code, tests = null) => JSON.parse(runTask(code, JSON.stringify(tests)))

const questions = quizzes.flatMap(quiz => quiz.items)
const blocks = chapters.flatMap(chapter => chapter.blocks)
const checkpoints = blocks.map(block => block.checkpoint)
const answer = item => item.kind === 'choice' ? String(item.correct) : item.solution
const wrong = item => item.kind === 'choice' ? String((item.correct + 1) % item.options.length) : '999'
const fund = units[0].quiz
const chapterQuiz = chapters[0].quiz

test('curriculum covers six chapters, all objectives, and two complementary units with fresh questions', () => {
  assert.equal(chapters.length, 6)
  assert.equal(units.length, 2)
  assert.equal(quizzes.length, 8)
  assert.equal(questions.length, 48)
  assert.deepEqual(chapters.map(chapter => chapter.blocks.length), [3, 3, 3, 3, 4, 3])
  assert.deepEqual(units.map(unit => unit.members), [
    ['expressions', 'conditionals', 'loops'], ['functions', 'lists', 'debugging']
  ])
  const allContent = [...chapters, ...units, ...quizzes, ...questions, ...blocks, ...checkpoints]
  assert.equal(new Set(allContent.map(contentKey)).size, allContent.length)
  for (const chapter of chapters) {
    assert.equal(chapter.quiz.items.length, 5)
    assert.ok(chapter.blocks.some(block => block.checkpoint.kind === 'explain'))
    assert.ok(bank.some(task => task.id === chapter.practice && task.skill === chapter.id))
    for (const block of chapter.blocks) {
      const independentId = studyPaths[block.id]?.[1]
      assert.ok(chapter.quiz.items.some(item => item.objective === block.id) || tracks.python.bank.some(task =>
        task.id === independentId && task.objective === block.id && task.kind === 'independent'), block.id)
      assert.equal(block.checkpoint.objective, block.id)
      assert.ok(block.prose.length >= 2)
    }
  }
  for (const unit of units) {
    assert.equal(unit.quiz.items.length, 9)
    const covered = unit.quiz.items.map(item => objectiveFor(item.objective).chapter.id)
    for (const member of unit.members) assert.ok(covered.filter(chapter => chapter === member).length >= 2)
  }
  assert.ok(units[1].quiz.items.some(item => item.objective === 'conditionals-boundary'))
  assert.ok(units[0].quiz.items.some(item => item.id === 'u1-print-room' && item.kind === 'code'))
  assert.ok(units[1].quiz.items.some(item => item.id === 'u2-debug-feed' && item.kind === 'code'))
  const snippets = questions.map(item => item.snippet).filter(Boolean)
  const oldSnippets = new Set(bank.flatMap(task => [task.source, task.starter, task.example?.code]).filter(Boolean))
  assert.equal(new Set(snippets).size, snippets.length)
  assert.ok(snippets.every(snippet => !oldSnippets.has(snippet)))
  for (const quiz of quizzes) assert.ok(quiz.items.some(item => item.kind === 'code'))
})

test('the shared-list checkpoint distinguishes copying, rebinding both names, and skipping a rebinding', async () => {
  const { checkpoint } = objectiveFor('lists-shared-state').block
  const misconceptions = ['2 1 3', '3 1 1', '3 3 3']
  const results = await Promise.all(misconceptions.map(answer => evaluateItem(checkpoint, answer, run)))
  assert.ok(results.every(({ ok, detail }) => !ok && detail))
  assert.equal(new Set(results.map(({ detail }) => detail)).size, misconceptions.length)
  assert.equal((await evaluateItem(checkpoint, '3 1 3', run)).ok, true)
})

test('all runnable examples, checkpoint references, and quiz answers match the actual grader', async () => {
  for (const block of blocks) {
    const observed = run(block.example.code)
    assert.equal(observed.category ?? observed.output.trim(), block.example.output, block.id)
  }
  for (const item of [...checkpoints, ...questions]) {
    if (item.kind === 'explain') {
      assert.ok((await evaluateItem(item, 'My reasoning', run)).selfReview)
      continue
    }
    const result = await evaluateItem(item, answer(item), run)
    assert.equal(result.ok, true, item.id + ' ' + JSON.stringify(result))
    if (item.kind === 'code') {
      const incomplete = await evaluateItem(item, item.starter, run)
      assert.equal(incomplete.ok, false, item.id)
    } else {
      assert.equal((await evaluateItem(item, wrong(item), run)).ok, false, item.id)
    }
    if (item.snippet) {
      const observed = run(item.snippet)
      assert.equal(observed.category ?? observed.output.trim(), item.observedError ?? item.observed, item.id)
      if (item.kind === 'choice' && item.observedError) assert.equal(item.options[item.correct], observed.category)
    }
    const objective = objectiveFor(item.objective)
    assert.ok(objective && lessonLink(objective.chapter, objective.block).includes('/' + item.objective))
  }
})

test('coding items accept independently written alternatives', async () => {
  const alternatives = {
    'cp-expr-update': 'balance = 18\nsent = 5\nbalance -= sent\nprint(balance)',
    'q-expr-conserve': 'loaded = 12\ngained = 5\ndrained = 4\nprint(gained + (loaded - drained))',
    'cp-cond-logic': 'signed = True\nverified = False\nmanager = True\nif not signed or not (verified or manager):\n    print("hold")\nelse:\n    print("send")',
    'q-cond-rehearsal': 'seats = 20\nprint("quiet" if seats < 10 else "busy" if seats < 20 else "full")',
    'cp-loop-filter': 'start = 1\nstop = 8\nprint(sum(1 for n in range(start, stop) if n % 2 == 0))',
    'q-loops-inspection': 'first = 2\nend = 10\nprint(sum(n for n in range(first, end) if n % 3 == 0))',
    'cp-fn-guard': 'def remaining(total, used):\n    return max(0, total - used)',
    'q-fn-pass': 'def reading_credit(pages, cap):\n    return min(pages, cap)',
    'cp-lists-empty': 'def first_or_zero(values):\n    return values[0] if values else 0',
    'q-lists-transform': 'def adjusted(values):\n    return [n * 2 for n in values if n > 0]',
    'cp-debug-return': 'def has_negative(values):\n    return any(n < 0 for n in values)',
    'q-debug-mutate': 'def upper_counts(values):\n    return sum(n >= 5 for n in values)',
    'u1-print-room': 'start = 2\nend = 6\nprint(sum(4 if deck % 2 == 0 else 1 for deck in range(start, end)))',
    'u2-make-queue': 'def wait_slots(minutes):\n    return [n + 1 for n in minutes if n > 0]',
    'u2-debug-feed': 'def total_before_stop(values):\n    end = values.index(0) if 0 in values else len(values)\n    return sum(n for n in values[:end] if n > 0)'
  }
  const coding = [...questions, ...checkpoints].filter(item => item.kind === 'code')
  assert.equal(Object.keys(alternatives).length, coding.length)
  for (const item of coding) assert.equal((await evaluateItem(item, alternatives[item.id], run)).ok, true, item.id)
})

const prefix = 'python-desk.v1.'
const now = new Date('2026-11-22T10:00:00.000Z')
function fixture() {
  const values = new Map()
  const storage = {
    get length() { return values.size }, key: index => [...values.keys()][index] ?? null,
    getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key)
  }
  let id = 0
  return { storage, open: () => createLearnStore(storage, prefix, { now: () => now, uuid: () => 'learn-test-' + ++id }) }
}
function fill(store, quiz, misses = []) {
  const draft = store.start(quiz)
  const answers = Object.fromEntries(quiz.items.map((item, index) => [item.id, misses.includes(index) ? wrong(item) : answer(item)]))
  return store.save(quiz, draft.id, { position: quiz.items.length - 1, answers })
}

test('4/5 and 7/9 fixtures keep one first result each and preserve old independent evidence after retake', async () => {
  const { storage, open } = fixture()
  let store = open()
  const [independent] = tasksFor('expressions', 'independent')
  const events = recordGrade([], independent, 'old-session', 'old-result', { results: [{ ok: true }] }, new Date(+now - DAY))
  const oldDraftKey = prefix + 'draft.' + taskKey(independent)
  const oldDraft = JSON.stringify({ code: 'print(26)', session: 'old-session' })
  storage.setItem(prefix + 'events', JSON.stringify(events))
  storage.setItem(oldDraftKey, oldDraft)
  const oldReport = summarize(events, 'expressions', now)
  const oldReview = schedule(events, 'expressions', now)
  for (const [quiz, misses, score] of [[chapterQuiz, [2], 4], [fund, [1, 5], 7]]) {
    const draft = fill(store, quiz, misses)
    const grading = await evaluateQuiz(quiz, draft, run)
    const finished = store.complete(quiz, draft, grading)
    assert.equal(finished.score, score)
    assert.equal(finished.kind, 'first')
    assert.equal(objectiveEvidence(finished.items).reduce((sum, row) => sum + row.total, 0), quiz.items.length)
    store = open()
    assert.equal(store.complete(quiz, draft, grading).id, finished.id)
    assert.equal(store.quizResults(quiz).length, 1)
    assert.equal(store.quizDraft(quiz), null)
  }
  const draft = fill(store, chapterQuiz)
  const practice = store.complete(chapterQuiz, draft, await evaluateQuiz(chapterQuiz, draft, run))
  assert.equal(practice.kind, 'practice')
  assert.equal(practice.score, 5)
  assert.deepEqual(store.quizResults(chapterQuiz).map(result => result.score), [4, 5])
  const exported = JSON.parse(JSON.stringify(store.exportData()))
  assert.deepEqual(exported.quizResults.map(result => [result.score, result.total, result.kind]), [
    [4, 5, 'first'], [7, 9, 'first'], [5, 5, 'practice']
  ])
  assert.deepEqual(exported.quizDrafts, {})
  const older = JSON.parse(storage.getItem(prefix + 'events'))
  assert.deepEqual(older, events)
  assert.equal(storage.getItem(oldDraftKey), oldDraft)
  assert.deepEqual(summarize(older, 'expressions', now), oldReport)
  assert.deepEqual(schedule(older, 'expressions', now), oldReview)
  assert.equal(recommend(older, now).task.kind, 'delayed')
})

test('an infrastructure failure, a duplicate, and a stale concurrent snapshot never add a result', async () => {
  const { open, storage } = fixture()
  const store = open()
  const draft = fill(store, fund)
  const failure = await evaluateQuiz(fund, draft, async () => ({ infrastructure: 'Runner unavailable' }))
  assert.match(failure.infrastructure, /Runner unavailable/)
  assert.equal(store.complete(fund, draft, failure), null)
  assert.deepEqual(open().quizDraft(fund), draft)
  assert.deepEqual(store.results(), [])
  const grading = await evaluateQuiz(fund, draft, run)
  const edited = store.save(fund, draft.id, { answers: { ...draft.answers, [fund.items[0].id]: '25' } })
  assert.equal(store.complete(fund, draft, grading), null)
  const completed = store.complete(fund, edited, await evaluateQuiz(fund, edited, run))
  const interruptedKey = prefix + 'learn.quiz-draft.' + contentKey(fund)
  storage.setItem(interruptedKey, JSON.stringify(edited))
  assert.equal(open().complete(fund, edited, grading).id, completed.id)
  assert.equal(open().results().length, 1)
  assert.equal(open().quizDraft(fund), null)
  assert.deepEqual(open().exportData().quizDrafts, {})
  assert.notEqual(open().start(fund).id, completed.id)
})

test('lesson resume and export preserve checkpoint responses, skips, answers, and separate records', () => {
  const { open, storage } = fixture()
  let store = open()
  const chapter = chapters[0]
  const [first, second] = chapter.blocks
  store.visit(chapter, first)
  store.saveCheckpoint(first.checkpoint, '6')
  store.checkpoint(first.checkpoint, 'response', { ok: true })
  store.visit(chapter, second)
  store.checkpoint(second.checkpoint, 'skip')
  fill(store, chapter.quiz)
  store = open()
  const exported = store.exportData()
  assert.equal(exported.progress.chapters[contentKey(chapter)], second.id)
  assert.deepEqual(exported.checkpoints.map(item => item.action), ['response', 'skip'])
  assert.equal(exported.checkpointDrafts[contentKey(first.checkpoint)], '6')
  assert.equal(exported.quizDrafts[contentKey(chapter.quiz)].position, 4)
  assert.equal(exported.quizResults.length, 0)
  const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index))
  for (const key of keys.filter(key => key.startsWith(prefix))) storage.removeItem(key)
  assert.deepEqual(open().exportData(), {
    progress: { last: null, chapters: {} }, checkpoints: [], quizResults: [], checkpointDrafts: {}, quizDrafts: {}
  })
})

