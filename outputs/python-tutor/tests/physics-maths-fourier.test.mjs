import assert from 'node:assert/strict'
import test from 'node:test'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { fou } from '../public/math-physics-fourier-a.mjs'
import { fouPractice } from '../public/math-physics-fourier-support.mjs'
import { fourierPart } from '../public/math-physics-fourier.mjs'
import { fourierBook, fourierApplied } from '../public/math-book-physics-fourier.mjs'
import { fourierFigures, projectionModel, squareModel, squarePartial, toneSpectrum, pluckAmplitude, pluckAt, stringSeries,
  stringTravelling, rodTemperature, rodTau, rod, relaxModel, plateSeries } from '../public/math-figures-physics-fourier.mjs'
import { controlList } from '../public/figure-kit.mjs'
import { strands, mathBooks, mathTrack } from '../public/math-model.mjs'

// Mathematics for physics, tranche D4 (Fourier series and first PDEs): every Python example runs in the bundled Pyodide and
// prints what the lesson shows, every figure model agrees with an independent calculation, and every Practice task accepts a
// correct answer and rejects the cheap wrong methods named below.
const run = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})
const ids = Object.values(fou)
const strand = strands.find(item => item.id === 'physics-maths')
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), a + ' vs ' + b)

test('the strand holds the six Fourier blocks in order, each fully supplied', () => {
  const blockIds = strand.blocks.map(block => block.id)
  const first = blockIds.indexOf(ids[0])
  assert.ok(first > 0)
  assert.deepEqual(blockIds.slice(first, first + ids.length), ids)
  assert.deepEqual(fourierPart.blocks.map(block => block.id), ids)
  for (const id of ids) {
    assert.ok(strand.reading[id].heading && strand.reading[id].prompt && strand.reading[id].answer, id)
    assert.ok(fourierPart.notes[id].key && fourierPart.notes[id].pitfall && fourierPart.notes[id].contrast, id)
    assert.ok(fourierPart.reading[id].source?.[0], id + ' reading source')
  }
  assert.equal(fourierPart.starts.length, ids.length)
  for (const [context, guide] of fourierPart.starts) assert.ok(context && fourierPart.guides[guide], guide)
  for (const [guideId, guide] of Object.entries(fourierPart.guides)) {
    assert.ok(ids.includes(guide.objective), guideId)
    assert.ok(Object.values(fouPractice).includes(guide.practice), guideId + ' practice ' + guide.practice)
  }
})

test('every lesson example, experiment, guide and book example prints exactly what the page says', async () => {
  const python = await run
  let runs = 0
  const check = (code, observed, label) => {
    const result = python(code)
    assert.equal(result.error, undefined, label)
    assert.equal(result.output.trim(), observed, label)
    runs += 1
  }
  for (const block of fourierPart.blocks) {
    const lines = block.example.code.split('\n').length
    for (const goal of block.teaching.subgoals) {
      assert.ok(goal.lines[0] >= 1 && goal.lines[0] <= goal.lines[1] && goal.lines[1] <= lines, block.id + ' subgoal ' + goal.label)
    }
    check(block.example.code, block.example.observed, block.id)
    for (const input of block.teaching.experiment.inputs) check(input.code, input.observed, block.id + ' ' + input.id)
    const wrong = block.checkpoint.options.map((_, index) => index).filter(index => index !== block.checkpoint.correct)
    assert.deepEqual(Object.keys(block.checkpoint.mistakes).map(Number).sort(), wrong, block.id + ' mistakes')
  }
  for (const [id, guide] of Object.entries(fourierPart.guides)) check(guide.example.code, guide.example.observed, id)
  for (const chapter of fourierBook.chapters) for (const part of chapter.parts) {
    if (part.example) check(part.example.code, part.example.observed, part.id)
  }
  assert.equal(runs, 36)
})

test('every companion chapter matches its lesson and the applied parts sit in the shared supplement', () => {
  const book = mathBooks['physics-maths']
  assert.deepEqual(fourierBook.chapters.map(chapter => chapter.id), ids)
  for (const chapter of fourierBook.chapters) {
    assert.equal(chapter.title, fourierPart.reading[chapter.id].heading)
    assert.equal(chapter.lesson, chapter.id)
    assert.equal(chapter.practice, fouPractice[chapter.id])
    assert.ok(chapter.parts.some(part => part.example) && chapter.parts.some(part => part.questions?.length))
    assert.ok(book.chapters.includes(chapter))
  }
  assert.ok(book.groups.some(group => group.chapters.join() === ids.join()))
  const supplement = book.chapters.find(chapter => chapter.id === 'mp-applied')
  for (const part of fourierApplied) {
    assert.ok(part.id.startsWith('fou-'))
    assert.ok(supplement.parts.includes(part))
    assert.ok(part.related.length === 1 && part.related[0][0].startsWith('de-'))
  }
  assert.deepEqual(fourierBook.practice.map(task => task.id), ids.map(id => fouPractice[id]))
  for (const task of fourierBook.practice) {
    assert.equal(task.kind, 'independent')
    assert.equal(task.optional, true)
    assert.ok(ids.includes(task.objective))
    assert.equal(task.skill, 'math-physics')
    assert.ok(mathTrack.bank.some(item => item.id === task.id), task.id)
  }
  // Every figure lands on a section that exists.
  const parts = new Set(fourierBook.chapters.flatMap(chapter => chapter.parts.map(part => part.id)))
  for (const [id, figure] of Object.entries(fourierFigures)) for (const part of figure.places.parts) assert.ok(parts.has(part), id + ' ' + part)
})

test('the figure models agree with independent calculations', () => {
  // Projection: the box has coefficients 4/(nπ) for odd n, the leftover is orthogonal, and Parseval holds.
  for (const modes of [1, 3, 8, 15]) {
    const box = projectionModel(2, modes)
    box.coefficients.forEach((c, k) => near(c, (k + 1) % 2 ? 4 / ((k + 1) * Math.PI) : 0, 2e-3))
    assert.ok(box.overlap < 1e-9, 'leftover orthogonal for ' + modes)
    const squares = box.coefficients.reduce((sum, c) => sum + c * c / 2, 0)
    near(box.error ** 2, 1 - squares, 1e-6)
  }
  // The triangle plucked at 0.3 has coefficients 2 sin(nπ·0.3) / (π² n² · 0.3 · 0.7).
  projectionModel(1, 6).coefficients.forEach((c, k) => near(c, pluckAmplitude(0.3, k + 1), 1e-4))
  // Square wave: the peak settles at 1.179 for every N the control offers, and the rms error is the integral of the squared difference.
  for (let N = 1; N <= 61; N += 2) {
    const model = squareModel(N)
    let peak = 0, sum = 0
    const fine = 20000
    for (let k = 1; k <= fine; k++) peak = Math.max(peak, squarePartial(3.2 * k / fine / (N + 1), N))
    near(model.peak, peak, 2e-3)
    for (let k = 0; k < fine; k++) { const x = Math.PI * (k + 0.5) / fine; sum += (1 - squarePartial(x, N)) ** 2 * Math.PI / fine }
    near(model.rms, Math.sqrt(sum / Math.PI), 2e-3)
    if (N >= 21) assert.ok(model.peak > 1.17 && model.peak < 1.19, 'N = ' + N)
  }
  // A sampled tone: whole cycles fold onto the nearest bin, and the spectrum satisfies Parseval.
  for (const n of [8, 16]) for (let cycles = 0; cycles <= 12; cycles += 0.5) {
    const t = toneSpectrum(cycles, n)
    near(t.total, t.x.reduce((sum, v) => sum + v * v, 0) / n, 1e-9)
    if (Number.isInteger(cycles)) {
      const folded = ((cycles % n) + n) % n, expected = folded > n / 2 ? n - folded : folded
      assert.equal(t.peak, expected)
      assert.equal(t.alias, expected)
      assert.ok(t.onGrid)
    } else assert.ok(Math.max(...t.magnitude) < 0.5 || cycles % 1 === 0)
  }
  assert.equal(toneSpectrum(5, 8).peak, 3)
  // The drawn axis must reach the largest bar: DC and Nyquist tones have |X|/N = 1.
  for (const cycles of [0, 4, 8, 12]) {
    const { plot } = fourierFigures.dftTone.draw({ cycles, n: 0 })
    const tallest = Math.min(...[...plot.matchAll(/class="study-dot" cx="[^"]+" cy="([^"]+)"/g)].map(m => Number(m[1])))
    const one = Number(plot.match(/points="42,([\d.]+) 46,[\d.]+"\/><text[^>]*>1<\/text>/)[1])
    assert.ok(Math.abs(tallest - one) < 0.01, 'the tallest bar reaches the tick for 1, not a clamp')
    assert.equal(Math.max(...toneSpectrum(cycles, 8).magnitude).toFixed(3), cycles % 8 === 0 || cycles % 8 === 4 ? '1.000' : '0.500')
  }
  assert.equal(toneSpectrum(3.5, 16).onGrid, false)
  // Plucked string: the standing-wave series matches an independent projection, d'Alembert's pulses, and the starting shape.
  for (const a of [0.1, 0.3, 0.5, 0.9]) {
    for (const n of [1, 2, 3, 4, 7]) {
      const strips = 4000
      let sum = 0
      for (let i = 0; i < strips; i++) { const x = (i + 0.5) / strips; sum += pluckAt(a, x) * Math.sin(n * Math.PI * x) }
      near(2 * sum / strips, pluckAmplitude(a, n), 1e-5)
    }
    for (const t of [0, 0.1, 0.25, 0.5, 0.8, 1]) for (const x of [0.05, 0.3, 0.5, 0.77]) {
      near(stringSeries(a, x, t, 400), stringTravelling(a, x, t), 3e-3)
    }
    near(stringSeries(a, 0.4, 0, 400), pluckAt(a, 0.4), 3e-3)
    near(stringSeries(a, 0.4, 1, 400), pluckAt(a, 0.4), 3e-3)
  }
  assert.ok(Math.abs(pluckAmplitude(0.5, 2)) < 1e-12 && Math.abs(pluckAmplitude(0.25, 4)) < 1e-12)
  // Rod: the series agrees with an explicit finite-difference run, and mode n decays n² times faster than mode 1.
  const cells = 40, dx = rod.L / cells, r = 0.4, dt = r * dx * dx / rod.alpha
  let u = Array.from({ length: cells + 1 }, (_, i) => i === 0 || i === cells ? 0 : rod.T0)
  let time = 0
  for (const target of [20, 60, 120]) {
    while (time < target - 1e-9) {
      const next = u.slice()
      for (let i = 1; i < cells; i++) next[i] = u[i] + r * (u[i - 1] - 2 * u[i] + u[i + 1])
      u = next
      time += dt
    }
    near(rodTemperature(rod.L / 2, time, 100), u[cells / 2], 0.02)
  }
  near(rodTau(1) / rodTau(3), 9)
  near(rodTau(1), 40.528, 1e-4)
  near(rodTemperature(rod.L / 2, 200, 1) / rodTemperature(rod.L / 2, 100, 1), Math.exp(-100 / rodTau(1)), 1e-9)
  // Relaxation: the plate stays between the edge values, the centre is 25, and four times the sweeps for twice the cells.
  for (const n of [6, 12]) {
    const settled = relaxModel(n, 1500)
    near(settled.centre, 25, 1e-3)
    for (const v of settled.column) assert.ok(v >= 0 && v <= 100)
    settled.column.forEach((v, j) => near(v, plateSeries(0.5, j / n), 0.025 * 100))
  }
  near(plateSeries(0.5, 0.5), 25, 1e-6)
  const sweepsFor = n => { for (let s = 1; s < 4000; s++) if (relaxModel(n, s).change < 1e-3) return s }
  const ratio = sweepsFor(12) / sweepsFor(6)
  assert.ok(ratio > 3 && ratio < 5, 'ratio ' + ratio)
})

test('every figure draws every control combination without a bad number and with a text equivalent', () => {
  for (const [id, figure] of Object.entries(fourierFigures)) {
    const controls = controlList(figure)
    const combos = (list, values = {}) => list.length ? (() => {
      const [c, ...rest] = list
      const options = c.type === 'select' ? c.options.map((_, i) => i) : Array.from({ length: Math.round((c.max - c.min) / (c.step ?? 1)) + 1 }, (_, i) => c.min + i * (c.step ?? 1))
      return options.flatMap(v => combos(rest, { ...values, [c.key]: v }))
    })() : [values]
    const all = combos(controls)
    assert.ok(all.length > 1 && all.length <= 2500, id + ' has ' + all.length + ' states')
    for (const state of all) {
      const out = figure.draw(state)
      for (const text of [out.plot, out.result, out.detail]) assert.doesNotMatch(String(text), /NaN|undefined|Infinity/, id + ' ' + JSON.stringify(state))
      assert.ok(out.result.length > 20, id)
    }
    assert.ok(figure.places.lesson.every(block => ids.includes(block)), id)
  }
  assert.deepEqual(Object.values(fourierFigures).flatMap(figure => figure.places.lesson).sort(), [...ids].sort())
})

// ---------------------------------------------------------------------------------------------------------------------
test('every Practice solution passes, and every starter does not', async () => {
  const execute = await run
  for (const task of fourierBook.practice) {
    const solved = execute(task.solution, task.tests)
    assert.equal(solved.error, undefined, task.id)
    assert.ok(solved.results.every(row => row.ok), task.id + ' ' + JSON.stringify(solved.results.filter(row => !row.ok)))
    const starter = execute(task.starter, task.tests)
    assert.ok(starter.results?.some(row => !row.ok) || starter.error, task.id + ' starter must not pass')
    assert.equal(task.study.feedback.length, task.tests.length, task.id)
    assert.ok(task.tests.length >= 4, task.id)
  }
})

// Each entry is a plausible shortcut. The fixtures must fail every one of them, so a task cannot be passed by luck.
const slips = {
  'sine-coefficient': [
    ['forgets the strip width', s => s.replace('return 2 / L * total * dx', 'return 2 / L * total')],
    ['uses 1/L for the normalisation', s => s.replace('return 2 / L * total * dx', 'return 1 / L * total * dx')],
    ['projects on cosines', s => s.replace('math.sin(k * math.pi * x / L)', 'math.cos(k * math.pi * x / L)')],
    ['samples at the strip edges', s => s.replace('x = (i + 0.5) * dx', 'x = i * dx')],
    ['divides the length by n − 1', s => s.replace('dx = L / n', 'dx = L / (n - 1)')]
  ],
  'terms-needed': [
    ['adds amplitudes and squares the sum', s => s.replace('sum(a * a for a in amplitudes[N:])', 'sum(amplitudes[N:]) ** 2')],
    ['forgets the factor one half', s => s.replace('math.sqrt(0.5 * left)', 'math.sqrt(left)')],
    ['looks only at the next amplitude', s => s.replace('left = sum(a * a for a in amplitudes[N:])', 'left = amplitudes[N] ** 2 if N < len(amplitudes) else 0.0')],
    ['is off by one', s => s.replace('range(1, len(amplitudes) + 1)', 'range(0, len(amplitudes))').replace('amplitudes[N:]', 'amplitudes[N + 1:]')]
  ],
  'dominant-frequency': [
    ['includes the average bin', s => s.replace('best, best_size = 1, -1.0', 'best, best_size = 0, -1.0').replace('range(1, n // 2 + 1)', 'range(0, n // 2 + 1)')],
    ['divides by n − 1', s => s.replace('best * rate / n', 'best * rate / (n - 1)')],
    ['stops before n / 2', s => s.replace('range(1, n // 2 + 1)', 'range(1, n // 2)')],
    ['uses only the cosine sum', s => s.replace('im = -sum(samples[j] * math.sin(2 * math.pi * j * k / n) for j in range(n))', 'im = 0.0')],
    ['adds the absolute real and imaginary parts', s => s.replace('math.hypot(re, im)', 'abs(re) + abs(im)')],
    ['keeps the larger of the two parts', s => s.replace('math.hypot(re, im)', 'max(abs(re), abs(im))')],
    ['breaks ties towards the larger bin', s => s.replace('size > best_size + 1e-9', 'size >= best_size - 1e-9')]
  ],
  'pluck-displacement': [
    ['leaves out the time factor', s => s.replace('* math.cos(n * math.pi * c * t / L)', '')],
    ['drops the π from the frequency', s => s.replace('math.cos(n * math.pi * c * t / L)', 'math.cos(n * c * t / L)')],
    ['normalises with 1/L', s => s.replace('amp = 2 / L * proj * ds', 'amp = 1 / L * proj * ds')],
    ['forgets the strip width', s => s.replace('amp = 2 / L * proj * ds', 'amp = 2 / L * proj')],
    ['keeps one mode', s => s.replace('range(1, modes + 1)', 'range(1, 2)')]
  ],
  'rod-temperature': [
    ['drops the diffusivity from the decay', s => s.replace('math.exp(-alpha * (k * math.pi / L) ** 2 * t)', 'math.exp(-(k * math.pi / L) ** 2 * t)')],
    ['uses a rate proportional to k', s => s.replace('(k * math.pi / L) ** 2 * t', '(k * math.pi / L) * t')],
    ['leaves out the decay', s => s.replace('* math.exp(-alpha * (k * math.pi / L) ** 2 * t)', '')],
    ['normalises with 1/L', s => s.replace('b *= 2 / L * dx', 'b *= 1 / L * dx')],
    ['keeps one mode', s => s.replace('range(1, modes + 1)', 'range(1, 2)')]
  ],
  'plate-value': [
    ['uses cosh', s => s.replace('math.sinh(m * math.pi * y) / math.sinh(m * math.pi)', 'math.cosh(m * math.pi * y) / math.cosh(m * math.pi)')],
    ['skips the division by sinh(nπ)', s => s.replace('math.sinh(m * math.pi * y) / math.sinh(m * math.pi)', 'math.sinh(m * math.pi * y)')],
    ['uses the decay form from the top edge', s => s.replace('math.sinh(m * math.pi * y) / math.sinh(m * math.pi)', 'math.exp(-m * math.pi * (1 - y))')],
    ['forgets the factor two', s => s.replace('b *= 2 * dx', 'b *= dx')],
    ['keeps one mode', s => s.replace('range(1, modes + 1)', 'range(1, 2)')]
  ]
}

test('every Practice task rejects its named wrong methods', async () => {
  const execute = await run
  const tasks = Object.fromEntries(fourierBook.practice.map(task => [task.id.replace('math-book-de-', ''), task]))
  assert.deepEqual(Object.keys(slips).sort(), Object.keys(tasks).sort())
  for (const [name, list] of Object.entries(slips)) {
    const task = tasks[name]
    for (const [slip, change] of list) {
      const code = change(task.solution)
      assert.notEqual(code, task.solution, name + ': ' + slip + ' changes nothing')
      const result = execute(code, task.tests)
      assert.ok(result.error || result.results.some(row => !row.ok), name + ' must fail when it ' + slip)
    }
  }
})
