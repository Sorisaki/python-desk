import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { executeCpp } from '../runtime/cpp/engine.mjs'
import { debuggingStudies, extensions } from '../public/extensions.mjs'
import { pythonPractical } from '../public/python-practical.mjs'
import { cppPractical } from '../public/cpp-practical.mjs'
import { pythonCourse } from '../public/curriculum.mjs'
import { cppCourse } from '../public/cpp-curriculum.mjs'
import { pythonBridge, pythonBridgeUnit, cppBridge, cppBridgeUnit } from '../public/bridges.mjs'
import { makeCourse, lessonLink } from '../public/course.mjs'
import { createLearnStore, evaluateItem, evaluateQuiz } from '../public/learn-model.mjs'
import { DAY, recordGrade, schedule, summarize } from '../public/model.mjs'

async function pythonEngine() {
  const python = await loadPyodide()
  python.runPython(harness)
  const task = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(task(code, JSON.stringify(cases)))
}
const normalize = value => value.trim().replace(/\s+/g, ' ')
const reference = item => item.kind === 'choice' ? String(item.correct) : item.solution
const fixture = track => [track, track.chapters.flatMap(chapter => chapter.blocks)]

test('the additions follow their bridge and preserve original quiz identities and lesson links', () => {
  for (const [base, bridge, bridgeUnit, track] of [
    [pythonCourse, pythonBridge, pythonBridgeUnit, pythonPractical],
    [cppCourse, cppBridge, cppBridgeUnit, cppPractical]
  ]) {
    const updated = makeCourse([...base.chapters.map(chapter => ({ ...chapter, extension: extensions[chapter.id],
      study: debuggingStudies[chapter.id] })), bridge, ...track.chapters], [...base.units, bridgeUnit, track.unit])
    assert.equal(updated.chapters.length, 9)
    assert.deepEqual(updated.units.slice(-2), [bridgeUnit, track.unit])
    assert.equal(updated.findQuiz(track.unit.quiz.id + '@1'), track.unit.quiz)
    assert.equal(track.unit.quiz.items.length, 9)
    for (const quiz of base.quizzes) assert.equal(updated.findQuiz(quiz.id + '@1'), quiz)
    for (const chapter of base.chapters) {
      const after = updated.findChapter(chapter.id + '@1')
      assert.equal(after.blocks, chapter.blocks)
      assert.equal(after.extension, extensions[chapter.id])
      if (after.study) assert.ok(updated.objectiveFor(after.study.relatedObjective))
    }
    for (const chapter of track.chapters) {
      assert.equal(chapter.quiz.items.length, 5)
      assert.deepEqual(track.bank.filter(task => task.skill === chapter.id).map(task => task.kind),
        ['worked', 'guided', 'independent', 'delayed', 'delayed', 'delayed', 'transfer'])
      assert.deepEqual(new Set(chapter.quiz.items.map(item => item.objective)), new Set(chapter.blocks.map(block => block.id)))
    }
    assert.deepEqual(new Set(track.unit.quiz.items.map(item => item.objective)), new Set(track.chapters.flatMap(chapter => chapter.blocks.map(block => block.id))))
    for (const quiz of [...track.chapters.map(chapter => chapter.quiz), track.unit.quiz]) {
      for (const item of quiz.items) {
        const target = updated.objectiveFor(item.objective)
        assert.match(lessonLink(target.chapter, target.block), new RegExp(item.objective + '$'))
      }
    }
  }
})

test('new worked examples, checkpoints, Practice and quizzes match the bundled graders', { timeout: 150000 }, async () => {
  for (const [[track, blocks], execute, oldStudies] of [
    [fixture(pythonPractical), await pythonEngine(), [debuggingStudies.loops, debuggingStudies.lists]],
    [fixture(cppPractical), executeCpp, [debuggingStudies['cpp-functions'], debuggingStudies['cpp-vectors']]]
  ]) {
    for (const block of [...blocks, ...oldStudies]) {
      const sample = await execute(block.example.code, null, block.example.execution)
      assert.ok(!sample.error && !sample.infrastructure, `${block.id}: ${sample.error || sample.infrastructure}`)
      assert.equal(normalize(sample.output), normalize(block.example.observed), block.id)
      const item = block.checkpoint
      assert.equal((await evaluateItem(item, reference(item), execute)).ok, true, item.id)
      const wrong = item.kind === 'choice' ? String((item.correct + 1) % item.options.length) : item.kind === 'code' ? item.starter : 'different'
      assert.equal((await evaluateItem(item, wrong, execute)).ok, false, item.id + ' wrong answer')
    }
    for (const item of track.bank.filter(item => item.kind !== 'worked')) {
      assert.equal((await evaluateItem({ ...item, kind: 'code' }, item.solution, execute)).ok, true, item.id)
    }
    for (const form of [...track.chapters.map(chapter => chapter.quiz), track.unit.quiz]) {
      const answers = Object.fromEntries(form.items.map(item => [item.id, reference(item)]))
      const result = await evaluateQuiz(form, { answers }, execute)
      assert.equal(result.items.filter(item => item.ok).length, form.items.length, form.id)
    }
  }
})

test('practical graders accept independent alternatives and reject typical misconceptions', { timeout: 60000 }, async () => {
  const python = await pythonEngine()
  const transform = pythonPractical.bank.find(item => item.id === 'py-record-repairs')
  const pythonGrade = code => evaluateItem({ ...transform, kind: 'code' }, code, python)
  assert.ok((await pythonGrade('def repair_labels(rows):\n    result = []\n    for row in rows:\n        if row["faults"] >= 2:\n            result.append(row["label"].strip().casefold())\n    return result')).ok)
  assert.equal((await pythonGrade(transform.solution.replace('>= 2', '> 2'))).ok, false)
  const smallest = pythonPractical.bank.find(item => item.id === 'py-check-price')
  assert.equal((await evaluateItem({ ...smallest, kind: 'code' }, smallest.solution.replace('else None', 'else 0'), python)).ok, false)
  const mutation = cppPractical.bank.find(item => item.id === 'cpp-params-floor')
  const cppGrade = (item, code) => evaluateItem({ ...item, kind: 'code' }, code, executeCpp)
  assert.equal((await cppGrade(mutation, mutation.solution.replace('auto& row', 'auto row'))).ok, false)
  assert.ok((await cppGrade(mutation, mutation.solution.replace('if (row.priority < 4) row.priority = 4;', 'row.priority = std::max(4, row.priority);'))).ok)
  const ordering = cppPractical.bank.find(item => item.id === 'cpp-algo-dispatch')
  assert.equal((await cppGrade(ordering, ordering.solution.replace('return a.name < b.name', 'return false'))).ok, false)
  assert.ok((await cppGrade(ordering, ordering.solution.replace('std::sort', 'std::stable_sort'))).ok)
})

test('new lessons, quiz retakes and theme switches preserve existing Practice evidence', async () => {
  const memory = new Map()
  const prefix = 'python-desk.v1.'
  const storage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, String(value)), removeItem: key => memory.delete(key) }
  const old = { id: 'expressions-tickets', version: 1, variant: 'original', skill: 'expressions', kind: 'independent', difficulty: 'core' }
  const events = recordGrade([], old, 'old-session', 'old-pass', { results: [{ ok: true }] }, 0)
  const before = schedule(events, old.skill, DAY)
  memory.set(prefix + 'events', JSON.stringify(events))
  memory.set(prefix + 'draft.expressions-tickets@1@original', '{"code":"print(26)"}')
  const oldDraft = memory.get(prefix + 'draft.expressions-tickets@1@original')
  const progress = createLearnStore(storage, prefix)
  const chapter = pythonPractical.chapters[0]
  progress.visit(chapter, chapter.blocks[0])
  for (let i = 0; i < 2; i++) {
    const quiz = chapter.quiz
    const draft = progress.start(quiz)
    const answers = Object.fromEntries(quiz.items.map(item => [item.id, reference(item)]))
    const scored = await evaluateQuiz(quiz, { answers }, async (_code, tests) => ({ results: tests.map(() => ({ ok: true })) }))
    const saved = progress.save(quiz, draft.id, { answers })
    assert.equal(progress.complete(quiz, saved, scored).kind, i ? 'practice' : 'first')
  }
  let ready, change, sync
  const document = { documentElement: { dataset: {} }, activeElement: null,
    addEventListener: (name, cb) => { if (name === 'DOMContentLoaded') ready = cb },
    getElementById: () => control
  }
  const control = { value: '', addEventListener: (name, cb) => { if (name === 'change') change = cb } }
  const script = await readFile(new URL('../public/theme.js', import.meta.url), 'utf8')
  const boot = () => runInNewContext(script, { document, localStorage: storage, addEventListener: (_name, cb) => { sync = cb } })
  boot()
  assert.equal(document.documentElement.dataset.theme, 'system')
  ready()
  document.activeElement = control
  control.value = 'dark'
  change()
  assert.equal(document.documentElement.dataset.theme, 'dark')
  assert.equal(document.activeElement, control)
  boot()
  assert.equal(document.documentElement.dataset.theme, 'dark')
  ready()
  sync({ key: 'python-desk.presentation.theme', newValue: 'light' })
  assert.equal(control.value, 'light')
  assert.equal(memory.get(prefix + 'draft.expressions-tickets@1@original'), oldDraft)
  const later = JSON.parse(memory.get(prefix + 'events'))
  assert.deepEqual(summarize(later, old.skill, DAY), summarize(events, old.skill, DAY))
  assert.deepEqual(schedule(later, old.skill, DAY), before)
})
