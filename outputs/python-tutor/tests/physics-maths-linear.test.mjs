import assert from 'node:assert/strict'
import test from 'node:test'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { eliminateDef, lin, linPractice, linearPart } from '../public/math-physics-linear.mjs'
import { linearBook, principalDirectionPractice, middleMomentPractice, torquePractice, orthonormalPractice,
  solvePractice, framePractice, rotatePractice } from '../public/math-book-physics-linear.mjs'
import { linearFigures, crossTrace, frameTrace, rotationMatrix, rotationOrder, gramStep, cableTrace,
  symmetricTrace, inertiaTrace } from '../public/math-figures-physics-linear.mjs'
import { controlList } from '../public/figure-kit.mjs'
import { strands, mathBooks } from '../public/math-model.mjs'

// Mathematics for physics, tranche M2: every Python example runs in the bundled Pyodide and prints what the lesson shows,
// every figure model agrees with an independent calculation, and every Practice task accepts a correct answer, rejects
// the slips it names, and diagnoses them.
const run = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})
const ids = Object.values(lin)
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), a + ' vs ' + b)

test('the strand holds the seven linear algebra blocks after the calculus blocks, each fully supplied', () => {
  const strand = strands.find(item => item.id === 'physics-maths')
  const blockIds = strand.blocks.map(block => block.id)
  assert.deepEqual(blockIds.slice(7, 14), ids)
  assert.deepEqual(linearPart.blocks.map(block => block.id), ids)
  for (const id of ids) {
    assert.ok(id.startsWith('mp-lin-'))
    assert.ok(strand.reading[id].heading && strand.reading[id].prompt && strand.reading[id].answer, id)
    assert.ok(linearPart.notes[id].key && linearPart.notes[id].pitfall, id)
    assert.ok(linearPart.reading[id].source?.[0], id + ' reading source')
  }
  assert.equal(linearPart.starts.length, ids.length)
  for (const [context, guide] of linearPart.starts) assert.ok(context && linearPart.guides[guide], guide)
  for (const [guideId, guide] of Object.entries(linearPart.guides)) {
    assert.ok(ids.includes(guide.objective), guideId)
    assert.ok(Object.values(linPractice).includes(guide.practice), guideId + ' practice ' + guide.practice)
  }
})

test('every lesson example and experiment prints exactly what the page says', async () => {
  const python = await run
  let runs = 0
  for (const block of linearPart.blocks) {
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
  for (const [id, guide] of Object.entries(linearPart.guides)) {
    const result = python(guide.example.code)
    assert.equal(result.error, undefined, id)
    assert.equal(result.output.trim(), guide.example.observed, id)
    runs += 1
  }
  assert.equal(runs, 28)
})

test('every companion chapter matches its lesson, and its examples are the ones the book test runs', () => {
  const book = mathBooks['physics-maths']
  const chapters = linearBook.chapters
  assert.deepEqual(chapters.map(chapter => chapter.id), ids)
  for (const chapter of chapters) {
    assert.equal(chapter.title, linearPart.reading[chapter.id].heading)
    assert.equal(chapter.lesson, chapter.id)
    assert.equal(chapter.practice, linPractice[chapter.id])
    assert.ok(chapter.parts.length >= 2 && chapter.parts.some(part => part.example) && chapter.parts.some(part => part.questions?.length))
    assert.ok(book.chapters.includes(chapter))
  }
  const supplement = book.chapters.find(chapter => chapter.id === 'mp-applied')
  for (const part of linearBook.applied) {
    assert.ok(part.id.startsWith('lin-'))
    assert.ok(supplement.parts.includes(part))
  }
  assert.deepEqual(linearBook.practice.map(task => task.id), ids.map(id => linPractice[id]))
  for (const task of linearBook.practice) {
    assert.equal(task.kind, 'independent')
    assert.equal(task.optional, true)
    assert.ok(ids.includes(task.objective))
    assert.equal(task.skill, 'math-physics')
  }
})

test('the book examples and tables agree with independent calculations', () => {
  const part = (chapterId, id) => linearBook.chapters.find(chapter => chapter.id === chapterId).parts.find(item => item.id === id)
  // The 30 degree rotation printed in the lesson matches the matrix the figure kit builds.
  const r = rotationMatrix(2, 30)
  near(r[0][0], Math.cos(Math.PI / 6)); near(r[1][0], 0.5)
  assert.match(part(lin.rotation, 'rotation-columns').example.observed, /0\.866, 0\.5, 0\.0/)
  // The tripod of the elimination chapter: tensions times directions give the load.
  const s = 0.6, c = [[s, 0, 0.8], [-s / 2, s * 0.866025, 0.8], [-s / 2, -s * 0.866025, 0.8]]
  const t = [52.778, 36.111, 36.111]
  const load = [0, 1, 2].map(k => c.reduce((sum, direction, i) => sum + t[i] * direction[k], 0))
  near(load[0], 10, 1e-3); near(load[1], 0, 1e-3); near(load[2], 100, 1e-3)
  // The inertia tensor of four masses, and the moments the free-spin table assumes.
  const tensor = [[8, -2, 0], [-2, 8, 0], [0, 0, 4]]
  for (const [vector, lambda] of [[[1, 1, 0], 6], [[1, -1, 0], 10], [[0, 0, 1], 4]])
    tensor.forEach((row, i) => near(row.reduce((sum, x, j) => sum + x * vector[j], 0), lambda * vector[i]))
  // Euler stability constants for I = 1, 2, 3 quoted in the free-spin question.
  const constant = (k, [i1, i2, i3]) => { const I = [i1, i2, i3], [i, j] = [0, 1, 2].filter(x => x !== k); return (I[k] - I[i]) * (I[k] - I[j]) / (I[i] * I[j]) }
  assert.ok(constant(1, [1, 2, 3]) < 0 && constant(0, [1, 2, 3]) > 0 && constant(2, [1, 2, 3]) > 0)
  near(constant(1, [1, 2, 3]), -1 / 3); near(constant(0, [1, 2, 3]), 1 / 3)
})

test('the figure models agree with independent calculations', () => {
  for (let angle = 0; angle <= 180; angle += 15) for (const lengthB of [1, 2.5, 4]) {
    const f = crossTrace(angle, lengthB)
    near(f.dot * f.dot + f.area * f.area, 9 * lengthB * lengthB, 1e-9)
    near(f.area, 3 * lengthB * Math.sin(angle * Math.PI / 180), 1e-9)
  }
  for (let angle = 0; angle < 360; angle += 20) {
    const turned = frameTrace(angle, false)
    assert.ok(turned.error < 1e-9)
    near(Math.hypot(...turned.c), 5)
    const slanted = frameTrace(angle, true)
    assert.ok(slanted.error > 0.1, 'the recipe fails in a slanted frame at ' + angle)
    near(slanted.exact[0] * slanted.e1[0] + slanted.exact[1] * slanted.e2[0], 4)
    near(slanted.exact[0] * slanted.e1[1] + slanted.exact[1] * slanted.e2[1], 3)
  }
  const quarter = rotationOrder(0, 90, 1, 90)
  assert.ok(quarter.difference > 0.9)
  assert.ok(rotationOrder(2, 30, 2, 50).difference < 1e-12)
  assert.deepEqual(quarter.aThenB.map(row => row.map(x => Math.round(x))), [[0, 1, 0], [0, 0, -1], [-1, 0, 0]])
  for (let angle = 10; angle < 180; angle += 10) {
    const step = gramStep(angle, 2)
    near(step.r22, 2 * Math.sin(angle * Math.PI / 180))
    near(step.q2[0] * step.q1[0] + step.q2[1] * step.q1[1], 0)
    near(step.area, 3 * step.r22)
  }
  assert.equal(gramStep(0, 2).q2, null)
  for (const lean of [0, 0.1, 0.25, 0.4, 0.6, 1]) {
    const f = cableTrace(lean)
    assert.equal(f.rank, 3)
    const sum = [0, 1, 2].map(k => f.coefficients[0] * f.d1[k] + f.coefficients[1] * f.d2[k] + f.coefficients[2] * f.d3[k])
    sum.forEach((x, k) => near(x, f.load[k], 1e-9))
    // The direction vectors are not unit vectors, so each tension is the coefficient times the length of its direction.
    ;[f.d1, f.d2, f.d3].forEach((d, i) => near(f.tensions[i], f.coefficients[i] * Math.hypot(...d)))
  }
  const flat = cableTrace(0.5)
  assert.equal(flat.rank, 2)
  assert.equal(flat.tensions, null)
  near(cableTrace(-1).tensions[0], 2 * Math.sqrt(5)); near(cableTrace(-1).tensions[2], 2 * Math.sqrt(6))
  for (const [a, b, d] of [[3, 1, 3], [2, 0, 5], [1, -2, 4], [4, 3, -1]]) {
    const f = symmetricTrace(a, b, d, 0)
    near(f.lambdaMax + f.lambdaMin, a + d)
    near(f.lambdaMax * f.lambdaMin, a * d - b * b, 1e-9)
    const v = [Math.cos(f.axisMax), Math.sin(f.axisMax)]
    near(a * v[0] + b * v[1], f.lambdaMax * v[0], 1e-9)
    near(b * v[0] + d * v[1], f.lambdaMax * v[1], 1e-9)
    const along = symmetricTrace(a, b, d, f.axisMaxDegrees)
    assert.ok(along.angleBetween < 1e-3)
  }
  for (const m of [1, 2, 3]) {
    const f = inertiaTrace(m, 45)
    assert.ok(f.tilt < 1e-9, 'spin along the diagonal is a principal axis')
    const off = inertiaTrace(m, 10)
    assert.ok(off.tilt > 1)
    near(f.moments[0] + f.moments[1] + f.moments[2], 2 * f.a + 4 * m)
  }
})

test('every figure draws every control combination without a bad number and with a text equivalent', () => {
  for (const [id, figure] of Object.entries(linearFigures)) {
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
  }
  assert.deepEqual(Object.values(linearFigures).flatMap(figure => figure.places.lesson).sort(), [...ids].sort())
})

// ---------------------------------------------------------------------------------------------------------------------
test('every Practice solution passes, and every starter does not', async () => {
  const execute = await run
  for (const task of linearBook.practice) {
    const solved = execute(task.solution, task.tests)
    assert.equal(solved.error, undefined, task.id)
    assert.ok(solved.results.every(row => row.ok), task.id + ' ' + JSON.stringify(solved.results.filter(row => !row.ok)))
    const starter = execute(task.starter, task.tests)
    assert.ok(starter.results?.some(row => !row.ok) || starter.error, task.id + ' starter must not pass')
    assert.equal(task.study.feedback.length, task.tests.length, task.id)
    assert.ok(task.tests.length >= 4, task.id)
  }
})

test('elimination reports the rank of a matrix whose first column is zero', async () => {
  const execute = await run
  const code = eliminateDef + '\nprint(eliminate([[0, 1], [0, 0]], [0, 0])[2], eliminate([[0, 1, 2], [0, 2, 4], [0, 0, 1]], [0, 0, 0])[2], eliminate([[1, 2], [2, 4]], [0, 0])[2], eliminate([[0, 2, 1], [1, 1, 0], [2, 0, 1]], [0, 0, 0])[2])'
  assert.equal(execute(code).output.trim(), '1 2 1 3')
})

test('the torque task names its slips', async () => {
  const execute = await run
  const answers = {
    'force-along-axis': 'def torque_about_axis(r, f, axis):\n    return (sum(x * x for x in r)) ** 0.5 * sum(a * b for a, b in zip(f, axis))',
    'magnitude-only': 'def torque_about_axis(r, f, axis):\n    t = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]\n    return sum(x * x for x in t) ** 0.5',
    sign: 'def torque_about_axis(r, f, axis):\n    t = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]]\n    return sum(a * b for a, b in zip(t, axis))',
    'dot-not-cross': 'def torque_about_axis(r, f, axis):\n    return sum(a * b for a, b in zip(r, f))'
  }
  for (const [slip, code] of Object.entries(answers)) {
    const result = execute(code, torquePractice.tests)
    assert.equal(result.results[0].diagnosis ?? 'wrong', slip, slip)
  }
})

test('the frame, rotation and elimination tasks reject plausible mistakes and accept variations', async () => {
  const execute = await run
  const pass = (task, code) => assert.ok(execute(code, task.tests).results?.every(row => row.ok), task.id + '\n' + code)
  const fail = (task, code) => assert.ok(execute(code, task.tests).results?.some(row => !row.ok) || execute(code, task.tests).error, task.id + '\n' + code)
  pass(framePractice, 'def frame_coordinates(v, frame):\n    out = []\n    for e in frame:\n        s = 0\n        for i in range(3):\n            s += e[i] * v[i]\n        out.append(s)\n    return out')
  fail(framePractice, 'def frame_coordinates(v, frame):\n    return [sum(frame[i][j] * v[i] for i in range(3)) for j in range(3)]')
  pass(rotatePractice, 'import math\n\ndef rotate_about_axis(v, axis, degrees):\n    t = math.radians(degrees)\n    k = [axis[1] * v[2] - axis[2] * v[1], axis[2] * v[0] - axis[0] * v[2], axis[0] * v[1] - axis[1] * v[0]]\n    d = sum(p * q for p, q in zip(axis, v))\n    return [v[i] * math.cos(t) + k[i] * math.sin(t) + axis[i] * d * (1 - math.cos(t)) for i in range(3)]')
  fail(rotatePractice, 'import math\n\ndef rotate_about_axis(v, axis, degrees):\n    t = math.radians(-degrees)\n    k = [axis[1] * v[2] - axis[2] * v[1], axis[2] * v[0] - axis[0] * v[2], axis[0] * v[1] - axis[1] * v[0]]\n    d = sum(p * q for p, q in zip(axis, v))\n    return [v[i] * math.cos(t) + k[i] * math.sin(t) + axis[i] * d * (1 - math.cos(t)) for i in range(3)]')
  fail(rotatePractice, 'import math\n\ndef rotate_about_axis(v, axis, degrees):\n    t = math.radians(degrees)\n    k = [axis[1] * v[2] - axis[2] * v[1], axis[2] * v[0] - axis[0] * v[2], axis[0] * v[1] - axis[1] * v[0]]\n    return [v[i] * math.cos(t) + k[i] * math.sin(t) for i in range(3)]')
  // Without a row swap the zero pivot divides by zero; without a tolerance a singular matrix gives garbage.
  fail(solvePractice, 'def solve_system(a, b):\n    n = len(a)\n    m = [list(row) + [rhs] for row, rhs in zip(a, b)]\n    for col in range(n):\n        for r in range(col + 1, n):\n            f = m[r][col] / m[col][col]\n            m[r] = [x - f * y for x, y in zip(m[r], m[col])]\n    x = [0.0] * n\n    for i in reversed(range(n)):\n        x[i] = (m[i][n] - sum(m[i][j] * x[j] for j in range(i + 1, n))) / m[i][i]\n    return x')
  fail(solvePractice, 'def solve_system(a, b):\n    return [0.0] * len(a)')
  // A different correct method: Gauss-Jordan on the augmented matrix with pivoting.
  pass(solvePractice, [
    'def solve_system(a, b):',
    '    n = len(a)',
    '    m = [list(row) + [rhs] for row, rhs in zip(a, b)]',
    '    for col in range(n):',
    '        best = max(range(col, n), key=lambda r: abs(m[r][col]))',
    '        if abs(m[best][col]) < 1e-12:',
    '            return None',
    '        m[col], m[best] = m[best], m[col]',
    '        m[col] = [x / m[col][col] for x in m[col]]',
    '        for r in range(n):',
    '            if r != col:',
    '                f = m[r][col]',
    '                m[r] = [x - f * y for x, y in zip(m[r], m[col])]',
    '    return [row[n] for row in m]'
  ].join('\n'))
})

test('the orthonormalisation task accepts any correct basis and names the slips', async () => {
  const execute = await run
  const base = orthonormalPractice.solution
  const verdict = code => execute(code, orthonormalPractice.tests).results.map(row => row.diagnosis ?? (row.ok ? 'ok' : 'wrong'))
  // The negated basis spans the same space and is orthonormal, so it is accepted.
  assert.ok(verdict(base.replace('basis.append([ui / length for ui in u])', 'basis.append([-ui / length for ui in u])')).every(v => v === 'ok'))
  // Forgetting to divide by the length: perpendicular, not unit length.
  assert.ok(verdict(base.replace('basis.append([ui / length for ui in u])', 'basis.append(u)')).includes('not-normalised'))
  // Normalising each input without subtracting: unit vectors that are not perpendicular.
  assert.ok(verdict(base.replace('u = [ui - c * qi for ui, qi in zip(u, q)]', 'pass')).includes('not-orthogonal'))
  // Keeping a dependent vector: too many basis vectors.
  assert.ok(verdict(base.replace('if length > tol:', 'if True:').replace('basis.append([ui / length for ui in u])', 'basis.append([ui / (length or 1) for ui in u])')).includes('wrong-count'))
})

test('the principal-axis tasks name the eigenvalue slips', async () => {
  const execute = await run
  const solution = principalDirectionPractice.solution
  const verdict = (task, code) => execute(code, task.tests).results.map(row => row.diagnosis ?? (row.ok ? 'ok' : 'wrong'))
  assert.ok(verdict(principalDirectionPractice, solution.replace('vectors[-1]', '[-x for x in vectors[-1]]')).every(v => v === 'ok'), 'either sign')
  assert.ok(verdict(principalDirectionPractice, solution.replace('vectors[-1]', '[10 * x for x in vectors[-1]]')).every(v => v === 'ok'), 'any length')
  assert.ok(verdict(principalDirectionPractice, solution.replace('vectors[-1]', 'vectors[0]')).includes('smallest-axis'))
  // Power iteration finds the eigenvalue of largest size, which is the wrong one for a matrix with a large negative eigenvalue.
  const power = 'def top_axis(a):\n    v = [1.0, 0.5, 0.25]\n    for _ in range(300):\n        w = [sum(a[i][j] * v[j] for j in range(3)) for i in range(3)]\n        n = sum(x * x for x in w) ** 0.5\n        v = [x / n for x in w]\n    return v'
  const powered = verdict(principalDirectionPractice, power)
  assert.deepEqual(powered.slice(0, 4), ['ok', 'ok', 'ok', 'ok'])
  assert.deepEqual(powered.slice(4), ['smallest-axis', 'smallest-axis'])
  assert.ok(verdict(principalDirectionPractice, solution.replace('vectors[-1]', 'vectors[1]')).includes('middle-axis'))
  const middle = middleMomentPractice.solution
  assert.ok(verdict(middleMomentPractice, middle.replace('moments[1]', 'moments[2]')).includes('largest-moment'))
  assert.ok(verdict(middleMomentPractice, middle.replace('moments[1]', 'moments[0]')).includes('smallest-moment'))
  assert.ok(verdict(middleMomentPractice, middle.replace('moments, axes = jacobi(inertia(bodies))\n    return moments[1]', 't = inertia(bodies)\n    return sorted([t[0][0], t[1][1], t[2][2]])[1]')).includes('diagonal-middle'))
  assert.ok(verdict(middleMomentPractice, middle.replace('moments[1]', 'sum(moments) / 3')).includes('mean-moment'))
  // A different correct method: the trigonometric solution of the characteristic cubic.
  const alternative = [
    'import math',
    '',
    'def middle_moment(bodies):',
    '    t = [[0.0] * 3 for _ in range(3)]',
    '    for m, r in bodies:',
    '        r2 = sum(x * x for x in r)',
    '        for i in range(3):',
    '            for j in range(3):',
    '                t[i][j] += m * ((r2 if i == j else 0) - r[i] * r[j])',
    '    p1 = t[0][1] ** 2 + t[0][2] ** 2 + t[1][2] ** 2',
    '    q = (t[0][0] + t[1][1] + t[2][2]) / 3',
    '    p = math.sqrt((sum((t[i][i] - q) ** 2 for i in range(3)) + 2 * p1) / 6)',
    '    b = [[(t[i][j] - (q if i == j else 0)) / p for j in range(3)] for i in range(3)]',
    '    det = (b[0][0] * (b[1][1] * b[2][2] - b[1][2] * b[2][1]) - b[0][1] * (b[1][0] * b[2][2] - b[1][2] * b[2][0]) + b[0][2] * (b[1][0] * b[2][1] - b[1][1] * b[2][0]))',
    '    phi = math.acos(max(-1, min(1, det / 2))) / 3',
    '    top = q + 2 * p * math.cos(phi)',
    '    low = q + 2 * p * math.cos(phi + 2 * math.pi / 3)',
    '    return 3 * q - top - low'
  ].join('\n')
  assert.ok(verdict(middleMomentPractice, alternative).every(v => v === 'ok'))
})

test('each projected rotation retains all three axis labels and one matrix in each order', () => {
  for (const first of [0, 1, 2]) for (const second of [0, 1, 2]) {
    for (let angleA = 0; angleA <= 180; angleA += 15) for (let angleB = 0; angleB <= 180; angleB += 15) {
      const state = { first, second, angleA, angleB }
      const { plot } = linearFigures.rotationOrder.draw(state)
      assert.deepEqual([...plot.matchAll(/>([xyz]′)<\/text>/g)].map(m => m[1]),
        ['x′', 'y′', 'z′', 'x′', 'y′', 'z′'], JSON.stringify(state))
      assert.equal(plot.match(/<mtable>/g)?.length, 2)
    }
  }
})

test('the visual readouts distinguish a signed determinant and a vector with no direction', () => {
  assert.match(linearFigures.cableBox.draw({ lean: 2 }).result, /−6\. The volume is 6/)
  assert.match(linearFigures.symmetricAxes.draw({ a: 1, b: -1, d: 1, phi: 45 }).result, /no direction to compare with u/)
})
