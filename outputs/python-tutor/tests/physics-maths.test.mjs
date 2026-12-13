import assert from 'node:assert/strict'
import test from 'node:test'
import { mathBooks, strands } from '../public/math-model.mjs'
import { mathGuides, mathNavigation } from '../public/math-guides.mjs'
import { mathNotes } from '../public/lesson-notes-math.mjs'
import { mathFigures } from '../public/math-figures.mjs'
import { tracks } from '../public/tracks.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { areaPrerequisites, physicsMathNeeds } from '../public/roadmap-prerequisites.mjs'
import { arrowScale, tangentReach, dragModel, gradientModel, impulseSum, kineticModel, pathWork, shmCoefficients, taylorModel } from '../public/math-figures-physics-calculus.mjs'
import { powerRatePractice, rodCentrePractice, sinTermsPractice, shmInitialPractice, dragSpeedPractice,
  trapForcePractice, quarterTurnPractice } from '../public/math-book-physics-calc.mjs'
import { maxAnglePractice } from '../public/math-book-physics.mjs'

// Independent checks for Mathematics for physics, tranche M1. Expected values are computed here, never read back
// from the module under test.
const strand = strands.find(entry => entry.id === 'physics-maths')
const book = mathBooks['physics-maths']
const calc = ['mp-calc-derivative-rules', 'mp-calc-ftc-substitution', 'mp-calc-taylor', 'mp-calc-exp-trig', 'mp-calc-first-order-ode', 'mp-calc-gradient', 'mp-calc-line-integral']
const runPython = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})
const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), a + ' vs ' + b)

test('the strand registers the M1 lessons with companions, notes, guides, starts and figures', () => {
  assert.ok(strand, 'physics-maths strand')
  assert.equal(strand.skill, 'math-physics')
  assert.deepEqual(strand.blocks.slice(0, 7).map(block => block.id), calc)
  assert.match(strand.courseNote, /not a full analysis course/)
  for (const id of calc) {
    assert.equal(book.chapters.find(chapter => chapter.id === id).title, strand.reading[id].heading)
    assert.ok(mathNotes[id], 'note ' + id)
    assert.ok(Object.values(mathFigures).some(figure => figure.places.lesson.includes(id)), 'figure ' + id)
  }
  assert.equal(mathNavigation['physics-maths'].starts.length, strand.blocks.length)
  for (const [, guide] of mathNavigation['physics-maths'].starts) assert.ok(mathGuides['physics-maths'][guide], guide)
  assert.equal(book.chapters.filter(chapter => !strand.blocks.some(block => block.id === chapter.id)).length, 1)
  const supplement = book.chapters.at(-1)
  assert.equal(supplement.id, 'mp-applied')
  for (const id of ['calc-pendulum-period', 'calc-rc-charging', 'calc-orbit-potential']) assert.ok(supplement.parts.some(part => part.id === id), id)
  const ids = tracks.math.bank.filter(task => task.skill === 'math-physics').map(task => task.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('physics parts name real lessons: every needed M1 lesson and physics part exists', () => {
  const physicsParts = new Set(tracks.physics.course.chapters.flatMap(chapter => chapter.blocks.map(block => block.id)))
  const lessons = new Set(strand.blocks.map(block => block.id))
  for (const [part, needs] of Object.entries(physicsMathNeeds)) {
    assert.ok(physicsParts.has(part), part + ' is a Physics lesson')
    assert.ok(needs.length && needs.every(id => lessons.has(id)), part + ' needs real lessons')
  }
  // The data lives beside, not inside, the planned-area list that the roadmap test locks to the planned map nodes.
  assert.ok(!areaPrerequisites.some(area => area.id === 'physics' || area.id === 'physics-maths'))
})

test('figure models agree with independent calculations', () => {
  // Kinetic energy of x = 0.3 sin 4t with m = 2: K = 0.5 m (A w cos wt)^2, dK/dt = -m A^2 w^3 sin cos.
  const K = t => 0.5 * 2 * (0.3 * 4 * Math.cos(4 * t)) ** 2
  const t = 0.4, h = 0.01
  close(kineticModel(t, h).rule, (K(t + 1e-6) - K(t - 1e-6)) / 2e-6, 1e-6)
  close(kineticModel(t, h).central, (K(t + h) - K(t - h)) / (2 * h))
  // Midpoint strips under 10 sin(pi t / 0.2) over [0, 0.2]: exact impulse 2 F0 T / pi = 1.27324.
  close(impulseSum(1).sum, 2.0)
  close(impulseSum(1000).sum, 4 / Math.PI * 0.2 * 10 / 2, 1e-6)
  assert.ok(Math.abs(impulseSum(8).error) < Math.abs(impulseSum(4).error) / 3.5)
  // Taylor: sin 0.5 = 0.479425538604203; three terms give 0.4794270833.
  close(taylorModel(0.5, 2).exact, 0.479425538604203)
  close(taylorModel(0.5, 2).approx, 0.5 - 0.5 ** 3 / 6 + 0.5 ** 5 / 120)
  // x0 = 0.2, v0 = 0.6, w = 3: b = 0.2, amplitude sqrt(0.08); the derivative at 0 is v0.
  const shm = shmCoefficients(0.2, 0.6, 3)
  close(shm.A, Math.sqrt(0.08))
  close((shm.position(1e-6) - shm.position(-1e-6)) / 2e-6, 0.6, 1e-6)
  // Drag: exact v = vt (1 - exp(-t/tau)); Euler error shrinks about in proportion to the step.
  const drag = dragModel(2, 0.5, 6)
  close(drag.vt, 39.2)
  close(drag.tau, 4)
  close(drag.exactEnd, 39.2 * (1 - Math.exp(-3)))
  assert.ok(Math.abs(dragModel(2, 0.5, 30).error) < Math.abs(drag.error) / 4)
  // Gradient of U = 2x^2 + xy + y^2 at (1, 1) is (5, 3); the force points the other way and is not along the line to the origin.
  const g = gradientModel(1, 1)
  assert.deepEqual(g.g, [5, 3])
  assert.deepEqual(g.force, [-5, -3])
  assert.ok(g.angle > 1 && g.angle < 15)
  // Work from (0,0) to (1,1): conservative field gives 1 on any path, the swirl gives -bend/3.
  for (const bend of [-1.5, 0, 1]) {
    close(pathWork(0, bend).work, 1, 1e-4)
    close(pathWork(1, bend).work, -bend / 3, 1e-4)
  }
})

test('the oscillator plot range grows with the amplitude so no displacement is clipped', () => {
  const draw = state => mathFigures.mpOscillator.draw(state).plot
  // Largest selectable motion: x0 = 0.5, v0 = 1.5, w = 1 gives amplitude 1.58 m, so the axis must reach 1.75 m.
  close(shmCoefficients(0.5, 1.5, 1).A, Math.hypot(0.5, 1.5))
  assert.ok(draw({ x0: 0.5, v0: 1.5, w: 1 }).includes('1.75'))
  assert.ok(draw({ x0: 0, v0: 1.5, w: 1 }).includes('1.5'))
  assert.ok(draw({ x0: 0.2, v0: 0.6, w: 3 }).includes('0.5'))
})

test('the oscillator tangent keeps the slope v0 and stays inside the plot', () => {
  // x0 = 0.5, v0 = 1.5, w = 6 gives amplitude 0.52, so the axis stops at 0.75 m and the segment must be shortened, not flattened.
  const lim = 0.75, reach = tangentReach(0.5, 1.5, lim)
  assert.ok(reach < 0.35)
  close((0.5 + 1.5 * reach - 0.5) / reach, 1.5)
  assert.ok(0.5 + 1.5 * reach <= lim + 1e-12)
  close(tangentReach(0.2, 0.6, 0.5), 0.35)
  close(tangentReach(-0.5, -1.5, 0.75), 0.25 / 1.5)
  assert.equal(tangentReach(0.1, 0, 0.5), 0.35)
})

test('gradient and force arrows share one scale and stay inside the plot over the whole control range', () => {
  for (let x = -2; x <= 2; x += 0.25) for (let y = -2; y <= 2; y += 0.25) {
    const { g } = gradientModel(x, y), scale = arrowScale(x, y, g)
    assert.ok(scale > 0 && scale <= 0.22)
    for (const sign of [1, -1]) {
      assert.ok(Math.abs(x + sign * scale * g[0]) <= 3.3 + 1e-9, 'x tip at ' + x + ', ' + y)
      assert.ok(Math.abs(y + sign * scale * g[1]) <= 3.3 + 1e-9, 'y tip at ' + x + ', ' + y)
    }
  }
  // At (2, 2) the gradient is (10, 6): the old fixed scale 0.22 put the tip at x = 4.2, outside a plot that ends at 3.
  assert.deepEqual(gradientModel(2, 2).g, [10, 6])
  close(arrowScale(2, 2, [10, 6]), 0.13)
  assert.equal(arrowScale(0, 0, [0, 0]), 0.22)
})

test('lesson tables and checkpoints agree with independent arithmetic', () => {
  const [rules, ftc, , , ode, grad] = strand.blocks
  // Block 1 table: dK/dt at t = 0.1, 0.2, 0.4 for m = 2, A = 0.3, w = 4.
  const rate = t => -2 * 0.3 ** 2 * 4 ** 3 * Math.sin(4 * t) * Math.cos(4 * t)
  const printed = text => Number(String(text).replace('−', '-'))
  const found = [0.1, 0.2, 0.4].map(time => rules.teaching.rows.find(row => printed(row[0]) === time))
  assert.ok(found.every(Boolean), 'a row for each sampled time')
  for (const row of found) close(printed(row[2]), rate(printed(row[0])), 1e-6)
  // Block 2 impulse: exact 2 F0 T / pi with F0 = 10 and T = 0.2.
  assert.ok(ftc.example.observed.includes(String(Math.round(2 * 10 * 0.2 / Math.PI * 1e5) / 1e5)))
  // Block 3 errors of the cubic Taylor model at 0.5: sin 0.5 - (0.5 - 0.5^3/6) is about 2.59e-4.
  assert.ok(Math.abs(Math.sin(0.5) - (0.5 - 0.125 / 6) - 2.5887e-4) < 1e-7)
  // Book table of the oscillator: both forms at t = 0.7 s with x0 = 0.2, v0 = 0.6, w = 3 give +0.0717 m.
  const oscillator = book.chapters.find(chapter => chapter.id === 'mp-calc-exp-trig').parts.find(part => part.id === 'oscillator-solutions')
  const at = (a, b, t) => a * Math.cos(3 * t) + b * Math.sin(3 * t)
  const value = at(0.2, 0.2, 0.7)
  close(value, 0.071673, 1e-5)
  close(0.2828 * Math.cos(3 * 0.7 - 0.7854), value, 1e-3)
  for (const row of oscillator.table.rows) assert.equal(Number(row[2].replace('−', '-')), Math.round(value * 1e4) / 1e4)
  // Block 5: terminal speed g m / b = 39.2 and time constant 4 s.
  assert.ok(ode.example.observed.includes('39.2'))
  // Block 6: force at (1, 1).
  assert.ok(grad.example.observed.length > 0)
})

test('the practice tasks accept the reference solution and name the usual slips', async () => {
  const run = await runPython
  const tasks = [powerRatePractice, rodCentrePractice, sinTermsPractice, shmInitialPractice, dragSpeedPractice, trapForcePractice, quarterTurnPractice, maxAnglePractice,
    strand.openingLab, strand.lab, strand.application, ...strand.diagnostics]
  for (const task of tasks) {
    assert.ok(run(task.solution, task.tests).results.every(row => row.ok), task.id)
    assert.ok(!run(task.starter, task.tests).results.every(row => row.ok), task.id + ' starter')
  }
  const diagnose = (task, code) => run(code, task.tests).results.find(row => !row.ok)?.diagnosis
  assert.equal(diagnose(powerRatePractice, 'import math\ndef kinetic_rate(m, A, w, t):\n    return -m * A ** 2 * w ** 2 * math.sin(w * t) * math.cos(w * t)'), 'forgot-inner-slope')
  assert.equal(diagnose(powerRatePractice, 'import math\ndef kinetic_rate(m, A, w, t):\n    return m * A ** 2 * w ** 3 * math.sin(w * t) * math.cos(w * t)'), 'sign')
  assert.equal(diagnose(dragSpeedPractice, 'import math\ndef speed_after(m, b, v0, t):\n    vt = m * 9.8 / b\n    return vt * (1 - math.exp(-b * t / m))'), 'forgot-initial-speed')
  assert.equal(diagnose(dragSpeedPractice, 'import math\ndef speed_after(m, b, v0, t):\n    vt = m * 9.8 / b\n    return vt + (v0 - vt) * math.exp(-m * t / b)'), 'inverted-time-constant')
  assert.equal(diagnose(quarterTurnPractice, 'import math\ndef quarter_turn_work(R, k):\n    return k * math.pi * R ** 2'), 'full-circle')
  assert.equal(diagnose(quarterTurnPractice, 'import math\ndef quarter_turn_work(R, k):\n    return k * math.pi * R / 2'), 'forgot-one-R')
  // Plausible mistakes on the hand-written tasks fail.
  const fails = (task, code) => !run(code, task.tests).results.every(row => row.ok)
  assert.ok(fails(rodCentrePractice, 'def rod(L, c):\n    return [c * L ** 3 / 3, L / 2]'), 'centre of a uniform rod is wrong here')
  assert.ok(fails(rodCentrePractice, 'def rod(L, c):\n    return [c * L ** 2 / 2, 2 * L / 3]'), 'integrating x, not x squared')
  assert.ok(fails(sinTermsPractice, sinTermsPractice.solution.replace('return n', 'return n + 1')), 'off by one')
  assert.ok(fails(shmInitialPractice, 'import math\ndef shm(x0, v0, w):\n    return [x0, v0, math.hypot(x0, v0)]'), 'speed used as a length')
  assert.ok(fails(trapForcePractice, 'def trap_force(x, y):\n    return [2 * x * y - 2, x * x + 6 * y]'), 'sign of the force')
  assert.ok(fails(trapForcePractice, 'def trap_force(x, y):\n    return [-(x * x + 6 * y), -(2 * x * y - 2)]'), 'swapped components')
  assert.ok(fails(maxAnglePractice, maxAnglePractice.solution.replace('/ exact > tol', '> tol')), 'absolute not relative error')
})

test('the energy tangent keeps its slope within the plot at every time setting', () => {
  for (let i = 0; i <= 30; i++) {
    const { K, rule } = kineticModel(i * 0.05, 0.1)
    for (const direction of [-1, 1]) {
      const dt = tangentReach(K, rule * direction, 1.6, 0)
      const end = K + direction * rule * dt
      assert.ok(dt > 0 && dt <= 0.35)
      assert.ok(end >= -1e-10 && end <= 1.6 + 1e-10)
    }
  }
})
