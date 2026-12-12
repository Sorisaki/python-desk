// Physics stages (visual overhaul PR 1): every stage agrees with its lesson's numbers, renders cleanly for
// every step at desktop and phone widths, and its Python model round-trips through the bundled runner.
import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsBook } from '../public/physics-course.mjs'
import { physicsStages } from '../public/physics-stages.mjs'
import { initialState, pythonFooter, quantities, readStageOutput, stageMarkup } from '../public/physics-stage.mjs'
import { frameModel, framePresets, lessonPath, lessonSamples, piecewise, sampleModel, segmentVelocities, throwModel, twoCarts } from '../public/physics-stages-motion.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-9, `${label}: ${actual} ≠ ${expected}`)
const parts = new Map(physicsBook.chapters.flatMap(chapter => chapter.parts.map(part => [part.id, { chapter, part }])))

test('every stage belongs to a real Physics block and the Motion and Forces chapters are fully staged', () => {
  for (const id of Object.keys(physicsStages)) assert.ok(parts.has(id), id + ' is a Physics block')
  for (const chapterId of ['physics-motion', 'physics-forces']) {
    const chapter = physicsBook.chapters.find(item => item.id === chapterId)
    for (const part of chapter.parts) assert.ok(physicsStages[part.id], part.id + ' has a stage')
  }
})

test('frame stage: shifting the zero keeps displacement, flipping the direction flips it', () => {
  const base = frameModel(framePresets.bead, 0, 1), shifted = frameModel(framePresets.bead, 2, 1), flipped = frameModel(framePresets.bead, 2, -1)
  near(base.displacement, -0.45, 'base'); near(shifted.displacement, -0.45, 'shifted'); near(flipped.displacement, 0.45, 'flipped')
  near(flipped.coords[0], 0.75, 'flipped start'); near(flipped.coords[1], 1.2, 'flipped end')
  for (const model of [base, shifted, flipped]) near(model.distance, 0.45, 'distance')
  const round = frameModel(framePresets.round, 0, 1)
  near(round.distance, 7, 'round-trip distance'); near(round.displacement, 3, 'round-trip displacement')
})

test('slope stage matches the lesson graph, its table, and the two-cart prediction', () => {
  const block = parts.get('physics-graphs').part
  assert.deepEqual(lessonPath, block.graph.curves[0].points)
  assert.deepEqual(segmentVelocities(lessonPath).map(String), block.table.rows.map(row => row[2].replace('+', '').replace('−', '-')))
  near(piecewise(twoCarts.a, 3).x, 7, 'Cart A at 3 s'); near(piecewise(twoCarts.b, 3).x, 7.5, 'Cart B at 3 s')
  near(piecewise(twoCarts.a, 10 / 3).x, piecewise(twoCarts.b, 10 / 3).x, 'lines cross at 10/3 s')
  const { predict } = physicsStages['physics-graphs']
  const state = initialState(physicsStages['physics-graphs'])
  assert.match(predict.verdict(state, [2, 0, -3]), /Every level matches/)
  assert.match(predict.verdict(state, [2, 0, -2]), /Every sign matches.*−3 m\/s/)
  assert.match(predict.verdict(state, [-2, 0, -3]), /2 of 3 signs match/)
})

test('throw stage: zero velocity at the top, constant acceleration, symmetric return', () => {
  const top = throwModel(15, 10, 1.5), back = throwModel(15, 10, 3)
  near(top.v, 0, 'top velocity'); near(top.y, 11.25, 'peak height'); near(top.a, -10, 'acceleration at the top')
  near(back.y, 0, 'return height'); near(back.v, -15, 'return velocity')
})

test('velocity-log stage: trapezoids net zero over 8 m, left readings give +10 m', () => {
  const trap = sampleModel(lessonSamples, 'trap', 4)
  near(trap.displacement, 0, 'net'); near(trap.distance, 8, 'distance'); near(trap.strips[0].area, 3, 'first strip')
  near(sampleModel(lessonSamples, 'left', 4).displacement, 10, 'left-reading model')
  near(sampleModel(lessonSamples, 'trap', 2).displacement, 4, 'displacement at the reversal')
  // The checkpoint asks about moving the middle timestamp; the stage agrees with its answer without showing it.
  near(sampleModel([[0, 4], [2, 2], [4, -4]], 'trap', 4).displacement, 4, 'checkpoint variant')
  const second = parts.get('physics-samples').part.lesson[2]
  assert.match(second, /26 m/); near(sampleModel([[0, 2], [2, 6], [5, 6]], 'trap', 5).displacement, 26, 'lesson prediction, straight segments')
  near(sampleModel([[0, 2], [2, 6], [5, 6]], 'left', 5).displacement, 22, 'lesson prediction, left readings')
})

test('every step of every stage renders clean, labelled markup at desktop and phone widths', () => {
  for (const def of Object.values(physicsStages)) {
    for (const [index, step] of def.steps.entries()) {
      for (const term of step.text.matchAll(/\[\[([a-z]+):/g)) assert.ok(quantities.includes(term[1]), def.id + ' uses quantity ' + term[1])
      const state = { ...initialState(def), ...step.set, _step: index }
      for (const w of [560, 360]) {
        const view = def.view(state, { w })
        assert.ok(view.summary.length > 20, def.id + ' summary')
        assert.match(view.equation, /^<math /, def.id + ' equation is MathML')
        for (const panel of view.panels) {
          assert.match(panel.svg, /^<svg viewBox="0 0 \d+ \d+" role="img" aria-label="[^"]{10,}"/, def.id + ' ' + panel.id + ' is labelled')
          assert.doesNotMatch(panel.svg, /NaN|undefined|Infinity/, def.id + ' ' + panel.id + ' step ' + index + ' draws finite numbers')
          const paints = [...panel.svg.matchAll(/<(?:linearGradient|radialGradient|pattern) id="([^"]+)"/g)].map(m => m[1])
          const used = new Set([...panel.svg.matchAll(/(?:fill|stroke)="url\(#([^)]+)\)"/g)].map(m => m[1]))
          assert.deepEqual(paints.sort(), [...used].sort(), def.id + ' ' + panel.id + ' defines each paint it uses exactly once')
        }
      }
    }
    const markup = stageMarkup(def)
    assert.doesNotMatch(markup, /\sstyle=/, def.id + ' uses no inline styles (the app CSP forbids them)')
    assert.match(markup, /aria-live="polite"/)
  }
})

test('each Python model round-trips through the bundled runner and rejects values it cannot draw', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const run = code => JSON.parse(python.globals.get('run_task')(code, 'null'))
  for (const def of Object.values(physicsStages).filter(def => def.python)) {
    const state = initialState(def)
    const result = run(def.python.code(state) + pythonFooter(def.python.names))
    assert.equal(result.error, undefined, def.id + ': ' + result.error)
    const values = readStageOutput(result.output)
    const patch = def.python.read(values, state)
    assert.equal(typeof patch, 'object', def.id + ' reads its own lesson values: ' + patch)
    assert.equal(typeof def.python.read(Object.fromEntries(def.python.names.map(name => [name, null])), state), 'string', def.id + ' rejects nulls')
  }
  const custom = run('points = [(0, 0), (2.5, 5), (4, 5)]' + pythonFooter(['points']))
  assert.deepEqual(readStageOutput(custom.output), { points: [[0, 0], [2.5, 5], [4, 5]] })
})

test('the throw stage rejects a gravity so small its drawing would be unbounded', () => {
  const def = physicsStages['physics-acceleration']
  assert.equal(typeof def.python.read({ v0: 15, g: 1e-8 }, initialState(def)), 'string')
  assert.equal(typeof def.python.read({ v0: 15, g: 1 }, initialState(def)), 'object')
})

test('the throw stage turns a secant into the tangent: the error is exactly −gh/2', () => {
  const def = physicsStages['physics-acceleration']
  const step = def.steps.findIndex(s => /limit of secants/.test(s.title))
  assert.ok(step > 0)
  const state = { ...initialState(def), ...def.steps[step].set }
  for (const h of [1, 0.5, 0.1]) {
    const { summary } = def.view({ ...state, h }, { w: 560 })
    const slope = Number(summary.match(/has slope ([+−-][\d.]+)/)[1].replace('−', '-'))
    assert.ok(Math.abs(slope - (9 - 10 * h / 2)) < 0.006, `h = ${h}: ${slope}`)
  }
  assert.doesNotMatch(def.view({ ...state, h: 0 }, { w: 560 }).summary, /secant/)
  assert.match(def.view({ ...state, shade: true, tangent: false }, { w: 560 }).equation, /largeop/, 'the area step shows y as an integral')
})
