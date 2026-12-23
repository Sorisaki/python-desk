import test from 'node:test'
import assert from 'node:assert/strict'
import { sourceLabel } from '../public/source-names.mjs'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { executeC, executeCpp } from '../runtime/cpp/engine.mjs'
import { tracks } from '../public/tracks.mjs'
import { lessonStudy } from '../public/python-study.mjs'
import { lessonNotes, lessonProse, noteBody, notePitfall, chapterSummary } from '../public/lesson-notes.mjs'
import { figureCatalog } from '../public/study-figures.mjs'
import { figureMarkup, bindFigure } from '../public/figure-kit.mjs'
import { createLearn } from '../public/learn.mjs'
import { createLearnStore } from '../public/learn-model.mjs'
import { queryLibrary } from '../../../library/tools/query-library.mjs'
import { resources as catalogResources } from '../../../library/catalog.mjs'

const pyodideReady = loadPyodide().then(python => {
  const version = python.runPython('import sys\nsys.version.split()[0]')
  assert.match(version, /^3\.14\./)
  python.runPython(harness)
  const runTask = python.globals.get('run_task')
  return code => JSON.parse(runTask(code, 'null'))
})

const normalizeSpace = text => String(text ?? '').trim().replace(/\s+/g, ' ')

test('every Python, Maths, and Physics teaching.experiment input executes cleanly in bundled Pyodide and matches observed', async context => {
  const run = await pyodideReady
  let checkedBlocks = 0
  let checkedInputs = 0

  for (const scope of ['python', 'math', 'physics']) {
    for (const chapter of tracks[scope].course.chapters) {
      for (const block of chapter.blocks) {
        const teaching = { ...(lessonStudy[block.id] ?? {}), ...(block.teaching ?? {}) }
        const exp = teaching.experiment
        assert.ok(exp && typeof exp.prompt === 'string' && exp.prompt.trim().length > 0, `${scope}/${block.id}: missing experiment prompt`)
        assert.ok(Array.isArray(exp.inputs) && exp.inputs.length >= 2, `${scope}/${block.id}: expected at least 2 experiment inputs`)
        const seenIds = new Set()
        for (const input of exp.inputs) {
          for (const field of ['id', 'label', 'code', 'observed', 'explanation']) {
            assert.equal(typeof input[field], 'string', `${scope}/${block.id}/${input.id}: ${field} must be a string`)
            assert.ok(input[field].trim().length > 0, `${scope}/${block.id}/${input.id}: ${field} must be non-empty`)
          }
          assert.equal(seenIds.has(input.id), false, `${scope}/${block.id}: duplicate experiment id ${input.id}`)
          seenIds.add(input.id)

          const res = run(input.code)
          assert.ok(!res.error, `${scope}/${block.id}/${input.id}: unexpected error ${res.error}`)
          assert.equal((res.output ?? '').trimEnd(), input.observed.trimEnd(), `${scope}/${block.id}/${input.id}: Pyodide output mismatch`)
          checkedInputs++
        }
        checkedBlocks++
      }
    }
  }
  context.diagnostic(`Verified ${checkedInputs} Pyodide experiments across ${checkedBlocks} blocks (Python/Maths/Physics).`)
})

test('every C and C++ teaching.experiment is structurally complete and representative samples compile and run cleanly', { timeout: 240000 }, async context => {
  let structuralInputs = 0
  for (const scope of ['c', 'cpp']) {
    for (const chapter of tracks[scope].course.chapters) {
      for (const block of chapter.blocks) {
        const exp = block.teaching?.experiment
        assert.ok(exp && typeof exp.prompt === 'string' && exp.prompt.trim().length > 0, `${scope}/${block.id}: missing experiment prompt`)
        assert.ok(Array.isArray(exp.inputs) && exp.inputs.length >= 2, `${scope}/${block.id}: expected at least 2 experiment inputs`)
        const seenIds = new Set()
        for (const input of exp.inputs) {
          for (const field of ['id', 'label', 'code', 'observed', 'explanation']) {
            assert.equal(typeof input[field], 'string', `${scope}/${block.id}/${input.id}: ${field} must be a string`)
            assert.ok(input[field].trim().length > 0, `${scope}/${block.id}/${input.id}: ${field} must be non-empty`)
          }
          assert.equal(seenIds.has(input.id), false, `${scope}/${block.id}: duplicate experiment id ${input.id}`)
          seenIds.add(input.id)
          structuralInputs++
        }
      }
    }
  }
  assert.equal(structuralInputs, 84)

  // Deterministic representative sample: 1 block per C chapter (3 runs) + 1 block per C++ unit (4 runs).
  let compiledRuns = 0
  for (const chapter of tracks.c.course.chapters) {
    const block = chapter.blocks[0]
    const input = block.teaching.experiment.inputs[0]
    const res = await executeC(input.code, null, input.execution ?? block.example?.execution)
    assert.equal(res.error, '', `C ${chapter.id}/${block.id}/${input.id}: ${res.error}`)
    assert.equal(normalizeSpace(res.output), normalizeSpace(input.observed), `C ${block.id}/${input.id} output mismatch`)
    compiledRuns++
  }
  for (const unit of tracks.cpp.course.units) {
    const chapter = tracks.cpp.course.findChapter(unit.members[0])
    const block = chapter.blocks[0]
    const input = block.teaching.experiment.inputs[0]
    const res = await executeCpp(input.code, null, input.execution ?? block.example?.execution)
    assert.equal(res.error, '', `C++ ${unit.id}/${block.id}/${input.id}: ${res.error}`)
    assert.equal(normalizeSpace(res.output), normalizeSpace(input.observed), `C++ ${block.id}/${input.id} output mismatch`)
    compiledRuns++
  }
  context.diagnostic(`Structurally checked ${structuralInputs} C/C++ experiments and empirically verified ${compiledRuns} Clang/WASI runs.`)
})

test('lesson-notes and figure-kit support contrast, sources, choice prediction, and presets across all 5 courses', () => {
  let blockCount = 0
  for (const [scope, track] of Object.entries(tracks)) {
    for (const chapter of track.course.chapters) {
      for (const block of chapter.blocks) {
        const note = lessonNotes[block.id]
        assert.ok(note?.key && note?.pitfall, `${scope}/${block.id}: missing lesson note`)
        assert.ok(note?.contrast?.bad && note?.contrast?.fixed && note?.contrast?.why, `${scope}/${block.id}: missing contrast`)
        assert.ok(Array.isArray(note?.sources) && note.sources.length > 0, `${scope}/${block.id}: missing sources`)
        const html = lessonProse(block.prose) + noteBody(block.id) + notePitfall(block.id, true)
        // Teaching research and works nobody has opened yet are recorded in the note but not shown to the learner.
        assert.equal(html.includes('class="lesson-sources"'), note.sources.some(source => sourceLabel(source)), block.id)
        assert.match(html, /class="note-contrast"/)
        assert.doesNotMatch(html, /\sstyle=|\son(click|change|input)=/i)
        blockCount++
      }
      const summary = chapterSummary(chapter, b => '#' + b.id)
      assert.match(summary, /class="lesson-note chapter-summary"/)
    }
  }
  assert.equal(blockCount, 227)

  // Verify choice prediction + presets on representative merged figures from Python, C++, C, and Physics.
  for (const id of ['pyListHeap', 'cppParamModes', 'cLifetimeMap', 'physSlopeSpeed']) {
    const f = figureCatalog[id]
    assert.ok(f?.predict?.kind === 'choice', `${id} missing choice predict`)
    assert.ok(Array.isArray(f.presets) && f.presets.length >= 2, `${id} missing presets`)
    const html = figureMarkup(id, f)
    assert.match(html, /class="study-presets"/)
    assert.match(html, /data-predict-choice/)
    assert.doesNotMatch(html, /\sstyle=|\son(click|change|input)=/i)

    const states = []
    const makeEl = (extra = {}) => {
      const listeners = {}
      return {
        dataset: {}, value: '', checked: false, textContent: '', innerHTML: '', ...extra,
        addEventListener(type, fn) { (listeners[type] ??= []).push(fn) },
        trigger(type) { for (const fn of listeners[type] ?? []) fn() }
      }
    }
    const inputs = f.controls.flatMap(c => c.controls ?? [c]).map(c =>
      makeEl({ tagName: c.type === 'select' ? 'SELECT' : 'INPUT', dataset: { key: c.key }, value: String(c.value ?? 0) })
    )
    const choices = f.predict.options.map((_, i) => makeEl({
      value: String(i), checked: false,
      reportValidity: () => choices.some(c => c.checked)
    }))
    const presetButtons = f.presets.map((_, i) => makeEl({ dataset: { preset: String(i) } }))
    const revealButton = makeEl()
    const panel = {
      querySelectorAll: sel => ({ '[data-key]': inputs, '[data-predict]': [], '[data-predict-choice]': choices, '[data-preset]': presetButtons, '[data-value]': [] })[sel] ?? [],
      querySelector: sel => ({ '[data-reveal]': revealButton, '[data-study-plot]': makeEl(), '.study-readout': makeEl(), '[data-study-detail]': makeEl() })[sel] ?? null
    }
    bindFigure(panel, { ...f, draw(state) { states.push({ revealed: state.revealed, prediction: state.prediction }); return f.draw(state) } })
    revealButton.trigger('click')
    assert.equal(states.at(-1).revealed, false)
    choices[0].checked = true
    choices[0].trigger('change')
    revealButton.trigger('click')
    assert.equal(states.at(-1).revealed, true)
    assert.equal(states.at(-1).prediction, 0)
    presetButtons[1].trigger('click')
    assert.equal(states.at(-1).revealed, false)
  }
})

test('learn.mjs teachingFor merges lessonStudy + block.teaching and keeps predict/sandbox/walkthrough unscored', async () => {
  const runPy = await pyodideReady
  const makeStorage = () => {
    const map = new Map()
    return {
      get length() { return map.size },
      key: i => [...map.keys()][i] ?? null,
      getItem: k => map.get(String(k)) ?? null,
      setItem: (k, v) => { map.set(String(k), String(v)) },
      removeItem: k => { map.delete(String(k)) },
      clear: () => map.clear()
    }
  }
  const savedGlobals = {
    localStorage: Object.getOwnPropertyDescriptor(globalThis, 'localStorage'),
    sessionStorage: Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage'),
    location: Object.getOwnPropertyDescriptor(globalThis, 'location'),
    matchMedia: Object.getOwnPropertyDescriptor(globalThis, 'matchMedia')
  }
  const storage = makeStorage()
  const sess = makeStorage()
  globalThis.localStorage = storage
  globalThis.sessionStorage = sess
  globalThis.location = { pathname: '/', hash: '#learn/expressions@1/expressions-order' }
  globalThis.matchMedia = () => ({ matches: true })

  try {
    const listeners = {}
    const createStubEl = () => ({
      innerHTML: '', textContent: '', value: '', hidden: false, open: false,
      dataset: {}, attrs: {},
      setAttribute(k, v) { this.attrs[k] = String(v) },
      getAttribute(k) { return this.attrs[k] ?? null },
      hasAttribute() { return false },
      setCustomValidity() {},
      reportValidity() { return true },
      focus() {}
    })
    const traceFrame = createStubEl()
    const traceButtons = {
      '-1': { ...createStubEl(), dataset: { traceAction: '-1' }, attrs: { 'aria-disabled': 'true' }, closest: () => tracePanel },
      '1': { ...createStubEl(), dataset: { traceAction: '1' }, attrs: { 'aria-disabled': 'false' }, closest: () => tracePanel },
      '0': { ...createStubEl(), dataset: { traceAction: '0' }, attrs: { 'aria-disabled': 'true' }, closest: () => tracePanel }
    }
    const tracePanel = {
      ...createStubEl(),
      dataset: { traceKey: 'c-pointer-address' },
      querySelector: sel => {
        if (sel === '.trace-frame') return traceFrame
        const m = sel.match(/^\[data-trace-action="([^"]+)"\]$/)
        return m ? traceButtons[m[1]] : null
      }
    }
    const predictCompare = createStubEl()
    const main = {
      innerHTML: '',
      contains: () => true,
      addEventListener(type, fn) { (listeners[type] ??= []).push(fn) },
      querySelector(sel) {
        if (sel === '#learn-predict-compare') return predictCompare
        return null
      }
    }

    const mathUI = { busy: () => false, backFromPython: () => '', pythonConnections: () => '' }
    const prefix = 'test.overhaul.'
    const store = createLearnStore(storage, prefix)
    let currentChapter = 'expressions@1'
    let currentBlock = 'expressions-order'
    const learn = createLearn({
      main,
      runner: {
        execute: async code => runPy(code),
        cancel() {}
      },
      prefix,
      locked: async fn => fn(),
      epoch: () => 1,
      practiceBusy: () => false,
      rerender: () => { learn.render('learn', currentChapter, currentBlock) },
      escape: v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
      heading: (t, s) => `<h1>${t}</h1><p>${s}</p>`,
      status: () => {},
      runLabel: res => res.error ? res.error : (res.output ?? ''),
      course: tracks.python.course,
      bank: tracks.python.bank,
      language: 'Python',
      mathUI
    })

    learn.render('learn', currentChapter, currentBlock)
    // Verify merged teachingFor preserved PEP 238 history from lessonStudy AND subgoals/experiment from block.teaching.
    assert.match(main.innerHTML, /Why Python works this way/)
    assert.match(main.innerHTML, /PEP 238/)
    assert.match(main.innerHTML, /data-learn-action="toggle-subgoals"/)
    assert.match(main.innerHTML, /class="subgoal-list"/)
    assert.match(main.innerHTML, /data-predict-note/)
    assert.match(main.innerHTML, /data-example-sandbox/)
    assert.match(main.innerHTML, /data-math-experiment/)
    assert.match(main.innerHTML, /class="lesson-sources"/)
    assert.match(main.innerHTML, /class="note-contrast"/)

    // Enter unscored prediction note before running example (comparison stays empty until example runs).
    for (const fn of listeners.input ?? []) {
      fn({ target: { id: '', dataset: {}, value: 'prints 20', hasAttribute: attr => attr === 'data-predict-note' } })
    }
    assert.equal(predictCompare.innerHTML, '')

    const clickAction = async action => {
      for (const fn of listeners.click ?? []) {
        await fn({ target: { closest: sel => sel === '[data-learn-action]' ? { dataset: { learnAction: action } } : null } })
      }
    }
    await clickAction('example')
    assert.match(main.innerHTML, /id="learn-example-output"/)
    assert.match(main.innerHTML, /Compare your prediction/)
    assert.match(main.innerHTML, /Your prediction.*prints 20.*Observed output.*20/s)

    // Updating prediction note after example output exists refreshes #learn-predict-compare live.
    for (const fn of listeners.input ?? []) {
      fn({ target: { id: '', dataset: {}, value: 'edited prediction 20', hasAttribute: attr => attr === 'data-predict-note' } })
    }
    assert.match(predictCompare.innerHTML, /edited prediction 20/)

    for (const fn of listeners.input ?? []) {
      fn({ target: { id: '', dataset: {}, value: 'print(99)', hasAttribute: attr => attr === 'data-sandbox-code' } })
    }
    await clickAction('sandbox-run')
    assert.match(main.innerHTML, /id="learn-sandbox-output"/)
    assert.match(main.innerHTML, /99/)

    await clickAction('math-experiment')
    assert.match(main.innerHTML, /id="learn-math-experiment-output"/)

    // Confirm zero checkpoint/quiz evidence written to localStorage from unscored study tools.
    const exprOrder = tracks.python.course.objectiveFor('expressions-order').block
    assert.deepEqual(store.checkpointActivity(exprOrder.checkpoint), [])

    // Render C pointer block with walkthrough and step forward through traceState.
    const cMain = {
      innerHTML: '',
      contains: () => true,
      addEventListener(type, fn) { (cListeners[type] ??= []).push(fn) },
      querySelector: () => null
    }
    const cListeners = {}
    const cLearn = createLearn({
      main: cMain,
      runner: { execute: async () => ({ output: '' }), cancel() {} },
      prefix: 'test.overhaul.c.',
      locked: async fn => fn(),
      epoch: () => 1,
      practiceBusy: () => false,
      rerender: () => {},
      escape: v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
      heading: t => `<h1>${t}</h1>`,
      status: () => {},
      runLabel: res => res.output ?? '',
      course: tracks.c.course,
      bank: tracks.c.bank,
      language: 'C',
      mathUI
    })
    globalThis.location = { pathname: '/c', hash: '#learn/c-pointers-memory@1/c-pointer-address' }
    cLearn.render('learn', 'c-pointers-memory@1', 'c-pointer-address')
    assert.match(cMain.innerHTML, /class="trace-split"/)
    assert.match(cMain.innerHTML, /class="trace-active-line"/)
    assert.match(cMain.innerHTML, /class="trace-memory"/)
    assert.match(cMain.innerHTML, /Step 1 of/)
    tracePanel.dataset.traceKey = cMain.innerHTML.match(/data-trace-key="([^"]+)"/)?.[1] ?? ''
    assert.equal(tracePanel.dataset.traceKey, 'walk-c-pointer-address')

    for (const fn of cListeners.click ?? []) {
      await fn({ target: { closest: sel => sel === '[data-trace-action]' ? traceButtons['1'] : null } })
    }
    assert.match(traceFrame.innerHTML, /Step 2 of/)
    assert.equal(traceButtons['-1'].attrs['aria-disabled'], 'false')
  } finally {
    for (const [key, desc] of Object.entries(savedGlobals)) {
      if (desc) Object.defineProperty(globalThis, key, desc)
      else delete globalThis[key]
    }
  }
})

test('all five domain grounding guides resolve via query-library.mjs and cite valid catalog IDs', () => {
  const expectedGuides = [
    { id: 'python-cs-core', domain: 'pedagogy', course: 'python', query: 'subgoal' },
    { id: 'cpp-systems', domain: 'systems', course: 'cpp', query: 'reference' },
    { id: 'c-memory-systems', domain: 'systems', course: 'c', query: 'pointer' },
    { id: 'mathematics-foundations', domain: 'pure-math', course: 'math', query: 'invariant' },
    { id: 'physics-mechanics-waves-em', domain: 'physics', course: 'physics', query: 'wave' }
  ]
  const catalogIds = new Set(catalogResources.map(r => r.id))
  for (const spec of expectedGuides) {
    const res = queryLibrary({ domain: spec.domain, course: spec.course, query: spec.query })
    const hit = res.guideHits.find(g => g.id === spec.id)
    assert.ok(hit, `Expected guide ${spec.id} for domain=${spec.domain} course=${spec.course}`)
    assert.ok(hit.matchingSections.length > 0 || hit.score >= 10, `Expected relevant guide match for ${spec.id}`)

    const mdPath = fileURLToPath(new URL(`../../../library/guides/${spec.id}.md`, import.meta.url))
    const text = readFileSync(mdPath, 'utf8')
    const tableIds = [...text.matchAll(/^\| `([a-z0-9._-]+)` \|/gm)].map(m => m[1])
    assert.ok(tableIds.length >= 10, `${spec.id} should cite >= 10 catalog sources`)
    for (const id of tableIds) assert.ok(catalogIds.has(id), `${spec.id} cites unknown catalog ID ${id}`)
  }
})
