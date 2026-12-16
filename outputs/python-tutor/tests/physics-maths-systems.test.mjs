import assert from 'node:assert/strict'
import test from 'node:test'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { strands, mathBooks } from '../public/math-model.mjs'
import { controlList } from '../public/figure-kit.mjs'
import { sys } from '../public/math-physics-systems-a.mjs'
import { systemsPart } from '../public/math-physics-systems.mjs'
import { sysPractice } from '../public/math-physics-systems-support.mjs'
import { systemsBook, platePractice, spiralPractice, propagatePractice, classifyPractice, coexistencePractice,
  slowestModePractice, modeFrequencyPractice } from '../public/math-book-physics-systems.mjs'
import { systemsFigures, plateTrace, plateBounds, spiralTrace, spiralBounds, expKinds, expModel, expmSeries, expBounds,
  classifyTD, pendulumTraces, truePeriod, modesModel, chainModes } from '../public/math-figures-physics-systems.mjs'

// Mathematics for physics, tranche D3 (systems and the phase plane): every Python example runs in the bundled Pyodide
// and prints what the lesson shows, every figure model agrees with an independent calculation, and every Practice task
// accepts a correct answer, rejects the slips it names, and diagnoses them.
const run = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})
const ids = Object.values(sys)
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), a + ' vs ' + b)
const range = (from, to, step) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step)

test('the strand holds the six systems blocks in order, each fully supplied', () => {
  const strand = strands.find(item => item.id === 'physics-maths')
  const blockIds = strand.blocks.map(block => block.id)
  const first = blockIds.indexOf(ids[0])
  assert.ok(first > 0)
  assert.deepEqual(blockIds.slice(first, first + ids.length), ids)
  assert.deepEqual(systemsPart.blocks.map(block => block.id), ids)
  for (const id of ids) {
    assert.ok(id.startsWith('de-'))
    assert.ok(strand.reading[id].heading && strand.reading[id].prompt && strand.reading[id].answer, id)
    assert.ok(systemsPart.notes[id].key && systemsPart.notes[id].pitfall && systemsPart.notes[id].contrast.why, id)
    assert.ok(systemsPart.reading[id].source?.[0], id + ' reading source')
  }
  assert.equal(systemsPart.starts.length, ids.length)
  for (const [context, guide] of systemsPart.starts) assert.ok(context && systemsPart.guides[guide], guide)
  const tasks = Object.values(sysPractice)
  for (const [guideId, guide] of Object.entries(systemsPart.guides)) {
    assert.ok(ids.includes(guide.objective), guideId)
    assert.ok(tasks.includes(guide.practice), guideId + ' practice ' + guide.practice)
  }
})

test('every lesson example and experiment prints exactly what the page says', async () => {
  const python = await run
  let runs = 0
  for (const block of systemsPart.blocks) {
    const lines = block.example.code.split('\n').length
    for (const goal of block.teaching.subgoals) {
      assert.ok(goal.lines[0] >= 1 && goal.lines[0] <= goal.lines[1] && goal.lines[1] <= lines, block.id + ' subgoal ' + goal.label)
    }
    const example = python(block.example.code)
    assert.equal(example.error, undefined, block.id)
    assert.equal(example.output.trim(), block.example.observed, block.id)
    assert.equal(block.teaching.experiment.inputs.length, 2, block.id)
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
  for (const [id, guide] of Object.entries(systemsPart.guides)) {
    const result = python(guide.example.code)
    assert.equal(result.error, undefined, id)
    assert.equal(result.output.trim(), guide.example.observed, id)
    runs += 1
  }
  assert.equal(runs, 24)
})

test('every companion chapter matches its lesson, and its examples print what the book says', async () => {
  const python = await run
  const book = mathBooks['physics-maths']
  const chapters = systemsBook.chapters
  assert.deepEqual(chapters.map(chapter => chapter.id), ids)
  let examples = 0
  for (const chapter of chapters) {
    assert.equal(chapter.title, systemsPart.reading[chapter.id].heading)
    assert.equal(chapter.lesson, chapter.id)
    assert.equal(chapter.practice, sysPractice[chapter.id])
    assert.ok(book.chapters.includes(chapter))
    assert.ok(chapter.parts.length >= 5 && chapter.parts.some(part => part.example) && chapter.parts.some(part => part.questions?.length))
    for (const part of chapter.parts) if (part.example) {
      const result = python(part.example.code)
      assert.equal(result.error, undefined, part.id)
      assert.equal(result.output.trim(), part.example.observed, part.id)
      examples += 1
    }
  }
  assert.equal(examples, 12)
  assert.deepEqual(systemsBook.practice.slice(0, 6).map(task => task.id), ids.map(id => sysPractice[id]))
  for (const task of systemsBook.practice) {
    assert.equal(task.kind, 'independent')
    assert.equal(task.optional, true)
    assert.ok(ids.includes(task.objective))
    assert.equal(task.skill, 'math-physics')
  }
})

test('every book example agrees with the closed forms the text quotes', () => {
  const part = (chapterId, id) => systemsBook.chapters.find(chapter => chapter.id === chapterId).parts.find(item => item.id === id)
  // The competition model at a = 0.5, b = 0.4: the printed fixed point and the hand-simplified Jacobian.
  const x = 0.5 / 0.8, y = 0.6 / 0.8
  near(x, 0.625); near(y, 0.75)
  assert.match(part(sys.linearise, 'jacobian-by-hand').example.observed, /0\.625 0\.75/)
  assert.match(part(sys.linearise, 'jacobian-by-hand').example.observed, /\[\[-0\.625, -0\.3125\], \[-0\.3, -0\.75\]\]/)
  // The radius of r′ = −r³ from 1 follows r₀/√(1 + 2r₀²t).
  assert.match(part(sys.linearise, 'where-linearisation-fails').example.observed, /100\.0 0\.0705 0\.0705/)
  near(1 / Math.sqrt(201), 0.0705, 1e-3)
  // Mass-weighted orthogonality of the shapes (1, −1) and (1, 2) for masses (2, 1).
  assert.equal(2 * 1 * 1 + 1 * (-1) * 2, 0)
  // Carbon dioxide: ω² = k/m_O and (k/m_O)(1 + 2 m_O / m_C).
  near(1 / 16 * (1 + 2 * 16 / 12), 0.229167, 1e-6)
})

// ---------------------------------------------------------------------------------------------------------------------
test('the plate figure solves the system and stays inside its frame', () => {
  const a = [[-4, 2], [1, -3]]
  for (const angle of range(0, 345, 15)) {
    const m = plateTrace(angle, 0)
    near(m.state[0], m.start[0]); near(m.state[1], m.start[1])
    for (const t of range(0, 1.5, 0.1)) {
      const h = 1e-6, [p, q] = [m.at(t + h), m.at(t - h)]
      const slope = [(p[0] - q[0]) / (2 * h), (p[1] - q[1]) / (2 * h)], here = m.at(t)
      near(slope[0], a[0][0] * here[0] + a[0][1] * here[1], 1e-6)
      near(slope[1], a[1][0] * here[0] + a[1][1] * here[1], 1e-6)
    }
    for (const [x, y] of m.path) assert.ok(x >= plateBounds[0] && x <= plateBounds[1] && y >= plateBounds[2] && y <= plateBounds[3], 'inside at ' + angle)
  }
  // A start on the slow line stays on it, a start on the fast line stays on that.
  for (const t of [0.2, 1]) {
    const slow = plateTrace(45, t).state, fast = plateTrace(Math.atan2(-1, 2) * 180 / Math.PI + 360, t).state
    near(slow[0], slow[1], 1e-9)
    near(fast[0] * -1, fast[1] * 2, 1e-9)
  }
})

test('the spiral figure solves the oscillator equation and stays inside its frame', () => {
  for (const gamma of range(0.2, 2, 0.2)) {
    const m = spiralTrace(gamma, 0), h = 1e-6
    near(m.state[0], 1); near(m.state[1], 0)
    for (const t of range(0, 6, 0.5)) {
      const [x, v] = m.at(t), [xp, vp] = m.at(t + h), [xm, vm] = m.at(t - h)
      near((xp - xm) / (2 * h), v, 1e-6)
      near((vp - vm) / (2 * h) + 2 * gamma * v + 5 * x, 0, 1e-5)
    }
    for (const [x, v] of m.path) assert.ok(x >= spiralBounds[0] && x <= spiralBounds[1] && v >= spiralBounds[2] && v <= spiralBounds[3])
    near(m.peakRatio, Math.exp(-2 * Math.PI * gamma / m.omega))
  }
})

test('the exponential figure agrees with a stepping loop, the area rule and the frame', () => {
  const step = (a, x, t) => {
    const f = y => [a[0][0] * y[0] + a[0][1] * y[1], a[1][0] * y[0] + a[1][1] * y[1]], n = 4000, h = t / n
    for (let i = 0; i < n; i++) {
      const k1 = f(x), k2 = f(x.map((v, j) => v + h / 2 * k1[j])), k3 = f(x.map((v, j) => v + h / 2 * k2[j])), k4 = f(x.map((v, j) => v + h * k3[j]))
      x = x.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]))
    }
    return x
  }
  for (const [kind, { a }] of expKinds.entries()) for (const t of range(0, 2, 0.25)) {
    const m = expModel(kind, t)
    const first = t ? step(a, [1, 0], t) : [1, 0], second = t ? step(a, [0, 1], t) : [0, 1]
    near(m.e[0][0], first[0], 1e-8); near(m.e[1][0], first[1], 1e-8); near(m.e[0][1], second[0], 1e-8); near(m.e[1][1], second[1], 1e-8)
    near(m.det, Math.exp((a[0][0] + a[1][1]) * t), 1e-9)
    const box = expBounds[kind]
    for (const [x, y] of m.corners) assert.ok(x >= box[0] && x <= box[1] && y >= box[2] && y <= box[3], 'inside')
  }
  // The defective case is exactly e^{-t/2} [[1, t], [0, 1]], the scalar case exactly e^{-t/2} I.
  const shear = expmSeries(expKinds[1].a, 2), s = Math.exp(-1)
  near(shear[0][0], s); near(shear[0][1], 2 * s); near(shear[1][0], 0); near(shear[1][1], s)
})

test('the trace–determinant figure agrees with the eigenvalues for every slider position', () => {
  for (const trace of range(-4, 4, 0.5)) for (const det of range(-2, 5, 0.5)) {
    const c = classifyTD(trace, det), disc = trace * trace - 4 * det
    if (det < 0) assert.equal(c.kind, 'saddle')
    else if (det === 0) assert.equal(c.kind, 'line of equilibria')
    else if (trace === 0) assert.equal(c.kind, 'centre')
    else {
      assert.equal(c.kind.startsWith(trace < 0 ? 'stable' : 'unstable'), true)
      assert.equal(c.kind.endsWith(disc > 0 ? 'node' : disc < 0 ? 'spiral' : 'degenerate node'), true)
    }
    if (c.real) {
      // Both eigenvalues satisfy λ² − Tλ + D = 0.
      for (const lam of c.eigen) near(lam * lam - trace * lam + det, 0, 1e-9)
    } else if (disc < 0) {
      near(c.eigen[0], trace / 2); near(c.eigen[1] ** 2, det - trace * trace / 4)
    }
  }
})

test('the pendulum figure agrees with a finer integration and the exact period', () => {
  for (const theta0 of [0.2, 1, 2.2, 3]) for (const damping of [0, 0.3]) {
    const m = pendulumTraces(theta0, damping)
    let state = [theta0, 0]
    const f = ([q, w]) => [w, -4 * Math.sin(q) - damping * w], h = 0.0005
    for (let i = 1; i <= 12000; i++) {
      const k1 = f(state), k2 = f(state.map((v, j) => v + h / 2 * k1[j])), k3 = f(state.map((v, j) => v + h / 2 * k2[j])), k4 = f(state.map((v, j) => v + h * k3[j]))
      state = state.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]))
      if (i % 2000 === 0) near(m.nonlinear[i / 200][1], state[0], 1e-6)
    }
    for (const [, angle] of m.nonlinear) assert.ok(Math.abs(angle) < 3.4)
    for (const [t, angle] of m.linear) near(angle, Math.exp(-damping * t / 2) * theta0 * (Math.cos(m.omega * t) + damping / (2 * m.omega) * Math.sin(m.omega * t)))
  }
  // Exact period of θ″ = −4 sin θ from rest at θ0: 2 ∫₀^{θ0} dθ / √(2·4 (cos θ − cos θ0)) × 2, by the substitution θ = 2 asin(k sin φ).
  for (const theta0 of [0.2, 1, 2.2, 3]) {
    const k = Math.sin(theta0 / 2), n = 20000
    let sum = 0
    for (let i = 0; i < n; i++) { const phi = (i + 0.5) / n * Math.PI / 2; sum += 1 / Math.sqrt(1 - k * k * Math.sin(phi) ** 2) }
    near(truePeriod(theta0), 4 / 2 * sum * (Math.PI / 2) / n, 1e-9)
  }
  near(truePeriod(1e-4), Math.PI, 1e-6)
})

test('the chain figure satisfies Kφ = λMφ and the two orthogonality statements', () => {
  for (const middle of range(0.5, 4, 0.5)) for (const mode of [0, 1, 2]) {
    const m = modesModel(middle, mode, 0), masses = [1, middle, 1]
    const k = [[2, -1, 0], [-1, 2, -1], [0, -1, 2]], lambda = m.omega ** 2
    for (let i = 0; i < 3; i++) near(k[i].reduce((sum, v, j) => sum + v * m.shape[j], 0), lambda * masses[i] * m.shape[i], 1e-9)
    near(Math.max(...m.shape.map(Math.abs)), 1)
    for (const w of m.weightedPairs) near(w, 0, 1e-9)
  }
  // With equal masses the plain test works too; with a heavy middle mass it does not.
  for (const c of modesModel(1, 0, 0).plainPairs) near(c, 0, 1e-9)
  assert.ok(modesModel(3, 0, 0).plainPairs.some(c => Math.abs(c) > 0.05))
  // The leaving-out-the-masses model gives different shapes when the masses differ.
  const right = chainModes([1, 2, 1], [1, 1, 1, 1]).shapes[0], wrong = chainModes([1, 2, 1], [1, 1, 1, 1], false).shapes[0]
  assert.ok(Math.abs(right[0] / right[1] - wrong[0] / wrong[1]) > 0.01)
})

test('every figure is placed on a real lesson and part', () => {
  assert.equal(Object.keys(systemsFigures).length, 6)
  for (const [id, figure] of Object.entries(systemsFigures)) {
    assert.ok(controlList(figure).length >= 2, id)
    assert.ok(ids.includes(figure.places.lesson[0]), id)
    const chapter = systemsBook.chapters.find(item => item.id === figure.places.lesson[0])
    assert.ok(chapter.parts.some(part => part.id === figure.places.parts[0]), id + ' part')
  }
})

// ---------------------------------------------------------------------------------------------------------------------
test('every Practice solution passes, and every starter does not', async () => {
  const execute = await run
  for (const task of systemsBook.practice) {
    const solved = execute(task.solution, task.tests)
    assert.equal(solved.error, undefined, task.id)
    assert.ok(solved.results.every(row => row.ok), task.id + ' ' + JSON.stringify(solved.results.filter(row => !row.ok)))
    const starter = execute(task.starter, task.tests)
    assert.ok(starter.results?.some(row => !row.ok) || starter.error, task.id + ' starter must not pass')
    assert.equal(task.study.feedback?.length ?? task.tests.length, task.tests.length, task.id)
    assert.ok(task.tests.length >= 4, task.id)
    for (const test of task.tests) {
      const wants = [test.want ?? test[2]].flat(2)
      for (const w of wants) if (typeof w === 'number') assert.ok(!Number.isInteger(w) || task === classifyPractice, task.id + ' integer want ' + w)
    }
  }
})

test('the plate task names its slips', async () => {
  const execute = await run
  const head = 'import math\n\ndef plate_temperature(a, x0, t):\n    (p, q), (r, s) = a\n    tr, det = p + s, p * s - q * r\n    d = math.sqrt(tr * tr / 4 - det)\n    l1, l2 = tr / 2 - d, tr / 2 + d\n'
  const answers = {
    'dot-coordinates': head + '    v1, v2 = [q, l1 - p], [q, l2 - p]\n    u1 = [x / math.hypot(*v1) for x in v1]\n    u2 = [x / math.hypot(*v2) for x in v2]\n    c1 = u1[0] * x0[0] + u1[1] * x0[1]\n    c2 = u2[0] * x0[0] + u2[1] * x0[1]\n    return c1 * math.exp(l1 * t) * u1[1] + c2 * math.exp(l2 * t) * u2[1]',
    'entrywise-exp': 'import math\n\ndef plate_temperature(a, x0, t):\n    return math.exp(t * a[1][0]) * x0[0] + math.exp(t * a[1][1]) * x0[1]',
    'swapped-modes': platePractice.solution.replace('c1 * math.exp(l1 * t) * v1[1] + c2 * math.exp(l2 * t) * v2[1]', 'c1 * math.exp(l2 * t) * v1[1] + c2 * math.exp(l1 * t) * v2[1]'),
    'decoupled-plate': 'import math\n\ndef plate_temperature(a, x0, t):\n    return x0[1] * math.exp(a[1][1] * t)'
  }
  for (const [slip, code] of Object.entries(answers)) {
    const result = execute(code, platePractice.tests)
    assert.equal(result.results[0].diagnosis ?? 'wrong', slip, slip)
  }
  // Any eigenvector scaling is fine.
  const scaled = platePractice.solution.replace('v1, v2 = [q, l1 - p], [q, l2 - p]', 'v1, v2 = [2 * q, 2 * (l1 - p)], [3 * q, 3 * (l2 - p)]')
  assert.ok(execute(scaled, platePractice.tests).results.every(row => row.ok))
})

test('the spiral task names its slips', async () => {
  const execute = await run
  const base = spiralPractice.solution
  const verdict = code => execute(code, spiralPractice.tests).results.map(row => row.diagnosis ?? (row.ok ? 'ok' : 'wrong'))
  assert.ok(verdict(base.replace('omega = math.sqrt(omega0_sq - gamma * gamma)', 'omega = math.sqrt(omega0_sq)')).includes('undamped-frequency'))
  assert.ok(verdict(base.replace('math.exp(-gamma * t) * (', '1 * (')).includes('no-envelope'))
  assert.ok(verdict(base.replace('(v0 + gamma * x0)', 'v0')).includes('forgot-gamma-shift'))
  assert.ok(verdict(base.replace('math.exp(-gamma * t)', 'math.exp(-2 * gamma * t)')).includes('double-decay'))
  // The complex-eigenvector route gives the same numbers.
  const alt = 'import math\n\ndef spiral_position(omega0_sq, gamma, x0, v0, t):\n    w = math.sqrt(omega0_sq - gamma ** 2)\n    a = x0\n    b = (v0 + gamma * x0) / w\n    return math.exp(-gamma * t) * (a * math.cos(w * t) + b * math.sin(w * t))'
  assert.ok(verdict(alt).every(v => v === 'ok'))
})

test('the propagation task rejects entrywise and diagonal-only shortcuts', async () => {
  const execute = await run
  const entrywise = 'import math\n\ndef propagate(a, x0, t):\n    n = len(x0)\n    return [sum(math.exp(a[i][j] * t) * x0[j] for j in range(n)) for i in range(n)]'
  assert.ok(execute(entrywise, propagatePractice.tests).results.some(row => !row.ok))
  // Eigenvalue-only: scalar exponentials of the diagonal entries.
  const diagonal = 'import math\n\ndef propagate(a, x0, t):\n    return [math.exp(a[i][i] * t) * x0[i] for i in range(len(x0))]'
  assert.ok(execute(diagonal, propagatePractice.tests).results.filter(row => !row.ok).length >= 5)
  // Too few terms fails the long-time case but passes the short ones.
  const short = propagatePractice.solution.replace('range(1, 80)', 'range(1, 4)')
  const rows = execute(short, propagatePractice.tests).results
  assert.ok(rows.some(row => !row.ok) && rows.some(row => row.ok))
  // The shear case: the repeated eigenvalue is fine for the series.
  assert.ok(execute(propagatePractice.solution, [propagatePractice.tests[0]]).results[0].ok)
})

test('the classification task needs the determinant test before the trace test', async () => {
  const execute = await run
  const base = classifyPractice.solution
  const swapped = base.replace('    if det < 0:\n        return "saddle"\n', '    if trace < 0 and det < 0:\n        return "stable node"\n')
  assert.ok(execute(swapped, classifyPractice.tests).results.some(row => !row.ok))
  const noParabola = base.replace('else "degenerate node"', 'else "spiral"')
  assert.ok(execute(noParabola, classifyPractice.tests).results.some(row => !row.ok))
  const trailing = base.replace('    if trace == 0:\n        return "centre"\n', '')
  assert.ok(execute(trailing, classifyPractice.tests).results.some(row => !row.ok))
})

test('the coexistence task names its slips', async () => {
  const execute = await run
  const base = coexistencePractice.solution
  const verdict = code => execute(code, coexistencePractice.tests).results.map(row => row.diagnosis ?? (row.ok ? 'ok' : 'wrong'))
  assert.ok(verdict('def coexistence_growth(a, b):\n    return 1.1').includes('origin-growth'))
  assert.ok(verdict(base.replace('return trace / 2 + math.sqrt(max(trace * trace / 4 - det, 0.0))', 'return max(j11, j22)')).includes('diagonal-only'))
  assert.ok(verdict('def coexistence_growth(a, b):\n    return max(-1, 1 - b)').includes('single-species'))
  assert.ok(verdict(base.replace('return trace / 2 + math.sqrt(max(trace * trace / 4 - det, 0.0))', 'return trace')).includes('trace-only'))
})

test('the mode tasks name their slips and accept any scale', async () => {
  const execute = await run
  const verdict = (task, code) => execute(code, task.tests).results.map(row => row.diagnosis ?? (row.ok ? 'ok' : 'wrong'))
  const base = slowestModePractice.solution
  assert.ok(verdict(slowestModePractice, base.replace('return shapes[0]', 'return [-10 * x for x in shapes[0]]')).every(v => v === 'ok'))
  assert.ok(verdict(slowestModePractice, base.replace('return shapes[0]', 'return shapes[-1]')).includes('fastest-mode'))
  assert.ok(verdict(slowestModePractice, base.replace('sym = [[k[i][j] / (root[i] * root[j]) for j in range(n)] for i in range(n)]', 'sym = k').replace('[y[i] / root[i] for i in range(n)]', 'y')).includes('ignore-masses'))
  assert.ok(verdict(slowestModePractice, base.replace('[y[i] / root[i] for i in range(n)]', 'y')).includes('scaled-coordinates'))
  const frequency = modeFrequencyPractice.solution
  assert.ok(verdict(modeFrequencyPractice, frequency.replace('math.sqrt(values[index])', 'values[index]')).includes('forgot-sqrt'))
  assert.ok(verdict(modeFrequencyPractice, frequency.replace('sym = [[k[i][j] / (root[i] * root[j]) for j in range(n)] for i in range(n)]', 'sym = k').replace('[y[i] / root[i] for i in range(n)]', 'y')).includes('ignore-masses'))
  assert.ok(verdict(modeFrequencyPractice, frequency.replace('values[index]', 'values[(index + 1) % n]').replace('def mode_frequency(masses, springs, index):\n    values', 'def mode_frequency(masses, springs, index):\n    n = len(masses)\n    values')).includes('next-mode'))
})
