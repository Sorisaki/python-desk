import assert from 'node:assert/strict'
import test from 'node:test'
import { taskKey } from '../public/bank.mjs'
import { applicationReadiness, bookChapter, bookPracticeOrigin, mathBooks, mathPracticeURL,
  mathReadingURL, mathReturn, strands } from '../public/math-model.mjs'
import { recordGrade, schedule } from '../public/model.mjs'
import { tracks } from '../public/tracks.mjs'
import { checkMathBooks } from '../tools/check-content.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

const [linear, calculus] = strands
const systems = mathBooks.linear.chapters.at(-1)
const approximations = mathBooks.calculus.chapters.at(-1)
const systemsTask = tracks.math.bank.find(task => task.id === systems.practice)
const rateTask = tracks.math.bank.find(task => task.id === approximations.practice)
const runPython = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})

test('the two contents keep companion links, lesson destinations, and section anchors', () => {
  assert.deepEqual(checkMathBooks(), [])
  for (const strand of strands) {
    const chapters = mathBooks[strand.id].chapters
    assert.equal(chapters.length, 4)
    for (const block of strand.blocks) {
      assert.equal(bookChapter(strand, block.id).title, strand.reading[block.id].heading)
      assert.deepEqual(mathReturn(strand, block.id, tracks.python.course)[0],
        '#learn/' + strand.skill + '@1/' + block.id)
    }
    assert.equal(schedule([], strand.skill, Date.now(), undefined, tracks.math.bank), null)
  }
  const invalid = structuredClone(mathBooks)
  const chapter = invalid.linear.chapters.pop()
  assert.match(checkMathBooks(tracks.math, invalid).join('\n'), /incomplete contents/)
  invalid.linear.chapters.push(chapter)
  chapter.parts[0].id = 'practice'
  assert.match(checkMathBooks(tracks.math, invalid).join('\n'), /duplicate section/)
})

test('book practice returns precisely to the reading and keeps its parent destination', () => {
  const p = tracks.python
  const origin = 'py-test-compose'
  const token = bookPracticeOrigin(calculus, approximations, origin, p.bank)
  assert.equal(mathPracticeURL(rateTask, token), '/math#practice/' + taskKey(rateTask) + '//' + token)
  assert.deepEqual(mathReturn(calculus, token, p.course, p.bank),
    [mathReadingURL(calculus, approximations.id, origin, 'practice'), 'Back to ' + approximations.title])
  assert.equal(mathReturn(calculus, taskKey(rateTask) + '~' + token, p.course, p.bank)[0],
    mathPracticeURL(rateTask, token))
  const appOrigin = taskKey(calculus.application) + '~' + origin
  const appToken = bookPracticeOrigin(calculus, approximations, appOrigin, p.bank)
  assert.equal(mathReturn(calculus, taskKey(rateTask) + '~' + appToken, p.course, p.bank)[0], mathPracticeURL(rateTask, appToken))
  assert.equal(mathReturn(calculus, appToken, p.course, p.bank)[0], mathReadingURL(calculus, approximations.id, appOrigin, 'practice'))
  assert.equal(mathReturn(linear, token, p.course, p.bank)[0], '/math#applications')
  assert.equal(mathReturn(calculus, token + '!unknown', p.course, p.bank)[0], '/math#applications')
})

test('every book experiment runs with the bundled Python harness', async () => {
  const run = await runPython
  let runs = 0
  for (const book of Object.values(mathBooks)) {
    for (const chapter of book.chapters) {
      for (const { example } of chapter.parts.filter(part => part.example)) {
        const result = run(example.code)
        assert.equal(result.error, undefined, chapter.title)
        assert.equal(result.output.trim(), example.observed, chapter.title)
        runs += 1
      }
    }
  }
  assert.equal(runs, 16)
})

test('plots and benchmarks agree with independent calculations', () => {
  const picture = systems.parts.find(part => part.graph).graph
  const [[x, y]] = picture.dots
  assert.equal(2 * x + y, 7)
  assert.equal(x - y, 2)
  assert.ok(picture.curves[0].points.every(([a, b]) => 2 * a + b === 7))
  assert.ok(picture.curves[1].points.every(([a, b]) => a - b === 2))
  const curve = mathBooks.calculus.chapters[1].parts[0].graph.curves[0]
  assert.ok(curve.points.every(([t, s]) => Math.abs(s - t * (t + 1)) < 1e-12))
  const signedCurve = mathBooks.calculus.chapters[2].parts.find(part => part.graph).graph.curves[0].points
  const signedTotal = (signedCurve[1][0] - signedCurve[0][0]) * -1 +
    (signedCurve[2][0] - signedCurve[1][0]) * 2
  assert.equal(signedTotal, 4)
  const derivatives = approximations.parts.find(part => part.id === 'forward-and-centered').table.rows
  assert.deepEqual(derivatives.map(([h, , , , error]) => [Number(h) ** 2, Number(error)]), [[0.25, 0.25], [0.0625, 0.0625]])
  for (const [h, estimate] of [[1, 3], [0.5, 2.75]])
    assert.ok(Math.abs((estimate - 8 / 3) - h ** 2 / 3) < 1e-12)
})

test('fresh book exercises accept independent implementations without unlocking other checks', async () => {
  const run = await runPython
  const systemsAlt = [
    'def check_settings(matrix, target, candidates):',
    '    residuals = []',
    '    for x, y in candidates:',
    '        (a, b), (c, d) = matrix',
    '        residuals.append([a*x + b*y - target[0], c*x + d*y - target[1]])',
    '    return [residuals, [i for i, (a, b) in enumerate(residuals) if a == b == 0]]',
  ].join('\n')
  const rateAlt = [
    'def rate_report(left, middle, right, h, reference):',
    '    previous = (middle - left) / h',
    '    following = (right - middle) / h',
    '    avg = (previous + following) / 2',
    '    return list(map(lambda x: round(x, 9), [following, avg, following-reference, avg-reference]))',
  ].join('\n')
  for (const [strand, task, alt, wrong] of [
    [linear, systemsTask, systemsAlt, systemsTask.solution.replace('residual == [0, 0]', '0 in residual')],
    [calculus, rateTask, rateAlt, rateTask.solution.replace('(2 * h)', 'h')],
  ]) {
    for (const answer of [task.solution, alt]) assert.ok(run(answer, task.tests).results?.every(row => row.ok), task.id)
    assert.ok(run(wrong, task.tests).results?.some(row => !row.ok), task.id)
    const log = recordGrade([], task, 'book', 'book-grade', run(alt, task.tests))
    assert.equal(log[0].evidence, 'independent')
    assert.equal(schedule(log, strand.skill, Date.now(), undefined, tracks.math.bank), null)
    const check = strand.checks[0]
    const [item] = check.items
    const mathResult = { quiz: check.id, version: check.version, kind: 'first',
      items: [{ id: item.id, version: item.version, objective: item.objective, ok: true }] }
    assert.equal(applicationReadiness(strand, [mathResult], log, []).ready, false)
  }
})

test('discrete tables and bounds agree with independent calculations', () => {
  const [logic, invariant, , growth] = mathBooks.discrete.chapters
  const bool = text => text === 'True'
  const table = (chapter, id) => chapter.parts.find(part => part.id === id).table.rows
  for (const [p, q, not, and, or] of table(logic, 'propositions').map(row => row.map(bool)))
    assert.deepEqual([not, and, or], [!p, p && q, p || q])
  for (const [p, q, forward, converse] of table(logic, 'implication').map(row => row.map(bool)))
    assert.deepEqual([forward, converse], [!p || q, !q || p])
  const items = [4, -1, 6]
  for (const [, i, total, prefix] of table(invariant, 'three-checks').slice(1))
    assert.equal(Number(total), items.slice(0, Number(i)).reduce((a, b) => a + b, 0), prefix)
  const probes = n => n > 0 ? 1 + probes(Math.floor(n / 2)) : 0
  for (const [n, scan, halving] of table(growth, 'count-probes').map(row => row.map(cell => Number(cell.replaceAll(',', ''))))) {
    assert.equal(scan, n)
    assert.equal(halving, probes(n))
    assert.ok(n <= 2 ** halving - 1 && n > 2 ** (halving - 1) - 1, 'the induction bound is tight at ' + n)
  }
  assert.equal(probes(100), 7)
})

test('discrete book exercises accept alternatives and catch boundary mistakes without readiness', async () => {
  const run = await runPython
  const discrete = strands.find(strand => strand.id === 'discrete')
  const windowTask = tracks.math.bank.find(task => task.id === mathBooks.discrete.chapters[1].practice)
  const probesTask = tracks.math.bank.find(task => task.id === mathBooks.discrete.chapters[3].practice)
  const adjacent = [
    'def check_window(items, target, lo, hi):',
    '    if lo < 0 or hi > len(items) or lo > hi:',
    '        return False',
    '    return (lo == 0 or items[lo - 1] < target) and (hi == len(items) or items[hi] >= target)',
  ].join('\n')
  for (const [task, alt, wrong, fixture] of [
    [windowTask, adjacent, windowTask.solution.replace('item < target', 'item <= target'), 'An equal item before lo'],
    [windowTask, adjacent, windowTask.solution.replace('    if not 0 <= lo <= hi <= len(items):\n        return False\n', ''), 'hi past the end'],
    [probesTask, 'def probe_table(sizes):\n    return [[n, n, n.bit_length()] for n in sizes]', probesTask.solution.replace('remaining > 0', 'remaining > 1'), 'Around a power of two'],
  ]) {
    assert.ok(task.optional && task.kind === 'independent', task.id)
    for (const answer of [task.solution, alt]) assert.ok(run(answer, task.tests).results?.every(row => row.ok), task.id)
    assert.ok(run(wrong, task.tests).results?.some(row => row.label === fixture && !row.ok), task.id + ' ' + fixture)
    const log = recordGrade([], task, 'book', 'book-grade', run(alt, task.tests))
    assert.equal(log[0].evidence, 'independent')
    assert.equal(schedule(log, discrete.skill, Date.now(), undefined, tracks.math.bank), null)
    assert.equal(applicationReadiness(discrete, [], log, []).ready, false)
  }
})

test('the rate grader distinguishes small errors and tolerates decimal drift', async () => {
  const run = await runPython
  const [near, zero] = rateTask.tests.slice(2, 4)
  const answer = values => 'def rate_report(*args):\n    return ' + JSON.stringify(values)
  assert.equal(run(answer([0.0000080005, 0.000004, 0.000002, -0.000002]), [near]).results[0].ok, true)
  assert.equal(run(answer([0.000008003, 0.000004, 0.000002, -0.000002]), [near]).results[0].ok, false)
  assert.equal(run(answer([1, 1, 0, 5e-10]), [zero]).results[0].ok, false)
})
