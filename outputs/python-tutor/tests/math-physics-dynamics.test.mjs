import assert from 'node:assert/strict'
import test from 'node:test'
import { mathBooks } from '../public/math-model.mjs'
import { dynamicsBook, dynamicsPart } from '../public/math-physics-dynamics.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, x + ' vs ' + y)

test('six dynamics connections and eleven applied problems have exact two-way links', () => {
  const book = mathBooks['physics-maths']
  let links = 0, appliedLinks = 0
  for (const chapter of book.chapters) {
    for (const part of chapter.parts) {
      for (const [id, anchor, title] of part.related ?? []) {
        const target = book.chapters.find(c => c.id === id).parts.find(p => p.id === anchor)
        assert.equal(target.title, title)
        assert.ok(target.related.some(([from, back]) => from === chapter.id && back === part.id))
        if (chapter.id === 'mp-applied' || id === 'mp-applied') appliedLinks++
        else links++
      }
    }
  }
  assert.equal(links, 12 + 4 + 8, 'twelve dynamics connections plus the differential-equation lesson links, each both ways')
  assert.equal(appliedLinks, 22 + 4 + 6 + 4, 'eleven dynamics-era problems plus two first-order and three second-order problems and two Fourier problems, each linked both ways')
})

test('free motion fits the launch and crest data as well as the independent static calibration', () => {
  const gamma = Math.log(2)/2
  const x = t => 4*Math.exp(-gamma*t)*(Math.cos(Math.PI*t) + gamma/Math.PI*Math.sin(Math.PI*t))
  for (const [t, height] of [[0, 4], [2, 2], [4, 1]]) {
    close(x(t), height)
    close((x(t+1e-6) - x(t-1e-6))/2e-6, 0)
  }
  const k = 0.4/0.002
  const m = k / ((4*Math.PI)**2 + (2*Math.log(3))**2)
  assert.equal(m.toFixed(2), '1.23')
  assert.equal((4*m*Math.log(3)).toFixed(2), '5.40')
  close(k/2 * (0.009**2 - 0.003**2), 0.0072)
})

test('each prediction agrees with an independent measurement at every selectable setting', () => {
  const expectChoice = (id, setting, correct) => {
    const figure = dynamicsPart.figures['dyn-' + id]
    for (const prediction of figure.predict.options.keys()) {
      const state = { setting, prediction }
      assert.doesNotMatch(figure.draw(state).plot, /study-curve/)
      const { result, plot } = figure.draw({ ...state, revealed: true })
      assert.equal(result.includes('Correct.'), prediction === correct, id + ' ' + setting)
      assert.match(plot, /study-curve/)
    }
  }
  for (const [i, outflow] of [2, 4, 6].entries()) {
    expectChoice('stability', i, 1 + Math.sign(outflow - 4))
  }
  for (const [i, velocity] of [-9, -6, 0, -12].entries()) {
    const sample = t => (3 + (velocity+6)*t) * Math.exp(-2*t)
    expectChoice('damping', i, sample(2) < 0 ? 0 : 1)
  }
  for (const [i, mass] of [3, 1, 0.5].entries()) {
    // Reverse the velocity difference while keeping total momentum 4.
    const second = 8/(1 + mass)
    const first = second - 4
    close(first**2 + mass*second**2, 16)
    expectChoice('modes', i, 1 + Math.sign(first))
  }
  for (const [i, c] of [6, 8, 2].entries()) {
    const response = w => 144 / ((25 - w*w)**2 + c*c*w*w)
    const power = w => c*w*w*response(w)/2
    let ruler = 0
    for (let j = 0; j <= 10000; j++) {
      const w = j/1000
      if (response(w) > response(ruler)) ruler = w
      assert.ok(power(w) <= power(5))
    }
    expectChoice('resonance', i, ruler === 0 ? 0 : 1)
    for (const sign of [-1, 1]) close(power(Math.hypot(5, c/2) + sign*c/2), power(5)/2)
  }
})

test('four independent solutions pass, while physically plausible wrong models and starters fail', async () => {
  const py = await loadPyodide()
  py.runPython(harness)
  const run = py.globals.get('run_task')
  const answers = [
    ['h = (inflow/k)**2\n    return [h, 2*capacity*h/inflow]', 'return [inflow/k, capacity/k]'],
    ['g = (math.log(first)-math.log(second))/dt\n    return [g, (g*g+(math.tau/dt)**2)**0.5]', 'return [math.log(first/second)/dt, math.tau/dt]'],
    ['return 0 if not omega else c*force**2/(2*((k/omega-mass*omega)**2+c*c))', 'return force**2/(2*c)'],
    ['return [v1-2*m2*(v1-v2)/(m1+m2), v2+2*m1*(v1-v2)/(m1+m2)]', 'return [v2, v1]']
  ]
  assert.equal(dynamicsBook.practice.length, answers.length)
  for (const [i, task] of dynamicsBook.practice.entries()) {
    assert.equal(task.optional, true)
    assert.equal(task.tests.length, 5)
    const [alt, wrong] = answers[i].map(body => task.starter.replace('pass', body))
    for (const code of [task.solution, alt, wrong, task.starter]) {
      const result = JSON.parse(run(code, JSON.stringify(task.tests)))
      assert.equal(result.error, undefined, task.id)
      assert.equal(result.results.every(r => r.ok), code === task.solution || code === alt, task.id + JSON.stringify(result.results.filter(r => !r.ok)))
    }
  }
})

test('mixed problems conserve thermal energy and distinguish the two circuit meters', () => {
  const problems = mathBooks['physics-maths'].chapters.at(-1).parts.filter(p => p.id.startsWith('dyn-')).slice(-2)
  assert.deepEqual(problems.map(p => p.id), ['dyn-thermal-pair', 'dyn-radio'])
  assert.deepEqual(problems.map(problem => problem.questions.length), [4, 3])
  // Integrate heat exchange directly, without assuming exponential decay.
  let probe = 20, sample = 60
  for (let step = 1; step <= 60000; step++) {
    const heat = 0.001 * 1.5 * (sample - probe)
    probe += heat / 10
    sample -= heat / 30
    close(10*probe + 30*sample, 2000)
    if (step === 5493) assert.ok(Math.abs(probe - 40) < 0.002)
  }
  assert.ok(Math.abs(probe - 50) < 0.001)
  // Scan the series impedance directly, with no oscillator formula.
  let hottest = 0, largest = 0, powerPeak, voltagePeak
  for (let i = 1; i <= 2000; i++) {
    const w = i / 100
    const current = 6 / Math.hypot(3, 0.5*w - 50/w)
    const power = 1.5 * current**2
    const volts = 50*current/w
    if (power > hottest) { hottest = power; powerPeak = w }
    if (volts > largest) { largest = volts; voltagePeak = w }
  }
  assert.deepEqual([hottest, powerPeak, voltagePeak], [6, 10, 9.06])
})
