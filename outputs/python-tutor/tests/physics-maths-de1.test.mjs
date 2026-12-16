import assert from 'node:assert/strict'
import test from 'node:test'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { de1, dePractice1, de1Part, stepDef } from '../public/math-physics-de1.mjs'
import { de1Book, followFieldPractice, relaxationPractice, rampLagPractice, drainPractice, rk4DecayPractice, quadraticFallPractice } from '../public/math-book-physics-de1.mjs'
import { de1Figures, slopeTrace, wellTrace, wellRate, rcTrace, branchValue, lipschitzRatio, stepTrace, stepFactor } from '../public/math-figures-physics-de1.mjs'
import { controlList } from '../public/figure-kit.mjs'
import { strands, mathBooks } from '../public/math-model.mjs'

// Mathematics for physics, tranche D1: every Python example runs in the bundled Pyodide and prints what the lesson shows,
// every figure model agrees with an independent calculation, and every Practice task accepts a correct answer, rejects
// the slips it names, and diagnoses them.
const run = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})
const ids = Object.values(de1)
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), a + ' vs ' + b)

test('the strand holds the five first-order lessons, each fully supplied', () => {
  const strand = strands.find(item => item.id === 'physics-maths')
  const blockIds = strand.blocks.map(block => block.id)
  assert.deepEqual(blockIds.filter(id => id.startsWith('de-')).slice(0, 5), ids)
  assert.deepEqual(de1Part.blocks.map(block => block.id), ids)
  for (const id of ids) {
    assert.ok(strand.reading[id].heading && strand.reading[id].prompt && strand.reading[id].answer, id)
    assert.ok(de1Part.notes[id].key && de1Part.notes[id].pitfall && de1Part.notes[id].contrast, id)
    assert.ok(de1Part.reading[id].source?.[0], id + ' reading source')
  }
  assert.equal(de1Part.starts.length, ids.length)
  for (const [context, guide] of de1Part.starts) assert.ok(context && de1Part.guides[guide], guide)
  for (const [guideId, guide] of Object.entries(de1Part.guides)) {
    assert.ok(ids.includes(guide.objective), guideId)
    assert.ok(Object.values(dePractice1).includes(guide.practice), guideId + ' practice ' + guide.practice)
  }
})

test('every lesson example, experiment and guide prints exactly what the page says', async () => {
  const python = await run
  let runs = 0
  for (const block of de1Part.blocks) {
    const lines = block.example.code.split('\n').length
    for (const goal of block.teaching.subgoals) {
      assert.ok(goal.lines[0] >= 1 && goal.lines[0] <= goal.lines[1] && goal.lines[1] <= lines, block.id + ' subgoal ' + goal.label)
    }
    const example = python(block.example.code)
    assert.equal(example.error, undefined, block.id)
    assert.equal(example.output.trim(), block.example.observed, block.id)
    for (const input of block.teaching.experiment.inputs) {
      const result = python(input.code)
      assert.equal(result.error, undefined, block.id + ' ' + input.id)
      assert.equal(result.output.trim(), input.observed, block.id + ' ' + input.id)
      runs += 1
    }
    const wrong = block.checkpoint.options.map((_, index) => index).filter(index => index !== block.checkpoint.correct)
    assert.deepEqual(Object.keys(block.checkpoint.mistakes).map(Number).sort(), wrong, block.id + ' mistakes')
    runs += 1
  }
  for (const [id, guide] of Object.entries(de1Part.guides)) {
    const result = python(guide.example.code)
    assert.equal(result.error, undefined, id)
    assert.equal(result.output.trim(), guide.example.observed, id)
    runs += 1
  }
  assert.equal(runs, 20)
})

test('every companion chapter matches its lesson and every book example prints what the page says', async () => {
  const python = await run
  const book = mathBooks['physics-maths']
  assert.deepEqual(de1Book.chapters.map(chapter => chapter.id), ids)
  let runs = 0
  for (const chapter of de1Book.chapters) {
    assert.equal(chapter.title, de1Part.reading[chapter.id].heading)
    assert.equal(chapter.practice, dePractice1[chapter.id])
    assert.ok(book.chapters.includes(chapter))
    assert.ok(chapter.parts.filter(part => part.example).length >= 2, chapter.id)
    for (const part of chapter.parts) if (part.example) {
      const result = python(part.example.code)
      assert.equal(result.error, undefined, part.id)
      assert.equal(result.output.trim(), part.example.observed, part.id)
      runs += 1
    }
  }
  const supplement = book.chapters.find(chapter => chapter.id === 'mp-applied')
  for (const part of de1Book.applied) {
    assert.ok(part.id.startsWith('de1-'))
    assert.ok(supplement.parts.includes(part))
    if (part.example) { assert.equal(python(part.example.code).output.trim(), part.example.observed, part.id); runs += 1 }
  }
  assert.equal(runs, 11)
  assert.deepEqual(de1Book.practice.map(task => task.id), ids.map(id => dePractice1[id]))
  for (const task of [...de1Book.practice, de1Book.application]) {
    assert.equal(task.kind, 'independent')
    assert.equal(task.optional, true)
    assert.ok(ids.includes(task.objective))
    assert.equal(task.skill, 'math-physics')
  }
})

test('the step model and the shared Python agree with independent calculations', async () => {
  const python = await run
  // The exact solution of dv/dt = g - kv from v0 satisfies the equation (central difference) and the walk converges to it.
  const f = slopeTrace(0.5, 3, 0.25), h = 1e-6
  for (const t of [0.5, 2, 7]) near((f.exact(t + h) - f.exact(t - h)) / (2 * h), 9.8 - 0.5 * f.exact(t), 1e-6)
  assert.ok(Math.abs(slopeTrace(0.5, 3, 0.25).error) < Math.abs(slopeTrace(0.5, 3, 1).error) / 1.5)
  assert.equal(slopeTrace(0.5, 19.6, 1).error, 0, 'the equilibrium start stays put')
  // Euler multiplies by 1 - z, midpoint by 1 - z + z^2/2, RK4 by the degree-four Taylor polynomial of e^-z.
  const expTaylor = (z, n) => { let term = 1, total = 1; for (let k = 1; k <= n; k++) { term *= -z / k; total += term } return total }
  for (const z of [0.1, 0.5, 1.7]) {
    near(stepFactor(0, z), expTaylor(z, 1)); near(stepFactor(1, z), expTaylor(z, 2)); near(stepFactor(2, z), expTaylor(z, 4))
  }
  // Error ratio when the steps double: 2, 4 and 16 in the limit of small steps.
  for (const [method, order] of [[0, 1], [1, 2], [2, 4]]) near(stepTrace(method, 1, 64).ratio, 2 ** order, 0.05)
  // Stability: Euler grows for lambda h above 2, and RK4 survives a little longer.
  assert.equal(stepTrace(0, 25, 2).stable, false); assert.equal(stepTrace(0, 10, 16).stable, true)
  assert.equal(stepTrace(0, 25, 16).factor < 0, true)
  assert.equal(stepTrace(2, 21, 16).stable, true)
  assert.equal(stepTrace(2, 23, 16).stable, false)
  // The Python stepping functions the lessons share give the same factors.
  const result = python(stepDef + '\nprint(round(euler(lambda y: -2 * y, 1.0, 0.1, 1), 9), round(midpoint(lambda y: -2 * y, 1.0, 0.1, 1), 9), round(rk4(lambda y: -2 * y, 1.0, 0.1, 1), 9))')
  assert.equal(result.output.trim(), [stepFactor(0, 0.2), stepFactor(1, 0.2), stepFactor(2, 0.2)].map(x => Number(x.toFixed(9))).join(' '))
})

test('the phase line, RC and branching models agree with independent calculations', () => {
  const well = wellTrace(0.3, 0)
  assert.deepEqual(well.roots.map(root => Math.round(root.x * 1e6) / 1e6), [-1, 0, 1])
  assert.deepEqual(well.roots.map(root => root.stable), [true, false, true])
  assert.ok(Math.abs(well.finalX - 1) < 1e-6)
  assert.ok(Math.abs(wellTrace(-0.3, 0).finalX + 1) < 1e-6)
  // With the tilt c = 0.1 the watershed is the zero of x - x^3 + c near -0.101.
  const tilted = wellTrace(-0.5, 0.1), watershed = tilted.roots.find(root => !root.stable).x
  near(wellRate(watershed, 0.1), 0, 1e-9); assert.ok(Math.abs(watershed + 0.10103) < 1e-4)
  assert.ok(wellTrace(watershed + 0.01, 0.1).finalX > 0.9 && wellTrace(watershed - 0.01, 0.1).finalX < -0.9)
  // The RC output satisfies tau v' + v = V (central difference) and starts at 0, for both drives.
  for (const kind of [0, 1]) for (const tau of [0.5, 2, 4]) {
    const r = rcTrace(tau, kind, 1.5), h = 1e-6
    near(r.out(0), 0, 1e-12)
    for (const t of [0.3, 3, 9]) near(tau * (r.out(t + h) - r.out(t - h)) / (2 * h) + r.out(t), r.drive(t), 1e-6)
  }
  const ramp = rcTrace(2, 0, 1)
  near(ramp.drive(40) - ramp.out(40), 2, 1e-7)
  const sine = rcTrace(2, 1, 0.5)
  near(sine.amplitude, 1 / Math.sqrt(2)); near(sine.delay, Math.atan(1) / 0.5)
  let peak = 0
  for (let i = 0; i < 4000; i++) peak = Math.max(peak, Math.abs(sine.out(40 + i * 0.005)))
  near(peak, sine.amplitude, 1e-3)
  // Every branch of y' = 2 sqrt|y| solves the equation, and the Lipschitz ratio grows without bound.
  for (const c of [0, 0.5, 1.5, 2.5]) for (const t of [0.2, 1, 2.9]) {
    const h = 1e-6, slope = (branchValue(c, t + h) - branchValue(c, t - h)) / (2 * h)
    if (Math.abs(t - c) > 1e-3) near(slope, 2 * Math.sqrt(branchValue(c, t)), 1e-6)
  }
  near(lipschitzRatio(1e-6), 2000); near(lipschitzRatio(1), 2)
})

test('every figure draws every control combination without a bad number and with a text equivalent', () => {
  for (const [id, figure] of Object.entries(de1Figures)) {
    const controls = controlList(figure)
    const combos = (list, values = {}) => list.length ? (() => {
      const [c, ...rest] = list
      const options = c.type === 'select' ? c.options.map((_, i) => i) : Array.from({ length: Math.round((c.max - c.min) / (c.step ?? 1)) + 1 }, (_, i) => c.min + i * (c.step ?? 1))
      return options.flatMap(v => combos(rest, { ...values, [c.key]: v }))
    })() : [values]
    const all = combos(controls)
    assert.ok(all.length > 1 && all.length <= 2000, id + ' has ' + all.length + ' states')
    for (const state of all) {
      const out = figure.draw(state)
      for (const text of [out.plot, out.result, out.detail]) assert.doesNotMatch(String(text), /NaN|undefined|Infinity/, id + ' ' + JSON.stringify(state))
      assert.ok(out.result.length > 20, id)
    }
    assert.ok(figure.places.lesson.every(block => ids.includes(block)), id)
    for (const partId of figure.places.parts) assert.ok(de1Book.chapters.some(chapter => chapter.parts.some(part => part.id === partId)), id + ' part ' + partId)
  }
  assert.deepEqual(Object.values(de1Figures).flatMap(figure => figure.places.lesson).sort(), [...ids].sort())
})

// ---------------------------------------------------------------------------------------------------------------------
const tasks = [followFieldPractice, relaxationPractice, rampLagPractice, drainPractice, rk4DecayPractice, quadraticFallPractice]

test('every Practice solution passes, and every starter does not', async () => {
  const execute = await run
  for (const task of tasks) {
    const solved = execute(task.solution, task.tests)
    assert.equal(solved.error, undefined, task.id)
    assert.ok(solved.results.every(row => row.ok), task.id + ' ' + JSON.stringify(solved.results.filter(row => !row.ok)))
    const starter = execute(task.starter, task.tests)
    assert.ok(starter.results?.some(row => !row.ok) || starter.error, task.id + ' starter must not pass')
    assert.equal(task.study.feedback.length, task.tests.length, task.id)
    assert.ok(task.tests.length >= 4, task.id)
    for (const test of task.tests) assert.ok(!Number.isInteger(test.want), task.id + ' wants must be non-integer floats')
  }
})

test('each Practice task names the slips its feedback describes', async () => {
  const execute = await run
  const diagnoses = (task, code) => execute(code, task.tests).results.map(row => row.diagnosis ?? (row.ok ? 'ok' : 'wrong'))
  const named = (task, slip, code) => assert.ok(diagnoses(task, code).every(d => d === slip), task.id + ' ' + slip + ' ' + diagnoses(task, code))
  named(followFieldPractice, 'frozen-slope', 'def follow_field(g, k, v0, t_end, n):\n    return v0 + (g - k * v0) * t_end')
  named(followFieldPractice, 'exact-solution', 'import math\n\ndef follow_field(g, k, v0, t_end, n):\n    return g / k + (v0 - g / k) * math.exp(-k * t_end)')
  named(followFieldPractice, 'one-step-short', 'def follow_field(g, k, v0, t_end, n):\n    h = t_end / n\n    v = v0\n    for _ in range(n - 1):\n        v += (g - k * v) * h\n    return v')
  named(followFieldPractice, 'step-not-scaled', 'def follow_field(g, k, v0, t_end, n):\n    v = v0\n    for _ in range(n):\n        v += g - k * v\n    return v')
  named(relaxationPractice, 'linear-drag-guess', 'import math\n\ndef relaxation_time(g, c):\n    return math.sqrt(g / c) / g')
  named(relaxationPractice, 'rate-not-time', 'import math\n\ndef relaxation_time(g, c):\n    return 2 * math.sqrt(g * c)')
  named(relaxationPractice, 'terminal-speed', 'import math\n\ndef relaxation_time(g, c):\n    return math.sqrt(g / c)')
  named(relaxationPractice, 'slope-at-zero', 'def relaxation_time(g, c):\n    return 1 / (2 * c)')
  named(rampLagPractice, 'steady-lag-only', 'def ramp_output(a, tau, t):\n    return a * (t - tau)')
  named(rampLagPractice, 'no-lag', 'def ramp_output(a, tau, t):\n    return a * t')
  named(rampLagPractice, 'wrong-transient-sign', 'import math\n\ndef ramp_output(a, tau, t):\n    return a * (t - tau - tau * math.exp(-t / tau))')
  named(rampLagPractice, 'forgot-the-slope', 'import math\n\ndef ramp_output(a, tau, t):\n    return t - tau + tau * math.exp(-t / tau)')
  named(drainPractice, 'constant-rate', 'def drain_time(h0, k):\n    return h0 / k')
  named(drainPractice, 'missing-the-two', 'import math\n\ndef drain_time(h0, k):\n    return math.sqrt(h0) / k')
  named(drainPractice, 'depth-squared', 'def drain_time(h0, k):\n    return 2 * h0 / k')
  named(drainPractice, 'rate-form', 'import math\n\ndef drain_time(h0, k):\n    return 2 * math.sqrt(h0) * k')
  named(rk4DecayPractice, 'euler', 'def rk4_decay(lam, y0, h, steps):\n    return y0 * (1 - lam * h) ** steps')
  named(rk4DecayPractice, 'midpoint', 'def rk4_decay(lam, y0, h, steps):\n    return y0 * (1 - lam * h + (lam * h) ** 2 / 2) ** steps')
  named(rk4DecayPractice, 'plain-average', rk4DecayPractice.solution.replace('h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)', 'h / 4 * (k1 + k2 + k3 + k4)'))
  named(rk4DecayPractice, 'exact', 'import math\n\ndef rk4_decay(lam, y0, h, steps):\n    return y0 * math.exp(-lam * h * steps)')
  named(quadraticFallPractice, 'free-fall', 'def fall_speed(g, c, t):\n    return g * t')
  named(quadraticFallPractice, 'terminal-only', 'import math\n\ndef fall_speed(g, c, t):\n    return math.sqrt(g / c)')
  named(quadraticFallPractice, 'linear-drag-shape', 'import math\n\ndef fall_speed(g, c, t):\n    return math.sqrt(g / c) * (1 - math.exp(-math.sqrt(g * c) * t))')
  named(quadraticFallPractice, 'euler-coarse', 'def fall_speed(g, c, t):\n    v = 0.0\n    h = t / 100\n    for _ in range(100):\n        v += (g - c * v * v) * h\n    return v')
})

test('the quadratic-fall task accepts a different correct tool: a fine Runge–Kutta integration', async () => {
  const execute = await run
  const code = stepDef + `
def fall_speed(g, c, t):
    return rk4(lambda v: g - c * v * v, 0.0, t / 2000, 2000)`
  const result = execute(code, quadraticFallPractice.tests)
  assert.ok(result.results.every(row => row.ok), JSON.stringify(result.results))
  // A thousand RK4 steps are also enough, so the grader is not tuned to one step count.
  const fewer = execute(code.replace(/2000/g, '1000'), quadraticFallPractice.tests)
  assert.ok(fewer.results.every(row => row.ok), JSON.stringify(fewer.results))
})
