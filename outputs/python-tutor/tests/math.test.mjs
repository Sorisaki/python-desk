import assert from 'node:assert/strict'
import test from 'node:test'
import { tracks } from '../public/tracks.mjs'
import { taskKey } from '../public/bank.mjs'
import { createLearnStore, evaluateQuiz } from '../public/learn-model.mjs'
import { isFresh, record, recordGrade, recommend, schedule } from '../public/model.mjs'
import { MATH_PREFIX, applicationReadiness, mathPracticeURL, mathReadingURL, mathReturn, mathCodeDestination,
  mathCodeReturn, strands } from '../public/math-model.mjs'
import { mathCodeNotes, mathGuides, mathNavigation } from '../public/math-guides.mjs'
import { studySample } from '../public/python-study.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'

const [linear, calculus, discrete] = strands
const execute = loadPyodide().then(python => {
  python.runPython(harness)
  const run = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(run(code, JSON.stringify(cases)))
})
const pass = { results: [{ ok: true }] }
const time = Date.UTC(2030, 0, 1)
const grade = (task, events = []) => recordGrade(events, task, 'test', task.id + '-grade', pass, time)

function storage() {
  const rows = new Map()
  return {
    get length() { return rows.size },
    key: index => [...rows.keys()][index] ?? null,
    getItem: key => rows.get(key) ?? null, setItem: (key, value) => rows.set(key, value),
    removeItem: key => rows.delete(key)
  }
}

async function quizGrade(check, store) {
  const [item] = check.items
  const draft = store.start(check)
  const saved = store.save(check, draft.id, { answers: { [item.id]: String(item.correct) } })
  return store.complete(check, saved, await evaluateQuiz(check, saved))
}

test('readiness requires both exact first results and an unassisted code pass', async () => {
  for (const strand of strands) {
    const store = createLearnStore(storage(), MATH_PREFIX)
    const earned = await quizGrade(strand.checks[0], store)
    const old = tracks.python.bank.find(task => taskKey(task) === strand.pythonEvidence[0].key)
    assert.equal(old.objective, strand.pythonEvidence[0].objective)
    const pythonHistory = grade(old)
    const diagnostics = grade(strand.diagnostics[0])
    const ready = (math, python, diagnostic = []) => applicationReadiness(strand, math, diagnostic, python)
    assert.equal(ready([], []).ready, false)
    assert.equal(ready([earned], []).ready, false)
    assert.equal(ready([], pythonHistory).ready, false)
    assert.equal(ready([earned], pythonHistory).ready, true)
    assert.equal(ready([earned], [], diagnostics).ready, true)
    assert.equal(ready([{ ...earned, kind: 'practice' }], pythonHistory).ready, false)
    assert.equal(ready([{ ...earned, version: 2 }], pythonHistory).ready, false)
    assert.equal(ready([{ ...earned, items: [{ ...earned.items[0], version: 2 }] }], pythonHistory).ready, false)
    assert.equal(ready([earned], [{ ...pythonHistory[0], version: old.version + 1 }]).ready, false)
    assert.equal(ready([earned], [{ ...pythonHistory[0], revealed: true }]).ready, false)
    assert.equal(ready([earned], grade(tracks.python.bank.find(task => task.id === 'expressions-tickets'))).ready, false)
    const coached = record([], strand.diagnostics[0], 'test', { type: 'coached' }, time)
    const attempts = grade(strand.diagnostics[0], coached)
    assert.equal(attempts.at(-1).evidence, 'guided')
    assert.equal(ready([earned], [], attempts).ready, false)
    assert.equal(ready([earned], [], attempts).nextPython, strand.diagnostics[1])
    assert.equal(ready([earned], [], grade(strand.lab)).ready, false)
    const missedFirst = { ...earned, items: [{ ...earned.items[0], ok: false }] }
    assert.equal(ready([missedFirst], pythonHistory).nextMath, strand.checks[1])
    assert.equal(ready([missedFirst, await quizGrade(strand.checks[1], store)], pythonHistory).ready, true)
    assert.equal(store.exportData().quizResults.length, 2)
  }
})

test('links across subjects share task identities and validate exact reading returns', () => {
  for (const strand of strands) {
    const task = strand.application
    const canonical = mathPracticeURL(task)
    for (const objective of strand.pythonObjectives) {
      assert.equal(mathPracticeURL(task, objective).split('//')[0], canonical)
      assert.match(mathReturn(strand, objective, tracks.python.course)[0], new RegExp('/' + objective + '$'))
      assert.ok(mathReadingURL(strand, strand.mathObjective, objective).endsWith('/' + objective))
      assert.equal(mathReturn(strand, taskKey(task) + '~' + objective, tracks.python.course)[0], mathPracticeURL(task, objective))
    }
    assert.equal(mathReturn(strand, taskKey(task), tracks.python.course)[0], canonical)
    assert.equal(mathReturn(strand, taskKey(task), tracks.python.course)[1], 'Back to ' + task.title)
    const pythonTask = tracks.python.bank.find(candidate => strand.pythonObjectives.includes(candidate.objective))
    assert.deepEqual(mathReturn(strand, 'python:' + taskKey(pythonTask), tracks.python.course, tracks.python.bank),
      ['/#practice/' + taskKey(pythonTask), 'Back to ' + pythonTask.title])
    assert.equal(mathReturn(strand, 'python:unknown@1@original', tracks.python.course, tracks.python.bank)[0], '/math#applications')
    assert.equal(mathReturn(strand, 'unknown', tracks.python.course)[0], '/math#applications')
    assert.ok(isFresh([], task))
    const events = grade(task)
    assert.equal(events.at(-1).evidence, 'independent')
    assert.deepEqual(grade(task, events), events)
    assert.equal(schedule(events, strand.skill, time, undefined, tracks.math.bank), null)
    assert.equal(recommend(events, time, undefined, tracks.math.bank, tracks.math.skills).task, undefined)
    assert.deepEqual(recommend(events, time), recommend([], time))
  }
})

test('all math examples and public samples agree with the bundled grader', async () => {
  const run = await execute
  for (const strand of strands) {
    for (const example of [...strand.blocks.map(block => block.example), strand.pythonBridge.example,
      ...strand.blocks[0].teaching.experiment.inputs]) {
      assert.equal(run(example.code).output.trim(), example.observed)
    }
    for (const task of [strand.openingLab, strand.lab, strand.application, ...strand.diagnostics]) {
      assert.ok(run(task.solution, task.tests).results?.every(row => row.ok), task.id)
      assert.ok(!run(task.starter, task.tests).results?.every(row => row.ok), task.id)
      assert.equal(run(task.solution + '\nprint(' + studySample(task).call + ' == ' + studySample(task).want + ')').output.trim(), 'True', task.id)
    }
  }
})

test('Python explainers run with the named data and exact links to maths, Python, and practice', async () => {
  const run = await execute
  for (const strand of strands) {
    const guides = mathGuides[strand.id]
    assert.equal(mathNavigation[strand.id].starts.length, strand.blocks.length)
    for (const [, id] of mathNavigation[strand.id].starts) assert.ok(guides[id])
    for (const guide of Object.values(guides)) {
      const block = strand.blocks.find(block => block.id === guide.objective)
      assert.ok(block && tracks.python.course.objectiveFor(guide.lesson))
      assert.ok(tracks.math.bank.some(task => task.id === guide.practice && task.objective === guide.objective))
      assert.equal(run(guide.example.code).output.trim(), guide.example.observed, guide.heading)
      assert.ok(guide.trace.rows.every(row => row.length === guide.trace.columns.length))
    }
  }
  const compact = linear.blocks.find(block => block.id === 'math-matrix-rows')
  assert.equal(run(mathGuides.linear['python-matrix'].example.code).output.trim(), compact.example.observed)
})

test('inline code explanations match the runnable coordinates, matrix and signed interval states', async () => {
  const run = await execute
  const coordinates = mathCodeNotes[linear.openingLab.id].run
  assert.equal(run(coordinates.code).output.trim(), coordinates.observed)
  assert.equal(run(linear.openingLab.starter + '\nprint(scale_move([0, 3], 2))').output.trim(), '[0, 0]')
  assert.equal(run(linear.openingLab.solution + '\nprint(scale_move([0, 3], 2))').output.trim(), '[0, 6]')

  const matrix = mathCodeNotes['math-matrix-rows']
  const compact = linear.blocks.find(block => block.id === 'math-matrix-rows').example
  assert.ok(compact.code.includes(matrix.highlight))
  assert.equal(run(matrix.loop.code).output.trim(), run(compact.code).output.trim())
  assert.equal(matrix.trace.rows[1][2], '−1, selected entry')
  assert.equal(run(linear.lab.solution + '\nprint(map_move([[2, 3], [-1, 2]], [4, 1]))').output.trim(), '[11, -2]')
  assert.deepEqual(run(linear.blocks.find(block => block.id === 'math-compose-order').example.code).output.trim().split('\n').slice(0, 2), ['[5, 3]', '[8, 3]'])

  const sampled = mathCodeNotes[calculus.mathObjective]
  const output = run(sampled.run.code).output.trim()
  assert.equal(output, sampled.run.observed)
  assert.deepEqual(output.split('\n').map(line => line.split(' ').map(Number)), [[1, -1, -1], [3, 3, 2]])
  assert.deepEqual(sampled.steps.map(step => step.rows.slice(-2).map(([, text]) => text)),
    [['1 × (−2 + 0) / 2 = −1 m', '0 + (−1) = −1 m'], ['3 × (0 + 2) / 2 = +3 m', '−1 + 3 = +2 m']])
  const rectangle = mathCodeNotes[calculus.lab.id]
  assert.equal(run(calculus.lab.solution + '\nprint(left_displacement([2, -4, 6], 0.5))').output.trim(), '-1.0')
  assert.deepEqual(rectangle.trace.rows.map(row => row.slice(2)), [['+1 m', '1 m'], ['−2 m', '−1 m']])
})

test('inline Python help returns to a known lesson or guided draft and rejects assessed tasks', () => {
  const pythonBank = tracks.python.bank
  const lessonSource = mathCodeDestination(calculus.mathObjective, undefined, pythonBank)
  assert.equal(mathCodeReturn(lessonSource.token, 'loops-total', pythonBank).url,
    '/math#learn/math-calculus@1/math-signed-accumulation/code-help')
  const taskSource = mathCodeDestination(taskKey(calculus.lab), calculus.mathObjective, pythonBank)
  assert.equal(mathCodeReturn(taskSource.token, 'loops-total', pythonBank).url,
    mathPracticeURL(calculus.lab, calculus.mathObjective) + '/code-help')
  const noOrigin = mathCodeDestination(taskKey(linear.openingLab), undefined, pythonBank)
  assert.equal(mathCodeReturn(noOrigin.token, 'lists-index', pythonBank).url,
    mathPracticeURL(linear.openingLab) + '///code-help')
  assert.equal(mathCodeReturn(noOrigin.token, 'loops-total', pythonBank), undefined)
  for (const strand of strands) {
    for (const task of [...strand.diagnostics, strand.application]) {
      assert.equal(mathCodeDestination(taskKey(task), undefined, pythonBank), undefined)
      assert.equal(mathCodeReturn('math-code~' + taskKey(task), 'lists-index', pythonBank), undefined)
    }
  }
})

test('linear grading accepts alternative code and isolates order and shape mistakes', async () => {
  const run = await execute
  const [first, second] = linear.diagnostics
  const app = linear.application
  const alternate = [
    'def compose_display(first, second):',
    '    if [len(row) for row in first] != [2, 2] or [len(row) for row in second] != [2, 2]:',
    '        return None',
    '    def apply(matrix, vector):',
    '        return [a * vector[0] + b * vector[1] for a, b in matrix]',
    '    x = apply(second, apply(first, [1, 0]))',
    '    y = apply(second, apply(first, [0, 1]))',
    '    return [[x[0], y[0]], [x[1], y[1]]]'
  ].join('\n')
  for (const [task, code, wrong, fixture] of [
    [linear.lab, 'def map_move(rule, move):\n    return [sum(a*b for a,b in zip(row, move)) for row in rule]', linear.lab.starter, 'Two different rows'],
    [first, 'def total_second(rows):\n    total = 0\n    for row in rows:\n        total += row[1]\n    return total', 'def total_second(rows):\n    return sum(row[0] for row in rows)', 'All rows contribute'],
    [second, 'def total_diagonal(rows):\n    return sum(rows[i][i] for i in range(len(rows)))', 'def total_diagonal(rows):\n    return sum(row[0] for row in rows)', 'Different columns'],
    [app, alternate, alternate.replaceAll('apply(second, apply(first', 'apply(first, apply(second'), 'Swap then stretch'],
    [app, alternate, alternate.replace('if [len(row) for row in first] != [2, 2] or [len(row) for row in second] != [2, 2]:', 'if not second:'), 'Ragged first matrix']
  ]) {
    assert.ok(run(code, task.tests).results?.every(row => row.ok), task.id)
    assert.ok(run(wrong, task.tests).results?.some(row => row.label === fixture && !row.ok), task.id + ' ' + fixture)
  }
})

test('calculus grading distinguishes interval widths, signed contributions, and rounding near zero', async () => {
  const run = await execute
  const [first, second] = calculus.diagnostics
  const app = calculus.application
  const alt = [
    'def survey_displacement(readings):',
    '    areas = []',
    '    for left, right in zip(readings, readings[1:]):',
    '        a, u = left',
    '        b, v = right',
    '        areas.append((b - a) * (u / 2 + v / 2))',
    '    return round(sum(areas), 6)'
  ].join('\n')
  for (const [task, code, wrong, fixture] of [
    [calculus.lab, 'def left_displacement(samples, step_s):\n    return round(sum(samples[:-1]) * step_s, 6)', calculus.lab.starter, 'Two signed intervals'],
    [first, 'def total_minutes(sessions):\n    return sum(r[1] for r in sessions) - sum(r[0] for r in sessions)', 'def total_minutes(sessions):\n    return sum(r[1] for r in sessions)', 'Nonzero start'],
    [second, 'def net_changes(counts):\n    return sum(row[1] for row in counts) - sum(row[0] for row in counts)', 'def net_changes(counts):\n    return sum(abs(b - a) for a, b in counts)', 'Increase, decrease, increase'],
    [app, alt, alt.replace('(b - a)', '1'), 'Unequal widths and signed heights'],
    [app, alt, alt.replace('(u / 2 + v / 2)', 'abs(u / 2 + v / 2)'), 'Net motion west'],
    [app, alt, alt.replace('), 6)', '), 5)'), 'Near zero with a real contribution']
  ]) {
    assert.ok(run(code, task.tests).results?.every(row => row.ok), task.id)
    assert.ok(run(wrong, task.tests).results?.some(row => row.label === fixture && !row.ok), task.id + ' ' + fixture)
  }
  const fractional = app.tests.find(row => row.label === 'Near zero with a real contribution')
  const whole = app.tests.find(row => row.label === 'Cancellation at zero')
  assert.equal(run('def survey_displacement(readings):\n    return 0.0000030001', [fractional]).results[0].ok, true)
  assert.equal(run('def survey_displacement(readings):\n    return 0.00000301', [fractional]).results[0].ok, false)
  assert.equal(run('def survey_displacement(readings):\n    return 0.0000000001', [whole]).results[0].ok, false)
})

test('discrete grading isolates stuck transitions, carried state and nested defaults', async () => {
  const run = await execute
  assert.equal(discrete.id, 'discrete')
  const [lookup, follow] = discrete.diagnostics
  const app = discrete.application
  const alt = [
    'def accepts(step, start, accepting, events):',
    '    state = start',
    '    for event in events:',
    '        try:',
    '            state = step[state][event]',
    '        except KeyError:',
    '            return False',
    '    return accepting.count(state) > 0'
  ].join('\n')
  const carried = 'def trace_states(step, start, keys):\n    path = [start]\n    for key in keys:\n        path.append(step[path[-1]][key])\n    return path'
  for (const [task, code, wrong, fixture] of [
    [discrete.lab, carried, discrete.lab.starter, 'A then B opens'],
    [lookup, 'def price_or_none(prices, item, size):\n    if item in prices and size in prices[item]:\n        return prices[item][size]\n    return None',
      'def price_or_none(prices, item, size):\n    return prices.get(item, {}).get(size) or None', 'A stored zero'],
    [lookup, 'def price_or_none(prices, item, size):\n    return prices.get(item, {}).get(size)', 'def price_or_none(prices, item, size):\n    return prices[item].get(size)', 'Missing outer key'],
    [follow, 'def stop_after(next_stop, start, moves):\n    while moves:\n        start = next_stop[start]\n        moves -= 1\n    return start',
      'def stop_after(next_stop, start, moves):\n    stop = start\n    for _ in range(moves):\n        stop = next_stop[start]\n    return stop', 'Two moves'],
    [app, alt, alt.replace('            return False', '            continue'), 'Stuck, then a valid event'],
    [app, alt, alt.replace('accepting.count(state) > 0', 'True'), 'Log ends with the door open'],
    [app, alt, alt.replace('accepting.count(state) > 0', 'state == accepting[0]'), 'Several accepting states'],
    [app, alt, alt.replace('step[state][event]', 'step[start][event]'), 'Normal entry'],
    [app, alt, 'def accepts(step, start, accepting, events):\n    state = start\n    for event in events:\n        state = step[state][event]\n    return state in accepting', 'Open without a badge']
  ]) {
    assert.ok(run(code, task.tests).results?.every(row => row.ok), task.id)
    assert.ok(run(wrong, task.tests).results?.some(row => row.label === fixture && !row.ok), task.id + ' ' + fixture)
  }
  const keypad = mathCodeNotes[discrete.lab.id].run
  assert.equal(run(keypad.code).output.trim(), keypad.observed)
  const note = mathCodeNotes[discrete.mathObjective]
  const machineBlock = discrete.blocks.find(block => block.id === 'math-state-machine')
  assert.ok(machineBlock.example.code.includes(note.highlight))
  assert.deepEqual(note.trace.rows.map(row => row.at(-1)), machineBlock.teaching.rows.map(row => row.at(-1)))
  assert.equal(run(discrete.lab.starter + '\nprint(trace_states({"idle": {"A": "armed", "B": "idle"}, "armed": {"A": "armed", "B": "open"}}, "idle", ["A", "B"]))').output.trim(),
    "['idle', 'armed', 'idle']")
})

test('opening guided tasks expose an axis copy and a missing rate divisor without adding readiness', async () => {
  const run = await execute
  const alternatives = [
    [linear, 'def scale_move(move, factor):\n    return [value * factor for value in move]', 'Vertical movement only'],
    [calculus, 'def average_velocity(first, last):\n    start_t, start_x = first\n    end_t, end_x = last\n    return (end_x - start_x) / (end_t - start_t) if end_t != start_t else None', 'Negative fractional rate'],
    [discrete, 'def implies(p, q):\n    if p:\n        return q\n    return True', 'Alarm off, no check']
  ]
  for (const [strand, code, fixture] of alternatives) {
    const task = strand.openingLab
    const result = run(code, task.tests)
    assert.ok(result.results.every(row => row.ok), task.id)
    assert.ok(run(task.starter, task.tests).results.some(row => row.label === fixture && !row.ok), task.id)
    const events = recordGrade([], task, 'opening', task.id, result, time)
    assert.equal(events.at(-1).evidence, 'guided')
    assert.equal(applicationReadiness(strand, [], events, []).ready, false)
    assert.equal(schedule(events, strand.skill, time, undefined, tracks.math.bank), null)
  }
})
