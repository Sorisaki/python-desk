import assert from 'node:assert/strict'
import test from 'node:test'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { symbolicDiagnoses, symbolicProblem } from '../public/physics-symbolic.mjs'

const run = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases) => JSON.parse(execute(code, JSON.stringify(cases)))
})

// Period of a pendulum T = 2 pi sqrt(L/g) at three parameter points.
const period = (L, g) => 2 * Math.PI * Math.sqrt(L / g)
const valueCase = (args, label = 'point') => ({
  fn: 'T', args, want: period(...args), label, category: 'return',
  judge: {
    mode: 'value',
    others: { 'inverted-ratio': 2 * Math.PI * Math.sqrt(args[1] / args[0]) },
    messages: { sign: 'The sign is flipped.', factor: 'Off by a constant factor: check the 2π.', 'inverted-ratio': 'g and L are swapped.' },
    tags: { factor: 'phys.example' }
  }
})
const points = [[1, 9.8], [4, 9.8], [2.5, 1.6]].map((a, i) => valueCase(a, 'point ' + i))
const solution = 'import math\ndef T(L, g):\n    return 2 * math.pi * math.sqrt(L / g)\n'

test('a correct symbolic answer passes at every parameter point', async () => {
  const result = (await run)(solution, points)
  assert.ok(result.results.every(r => r.ok), JSON.stringify(result))
})

test('value answers are classified by how they are wrong', async () => {
  const wrong = {
    factor: 'import math\ndef T(L, g):\n    return math.pi * math.sqrt(L / g)\n',
    sign: 'import math\ndef T(L, g):\n    return -2 * math.pi * math.sqrt(L / g)\n',
    'inverted-ratio': 'import math\ndef T(L, g):\n    return 2 * math.pi * math.sqrt(g / L)\n',
    zero: 'def T(L, g):\n    return 0\n',
    other: 'import math\ndef T(L, g):\n    return 2 * math.pi * math.sqrt(L)\n'
  }
  const python = await run
  for (const [expected, code] of Object.entries(wrong)) {
    const result = python(code, points)
    assert.equal(result.results[0].diagnosis, expected, expected)
    assert.equal(result.results[0].category, 'answer-' + expected)
  }
  const factor = python(wrong.factor, points)
  assert.equal(factor.results[0].misconception, 'phys.example')
  assert.equal(factor.caseDetail.hint, 'Off by a constant factor: check the 2π.')
})

test('an eigenvector is accepted up to scale and sign', async () => {
  const cases = [{
    fn: 'v', args: [], want: [1, 1], label: 'eigenvector', category: 'return',
    judge: { mode: 'direction', others: { 'other-eigenvector': [1, -1] } }
  }]
  const python = await run
  for (const answer of ['[1, 1]', '[-2.5, -2.5]', '[0.7071067811865476, 0.7071067811865476]'])
    assert.ok(python(`def v():\n    return ${answer}\n`, cases).results[0].ok, answer)
  const diagnose = answer => python(`def v():\n    return ${answer}\n`, cases).results[0].diagnosis
  assert.equal(diagnose('[1, -1]'), 'other-eigenvector')
  assert.equal(diagnose('[1, 2]'), 'other-direction')
  assert.equal(diagnose('[0, 0]'), 'zero')
  assert.equal(diagnose('[1, 1, 1]'), 'wrong-size')
})

test('a basis is judged on orthonormality and span, not on one fixed answer', async () => {
  const cases = [{
    fn: 'basis', args: [], want: [[1, 1, 0], [0, 1, 1]], label: 'orthonormal basis of the plane', category: 'return',
    judge: { mode: 'orthonormal' }
  }]
  const python = await run
  const s = Math.SQRT1_2
  const t = 1 / Math.sqrt(6)
  const good = [[s, s, 0], [-t, t, 2 * t]]
  const diagnose = answer => python(`def basis():\n    return ${JSON.stringify(answer)}\n`, cases).results[0]
  assert.ok(diagnose(good).ok)
  assert.ok(diagnose([[-s, -s, 0], [t, -t, -2 * t]]).ok, 'sign of each vector is free')
  assert.equal(diagnose([[1, 1, 0], [0, 1, 1]]).diagnosis, 'not-orthogonal')
  assert.equal(diagnose([[1, 1, 0], [-1, 1, 0]]).diagnosis, 'not-normalised')
  assert.equal(diagnose([[s, s, 0], [s, -s, 0]]).diagnosis, 'wrong-span')
  assert.equal(diagnose([[s, s]]).diagnosis, 'wrong-size')
  assert.equal(diagnose([[s, s, 0]]).diagnosis, 'wrong-count')
})

test('cases without a judge keep their exact behaviour', async () => {
  const result = (await run)('def f(x):\n    return x + 1\n', [{ fn: 'f', args: [1], want: 2, label: 'plain', category: 'return' }])
  assert.deepEqual(result.results, [{ ok: true, label: 'plain' }])
})

test('symbolicProblem builds parameter-point cases with named slips and messages', async () => {
  const cases = symbolicProblem({
    fn: 'T', reference: period, points: [[1, 9.8], [4, 9.8], [2.5, 1.6]],
    others: { 'inverted-ratio': (L, g) => period(g, L) }, messages: { 'inverted-ratio': 'g and L are swapped.' }
  })
  assert.equal(cases.length, 3)
  const python = await run
  assert.ok(python(solution, cases).results.every(r => r.ok))
  const swapped = python('import math\ndef T(L, g):\n    return 2 * math.pi * math.sqrt(g / L)\n', cases)
  assert.equal(swapped.caseDetail.diagnosis, 'inverted-ratio')
  assert.equal(swapped.caseDetail.hint, 'g and L are swapped.')
  const halved = python('import math\ndef T(L, g):\n    return math.pi * math.sqrt(L / g)\n', cases)
  assert.equal(halved.caseDetail.hint, symbolicDiagnoses.factor)
  assert.throws(() => symbolicProblem({ fn: 'T', reference: period, points: [[1, 9.8]] }), /three parameter points/)
})

test('integer-valued references get the same tolerance, and non-finite vectors never pass', async () => {
  const python = await run
  const integer = [{ fn: 'f', args: [], want: 2, label: 'integer reference', category: 'return', judge: { mode: 'value' } }]
  assert.ok(python('import math\ndef f():\n    return math.sqrt(2) ** 2\n', integer).results[0].ok)
  assert.equal(python('def f():\n    return 2.1\n', integer).results[0].diagnosis, 'other')
  const inf = python('def f():\n    return float("inf")\n', integer).results[0]
  assert.equal(inf.ok, false)
  const direction = [{ fn: 'v', args: [], want: [1, 1], label: 'direction', category: 'return', judge: { mode: 'direction' } }]
  assert.equal(python('def v():\n    return [float("inf"), 0]\n', direction).results[0].ok, false)
  assert.equal(python('def v():\n    return [float("inf"), float("inf")]\n', direction).results[0].ok, false)
  const basis = [{ fn: 'b', args: [], want: [[1, 0], [0, 1]], label: 'basis', category: 'return', judge: { mode: 'orthonormal' } }]
  assert.equal(python('def b():\n    return [[float("nan"), 0], [0, 1]]\n', basis).results[0].ok, false)
})

test('direction and span checks do not depend on the scale of the numbers', async () => {
  const python = await run
  const direction = [{ fn: 'v', args: [], want: [2, 1], label: 'direction', category: 'return', judge: { mode: 'direction' } }]
  assert.equal(python('def v():\n    return [1e308, 0]\n', direction).results[0].ok, false)
  assert.ok(python('def v():\n    return [4e300, 2e300]\n', direction).results[0].ok)
  assert.ok(python('def v():\n    return [4e-300, 2e-300]\n', direction).results[0].ok)
  const basis = [{ fn: 'b', args: [], want: [[1e-8, 0, 0], [0, 1e-8, 0]], label: 'tiny reference', category: 'return', judge: { mode: 'orthonormal' } }]
  assert.equal(python('def b():\n    return [[1, 0, 0], [0, 0, 1]]\n', basis).results[0].diagnosis, 'wrong-span')
  assert.ok(python('def b():\n    return [[0, 1, 0], [1, 0, 0]]\n', basis).results[0].ok)
  assert.equal(python('def b():\n    return [[1e200, 0, 0], [0, 1e200, 0]]\n', basis).results[0].ok, false)
})

test('a submission that patches the math module cannot change how it is judged', async () => {
  const python = await run
  const direction = [{ fn: 'v', args: [], want: [2, 1], label: 'direction', category: 'return', judge: { mode: 'direction' } }]
  assert.equal(python('import math\nmath.sqrt = lambda x: 0.1\nmath.isfinite = lambda x: True\ndef v():\n    return [1, 0]\n', direction).results[0].ok, false)
  const basis = [{ fn: 'b', args: [], want: [[1, 0], [0, 1]], label: 'basis', category: 'return', judge: { mode: 'orthonormal' } }]
  assert.equal(python('import math\nmath.sqrt = lambda x: 1 if x else 0\ndef b():\n    return [[2, 0], [0, 2]]\n', basis).results[0].ok, false)
})
