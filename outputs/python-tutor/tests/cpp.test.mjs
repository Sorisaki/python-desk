import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { cppBank, cppSkills, cppProgram } from '../public/cpp-bank.mjs'
import { cppCourse } from '../public/cpp-curriculum.mjs'
import { pythonCourse } from '../public/curriculum.mjs'
import { bank as pythonBank, gradeAnswer, skills as pythonSkills, taskKey } from '../public/bank.mjs'
import { DEFAULTS, DAY, recommend, record, recordGrade, schedule, summarize, isFresh } from '../public/model.mjs'
import { createLearnStore, evaluateItem, evaluateQuiz, objectiveEvidence } from '../public/learn-model.mjs'
import { buildCpp, executeCpp } from '../runtime/cpp/engine.mjs'
import { cppMotionComparison } from '../public/physics-model-notes.mjs'

const sameOutput = output => output.trim().replace(/\s+/g, ' ')

test('the C++ Physics comparison preserves a fractional negative velocity after casting', async () => {
  const result = await executeCpp(cppMotionComparison.code)
  assert.equal(result.error, '')
  assert.equal(sameOutput(result.output), cppMotionComparison.observed)
  const truncated = await executeCpp(cppMotionComparison.code.replace('static_cast<double>(elapsed_s)', 'elapsed_s'))
  assert.equal(sameOutput(truncated.output), '-2 -2')
})
const key = item => item.id + '@' + item.version
const answer = item => item.kind === 'choice' ? String(item.correct) : item.solution
const date = Date.UTC(2026, 10, 22)
const check = cppBank.find(task => task.id === 'cpp-values-rolls')
const guided = cppBank.find(task => task.id === 'cpp-values-crates')

test('C++ reports standard input, expected output and actual output for a failed case', async () => {
  const source = '#include <iostream>\nint main() { int x; std::cin >> x; std::cout << x + 1; }'
  const cases = [{ input: '7', want: '14', label: 'Double seven', category: 'output' }]
  const mismatch = await executeCpp(source, cases)
  assert.equal(mismatch.results[0].ok, false)
  assert.deepEqual(mismatch.caseDetail, { index: 0, input: '7', expected: '14', actual: '8' })
  const rerun = await executeCpp(source.replace('x + 1', 'x * 2'), cases, { feedbackRun: true })
  assert.equal(rerun.results[0].ok, true)
  assert.equal(rerun.caseDetail.actual, '14')
})

test('C++ has six ordered chapters and full practice, checkpoint, and quiz coverage', () => {
  assert.equal(cppBank.length, 48)
  assert.equal(cppCourse.chapters.length, 6)
  assert.equal(cppCourse.units.length, 2)
  assert.equal(cppCourse.quizzes.length, 8)
  assert.equal(cppCourse.quizzes.flatMap(quiz => quiz.items).length, 48)
  assert.ok(cppBank.every(task => !pythonBank.some(other => taskKey(other) === taskKey(task))))
  const introduced = new Set()
  const practiceMix = ['worked', 'guided', 'independent', 'independent', 'delayed', 'delayed', 'delayed', 'transfer']
  for (const skill of cppSkills) {
    assert.ok(skill.requires.every(id => introduced.has(id)))
    introduced.add(skill.id)
    assert.deepEqual(cppBank.filter(task => task.skill === skill.id).map(task => task.kind), practiceMix)
  }
  for (const chapter of cppCourse.chapters) {
    assert.equal(chapter.blocks.length, 3)
    assert.ok(chapter.blocks.some(block => block.checkpoint.kind === 'explain'))
    assert.ok(chapter.blocks.every(block => chapter.quiz.items.some(item => item.objective === block.id)))
    assert.equal(chapter.quiz.items.length, 5)
    assert.ok(chapter.quiz.items.some(item => item.kind === 'code'))
    assert.ok(cppBank.some(task => task.id === chapter.practice))
  }
  for (const unit of cppCourse.units) {
    assert.equal(unit.quiz.items.length, 9)
    const objectives = unit.quiz.items.map(item => cppCourse.objectiveFor(item.objective).chapter.id)
    assert.ok(unit.members.every(id => objectives.includes(id)))
    assert.ok(unit.quiz.items.some(item => item.kind === 'code'))
  }
  assert.ok(cppCourse.units[1].quiz.items.some(item => item.objective === 'cpp-branches-compare'))
  const quizItems = cppCourse.quizzes.flatMap(quiz => quiz.items)
  const blocks = cppCourse.chapters.flatMap(chapter => chapter.blocks)
  const content = [...cppCourse.units, ...cppCourse.chapters, ...cppCourse.quizzes, ...quizItems, ...blocks, ...blocks.map(block => block.checkpoint)]
  assert.equal(new Set(content.map(key)).size, content.length)
  const snippets = new Set(cppBank.map(task => task.source).filter(Boolean))
  assert.ok(quizItems.every(item => !snippets.has(item.snippet)))
})

test('real Clang and WASI verify every C++ reference, example, and quiz rubric', { timeout: 120000 }, async () => {
  for (const task of cppBank) {
    if (task.kind === 'worked') {
      const result = await executeCpp(task.example.code)
      if (task.skill === 'cpp-debug') assert.equal(result.category, 'compile')
      else assert.ok(result.output && !result.error, task.id)
    } else if (task.accepted) {
      const result = await executeCpp(task.source)
      if (task.category === 'compile') {
        assert.equal(result.category, 'compile')
        assert.ok(result.error.includes(task.solution))
      } else {
        assert.equal(sameOutput(result.output), task.solution, task.id)
      }
      assert.ok(gradeAnswer(task, task.solution).results[0].ok)
    } else {
      const result = await executeCpp(task.solution, task.tests, task.execution)
      assert.ok(result.results?.every(row => row.ok), task.id + ' ' + JSON.stringify(result))
      const wrong = await executeCpp(task.starter, task.tests, task.execution)
      assert.ok(wrong.category === 'compile' || wrong.results?.some(row => !row.ok), task.id + ' accepts unfinished starter')
    }
  }
  const chapters = cppCourse.chapters.flatMap(chapter => chapter.blocks)
  const questions = [...chapters.map(block => block.checkpoint), ...cppCourse.quizzes.flatMap(quiz => quiz.items)]
  for (const block of chapters) {
    const result = await executeCpp(block.example.code, null, block.example.execution)
    assert.equal(result.category ?? sameOutput(result.output), sameOutput(block.example.observed), block.id)
  }
  for (const item of questions) {
    if (item.kind === 'explain') {
      assert.ok((await evaluateItem(item, 'Explanation', executeCpp)).selfReview)
      continue
    }
    const result = await evaluateItem(item, answer(item), executeCpp)
    assert.equal(result.ok, true, item.id + ' ' + JSON.stringify(result))
    const wrong = item.kind === 'code' ? item.starter : item.kind === 'choice' ? String((item.correct + 1) % item.options.length) : '999999'
    assert.equal((await evaluateItem(item, wrong, executeCpp)).ok, false, item.id)
    if (item.snippet) {
      const observed = await executeCpp(item.snippet)
      assert.equal(observed.category ?? sameOutput(observed.output), item.observed ?? item.solution, item.id)
    }
  }
})

test('alternative programs, compiler diagnostics, output cap, and runtime isolation', { timeout: 30000 }, async () => {
  const alt = cppProgram('int crates{}, each{}, loose{};\nstd::cin >> crates >> each >> loose;\nint total = loose;\nfor (int i = 0; i < crates; ++i) { total += each; }\nstd::cout << total;')
  assert.ok((await executeCpp(alt, guided.tests, guided.execution)).results.every(row => row.ok))
  const altQuiz = cppCourse.findQuiz('cpp-functions-quiz').items.find(item => item.id === 'q-cpp-cap')
  const altCode = '#include <algorithm>\nint credit(int minutes, int cap) { return std::min(minutes, cap); }'
  assert.ok((await evaluateItem(altQuiz, altCode, executeCpp)).ok)
  const syntax = await executeCpp(cppProgram('std::cout << broken;'))
  assert.equal(syntax.category, 'compile')
  assert.match(syntax.error, /your_code.cpp.*error:.*broken/)
  const output = await executeCpp(cppProgram('for (int i = 0; i < 9000; ++i) { std::cout << "x"; }'))
  assert.equal(output.cut, true)
  assert.match(output.output, /\[Output limit reached\]$/)
  const hostFile = new URL('../README.md', import.meta.url)
  assert.ok((await readFile(hostFile, 'utf8')).includes('Python Desk'))
  const path = decodeURIComponent(hostFile.pathname).replace(/^\/(?=[A-Za-z]:)/, '')
  const tryInclude = await buildCpp('#include ' + JSON.stringify(path) + '\nint main() {}')
  assert.equal(tryInclude.category, 'compile')
  assert.match(tryInclude.error, /file not found/)
  const read = cppProgram('std::ifstream stream(' + JSON.stringify(path) + ');\nstd::cout << stream.is_open() << " " << (std::getenv("PATH") == nullptr);', ['fstream', 'cstdlib'])
  const ran = await executeCpp(read)
  assert.equal(sameOutput(ran.output), '0 1')
  const build = await buildCpp(cppProgram('std::cout << "sandbox";'))
  assert.ok(WebAssembly.Module.imports(build.module).every(entry => entry.module === 'wasi_snapshot_preview1'))
})

test('C++ practice maintains its own freshness, first pass, delayed schedule, and retakes', async () => {
  const result = await executeCpp(check.solution, check.tests, check.execution)
  assert.ok(result.results.every(row => row.ok))
  let events = recordGrade([], check, 'cpp', 'check-1', result, date)
  assert.equal(isFresh(events, check), false)
  assert.equal(recordGrade(events, check, 'cpp', 'check-1', result, date), events)
  const due = schedule(events, check.skill, date + DAY, DEFAULTS, cppBank)
  assert.ok(due.ready)
  assert.equal(due.due, date + DAY)
  assert.equal(recommend(events, date + DAY, DEFAULTS, cppBank, cppSkills).task.id, due.task.id)
  assert.notEqual(recommend(events, date + DAY, DEFAULTS, pythonBank, pythonSkills).task.skill, check.skill)
  events = record(events, guided, 'cpp', { type: 'hint', level: 1 }, date + 5)
  events = recordGrade(events, guided, 'cpp', 'guided-1', { results: [{ ok: true }] }, date + 6)
  events = recordGrade(events, check, 'cpp', 'retry-1', result, date + 7)
  assert.deepEqual(summarize(events, check.skill, date + DAY).independent, { passes: 1, attempts: 1 })
  assert.deepEqual(summarize(events, check.skill, date + DAY).guided, { passes: 1, attempts: 1 })
})

test('C++ quiz attempts and failure recovery are separate from existing Python progress', async () => {
  const values = new Map()
  const storage = {
    get length() { return values.size }, key: index => [...values.keys()][index],
    getItem: name => values.get(name) ?? null, setItem: (name, value) => values.set(name, value), removeItem: name => values.delete(name)
  }
  const pythonPrefix = 'python-desk.v1.'
  const cppPrefix = 'python-desk.cpp.v1.'
  const oldPractice = '[{"id":"python-existing","skill":"expressions","outcome":"pass"}]'
  storage.setItem(pythonPrefix + 'events', oldPractice)
  const python = createLearnStore(storage, pythonPrefix)
  const cpp = createLearnStore(storage, cppPrefix)
  const pythonDraftId = python.start(pythonCourse.quizzes[0]).id
  const quiz = cppCourse.quizzes[0]
  const draft = cpp.start(quiz)
  const answers = Object.fromEntries(quiz.items.map(item => [item.id, answer(item)]))
  const snapshot = cpp.save(quiz, draft.id, { answers, position: 4 })
  const failure = await evaluateQuiz(quiz, snapshot, () => ({ infrastructure: 'Compiler unavailable' }))
  assert.equal(cpp.complete(quiz, snapshot, failure), null)
  assert.deepEqual(cpp.quizDraft(quiz), snapshot)
  const graded = await evaluateQuiz(quiz, snapshot, executeCpp)
  const scored = cpp.complete(quiz, snapshot, graded)
  assert.equal(scored.score, 5)
  assert.equal(scored.kind, 'first')
  assert.equal(cpp.complete(quiz, snapshot, graded).id, scored.id)
  assert.equal(objectiveEvidence(scored.items).reduce((n, row) => n + row.total, 0), 5)
  assert.equal(cpp.results().length, 1)
  assert.equal(python.results().length, 0)
  assert.equal(python.quizDraft(pythonCourse.quizzes[0]).id, pythonDraftId)
  assert.equal(storage.getItem(pythonPrefix + 'events'), oldPractice)
})

