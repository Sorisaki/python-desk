import assert from 'node:assert/strict'
import test from 'node:test'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { tracks } from '../public/tracks.mjs'
import { pythonLiteral, studySample } from '../public/python-study.mjs'
import { capstoneFollowup } from '../public/python-capstone.mjs'
import { DAY, isFresh, recommend, recordGrade, schedule, summarize } from '../public/model.mjs'
import { checkContent } from '../tools/check-content.mjs'

const { bank, course, skills, capstone } = tracks.python
const extra = bank.filter(task => task.kind === 'extra')
const bundled = loadPyodide().then(python => {
  python.runPython(harness)
  const run = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(run(code, JSON.stringify(cases)))
})

test('content checking detects missing immediate coverage and cross-chapter objective links', () => {
  assert.deepEqual(checkContent(), [])
  const moved = extra.find(task => task.id === 'py-extra-warmup-length')
  const altered = bank.map(task => task === moved ? { ...task, objective: 'expressions-values' } : task)
  const errors = checkContent({ ...tracks, python: { ...tracks.python, bank: altered } })
  assert.ok(errors.some(error => error.includes('lists-empty has no immediate extra coding task')))
  assert.ok(errors.some(error => error.includes(moved.id + ' needs an objective in its own chapter')))
})

test('extra Practice references and public samples pass and constant sample answers fail', async () => {
  const run = await bundled
  for (const task of extra) {
    const { call, want } = studySample(task)
    const [sample] = task.tests
    const result = run(task.solution, task.tests)
    assert.equal(result.results?.length, task.tests.length, task.id)
    assert.ok(result.results.every(test => test.ok), task.id + ': ' + JSON.stringify(result.caseDetail))
    assert.equal(run(task.solution + '\nprint(' + call + ' == ' + want + ')').output.trim(), 'True', task.id)
    const hardcode = 'def ' + sample.fn + '(*args):\n    return ' + pythonLiteral(sample.want)
    const failure = run(hardcode, task.tests)
    assert.equal(failure.results[0].ok, true, task.id)
    assert.ok(failure.results.some(test => !test.ok), task.id)
    assert.equal(task.study.feedback.length, task.tests.length)
    assert.ok(task.study.feedback.every(Boolean))
    assert.equal(course.objectiveFor(task.objective)?.chapter.id, task.skill)
  }
})

test('the small-functions pilot spots a truthy fallback and accepts equivalent floating arithmetic', async () => {
  const run = await bundled
  const task = bank.find(task => task.id === 'py-extra-choose-force')
  const wrong = run(task.starter, task.tests)
  assert.deepEqual(wrong.results.filter(test => !test.ok).map(test => test.label), ['Zero is a reading'])
  assert.equal(wrong.caseDetail.expected, '0')
  assert.equal(wrong.caseDetail.actual, '12')
  const mean = bank.find(task => task.id === 'py-extra-mean-force')
  const alternate = `def mean_force(raw_codes, zero, gain):
    codes = [value for value in raw_codes if value is not None]
    return (sum(codes) / len(codes) - zero) * gain if codes else None`
  assert.ok(run(alternate, mean.tests).results.every(test => test.ok))
  const wrongFilter = mean.solution.replace('if code is not None:', 'if code and code != zero:')
  assert.ok(run(wrongFilter, mean.tests).results.some(test => test.label === 'Zero contributes to the divisor' && !test.ok))
  const mutated = mean.solution.replace('forces = []', 'raw_codes.reverse()\n    forces = []')
  assert.ok(run(mutated, mean.tests).results.some(test => test.category === 'mutation'))
})

test('equivalent answers pass and meaningful mistakes fail across the wider course', async () => {
  const run = await bundled
  function compare(id, alternate, wrong, caseLabel) {
    const task = extra.find(task => task.id === 'py-extra-' + id)
    assert.ok(run(alternate, task.tests).results.every(result => result.ok), id)
    assert.ok(run(wrong ?? task.starter, task.tests).results.some(result =>
      !result.ok && result.label === caseLabel), id)
  }
  compare('interval-displacement', 'def interval_displacement(velocities, duration_s):\n    return sum(velocities) * duration_s',
    'def interval_displacement(velocities, duration_s):\n    return sum(abs(v) for v in velocities) * duration_s', 'Opposing moves and a stop')
  compare('warmup-length', 'def warmup_length(values, minimum):\n    for i in range(1, len(values)):\n        if values[i - 1] >= minimum and values[i] >= minimum:\n            return i + 1\n    return len(values)',
    null, 'Low reading breaks a streak')
  compare('catalog-band', 'def catalog_band(values, low, high):\n    return sum(low <= value <= high for value in values)',
    'def catalog_band(values, low, high):\n    return sum(low <= value < high for value in values)', 'Repeated lower boundary and included upper')
  const reconciler = extra.find(task => task.id === 'py-extra-reconcile-uv')
  const alternate = [
    'def reconcile_uv(fragments, corrections):',
    '    keys = sorted({row[0] for row in fragments + corrections})',
    '    report = []',
    '    for name in keys:',
    '        raw = sum(value for probe, value in fragments if probe == name)',
    '        ordered = sorted([row for row in corrections if row[0] == name], key=lambda row: row[1])',
    '        fix = ordered[-1][2] if ordered else None',
    '        report.append([name, raw, fix, raw + (0 if fix is None else fix)])',
    '    return report'
  ].join('\n')
  compare('reconcile-uv', alternate,
    reconciler.solution.replace('stamp >= right[name][0]', 'stamp > right[name][0]'), 'Out-of-order corrections and a latest tie')
  const grid = extra.find(task => task.id === 'py-extra-grid-hops')
  const layers = [
    'def grid_hops(grid, start, goal):',
    '    cells = {(r, c) for r, row in enumerate(grid) for c, cell in enumerate(row) if cell == "."}',
    '    start, goal = tuple(start), tuple(goal)',
    '    if start not in cells or goal not in cells:',
    '        return -1',
    '    layer = {start}',
    '    distance = 0',
    '    while layer:',
    '        if goal in layer:',
    '            return distance',
    '        cells -= layer',
    '        layer = {(r + dr, c + dc) for r, c in layer for dr, dc in [(0, 1), (0, -1), (1, 0), (-1, 0)]} & cells',
    '        distance += 1',
    '    return -1'
  ].join('\n')
  compare('grid-hops', layers,
    grid.solution.replace('(-1, 0), (0, 1), (0, -1)', '(-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1)'), 'Detour around a barrier')
  for (const id of ['expressions-tickets', 'expressions-download', 'conditionals-studio', 'loops-sensor',
    'functions-inches', 'functions-quota', 'lists-playlist']) {
    const task = bank.find(task => task.id === id)
    assert.ok(run(task.solution, task.tests).results.every(result => result.ok), id)
  }
})

test('adding grades and retries in extra Practice leaves prerequisites and both due paths alone', () => {
  const time = Date.UTC(2032, 3, 19)
  const oldBank = bank.filter(task => task.kind !== 'extra')
  const pass = { results: [{ ok: true }] }
  const miss = { results: [{ ok: false, category: 'return' }] }
  const original = oldBank.find(task => task.id === 'expressions-tickets')
  const anchor = recordGrade([], original, 'core', 'prior-pass', pass, time)
  const seeded = recordGrade(anchor, capstone.bank[2], 'project', 'prior-capstone-miss', miss, time)
  const added = extra.reduce((events, task) => {
    assert.equal(isFresh(events, task), false)
    const graded = recordGrade(events, task, 'practice', task.id, pass, time + DAY)
    assert.equal(graded.at(-1).evidence, 'guided')
    return recordGrade(graded, task, 'practice', task.id + '-retry', miss, time + DAY)
  }, seeded)
  const withNoCore = added.slice(seeded.length)
  const now = time + DAY
  assert.deepEqual(recommend(withNoCore, now, undefined, bank, skills), recommend([], now, undefined, oldBank, skills))
  assert.deepEqual(recommend(added, now, undefined, bank, skills), recommend(seeded, now, undefined, oldBank, skills))
  for (const skill of skills) {
    assert.deepEqual(summarize(added, skill.id, now).independent, summarize(seeded, skill.id, now).independent)
    assert.deepEqual(schedule(added, skill.id, now, undefined, bank), schedule(seeded, skill.id, now, undefined, oldBank))
  }
  const projectDue = time + 7 * DAY
  assert.deepEqual(capstoneFollowup(added, projectDue - 1), { due: projectDue, ready: false })
  assert.deepEqual(capstoneFollowup(added, projectDue), { due: projectDue, ready: true })
})
