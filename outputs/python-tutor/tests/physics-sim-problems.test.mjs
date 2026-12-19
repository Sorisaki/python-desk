import assert from 'node:assert/strict'
import test from 'node:test'
import { gradeAnswer } from '../public/bank.mjs'
import { physicsTrack, physicsBook } from '../public/physics-course.mjs'
import { physicsMisconceptions } from '../public/misconceptions-physics.mjs'
import { simProblems } from '../public/physics-problems-sims.mjs'
import { cleanSimParams, physicsSims } from '../public/physics-sims.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

const python = await loadPyodide()
python.runPython(harness)
python.runPython(`
import json
def _sim_test(code, params_json):
    namespace = {"__builtins__": {**CORE, "print": print, "__import__": import_core}}
    exec(compile_task(code), namespace)
    return json.dumps(namespace["simulate"](**json.loads(params_json)))
`)
const simTest = python.globals.get('_sim_test'), runTask = python.globals.get('run_task')
const byId = Object.fromEntries(simProblems.map(problem => [problem.id, problem]))
const sim = id => physicsSims.find(item => item.id === id)
const simulate = (id, values) => JSON.parse(simTest(sim(id).python, JSON.stringify(cleanSimParams(sim(id), values))))
const event = (data, kind) => data.events.find(item => item.kind === kind)
const answer = problem => JSON.parse(problem.accepted[0])

test('every simulation has two or three problems on its own lesson part, and each is in the Physics bank', () => {
  const ids = new Set(physicsTrack.bank.map(task => task.id))
  for (const problem of simProblems) assert.ok(ids.has(problem.id), problem.id + ' is in the bank')
  for (const item of physicsSims) {
    const attached = simProblems.filter(problem => problem.objective === item.part && problem.skill === item.chapter)
    assert.ok(attached.length >= 2 && attached.length <= 3, `${item.id} has ${attached.length} problems`)
    assert.ok(attached.some(problem => problem.physicsWritten), item.id + ' has a predict-run-explain problem')
    assert.ok(attached.some(problem => problem.tests), item.id + ' has a graded Python function')
  }
  for (const problem of simProblems) {
    const chapter = physicsBook.chapters.find(item => item.id === problem.skill)
    assert.ok(chapter?.parts.some(part => part.id === problem.objective), problem.id + ' names a real part')
    assert.ok(problem.hints.length >= 2 && problem.explanation || problem.tests, problem.id)
  }
})

test('the written problems’ answers are what the simulations print', () => {
  // drag: speed after 2 s, time to 95% of terminal speed, speed at the ground
  const drag = simulate('sim-drag', {})
  const at2 = drag.t.findIndex(t => Math.abs(t - 2) < 1e-9)
  assert.deepEqual(answer(byId['physics-sim-drag-predict']), [Math.round(-drag.series.v[at2]), Math.round(event(drag, 'terminal').t), Math.round(-event(drag, 'impact').v)])
  // spring: harmonic period, the corrected period for 0.05 m, the measured period at 0.2 m
  const small = simulate('sim-spring', { x0: 0.05, beta: 2000 }), large = simulate('sim-spring', { x0: 0.2, beta: 2000 })
  const first = data => data.events.find(item => item.kind === 'period')
  assert.deepEqual(answer(byId['physics-sim-spring-predict']), [Math.round(first(small).harmonic * 1000), Math.round(first(small).corrected * 1000), Math.round(first(large).measured * 1000)])
  assert.ok(Math.abs(first(small).measured - first(small).corrected) < 0.002, 'the correction works for the small swing')
  assert.ok(Math.abs(first(large).measured - first(large).corrected) > 0.02, 'and fails for the large one, as the explanation says')
  // orbit: period in days, closest distance in hundredths of an AU, Euler's largest energy error in percent
  const orbit = simulate('sim-orbit', {})
  const info = event(orbit, 'orbit'), euler = orbit.events.find(item => item.kind === 'drift' && item.method === 'euler')
  assert.deepEqual(answer(byId['physics-sim-orbit-predict']), [Math.round(info.period * 365.25), Math.round(info.perihelion * 100), Math.round(euler.dE_max * 100)])
  assert.ok(Math.abs(euler.dE_max * 100 - Math.round(euler.dE_max * 100)) < 0.45, 'the percent is not near a rounding edge')
  // collision: both velocities and the energy lost
  const collision = simulate('sim-collision', { m1: 1, m2: 1, v1: 6, v2: 2, e: 0.5, offset: 0 })
  const contact = event(collision, 'contact'), budget = event(collision, 'budget')
  assert.deepEqual(answer(byId['physics-sim-collision-predict']), [contact.v1_after[0], contact.v2_after[0], budget.ke_lost].map(Math.round))
  for (const id of ['physics-sim-drag-predict', 'physics-sim-spring-predict', 'physics-sim-orbit-predict', 'physics-sim-collision-predict']) {
    const problem = byId[id]
    assert.equal(gradeAnswer(problem, JSON.stringify(answer(problem))).results[0].ok, true, id + ' accepts its answer')
    assert.equal(problem.hints.length, 4)
    assert.deepEqual(problem.hints.map(hint => hint.split('.')[0]), ['Picture', 'Principle', 'Set up', 'Check'])
  }
  const elastic = gradeAnswer(byId['physics-sim-collision-predict'], '[2, 6, 0]').results[0]
  assert.equal(elastic.ok, false)
  assert.equal(elastic.misconception, 'phys.momentum-energy-same', 'treating the collision as elastic names the belief')
  assert.ok(physicsMisconceptions['phys.momentum-energy-same'])
})

// A wrong function for each named slip, written the way a learner would write it.
const slips = {
  'physics-sim-drag-fraction': {
    solution: 'import math\ndef time_to_fraction(vt, frac, g):\n    return vt / g * math.log(1 / (1 - frac))',
    'forgot-tau': 'import math\ndef time_to_fraction(vt, frac, g):\n    return math.log(1 / (1 - frac))',
    'log-of-fraction': 'import math\ndef time_to_fraction(vt, frac, g):\n    return -vt / g * math.log(frac)',
    'straight-line': 'def time_to_fraction(vt, frac, g):\n    return frac * vt / g'
  },
  'physics-sim-spring-period': {
    solution: 'import math\ndef spring_period(m, k, beta, amp):\n    return 2 * math.pi / (math.sqrt(k / m) * (1 + 3 * beta * amp ** 2 / (8 * k)))',
    'harmonic-only': 'import math\ndef spring_period(m, k, beta, amp):\n    return 2 * math.pi * math.sqrt(m / k)',
    'wrong-sign': 'import math\ndef spring_period(m, k, beta, amp):\n    return 2 * math.pi / (math.sqrt(k / m) * (1 - 3 * beta * amp ** 2 / (8 * k)))',
    multiplied: 'import math\ndef spring_period(m, k, beta, amp):\n    return 2 * math.pi / math.sqrt(k / m) * (1 + 3 * beta * amp ** 2 / (8 * k))',
    'assumed-frequency': 'import math\ndef spring_period(m, k, beta, amp):\n    return 2 * math.pi / (10 * (1 + 3 * beta * amp ** 2 / (8 * k)))',
    'half-factor': 'import math\ndef spring_period(m, k, beta, amp):\n    return 2 * math.pi / (math.sqrt(k / m) * (1 + 3 * beta * amp ** 2 / (4 * k)))'
  },
  'physics-sim-spring-euler-energy': {
    solution: 'def euler_energy_factor(omega, dt, steps):\n    return (1 + (omega * dt) ** 2) ** steps',
    'one-step': 'def euler_energy_factor(omega, dt, steps):\n    return 1 + (omega * dt) ** 2',
    'forgot-square': 'def euler_energy_factor(omega, dt, steps):\n    return (1 + omega * dt) ** steps',
    'amplitude-not-energy': 'def euler_energy_factor(omega, dt, steps):\n    return (1 + (omega * dt) ** 2) ** (steps / 2)',
    'added-not-compounded': 'def euler_energy_factor(omega, dt, steps):\n    return 1 + steps * (omega * dt) ** 2'
  },
  'physics-sim-orbit-order': {
    solution: 'import math\ndef measured_order(err_big, err_small):\n    return math.log2(err_big / err_small)',
    'ratio-not-log': 'def measured_order(err_big, err_small):\n    return err_big / err_small',
    'natural-log': 'import math\ndef measured_order(err_big, err_small):\n    return math.log(err_big / err_small)',
    'log-base-ten': 'import math\ndef measured_order(err_big, err_small):\n    return math.log10(err_big / err_small)',
    'upside-down': 'import math\ndef measured_order(err_big, err_small):\n    return math.log2(err_small / err_big)'
  },
  'physics-sim-collision-loss': {
    solution: 'def ke_lost(m1, v1, m2, v2, e):\n    mu = m1 * m2 / (m1 + m2)\n    return 0.5 * (1 - e ** 2) * mu * (v1 - v2) ** 2',
    elastic: 'def ke_lost(m1, v1, m2, v2, e):\n    return 0',
    'e-not-squared': 'def ke_lost(m1, v1, m2, v2, e):\n    return 0.5 * (1 - e) * m1 * m2 / (m1 + m2) * (v1 - v2) ** 2',
    'total-mass': 'def ke_lost(m1, v1, m2, v2, e):\n    return 0.5 * (1 - e ** 2) * (m1 + m2) * (v1 - v2) ** 2',
    'sum-of-speeds': 'def ke_lost(m1, v1, m2, v2, e):\n    return 0.5 * (1 - e ** 2) * m1 * m2 / (m1 + m2) * (v1 + v2) ** 2'
  },
  'physics-sim-collision-normal': {
    solution: 'import math\ndef normal_component(m1, v1, m2, v2):\n    return math.sqrt(m1 * m2 / (m1 + m2)) * (v1 - v2)',
    unweighted: 'def normal_component(m1, v1, m2, v2):\n    return v1 - v2',
    'forgot-root': 'def normal_component(m1, v1, m2, v2):\n    return m1 * m2 / (m1 + m2) * (v1 - v2)',
    'momentum-direction': 'import math\ndef normal_component(m1, v1, m2, v2):\n    return (m1 * v1 + m2 * v2) / math.sqrt(m1 + m2)',
    'wrong-normalisation': 'import math\ndef normal_component(m1, v1, m2, v2):\n    return math.sqrt(m1 * m2) * (v1 - v2)'
  }
}
const grade = (problem, code) => JSON.parse(runTask(code, JSON.stringify(problem.tests)))

test('each graded function accepts the reference, rejects its starter, and names every slip', () => {
  for (const [id, table] of Object.entries(slips)) {
    const problem = byId[id]
    assert.ok(problem, id)
    assert.ok(grade(problem, problem.solution).results.every(row => row.ok), id + ': the stored solution passes')
    assert.ok(grade(problem, table.solution).results.every(row => row.ok), id + ': the independent solution passes')
    assert.ok(!grade(problem, problem.starter).results.every(row => row.ok), id + ': the starter does not')
    const named = Object.keys(problem.tests[0].judge.others)
    assert.deepEqual(named.sort(), Object.keys(table).filter(key => key !== 'solution').sort(), id + ': a test for every slip')
    for (const slip of named) {
      const result = grade(problem, table[slip])
      assert.ok(result.results.every(row => !row.ok && row.diagnosis === slip), `${id}: ${slip} is named at every point (${JSON.stringify(result.results.map(row => row.diagnosis))})`)
      assert.ok(problem.tests[0].judge.messages[slip], id + ': ' + slip + ' has a message')
    }
    for (const test of problem.tests) assert.ok(!Number.isInteger(test.want), id + ': wants are not whole numbers, so the grader compares floats')
    assert.ok(problem.tests.length >= 3, id + ': at least three parameter points')
  }
  assert.equal(grade(byId['physics-sim-collision-loss'], slips['physics-sim-collision-loss'].elastic).results[0].misconception, 'phys.momentum-energy-same')
})

test('the stored reference answers agree with the simulations they describe', () => {
  // Euler on the spring: the energy factor from the problem equals what the model prints.
  const run = simulate('sim-spring', { beta: 0 })
  const euler = JSON.parse(simTest(sim('sim-spring').python, JSON.stringify({ ...cleanSimParams(sim('sim-spring'), { beta: 0 }), method: 'euler', dt: 0.01 })))
  const ratio = euler.series.E.at(-1) / euler.series.E[0]
  const solution = grade(byId['physics-sim-spring-euler-energy'], slips['physics-sim-spring-euler-energy'].solution)
  assert.ok(solution.results.every(row => row.ok))
  assert.ok(Math.abs(ratio - 1.01 ** 200) < 1e-6 && run.series.E.length > 10)
  // the order problem: the orbit chart's own errors give the orders its summary prints
  const orbit = simulate('sim-orbit', {})
  for (const order of orbit.events.filter(item => item.kind === 'order')) {
    const pairs = order.errors.slice(1).map((error, i) => Math.log2(order.errors[i] / error))
    assert.ok(Math.abs(pairs.reduce((sum, p) => sum + p, 0) / pairs.length - order.order) < 0.15, order.method + ': two-point orders agree with the fit')
  }
  assert.ok(byId['physics-sim-drag-predict'].explanation.includes('e^(−3.27)'))
  assert.ok(!byId['physics-sim-drag-predict'].explanation.includes('e^(−0.327)'))
})
