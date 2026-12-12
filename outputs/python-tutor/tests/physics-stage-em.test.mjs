import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsBook } from '../public/physics-course.mjs'
import { initialState, pythonFooter, readStageOutput } from '../public/physics-stage.mjs'
import { emStages, fieldProbe, inductionModel, orbitModel, rcModel } from '../public/physics-stages-em.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

const near = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, `${a} should equal ${b}`)
const step = (name, index) => {
  const stage = emStages['physics-' + name]
  return { ...initialState(stage), ...stage.steps[index].set, _step: index }
}

test('midpoint cancellation swaps with source sign, negative voltage gradient gives the field throughout', () => {
  const like = fieldProbe(step('electric-potential', 0)), opposite = fieldProbe(step('electric-potential', 1))
  near(like.V, 18)
  near(like.E, 0)
  near(opposite.V, 0)
  near(opposite.E, 9)
  for (const right of [-2, 2]) for (const x of [-1, -0.5, 0, 0.65, 1]) {
    const h = 1e-5, at = (x, test = 1) => fieldProbe({ x, right, test })
    near(at(x).E, (at(x - h).V - at(x + h).V) / (2 * h), 1e-7)
    near(at(x, -1).E, at(x).E)
    near(at(x, -1).F, -at(x).E)
    near(at(x, -1).U, -at(x).V)
  }
})

test('RC charging and discharging are complementary. Euler can overshoot without changing the circuit', () => {
  const s = step('capacitor-time', 0)
  near(rcModel(s).I, 0.9)
  near(rcModel({ ...s, t: 1 }).V, 5.68908502946)
  near(rcModel(step('capacitor-time', 1)).V, 3.31091497054)
  for (const R of [5, 10, 20]) for (const C of [50, 200]) for (const t of [0, R*C/1000, R*C/200]) {
    const charge = rcModel({ ...s, t, R, C }), drain = rcModel({ ...s, t, R, C, discharge: 1 })
    near(charge.V + drain.V, 9)
    near(charge.I + drain.I, 0)
    near(charge.I * R + charge.V, 9)
    near(charge.I, C / 1000 * (charge.voltage(t + 1e-6) - charge.voltage(t - 1e-6)) / 2e-6, 1e-8)
  }
  const coarse = rcModel(step('capacitor-time', 3))
  assert.deepEqual(coarse.samples, [[0, 0], [1.5, 13.5], [3, 6.75], [4.5, 10.125]])
  near(coarse.I, 0.9 * Math.exp(-1.5))
  assert.deepEqual(rcModel(step('capacitor-time', 4)).samples, [[0, 0], [2, 18], [4, 0]])
  near(rcModel({ ...s, step: 0.05 }).samples[20][1], 9 * (1 - 0.95 ** 20))
})

test('magnetic force supplies the curvature but does no work, including both limiting paths', () => {
  const s = step('magnetic-paths', 1), helix = orbitModel(s)
  near(helix.fy, 36)
  near(helix.radius, 0.072)
  near(helix.vz, 48)
  near(helix.pitch, 48 * Math.PI / 250)
  for (const q of [-2, 2]) for (const B of [-1, -0.5, 0.5, 1]) for (const transverse of [0, 36, 60]) {
    const at = f => orbitModel({ q, B, transverse, f })
    near(at(0).fy, -q * transverse * B)
    near(at(1).x, 0)
    near(at(1).y, 0)
    near(at(1).z, at(0).pitch)
    for (const f of [0.2, 0.25, 0.7, 1.8]) {
      const p = at(f), h = 1e-6
      near(Math.hypot(p.vx, p.vy, p.vz), 60)
      near(p.fx * p.vx + p.fy * p.vy, 0)
      for (const axis of ['x', 'y', 'z']) near((at(f+h)[axis] - at(f-h)[axis]) / (2*h*p.period), p['v'+axis], 1e-7)
      for (const axis of ['x', 'y']) near((at(f+h)['v'+axis] - at(f-h)['v'+axis]) * 0.002 / (2*h*p.period), p['f'+axis], 1e-7)
    }
  }
})

test('Faraday signs follow lesson data. Offsets, duration, corners and an open coil have different effects', () => {
  const s = step('faraday-lenz', 0), a = inductionModel(s)
  const lesson = physicsBook.chapters.flatMap(c => c.parts).find(p => p.id === 'physics-faraday-lenz')
  assert.deepEqual(a.points, lesson.graph.curves[0].points)
  assert.deepEqual(a.intervals.map(row => row.rate), [-20, 0, 30])
  near(a.flux, 8)
  near(a.current, 0)
  for (const t of [2, 5]) assert.equal(inductionModel({ ...s, t }).emf, null)
  const zero = inductionModel(step('faraday-lenz', 3))
  near(zero.flux, 0)
  near(zero.current, -2)
  for (const offset of [-10, -3, 0]) for (const stretch of [1, 2]) for (const turns of [5, 10, 20]) {
    const model = inductionModel({ ...s, offset, stretch, turns, closed: 0, t: 6 * stretch })
    near(model.current, 0)
    near(model.emf, 3 * turns / stretch)
    near(model.intervals.reduce((sum, row) => sum + (row.end - row.start) * row.rate, 0), 2 * turns)
  }
})

test('prediction, skip and reveal keep finite views. Python respects control domains at every guided step', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const run = python.globals.get('run_task')
  for (const stage of Object.values(emStages)) {
    const { code, read, names } = stage.python
    for (const [i, { set }] of stage.steps.entries()) {
      const s = { ...initialState(stage), ...set, _step: i }
      const result = JSON.parse(run(code(s) + pythonFooter(names), 'null'))
      assert.equal(result.error, undefined, stage.id + ': ' + result.error)
      const values = readStageOutput(result.output)
      assert.deepEqual(read(values), Object.fromEntries(names.map(n => [n, s[n]])))
      for (const name of names) assert.equal(typeof read({ ...values, [name]: 0.001 }), 'string')
      if (!stage.predict.when(s)) continue
      for (const sketch of [null, stage.predict.levels(s).map(l => l.max)]) {
        const revealed = { ...s, revealed: true, sketch }
        assert.match(stage.view(s, { w: 360 }).equation, /\?/)
        assert.doesNotMatch(stage.view(revealed, { w: 360 }).equation, /\?/)
        assert.doesNotMatch(stage.predict.verdict(revealed, sketch), /undefined|NaN/)
        for (const w of [360, 560]) for (const panel of stage.view(revealed, { w }).panels) {
          assert.doesNotMatch(panel.svg, /NaN|Infinity|undefined/)
          assert.equal(panel.svg.includes('st-sketch'), Boolean(sketch) && !['side', 'coil', 'loop'].includes(panel.id), panel.id)
        }
      }
    }
  }
})
