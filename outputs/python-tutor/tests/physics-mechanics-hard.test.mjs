import assert from 'node:assert/strict'
import test from 'node:test'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { physicsBook, physicsTrack } from '../public/physics-course.mjs'
import { physicsMisconceptions } from '../public/misconceptions-physics.mjs'
import { gateways, mechanicsHard, motionHard, forcesHard, conservationHard } from '../public/physics-mechanics-hard.mjs'
import { rungs } from '../public/physics-problems-mechanics.mjs'

const runPython = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases) => JSON.parse(execute(code, JSON.stringify(cases)))
})

const symbolic = mechanicsHard.filter(task => task.tests.some(row => row.judge))
const chapters = { 'physics-motion': motionHard, 'physics-forces': forcesHard, 'physics-conservation': conservationHard }

test('the hard Mechanics tasks are registered in the Physics bank with unique ids and a real part as objective', () => {
  const ids = physicsTrack.bank.map(entry => entry.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const task of mechanicsHard) {
    assert.ok(physicsTrack.bank.includes(task), task.id + ' is in the bank')
    assert.equal(physicsTrack.course.objectiveFor(task.objective)?.chapter.id, task.skill, task.id + ' objective belongs to its chapter')
    assert.ok(rungs[task.rung], task.id + ' rung')
    assert.equal(task.level, 'core', task.id)
    assert.equal(task.optional, true, task.id + ' is graded by Python, which the content checker requires to be optional')
    assert.ok(task.hints.length >= 2 && task.study.takeaway.length > 60, task.id)
  }
})

test('every chapter has a set-up problem on every part, two gateways, a tool-choice problem and a verify problem', () => {
  for (const [chapterId, tasks] of Object.entries(chapters)) {
    const chapter = physicsBook.chapters.find(entry => entry.id === chapterId)
    for (const part of chapter.parts) assert.ok(tasks.some(task => task.objective === part.id && task.rung === 'setup'), part.id + ' has a set-up problem')
    assert.equal(tasks.filter(task => task.gateway).length, 2, chapterId + ' gateways')
    assert.ok(tasks.some(task => task.rung === 'tool'), chapterId + ' tool-choice problem')
    assert.ok(tasks.some(task => task.rung === 'verify'), chapterId + ' verify problem')
    assert.deepEqual(gateways[chapterId], tasks.filter(task => task.gateway).map(task => task.id))
  }
  assert.ok(symbolic.length >= 3)
})

test('every task is graded at several parameter points and its slips map to catalogued beliefs', () => {
  for (const task of mechanicsHard) {
    assert.ok(task.tests.length >= 3, task.id + ' has at least three cases')
    for (const row of task.tests) {
      for (const tag of Object.values(row.judge?.tags ?? {})) assert.ok(physicsMisconceptions[tag], task.id + ' tag ' + tag)
    }
  }
  const tagged = symbolic.filter(task => Object.keys(task.tests[0].judge.tags).length)
  assert.ok(tagged.length >= 6, 'at least six tasks name a catalogued belief')
})

test('every solution passes, every starter fails, and every named slip is classified by its name', async () => {
  const run = await runPython
  for (const task of mechanicsHard) {
    const solved = run(task.solution, task.tests)
    assert.ok(solved.results.every(row => row.ok), task.id + ' solution: ' + JSON.stringify(solved.results.filter(row => !row.ok)))
    assert.ok(run(task.starter, task.tests).results.some(row => !row.ok), task.id + ' starter must fail')
  }
  for (const task of symbolic) {
    const fn = task.tests[0].fn
    const slips = Object.keys(task.tests[0].judge.others)
    assert.ok(slips.length >= 2, task.id + ' lists at least two slips')
    for (const slip of slips) {
      const table = task.tests.map(row => [row.args, row.judge.others[slip]])
      const code = `T = ${JSON.stringify(table)}\ndef ${fn}(*args):\n    for a, v in T:\n        if list(args) == a:\n            return v\n`
      const result = run(code, task.tests)
      assert.equal(result.results[0].ok, false, task.id + ' ' + slip + ' differs from the reference at the first point')
      assert.equal(result.results[0].diagnosis, slip, task.id + ' names ' + slip)
      assert.ok(result.caseDetail.hint.length > 30, task.id + ' ' + slip + ' has a hint')
      assert.ok(table.filter(([, value], i) => Math.abs(value - task.tests[i].want) > 1e-6).length >= 3, task.id + ' ' + slip + ' differs at three of the points')
    }
    for (const [name, code] of [['zero', `def ${fn}(*args):\n    return 0\n`], ['not-a-number', `def ${fn}(*args):\n    return 'x'\n`]]) {
      assert.equal(run(code, task.tests).results[0].diagnosis, name === 'zero' ? 'zero' : 'not-a-number', task.id + ' ' + name)
    }
  }
})

// Independent checks of the closed forms the references use.
const bySlug = id => mechanicsHard.find(task => task.id === 'physics-hard-' + id)
const want = (id, i = 0) => bySlug(id).tests[i]
const rk4 = (f, y, t, dt, steps) => {
  for (let i = 0; i < steps; i++) {
    const k1 = f(t, y), k2 = f(t + dt / 2, y.map((v, j) => v + dt / 2 * k1[j])), k3 = f(t + dt / 2, y.map((v, j) => v + dt / 2 * k2[j])), k4 = f(t + dt, y.map((v, j) => v + dt * k3[j]))
    y = y.map((v, j) => v + dt / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); t += dt
  }
  return y
}
const near = (actual, expected, label, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), label + ': ' + actual + ' vs ' + expected)

test('references agree with separate numerical integrations', () => {
  // Drag: integrate m v' = m g - k v by RK4 and compare speed and distance.
  for (const i of [0, 1, 2, 3]) {
    const [m, k, g, v0, t] = want('drag-speed', i).args
    const [v] = rk4((_, [v]) => [g - k / m * v], [v0], 0, t / 4000, 4000)
    near(want('drag-speed', i).want, v, 'drag speed ' + i, 1e-8)
    const [m2, k2, g2, t2] = want('drag-distance', i).args
    near(want('drag-distance', i).want, rk4((_, [v]) => [g2 - k2 / m2 * v, v], [0, 0], 0, t2 / 4000, 4000)[1], 'drag distance ' + i, 1e-8)
  }
  // Rocket: m v' = mu u - m g with m = m0 - mu t.
  for (const i of [0, 1, 2, 3]) {
    const [u, m0, mu, g, t] = want('rocket-speed', i).args
    near(want('rocket-speed', i).want, rk4((s, [v]) => [mu * u / (m0 - mu * s) - g], [0], 0, t / 4000, 4000)[0], 'rocket ' + i, 1e-8)
  }
  // Rain: d(m v)/dt = F, so integrating p and dividing by m gives v, whose slope is the acceleration.
  for (const i of [0, 1, 2, 3]) {
    const [F, m0, lam, v, t] = want('cart-rain', i).args
    // From rest the momentum is p = F t, so the velocity is v(s) = F s/(m0 + lam s). Its slope must match the formula.
    const velocityAt = s => F * s / (m0 + lam * s), h = 1e-6
    const slope = (velocityAt(t + h) - velocityAt(t - h)) / (2 * h)
    near(slope, (F - lam * velocityAt(t)) / (m0 + lam * t), 'rain slope ' + i, 1e-6)
    near(want('cart-rain', i).want, (F - lam * v) / (m0 + lam * t), 'rain reference ' + i)
  }
  // Projectile landing on a slope: step the trajectory until it meets the slope line.
  for (const i of [0, 1, 2, 3]) {
    const [v0, alpha, beta, g] = want('slope-range', i).args
    let t = 1e-9, lo = 1e-9, hi = 100
    const gap = s => v0 * Math.sin(alpha) * s - 0.5 * g * s * s - Math.tan(beta) * v0 * Math.cos(alpha) * s
    for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; gap(mid) > 0 ? lo = mid : hi = mid }
    t = (lo + hi) / 2
    near(want('slope-range', i).want, v0 * Math.cos(alpha) * t / Math.cos(beta), 'slope range ' + i, 1e-8)
  }
  // Landing time: root of the height.
  for (const i of [0, 1, 2, 3]) {
    const [v0, theta, h, g] = want('time-of-flight', i).args
    const y = s => h + v0 * Math.sin(theta) * s - 0.5 * g * s * s
    near(y(want('time-of-flight', i).want), 0, 'landing time ' + i, 1e-9)
  }
  // Small oscillation: finite-difference U'' at the minimum.
  for (const i of [0, 1, 2, 3]) {
    const [m, a, b] = want('curvature-frequency', i).args
    const U = x => a / x ** 12 - b / x ** 6, x0 = (2 * a / b) ** (1 / 6), h = 1e-4 * x0
    near((U(x0 + h) - U(x0 - h)) / (2 * h), 0, 'U prime at the minimum ' + i, 1e-4)
    const curvature = (U(x0 + h) - 2 * U(x0) + U(x0 - h)) / (h * h)
    near(want('curvature-frequency', i).want, Math.sqrt(curvature / m), 'omega ' + i, 1e-5)
  }
  // Rotating frame: a free particle moves in a straight line; rotate it into the frame and difference twice.
  for (const i of [0, 1, 2, 3]) {
    const [Om, sx, sy, ux, uy] = want('rotating-frame', i).args
    // Inertial straight line chosen so that at t = 0 it matches (sx, sy) with rotating-frame velocity (ux, uy):
    // v_inertial = s' + Om J s, with J s = (-sy, sx).
    const r0 = [sx, sy], v = [ux - Om * sy, uy + Om * sx]
    const frame = t => { const r = [r0[0] + v[0] * t, r0[1] + v[1] * t], c = Math.cos(Om * t), s = Math.sin(Om * t); return [c * r[0] + s * r[1], -s * r[0] + c * r[1]] }
    const h = 1e-3
    const ax = (frame(h)[0] - 2 * frame(0)[0] + frame(-h)[0]) / (h * h)
    near(want('rotating-frame', i).want, ax, 'rotating ax ' + i, 1e-5)
  }
  // Rotation: differentiate x(t) twice numerically.
  for (const i of [0, 1, 2, 3]) {
    const [x0, y0, w, t] = want('circular-rotation', i).args
    const x = s => x0 * Math.cos(w * s) - y0 * Math.sin(w * s), h = 1e-3
    near(want('circular-rotation', i).want, (x(t + h) - 2 * x(t) + x(t - h)) / (h * h), 'circular ax ' + i, 1e-5)
  }
  // Damped position: numerical derivative.
  for (const i of [0, 1, 2, 3]) {
    const [A, tau, w, t] = want('velocity-from-position', i).args
    const x = s => A * Math.exp(-s / tau) * Math.sin(w * s), h = 1e-6
    near(want('velocity-from-position', i).want, (x(t + h) - x(t - h)) / (2 * h), 'dx/dt ' + i, 1e-7)
  }
  // Quadratic drag: integrate v dv/dx until the speed reaches the fraction of terminal speed.
  for (const i of [0, 1, 2, 3]) {
    const [m, k, frac] = want('distance-to-fraction', i).args
    const g = 9.8, vt = Math.sqrt(m * g / k)
    const f = (_, [v, x]) => [g - k / m * v * v, v]
    let state = [0, 0], t = 0, dt = 1e-4
    while (state[0] < frac * vt) { state = rk4(f, state, t, dt, 1); t += dt }
    near(want('distance-to-fraction', i).want, state[1], 'distance to fraction ' + i, 2e-3)
  }
  // Distance travelled: numerical integral of |v|.
  for (const i of [0, 1, 2, 3]) {
    const [v0, k, T] = want('distance-reversal', i).args
    let s = 0; const n = 400000
    for (let j = 0; j < n; j++) s += Math.abs(v0 - k * (((j + 0.5) / n) * T) ** 2) * T / n
    near(want('distance-reversal', i).want, s, 'distance travelled ' + i, 1e-6)
  }
  // Path gap: numerical line integrals of F = (a y, b x).
  for (const i of [0, 1, 2, 3]) {
    const [a, b, X, Y] = want('path-gap', i).args
    const n = 200000
    let straight = 0, corner = 0
    for (let j = 0; j < n; j++) {
      const s = (j + 0.5) / n
      straight += (a * s * Y * X + b * s * X * Y) / n
      corner += b * X * (Y / n)
    }
    near(want('path-gap', i).want, straight - corner, 'path gap ' + i, 1e-6)
  }
  // Force from a potential: central difference.
  for (const i of [0, 1, 2, 3]) {
    const [a, b, x, y] = want('force-from-potential', i).args
    const U = (px, py) => a * px * px * py - b * py ** 3 / 3, h = 1e-6
    near(want('force-from-potential', i).want, -(U(x, y + h) - U(x, y - h)) / (2 * h), 'F_y ' + i, 1e-6)
  }
  // Collision: momentum and restitution hold for both carts' outputs.
  for (const i of [0, 1, 2, 3]) {
    const [m1, m2, v1, v2, e] = want('collide-velocity', i).args
    const u1 = want('collide-velocity', i).want, u2 = (m1 * v1 + m2 * v2 - m1 * u1) / m2
    near(m1 * u1 + m2 * u2, m1 * v1 + m2 * v2, 'momentum ' + i)
    near(u2 - u1, e * (v1 - v2), 'restitution ' + i)
  }
  // Dissipable energy: loss in a latch collision.
  for (const i of [0, 1, 2, 3]) {
    const [m1, m2, v1, v2] = want('com-energy', i).args
    const v = (m1 * v1 + m2 * v2) / (m1 + m2)
    near(want('com-energy', i).want, 0.5 * m1 * v1 ** 2 + 0.5 * m2 * v2 ** 2 - 0.5 * (m1 + m2) * v * v, 'latch loss ' + i)
  }
  // Pendulum: energy conservation after the impact.
  for (const i of [0, 1, 2, 3]) {
    const [m, M, v, g] = want('pendulum-rise', i).args
    const u = m * v / (m + M)
    near(want('pendulum-rise', i).want, u * u / (2 * g), 'rise ' + i)
  }
})

test('the collision map is diag(1, -e) in the basis of mass-weighted velocities', () => {
  for (const [m1, m2, v1, v2, e] of [[2, 4, 6, 0, 1], [1, 3, 5, -2, 0.6], [3, 1, -4, 2, 0.3]]) {
    const n = [Math.sqrt(m1), Math.sqrt(m2)], len = Math.hypot(...n), nh = n.map(x => x / len), perp = [-nh[1], nh[0]]
    const w = [Math.sqrt(m1) * v1, Math.sqrt(m2) * v2]
    const along = w[0] * nh[0] + w[1] * nh[1], across = w[0] * perp[0] + w[1] * perp[1]
    const after = [along * nh[0] - e * across * perp[0], along * nh[1] - e * across * perp[1]]
    const u1 = after[0] / Math.sqrt(m1)
    const task = bySlug('collide-velocity').tests.find(row => row.args.join() === [m1, m2, v1, v2, e].join())
    if (task) near(task.want, u1, 'eigenbasis result')
    near(u1, ((m1 - e * m2) * v1 + (1 + e) * m2 * v2) / (m1 + m2), 'closed form')
  }
})

test('the algebra problems are the Foundations shelf, and every rewritten part links its refreshers', async () => {
  const { mechanicsProblems, mechanicsCode } = await import('../public/physics-problems-mechanics.mjs')
  const { wavesCode } = await import('../public/physics-problems-waves.mjs')
  const { emCode } = await import('../public/physics-problems-em.mjs')
  for (const task of [...mechanicsProblems, ...mechanicsCode, ...wavesCode, ...emCode].filter(entry => !['physics-rigid-bodies', 'physics-oscillators', 'physics-coupled-oscillators', 'physics-wave-equation'].includes(entry.skill))) assert.equal(task.level, 'foundation', task.id)
  const linked = new Set()
  for (const chapterId of Object.keys(chapters)) {
    for (const part of physicsBook.chapters.find(entry => entry.id === chapterId).parts) {
      assert.ok(part.foundations?.length >= 1, part.id + ' links at least one refresher')
      for (const id of part.foundations) {
        const task = physicsTrack.bank.find(entry => entry.id === id)
        assert.ok(task, id + ' exists')
        assert.equal(task.level, 'foundation', id)
        assert.equal(task.skill, chapterId, id + ' stays in its chapter')
        linked.add(id)
      }
    }
  }
  const shelf = mechanicsProblems.filter(task => Object.keys(chapters).includes(task.skill))
  assert.ok(linked.size >= 20, 'most of the Motion, Forces and Conservation algebra problems are reachable from a lesson: ' + linked.size + ' of ' + shelf.length)
})

// Cheap wrong methods that once passed the fixtures: each must now fail somewhere.
test('cheap wrong methods that ignore a parameter or a regime are rejected', async () => {
  const run = await runPython
  const wrong = {
    'physics-hard-slope-range': ['range_on_slope', 'def range_on_slope(v0, alpha, beta, g):\n    phi = 0.7\n    t = 2 * v0 * math.sin(phi) / (g * math.cos(beta))\n    return v0 * math.cos(phi) * t - 0.5 * g * math.sin(beta) * t * t'],
    'physics-hard-drag-distance': ['fall_distance', 'def fall_distance(m, k, g, t):\n    g = 9.8\n    tau = m / k\n    vt = m * g / k\n    return vt * t - vt * tau * (1 - math.exp(-t / tau))'],
    'physics-hard-drag-speed': ['speed_at', 'def speed_at(m, k, g, v0, t):\n    vt = m * g / k\n    return vt - abs(v0 - vt) * math.exp(-k * t / m)'],
    'physics-hard-drag-speed-constant-g': ['speed_at', 'def speed_at(m, k, g, v0, t):\n    g = 9.8\n    vt = m * g / k\n    return vt + (v0 - vt) * math.exp(-k * t / m)'],
    'physics-hard-rocket-speed': ['rocket_speed', 'def rocket_speed(u, m0, mu, g, t):\n    return u * math.log(1 / (1 - 0.01 * t)) - g * t'],
    'physics-hard-pendulum-rise': ['rise_height', 'def rise_height(m, M, v, g):\n    return (m * v / (m + M)) ** 2 / 19.6'],
    'physics-hard-collision-verdict': ['classify_collision', 'def classify_collision(m1, v1, m2, v2, u1, u2):\n    if m1 * v1 + m2 * v2 != m1 * u1 + m2 * u2:\n        return 0\n    k0 = 0.5 * m1 * v1 ** 2 + 0.5 * m2 * v2 ** 2\n    k1 = 0.5 * m1 * u1 ** 2 + 0.5 * m2 * u2 ** 2\n    if k0 == k1:\n        return 3\n    return 1 if k1 > k0 else 2']
  }
  for (const [id, [, body]] of Object.entries(wrong)) {
    const task = mechanicsHard.find(entry => entry.id === id.replace('-constant-g', ''))
    assert.ok(task, id)
    const result = run('import math\n\n' + body, task.tests)
    assert.ok(result.results.some(row => !row.ok), id + ' wrong method must fail at least one case')
  }
})

// No parameter may be constant across a task's fixtures, or a hard-coded value would pass.
test('every argument of every symbolic task varies across its fixtures', () => {
  for (const task of symbolic) {
    const rows = task.tests.map(row => row.args)
    for (let i = 0; i < rows[0].length; i++) {
      assert.ok(rows.some(row => row[i] !== rows[0][i]), task.id + ' argument ' + i + ' is constant')
    }
  }
})
