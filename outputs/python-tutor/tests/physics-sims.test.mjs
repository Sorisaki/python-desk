import assert from 'node:assert/strict'
import test from 'node:test'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { physicsBook } from '../public/physics-course.mjs'
import { describePlot } from '../public/physics-sim-ui.mjs'
import { cleanSimParams, physicsSims, physicsSimsByPart, planSimRuns, plotSeries, readSimOutput, simProgram, simQuantities } from '../public/physics-sims.mjs'

// Every model is run in the same restricted Python as the practice runner: only math, no classes, a short builtin list.
const python = await loadPyodide()
python.runPython(harness)
python.runPython(`
import json
def _sim_test(code, params_json):
    namespace = {"__builtins__": {**CORE, "print": print, "__import__": import_core}}
    exec(compile_task(code), namespace)
    return json.dumps(namespace["simulate"](**json.loads(params_json)))
`)
const simTest = python.globals.get('_sim_test')
const runTask = python.globals.get('run_task')
const byId = Object.fromEntries(physicsSims.map(sim => [sim.id, sim]))
const g = 9.81

// Runs a model with the page's cleaned settings (plus any raw override that skips the page's option lists).
function simulate(sim, values = {}, raw = {}) {
  const params = { ...cleanSimParams(sim, values), ...raw }
  return JSON.parse(simTest(sim.python, JSON.stringify(params)).replace(/\bNaN\b|-?Infinity/g, 'null'))
}
const events = (data, kind) => data.events.filter(event => event.kind === kind)
const one = (data, kind) => { const list = events(data, kind); assert.equal(list.length, 1, `exactly one ${kind} event`); return list[0] }
const maxAbs = list => Math.max(...list.map(Math.abs))
const near = (actual, expected, tolerance, label) => assert.ok(Math.abs(actual - expected) <= tolerance, `${label ?? ''} ${actual} vs ${expected} (tolerance ${tolerance})`)

// ---- The contract -------------------------------------------------------------------------------------------
test('every simulation follows the physicsSims contract and attaches to a real lesson part', () => {
  const ids = new Set()
  for (const sim of physicsSims) {
    assert.ok(!ids.has(sim.id)); ids.add(sim.id)
    for (const key of ['id', 'title', 'chapter', 'part', 'python', 'params', 'quantities', 'breakIt', 'model', 'plots']) assert.ok(sim[key], `${sim.id} has ${key}`)
    const chapter = physicsBook.chapters.find(item => item.id === sim.chapter)
    assert.ok(chapter, sim.chapter + ' is a chapter')
    assert.ok(chapter.parts.some(part => part.id === sim.part), `${sim.part} is a part of ${sim.chapter}`)
    for (const quantity of sim.quantities) assert.ok(simQuantities.includes(quantity), quantity + ' is a shared quantity id')
    assert.match(sim.python, /def simulate\(/)
    assert.ok(!/\bclass\b|\bimport (?!math$)/m.test(sim.python), 'only math is imported and no classes are defined')
    assert.ok(sim.breakIt.length >= 2, 'at least two ways to break the model')
    for (const way of sim.breakIt) {
      assert.ok(way.id && way.label && way.breaks && way.why && way.set, way.id)
      for (const key of Object.keys({ ...way.set, ...way.baseline })) assert.ok(sim.params.some(param => param.key === key), `${way.id} sets a real parameter ${key}`)
    }
    for (const param of sim.params) {
      if (param.kind === 'range') assert.ok(param.min <= param.value && param.value <= param.max, param.key)
      else assert.ok(param.options.some(([value]) => value === param.value), param.key)
    }
  }
  assert.equal(physicsSimsByPart['physics-acceleration'].id, 'sim-drag')
  assert.equal(physicsSimsByPart['physics-spring-motion'].id, 'sim-spring')
  assert.equal(physicsSimsByPart['physics-circular'].id, 'sim-orbit')
  assert.equal(physicsSimsByPart['physics-impulse'].id, 'sim-collision')
})

test('simulation curves can be distinguished by line pattern without colour', () => {
  for (const sim of physicsSims) for (const plot of sim.plots) {
    const patterns = plot.curves.map(curve => curve.dash ?? 'solid')
    assert.equal(new Set(patterns).size, patterns.length, sim.id + ' / ' + plot.id)
  }
})

test('settings are clamped to their ranges and must be listed options', () => {
  const drag = byId['sim-drag']
  const cleaned = cleanSimParams(drag, { vt: 1e9, v0: 'abc', model: 'quadratic); import os', dt: 7, method: 'euler', extra: 1 })
  assert.equal(cleaned.vt, 60)
  assert.equal(cleaned.v0, 0)
  assert.equal(cleaned.model, 'quadratic')
  assert.equal(cleaned.dt, 0.05)
  assert.equal(cleaned.method, 'euler')
  assert.equal(cleaned.extra, undefined)
  assert.equal(cleanSimParams(drag, { dt: '1.5' }).dt, 1.5)
  const program = simProgram(drag, {}, { emit: ['v', 'v); import os', 'a b'] })
  assert.match(program, /_EMIT = \["v"\]/)
})

// ---- The runner path: one printed line within 8000 characters, in time ------------------------------------------
test('the program the page runs prints one line the page can read, for every chart of every model', async () => {
  for (const sim of physicsSims) {
    const batches = planSimRuns(sim)
    const covered = new Set(batches.flatMap(batch => batch.plots))
    assert.deepEqual([...covered].sort(), sim.plots.map(plot => plot.id).sort(), sim.id + ': every chart is in a run')
    for (const batch of batches) {
      const started = performance.now()
      const result = JSON.parse(runTask(simProgram(sim, {}, { emit: batch.emit }), 'null'))
      const elapsed = performance.now() - started
      assert.ok(!result.error, `${sim.id}: ${result.error}`)
      assert.ok(result.output.length < 8000 && !result.output.includes('[Output trimmed]'), `${sim.id} printed ${result.output.length} characters`)
      const data = readSimOutput(result.output)
      assert.ok(data, sim.id + ' output is readable')
      assert.ok(data.t.length >= 12 && data.t.length <= 120 + 3, `${sim.id} thinned to ${data.t.length} samples`)
      for (const name of batch.emit) assert.equal(data.series[name]?.length, data.t.length, `${sim.id}: series ${name}`)
      assert.ok(data.events.length > 0)
      assert.ok(elapsed < 2000, `${sim.id} took ${Math.round(elapsed)} ms against the 2.5 s limit`)
    }
  }
})

test('a run that prints too much is thinned until it fits, and a model that fails reports an error', () => {
  const orbit = byId['sim-orbit']
  const everything = orbit.plots.flatMap(plotSeries)
  const result = JSON.parse(runTask(simProgram(orbit, { orbits: 6, steps: 400 }, { emit: everything, points: 400 }), 'null'))
  const data = readSimOutput(result.output)
  assert.ok(data && result.output.length < 8000)
  assert.ok(data.t.length < 400 && data.t.length >= 12)
  const broken = JSON.parse(runTask(simProgram(orbit, {}, { emit: ['x_euler'], code: 'def simulate(**p):\n    return 1 / 0\n' }), 'null'))
  assert.match(broken.error, /ZeroDivisionError/)
  assert.equal(readSimOutput(broken.output), null)
  assert.equal(readSimOutput('no marker here'), null)
  assert.equal(readSimOutput('__SIM__{bad json'), null)
})

// ---- Drag ------------------------------------------------------------------------------------------------------
// Closed forms, written here independently of the Python: linear v = (v0 + vt)e^(-t/tau) - vt, and for quadratic
// falling v = -vt tanh(g t / vt), rising v = vt tan(atan(v0/vt) - g t/vt).
test('drag: the step method follows the closed form for linear and quadratic laws', () => {
  const linear = simulate(byId['sim-drag'], { model: 'linear', vt: 20, v0: 15, h0: 200 })
  const tau = 20 / g
  linear.t.forEach((t, i) => near(linear.series.v[i], (15 + 20) * Math.exp(-t / tau) - 20, 1e-5, 'linear v'))
  const fall = simulate(byId['sim-drag'], { model: 'quadratic', vt: 30, v0: 0, h0: 150 })
  fall.t.forEach((t, i) => near(fall.series.v[i], -30 * Math.tanh(g * t / 30), 1e-5, 'quadratic fall v'))
  const rise = simulate(byId['sim-drag'], { model: 'quadratic', vt: 30, v0: 40, h0: 10 })
  const phi0 = Math.atan(40 / 30)
  rise.t.forEach((t, i) => { if (t < 30 / g * phi0) near(rise.series.v[i], 30 * Math.tan(phi0 - g * t / 30), 1e-5, 'quadratic rise v') })
  assert.ok(maxAbs(fall.series.v_error) < 1e-5 && maxAbs(rise.series.v_error) < 1e-5, 'the Python closed form agrees with the one written here')
})

test('drag: terminal speed, apex and impact match their closed forms', () => {
  const fall = simulate(byId['sim-drag'], {})
  near(one(fall, 'terminal').t, 30 / g * Math.atanh(0.95), 0.01, 'time to 95% of terminal')
  const rise = simulate(byId['sim-drag'], { model: 'quadratic', vt: 30, v0: 40, h0: 10 })
  const apex = one(rise, 'apex')
  near(apex.t, 30 / g * Math.atan(40 / 30), 0.01, 'apex time')
  near(apex.y, 10 + 30 * 30 / (2 * g) * Math.log(1 + (40 / 30) ** 2), 0.01, 'apex height')
  const linear = simulate(byId['sim-drag'], { model: 'linear', vt: 20, v0: 0, h0: 100 })
  const tau = 20 / g
  const height = t => 100 + tau * 20 * (1 - Math.exp(-t / tau)) - 20 * t
  let low = 0, high = 30
  for (let i = 0; i < 80; i++) { const mid = (low + high) / 2; if (height(mid) > 0) low = mid; else high = mid }
  near(one(linear, 'impact').t, low, 0.01, 'impact time')
  near(one(linear, 'impact').v, -(20 * (1 - Math.exp(-low / tau))), 0.01, 'impact velocity')
  near(one(linear, 'terminal').t, tau * Math.log(20), 0.02, 'time to 95%')
  const vacuum = simulate(byId['sim-drag'], { model: 'none', h0: 150 })
  near(Math.abs(one(vacuum, 'impact').v), Math.sqrt(2 * g * 150), 0.01, 'no-drag impact speed')
})

test('drag: the slope of v is a, and the error shrinks like Δt for Euler and Δt⁴ for RK4', () => {
  const data = simulate(byId['sim-drag'], { model: 'linear', vt: 20 }, { dt: 0.01, method: 'rk4' })
  for (let i = 1; i < data.t.length - 1; i++) near(data.series.slope[i], (data.series.a[i] + data.series.a[i - 1]) / 2, 1e-4, 'slope against law')
  const error = (method, dt) => maxAbs(simulate(byId['sim-drag'], { model: 'linear', vt: 20 }, { method, dt }).series.v_error)
  const euler = [error('euler', 0.04) / error('euler', 0.02), error('euler', 0.02) / error('euler', 0.01)]
  for (const ratio of euler) near(ratio, 2, 0.15, 'Euler halves its error when Δt halves')
  const rk4 = error('rk4', 0.5) / error('rk4', 0.25)
  assert.ok(rk4 > 12 && rk4 < 20, 'RK4 error falls by about 2⁴ = 16: ' + rk4)
})

test('drag: the break-it settings break the properties they name', () => {
  const property = {
    'monotone-fall': data => data.series.v.every((v, i) => v <= 1e-9 && (i === 0 || v <= data.series.v[i - 1] + 1e-12)),
    'speed-below-terminal': (data, values) => maxAbs(data.series.v) < values.vt
  }
  const sim = byId['sim-drag']
  for (const way of sim.breakIt) {
    const base = { ...cleanSimParams(sim), ...way.baseline }, broken = { ...cleanSimParams(sim), ...way.set }
    assert.ok(property[way.breaks](simulate(sim, base), base), `${way.id}: holds at the baseline`)
    assert.ok(!property[way.breaks](simulate(sim, broken), broken), `${way.id}: fails at the break-it setting`)
  }
  const euler = simulate(sim, sim.breakIt[0].set)
  assert.ok(euler.series.v[2] > 0 && Math.abs(euler.series.v[4]) > Math.abs(euler.series.v[2]), 'the velocity changes sign and grows')
  const stable = (dt) => maxAbs(simulate(sim, { model: 'linear', vt: 5, method: 'euler' }, { dt, t_max: 12 }).series.v) < 20
  assert.ok(stable(0.9) && !stable(1.1), 'Euler on the linear law is stable below 2τ = 2 v_t/g and unstable above it')
})

// ---- Spring ----------------------------------------------------------------------------------------------------
test('spring: with β = 0 the motion is x₀ cos ω₀t and the period does not depend on amplitude', () => {
  for (const x0 of [0.03, 0.2]) {
    const data = simulate(byId['sim-spring'], { beta: 0, x0 })
    const w0 = Math.sqrt(50 / 0.5)
    data.t.forEach((t, i) => near(data.series.x[i], x0 * Math.cos(w0 * t), 1e-3 * x0 + 1e-9, 'x(t)'))
    for (const period of events(data, 'period')) near(period.measured, 2 * Math.PI / w0, 1e-3, 'period')
    near(maxAbs(data.series.a.map((a, i) => a + w0 * w0 * data.series.x[i])), 0, 1e-9, 'a = −ω₀² x')
    assert.ok(one(data, 'energy').drift_max < 1e-3)
  }
})

test('spring: a cubic term makes the period depend on amplitude, as the Lindstedt correction says', () => {
  const sim = byId['sim-spring']
  const period = (x0, beta) => events(simulate(sim, { x0, beta }), 'period')[0]
  const small = period(0.05, 2000), large = period(0.2, 2000)
  assert.ok(large.measured < 0.75 * small.measured, 'a bigger swing is faster for a stiffening spring')
  near(small.measured, small.corrected, 0.01 * small.measured, 'small swing against the first correction')
  assert.ok(Math.abs(large.measured - large.harmonic) > 0.3 * large.harmonic, 'the harmonic model fails at large amplitude')
  const soft = period(0.05, -5000)
  assert.ok(soft.measured > soft.harmonic, 'a softening spring is slower')
  // Independent check of the period: integrate with a tiny step in plain JavaScript (RK4) and find the first return to maximum.
  const reference = (x0, beta) => {
    const f = x => (-50 * x - beta * x ** 3) / 0.5
    let x = x0, v = 0, t = 0
    const h = 1e-5, crossings = []
    while (crossings.length < 2) {
      const step = (x1, v1) => [v1, f(x1)]
      const [a1, b1] = step(x, v), [a2, b2] = step(x + h / 2 * a1, v + h / 2 * b1), [a3, b3] = step(x + h / 2 * a2, v + h / 2 * b2), [a4, b4] = step(x + h * a3, v + h * b3)
      const nx = x + h / 6 * (a1 + 2 * a2 + 2 * a3 + a4), nv = v + h / 6 * (b1 + 2 * b2 + 2 * b3 + b4)
      if (x < 0 && nx >= 0) crossings.push(t + h * -x / (nx - x))
      x = nx; v = nv; t += h
    }
    return crossings[1] - crossings[0]
  }
  near(large.measured, reference(0.2, 2000), 5e-4, 'period at x₀ = 0.2')
  near(small.measured, reference(0.05, 2000), 5e-4, 'period at x₀ = 0.05')
})

test('spring: the step matrix has determinant 1 + ω²Δt² for Euler, exactly 1 for Verlet, below 1 for RK4', () => {
  const sim = byId['sim-spring'], w = Math.sqrt(100)
  for (const dt of [0.002, 0.01, 0.05]) {
    near(one(simulate(sim, { method: 'euler', beta: 0 }, { dt }), 'step_map').det, 1 + (w * dt) ** 2, 1e-12, 'Euler det')
    near(one(simulate(sim, { method: 'verlet', beta: 0 }, { dt }), 'step_map').det, 1, 1e-12, 'Verlet det')
    assert.ok(one(simulate(sim, { method: 'rk4', beta: 0 }, { dt }), 'step_map').det < 1)
  }
  const euler = simulate(sim, { method: 'euler', beta: 0 }, { dt: 0.01 })
  near(euler.series.E.at(-1) / euler.series.E[0], (1 + (w * 0.01) ** 2) ** 200, 1e-6, 'energy grows by det each step')
})

test('spring: the break-it settings break the properties they name', () => {
  const sim = byId['sim-spring']
  const property = {
    'harmonic-period': data => Math.abs(events(data, 'period')[0].measured - events(data, 'period')[0].harmonic) < 0.01 * events(data, 'period')[0].harmonic,
    'stays-bound': data => events(data, 'escape').length === 0 && maxAbs(data.series.x) < 0.2,
    'energy-conserved': data => one(data, 'energy').drift_max < 0.01
  }
  for (const way of sim.breakIt) {
    const base = { ...cleanSimParams(sim), ...way.baseline }, broken = { ...cleanSimParams(sim), ...way.set }
    assert.ok(property[way.breaks](simulate(sim, base), base), `${way.id}: holds at the baseline`)
    assert.ok(!property[way.breaks](simulate(sim, broken), broken), `${way.id}: fails at the break-it setting`)
  }
  const escaped = simulate(sim, { beta: -5000, x0: 0.15 })
  near(one(escaped, 'escape').barrier, Math.sqrt(50 / 5000), 1e-12, 'hilltop at √(k/|β|)')
  assert.equal(events(simulate(sim, { beta: -5000, x0: 0.09 }), 'escape').length, 0, 'inside the hilltop it stays bound')
})

// ---- Orbit -----------------------------------------------------------------------------------------------------
test('orbit: the exact solution is a Kepler ellipse, and RK4 with a fine step agrees with it', () => {
  const sim = byId['sim-orbit']
  const data = simulate(sim, { speed: 0.8, orbits: 2, steps: 400 })
  const info = one(data, 'orbit'), e = 1 - 0.64, a = 1 / (1 + e)
  near(info.e, e, 1e-12, 'eccentricity'); near(info.a, a, 1e-12, 'semi-major axis'); near(info.period, a ** 1.5, 1e-12, 'Kepler’s third law (years, AU)')
  near(info.perihelion, a * (1 - e), 1e-12); near(info.aphelion, 1, 1e-12)
  const r = data.t.map((_, i) => Math.hypot(data.series.x_exact[i], data.series.y_exact[i]))
  near(Math.min(...r), info.perihelion, 1e-3); near(Math.max(...r), info.aphelion, 1e-12)
  near(data.series.x_exact.at(-1), 1, 1e-9, 'back at the start after whole orbits'); near(data.series.y_exact.at(-1), 0, 1e-9)
  assert.ok(maxAbs(data.series.err_rk4) < 1e-6, 'two independent methods agree on the orbit')
  // Specific angular momentum x vy − y vx of the exact path, from central differences, is the same at every sample.
  const h = data.t[1] - data.t[0]
  const L = data.t.slice(1, -1).map((_, j) => { const i = j + 1; const vx = (data.series.x_exact[i + 1] - data.series.x_exact[i - 1]) / (2 * h), vy = (data.series.y_exact[i + 1] - data.series.y_exact[i - 1]) / (2 * h); return data.series.x_exact[i] * vy - data.series.y_exact[i] * vx })
  near(Math.max(...L) - Math.min(...L), 0, 2e-3, 'L constant along the exact orbit')
  near(info.momentum, 2 * Math.PI * 0.8, 1e-12, 'L = r v for a start on the x axis')
  const circle = simulate(sim, { speed: 1, orbits: 1, steps: 200 })
  near(one(circle, 'orbit').e, 0, 1e-12); near(maxAbs(circle.series.x_exact.map((x, i) => Math.hypot(x, circle.series.y_exact[i]) - 1)), 0, 1e-12, 'a circle')
  const fast = simulate(sim, { speed: 1.2, orbits: 1, steps: 200 })
  near(one(fast, 'orbit').perihelion, 1, 1e-12, 'starting faster than circular starts at the nearest point')
})

test('orbit: Euler spirals out, Verlet keeps energy bounded and angular momentum exact, RK4 is accurate', () => {
  const data = simulate(byId['sim-orbit'], {})
  const drift = Object.fromEntries(events(data, 'drift').map(d => [d.method, d]))
  assert.ok(drift.euler.dE_max > 0.2 && drift.euler.r_end > 1.5, 'Euler gains energy and its radius grows')
  assert.ok(drift.verlet.dE_max < 0.02 && drift.rk4.dE_max < 1e-3, 'Verlet and RK4 hold the energy')
  assert.ok(drift.verlet.dL_max < 1e-12, 'a central force gives Verlet exact angular momentum')
  assert.ok(drift.euler.dL_max > 0.1, 'Euler does not keep angular momentum')
  assert.ok(drift.rk4.err_end < drift.verlet.err_end && drift.verlet.err_end < drift.euler.err_end, 'errors rank RK4 < Verlet < Euler')
  assert.ok(Math.max(...data.series.dE_euler) === data.series.dE_euler.at(-1) || data.series.dE_euler.at(-1) > 0.4, 'Euler’s energy error grows over time')
  // Verlet's energy error stays bounded however long it runs: six orbits are no worse than three.
  const longer = events(simulate(byId['sim-orbit'], { orbits: 6 }), 'drift').find(d => d.method === 'verlet')
  assert.ok(longer.dE_max < 1.5 * drift.verlet.dE_max, 'bounded, not drifting')
})

test('orbit: the measured order is 1 for Euler, 2 for Verlet and 4 for RK4', () => {
  for (const speed of [0.8, 1.0, 1.2]) {
    const orders = Object.fromEntries(events(simulate(byId['sim-orbit'], { speed }), 'order').map(o => [o.method, o]))
    near(orders.euler.order, 1, 0.12, 'Euler order'); near(orders.verlet.order, 2, 0.05, 'Verlet order'); near(orders.rk4.order, 4, 0.2, 'RK4 order')
    for (const o of Object.values(orders)) for (let i = 1; i < o.errors.length; i++) assert.ok(o.errors[i] < o.errors[i - 1], 'error falls as the step shrinks')
  }
})

test('orbit: the break-it settings break the properties they name', () => {
  const sim = byId['sim-orbit']
  const drift = (data, method) => events(data, 'drift').find(d => d.method === method)
  const property = {
    'rk4-conserves-energy': data => drift(data, 'rk4').dE_max < 0.01,
    'verlet-tracks-planet': data => drift(data, 'verlet').err_end < 0.1
  }
  for (const way of sim.breakIt) {
    const base = { ...cleanSimParams(sim), ...way.baseline }, broken = { ...cleanSimParams(sim), ...way.set }
    assert.ok(property[way.breaks](simulate(sim, base)), `${way.id}: holds at the baseline`)
    assert.ok(!property[way.breaks](simulate(sim, broken)), `${way.id}: fails at the break-it setting`)
  }
  const coarse = simulate(sim, sim.breakIt[0].set)
  assert.ok(drift(coarse, 'verlet').dE_max < drift(coarse, 'rk4').dE_max, 'Verlet survives the coarse eccentric orbit better than RK4')
  const late = simulate(sim, sim.breakIt[1].set)
  near(drift(late, 'verlet').r_end, 1, 1e-3, 'Verlet stays on the circle')
  assert.ok(drift(late, 'verlet').err_end > 0.4, 'but it is far from where the planet is')
})

// ---- Collision -------------------------------------------------------------------------------------------------
test('collision: head-on results match the textbook formulas and the ledgers balance', () => {
  const sim = byId['sim-collision']
  for (const [m1, m2, v1, v2, e] of [[1, 2, 3, -1, 1], [1, 2, 3, -1, 0.4], [3, 0.5, 2, -4, 0.7], [2, 2, 5, 0, 1], [1, 1, 1, 0, 0]]) {
    const data = simulate(sim, { m1, m2, v1, v2, e })
    const contact = one(data, 'contact'), budget = one(data, 'budget')
    near(contact.v1_after[0], ((m1 - e * m2) * v1 + (1 + e) * m2 * v2) / (m1 + m2), 1e-12, 'v1′')
    near(contact.v2_after[0], ((m2 - e * m1) * v2 + (1 + e) * m1 * v1) / (m1 + m2), 1e-12, 'v2′')
    near(contact.v1_after[1], 0, 1e-12); near(contact.v2_after[1], 0, 1e-12)
    near(budget.px_after, budget.px_before, 1e-12, 'momentum')
    near(budget.ke_lost, 0.5 * (1 - e * e) * (m1 * m2 / (m1 + m2)) * (v1 - v2) ** 2, 1e-12, 'energy lost')
    near(budget.ke_lost, budget.predicted_lost, 1e-12)
    if (e === 1) near(budget.ke_after, budget.ke_before, 1e-12, 'elastic')
    // the contact time: disc 1 starts 2 m left of disc 2, the surfaces meet when the centres are one contact distance (0.5 m) apart
    near(contact.t, (2 - 0.5) / (v1 - v2), 1e-12, 'contact time')
  }
})

test('collision: the series show a momentum ledger that stays flat and an energy ledger that balances', () => {
  const data = simulate(byId['sim-collision'], { e: 0.4 })
  near(maxAbs(data.series.px.map(p => p - data.series.px[0])), 0, 1e-12, 'p constant')
  data.t.forEach((t, i) => near(data.series.ke[i] + data.series.thermal[i], data.series.ke[0], 1e-12, 'ke + thermal'))
  assert.ok(data.series.ke.at(-1) < data.series.ke[0] && data.series.thermal.at(-1) > 0)
  const times = data.t, contact = one(data, 'contact').t
  assert.equal(times.filter(t => t === contact).length, 2, 'the contact instant is sampled before and after, so the step is drawn')
  assert.deepEqual(times, [...times].sort((p, q) => p - q), 'time never runs backwards')
})

test('collision: the matrix S = I − (1 + e) n nᵀ in mass-weighted velocities carries the collision', () => {
  const sim = byId['sim-collision']
  for (const values of [{ e: 1 }, { e: 0.4 }, { e: 0 }, { offset: 0.6, e: 0.8, v2: 0 }]) {
    const data = simulate(sim, values), contact = one(data, 'contact'), eigen = one(data, 'eigen'), m = cleanSimParams(sim, values)
    const weigh = (v1, v2) => [Math.sqrt(m.m1) * v1[0], Math.sqrt(m.m1) * v1[1], Math.sqrt(m.m2) * v2[0], Math.sqrt(m.m2) * v2[1]]
    const before = weigh(contact.v1_before, contact.v2_before), after = weigh(contact.v1_after, contact.v2_after)
    const S = eigen.S
    const product = S.map(row => row.reduce((sum, value, j) => sum + value * before[j], 0))
    product.forEach((value, i) => near(value, after[i], 1e-12, 'S w = w′'))
    near(Math.hypot(...eigen.n), 1, 1e-12, 'n is a unit vector')
    S.forEach((row, i) => row.forEach((value, j) => near(value, S[j][i], 1e-14, 'S is symmetric')))
    near(eigen.det, -m.e, 1e-12)
    // n is an eigenvector with eigenvalue −e, and anything perpendicular to it is left alone.
    const Sn = S.map(row => row.reduce((sum, value, j) => sum + value * eigen.n[j], 0))
    Sn.forEach((value, i) => near(value, -m.e * eigen.n[i], 1e-12, 'S n = −e n'))
    near(eigen.n_after, -m.e * eigen.n_before, 1e-12, 'the n-component is multiplied by −e')
    const perpendicular = [-eigen.n[1], eigen.n[0], 0, 0]
    const projected = perpendicular.map((value, i) => value - eigen.n[i] * perpendicular.reduce((sum, p, j) => sum + p * eigen.n[j], 0))
    S.map(row => row.reduce((sum, value, j) => sum + value * projected[j], 0)).forEach((value, i) => near(value, projected[i], 1e-12, 'S fixes n⊥'))
    // The energy is the squared length of the weighted vector. S keeps it exactly when e = 1.
    const length = vector => vector.reduce((sum, value) => sum + value * value, 0) / 2
    if (m.e === 1) {
      near(length(after), length(before), 1e-12, 'a reflection keeps the energy')
      const SS = S.map(row => S[0].map((_, j) => row.reduce((sum, value, k) => sum + value * S[k][j], 0)))
      SS.forEach((row, i) => row.forEach((value, j) => near(value, i === j ? 1 : 0, 1e-12, 'S² = I')))
    }
  }
})

test('collision: a glancing blow changes only the velocity components along the line of centres', () => {
  const sim = byId['sim-collision']
  const data = simulate(sim, { offset: 0.8, e: 0.6, m1: 1, m2: 1, v2: 0 })
  const contact = one(data, 'contact'), budget = one(data, 'budget'), [cx, cy] = contact.normal
  near(Math.hypot(cx, cy), 1, 1e-12)
  const change = [contact.v1_after[0] - contact.v1_before[0], contact.v1_after[1] - contact.v1_before[1]]
  near(change[0] * cy - change[1] * cx, 0, 1e-12, 'the change is parallel to c')
  near(budget.py_after, budget.py_before, 1e-12, 'momentum y'); near(budget.px_after, budget.px_before, 1e-12, 'momentum x')
  assert.ok(Math.abs(contact.v1_after[1]) > 0.5, 'the disc is deflected sideways')
  // The contact geometry: at contact the centres are exactly one contact distance apart.
  const i = data.t.indexOf(contact.t)
  near(Math.hypot(data.series.x2[i] - data.series.x1[i], data.series.y2[i] - data.series.y1[i]), 0.5, 1e-9, 'discs just touch')
})

test('collision: discs that miss or are moving apart do not collide', () => {
  const sim = byId['sim-collision']
  assert.equal(events(simulate(sim, { v1: -1, v2: 2 }), 'miss').length, 1)
  assert.equal(events(simulate(sim, { v1: -1, v2: 2 }), 'contact').length, 0)
  const slow = simulate(sim, { v1: 0.5, v2: 0.25 }, {})
  assert.ok(events(slow, 'contact').length + events(slow, 'miss').length === 1)
})

test('collision: the break-it settings break the properties they name', () => {
  const sim = byId['sim-collision']
  const property = {
    'ke-conserved': data => one(data, 'budget').ke_lost < 1e-9,
    'bounce-apart': data => Math.abs(one(data, 'contact').separation - one(data, 'contact').closing) < 1e-9,
    'one-dimensional': data => Math.abs(one(data, 'contact').v1_after[1]) < 1e-9 && Math.abs(one(data, 'contact').v2_after[1]) < 1e-9
  }
  for (const way of sim.breakIt) {
    const base = { ...cleanSimParams(sim), ...way.baseline }, broken = { ...cleanSimParams(sim), ...way.set }
    assert.ok(property[way.breaks](simulate(sim, base)), `${way.id}: holds at the baseline`)
    assert.ok(!property[way.breaks](simulate(sim, broken)), `${way.id}: fails at the break-it setting`)
  }
  const sticky = one(simulate(sim, { e: 0 }), 'contact')
  near(sticky.v1_after[0], sticky.v2_after[0], 1e-12, 'with e = 0 they leave together')
})

test('drag: the summary states the Euler step bound only for Euler, as a bound near terminal speed', () => {
  const sim = byId['sim-drag']
  const euler = { ...cleanSimParams(sim), model: 'linear', vt: 20, method: 'euler' }, rk4 = { ...euler, method: 'rk4' }
  const data = simulate(sim, euler)
  const says = (values, pattern) => sim.summarize(data.events, values).some(line => pattern.test(line))
  assert.ok(says(euler, /Euler is stable near terminal speed only for Δt < 4\.08 s/))
  assert.ok(!says(rk4, /stable|Stable/) && says(rk4, /no fixed step is safe/))
  // The case Codex found: a fast quadratic launch at a low terminal speed blows up under RK4 inside the Euler bound.
  const fast = simulate(sim, { model: 'quadratic', vt: 5, v0: 60, method: 'rk4' }, { dt: 0.2 })
  assert.ok(events(fast, 'diverged').length > 0 || maxAbs(fast.series.v_error) > 1e3, 'the bound is not a guarantee')
})

// ---- Round 5: thinning keeps both sides of a jump, and charts do not hide large values -------------------------------
test('collision: thinning the output keeps both contact samples, so the velocity chart shows the instant jump', () => {
  const sim = byId['sim-collision']
  const values = { m1: 0.2, m2: 4.9, v1: 5.5, v2: -5.5, e: 0.55, offset: 0.85 }
  const full = simulate(sim, values)
  const hit = one(full, 'contact').t
  const pair = full.t.map((t, i) => [t, i]).filter(([t, i]) => i > 0 && full.t[i] - full.t[i - 1] === 0 && Math.abs(t - hit) < 1e-9)
  assert.ok(pair.length >= 1, 'the model places two samples at contact')
  for (const points of [120, 60, 30]) {
    const batch = planSimRuns(sim).find(item => item.plots.includes('velocity'))
    const result = JSON.parse(runTask(simProgram(sim, values, { emit: batch.emit, points }), 'null'))
    const data = readSimOutput(result.output)
    const close = data.t.findIndex((t, i) => i > 0 && t - data.t[i - 1] === 0 && Math.abs(t - hit) < 1e-3)
    assert.ok(close > 0, `both contact samples survive thinning to ${points}`)
    const vx = data.series[sim.plots.find(plot => plot.id === 'velocity').curves[0].series]
    assert.ok(Math.abs(vx[close] - vx[close - 1]) > 1e-3, 'the two samples straddle the velocity jump')
  }
})

test('drag: a chart of a diverging run reports the true size of the values instead of clipping them', () => {
  const sim = byId['sim-drag']
  const data = simulate(sim, { model: 'quadratic', vt: 5, v0: 60, method: 'rk4' }, { dt: 0.5 })
  const peak = Math.max(...data.series.v.filter(Number.isFinite).map(Math.abs))
  assert.ok(peak > 1e9, 'the run really grows past a billion')
  const text = describePlot(sim.plots[0], data)
  assert.ok(/\d{11,}|e\+?1\d/.test(text), 'the description quotes the huge value, not a clipped 10^9: ' + text)
  assert.ok(!/1000000000[^0-9]/.test(text), 'no clipped value')
})
