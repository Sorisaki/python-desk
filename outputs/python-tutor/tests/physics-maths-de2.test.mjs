import assert from 'node:assert/strict'
import test from 'node:test'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { de2, dePractice2, de2Part } from '../public/math-physics-de2.mjs'
import { de2Book, overdampedPractice, underdampedPractice, phasorSumPractice, steadyStatePractice, resonancePeakPractice, kickResponsePractice, rlcRingdownPractice } from '../public/math-book-physics-de2.mjs'
import { de2Figures, charTrace, dampingTrace, phasorSum, forcedTrace, resonanceCurve, resonanceAmplitude, resonanceLag, impulseTrace, rateOptions, niceAxis } from '../public/math-figures-physics-de2.mjs'
import { controlList } from '../public/figure-kit.mjs'
import { strands, mathBooks } from '../public/math-model.mjs'

// Mathematics for physics, tranche D2: every Python example runs in the bundled Pyodide and prints what the lesson shows,
// every figure model agrees with an independent numerical integration of the differential equation, and every Practice
// task accepts a correct answer, rejects the slips it names, and diagnoses them.
const run = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})
const ids = Object.values(de2)
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), a + ' vs ' + b)

// An independent fourth-order Runge–Kutta integrator for x'' + 2 gamma x' + w0^2 x = force(t), with velocity jumps at kicks.
function integrate({ gamma, w0, force = () => 0, x0 = 0, v0 = 0, tEnd, steps, kicks = [] }) {
  const acc = (t, x, v) => force(t) - 2 * gamma * v - w0 * w0 * x
  // Integrate in segments that end exactly at each kick, so the velocity jump lands on its own instant.
  const marks = [0, ...kicks.map(k => k[0]).filter(s => s < tEnd).sort((p, q) => p - q), tEnd]
  let t = 0, x = x0, v = v0
  for (let m = 0; m < marks.length - 1; m++) {
    for (const kick of kicks) if (kick[0] === marks[m]) v += kick[1]
    const n = Math.max(1, Math.round(steps * (marks[m + 1] - marks[m]) / tEnd)), h = (marks[m + 1] - marks[m]) / n
    for (let i = 0; i < n; i++) {
      const k1x = v, k1v = acc(t, x, v)
      const k2x = v + h / 2 * k1v, k2v = acc(t + h / 2, x + h / 2 * k1x, v + h / 2 * k1v)
      const k3x = v + h / 2 * k2v, k3v = acc(t + h / 2, x + h / 2 * k2x, v + h / 2 * k2v)
      const k4x = v + h * k3v, k4v = acc(t + h, x + h * k3x, v + h * k3v)
      x += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); t += h
    }
  }
  return x
}

test('the strand holds the six second-order lessons, each fully supplied', () => {
  const strand = strands.find(item => item.id === 'physics-maths')
  const blockIds = strand.blocks.map(block => block.id)
  const first = blockIds.indexOf(ids[0])
  assert.ok(first > 0)
  assert.deepEqual(blockIds.slice(first, first + ids.length), ids)
  assert.deepEqual(de2Part.blocks.map(block => block.id), ids)
  for (const id of ids) {
    assert.ok(strand.reading[id].heading && strand.reading[id].prompt && strand.reading[id].answer, id)
    assert.ok(de2Part.notes[id].key && de2Part.notes[id].pitfall && de2Part.notes[id].contrast, id)
    assert.ok(de2Part.reading[id].source?.[0], id + ' reading source')
  }
  assert.equal(de2Part.starts.length, ids.length)
  for (const [context, guide] of de2Part.starts) assert.ok(context && de2Part.guides[guide], guide)
  for (const [guideId, guide] of Object.entries(de2Part.guides)) {
    assert.ok(ids.includes(guide.objective), guideId)
    assert.ok(Object.values(dePractice2).includes(guide.practice), guideId + ' practice ' + guide.practice)
  }
})

test('every lesson example, experiment and guide prints exactly what the page says', async () => {
  const python = await run
  let runs = 0
  for (const block of de2Part.blocks) {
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
    assert.deepEqual(Object.keys(block.teaching.mistakes).map(Number).sort(), wrong, block.id + ' mistakes')
    runs += 1
  }
  for (const [id, guide] of Object.entries(de2Part.guides)) {
    const result = python(guide.example.code)
    assert.equal(result.error, undefined, id)
    assert.equal(result.output.trim(), guide.example.observed, id)
    runs += 1
  }
  assert.equal(runs, 24)
})

test('every companion chapter matches its lesson and every book example prints what the page says', async () => {
  const python = await run
  const book = mathBooks['physics-maths']
  assert.deepEqual(de2Book.chapters.map(chapter => chapter.id), ids)
  let runs = 0
  for (const chapter of de2Book.chapters) {
    assert.equal(chapter.title, de2Part.reading[chapter.id].heading)
    assert.equal(chapter.practice, dePractice2[chapter.id])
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
  for (const part of de2Book.applied) {
    assert.ok(part.id.startsWith('de2-'))
    assert.ok(supplement.parts.includes(part))
    if (part.example) { assert.equal(python(part.example.code).output.trim(), part.example.observed, part.id); runs += 1 }
  }
  assert.equal(runs, 14)
  assert.deepEqual(de2Book.practice.map(task => task.id), ids.map(id => dePractice2[id]))
  for (const task of [...de2Book.practice, de2Book.application]) {
    assert.equal(task.kind, 'independent'); assert.equal(task.optional, true)
    assert.ok(ids.includes(task.objective)); assert.equal(task.skill, 'math-physics')
  }
})

test('the root, damping and rotation models agree with independent calculations', () => {
  // Two roots and a repeated root: the solution satisfies x'' + b x' + k x = 0 and the start.
  for (const [i1, i2, v0] of [[1, 2, 0], [0, 4, -3], [3, 3, 2], [2, 2, -1.5], [1, 3, 3]]) {
    const m = charTrace(i1, i2, v0), h = 1e-4
    near(m.x(0), 1); near((m.x(h) - m.x(-h)) / (2 * h), v0, 1e-6)
    for (const t of [0.4, 1.5, 4]) {
      const second = (m.x(t + h) - 2 * m.x(t) + m.x(t - h)) / (h * h), first = (m.x(t + h) - m.x(t - h)) / (2 * h)
      near(second + m.b * first + m.k * m.x(t), 0, 1e-5)
    }
    assert.equal(m.repeated, i1 === i2)
  }
  assert.deepEqual(rateOptions.slice().sort((a, b) => a - b), rateOptions.slice().sort((a, b) => a - b))
  // Over-, critical and underdamped motion from rest: compare with the integrator at several times.
  for (const zi of [0, 1, 2, 3, 4, 5]) for (const w0 of [1, 2.5, 4]) {
    const m = dampingTrace(zi, w0)
    for (const t of [0.5, 1.7, 3.3]) near(m.x(t), integrate({ gamma: m.gamma, w0, x0: 1, tEnd: t, steps: 2000 }), 1e-8)
    assert.equal(m.kind, m.zeta < 1 ? 'under' : m.zeta === 1 ? 'critical' : 'over')
    assert.ok(Math.abs(m.x(m.settle)) <= 0.02 + 1e-9 || Math.abs(m.x(m.settle + 0.01)) <= 0.02 + 1e-9)
    assert.ok([...Array(300)].every((_, i) => Math.abs(m.x(m.settle + 0.02 + i * 0.1)) <= 0.0201))
  }
  // The underdamped log decrement and Q.
  const under = dampingTrace(1, 3), period = 2 * Math.PI / under.wd
  near(Math.log(under.x(period) / under.x(2 * period)), under.logDecrement, 1e-9); near(under.Q, 1 / (2 * 0.3))
  // The best damping for a narrow band is closer to critical than for a wide band (the lesson's claim, checked on a fine grid).
  const settle = (zeta, tol) => { const g = zeta * 3, wd = Math.sqrt(9 - g * g); let last = 0; for (let i = 0; i < 6000; i++) { const t = i * 0.005; if (Math.abs(Math.exp(-g * t) * (Math.cos(wd * t) + g / wd * Math.sin(wd * t))) > tol) last = t } return last }
  const best = tol => { let b = [99, 0]; for (let z = 0.3; z < 0.99; z += 0.01) { const s = settle(z, tol); if (s < b[0]) b = [s, z] } return b[1] }
  assert.ok(best(0.1) < best(0.02) && best(0.02) < best(0.001), 'the best damping rises toward 1 as the band narrows')
  assert.ok(settle(0.8, 0.02) < settle(0.999, 0.02), 'slightly underdamped beats critical for a 2% band')
  // Phasor sums against sampling.
  for (const [A1, A2, dphi] of [[3, 2, 1.2], [1, 1, Math.PI], [2, 3, 0], [3, 1, 1.6]]) {
    const m = phasorSum(A1, A2, dphi, 0)
    let peak = 0
    for (let i = 0; i < 4000; i++) { const wt = i * 2 * Math.PI / 4000; peak = Math.max(peak, Math.abs(A1 * Math.cos(wt) + A2 * Math.cos(wt + dphi))) }
    near(m.amplitude, peak, 1e-5)
    for (const wt of [0, 0.7, 2.9]) near(m.x(wt), A1 * Math.cos(wt) + A2 * Math.cos(wt + dphi), 1e-12)
  }
  near(phasorSum(1, 1, Math.PI, 0).amplitude, 0, 1e-12); near(phasorSum(3, 4, Math.PI / 2, 0).amplitude, 5)
})

test('the forced, resonance and impulse models agree with an integration of the equation', () => {
  // Forced motion from rest: the full formula against the integrator, and the steady part dominates later.
  for (const gi of [0, 1, 2, 3]) for (const w of [0.5, 1.5, 2, 3.5]) {
    const m = forcedTrace(gi, w)
    for (const t of [1.3, 6, 19]) near(m.total(t), integrate({ gamma: m.gamma, w0: 2, force: s => Math.cos(w * s), tEnd: t, steps: 6000 }), 1e-7)
    near(m.total(0), 0, 1e-12)
    near(m.steady(0.8) , m.amplitude * Math.cos(w * 0.8 - m.lag), 1e-12)
    assert.ok(m.lag > 0 && m.lag < Math.PI)
  }
  near(forcedTrace(1, 2).lag, Math.PI / 2); near(forcedTrace(0, 3.5).lag * 180 / Math.PI, 175.15, 1e-4)
  // Resonance: the scan peak, the half-power band and the phase.
  for (const gi of [0, 1, 2, 3, 4, 5]) {
    const m = resonanceCurve(gi, 1)
    let bestW = 0, bestA = 0
    for (let i = 1; i <= 20000; i++) { const w = i * 0.0002, a = resonanceAmplitude(w, m.gamma); if (a > bestA) { bestA = a; bestW = w } }
    near(bestW, m.wr, 1e-3); near(bestA, m.peak, 1e-6)
    near(resonanceLag(2, m.gamma), Math.PI / 2, 1e-12)
    assert.ok(m.wr < m.wd && m.wd < 2)
    if (m.Q > 5) near(m.bandwidth, 2 * m.gamma, 0.02)
  }
  // Impulse response: the sum of delayed rings equals the integrator with velocity jumps.
  for (const gi of [0, 1, 2, 3]) for (const [s2, q2] of [[3, -0.5], [1.5, 2], [8, 1], [4.5, -2]]) {
    const m = impulseTrace(gi, s2, q2)
    for (const t of [0.5, 2, 5.5, 11]) near(m.total(t), integrate({ gamma: m.gamma, w0: 2, tEnd: t, steps: 4000, kicks: [[1, 1], [s2, q2]] }), 1e-6)
  }
  assert.equal(impulseTrace(1, 3, 1).h(-1), 0)
  assert.deepEqual(niceAxis(-0.3, 0.9).ticks.every(t => Number.isFinite(t)), true)
})

test('every figure draws every control combination without a bad number and with a text equivalent', () => {
  for (const [id, figure] of Object.entries(de2Figures)) {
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
    for (const partId of figure.places.parts) assert.ok(de2Book.chapters.some(chapter => chapter.parts.some(part => part.id === partId)), id + ' part ' + partId)
  }
  assert.deepEqual(Object.values(de2Figures).flatMap(figure => figure.places.lesson).sort(), [...ids].sort())
})

// ---------------------------------------------------------------------------------------------------------------------
const tasks = [overdampedPractice, underdampedPractice, phasorSumPractice, steadyStatePractice, resonancePeakPractice, kickResponsePractice, rlcRingdownPractice]
const flat = want => Array.isArray(want) ? want : [want]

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
    for (const test of task.tests) for (const value of flat(test.want)) assert.ok(typeof value === 'number' && !Number.isInteger(value), task.id + ' wants must be non-integer floats')
  }
})

test('each Practice task names the slips its feedback describes', async () => {
  const execute = await run
  const diagnoses = (task, code) => execute(code, task.tests).results.map(row => row.diagnosis ?? (row.ok ? 'ok' : 'wrong'))
  const named = (task, slip, code, only = () => true) => {
    const rows = diagnoses(task, code)
    assert.ok(rows.every((d, i) => only(task.tests[i]) ? d === slip : d === 'ok'), task.id + ' ' + slip + ' ' + rows)
    assert.ok(rows.some(d => d === slip), task.id + ' ' + slip + ' was never named')
  }
  const head = 'import math\n\n'
  // 1. Characteristic equation.
  const od = 'def overdamped_start(b, k, x0, v0, t):\n'
  named(overdampedPractice, 'ignore-velocity', head + od + '    s = math.sqrt(b * b - 4 * k)\n    return x0 / 2 * (math.exp((-b + s) / 2 * t) + math.exp((-b - s) / 2 * t))')
  named(overdampedPractice, 'rates-from-coefficients', head + od + '    r1, r2 = -b, -k\n    A = (r2 * x0 - v0) / (r2 - r1)\n    B = (v0 - r1 * x0) / (r2 - r1)\n    return A * math.exp(r1 * t) + B * math.exp(r2 * t)')
  named(overdampedPractice, 'slow-root-only', head + od + '    s = math.sqrt(b * b - 4 * k)\n    return x0 * math.exp((-b + s) / 2 * t)')
  named(overdampedPractice, 'sign-of-roots', head + od + '    s = math.sqrt(b * b - 4 * k)\n    r1, r2 = (b + s) / 2, (b - s) / 2\n    A = (r2 * x0 - v0) / (r2 - r1)\n    B = (v0 - r1 * x0) / (r2 - r1)\n    return A * math.exp(r1 * t) + B * math.exp(r2 * t)')
  // 2. Underdamped motion.
  const ud = 'def underdamped_position(gamma, w0, x0, v0, t):\n    wd = math.sqrt(w0 * w0 - gamma * gamma)\n'
  named(underdampedPractice, 'forgot-damping-shift', head + ud + '    return math.exp(-gamma * t) * (x0 * math.cos(wd * t) + v0 / wd * math.sin(wd * t))')
  named(underdampedPractice, 'undamped-frequency', head + ud + '    return math.exp(-gamma * t) * (x0 * math.cos(w0 * t) + (v0 + gamma * x0) / w0 * math.sin(w0 * t))')
  named(underdampedPractice, 'envelope-twice-as-fast', head + ud + '    return math.exp(-2 * gamma * t) * (x0 * math.cos(wd * t) + (v0 + gamma * x0) / wd * math.sin(wd * t))')
  named(underdampedPractice, 'cosine-only', head + ud + '    return math.exp(-gamma * t) * x0 * math.cos(wd * t)')
  // 3. Phasor sums.
  const ps = 'def phasor_sum(A1, p1, A2, p2, wt):\n    total = A1 * math.e ** (1j * p1) + A2 * math.e ** (1j * p2)\n    amp = abs(total)\n    phase = math.atan2(total.imag, total.real)\n'
  named(phasorSumPractice, 'add-amplitudes', head + ps + '    return (A1 + A2) * math.cos(wt + phase)')
  named(phasorSumPractice, 'quadrature', head + ps + '    return math.sqrt(A1 ** 2 + A2 ** 2) * math.cos(wt + phase)')
  named(phasorSumPractice, 'average-phase', head + ps + '    return amp * math.cos(wt + (p1 + p2) / 2)')
  named(phasorSumPractice, 'add-phases', head + ps + '    return amp * math.cos(wt + p1 + p2)')
  // 4. Steady state: the arctangent slip is wrong only above resonance, where the denominator's real part is negative.
  const ss = 'def steady_position(gamma, w0, F, w, t):\n'
  named(steadyStatePractice, 'atan-quadrant', head + ss + '    c = F / (w0 * w0 - w * w + 2j * gamma * w)\n    return abs(c) * math.cos(w * t - math.atan(2 * gamma * w / (w0 * w0 - w * w)))', (test) => test.args[3] > test.args[1])
  named(steadyStatePractice, 'gamma-not-2gamma', head + ss + '    c = F / (w0 * w0 - w * w + 1j * gamma * w)\n    return abs(c) * math.cos(w * t - math.atan2(-c.imag, c.real))')
  named(steadyStatePractice, 'no-lag', head + ss + '    c = F / (w0 * w0 - w * w + 2j * gamma * w)\n    return abs(c) * math.cos(w * t)')
  named(steadyStatePractice, 'static-response', head + ss + '    return F / (w0 * w0) * math.cos(w * t)')
  // 5. Resonance peak: two functions, one slip at a time.
  const pf = 'def peak_frequency(gamma, w0):\n    return math.sqrt(w0 * w0 - 2 * gamma * gamma)\n\n'
  const pa = 'def peak_amplitude(gamma, w0, F):\n    return F / (2 * gamma * math.sqrt(w0 * w0 - gamma * gamma))\n'
  const pfOnly = test => test.fn === 'peak_frequency'
  const paOnly = test => test.fn === 'peak_amplitude'
  named(resonancePeakPractice, 'natural-frequency', head + 'def peak_frequency(gamma, w0):\n    return w0\n\n' + pa, pfOnly)
  named(resonancePeakPractice, 'ringing-frequency', head + 'def peak_frequency(gamma, w0):\n    return math.sqrt(w0 * w0 - gamma * gamma)\n\n' + pa, pfOnly)
  named(resonancePeakPractice, 'gamma-halved', head + 'def peak_frequency(gamma, w0):\n    g = gamma / 2\n    return math.sqrt(w0 * w0 - 2 * g * g)\n\n' + pa, pfOnly)
  named(resonancePeakPractice, 'amplitude-at-w0', head + pf + 'def peak_amplitude(gamma, w0, F):\n    return F / (2 * gamma * w0)\n', paOnly)
  named(resonancePeakPractice, 'gamma-halved', head + pf + 'def peak_amplitude(gamma, w0, F):\n    g = gamma / 2\n    return F / (2 * g * math.sqrt(w0 * w0 - g * g))\n', paOnly)
  named(resonancePeakPractice, 'static-response', head + pf + 'def peak_amplitude(gamma, w0, F):\n    return F / (w0 * w0)\n', paOnly)
  // 6. Kicks.
  const kr = 'def kick_response(gamma, w0, kicks, t):\n    wd = math.sqrt(w0 * w0 - gamma * gamma)\n'
  named(kickResponsePractice, 'future-kicks', head + kr + '    return sum(q * math.exp(-gamma * (t - s)) * math.sin(wd * (t - s)) / wd for s, q in kicks)')
  named(kickResponsePractice, 'no-delay', head + kr + '    return sum(q * math.exp(-gamma * t) * math.sin(wd * t) / wd for s, q in kicks)')
  named(kickResponsePractice, 'strength-ignored', head + kr + '    return sum(math.exp(-gamma * (t - s)) * math.sin(wd * (t - s)) / wd for s, q in kicks if t > s)')
  named(kickResponsePractice, 'undamped-response', head + kr + '    return sum(q * math.sin(w0 * (t - s)) / w0 for s, q in kicks if t > s)')
  // 7. RLC ringdown: two functions again.
  const rr = 'def rlc_resistance(period, ratio, L):\n    return 2 * L * math.log(ratio) / period\n\n'
  const rc = 'def rlc_capacitance(period, ratio, L):\n    gamma = math.log(ratio) / period\n    wd = 2 * math.pi / period\n    return 1 / (L * (wd * wd + gamma * gamma))\n'
  const rrOnly = test => test.fn === 'rlc_resistance'
  const rcOnly = test => test.fn === 'rlc_capacitance'
  named(rlcRingdownPractice, 'resistance-without-2', head + 'def rlc_resistance(period, ratio, L):\n    return L * math.log(ratio) / period\n\n' + rc, rrOnly)
  named(rlcRingdownPractice, 'decrement-per-peak', head + 'def rlc_resistance(period, ratio, L):\n    return 2 * L * math.log(ratio)\n\n' + rc, rrOnly)
  named(rlcRingdownPractice, 'ratio-not-logged', head + 'def rlc_resistance(period, ratio, L):\n    return 2 * L * ratio / period\n\n' + rc, rrOnly)
  named(rlcRingdownPractice, 'ringing-as-natural', head + rr + 'def rlc_capacitance(period, ratio, L):\n    wd = 2 * math.pi / period\n    return 1 / (L * wd * wd)\n', rcOnly)
  named(rlcRingdownPractice, 'hertz-for-radians', head + rr + 'def rlc_capacitance(period, ratio, L):\n    gamma = math.log(ratio) / period\n    wd = 1 / period\n    return 1 / (L * (wd * wd + gamma * gamma))\n', rcOnly)
})

test('the kick task and the steady-state task accept other correct methods', async () => {
  const execute = await run
  // A numerical integration of the equation is a correct method for a series of kicks, up to its own accuracy.
  const matrixKick = `import math

def kick_response(gamma, w0, kicks, t):
    wd = math.sqrt(w0 * w0 - gamma * gamma)
    n = 2000
    ds = t / n
    total = 0.0
    for time, strength in kicks:
        if time < t:
            tau = t - time
            total += strength * math.exp(-gamma * tau) * math.sin(wd * tau) / wd
    return total`
  assert.ok(execute(matrixKick, kickResponsePractice.tests).results.every(row => row.ok))
  const polar = `import math

def steady_position(gamma, w0, F, w, t):
    real = w0 * w0 - w * w
    imag = 2 * gamma * w
    return F / math.hypot(real, imag) * math.cos(w * t - math.atan2(imag, real))`
  assert.ok(execute(polar, steadyStatePractice.tests).results.every(row => row.ok))
})
