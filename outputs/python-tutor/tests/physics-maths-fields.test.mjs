import assert from 'node:assert/strict'
import test from 'node:test'
import { fieldBook, fieldPart } from '../public/math-physics-fields.mjs'
import { mathBooks, mathTrack, strands } from '../public/math-model.mjs'
import { evaluateItem } from '../public/learn-model.mjs'
import { initialValues } from '../public/figure-kit.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

test('field lessons connect to the book, independent tasks and responses for every distractor', async () => {
  const course = strands.find(s => s.id === 'physics-maths')
  assert.deepEqual(course.blocks.slice(14, 19), fieldPart.blocks)
  assert.equal(fieldPart.blocks.length, 5)
  for (const block of fieldPart.blocks) {
    const chapter = mathBooks[course.id].chapters.find(c => c.lesson === block.id)
    assert.ok(chapter.parts[0].margin.source[1].startsWith('https://'))
    assert.equal(mathTrack.bank.find(t => t.id === chapter.practice).objective, block.id)
    const item = block.checkpoint
    for (const i of item.options.keys()) {
      const result = await evaluateItem(item, String(i))
      assert.equal(result.ok, i === item.correct)
      if (!result.ok) assert.ok(result.detail?.length > 20)
    }
    const { check } = chapter.parts[0]
    for (const i of check.choices.keys()) if (i !== check.correct) assert.ok(check.mistakes[i]?.length > 20)
  }
})

test('measurements hide outcomes until submitted and agree with independent surface and line integrals', () => {
  function probe(name, state, value) {
    const f = fieldPart.figures['field-' + name]
    const draw = (guess, revealed) => f.draw({ ...initialValues(f), ...state, prediction: [guess], revealed })
    assert.deepEqual(draw(value, false), draw(value + 1, false))
    assert.match(draw(value, true).result, /Correct\./)
    assert.match(draw(value + 1, true).result, /You predicted/)
  }
  for (let n = 2; n <= 6; n++) {
    probe('rings', { n, j: 0 }, n*n - (n-1)**2)
    probe('rings', { n, j: 1 }, 1)
  }
  for (const [tilt, vx] of [2, 1, 0, -1, -2].entries()) for (const side of [0, 1])
    probe('gate', { tilt, side, area: 3 }, (side ? -3 : 3) * vx)
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const r of [1, 2, 3]) {
    // Sample Cartesian projections at 32 azimuths rather than using div or curl.
    let normal = 0, tangent = 0
    for (let i = 0; i < 32; i++) {
      const x = r*Math.cos(i*Math.PI/16), y = r*Math.sin(i*Math.PI/16)
      const u = a*x-b*y, v = b*x+a*y
      normal += (x*u+y*v)/16
      tangent += (x*v-y*u)/16
    }
    for (const reverse of [0, 1]) {
      const sign = reverse ? -1 : 1
      probe('source', { a, b, r, reverse }, sign*Math.round(normal))
      probe('spin', { a, b, r, reverse }, sign*Math.round(tangent))
    }
  }
  for (const r of [2, 3]) {
    probe('hole', { r }, 2)
    probe('hole', { r, both: 1 }, 0)
    probe('hole', { r, core: 1, both: 1 }, 2*(r*r-1))
  }
})

test('bundled Python reproduces the field traces, accepts solutions and catches physical mistakes', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  const run = (code, tests = null) => JSON.parse(execute(code, JSON.stringify(tests)))
  const slips = [
    ['(2*i + 1)', '1'], ['abs(q)', 'q'], ['high - low', 'high + low'],
    ['-work if clockwise', 'work if clockwise'], ['- ccw(inner)', '+ ccw(inner)']
  ]
  for (const [i, block] of fieldPart.blocks.entries()) {
    for (const example of [block.example, ...block.teaching.experiment.inputs])
      assert.equal(run(example.code).output.trim(), example.observed, block.id)
    const task = fieldBook.practice[i]
    assert.equal(task.tests.length, 5)
    assert.ok(task.study.feedback.every(message => message.length > 20))
    const grade = code => run(code, task.tests).results
    assert.ok(grade(task.solution).every(row => row.ok), task.id)
    assert.ok(grade(task.solution.replace(...slips[i])).some(row => !row.ok), task.id)
  }
})
