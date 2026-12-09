import test from 'node:test'
import assert from 'node:assert/strict'
import { eliminatePresets, eliminateTrace, mathFigures } from '../public/math-figures.mjs'
import { eliminatePractice } from '../public/math-book-linear.mjs'

// Independent check: substitute the reported solution back into every original equation.
test('elimination figure solves each preset or names why it cannot', () => {
  const verdicts = eliminatePresets.map((_, p) => eliminateTrace(p).verdict)
  assert.deepEqual(verdicts, ['unique', 'unique', 'none', 'many'])
  for (const [p, [, rows]] of eliminatePresets.entries()) {
    const t = eliminateTrace(p)
    assert.equal(t.states.length - 1, 3, 'every preset fits the step slider')
    const end = t.states.at(-1).rows
    for (let i = 1; i < 3; i++) for (let j = 0; j < i; j++) assert.equal(end[i][j], 0, 'upper triangular')
    if (t.x) for (const row of rows) assert.ok(Math.abs(row[0] * t.x[0] + row[1] * t.x[1] + row[2] * t.x[2] - row[3]) < 1e-9)
  }
  assert.deepEqual(eliminateTrace(0).x, [1, -1, 2])
  assert.deepEqual(eliminateTrace(1).x, [1, 2, 3])
  assert.match(eliminateTrace(1).states[1].op, /^Swap row 0 and row 1/)
  assert.deepEqual(mathFigures.eliminate.places, { lesson: ['math-elimination'], parts: ['row-operations'] })
})

test('elimination Practice task expects the solutions a pivoting solver gives', () => {
  assert.equal(eliminatePractice.objective, 'math-elimination')
  let checked = 0
  for (const c of eliminatePractice.tests) {
    const [a, b] = c.args, want = c.want
    if (want === null) continue
    checked++
    for (let i = 0; i < a.length; i++) assert.ok(Math.abs(a[i].reduce((t, v, j) => t + v * want[j], 0) - b[i]) < 1e-9, c.label)
  }
  assert.equal(checked, 5)
})
