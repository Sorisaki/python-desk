import test from 'node:test'
import assert from 'node:assert/strict'
import { crateTrace, orderTrace, cartTrace, figureCatalog, lessonFigures, partFigures, studyFigure } from '../public/study-figures.mjs'

test('loop figures distinguish carried and discarded contributions on the second visit', () => {
  assert.deepEqual(crateTrace(0,false), [])
  assert.deepEqual(crateTrace(3,false).map(s=>s.total), [3,9,18])
  assert.deepEqual(crateTrace(3,true).map(s=>[s.previous,s.start,s.total]), [[0,0,3],[3,0,6],[6,0,9]])
})

test('matrix figure endpoints agree with both matrix products throughout the slider range', () => {
  for (let y=-3; y<=3; y++) {
    assert.deepEqual(orderTrace(y,false), [[2,y],[4,y],[4+y,y]])
    assert.deepEqual(orderTrace(y,true), [[2,y],[2+y,y],[4+2*y,y]])
  }
})

test('partial signed areas agree with independent integrated position models at every selectable time', () => {
  for (let time=0; time<=5; time+=0.5) {
    const expectedLinear = time<=2 ? -2*time + time*time/2 : -2 + 2*(time-2)**2/3
    for (const linear of [true,false]) {
      const {position,pieces} = cartTrace(time,linear)
      assert.ok(Math.abs(position-(linear ? expectedLinear : -2*Math.min(time,2))) < 1e-12)
      assert.equal(pieces.reduce((sum,p)=>sum+p.b-p.a,0), time)
    }
  }
})

// ---- Shared figure kit and Maths figures --------------------------------------------------------
import { readFileSync, readdirSync } from 'node:fs'
import { controlList, initialValues, figureMarkup, bindFigure } from '../public/figure-kit.mjs'
import { transform, gridFrame, gridScreen, gridPresets, moveTrace, chordTrace, secantTrace, expressions, logicRows, searchItems, searchTrace, parityInputs, parityTrace,
  areaTrace, undoPresets, undoTrace, tangentTrace, eulerCounts, eulerTrace, treeCount, oddLayers,
  pascalRows, clockWalk, gcd, recurrencePresets, recurrenceTerms, graphAdj, bfsTrace, mathFigures,
  eigenPresets, eigenTrace, fitSets, fitTrace, bestFit, accumulationPresets, accumulationTrace, rootF, newtonTrace, bisectTrace } from '../public/math-figures.mjs'
import { strands, mathBooks } from '../public/math-model.mjs'

const source = readdirSync(new URL('../public/', import.meta.url)).filter(f => f.endsWith('.mjs'))
  .map(f => readFileSync(new URL('../public/' + f, import.meta.url), 'utf8')).join('\n')

test('every figure placement names a real lesson block or textbook part', () => {
  const mathBlocks = new Set(strands.flatMap(s => s.blocks.map(b => b.id)))
  const mathParts = new Set(Object.values(mathBooks).flatMap(b => b.chapters.flatMap(c => c.parts.map(p => p.id))))
  for (const [id, f] of Object.entries(figureCatalog)) {
    assert.ok(f.places?.lesson?.length || f.places?.parts?.length, id + ' is not placed anywhere')
    for (const block of f.places.lesson ?? []) assert.ok(mathBlocks.has(block) || source.includes("'" + block + "'"), id + ': unknown lesson block ' + block)
    for (const part of f.places.parts ?? []) assert.ok(mathParts.has(part) || source.includes("id: '" + part + "'"), id + ': unknown part ' + part)
    for (const block of f.places.lesson ?? []) assert.match(lessonFigures(block), new RegExp('data-study-figure="' + id + '"'))
    for (const part of f.places.parts ?? []) assert.match(partFigures(part), new RegExp('data-study-figure="' + id + '"'))
  }
  assert.equal(lessonFigures('no-such-block'), '')
})

test('every Maths strand has an interactive figure in every main lesson block', () => {
  for (const strand of strands) for (const block of strand.blocks)
    assert.match(lessonFigures(block.id), /data-study-figure=/, strand.id + ' block ' + block.id + ' has no figure')
})

// Walks every control combination (ranges at their steps), revealed and hidden, and checks the text equivalent.
function* combinations(controls, values = {}) {
  if (!controls.length) { yield values; return }
  const [c, ...rest] = controls
  const options = c.type === 'select' ? c.options.map((_, i) => i) : Array.from({ length: Math.round((c.max - c.min) / (c.step ?? 1)) + 1 }, (_, i) => c.min + i * (c.step ?? 1))
  for (const v of options) yield* combinations(rest, { ...values, [c.key]: v })
}
test('every figure draws every control combination with a complete text equivalent', () => {
  for (const [id, f] of Object.entries(figureCatalog)) {
    const markup = studyFigure(id)
    for (const c of controlList(f)) assert.match(markup, new RegExp('data-key="' + c.key + '"'), id + ' control ' + c.key)
    assert.deepEqual(Object.keys(initialValues(f)), controlList(f).map(c => c.key))
    let count = 0
    for (const values of combinations(controlList(f))) {
      const states = !f.predict ? [{ revealed: false, prediction: [] }]
        : f.predict.kind === 'choice' ? [
          { revealed: false, prediction: null },
          ...f.predict.options.flatMap((_, opt) => [false, true].map(revealed => ({ revealed, prediction: opt })))
        ]
        : [false, true].map(revealed => ({ revealed, prediction: f.predict.fields.map(() => 0) }))
      for (const { revealed, prediction } of states) {
        const { plot, result, detail = '' } = f.draw({ ...values, values, revealed, prediction })
        assert.ok(result.length > 20, id + ' readout')
        assert.doesNotMatch(plot + result + detail, /NaN|undefined|Infinity/, id + ' ' + JSON.stringify(values))
        assert.match(plot, /<svg [^>]*role="img" aria-label="[^"]+"/)
        count++
      }
    }
    if (f.presets?.length) {
      const controlsByKey = Object.fromEntries(controlList(f).map(c => [c.key, c]))
      assert.match(markup, /class="study-presets"/)
      f.presets.forEach((preset, index) => {
        assert.match(markup, new RegExp('data-preset="' + index + '"'), id + ' preset ' + index)
        let state = { ...initialValues(f), ...preset.values }
        if (f.change) for (const key of Object.keys(preset.values ?? {})) state = f.change(key, state) ?? state
        for (const [key, control] of Object.entries(controlsByKey)) {
          const v = state[key]
          assert.ok(Number.isFinite(v), id + ' preset ' + preset.label + ' ' + key + ' is finite')
          if (control.type === 'select') assert.ok(v >= 0 && v < control.options.length, id + ' preset ' + preset.label + ' ' + key)
          else assert.ok(v >= control.min && v <= control.max, id + ' preset ' + preset.label + ' ' + key)
        }
        const prediction = !f.predict ? [] : f.predict.kind === 'choice' ? null : f.predict.fields.map(() => 0)
        const { plot, result, detail = '' } = f.draw({ ...state, values: state, revealed: false, prediction })
        assert.ok(result.length > 20, id + ' preset ' + preset.label + ' readout')
        assert.doesNotMatch(plot + result + detail, /NaN|undefined|Infinity/, id + ' preset ' + preset.label)
        assert.match(plot, /<svg [^>]*role="img" aria-label="[^"]+"/)
      })
    }
    assert.ok(count > 1)
  }
})

test('figure-kit supports choice predictions, numeric predictions, presets and strict CSP markup', () => {
  function stubPanel(controls, { numericFields = [], choiceCount = 0, presetCount = 0 } = {}) {
    const makeEl = (extra = {}) => {
      const listeners = {}
      return {
        dataset: {},
        value: '',
        checked: false,
        textContent: '',
        innerHTML: '',
        ...extra,
        addEventListener(type, fn) { (listeners[type] ??= []).push(fn) },
        trigger(type) { for (const fn of listeners[type] ?? []) fn() }
      }
    }
    const keyInputs = controls.map(c => makeEl({ tagName: c.type === 'select' ? 'SELECT' : 'INPUT', dataset: { key: c.key }, value: String(c.value ?? 0) }))
    const valueSpans = controls.filter(c => c.type !== 'select').map(c => makeEl({ dataset: { value: c.key }, textContent: String(c.value) }))
    const predictInputs = numericFields.map(f => makeEl({ dataset: { predict: f.key }, value: '', reportValidity() { return this.value !== '' } }))
    const choiceInputs = Array.from({ length: choiceCount }, (_, i) => makeEl({
      dataset: {}, value: String(i), checked: false,
      reportValidity: () => choiceInputs.some(c => c.checked)
    }))
    const presetButtons = Array.from({ length: presetCount }, (_, i) => makeEl({ dataset: { preset: String(i) } }))
    const revealButton = makeEl()
    const plotEl = makeEl()
    const readoutEl = makeEl()
    const detailEl = makeEl()
    const panel = {
      querySelectorAll: selector => ({
        '[data-key]': keyInputs,
        '[data-predict]': predictInputs,
        '[data-predict-choice]': choiceInputs,
        '[data-preset]': presetButtons,
        '[data-value]': valueSpans
      })[selector] ?? [],
      querySelector: selector => ({
        '[data-reveal]': (numericFields.length || choiceCount) ? revealButton : null,
        '[data-study-plot]': plotEl,
        '.study-readout': readoutEl,
        '[data-study-detail]': detailEl
      })[selector] ?? null
    }
    return { panel, keyInputs, valueSpans, predictInputs, choiceInputs, presetButtons, revealButton, readoutEl }
  }

  const seen = []
  const choiceFigure = {
    title: 'Wave pulse check <1>',
    prompt: 'Pick what changes speed.',
    presets: [
      { label: 'Stiff & fast', values: { tension: 4, amp: 1 } },
      { label: 'Tall & slow', values: { tension: 1 } }
    ],
    controls: [
      { type: 'range', key: 'tension', name: 'Tension', min: 1, max: 4, value: 2 },
      { type: 'range', key: 'amp', name: 'Amplitude', min: 1, max: 3, value: 2 }
    ],
    predict: { kind: 'choice', prompt: 'What makes the pulse travel faster?', options: ['Higher tension', 'Larger flick'], button: 'Reveal speed' },
    change(key, values) { return key === 'tension' && values.tension === 1 ? { ...values, amp: 3 } : values },
    draw(state) {
      seen.push({ tension: state.tension, amp: state.amp, revealed: state.revealed, prediction: state.prediction })
      return { plot: '<svg viewBox="0 0 10 10" role="img" aria-label="wave"></svg>', result: 'Speed readout ' + state.tension, detail: '<p>ok</p>' }
    },
    key: 'Sample key'
  }
  const choiceHtml = figureMarkup('wave-choice', choiceFigure)
  assert.doesNotMatch(choiceHtml, /\sstyle=|\son(click|change|input)=/i)
  assert.match(choiceHtml, /class="study-presets"/)
  assert.match(choiceHtml, /data-preset="0".*data-preset="1"/)
  assert.match(choiceHtml, /data-predict-choice/)
  assert.match(choiceHtml, /name="study-predict-wave-choice"/)
  assert.match(choiceHtml, /What makes the pulse travel faster\?/)

  const stub1 = stubPanel(choiceFigure.controls, { choiceCount: 2, presetCount: 2 })
  bindFigure(stub1.panel, choiceFigure)
  assert.deepEqual(seen.at(-1), { tension: 2, amp: 2, revealed: false, prediction: null })

  // Reveal without a selected radio stays unrevealed.
  stub1.revealButton.trigger('click')
  assert.equal(seen.at(-1).revealed, false)

  // Selecting an option records its index and enables reveal.
  stub1.choiceInputs[0].checked = true
  stub1.choiceInputs[0].trigger('change')
  assert.deepEqual(seen.at(-1), { tension: 2, amp: 2, revealed: false, prediction: 0 })
  stub1.revealButton.trigger('click')
  assert.deepEqual(seen.at(-1), { tension: 2, amp: 2, revealed: true, prediction: 0 })

  // Changing a choice or control or preset hides the answer again and updates change-hooked controls.
  stub1.choiceInputs[0].checked = false
  stub1.choiceInputs[1].checked = true
  stub1.choiceInputs[1].trigger('change')
  assert.deepEqual(seen.at(-1), { tension: 2, amp: 2, revealed: false, prediction: 1 })
  stub1.revealButton.trigger('click')
  assert.equal(seen.at(-1).revealed, true)
  stub1.presetButtons[1].trigger('click')
  assert.deepEqual(seen.at(-1), { tension: 1, amp: 3, revealed: false, prediction: 1 })
  assert.equal(stub1.valueSpans[0].textContent, '1')
  assert.equal(stub1.valueSpans[1].textContent, '3')

  // Numeric prediction compatibility still works and resets on input or preset.
  const numSeen = []
  const numFigure = {
    title: 'Numeric test',
    prompt: 'Predict x.',
    presets: [{ label: 'Reset 5', values: { x: 5 } }],
    controls: [{ type: 'range', key: 'x', name: 'x', min: 0, max: 5, value: 1 }],
    predict: { fields: [{ key: 'px', name: 'Predicted x', min: 0, max: 5 }], button: 'Reveal' },
    draw(state) {
      numSeen.push({ x: state.x, revealed: state.revealed, prediction: state.prediction })
      return { plot: '<svg viewBox="0 0 10 10" role="img" aria-label="num"></svg>', result: 'Value is ' + state.x }
    },
    key: 'Key'
  }
  const numHtml = figureMarkup('num-test', numFigure)
  assert.doesNotMatch(numHtml, /\sstyle=|\son(click|change|input)=/i)
  assert.match(numHtml, /data-predict="px"/)
  const stub2 = stubPanel(numFigure.controls, { numericFields: numFigure.predict.fields, presetCount: 1 })
  bindFigure(stub2.panel, numFigure)
  assert.deepEqual(numSeen.at(-1), { x: 1, revealed: false, prediction: [null] })
  stub2.revealButton.trigger('click')
  assert.equal(numSeen.at(-1).revealed, false)
  stub2.predictInputs[0].value = '4'
  stub2.predictInputs[0].trigger('input')
  stub2.revealButton.trigger('click')
  assert.deepEqual(numSeen.at(-1), { x: 1, revealed: true, prediction: [4] })
  stub2.presetButtons[0].trigger('click')
  assert.deepEqual(numSeen.at(-1), { x: 5, revealed: false, prediction: [4] })
})

test('grid model matches reference cases chosen before execution, including the row/column trap', () => {
  const cases = [[[[1, 0], [0, 1]], [2, -1], [2, -1]], [[[2, 0], [0, -1]], [-2, 1], [-4, -1]], [[[1, 0], [0, -1]], [1, 2], [1, -2]], [[[1, 1], [0, 1]], [1, 2], [3, 2]],
    [[[0, -1], [1, 0]], [2, -1], [1, 2]], [[[1, 2], [1, 2]], [2, -1], [0, 0]], [[[0, 0], [0, 0]], [2, 2], [0, 0]], [[[2, -2], [-2, 2]], [-2, 2], [-8, 8]], [[[2, -1], [1, 0]], [1, 2], [0, 1]]]
  for (const [A, v, want] of cases) assert.deepEqual(transform(A, v), want)
  for (const [A, v] of [[[[1, 0]], [1, 1]], [[[1], [0, 1]], [1, 1]], [[[1, 0], [0, 1]], [1, 3]], [[[1, 0], [0, 1]], [1, NaN]], [[[1, 0], [0, 1]], [1, 0.5]], [[[1, 0], [0, 1]], ['1', 0]], [[[1, 0], [0, 1]], Array(2)]])
    assert.throws(() => transform(A, v), RangeError)
  const f = gridFrame([[1, 1], [0, 1]], [1, 2])
  assert.deepEqual([f.first, f.second, f.result, f.scaledFirst, f.scaledSecond], [[1, 0], [1, 1], [3, 2], [1, 0], [2, 2]])
  assert.deepEqual(f.segments[0], { source: [[-2, -2], [-2, 2]], image: [[-4, -2], [0, 2]] })
  assert.deepEqual(gridScreen([1, 2], 3), [230, 80])
})

test('grid model agrees with a unit-step oracle on all 15,625 bounded cases and stays in its viewport', () => {
  const ints = [-2, -1, 0, 1, 2]
  const walk = (A, [x, y]) => {
    let p = [0, 0]
    for (const [n, col] of [[x, [A[0][0], A[1][0]]], [y, [A[0][1], A[1][1]]]]) for (let i = 0; i < Math.abs(n); i++) p = [p[0] + Math.sign(n) * col[0], p[1] + Math.sign(n) * col[1]]
    return p.map(n => n === 0 ? 0 : n)
  }
  for (const a of ints) for (const b of ints) for (const c of ints) for (const d of ints) {
    const A = [[a, b], [c, d]]
    for (const x of ints) for (const y of ints) assert.deepEqual(transform(A, [x, y]), walk(A, [x, y]))
    const f = gridFrame(A, [1, 1])
    for (const s of f.segments) for (const p of s.image) for (const q of gridScreen(p, f.extent)) assert.ok(q >= 25 && q <= 335)
  }
})

test('grid presets drive the matrix sliders and a hand edit falls back to the matching preset or Custom', () => {
  const f = figureCatalog.grid
  const base = initialValues(f)
  assert.deepEqual([base.a, base.b, base.c, base.d], gridPresets[base.preset][1])
  const turned = f.change('preset', { ...base, preset: 1 })
  assert.deepEqual([turned.a, turned.b, turned.c, turned.d], [0, -1, 1, 0])
  assert.equal(f.change('b', { ...base, b: 0 }).preset, gridPresets.findIndex(([n]) => n === 'Identity'))
  assert.equal(f.change('b', { ...base, b: 2 }).preset, gridPresets.length - 1)
  const hidden = f.draw({ ...base, revealed: false, prediction: [3, 2] })
  assert.doesNotMatch(hidden.result, /= \(3, 2\)/)
  const shown = f.draw({ ...base, revealed: true, prediction: [3, 2] })
  assert.match(shown.result, /Av = 1 × \(1, 0\) \+ 2 × \(1, 1\) = \(1, 0\) \+ \(2, 2\) = \(3, 2\)/)
  assert.match(shown.detail, /matches/)
})

test('move figure matches the lesson example and its zero dot product', () => {
  assert.deepEqual(moveTrace([-1, 4], -2), { a: [3, -2], b: [-1, 4], sum: [2, 2], scaled: [-6, 4], terms: [-3, -8], dot: -11 })
  assert.equal(moveTrace([2, 3], 1).dot, 0)
  assert.deepEqual(moveTrace([0, 0], 0).scaled, [0, 0])
})

test('chord and secant slopes agree with the closed forms from the lesson', () => {
  assert.deepEqual(chordTrace(1, 3), { start: 1, end: 3, rise: 8, run: 2, rate: 4 })
  assert.equal(chordTrace(2, 2).rate, null)
  for (let a = 0; a <= 4; a += 0.5) for (let b = 0; b <= 4; b += 0.5) if (a !== b) assert.ok(Math.abs(chordTrace(a, b).rate - (a + b)) < 1e-12)
  for (let h = 0.125; h <= 2; h += 0.125) {
    assert.ok(Math.abs(secantTrace(h, 0).slope - (4 + h)) < 1e-12)
    assert.ok(Math.abs(secantTrace(h, 1).slope - (4 - h)) < 1e-12)
  }
})

test('logic figure finds De Morgan equivalences and the counterexample rows of the tempting mistake', () => {
  const at = name => expressions.findIndex(([n]) => n === name)
  assert.ok(logicRows(at('not (p and q)'), at('(not p) or (not q)')).every(r => r.left === r.right))
  assert.ok(logicRows(at('not (p or q)'), at('(not p) and (not q)')).every(r => r.left === r.right))
  assert.deepEqual(logicRows(at('not (p and q)'), at('(not p) and (not q)')).filter(r => r.left !== r.right).map(r => [r.p, r.q]), [[false, true], [true, false]])
  assert.deepEqual(logicRows(at('if p then q'), 0).map(r => r.left), [true, true, false, true])
})

test('search window matches the lesson trace and keeps its invariant for every target', () => {
  assert.deepEqual(searchTrace(searchItems, 21).map(({ lo, hi, mid }) => [lo, hi, mid]), [[0, 7, 3], [4, 7, 5], [4, 5, 4], [4, 4, undefined]])
  for (let target = 0; target <= 45; target++) {
    const passes = searchTrace(searchItems, target)
    assert.ok(passes.length - 1 <= 3)
    for (const { lo, hi } of passes) {
      assert.ok(searchItems.slice(0, lo).every(x => x < target) && searchItems.slice(hi).every(x => x >= target))
    }
    const end = passes.at(-1)
    assert.equal(end.lo, end.hi)
    assert.equal(end.lo, searchItems.filter(x => x < target).length)
  }
})

test('parity machine state always matches the count of ones read so far', () => {
  assert.deepEqual(parityTrace('1011'), ['even', 'odd', 'odd', 'even', 'odd'])
  for (const bits of parityInputs) parityTrace(bits).forEach((state, i) =>
    assert.equal(state, [...bits.slice(0, i)].filter(b => b === '1').length % 2 ? 'odd' : 'even'))
})

test('area, inverse, tangent, Euler, tree and odd-layer figures agree with independent calculations', () => {
  const ints = [-2, -1, 0, 1, 2]
  for (const a of ints) for (const b of ints) for (const c of ints) for (const d of ints) {
    const t = areaTrace(a, b, c, d)
    // Shoelace area of the parallelogram 0, column 1, column 1 + column 2, column 2.
    const pts = [[0, 0], [a, c], [a + b, c + d], [b, d]]
    const shoelace = pts.reduce((sum, [x, y], i) => sum + x * pts[(i + 1) % 4][1] - pts[(i + 1) % 4][0] * y, 0) / 2
    assert.equal(t.det, shoelace === 0 ? 0 : shoelace)
    assert.equal(t.effect, shoelace > 0 ? 'kept' : shoelace < 0 ? 'flipped' : 'collapsed')
  }
  for (const [preset, [, [a, b, c, d]]] of undoPresets.entries()) for (const x of ints) for (const y of ints) {
    const t = undoTrace(preset, [x, y])
    assert.deepEqual(t.output, [a * x + b * y, c * x + d * y].map(n => n || 0))
    if (a * d - b * c) assert.deepEqual(t.back, [x, y])
    else assert.deepEqual([a * t.twin[0] + b * t.twin[1], c * t.twin[0] + d * t.twin[1]], t.output)
  }
  assert.deepEqual(undoTrace(1, [2, 1]).inverse, [['1/2', '0'], ['0', '1']])
  for (let t0 = 1; t0 <= 3; t0 += 0.5) for (let h = -1; h <= 1; h += 0.25) assert.ok(Math.abs(tangentTrace(t0, h).gap - h * h) < 1e-12)
  for (const n of eulerCounts) assert.ok(Math.abs(eulerTrace(n).value - (1 + 1 / n) ** n) < 1e-12)
  assert.ok(eulerCounts.every(n => eulerTrace(n).error < 0))
  assert.deepEqual(treeCount([2, 3, 2]), { product: 12, sum: 7 })
  for (let n = 1; n <= 8; n++) assert.equal(oddLayers(n).total, n * n)
})

test('Pascal, clock, recurrence and breadth-first figures agree with independent calculations', () => {
  const fact = n => n <= 1 ? 1 : n * fact(n - 1)
  pascalRows(8).forEach((row, n) => {
    assert.deepEqual(row, row.map((_, k) => fact(n) / (fact(k) * fact(n - k))), 'row ' + n)
    assert.equal(row.reduce((a, b) => a + b, 0), 2 ** n)
  })
  for (let m = 2; m <= 12; m++) for (let step = 1; step <= 12; step++) {
    const walk = clockWalk(m, step)
    // Independent count: the multiples of step modulo m form a set of size m / gcd(m, step).
    const reached = new Set(Array.from({ length: m }, (_, i) => (i * step) % m))
    assert.equal(walk.length, reached.size, m + ' ' + step)
    assert.equal(new Set(walk).size, walk.length)
    let g = m; for (let d = m; d >= 1; d--) if (m % d === 0 && step % d === 0) { g = d; break }
    assert.equal(gcd(m, step), g)
    assert.equal(walk.length, m / g)
  }
  const closed = [n => 2 ** n - 1, n => n * (n - 1) / 2, n => Math.floor(Math.log2(n)) + 1]
  recurrencePresets.forEach((_, preset) => {
    const terms = recurrenceTerms(preset, 10)
    assert.deepEqual(terms, terms.map((_, i) => closed[preset](i + 1)), recurrencePresets[preset][0])
    assert.equal(recurrencePresets[preset][3](10), terms.at(-1))
  })
  // Independent distances by repeated relaxation (Bellman–Ford with unit weights).
  for (const start of Object.keys(graphAdj)) {
    const dist = { [start]: 0 }
    for (let round = 0; round < 7; round++) for (const [v, ns] of Object.entries(graphAdj)) for (const w of ns)
      if (v in dist && (!(w in dist) || dist[v] + 1 < dist[w])) dist[w] = dist[v] + 1
    const steps = bfsTrace(graphAdj, start)
    assert.deepEqual(steps.at(-1).dist, dist, start)
    assert.equal(steps.length - 1, Object.keys(dist).length)
    const order = steps.slice(1).map(step => step.taken)
    assert.deepEqual(order.map(v => dist[v]), [...order.map(v => dist[v])].sort((a, b) => a - b), 'taken in order of distance')
  }
  assert.deepEqual(Object.values(graphAdj).flat().length, 12)
  for (const id of ['pascal', 'clock', 'recurrence', 'bfs']) {
    const figure = mathFigures[id]
    const state = Object.fromEntries(figure.controls.flatMap(c => c.controls ?? [c]).map(c => [c.key, c.value ?? 0]))
    const drawn = figure.draw(state)
    assert.ok(drawn.plot.startsWith('<svg') && drawn.result && !drawn.plot.includes('NaN'), id)
  }
  assert.match(mathFigures.pascal.draw({ n: 3, k: 8 }).detail, /k = 3 is shown/)
  assert.match(mathFigures.bfs.draw({ start: 0, taken: 7 }).result, /Never reached: F, G/)
})

test('topological order figure follows the lesson trace and reports a cycle', async () => {
  // Namespace import, so the rest of this file still runs before the figure exists.
  const figures = await import('../public/math-figures.mjs')
  const { buildAdj, topoPresets, kahnTrace, mathFigures: catalog } = figures
  const discrete = strands.find(s => s.id === 'discrete')
  const block = discrete.blocks.find(b => b.id === 'math-topological-order')
  assert.deepEqual(buildAdj, { fetch: ['compile', 'docs'], compile: ['test', 'package'], docs: ['release'], test: ['release'], package: ['release'], release: [] })
  assert.ok(Array.isArray(topoPresets) && topoPresets.length >= 2)
  assert.deepEqual(topoPresets[0][1], buildAdj)
  // Step 0 is the starting queue; each later step takes the front of the queue, as the lesson program does.
  const steps = kahnTrace(buildAdj)
  assert.deepEqual(steps[0], { taken: null, queue: ['fetch'], indeg: { fetch: 0, compile: 1, docs: 1, test: 1, package: 1, release: 3 }, order: [] })
  assert.equal(steps.length, 7)
  steps.slice(1).forEach((step, i) => {
    assert.equal(step.taken, steps[i].queue[0])
    assert.deepEqual(step.order, [...steps[i].order, step.taken])
    const row = block.teaching.rows[i]
    assert.equal(row[0], step.taken)
    assert.equal(row[2], step.queue.length ? step.queue.join(', ') : 'empty')
    for (const v of step.queue) assert.equal(step.indeg[v], 0)
  })
  const printed = block.example.observed.trim().split('\n').at(-1)
  assert.equal(printed, "['" + steps.at(-1).order.join("', '") + "']")
  // Every edge points forward in the final order.
  const at = Object.fromEntries(steps.at(-1).order.map((v, i) => [v, i]))
  for (const [u, ws] of Object.entries(buildAdj)) for (const w of ws) assert.ok(at[u] < at[w], u + ' → ' + w)
  // A preset with a cycle stalls: the order is short and every leftover task still waits.
  const cyclic = topoPresets.findIndex(([, adj]) => kahnTrace(adj).at(-1).order.length < Object.keys(adj).length)
  assert.ok(cyclic > 0, 'a preset with a cycle')
  const stalled = kahnTrace(topoPresets[cyclic][1]).at(-1)
  for (const v of Object.keys(topoPresets[cyclic][1]).filter(v => !stalled.order.includes(v))) assert.ok(stalled.indeg[v] > 0, v)
  const figure = catalog.topo
  assert.deepEqual(figure.places, { lesson: ['math-topological-order'], parts: ['kahn'] })
  assert.deepEqual(controlList(figure).map(c => c.key), ['preset', 'taken'])
  assert.match(figure.draw({ preset: 0, taken: 6 }).result, /fetch, compile, docs, test, package, release/)
  assert.match(figure.draw({ preset: cyclic, taken: 6 }).result, /cycle/i)
  assert.match(lessonFigures('math-topological-order'), /data-study-figure="topo"/)
})

test('eigenvector, best-fit, running-total and root-finding figures agree with independent calculations', () => {
  // Eigen: brute-force every input on the slider grid and compare with Av = λv directly.
  eigenPresets.forEach(([name, [a, b, c, d]], preset) => {
    const kept = new Set()
    for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) {
      const t = eigenTrace(preset, [x, y]), out = [a * x + b * y, c * x + d * y]
      assert.deepEqual(t.output.map(n => n + 0), out.map(n => n + 0))
      const parallel = (x || y) && out[0] * y === out[1] * x
      assert.equal(t.lambda !== null, Boolean(parallel), name + ' ' + x + ',' + y)
      if (parallel) { assert.ok(t.lambda * x === out[0] && t.lambda * y === out[1]); kept.add(t.lambda + 0) }
    }
    const t = eigenTrace(preset, [1, 0])
    for (const l of t.values) assert.ok(Math.abs(l * l - t.trace * l + t.det) < 1e-9, name)
    assert.deepEqual([...kept].sort(), [...t.values].sort(), name + ' eigenvalues seen on the grid')
    t.directions.forEach(([dx, dy], i) => {
      const l = t.values[i]
      assert.ok(Math.abs(a * dx + b * dy - l * dx) < 1e-9 && Math.abs(c * dx + d * dy - l * dy) < 1e-9 && (dx || dy), name)
    })
  })
  assert.deepEqual(eigenTrace(3, [1, 0]).values, [])
  // Best fit: grid search over the slider values finds the same minimum as the normal equations.
  for (const [, points] of fitSets) {
    const best = bestFit(points)
    let least = Infinity, at
    for (let c = -1; c <= 2; c += 0.25) for (let m = -1; m <= 3; m += 0.25) {
      const sq = fitTrace(points, c, m).squares
      if (sq < least - 1e-12) { least = sq; at = [c, m] }
    }
    assert.deepEqual(at, [best.c, best.m])
    const t = fitTrace(points, best.c, best.m)
    assert.ok(Math.abs(t.total) < 1e-12 && Math.abs(points.reduce((sum, [x], i) => sum + x * t.residuals[i], 0)) < 1e-12)
  }
  assert.equal(bestFit([[2, 5], [2, 7]]), null)
  // Running totals: closed forms agree with fine trapezoids, and the slope of the total is the rate.
  accumulationPresets.forEach(([name, v], preset) => {
    for (let t = 0; t <= 4; t += 0.5) {
      const n = 4000, h = t / n
      let area = 0
      for (let i = 0; i < n; i++) area += h * (v(i * h) + v((i + 1) * h)) / 2
      const r = accumulationTrace(preset, t)
      assert.ok(Math.abs(r.A - area) < 1e-5, name + ' A(' + t + ')')
      const e = 1e-4, slope = (accumulationTrace(preset, t + e).A - accumulationTrace(preset, t - e).A) / (2 * e)
      assert.ok(Math.abs(slope - r.v) < 1e-6, name + ' rate at ' + t)
    }
  })
  // Newton and bisection against direct iteration.
  let t = 2
  for (const g of newtonTrace(2, 4).slice(1)) { t = (t + 2 / t) / 2; assert.ok(Math.abs(g - t) < 1e-12) }
  assert.ok(Math.abs(newtonTrace(2, 5).at(-1) - Math.SQRT2) < 1e-15)
  assert.deepEqual(newtonTrace(0.5, 1), [0.5, 2.25])
  const brackets = bisectTrace(1, 2, 5)
  assert.deepEqual(brackets.at(-1), [1.40625, 1.4375])
  for (const [lo, hi] of brackets) assert.ok(rootF(lo) <= 0 && rootF(hi) >= 0 && lo < Math.SQRT2 && Math.SQRT2 < hi)
  assert.equal(bisectTrace(0, 1, 3), null)
  for (const id of ['eigen', 'fit', 'accumulate', 'newton']) {
    const figure = mathFigures[id]
    const controls = figure.controls.flatMap(c => c.controls ?? [c])
    const state = Object.fromEntries(controls.map(c => [c.key, c.value ?? 0]))
    for (const control of controls) for (const value of control.type === 'select' ? control.options.map((_, i) => i) : [control.min, control.max]) {
      const drawn = figure.draw({ ...state, [control.key]: value })
      assert.ok(drawn.plot.startsWith('<svg') && drawn.result && !drawn.plot.includes('NaN') && !drawn.result.includes('NaN') && !drawn.result.includes('Infinity'), id + ' ' + control.key + '=' + value)
    }
  }
  assert.match(mathFigures.fit.draw({ set: 0, c: 0.5, m: 1.5 }).result, /least-squares line/)
  assert.match(mathFigures.newton.draw({ method: 1, start: 1, steps: 3 }).result, /not a bracket/)
  assert.match(mathFigures.accumulate.draw({ preset: 1, t: 3 }).result, /rate is zero/)
})

test('the bit-pattern figure agrees with a counter that steps and wraps one at a time', async () => {
  const { bitsTrace, mathFigures: catalog } = await import('../public/math-figures.mjs')
  for (let width = 2; width <= 4; width++) {
    const m = 2 ** width
    const signedOf = u => u - (u >= m / 2 ? m : 0)
    for (let x = -8; x <= 15; x++) {
      // Store by stepping up from 0 or down from 0, one pattern at a time.
      let start = 0
      for (let i = 0; i < Math.abs(x); i++) start = x > 0 ? (start === m - 1 ? 0 : start + 1) : (start === 0 ? m - 1 : start - 1)
      for (let add = 0; add <= 15; add++) {
        let end = start, wrappedU = false, wrappedS = false
        for (let i = 0; i < add; i++) {
          if (end === m - 1) wrappedU = true
          if (end === m / 2 - 1) wrappedS = true
          end = end === m - 1 ? 0 : end + 1
        }
        const t = bitsTrace(width, x, add)
        assert.equal(t.start, start)
        assert.equal(t.end, end)
        assert.equal(t.startBits.length, width)
        assert.equal(parseInt(t.endBits, 2), end)
        assert.equal(t.signedEnd, signedOf(end))
        assert.equal(t.unsignedWrap, wrappedU, width + ' ' + x + ' ' + add)
        assert.equal(t.signedWrap, wrappedS, width + ' ' + x + ' ' + add)
        assert.equal(t.fits, x >= -m / 2 && x < m)
      }
    }
  }
  const figure = catalog.bits
  assert.deepEqual(figure.places, { lesson: ['math-binary-representation'], parts: ['overflow'] })
  assert.deepEqual(controlList(figure).map(c => c.key), ['width', 'x', 'add'])
  assert.match(figure.draw({ width: 3, x: 3, add: 2 }).result, /101 reads −3: it crossed the signed break/)
  assert.match(figure.draw({ width: 2, x: 9, add: 0 }).result, /9 does not fit in 2 bits/)
  assert.match(lessonFigures('math-binary-representation'), /data-study-figure="bits"/)
})

test('the bitwise figure agrees with column-by-column truth tables and repeated doubling', async () => {
  const { bitwiseTrace, mathFigures: catalog } = await import('../public/math-figures.mjs')
  const bitsOf = n => Array.from({ length: 4 }, (_, i) => Math.floor(n / 2 ** (3 - i)) % 2)
  const valueOf = bits => bits.reduce((total, bit) => total * 2 + bit, 0)
  const rules = [(p, q) => p * q, (p, q) => Math.max(p, q), (p, q) => (p + q) % 2, (p, q) => p * (1 - q)]
  for (let a = 0; a < 16; a++) {
    for (let b = 0; b < 16; b++) {
      rules.forEach((rule, op) => {
        const want = valueOf(bitsOf(a).map((bit, i) => rule(bit, bitsOf(b)[i])))
        const t = bitwiseTrace(op, a, b)
        assert.equal(t.result, want, op + ' ' + a + ' ' + b)
        assert.equal(t.changed, bitsOf(a).filter((bit, i) => bit !== bitsOf(want)[i]).length)
      })
      // Shifts: double or halve b times, one step at a time, dropping what leaves four bits.
      let left = a, right = a, fell = 0
      for (let i = 0; i < b; i++) { left = left * 2; if (right % 2) fell += 2 ** i; right = (right - right % 2) / 2 }
      assert.equal(bitwiseTrace(4, a, b).result, left % 16)
      assert.equal(bitwiseTrace(4, a, b).lost, Math.floor(left / 16))
      assert.equal(bitwiseTrace(5, a, b).result, right)
      assert.equal(bitwiseTrace(5, a, b).lost, fell)
    }
  }
  const figure = catalog.bitwise
  assert.deepEqual(figure.places, { lesson: ['math-bitwise'], parts: ['bit-truth-tables'] })
  assert.deepEqual(controlList(figure).map(c => c.key), ['op', 'a', 'b'])
  assert.match(figure.draw({ op: 0, a: 12, b: 10 }).result, /^1100 & 1010 = 1000 = 8\./)
  assert.match(figure.draw({ op: 4, a: 12, b: 1 }).result, /bits worth 16 fell off the top, so only 8 = 24 mod 16 is kept/)
  assert.match(figure.draw({ op: 5, a: 13, b: 2 }).result, /13 \/\/ 4 = 3\. The low bits, worth 1, fell off the bottom/)
  assert.match(lessonFigures('math-bitwise'), /data-study-figure="bitwise"/)
})

test('the spread figure matches independent medians, quartiles and the lesson verdict', async () => {
  const { spreadTrace, spreadRuns, mathFigures: catalog } = await import('../public/math-figures.mjs')
  const sorted = v => [...v].sort((a, b) => a - b)
  const mid = s => s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
  for (let k = 1; k <= 9; k++) for (let slow = 12; slow <= 40; slow += 2) {
    const old = spreadRuns.old.slice(0, k).map((x, i) => i === 4 ? slow : x)
    const t = spreadTrace(k, slow)
    assert.equal(t.old.median, mid(sorted(old)))
    assert.equal(t.old.mean * k, old.reduce((a, b) => a + b, 0))
    const h = Math.floor(k / 2)
    if (h) {
      const s = sorted(old), q1 = mid(s.slice(0, h)), q3 = mid(s.slice(k - h))
      assert.deepEqual([t.old.q1, t.old.q3], [q1, q3])
      assert.deepEqual(t.old.flagged, s.filter(x => x < q1 - 1.5 * (q3 - q1) || x > q3 + 1.5 * (q3 - q1)))
    } else assert.equal(t.old.iqr, null)
    assert.equal(t.verdict, k === 1 ? 'single' : Math.abs(t.gap) > Math.max(t.old.iqr, t.new.iqr) ? 'larger' : 'within')
  }
  // The full lesson data: the median ignores the slow run, the mean does not.
  assert.equal(spreadTrace(9, 12).old.median, spreadTrace(9, 40).old.median)
  assert.ok(spreadTrace(9, 40).old.mean > spreadTrace(9, 12).old.mean)
  assert.match(catalog.spread.draw({ k: 9, slow: 30 }).result, /^Old: median 12 ms, mean 14 ms, IQR 1\.5 ms \(Q1 11\.5, Q3 13\), flagged 30\./)
  assert.match(lessonFigures('math-measurement-spread'), /data-study-figure="spread"/)
})

// ---- Cross-course coverage & Python, C++, C, Physics figure models -----------------------------
import { tracks } from '../public/tracks.mjs'
import { bindingsTrace, listHeapTrace, pythonFiguresCore } from '../public/python-figures-core.mjs'
import { searchDatasets, searchTargets, searchWindowTrace, sortPresetsData, insertionSortTrace, pythonFiguresAdv } from '../public/python-figures-adv.mjs'
import { typedBoxesTrace, mapLookupTrace, paramModeTrace, cppFigures } from '../public/cpp-figures.mjs'
import { formatValues, formatSpecifiers, formatBitsTrace, widthArchs, widthBases, widthWrapTrace, pointerIndirectionTrace, lifetimeTrace, recordParserTrace, cFigures } from '../public/c-figures.mjs'
import { slopeScenarios, slopeSpeedModel, projVy0, projVx0, projectileModel, colCases, collisionModel, waveTensions, waveDensities, waveAmps, waveFreqs, waveTimes, waveMediumModel, supCases, superpositionModel, circuitSwitchModel, faradayAngles, faradayTurns, faradayLenzModel, physicsFigures } from '../public/physics-figures.mjs'

test('every main lesson block across all five courses has a placed figure with zero key collisions', () => {
  const expectedCount = 3 + Object.keys(mathFigures).length + Object.keys(cFigures).length +
    Object.keys(pythonFiguresCore).length + Object.keys(pythonFiguresAdv).length +
    Object.keys(cppFigures).length + Object.keys(physicsFigures).length
  assert.equal(Object.keys(figureCatalog).length, expectedCount)
  let checked = 0
  for (const [scope, track] of Object.entries(tracks)) {
    for (const chapter of track.course.chapters) {
      for (const block of chapter.blocks) {
        assert.match(lessonFigures(block.id), /data-study-figure="/, `${scope} block ${block.id} has no placed figure`)
        checked++
      }
    }
  }
  assert.equal(checked, 231)
})

test('Python core and advanced figure models agree with independent calculations', () => {
  for (let delta = -4; delta <= 6; delta++) {
    // Snapshot assignment: b binds to 8 at step 2 and stays 8 when a rebinds at step 3.
    assert.equal(bindingsTrace(0, delta, 1).aVal, 8)
    assert.equal(bindingsTrace(0, delta, 2).bVal, 8)
    assert.equal(bindingsTrace(0, delta, 3).aVal, 8 + delta)
    assert.equal(bindingsTrace(0, delta, 3).bVal, 8)
    // Self-update: reads prior points at each step.
    assert.equal(bindingsTrace(1, delta, 2).pVal, 8 + delta)
    assert.equal(bindingsTrace(1, delta, 3).pVal, (8 + delta) * 2)
  }

  // List aliasing vs shallow copy vs rebind vs nested-row trap vs empty guard.
  assert.equal(listHeapTrace(0, 1).shared, true)
  assert.equal(listHeapTrace(0, 2).correctChoice, 0)
  assert.deepEqual(listHeapTrace(0, 2).heap, ['[6, 8]', '[4, 8]'])
  assert.equal(listHeapTrace(0, 3).shared, false)
  assert.equal(listHeapTrace(0, 3).correctChoice, 1)
  assert.equal(listHeapTrace(1, 2).shared, true)
  assert.deepEqual(listHeapTrace(1, 2).heap, ['[ref, ref]', '[9, 0]'])
  assert.equal(listHeapTrace(1, 3).shared, false)
  assert.equal(listHeapTrace(3, 1).correctChoice, 2)
  assert.equal(listHeapTrace(3, 3).correctChoice, 1)

  // Search window: [lo, hi) lower-bound invariant vs exact-exit duplicate trap.
  for (const ds of searchDatasets.filter(entry => entry.sorted)) {
    for (const target of [...searchTargets, 0, 99]) {
      const trace = searchWindowTrace(ds.values, target)
      const lowerOracle = ds.values.filter(x => x < target).length
      const linearFirstOracle = ds.values.findIndex(x => x >= target)
      const linearExactOracle = ds.values.indexOf(target)
      assert.equal(trace.binaryInsertion, lowerOracle)
      assert.equal(trace.linearFirstQualifying, linearFirstOracle)
      assert.equal(trace.linearExact, linearExactOracle)
      assert.ok(trace.binaryProbes <= Math.ceil(Math.log2(ds.values.length + 1)))
      for (const s of trace.steps) {
        assert.ok(ds.values.slice(0, s.lo).every(x => x < target))
        assert.ok(ds.values.slice(s.hi).every(x => x >= target))
      }
    }
  }
  const dupTrace = searchWindowTrace(searchDatasets[0].values, 5)
  assert.equal(dupTrace.binaryFirst, 1)
  assert.equal(dupTrace.exactMatch, 2)

  // Insertion sort: shifts equal pairwise inversions under >, and >= breaks stability on equal keys.
  for (const preset of sortPresetsData) {
    let inversions = 0
    for (let i = 0; i < preset.items.length; i++) {
      for (let j = i + 1; j < preset.items.length; j++) if (preset.items[i][0] > preset.items[j][0]) inversions++
    }
    const stableRun = insertionSortTrace(preset.items, false)
    const endStable = stableRun.states.at(-1)
    assert.equal(endStable.totalShifts, inversions, preset.name)
    assert.equal(stableRun.stabilityBroken, false, preset.name)
    for (let i = 1; i < endStable.list.length; i++) assert.ok(endStable.list[i - 1].key <= endStable.list[i].key)
  }
  assert.equal(insertionSortTrace(sortPresetsData[0].items, true).stabilityBroken, true)
  assert.equal(insertionSortTrace(sortPresetsData[3].items, true).stabilityBroken, true)
  assert.equal(insertionSortTrace(sortPresetsData[1].items, false).states.at(-1).totalShifts, 6)
  assert.equal(insertionSortTrace(sortPresetsData[2].items, false).states.at(-1).totalShifts, 0)
})

test('C++ figure models match C++ division, std::map, and parameter-aliasing rules', () => {
  for (let a = 4; a <= 11; a++) {
    assert.equal(typedBoxesTrace(0, a, 2).rhsVal, String(Math.trunc(a / 2)))
    assert.equal(typedBoxesTrace(1, a, 2).rhsVal, Math.trunc(a / 2).toFixed(1))
    assert.equal(typedBoxesTrace(1, a, 2).truncated, a % 2 !== 0)
    assert.equal(typedBoxesTrace(2, a, 2).rhsVal, (a / 2).toFixed(1))
    assert.equal(typedBoxesTrace(2, a, 2).truncated, false)
    const copy = typedBoxesTrace(3, a, 2)
    assert.equal(copy.independent, true)
    assert.equal(copy.lhsVal, String(a + 4))
    assert.equal(copy.rhsVal, String(a))
  }

  for (let op = 0; op < 3; op++) for (let keyIdx = 0; keyIdx < 3; keyIdx++) for (let mapConst = 0; mapConst < 2; mapConst++) {
    const t = mapLookupTrace(op, keyIdx, mapConst)
    assert.equal(t.compileError, op === 0 && mapConst === 1)
    assert.equal(t.inserted, op === 0 && mapConst === 0 && keyIdx === 0)
    assert.equal(t.size, t.inserted ? 3 : 2)
    assert.deepEqual(t.entries.map(([k]) => k), [...t.entries.map(([k]) => k)].sort())
  }

  for (let sig = 0; sig < 3; sig++) for (let loop = 0; loop < 2; loop++) for (let callerConst = 0; callerConst < 2; callerConst++) {
    const t = paramModeTrace(sig, loop, callerConst)
    const expectedCompileErr = (sig === 2 && callerConst === 1) || (sig === 1 && loop === 0)
    const expectedMutated = sig === 2 && loop === 0 && callerConst === 0
    assert.equal(t.compileError, expectedCompileErr)
    assert.equal(t.callerChanged, expectedMutated)
  }
})

test('C figure models match printf widths, modulo-256 wrap vs signed UB, pointer frames, lifetimes, and record parsing', () => {
  for (let vi = 0; vi < formatValues.length; vi++) for (let si = 0; si < formatSpecifiers.length; si++) {
    const t = formatBitsTrace(vi, si)
    assert.equal(t.valid, formatValues[vi].isDouble === (formatSpecifiers[si].kind === 'double'))
  }
  assert.deepEqual(formatValues[0].bytes, formatValues[1].bytes)
  assert.equal(formatBitsTrace(0, 1).output, 'C')
  assert.equal(formatBitsTrace(0, 0).output, '67')
  assert.equal(formatBitsTrace(2, 2).output, '3.500000')

  for (let arch = 0; arch < widthArchs.length; arch++) {
    for (let base = 0; base < widthBases.length; base++) {
      for (let add = -5; add <= 15; add++) {
        const u = widthWrapTrace(arch, 0, base, add)
        const s0 = widthBases[base].uStart
        assert.equal(u.ub, false)
        assert.equal(u.stored, (((s0 + add) % 256) + 256) % 256)
        assert.equal(u.wrapped, s0 + add < 0 || s0 + add > 255)
        const i = widthWrapTrace(arch, 1, base, add)
        const trueSum = widthBases[base].iStart + add
        assert.equal(i.ub, trueSum > 2147483647 || trueSum < -2147483648)
        assert.equal(i.stored, i.ub ? null : trueSum)
      }
    }
  }
  assert.equal(Object.fromEntries(widthArchs[0].sizes)['long'], 4)
  assert.equal(Object.fromEntries(widthArchs[1].sizes)['long'], 8)
  assert.equal(Object.fromEntries(widthArchs[1].sizes)['void *'], 8)

  assert.deepEqual(pointerIndirectionTrace(0, 3).finalPair, [3, 1])
  assert.deepEqual(pointerIndirectionTrace(1, 3).finalPair, [1, 2])
  assert.deepEqual(pointerIndirectionTrace(2, 3).finalPair, [2, 1])
  assert.deepEqual(pointerIndirectionTrace(3, 3).finalPair, [3, 2])
  assert.equal(pointerIndirectionTrace(2, 3).caller[0][2], '2')

  assert.deepEqual([0, 1, 2, 3].map(p => lifetimeTrace(0, p).status), ['alive', 'dangling', 'dangling', 'dangling'])
  assert.deepEqual([0, 1, 2, 3].map(p => lifetimeTrace(1, p).status), ['alive', 'alive', 'alive', 'alive'])
  assert.deepEqual([0, 1, 2, 3].map(p => lifetimeTrace(2, p).status), ['alive', 'alive', 'dangling', 'null'])

  assert.equal(recordParserTrace(0, 0, 0).accepted, true)
  for (const trapIdx of [1, 2, 3]) {
    assert.equal(recordParserTrace(trapIdx, 0, 0).accepted, false)
    assert.equal(recordParserTrace(trapIdx, 0, 0).outModified, false)
    assert.equal(recordParserTrace(trapIdx, 1, 0).accepted, true)
  }
  assert.equal(recordParserTrace(4, 0, 0).isBlank, true)
  assert.equal(recordParserTrace(5, 0, 0).bug, false)
  assert.equal(recordParserTrace(5, 0, 1).bug, true)
})

test('Physics figure models satisfy kinematics, collisions, wave dispersion, superposition, Kirchhoff, and Faraday laws', () => {
  // Slope vs height: scenario 0 at t=2 has Cart B higher (7 m > 5 m) while Cart A is faster (2 > 0.5 m/s).
  const sl = slopeSpeedModel(0, 2)
  assert.equal(sl.higher, 'Cart B')
  assert.equal(sl.fasterIdx, 0)
  for (let si = 0; si < slopeScenarios.length; si++) {
    const m = slopeSpeedModel(si, 3)
    const [a0, va] = slopeScenarios[si].a, [b0, vb] = slopeScenarios[si].b
    assert.equal(m.xa, a0 + 3 * va)
    assert.equal(m.xb, b0 + 3 * vb)
  }

  // Projectile: apex has vy === 0 while ay stays -10 everywhere.
  for (let vyi = 0; vyi < projVy0.length; vyi++) for (let vxi = 0; vxi < projVx0.length; vxi++) {
    const apex = projectileModel(vyi, vxi, 2)
    assert.equal(apex.vy, 0)
    assert.equal(apex.ay, -10)
    assert.ok(Math.abs(apex.y - (projVy0[vyi] ** 2) / 20) < 1e-12)
    const land = projectileModel(vyi, vxi, 4)
    assert.ok(Math.abs(land.y) < 1e-12)
  }

  // Collisions: total momentum conserved in all modes; elastic conserves K and reverses relative velocity.
  for (let ci = 0; ci < colCases.length; ci++) for (const mode of [0, 1]) {
    const c = collisionModel(ci, mode, 1)
    assert.ok(Math.abs((c.p1f + c.p2f) - c.pTot) < 1e-12)
    if (mode === 0) {
      assert.equal(c.v1f, c.v2f)
      assert.ok(c.kLoss >= -1e-12)
    } else {
      assert.ok(Math.abs(c.kLoss) < 1e-9)
      assert.ok(Math.abs((c.v2f - c.v1f) + (c.v2 - c.v1)) < 1e-9)
    }
  }

  // Wave medium: v = sqrt(T/mu) independent of amplitude and frequency.
  for (let ti = 0; ti < waveTensions.length; ti++) for (let di = 0; di < waveDensities.length; di++) {
    const vRef = Math.sqrt(waveTensions[ti] / waveDensities[di])
    for (let ai = 0; ai < waveAmps.length; ai++) for (let fi = 0; fi < waveFreqs.length; fi++) {
      for (let tIdx = 0; tIdx < waveTimes.length; tIdx++) {
        const w = waveMediumModel(ti, di, ai, fi, tIdx)
        assert.ok(Math.abs(w.speed - vRef) < 1e-12)
        assert.ok(Math.abs(w.wavelength - vRef / waveFreqs[fi]) < 1e-12)
        const expectedRibbon = w.crestX >= 4 ? waveAmps[ai] * Math.sin(2 * Math.PI * (waveFreqs[fi] * waveTimes[tIdx] - 4 / w.wavelength)) : 0
        assert.ok(Math.abs(w.ribbonY - expectedRibbon) < 1e-9)
      }
    }
  }

  // Superposition: pointwise sum everywhere and intact emergence after overlap.
  for (let ci = 0; ci < supCases.length; ci++) for (let step = 0; step <= 4; step++) {
    const sp = superpositionModel(ci, step)
    for (let i = 0; i < sp.xs.length; i++) assert.ok(Math.abs(sp.sum[i] - (sp.y1[i] + sp.y2[i])) < 1e-12)
  }
  const flat = superpositionModel(0, 2)
  assert.equal(flat.flatOverlap, true)
  assert.ok(flat.sum.every(y => y === 0) && flat.y1[6] === 3 && flat.y2[6] === -3)

  // Circuits: KCL residual 0, power conservation, closing parallel branch raises I_source.
  for (let si = 0; si < 2; si++) for (let ri = 0; ri < 2; ri++) {
    const open = circuitSwitchModel(0, si, ri)
    const closed = circuitSwitchModel(1, si, ri)
    for (const st of [open, closed]) {
      assert.ok(Math.abs(st.kclResidual) < 1e-12)
      assert.ok(Math.abs(st.pSource - st.pLoss) < 1e-12)
    }
    assert.ok(closed.iSource > open.iSource)
    assert.ok(closed.vA <= open.vA)
  }

  // Faraday-Lenz: steady B or 90-degree normal gives 0 emf; rising/falling flux follows -N dPhi/dt.
  for (let rateIdx = 0; rateIdx < 3; rateIdx++) for (let angleIdx = 0; angleIdx < faradayAngles.length; angleIdx++) {
    for (let turnsIdx = 0; turnsIdx < faradayTurns.length; turnsIdx++) {
      const f = faradayLenzModel(rateIdx, angleIdx, turnsIdx)
      const cosT = Math.cos((faradayAngles[angleIdx] * Math.PI) / 180)
      const expectedEmf = -faradayTurns[turnsIdx] * ((f.bf - f.bi) * 0.04 * cosT) / 0.2
      assert.ok(Math.abs(f.emfV - expectedEmf) < 1e-9)
      if (rateIdx === 1 || faradayAngles[angleIdx] === 90) assert.equal(f.ans, 1)
    }
  }
})

test('physVelocityArea splits shading at velocity zero crossings so shaded geometry matches reported distance', async () => {
  const { velocityAreaModel } = await import('../public/physics-figures.mjs')
  const model = velocityAreaModel(1, 2, 4)
  assert.ok(Math.abs(model.disp - 28 / 3) < 1e-12)
  assert.ok(Math.abs(model.dist - 28 / 3) < 1e-12)
  const draw = physicsFigures.physVelocityArea.draw({ midT: 1, mode: 2, t: 4 })
  assert.match(draw.result, /9\.33 m/)
  const polygons = [...draw.plot.matchAll(/<polygon class="([^"]+)" points="([^"]+)"/g)]
  assert.equal(polygons.length, 3)
  assert.ok(polygons.every(([, cls]) => cls === 'study-below'))
  // Convert SVG px/py coordinates back into physical (t, v) space and verify geometric area equals 28/3 m (~9.33 m).
  const polyArea = pts => {
    let sum = 0
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]
      sum += x1 * y2 - x2 * y1
    }
    return Math.abs(sum) / 2
  }
  const shadedMeters = polygons.reduce((acc, [, , raw]) => {
    const pts = raw.split(' ').map(pair => {
      const [px, py] = pair.split(',').map(Number)
      return [(px - 46) / 62, (92 - py) / 14]
    })
    return acc + polyArea(pts)
  }, 0)
  assert.ok(Math.abs(shadedMeters - 28 / 3) < 0.02, `expected shaded area ~9.33 m, got ${shadedMeters}`)
})

test('physEnergyBar, physProjectile, baseGrid, deResonanceCurves and squareWavePartial stay inside their SVG viewBoxes', () => {
  const checked = ['physEnergyBar', 'physProjectile', 'baseGrid', 'deResonanceCurves', 'squareWavePartial']
  for (const id of checked) {
    const f = figureCatalog[id]
    assert.ok(f, id)
    for (const values of combinations(controlList(f))) {
      const states = f.predict ? [false, true] : [false]
      for (const revealed of states) {
        const prediction = !f.predict ? [] : f.predict.kind === 'choice' ? 0 : f.predict.fields.map(() => 0)
        const { plot } = f.draw({ ...values, values, revealed, prediction })
        const svgs = [...plot.matchAll(/<svg viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"[^>]*>([\s\S]*?)<\/svg>/g)]
        assert.ok(svgs.length > 0, id)
        for (const [, rawW, rawH, body] of svgs) {
          const w = Number(rawW), h = Number(rawH)
          for (const [, rawX, rawY, rawRw, rawRh] of body.matchAll(/<rect[^>]*x="(-?\d+(?:\.\d+)?)" y="(-?\d+(?:\.\d+)?)" width="(-?\d+(?:\.\d+)?)" height="(-?\d+(?:\.\d+)?)"/g)) {
            const x = Number(rawX), y = Number(rawY), rw = Number(rawRw), rh = Number(rawRh)
            assert.ok(x >= 0 && y >= 0 && x + rw <= w && y + rh <= h, `${id} rect(${x},${y},${rw},${rh}) outside ${w}x${h} for ${JSON.stringify(values)}`)
          }
          for (const [, rawX, rawY, text] of body.matchAll(/<text[^>]*x="(-?\d+(?:\.\d+)?)"[^>]*y="(-?\d+(?:\.\d+)?)"[^>]*>([^<]*)<\/text>/g)) {
            const x = Number(rawX), y = Number(rawY)
            assert.ok(x >= 0 && x <= w && y >= 6 && y <= h - 1, `${id} text(${text})@(${x},${y}) outside ${w}x${h} for ${JSON.stringify(values)}`)
          }
        }
      }
    }
  }
})


