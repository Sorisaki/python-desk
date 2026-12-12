import test from 'node:test'
import assert from 'node:assert/strict'
import { physicsBook, physicsTrack } from '../public/physics-course.mjs'
import { damperModel } from '../public/physics-figures.mjs'
import { physicsApplicationLinks, physicsSourceReturn, physicsReturn } from '../public/physics-routes.mjs'
import { physicsMathNeeds } from '../public/roadmap-prerequisites.mjs'
import { physicsMathPaths, physicsMathBridges } from '../public/physics-math-paths.mjs'
import { mathLabs, meanEmf, charged, eulerVoltage, criticalPosition, pairAt } from '../public/physics-math-labs.mjs'
import { mathsProblems } from '../public/physics-math-practice.mjs'
import { mathBooks, mathTrack } from '../public/math-model.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

const close = (a, b, eps = 1e-8) => assert.ok(Math.abs(a - b) < eps, a + ' vs ' + b)
const derivative = (f, t, h = 0.00001) => (f(t + h) - f(t - h)) / (2 * h)

test('every Physics part has a local question, method and return route on both reading surfaces', () => {
  const parts = physicsBook.chapters.flatMap(c => c.parts.map(p => p.id))
  assert.deepEqual(Object.keys(physicsMathNeeds).sort(), [...parts].sort())
  for (const part of parts) {
    const path = physicsMathPaths[part]
    assert.ok(path.prompt && path.reasoning && path.title && path.keys.length)
    assert.equal(new Set(path.keys).size, path.keys.length)
    for (const key of path.keys) {
      const b = physicsMathBridges[key]
      assert.ok(physicsMathNeeds[part].includes(b.reading))
      const book = mathBooks[b.strand].chapters.find(c => c.id === b.reading)
      assert.ok(book.parts.find(p => p.id === b.heading)?.prose[0], key)
      const chapter = mathTrack.course.objectiveFor(b.mathLesson).chapter
      const lesson = '/math#learn/' + chapter.id + '@' + chapter.version + '/' + b.mathLesson
      const reading = '/math#math-reading/' + b.strand + '/' + b.reading + '//' + b.heading
      for (const [surface, source, item, expected] of [
        ['math-book', book.id, b.heading, reading], ['math-lesson', chapter.id, b.mathLesson, lesson]
      ]) {
        const sourceURL = physicsApplicationLinks(surface, source, item).find(([url]) => url.includes('/via:' + key + ':'))?.[0]
        assert.ok(sourceURL, key)
        assert.equal(physicsSourceReturn(sourceURL.split('/').at(-1), b.chapter, part)[0], expected)
      }
      assert.equal(physicsReturn('physics:' + key + ':lesson', b.strand)[0], '/physics#learn/' + b.chapter + '@1/' + part)
      assert.equal(physicsReturn('physics:' + key + ':book', b.strand)[0], '/physics#textbook/' + b.chapter + '/' + part)
      assert.equal(physicsReturn('physics:' + key + ':lesson', 'linear'), undefined)
    }
  }
})

test('at the flux corner a converged centred estimate still disagrees with both sides', () => {
  for (const h of [0.1, 0.05, 0.02, 0.0001]) {
    close(meanEmf(0.1 - h, 0.1 + h), -0.25)
    close(meanEmf(0.1 - h, 0.1), -1)
    close(meanEmf(0.1, 0.1 + h), 0.5)
  }
  close(meanEmf(0, 0.3), 0)
})

test('RC curve satisfies current balance and sampled voltages obey the actual Euler recurrence', () => {
  for (const h of [0.25, 0.5, 1, 1.5, 2, 2.5]) {
    let v = 0
    for (let i = 0; i * h <= 5; i++) {
      close(eulerVoltage(h, i), v)
      close(derivative(charged, i * h), 9 - charged(i * h))
      v += h * (9 - v)
    }
  }
  assert.ok(charged(1.5) < 9 && eulerVoltage(1.5, 1) > 9)
  assert.equal(eulerVoltage(2, 2), 0)
  assert.ok(eulerVoltage(2.5, 2) < 0)
})

test('the changing basis reconstructs node currents and resistor power at every time', () => {
  for (const leak of [0, 1]) for (const [a0, b0] of [[6, 0], [3, 3], [2, -2], [-3, 4]]) {
    const at = t => pairAt(t, leak, a0, b0)
    close(at(0).a, a0)
    close(at(0).b, b0)
    for (const t of [0, 0.3, 1, 2]) {
      const { a, b } = at(t)
      const da = derivative(s => at(s).a, t), db = derivative(s => at(s).b, t)
      close(da, b - a - leak * a)
      close(db, a - b - leak * b)
      close(a * da + b * db, -((a - b) ** 2) - leak * (a * a + b * b), 1e-6)
      if (!leak) close(a + b, a0 + b0)
    }
  }
})

test('critical damping fits both initial conditions and the differential equation, even after crossing', () => {
  for (const v of [-15, -10, -6, -5, 0]) {
    const x = t => criticalPosition(t, v)
    close(x(0), 1)
    close(derivative(x, 0), v, 1e-6)
    for (const t of [0, 0.1, 0.3, 1.1]) {
      const ddx = (x(t + 0.0001) - 2 * x(t) + x(t - 0.0001)) / 1e-8
      close(2 * ddx + 20 * derivative(x, t) + 50 * x(t), 0, 0.0001)
    }
    if (v < -5) close(x(-1 / (v + 5)), 0)
    assert.equal(x(2) < 0, v < -5)
  }
})

test('all chart presets are finite and each lab has a separate graded model', () => {
  assert.deepEqual(mathsProblems.map(p => p.objective).sort(), Object.keys(mathLabs).sort())
  for (const [id, lab] of Object.entries(mathLabs)) {
    assert.ok(lab.choices[lab.correct] && lab.transfer.length === 2)
    for (const [, setting] of lab.options) for (const t of [0, 1, 2]) {
      const html = lab.draw(setting, t)
      assert.match(html, /role="img" aria-label="[^"]+"/)
      assert.match(html, /<figcaption>.+<\/figcaption>/)
      assert.doesNotMatch(html, /NaN|undefined|Infinity/)
    }
    assert.ok(physicsTrack.bank.some(p => p.mathsLab && p.objective === id && p.optional))
  }
})

test('the offline runner accepts each solution and diagnoses physically plausible wrong models', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  const wrong = {
    meter: ['unweighted', '-turns * (before + after) / 2'],
    voltage: ['tangent', 'initial + (supply - initial) * t / (resistance * capacitance)'],
    node_a: ['single', 'math.exp(-leak*t)*(a+b+(a-b)*math.exp(-bridge*t))/2'],
    crossing: ['straight', '-x / v if v < 0 else -1']
  }
  for (const p of mathsProblems) {
    const run = code => JSON.parse(execute(code, JSON.stringify(p.tests))).results
    const result = run(p.solution)
    assert.ok(result.length === p.tests.length && result.every(r => r.ok), p.id)
    const [slip, expr] = wrong[p.tests[0].fn]
    const bad = run(p.starter.replace('pass', 'return ' + expr))
    assert.ok(bad.some(r => !r.ok && r.diagnosis === slip), p.id)
    assert.ok(p.tests[0].judge.messages[slip].length > 25)
  }
})

test('the settling marker is the final threshold crossing and agrees with the sampled lesson', () => {
  const lesson = physicsBook.chapters.flatMap(chapter => chapter.parts).find(p => p.id === 'physics-damped-motion')
  for (const [index, row] of lesson.teaching.rows.entries()) {
    const { x, settle, c } = damperModel(index)
    assert.equal(c, Number(row[0]))
    assert.equal(settle.toFixed(2), row[3])
    close(Math.abs(x(settle)), 0.01)
    assert.ok(Math.abs(x(settle - 0.0001)) > 0.01)
    for (let t = settle + 0.0001; t < 20; t += 0.001) assert.ok(Math.abs(x(t)) < 0.01)
  }
})
