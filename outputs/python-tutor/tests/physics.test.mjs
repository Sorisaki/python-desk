import assert from 'node:assert/strict'
import test from 'node:test'
import { gradeAnswer, taskKey } from '../public/bank.mjs'
import { evaluateItem } from '../public/learn-model.mjs'
import { recordGrade, schedule, summarize } from '../public/model.mjs'
import { bookChapter, bookOrigin, mathReturn, strands, validMathReadingOrigin } from '../public/math-model.mjs'
import { physicsBook, physicsTrack } from '../public/physics-course.mjs'
import { physicsApplicationLinks, physicsBridges, physicsReturn, physicsSourceReturn } from '../public/physics-routes.mjs'
import { physicsModelNotes } from '../public/physics-model-notes.mjs'
import { beamState } from '../public/physics-equilibrium.mjs'
import { electricProbe, intervalSlopes, intoPageForce, latchState, parallelState } from '../public/physics-visuals.mjs'
import { createPhysicsVisuals } from '../public/physics-visual-ui.mjs'
import { tracks } from '../public/tracks.mjs'
import { checkPhysics } from '../tools/check-content.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

const runPython = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})
const task = id => physicsTrack.bank.find(entry => entry.id === 'physics-' + id)
const part = (chapter, id) => physicsBook.chapters.find(entry => entry.id === 'physics-' + chapter).parts.find(row => row.id === 'physics-' + id)

test('Physics has ten browsable chapters and validates broken bridge and practice destinations', () => {
  assert.deepEqual(checkPhysics(), [])
  assert.deepEqual(physicsBook.chapters.map(chapter => chapter.parts.length), [4, 4, 3, 4, 4, 3, 4, 4, 3, 4, 4, 4, 3, 4])
  assert.deepEqual(physicsTrack.course.quizzes.map(form => form.items.length), [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 3, 4, 10, 7, 7, 2, 3, 3, 4, 6, 5, 5, 6, 2, 2, 1])
  const broken = { ...physicsBook, chapters: physicsBook.chapters.map(chapter =>
    chapter.id === 'physics-forces' ? { ...chapter, practice: 'missing-task' } : chapter) }
  assert.match(checkPhysics(physicsTrack, broken).join('\n'), /missing fresh problem/)
  const bridges = { ...physicsBridges, 'motion-samples': { ...physicsBridges['motion-samples'], heading: 'not-a-heading' } }
  assert.match(checkPhysics(physicsTrack, physicsBook, bridges).join('\n'), /unknown Maths heading/)
})

test('links return to the exact Physics part or canonical saved Practice identity', () => {
  for (const [key, bridge] of Object.entries(physicsBridges)) {
    const token = 'physics:' + key
    if (bridge.strand) {
      const strand = strands.find(entry => entry.id === bridge.strand)
      assert.ok(bookChapter(strand, bridge.reading).parts.some(entry => entry.id === bridge.heading))
      assert.equal(mathReturn(strand, token + ':lesson', tracks.python.course)[0],
        '/physics#learn/' + bridge.chapter + '@1/' + bridge.part)
      assert.equal(mathReturn(strand, token + ':book', tracks.python.course)[0],
        '/physics#textbook/' + bridge.chapter + '/' + bridge.part)
    } else {
      const subject = bridge.cpp ? 'cpp' : 'python'
      assert.equal(physicsReturn(token + ':lesson', subject, bridge[subject])[0],
        '/physics#learn/' + bridge.chapter + '@1/' + bridge.part)
      assert.equal(physicsReturn(token + ':lesson', subject, 'functions-return'), undefined)
    }
    if (bridge.task) assert.equal(physicsReturn(token + ':practice', bridge.strand ?? (bridge.cpp ? 'cpp' : 'python'), bridge.python ?? bridge.cpp)[0],
      '/physics#practice/' + taskKey(physicsTrack.bank.find(entry => entry.id === bridge.task)))
  }
  assert.equal(physicsReturn('physics:constructor:lesson', 'linear'), undefined)
  assert.equal(physicsReturn('physics:motion-samples:lesson', 'linear'), undefined)
})

test('Maths, Python and C++ entry points return to the exact originating content', () => {
  const fixtures = [
    ['math-book', 'math-signed-accumulation', 'choose-an-interpolation', 'physics-motion', 'physics-samples',
      '/math#math-reading/calculus/math-signed-accumulation//choose-an-interpolation'],
    ['math-lesson', 'math-calculus', 'math-signed-accumulation', 'physics-motion', 'physics-samples',
      '/math#learn/math-calculus@1/math-signed-accumulation'],
    ['math-book', 'math-linear-systems', 'eliminate', 'physics-circuits', 'physics-kirchhoff',
      '/math#math-reading/linear/math-linear-systems//eliminate'],
    ['python-lesson', 'loops', 'loops-total', 'physics-motion', 'physics-samples', '/#learn/loops@1/loops-total'],
    ['cpp-lesson', 'cpp-values', 'cpp-values-divide', 'physics-motion', 'physics-graphs', '/cpp#learn/cpp-values@1/cpp-values-divide']
  ]
  for (const [surface, fromChapter, fromPart, chapter, part, source] of fixtures) {
    const [url, label] = physicsApplicationLinks(surface, fromChapter, fromPart).find(([url]) => url.includes('/' + chapter + '/' + part + '/'))
    assert.ok(label)
    assert.equal(physicsSourceReturn(url.split('/').at(-1), chapter, part)[0], source)
    assert.equal(physicsSourceReturn(url.split('/').at(-1), 'physics-wave-motion', 'physics-wave-travel'), undefined)
  }
  const [nested] = physicsApplicationLinks('math-book', 'math-signed-accumulation', 'choose-an-interpolation', 'py-test-compose')[0]
  assert.equal(physicsSourceReturn(nested.split('/').at(-1), 'physics-motion', 'physics-samples')[0],
    '/math#math-reading/calculus/math-signed-accumulation/py-test-compose/choose-an-interpolation')
  const calculus = strands.find(strand => strand.id === 'calculus')
  const labOrigin = taskKey(calculus.lab) + '~' + calculus.lab.objective
  assert.ok(validMathReadingOrigin(calculus, labOrigin, tracks.python.bank))
  assert.equal(validMathReadingOrigin(calculus, labOrigin + '~unknown', tracks.python.bank), false)
  const [labDetour] = physicsApplicationLinks('math-book', 'math-signed-accumulation', 'choose-an-interpolation', labOrigin)[0]
  assert.equal(physicsSourceReturn(labDetour.split('/').at(-1), 'physics-motion', 'physics-samples')[0],
    '/math#math-reading/calculus/math-signed-accumulation/' + labOrigin + '/choose-an-interpolation')
  assert.equal(mathReturn(calculus, labOrigin, tracks.python.course, tracks.python.bank)[0],
    '/math#practice/' + taskKey(calculus.lab) + '//' + calculus.lab.objective)
  const chapter = bookChapter(calculus, 'math-signed-accumulation')
  const startedInBook = bookOrigin(chapter, 'choose-an-interpolation', calculus.lab.objective)
  const bookToLabOrigin = taskKey(calculus.lab) + '~' + startedInBook
  assert.ok(validMathReadingOrigin(calculus, bookToLabOrigin, tracks.python.bank))
  const [bookToLabDetour] = physicsApplicationLinks('math-book', chapter.id, 'choose-an-interpolation', bookToLabOrigin)[0]
  assert.equal(physicsSourceReturn(bookToLabDetour.split('/').at(-1), 'physics-motion', 'physics-samples')[0],
    '/math#math-reading/calculus/math-signed-accumulation/' + bookToLabOrigin + '/choose-an-interpolation')
  assert.equal(physicsSourceReturn('via:motion-samples:math-book:%2F%2Fexample.com', 'physics-motion', 'physics-samples'), undefined)
  assert.equal(physicsSourceReturn('via:motion-samples:math-book:%Q', 'physics-motion', 'physics-samples'), undefined)
  assert.equal(physicsSourceReturn('via:motion-cpp:cpp-lesson:extra', 'physics-motion', 'physics-graphs'), undefined)
})

test('worked motion, force, energy and moment answers agree with separately calculated quantities', () => {
  const points = part('motion', 'graphs').graph.dots
  const slopes = points.slice(1).map(([t, x], i) => (x - points[i][1]) / (t - points[i][0]))
  assert.deepEqual(slopes, [2, 0, -3])
  const velocity = part('motion', 'samples').graph
  assert.equal(velocity.referenceY, 0)
  assert.ok(velocity.dots.every(([time, value]) => value === 4 - 2 * time))
  const samples = [0, 1, 4]
  const positionAt = t => 4 * t - t ** 2
  assert.deepEqual(samples.slice(1).map((t, i) => positionAt(t) - positionAt(samples[i])), [3, -3])
  assert.equal((12 - 4) / 4, 2)
  assert.equal(4 * 10 - 5, 35)
  assert.equal(0.5 * 4 ** 2 / 2, 4)
  assert.equal(Math.sqrt(2 * (0.5 * 2 * 2 ** 2 + (5 - 1) * 3) / 2), 4)
  assert.equal(Math.sqrt(2 * 10 * 1.8), 6)
  assert.equal(0.5 * 2 * 3 ** 2 + 0.5 * 1 * 3 ** 2 - 0.5 * 3, 12)
  assert.equal(20 * 2 + 40 * 3, 4 * 40)
  assert.equal(-4 * 20 + 2 * 20 + 1 * 40, 0)
  for (const [arm, weight, reaction] of [[1, 24, 46], [2, 12, 34], [4, 6, 28]]) {
    assert.equal((-2) * (-12) - arm * weight, 0)
    assert.equal(reaction - 12 - 10 - weight, 0)
  }
  const experiment = part('equilibrium', 'balance').experiment
  for (const [arm, moment, direction] of [[2, '+10', 'Counterclockwise'], [3, '0', 'No initial turn'], [4, '−10', 'Clockwise']]) {
    const output = experiment.values(arm)
    assert.ok(output.includes('Net ' + moment + ' N·m') && output.includes(direction))
  }
  const diagram = part('forces', 'components').diagram
  assert.deepEqual(diagram.arrows.map(arrow => [Math.sign(arrow.end[0]), Math.sign(arrow.end[1])]),
    [[-1, 0], [0, 1], [0, -1], [1, -1]])
})

test('written practice checks the stated answer shape and quiz items point to lesson objectives', async () => {
  const reactions = (40 * 3 + 40 * 4.5) / 6
  const load = (18 * 1.5 - 12 * 0.75) / 0.6
  const finalSpeed = (2 * 6) / (2 + 4)
  const fixtures = [
    ['read-cart-graph', [0, (1 - 7) / (5 - 2)], [7, 1]],
    ['balance-forces', [-20, 44 - 12], [-20, 44]],
    ['dock-collision', [finalSpeed, 0.5 * 2 * 6 ** 2 - 0.5 * 6 * finalSpeed ** 2], [2, 12]],
    ['check-support-reactions', [80 - reactions, reactions], [40, 40]],
    ['balance-final', [1, load, 16 + 18 + 12 + load], [1, 30, 60]]
  ]
  for (const [id, correct, incorrect] of fixtures) {
    assert.equal(gradeAnswer(task(id), JSON.stringify(correct)).results[0].ok, true, id)
    assert.equal(gradeAnswer(task(id), JSON.stringify(incorrect)).results[0].ok, false, id)
  }
  for (const form of physicsTrack.course.quizzes) {
    // A unit's ideas check covers the unit's single chapter.
    const chapterId = form.chapter ?? physicsTrack.course.units.find(unit => unit.id === form.unit).members[0]
    for (const question of form.items) {
      assert.equal(physicsTrack.course.objectiveFor(question.objective).chapter.id, chapterId)
      assert.equal((await evaluateItem(question, String(question.correct))).ok, true)
      assert.equal((await evaluateItem(question, String((question.correct + 1) % question.options.length))).ok, false)
    }
  }
})

test('every Physics example runs offline through the bundled Python harness', async () => {
  const run = await runPython
  const examples = physicsBook.chapters.flatMap(chapter => chapter.parts.flatMap(part => part.example ?? []))
  assert.equal(examples.length, 7)
  for (const example of examples) {
    const result = run(example.code)
    assert.equal(result.error, undefined)
    assert.equal(result.output.trim(), example.observed)
  }
})

test('new model comparisons cover every chapter and run against independent benchmarks', async () => {
  assert.equal(Object.keys(physicsModelNotes).length, 14)
  assert.equal(new Set(Object.keys(physicsModelNotes).map(id => physicsTrack.course.objectiveFor(id).chapter.id)).size, 14)
  const broken = { ...physicsModelNotes }
  delete broken['physics-system']
  assert.match(checkPhysics(physicsTrack, physicsBook, physicsBridges, broken).join('\n'), /missing model comparison in physics-forces/)
  const modelRows = id => physicsModelNotes['physics-' + id].comparison.rows
  // For v(t) = 3t² over 0–2 s, n equal trapezoids give 8 + 4/n² m.
  const displacements = [1, 2, 4].map(n => 8 + 4 / n ** 2)
  assert.deepEqual(displacements, [12, 9, 8.25])
  assert.equal(2 * (12 / 6), Number(modelRows('system')[0][3].split(' ')[0]))
  assert.equal(4 * (12 / 6), Number(modelRows('system')[1][3].split(' ')[0]))
  assert.deepEqual(modelRows('work').map(row => Number(row[3].split(' ')[0])), [50 + 6 * 5, 50, 50 - 6 * 5])
  assert.equal(-4 * 17.5 + 2 * 20 + 30, 0)
  assert.equal(2 * 20 - 100, -60)
  assert.deepEqual(modelRows('wave-travel').map(row => Number(row[3].split(' ')[0])), [12 / Math.sqrt(4 / 0.25), 12 / Math.sqrt(4 / 0.25), 12 / Math.sqrt(16 / 0.25)])
  assert.equal(modelRows('wave-nodes').find(row => row[0] === '2 m')[3], 'Stationary')
  assert.equal(9e9 * 2e-6 * (1 / 3 + 1), 24000)
  assert.equal(9e9 * 2e-6 / 4 * 2, 9000)
  assert.equal(Number(modelRows('magnetic-paths')[1][2].split(' ')[0]), 2 * 36 * 0.5)
  const run = await runPython
  const examples = Object.values(physicsModelNotes).flatMap(note => note.example ?? [])
  assert.equal(examples.length, 4)
  for (const { code, observed } of examples) {
    const output = run(code)
    assert.equal(output.error, undefined)
    assert.equal(output.output.trim(), observed)
  }
  const motion = physicsModelNotes['physics-samples'].example
  assert.equal(run(motion.code).output.trim().split('\n').at(-1), '4 ' + displacements.at(-1) + ' ' + (displacements.at(-1) - 8))
})

test('coding contracts admit alternatives and detect wrong widths, unsigned changes, reversed force and mutation', async () => {
  const run = await runPython
  const checks = [
    ['sampled-displacement', 'def sampled_change(readings):\n    return round(sum((b[0]-a[0])*(a[1]+b[1])/2 for a,b in zip(readings, readings[1:])), 6)',
      ['total += (t1 - t0)', 'total += 1'], ['v0 + v1', 'abs(v0 + v1)']],
    ['torque-directions', 'def one_moment(p, load):\n    x, y, fx, fy = load\n    return x * fy - y * fx - (p[0] * fy - p[1] * fx)',
      ['dx * load[3] - dy * load[2]', 'abs(dx * load[3] - dy * load[2])']],
    ['signed-torques', 'def sum_torques(pivot, loads):\n    ox, oy = pivot\n    return sum(x * fy - y * fx for x, y, fx, fy in loads) - ox * sum(row[3] for row in loads) + oy * sum(row[2] for row in loads)',
      ['total += (x - px) * fy - (y - py) * fx', 'total += (x - px) * fy'],
      ['    return total', '    loads.clear()\n    return total']]
  ]
  for (const [id, alternative, ...mistakes] of checks) {
    const { tests, solution } = task(id)
    for (const code of [solution, alternative]) assert.equal(run(code, tests).results.filter(result => result.ok).length, tests.length, id)
    for (const change of mistakes) assert.ok(run(solution.replace(...change), tests).results.some(result => !result.ok), id)
  }
  assert.ok(run(task('signed-torques').solution.replace('    return total', '    loads.clear()\n    return total'),
    task('signed-torques').tests).results.some(result => result.category === 'mutation'))
  const small = task('sampled-displacement').tests[1]
  const callable = number => 'def sampled_change(readings):\n    return ' + number
  assert.equal(run(callable('-0.2500000001'), [small]).results[0].ok, true)
  assert.equal(run(callable('-0.25000001'), [small]).results[0].ok, false)
  assert.equal(run(callable('0.0000001'), [task('sampled-displacement').tests[2]]).results[0].ok, false)
})

test('new written answers follow independent wave, field, circuit, and induction calculations', () => {
  const speed = (9 - 1) / 2
  const wavelength = 2 * 120 / 3
  const field = 9e9 * (1e-6 / 9 + 4e-6 / 4)
  const equivalent = 1 / (1 / 4 + 1 / 12)
  const sourceA = 12 / (1 + equivalent)
  const branchV = 12 - sourceA
  const magneticForce = 2e-6 * 40 * 0.5
  const flux = [-10, -20, -20, 10]
  const signedEmf = [2, 1, 3].map((dt, i) => 6 * (flux[i] - flux[i + 1]) / dt)
  const fixtures = [
    ['wave-crest-arrivals', [speed, (25 - 1) / speed, 12 / speed], [4, 6, 12]],
    ['wave-string-modes', [3, wavelength, 2400 / wavelength], [2, 120, 20]],
    ['check-field-direction', [Math.round(field), Math.round(-2e-6 * field * 1000)], [10000, 20]],
    ['power-current-branches', [3000, branchV * 1000 / 4, branchV * 1000 / 12, sourceA ** 2], [3000, 3000, 1000, 9]],
    ['check-bending-charge', [Math.round(magneticForce * 1e6), Math.round(100 * 2e-9 * 40 ** 2 / magneticForce), -1], [40, 8, 1]],
    ['check-coil-reversal', signedEmf, [-30, 0, 60]],
    ['transfer-radio-delay', [3e8 / 1e8, 3e8 / 1.5e8, 1000 * 300000 / 3e8], [3, 2, 2]]
  ]
  for (const [id, correct, wrong] of fixtures) {
    assert.equal(gradeAnswer(task(id), JSON.stringify(correct)).results[0].ok, true, id)
    assert.equal(gradeAnswer(task(id), JSON.stringify(wrong)).results[0].ok, false, id)
  }
  assert.equal(sourceA * 1000, fixtures[3][1][1] + fixtures[3][1][2])
  assert.equal(sourceA * 12, fixtures[3][1][3] + branchV ** 2 / 4 + branchV ** 2 / 12)
})

test('wave figures follow the moving pattern and the fixed-end condition', () => {
  const pulseCases = part('wave-motion', 'wave-travel').investigation.choices
  for (const [index, option] of pulseCases.entries()) {
    const [, , crest] = option.graph.curves[0].points
    const time = [0, 0.75, 1, 1.25, 2][index]
    const height = [0, 1, 2, 1, 0][index]
    assert.deepEqual(crest, [4 + 2 * time, 2])
    assert.deepEqual(option.graph.dots, [[6, height]])
    assert.deepEqual(option.secondaryGraph.dots, [[time, height]])
    assert.deepEqual(option.graph.y, option.secondaryGraph.y)
    const history = option.secondaryGraph.curves[0].points
    const end = history.findIndex(([t]) => t >= time)
    const [t0, h0] = history[Math.max(0, end - 1)]
    const [t1, h1] = history[end]
    assert.equal(t0 === t1 ? h1 : h0 + (time - t0) * (h1 - h0) / (t1 - t0), height)
  }
  const modes = part('wave-interference', 'wave-nodes').investigation.choices
  for (const [index, option] of modes.entries()) {
    const points = option.graph.curves[0].points
    const harmonic = index + 1
    for (let i = 0; i <= harmonic; i++) assert.ok(Math.abs(points[i * 48 / harmonic][1]) < 1e-10)
    assert.deepEqual(option.graph.dots, index ? [[0, 0], [2, 0], [4, 0]] : [[0, 0], [4, 0]])
  }
  const sum = part('wave-interference', 'wave-superpose').graph.curves
  assert.deepEqual(sum[0].points.map(([, y], i) => y + sum[1].points[i][1]), [0, 3, 0, -3, 0])
  const emf = part('induction', 'faraday-lenz')
  const points = emf.graph.dots
  assert.deepEqual(points.slice(1).map(([t, phi], i) => -10 * (phi - points[i][1]) / (t - points[i][0])), [-20, -0, 30])
  for (const [i, choice] of emf.investigation.choices.entries()) {
    const time = [[0, 2], [2, 5], [5, 7]][i]
    assert.deepEqual(choice.graph.x, choice.secondaryGraph.x)
    assert.deepEqual(choice.graph.guides.map(guide => guide.x), time)
    assert.deepEqual(choice.secondaryGraph.guides.map(guide => guide.x), time)
    assert.deepEqual(choice.secondaryGraph.curves[i].points, time.map(t => [t, [-20, 0, 30][i]]))
    assert.deepEqual(choice.table.rows[0], [['0–2', '+4', '2', '−20'], ['2–5', '0', '3', '0'], ['5–7', '−6', '2', '+30']][i])
  }
})

test('visual model states agree with separate balance, path and vector checks', () => {
  assert.deepEqual([2, 3, 4].map(arm => {
    const { loads, net, turn } = beamState(arm)
    assert.deepEqual(loads.map(load => load.force), [-15, -10])
    assert.deepEqual(loads.map(load => load.x), [-2, arm])
    return [net, turn]
  }), [[10, 'counterclockwise'], [0, 'balance'], [-10, 'clockwise']])
  const { circuitDrawing } = createPhysicsVisuals({ escape: value => value })
  for (const closed of [false, true]) {
    const state = parallelState(closed)
    assert.deepEqual(state.connections, [['source+', 'A', 2], ['A', 'B', 6], [closed ? 'A' : 'open terminal', 'B', 3]])
    assert.deepEqual([state.between, ...state.currents, state.total], closed ? [6, 1, 2, 3] : [9, 1.5, 0, 1.5])
    assert.equal(state.total * 2 + state.between, 12)
    const diagram = circuitDrawing(state, false)
    assert.match(diagram, closed ? /data-switch="closed" d="M302 63V100"/ : /data-switch="open" d="M302 63l18 28"/)
    assert.match(diagram, /M42 112V190H302V158/)
    assert.doesNotMatch(diagram, /M42 112V190H302V100/)
    assert.equal((circuitDrawing(state, true).match(/physics-vector"/g) ?? []).length, closed ? 2 : 1)
  }
  assert.deepEqual(latchState([[2, 3], [1, -3]]), { mass: 3, momentum: 3, velocity: 1, beforeEnergy: 13.5, afterEnergy: 1.5 })
  assert.deepEqual(electricProbe([[-1, 0, 1], [0, 1, -1]], -1), {
    contributions: [[9000, 0], [0, 9000]], field: [9000, 9000], force: [-9, -9]
  })
  assert.deepEqual([intoPageForce(1), intoPageForce(-1)], [[0, 1], [0, -1]])
  assert.deepEqual(intervalSlopes(part('motion', 'graphs').graph.dots).map(row => row.rate), [2, 0, -3])
})

test('content checks reject a selected marker or guide outside its graph', () => {
  const chapters = physicsBook.chapters.map(chapter => ({ ...chapter,
    parts: chapter.parts.map(reading => {
      if (reading.id !== 'physics-wave-travel') return reading
      return { ...reading, investigation: { ...reading.investigation, choices: reading.investigation.choices.map(choice =>
        ({ ...choice, secondaryGraph: { ...choice.secondaryGraph, dots: [[4, 2]] } })) } }
    })
  }))
  const invalid = checkPhysics(physicsTrack, { ...physicsBook, chapters })
  assert.ok(invalid.some(message => message.includes('incomplete section physics-wave-travel')))
})

test('the four new guided coding contracts catch plausible errors and accept independent solutions', async () => {
  const run = await runPython
  const checks = [
    ['wave-arrival-lab',
      'def arrival_times(origin_m, launch_s, speed_mps, sensors_m):\n    t = []\n    for x in sensors_m:\n        t.append((x - origin_m + launch_s * speed_mps) / speed_mps)\n    return t',
      ['(x - origin_m)', 'x'], ['for x in sensors_m', 'for x in sorted(sensors_m)']],
    ['wave-overlap-lab',
      'def combined_snapshot(first_mm, second_mm):\n    result = []\n    for i in range(len(first_mm)):\n        result.append(first_mm[i] + second_mm[i])\n    return result',
      ['a + b', 'max(a, b)'], ['a + b', 'abs(a) + abs(b)']],
    ['circuit-lab',
      'def split_current(supply_v, series_ohm, branch_ohm):\n    if not branch_ohm:\n        return []\n    eq = 1 / sum(1 / r for r in branch_ohm)\n    total = supply_v / (series_ohm + eq)\n    return [round((supply_v - series_ohm * total) / r, 6) for r in branch_ohm]',
      ['branch_v / r', 'supply_v / r'], ['sum(1 / r for r in branch_ohm)', '1 / sum(branch_ohm) if branch_ohm else 0']],
    ['induction-emf-lab',
      'def coil_emf(turns, readings):\n    result = []\n    for i in range(1, len(readings)):\n        dt = readings[i][0] - readings[i-1][0]\n        change = readings[i-1][1] - readings[i][1]\n        result.append(round(turns * change / dt, 6))\n    return result',
      ['-turns', 'turns'], ['(t1 - t0)', '1'], ['(phi1 - phi0)', 'phi1']]
  ]
  for (const [id, alternative, ...mistakes] of checks) {
    const { tests, solution } = task(id)
    for (const code of [solution, alternative]) {
      const result = run(code, tests)
      assert.equal(result.error, undefined, id)
      assert.equal(result.results.filter(row => row.ok).length, tests.length, id)
    }
    for (const change of mistakes) assert.ok(run(solution.replace(...change), tests).results.some(row => !row.ok), id)
  }
  const nearZero = task('induction-emf-lab').tests[2]
  assert.equal(run('def coil_emf(*args):\n    return [0.0000250001]', [nearZero]).results[0].ok, true)
  assert.equal(run('def coil_emf(*args):\n    return [0]', [nearZero]).results[0].ok, false)
  assert.equal(run('def coil_emf(*args):\n    return [-20, 0.0000000001, 30]', [task('induction-emf-lab').tests[0]]).results[0].ok, false)
})

test('original evidence rules distinguish a Physics lab from independent Practice', () => {
  const now = Date.parse('2026-11-28T10:00:00Z')
  const results = { results: [{ ok: true }] }
  const guided = task('sampled-displacement')
  const independent = task('read-cart-graph')
  const log = recordGrade(recordGrade([], guided, 'lab', 'lab-1', results, now), independent, 'check', 'check-1', results, now)
  assert.deepEqual(log.map(event => event.evidence), ['guided', 'independent'])
  assert.equal(summarize(log, independent.skill, now).independent.passes, 1)
  assert.equal(summarize(log, 'functions', now).independent.passes, 0)
  assert.equal(schedule(log, independent.skill, now, undefined, physicsTrack.bank), null)
})


test('added Physics problems recompute from their prompts and reject a plausible slip', () => {
  const g = 10, k = 9e9
  const springV = Math.sqrt(100 * 0.2 ** 2 / 4)
  const junction = (12 / 2 + 3 / 3) / (1 / 2 + 1 / 3 + 1 / 3)
  const fixtures = [
    // [id, values computed from the prompt, a plausible mistake]
    ['rail-round-trip', [9 + 4, -1 - 4, -1 + 3], [5, -5, -4]],
    ['ramp-turnaround', [12 - 3 * 6, (12 + (12 - 3 * 6)) / 2 * 6, 12 / 3], [-6, 30, 4]],
    ['push-two-carts', [18 / 6, 4 * 18 / 6, -4 * 18 / 6], [3, 18, -18]],
    ['crate-push-test', [-20, -0.3 * 5 * g, (30 - 0.3 * 5 * g) / 5], [-25, -15, 3]],
    ['puck-string-radius', [2 ** 2 / 0.25, 0.5 * 2 ** 2 / 0.25, 0.5 * 2 ** 2 / 0.125], [16, 8, 4]],
    ['box-work-ledger', [15 * 4, -9 * 4, 0, Math.sqrt(2 * (15 * 4 - 9 * 4) / 3)], [60, 36, 0, 4]],
    ['drop-with-drag', [2 * g * 5, Math.sqrt(2 * g * 5), 2 * g * 5 - 0.5 * 2 * 8 ** 2], [100, 10, 92]],
    ['couple-check', [10 - 10, 2 * 10 + -1 * -10, 0 * 10 + -3 * -10, 1], [0, 10, 10, 1]],
    ['sensor-cycle', [6, (700 - 100) / 3, 1000 / ((700 - 100) / 3), 12], [12, 150, 7, 24]],
    ['spring-release', [-100 * 0.2, -100 * 0.2 / 4, springV, Math.sqrt(16 / 4)], [20, 5, 1, 4]],
    ['pulse-overlap', [1 - 3, 3 - 3, 4 + 1, 4], [4, 6, 5, 0]],
    ['tuning-beats', [512 - 4, 512 - 2, 515 - 512], [516, 514, 3]],
    ['coulomb-pair', [1000 * k * 2e-6 * 5e-6 / 0.3 ** 2, -1000 * k * 2e-6 * 5e-6 / 0.3 ** 2, 1000 * k * 2e-6 * 5e-6 / 0.6 ** 2], [1000, 1000, 500]],
    ['midpoint-potential', [2 * k * 4e-6 / 2, 0, 1000 * 2e-6 * 2 * k * 4e-6 / 2], [36000, 18000, 72]],
    ['isolated-capacitor', [3 * 4, 0.5 * 3 * 4 ** 2, 12 / 1.5, 0.5 * 1.5 * (12 / 1.5) ** 2], [12, 48, 2, 6]],
    ['lamp-budget', [9 / 3, 9 * 9 / 3, 60 * 9 / 3], [3, 9, 180]],
    ['junction-check', [junction, (12 - junction) / 2, (3 - junction) / 3, junction / 3], [6, 3, 1, 4]],
    ['rc-switch-on', [1000 * 4000 * 250e-6, 1000 * 12 / 4000, 12], [1000, 0, 12]],
    ['wire-field-compass', [90, 180, 270, 270], [270, 0, 90, 90]],
    ['charge-in-field', [1e6 * 4e-6 * 50 * 0.2, 1, -1, 1e6 * 4e-6 * 50 * 0.2 * 0.5], [40, 1, -1, 35]],
    ['tilted-loop-flux', [0, 60, 90, 180].map(angle => 1000 * 0.4 * 0.05 * Math.cos(angle * Math.PI / 180)), [0, 17, 20, 0]],
    ['step-down-transformer', [240 * 50 / 600, 3 * 240 * 50 / 600, 1000 * 3 * 240 * 50 / 600 / 240, 0], [20, 60, 3000, 20]]
  ]
  for (const [id, values, wrong] of fixtures) {
    const problem = task(id)
    assert.equal(problem.kind, 'transfer', id)
    assert.equal(physicsTrack.course.objectiveFor(problem.objective)?.chapter.id, problem.skill, id)
    const rounded = values.map(value => Math.round(value))
    values.forEach((value, i) => assert.ok(Math.abs(value - rounded[i]) < 1e-9, id + ' answer ' + i + ' is not whole: ' + value))
    assert.equal(gradeAnswer(problem, JSON.stringify(rounded)).results[0].ok, true, id)
    assert.equal(gradeAnswer(problem, rounded.join(', ').replace(/^/, '[').concat(']')).results[0].ok, true, id)
    assert.equal(gradeAnswer(problem, JSON.stringify(wrong)).results[0].ok, false, id)
  }
  // Every chapter now offers at least three written problems besides its optional Python labs.
  for (const chapter of physicsBook.chapters) {
    const written = physicsTrack.bank.filter(entry => entry.skill === chapter.id && entry.physicsWritten)
    assert.ok(written.length >= 3, chapter.id + ' has ' + written.length + ' written problems')
  }
})
