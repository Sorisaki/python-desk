import assert from 'node:assert/strict'
import test from 'node:test'
import { gradeAnswer } from '../public/bank.mjs'
import { physicsMisconceptions } from '../public/misconceptions-physics.mjs'
import { physicsBook, physicsTrack } from '../public/physics-course.mjs'
import { mechanicsCode, mechanicsProblems, rungs } from '../public/physics-problems-mechanics.mjs'
import { wavesCode, wavesProblems } from '../public/physics-problems-waves.mjs'
import { emCode, emProblems } from '../public/physics-problems-em.mjs'

const problems = [...mechanicsProblems, ...wavesProblems, ...emProblems]
const code = [...mechanicsCode, ...wavesCode, ...emCode]
const k = 9e9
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
  ['beat-tuning', [220 + 4, 222 - 220], [216, 2]],
  ['coulomb-scaling', [k * 2e-6 * 3e-6 / 0.09 * 1000, k * 2e-6 * 3e-6 / 0.36 * 1000, k * 4e-6 * 3e-6 / 0.09 * 1000], [600, 300, 1200]],
  ['unequal-charges', [k * 4e-6 * 1e-6 / 0.04 * 1000, k * 4e-6 * 1e-6 / 0.04 * 1000], [900, 225]],
  ['field-then-force', [k * 2e-9 / 0.09, -3e-9 * k * 2e-9 / 0.09 * 1e9], [200, 600]],
  ['zero-field-point', [0.6 / 1.5 * 100, k * 4e-9 / 0.16 - k * 1e-9 / 0.04, k * (4e-9 / 0.4 + 1e-9 / 0.2)], [40, 0, 0]],
  ['potential-work', [-2e-6 * (40 - 100) * 1e6, 2e-6 * (40 - 100) * 1e6, 100 - 40], [-120, 120, 60]],
  ['flash-capacitor', [100e-6 * 2000 * 1000, 0.5 * 100e-6 * 2000 ** 2, 0.5 * 100e-6 * 1000 ** 2], [200, 200, 100]],
  ['plate-gap', [10 * 12, 5 * 12, 120 / 5], [120, 120, 12]],
  ['plate-field', [200 / 0.02, 1e-6 * 200 / 0.02 * 1000, 1e-6 * 200 * 1e6], [10000, 10, 2]],
  ['heater-rating', [230 / 10, 230 * 10, 230 * 10 * 1], [23, 2300, 2.3]],
  ['series-bulbs', [12 / 12, 6, 1 * 1 * 6, 12 ** 2 / 6], [2, 12, 24, 24]],
  ['mixed-network', [3 * 6 / 9 + 4, 18 / 6, 3 * 2 / 3, 3 * 2 / 6], [13, 1, 1, 1]],
  ['two-batteries', [(12 - 6) / 3, 12 * 2, 6 * 2, 2 ** 2 * 3], [6, 72, 36, 36]],
  ['flash-charging', [2000 * 500e-6 * 1000, Math.round(100 * (1 - Math.exp(-1))), Math.round(100 * (1 - Math.exp(-2))), 10 / 2000 * 1000], [1000, 100, 100, 5]],
  ['kitchen-fuse', [2000 / 250, 1000 / 250, 12, 12 > 10 ? 1 : 0], [8, 4, 4, 0]],
  ['charge-energy', [2 * 60, 2 * 60 * 9, 2], [120, 1080, 0]],
  ['remove-bulb', [4 ** 2 * 2, 2 ** 2 * 2, 3 ** 2 * 2, 3 ** 2 * 2], [32, 8, 32, 8]],
  ['wire-force', [4 * 0.5 * 0.2 * 1000, 4 * 0.5 * 0.2 * 0.5 * 1000, 0], [400, 200, 400]],
  ['charge-signs', [2e-6 * 500 * 0.4 * 1e6, 1, -1], [400, 1, 1]],
  ['radius-scaling', [10 * 2, 10 / 2, 0], [20, 20, 0]],
  ['isotope-split', [5, 10, 2 * 10 - 2 * 5], [5, 10, 5]],
  ['wire-field-distance', [2e-7 * 10 / 0.02 * 1e6, 2e-7 * 10 / 0.04 * 1e6, 2e-7 * 10 / 0.08 * 1e6], [100, 25, 6]],
  ['motor-coil', [50 * 2 * 0.01 * 0.5 * 1000, 0], [500, 500]],
  ['parallel-wires', [10 * 2e-7 * 20 / 0.1 * 1e6, 20 * 2e-7 * 10 / 0.1 * 1e6, 1], [400, 800, 1]],
  ['velocity-selector', [1000 / 0.02 / 1000, 1000 / 0.02 / 1000], [50, 25]],
  ['loop-flux', [0.5 * 0.04 * 1000, 0.5 * 0.04 * 0.5 * 1000, 0], [20, 17, 0]],
  ['flux-drop', [100 * 0.02 / 0.1, 0], [20, 20]],
  ['generator-speed', [100 * 0.1 * 0.02 * 100, 100 * 0.1 * 0.02 * 200], [20, 20]],
  ['step-down', [240 * 60 / 1200, 12 * 2 / 240 * 1000, 0], [12, 100, 12]],
  ['sliding-rod', [0.2 * 0.5 * 4 * 1000, 0.2 * 0.5 * 4 / 2 * 1000, 0.2 * 0.2 * 0.5 * 1000, 0.2 * 0.2 * 0.5 * 4 * 1000], [400, 200, 20, 20]],
  ['radio-light', [3e8 / 1e8, 3e8 / 500e-9 / 1e12], [300, 600]],
  ['wave-fields', [300 / 3e8 * 1e6, 3e8 * 500 / 1e9], [1, 500]],
  ['flip-coil', [50 * 0.1 * 0.4 / 0.02, 50 * 2 * 0.1 * 0.4 / 0.04], [100, 0]],
  ['spring-period', [Math.sqrt(200 / 0.5), Math.round(2 * Math.PI / Math.sqrt(200 / 0.5) * 1000), 0.025 * Math.sqrt(200 / 0.5) * 100], [20, 50, 50]],
  ['start-conditions', [Math.round(Math.hypot(0.03, 0.4 / 10) * 1000), Math.round(Math.hypot(0.03, 0.4 / 10) * 10 * 100), Math.hypot(0.03, 0.4 / 10) * 100], [30, 30, 3]],
  ['turning-points', [0.5 * 50 * 0.04 * 1000, Math.round(5 * sqrt(0.04 - 0.0256) * 100), 25 * 0.16], [1000, 100, 4]],
  ['scale-the-spring', [Math.round(2 * Math.PI / Math.sqrt(200 / 2) * 1000), 0.03 * Math.sqrt(200 / 2) * 100, 0.5 * 200 * 0.03 ** 2 * 1000], [942, 30, 90]],
  ['suspension', [Math.sqrt(10000 / 100), 2 * sqrt(100 * 10000), 100 * 10 / 500], [10, 1000, 2]],
  ['motor-on-bench', [12 / Math.hypot(36, 48) * 100, Math.round(Math.atan2(48, 36) * 180 / Math.PI), 12 / 100 * 100], [33, 53, 12]],
  ['over-the-top', [2 * sqrt(g / 2.5), sqrt(4 * g * 2.5), 2 * 2.5], [4, 7, 5]],
  ['big-swing-period', [Math.round(2 * Math.PI * Math.sqrt(2.5 / g) * 1000), Math.round(2 * Math.PI * Math.sqrt(2.5 / g) * (1 + 1.0472 ** 2 / 16) * 1000), Math.round(2 * Math.PI * Math.sqrt(2.5 / g) * (1 + 1.0472 ** 2 / 16) * 1000) - Math.round(2 * Math.PI * Math.sqrt(2.5 / g) * 1000)], [3142, 3142, 0]],
  ['pair-frequencies', [sqrt(200 / 2), sqrt((200 + 2 * 300) / 2), Math.round(2 * Math.PI / 20 * 1000)], [10, 10, 628]],
  ['in-phase-release', [sqrt(100 / 1), 50 * 0, 0.01 * 1000], [14, 0, 10]],
  ['beat-clock', [sqrt(100 + 2 * 22), Math.round(Math.PI / 2 * 1000), Math.round(2 * Math.PI / 2 * 1000)], [12, 3142, 6283]],
  ['heavy-pulled', [2 * 0.03 / 3 * 1000, -2 * 0.03 / 6 * 1000, 0.5 * 400 * 0.03 ** 2 * 1000], [15, -6, 180]],
  ['struck-block', [0.6 / (10 * 3) * 1000, 1.2 / (20 * 6) * 1000, 0.5 * 1 * 0.6 ** 2 * 1000], [30, 12, 180]],
  ['struck-middle', [1 / 5 * 100, 100 * (0.5 * 5 * 0.2 ** 2) / 0.5, 0], [0, 0, 0]],
  ['five-bead-chain', [2 * 20 * Math.sin(Math.PI / 6), 2 * 20, Math.round((5 * Math.PI * 20 / 6 / (2 * 20 * Math.sin(5 * Math.PI / 12)) - 1) * 100)], [20, 40, 0]],
  ['crystal-row', [2 * sqrt(16 / 4e-26) / 1e13, 0.25e-9 * sqrt(16 / 4e-26), 2 * 0.25 * 10], [2, 5000, 5]],
  ['wave-speed-tune', [sqrt(180 / 0.05), 3 / sqrt(180 / 0.05) * 1000, 4 * 180], [60, 50, 360]],
  ['split-release', [8 / 2, 5 + 40 * 0.05, 2 * 40 * 0.05], [8, 7, 4]],
  ['knot-echo', [(10 - 30) / 40 * 12, 2 * 10 / 40 * 12, 30 / 10 * (2 * 10 / 40) ** 2 * 100], [-6, 6, 25]],
  ['light-string-energy', [(3 - 1) / (3 + 1) * 8, 2 * 3 / (1 + 3) * 8, (1 / 3) * (3 / 2) ** 2 * 100], [-4, 4, 25]],
  ['pluck-silence', [65 / 13, 286 / (2 * 0.65), 5 * 286 / (2 * 0.65)], [0, 220, 0]],
  ['quarter-pluck', [Math.round(100 / (4 * Math.sin(Math.PI / 4))), Math.round(100 * Math.abs(Math.sin(Math.PI)) / 16), Math.round(100 * 4 / (4 * Math.sin(Math.PI / 4)) ** 2)], [35, 0, 13]],
  ['swell-forecast', [Math.round(9.8 * 196 / (2 * Math.PI)), Math.round(9.8 * 14 / (4 * Math.PI)), Math.round(1500e3 / (9.8 * 14 / (4 * Math.PI)) / 3600)], [306, 22, 19]],
  ['chain-group', [0.02 * 100 * 100, Math.round(200 * Math.cos(Math.PI / 4)), Math.round(200 * Math.cos(Math.PI / 2))], [200, 180, 127]],
  ['spin-up', [4 * 5, 0.5 * 4 * 25, 4 * 5 * 0.5], [20, 100, 20]],
  ['tyre-no-slip', [14 / 0.35, 14 + (14 / 0.35) * 0.35, 14 - (14 / 0.35) * 0.35], [40, 14, 14]],
  ['rod-integral', [12 * 1 / 12, 12 * 1 / 12 + 12 * 0.25, 20 / (12 * 1 / 12 + 12 * 0.25)], [4, 4, 5]],
  ['disc-rim-axis', [0.5 * 8 * 0.25, 0.5 * 8 * 0.25 + 8 * 0.25, (0.5 * 8 * 0.25 + 8 * 0.25) * 2], [1, 1, 2]],
  ['skater-pull', [6 * 2, 6 * 2 / 2, 0.5 * 2 * 36 - 0.5 * 6 * 4], [12, 2, 0]],
  ['disc-descent', [(0.5 * 3 * 16 + 0.25 * 3 * 16) / (3 * g) * 100, 0.5 * 3 * 16, 0.25 * 3 * 16], [80, 24, 24]],
  ['flywheel-brake', [2 * 30, 2 * 30 / 6, 0.5 * 30 * (2 * 30 / 6)], [60, 5, 150]],
  ['tensor-spin', [8 * 2, -2 * 2, 0.5 * 2 * 16], [16, 0, 16]]
]
const task = id => physicsTrack.bank.find(entry => entry.id === 'physics-' + id)

test('every coached Physics problem recomputes from its prompt and rejects a plausible mistake', () => {
  assert.equal(fixtures.length, problems.length)
  for (const [id, values, wrong] of fixtures) {
    const problem = task(id)
    assert.ok(problem, id)
    const rounded = values.map(value => Math.round(value))
    values.forEach((value, i) => assert.ok(Math.abs(value - rounded[i]) < 1e-6, id + ' answer ' + i + ' is not whole: ' + value))
    assert.equal(gradeAnswer(problem, JSON.stringify(rounded)).results[0].ok, true, id)
    const miss = gradeAnswer(problem, JSON.stringify(wrong)).results[0]
    assert.equal(miss.ok, false, id)
    if (problem.misconceptions) assert.equal(miss.misconception, problem.misconceptions[JSON.stringify(wrong)], id + ' names the belief behind its mistake')
  }
})

test('every Physics chapter has eight coached problems on a ladder and one Python problem', () => {
  const chapters = physicsBook.chapters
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
