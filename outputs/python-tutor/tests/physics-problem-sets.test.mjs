import assert from 'node:assert/strict'
import test from 'node:test'
import { gradeAnswer } from '../public/bank.mjs'
import { physicsMisconceptions } from '../public/misconceptions-physics.mjs'
import { physicsBook, physicsTrack } from '../public/physics-course.mjs'
import { mechanicsCode, mechanicsProblems, rungs } from '../public/physics-problems-mechanics.mjs'
import { wavesCode, wavesProblems } from '../public/physics-problems-waves.mjs'

const problems = [...mechanicsProblems, ...wavesProblems]
const code = [...mechanicsCode, ...wavesCode]
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

const g = 10
const sqrt = Math.sqrt
// [id, answer recomputed from the prompt's numbers, a plausible mistake]
const fixtures = [
  ['lift-trip', [18 + 9, 3 - 12, (3 - 12) / 9, 27 / 9], [27, 27, 3, 3]],
  ['segment-slopes', [0, (8 - 2) / 3, (0 - 8) / 2, 0 - 2], [2, 8, 0, -2]],
  ['braking-car', [20 / 5, 20 ** 2 / 10, 40 ** 2 / 10], [4, 40, 80]],
  ['cliff-throw', [400 / (2 * g), 5, 20 - g * 5, -g], [20, 5, -30, 0]],
  ['train-log', [8 / 4, -8 / 4, 0.5 * 4 * 8 + 10 * 8 + 0.5 * 4 * 8], [2, 2, 112]],
  ['catch-the-truck', [10, 10 * 10, 2 * 10, 10 / 2], [10, 100, 10, 5]],
  ['sprint-model', [100 / 10, 10 / 2, 0.5 * 2 * 10], [9, 5, 10]],
  ['hike-vectors', [sqrt(36 + 64), sqrt(36 + 64) / 2, 14 / 2], [14, 7, 7]],
  ['lift-scale', [60 * (g + 2), 60 * g, 60 * (g - 2)], [720, 720, 480]],
  ['angled-pull', [5 * g - 30, 0.5 * (5 * g - 30), (40 - 0.5 * (5 * g - 30)) / 5], [50, 25, 3]],
  ['ramp-slide', [100 * 3 / 5, 100 * 4 / 5, 1, (60 - 0.25 * 80) / 10], [60, 100, 1, 1]],
  ['table-pulley', [2 * g / 5, 3 * 2 * g / 5], [4, 20]],
  ['hump-bridge', [1000 * 100 / 40, 1000 * g - 1000 * 100 / 40, sqrt(g * 40)], [2500, 12500, 20]],
  ['flat-curve', [sqrt(0.8 * g * 50), sqrt(0.8 * g * 50), 1000 * 100 / 50], [20, 20, 8000]],
  ['skater-push', [140, 140, 140 / 35, 140 / 70], [140, 70, 2, 2]],
  ['ring-balance', [-30, -40, sqrt(900 + 1600)], [-30, -40, 70]],
  ['cart-push-work', [12 * 2, sqrt(2 * 24 / 3), 12 * 2 * 0.5], [24, 4, 24]],
  ['skate-ramp', [sqrt(2 * g * 5), 0.5 * 50 * 64, 50 * g * 5 - 0.5 * 50 * 64, sqrt(2 * g * 5)], [10, 1600, 900, 20]],
  ['wall-bounce', [0.5 * (-6 - 8), 0.5 * (-6 - 8) / 0.01], [-1, -100]],
  ['dart-block', [0.2 * 50 / 1.0, 0.5 * 0.2 * 2500, 0.5 * 1.0 * 100, 100 / (2 * g)], [10, 250, 250, 25]],
  ['braking-energy', [0.5 * 1200 * 400, 0.5 * 1200 * 400 / 6000, 0.5 * 1200 * 900 / 6000], [240000, 40, 60]],
  ['loop-track', [2 * 4 + (g * 4) / (2 * g), 0, 2 * g * (12 - 8) / 4 - g], [8, 0, 30]],
  ['rough-slide', [0.5 * 2 * 36, 36 / (0.3 * 2 * g), 36], [36, 6, 0]],
  ['pendulum-work', [1 * g * 0.8, 0, sqrt(2 * 8 / 1)], [8, 8, 4]],
  ['wrench-torque', [0.25 * 40, 10 / 0.5, 0.25 * 40 * 0.5], [10, 20, 10]],
  ['painter-plank', [800 - (400 + 600) / 4, (400 + 600) / 4], [400, 400]],
  ['seesaw-three', [(400 * 150 - 300 * 100) / 200, 900], [300, 900]],
  ['ladder-wall', [200 * 1.5 / 4, 200 * 1.5 / 4, 200], [60, 60, 200]],
  ['forearm-lever', [30 * 35 / 5, 30 * 35 / 5 - 30], [30, 0]],
  ['steering-couple', [0, 2 * 20 * 0.2, 40, 40 * 0.2], [40, 8, 40, 8]],
  ['tip-or-slide', [500 * 0.3 / 1.5, 500 * 0.3 / 0.75, 0.3 * 500 < 500 * 0.3 / 0.75 ? 1 : 0], [100, 100, 0]],
  ['torque-components', [2 * 4 - 1 * 3, 2 * -4 - 1 * -3, 2 * 2 - 1 * 4], [5, 5, 10]],
  ['count-cycles', [10 / 50 * 1000, 50 / 10, 12 / 2], [200, 5, 12]],
  ['period-ratios', [600 * sqrt(4), 600, 600 / sqrt(4)], [1200, 1200, 300]],
  ['spring-extremes', [200 * 0.1, 200 * 0.1 / 2, 0.5 * 200 * 0.01, sqrt(2 * 1 / 2)], [20, 0, 1, 1]],
  ['string-wavelength', [20 / 5, 20, 20 / 10], [4, 40, 4]],
  ['tension-speed', [sqrt(100 / 0.01), sqrt(400 / 0.01), sqrt(100 / 0.01) / 50, sqrt(400 / 0.01) / 50], [100, 400, 2, 8]],
  ['thunder-echo', [340 * 3, 340 * 2 / 2], [1020, 680]],
  ['quake-delay', [10 / (1 / 4 - 1 / 6), 120 / 6, 120 / 4], [60, 10, 15]],
  ['added-mass', [3 / ((1.0 / 0.5) ** 2 - 1), 4, 500], [1, 4, 1000]],
  ['pulse-sum', [1 - 1, 2 - 1, 1 - 1], [1, 2, 1]],
  ['guitar-modes', [240 / (2 * 0.6), 2 * 240 / 1.2, 3 - 1], [200, 400, 3]],
  ['tune-string', [3 * 110, 110 * sqrt(4), 110 * 3 / 2], [330, 440, 165]],
  ['fork-beats', [444 - 440, (440 + 444) / 2], [4, 440]],
  ['siren-doppler', [990 * 340 / (340 - 34), 990 * 340 / (340 + 34), 990 * 340 / (340 - 34)], [1100, 900, 1200]],
  ['speaker-paths', [(3.25 - 3.0) * 1000, 0, 1], [250, 1, 1]],
  ['node-spacing', [2 * 30, 100 * 0.6], [30, 30]],
  ['beat-tuning', [220 + 4, 222 - 220], [216, 2]]
]
const task = id => physicsTrack.bank.find(entry => entry.id === 'physics-' + id)

test('every coached Physics problem recomputes from its prompt and rejects a plausible mistake', () => {
  assert.equal(fixtures.length, problems.length)
  for (const [id, values, wrong] of fixtures) {
    const problem = task(id)
    assert.ok(problem, id)
    const rounded = values.map(value => Math.round(value))
    values.forEach((value, i) => assert.ok(Math.abs(value - rounded[i]) < 1e-9, id + ' answer ' + i + ' is not whole: ' + value))
    assert.equal(gradeAnswer(problem, JSON.stringify(rounded)).results[0].ok, true, id)
    const miss = gradeAnswer(problem, JSON.stringify(wrong)).results[0]
    assert.equal(miss.ok, false, id)
    if (problem.misconceptions) assert.equal(miss.misconception, problem.misconceptions[JSON.stringify(wrong)], id + ' names the belief behind its mistake')
  }
})

test('each Mechanics and Waves chapter has eight coached problems on a ladder and one Python problem', () => {
  const chapters = physicsBook.chapters.slice(0, 6)
  for (const chapter of chapters) {
    const set = problems.filter(problem => problem.skill === chapter.id)
    assert.equal(set.length, 8, chapter.id)
    assert.ok(new Set(set.map(problem => problem.rung)).size >= 3, chapter.id + ' spans at least three rungs')
    assert.ok(set.some(problem => problem.rung === 'challenge' || problem.rung === 'two'), chapter.id)
    assert.equal(code.filter(problem => problem.skill === chapter.id).length, 1, chapter.id)
  }
  const parts = new Set(chapters.flatMap(chapter => chapter.parts.map(part => part.id)))
  for (const problem of [...problems, ...code]) {
    assert.ok(parts.has(problem.objective), problem.id + ' objective')
    assert.equal(physicsTrack.course.objectiveFor(problem.objective)?.chapter.id, problem.skill, problem.id)
    assert.ok(rungs[problem.rung], problem.id + ' rung')
  }
  for (const problem of problems) {
    assert.deepEqual(problem.hints.map(hint => hint.split('.')[0]), ['Picture', 'Principle', 'Set up', 'Check'], problem.id)
    assert.ok(problem.explanation.length > 80, problem.id)
    for (const tag of Object.values(problem.misconceptions ?? {})) assert.ok(physicsMisconceptions[tag], tag)
  }
  const ids = physicsTrack.bank.map(entry => entry.id)
  assert.equal(new Set(ids).size, ids.length, 'bank IDs stay unique')
})

const runPython = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases) => JSON.parse(execute(code, JSON.stringify(cases)))
})

test('the Physics Python problems pass with their solutions and fail with their starters', async () => {
  const run = await runPython
  for (const problem of code) {
    const solved = run(problem.solution, problem.tests)
    assert.ok(solved.results.every(result => result.ok), problem.id + ' solution: ' + JSON.stringify(solved.results.filter(r => !r.ok)))
    const starter = run(problem.starter, problem.tests)
    assert.ok(starter.results.some(result => !result.ok), problem.id + ' starter must fail')
  }
})
