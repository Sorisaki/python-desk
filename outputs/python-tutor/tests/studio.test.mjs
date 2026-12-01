import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { executeCpp } from '../runtime/cpp/engine.mjs'
import { createSqlEngine } from '../runtime/sql/engine.mjs'
import { extensions } from '../public/extensions.mjs'
import { pythonCourse } from '../public/curriculum.mjs'
import { cppCourse } from '../public/cpp-curriculum.mjs'
import { pythonBridge, cppBridge, pythonBridgeBank, cppBridgeBank } from '../public/bridges.mjs'
import { sqlTrack, sourceTrack, verifyCitations } from '../public/pilots.mjs'
import { evaluateItem } from '../public/learn-model.mjs'
import { makeCourse, lessonLink } from '../public/course.mjs'
import { bank, gradeAnswer } from '../public/bank.mjs'
import { DAY, record, recordGrade, recommend, schedule, summarize } from '../public/model.mjs'

const wasmBinary = await readFile(new URL('../runtime/sql/sql-wasm-browser.wasm', import.meta.url))
const sql = await createSqlEngine({ wasmBinary })
const reference = item => item.kind === 'choice' ? String(item.correct) : item.solution
async function pythonEngine() {
  const python = await loadPyodide()
  python.runPython(harness)
  const task = python.globals.get('run_task')
  return (code, tests = null) => JSON.parse(task(code, JSON.stringify(tests)))
}
const normalize = value => value.trim().replace(/\s+/g, ' ')
const alternates = {
  'python-text-count-known': 'def count_known(labels):\n    return {key: labels.count(key) for key in labels}',
  'python-text-tally': 'def tally(labels):\n    result = {}\n    for word in labels:\n        key = word.casefold().strip()\n        if key == "":\n            continue\n        if key not in result:\n            result[key] = 0\n        result[key] += 1\n    return result',
  'python-text-words': 'def words(note):\n    tokens = note.casefold().split()\n    return {word: tokens.count(word) for word in tokens}',
  'python-text-inventory': 'def leader(labels):\n    labels = [label.strip().casefold() for label in labels]\n    counts = {}\n    for label in labels:\n        if label:\n            counts[label] = labels.count(label)\n    return sorted(counts, key=lambda label: (-counts[label], label))[0] if counts else ""',
  'q-text-matches': 'def matches(labels, target):\n    cleaned = target.casefold().strip()\n    if not cleaned:\n        return 0\n    return [label.casefold().strip() for label in labels].count(cleaned)',
  'cpp-records-total': '    int answer = 0;\n    for (auto entry : entries) answer += entry.label == target ? entry.minutes : 0;\n    return answer;',
  'cpp-records-count': '    int answer = 0;\n    for (auto entry : entries) answer += entry.minutes >= 30;\n    return answer;',
  'cpp-records-pick': '    if (entries.empty()) return {};\n    std::size_t best = 0;\n    for (std::size_t i = 1; i < entries.size(); ++i) { if (entries[i].minutes > entries[best].minutes) best = i; }\n    return entries[best].label;',
  'q-records-sum': '    int answer = 0;\n    for (std::size_t i = 0; i < entries.size(); ++i) answer += entries[i].minutes;\n    return answer;'
}

test('extensions remain optional and legacy chapter, quiz, objective and attempt links resolve', () => {
  assert.equal(Object.keys(extensions).length, 12)
  for (const [base, bridge] of [[pythonCourse, pythonBridge], [cppCourse, cppBridge]]) {
    const upgraded = makeCourse([...base.chapters.map(chapter => ({ ...chapter, extension: extensions[chapter.id] })), bridge], base.units)
    assert.equal(upgraded.chapters.length, 7)
    for (const old of base.chapters) {
      const upgradedChapter = upgraded.findChapter(old.id + '@1')
      assert.deepEqual(upgradedChapter.blocks, old.blocks)
      assert.ok(upgraded.objectiveFor(upgradedChapter.extension.relatedObjective))
      for (const block of old.blocks) assert.match(lessonLink(upgradedChapter, block), new RegExp(block.id + '$'))
    }
    for (const quiz of base.quizzes) assert.equal(upgraded.findQuiz(quiz.id + '@1'), quiz)
    assert.equal(bridge.quiz.items.length, 5)
  }
})

test('all programming extensions and bridge references run with the production engines', { timeout: 120000 }, async () => {
  for (const [isCpp, base, bridge, practice, execute] of [
    [false, pythonCourse, pythonBridge, pythonBridgeBank, await pythonEngine()],
    [true, cppCourse, cppBridge, cppBridgeBank, executeCpp]
  ]) {
    const blocks = [...base.chapters.map(chapter => extensions[chapter.id]), ...bridge.blocks]
    for (const lesson of blocks) {
      const example = lesson.example
      const ran = await execute(example.code, null, example.execution)
      assert.equal(ran.category ?? normalize(ran.output), normalize(example.observed), lesson.id)
      const cp = lesson.checkpoint
      assert.equal((await evaluateItem(cp, reference(cp), execute)).ok, true, cp.id)
      assert.equal((await evaluateItem(cp, 'incorrect answer', execute)).ok, false, cp.id)
    }
    for (const item of [...practice.map(item => ({ ...item, kind: 'code' })), ...bridge.quiz.items]) {
      assert.equal((await evaluateItem(item, reference(item), execute)).ok, true, item.id)
      if (item.kind === 'code') {
        const alternative = isCpp ? item.starter.replace('    return {};', alternates[item.id]) : alternates[item.id]
        assert.ok(alternative)
        assert.equal((await evaluateItem(item, alternative, execute)).ok, true, item.id + ' alternate')
        assert.equal((await evaluateItem(item, item.starter, execute)).ok, false, item.id + ' unfinished answer')
      } else {
        const mistake = item.kind === 'choice' ? String((item.correct + 1) % item.options.length) : 'incorrect'
        assert.equal((await evaluateItem(item, mistake, execute)).ok, false)
      }
    }
  }
})

test('real SQLite checks all references, alternative formulations, multiplicity, NULLs, and ordering', async () => {
  const [filter, join] = sqlTrack.course.chapters[0].blocks
  for (const { example } of [filter, join]) {
    assert.deepEqual((await sql(example.code, null, example.execution)).table.rows, example.observed)
  }
  assert.equal((await evaluateItem(filter.checkpoint, filter.checkpoint.solution, sql)).ok, true)
  assert.equal((await evaluateItem(filter.checkpoint, 'SELECT day FROM visits WHERE 12 <= day', sql)).ok, true)
  assert.equal((await evaluateItem(filter.checkpoint, 'SELECT DISTINCT day FROM visits WHERE day >= 12', sql)).ok, false)
  assert.equal(gradeAnswer(join.checkpoint, '0').results[0].ok, true)
  assert.equal(gradeAnswer(join.checkpoint, '1').results[0].ok, false)
  const [totals, delayed, transfer] = sqlTrack.bank
  const alternatives = [
    'SELECT v.name, (SELECT COUNT(n.day) FROM visits n WHERE n.person_id=v.id) FROM visitors v ORDER BY 1',
    'SELECT name FROM visitors v LEFT JOIN visits n ON v.id=n.person_id AND n.day IS NOT NULL WHERE n.person_id IS NULL ORDER BY name',
    'SELECT v.name, n.day FROM visitors v JOIN visits n ON n.person_id=v.id WHERE n.day>=10 AND n.day<=12 ORDER BY n.day DESC'
  ]
  for (const [index, item] of sqlTrack.bank.entries()) {
    for (const query of [item.solution, alternatives[index]]) assert.ok((await sql(query, item.tests, item.execution)).results.every(row => row.ok))
  }
  for (const [item, wrong] of [
    [totals, "SELECT 'Dee',0 UNION ALL SELECT 'Ira',3 UNION ALL SELECT 'Nora',0"],
    [totals, totals.solution.replace('LEFT JOIN', 'JOIN')],
    [totals, totals.solution.replace('COUNT(n.day)', 'COUNT(DISTINCT n.day)')],
    [totals, totals.solution + ' DESC'],
    [delayed, 'SELECT name FROM visitors v WHERE NOT EXISTS (SELECT 1 FROM visits n WHERE n.person_id=v.id) ORDER BY name'],
    [transfer, transfer.solution.replace('BETWEEN 10 AND 12', '>10 AND n.day<12')],
    [transfer, transfer.solution.replace('SELECT', 'SELECT DISTINCT')]
  ]) {
    const outcome = await sql(wrong, item.tests, item.execution)
    assert.ok(outcome.results.some(row => !row.ok), wrong)
  }
  for (const query of ['SELECT 1; DELETE FROM visitors', 'WITH a AS (SELECT 1) DELETE FROM visitors', 'ATTACH DATABASE ":memory:" AS leak']) {
    assert.equal((await sql(query, null, totals.execution)).category, 'sql')
  }
  assert.deepEqual((await sql("SELECT 'a;b'; -- valid", null, totals.execution)).table.rows, [['a;b']])
  assert.match((await sql('SELECT hex(zeroblob(7000))', null, totals.execution)).error, /limit/)
})

test('citations provide textual verification and self-review leaves review schedules and Practice totals intact', () => {
  for (const task of sourceTrack.bank) {
    const byId = new Map(task.sources.flatMap(source => source.lines))
    const [reference, conflictRef] = task.refs
    const response = { reference, conflictRef, quote: byId.get(reference), conflictQuote: byId.get(conflictRef) }
    const grade = verifyCitations(task, response)
    assert.ok(grade.results.every(result => result.ok))
    assert.equal(grade.scope, 'citation')
    assert.equal(Object.hasOwn(grade, 'reasoning'), false)
    for (const wrong of [{ ...response, quote: 'Not in either source.' }, { ...response, quote: response.quote.slice(1) }, { ...response, conflictRef: reference },
      { ...response, reference: 'Z9' }]) {
      assert.ok(verifyCitations(task, wrong).results.some(result => !result.ok))
    }
  }
  const [assessment, review] = sourceTrack.bank
  const verified = { results: [{ ok: true }], scope: 'citation' }
  const fresh = recordGrade([], assessment, 'attempt', 'verified', verified, 0)
  const reflected = record(fresh, assessment, 'attempt', { type: 'self-review', criteria: ['met','revise','met'] }, DAY / 2)
  assert.deepEqual(summarize(fresh, assessment.skill, DAY), summarize(reflected, assessment.skill, DAY))
  assert.deepEqual(schedule(fresh, assessment.skill, DAY, undefined, sourceTrack.bank), schedule(reflected, assessment.skill, DAY, undefined, sourceTrack.bank))
  assert.equal(recommend(reflected, DAY, undefined, sourceTrack.bank, sourceTrack.skills).task, review)
  const old = bank.find(item => item.id === 'expressions-tickets')
  const legacy = recordGrade([], old, 'old-attempt', 'old-id', { results: [{ ok: true }] }, 0)
  assert.equal(recommend(legacy, DAY).task.id, 'expressions-water')
  assert.equal(recommend(legacy, DAY).due, DAY)
})

