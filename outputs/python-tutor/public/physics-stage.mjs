// The Physics stage: one interactive panel per lesson block that links a physical scene, graphs, and a live
// equation to a single state (usually a clock). Stage definitions are plain data plus a pure view(state, ctx)
// function, registered in physics-stages.mjs. This file holds the drawing helpers and the engine that renders
// controls, narration steps, a prediction, an optional Python model, and the text alternative.
//
// Definition shape:
//   { id, title, legend: [quantity ids], initial: state, clock?: state => { key, min, max, step, unit, label },
//     controls?: [{ key, kind: 'toggle'|'select'|'range', label, options?: [[value, label]], resets?: drops Python values,
//                   when?: state => bool (shown only then; the controls redraw after any select changes) }],
//     steps: [{ title, text, set: partial state }],   text may mark quantities as [[velocity:slope]]
//     predict?: { title, prompt, fixed?: hold the setup until the next step, when: state => bool, levels: state => [{ label, min, max, step }],
//                 verdict: (state, levels) => text },
//     python?: { capture?: copy current control values into the editor, code: state => string, names: [variable], read: (values, state) => partial state | string },
//     view: (state, ctx) => { panels: [{ id, label, svg }], equation: MathML string, summary: text },
//     sonify?: state => velocity for the optional tone,  labs?: [{ kind: 'match'|'draw', title, brief }],
//     normalize?: state => state }
// ctx is { w } (the drawing width in SVG units, narrower on phones so labels stay legible).
import { artDefs } from './physics-art.mjs'
import { createTone, labKinds } from './physics-stage-labs.mjs'
import { proseWithMath } from './math-typeset.mjs'

export const quantities = ['time', 'position', 'velocity', 'acceleration', 'force', 'momentum', 'kinetic', 'potential',
  'thermal', 'energy', 'charge', 'current', 'voltage', 'efield', 'bfield', 'displacement']
const quantity = name => quantities.includes(name) ? name : 'neutral'

const clean = value => Math.abs(value) < 1e-9 ? 0 : value
export const fmt = (value, digits = 2) => Number(clean(value).toFixed(digits)).toString().replace('-', '−')
export const signed = (value, digits = 2) => (clean(value) > 0 ? '+' : '') + fmt(value, digits)
export const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const r = value => Number(value.toFixed(1))

// ---- SVG pieces --------------------------------------------------------------------------------------------
export const svg = (w, h, name, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(name)}">${artDefs(body)}${body}</svg>`
export const text = (x, y, value, { anchor = 'start', q, cls = '' } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" class="${q ? 'st-label q-' + quantity(q) : ''} ${cls}">${esc(value)}</text>`
export const seg = (x1, y1, x2, y2, cls) => `<path class="${cls}" d="M${r(x1)},${r(y1)}L${r(x2)},${r(y2)}"/>`
export const poly = (points, cls) => `<path class="${cls}" d="M${points.map(([x, y]) => r(x) + ',' + r(y)).join('L')}"/>`
export const area = (points, cls) => poly(points, cls).replace('"/>', 'Z"/>')
export const dot = (x, y, cls, radius = 4.5) => `<circle class="${cls}" cx="${r(x)}" cy="${r(y)}" r="${radius}"/>`

// A quantity-coloured arrow. A very short arrow becomes a ringed dot so a zero value stays visible.
export function arrow(x1, y1, x2, y2, q, { head = 9, width = 2.5 } = {}) {
  const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy), name = quantity(q)
  if (length < 3) return `<circle class="st-zero q-${name}" cx="${r(x1)}" cy="${r(y1)}" r="6"/>`
  const size = Math.min(head, length * 0.6), ux = dx / length, uy = dy / length
  const bx = x2 - size * ux, by = y2 - size * uy, wing = size * 0.5
  return `<path class="st-stroke q-${name}" stroke-width="${width}" d="M${r(x1)},${r(y1)}L${r(bx)},${r(by)}"/>` +
    `<path class="st-fill q-${name}" d="M${r(x2)},${r(y2)}L${r(bx - wing * uy)},${r(by + wing * ux)}L${r(bx + wing * uy)},${r(by - wing * ux)}Z"/>`
}

// A plot frame: maps data to screen and draws grid, axes and tick labels.
export function plot({ w, h, x: [x0, x1], y: [y0, y1], xTicks, yTicks, xLabel, yLabel, left = 46, right = 18, top = 22, bottom = 30 }) {
  const X = value => left + (value - x0) / (x1 - x0) * (w - left - right)
  const Y = value => h - bottom - (value - y0) / (y1 - y0) * (h - top - bottom)
  let frame = ''
  for (const value of yTicks) frame += seg(left, Y(value), w - right, Y(value), value === 0 ? 'st-axis' : 'st-grid') +
    text(left - 7, Y(value) + 4, (value > 0 && y0 < 0 ? '+' : '') + fmt(value), { anchor: 'end', cls: 'st-tick' })
  for (const value of xTicks) frame += seg(X(value), h - bottom, X(value), h - bottom + 4, 'st-axis') +
    text(X(value), h - bottom + 16, fmt(value), { anchor: 'middle', cls: 'st-tick' })
  frame += seg(left, top - 8, left, h - bottom, 'st-axis') + seg(left, h - bottom, w - right + 6, h - bottom, 'st-axis')
  frame += text(left + 4, top - 10, yLabel, { cls: 'st-tick' }) + text(w - 2, h - bottom - 6, xLabel, { anchor: 'end', cls: 'st-tick' })
  const cursor = value => seg(X(value), top - 8, X(value), h - bottom, 'st-now')
  return { X, Y, frame, cursor, w, h }
}

export const ticks = (from, to, step) => Array.from({ length: Math.floor((to - from) / step + 1e-9) + 1 }, (_, i) => clean(from + i * step))
export function niceRange(values, pad = 0.15, step) {
  let low = Math.min(0, ...values), high = Math.max(0, ...values)
  const span = high - low || 1
  low -= span * pad * (low < 0 ? 1 : 0); high += span * pad
  const unit = step ?? [0.5, 1, 2, 5, 10, 20, 50].find(s => span / s <= 6) ?? 100
  return { min: Math.floor(low / unit) * unit, max: Math.ceil(high / unit) * unit, step: unit }
}

// ---- MathML ------------------------------------------------------------------------------------------------
export const mml = {
  math: (...rows) => `<math display="block" class="stage-math">${rows.length > 1 ? '<mtable columnalign="left">' + rows.map(row => '<mtr><mtd>' + row + '</mtd></mtr>').join('') + '</mtable>' : rows[0]}</math>`,
  row: (...parts) => '<mrow>' + parts.join('') + '</mrow>',
  v: (name, q) => `<mi${q ? ' class="q-' + quantity(q) + '"' : ''}>${esc(name)}</mi>`,
  up: (name, q) => `<mi mathvariant="normal"${q ? ' class="q-' + quantity(q) + '"' : ''}>${esc(name)}</mi>`,
  n: (value, q) => `<mn${q ? ' class="q-' + quantity(q) + '"' : ''}>${esc(typeof value === 'number' ? fmt(value) : value)}</mn>`,
  o: op => `<mo>${esc(op)}</mo>`,
  u: unit => `<mtext class="stage-unit">&#8202;${esc(unit)}</mtext>`,
  // MathML trims an mtext's outer spaces, so keep them as no-break spaces.
  t: words => `<mtext>${esc(words).replace(/^ +| +$/g, run => '\u00a0'.repeat(run.length))}</mtext>`,
  gap: '<mspace width="1em"/>',
  frac: (top, bottom) => `<mfrac><mrow>${top}</mrow><mrow>${bottom}</mrow></mfrac>`,
  sub: (base, index) => `<msub>${base}<mrow>${index}</mrow></msub>`,
  sup: (base, power) => `<msup>${base}<mrow>${power}</mrow></msup>`,
  paren: inner => '<mrow><mo>(</mo>' + inner + '<mo>)</mo></mrow>',
  // A signed number in parentheses when negative, so "15 + (−10)" reads as it is written by hand.
  sn: (value, q) => clean(value) < 0 ? mml.paren(mml.n(value, q)) : mml.n(value, q),
  // Calculus and linear algebra. Vectors are bold upright, as in print; unit vectors carry a hat.
  // Chromium ignores mathvariant="bold", so the stage-vec class sets the weight (upright, ISO 80000-2 style).
  vec: (name, q) => `<mi mathvariant="bold" class="stage-vec${q ? ' q-' + quantity(q) : ''}">${esc(name)}</mi>`,
  hat: (name, q) => `<mover accent="true"><mi mathvariant="bold" class="stage-vec${q ? ' q-' + quantity(q) : ''}">${esc(name)}</mi><mo stretchy="false">ˆ</mo></mover>`,
  int: (lower, upper, op = '∫') => lower || upper ? `<msubsup><mo largeop="true">${op}</mo><mrow>${lower ?? ''}</mrow><mrow>${upper ?? ''}</mrow></msubsup>` : `<mo largeop="true">${op}</mo>`,
  sum: (lower, upper) => `<munderover><mo largeop="true">∑</mo><mrow>${lower}</mrow><mrow>${upper}</mrow></munderover>`,
  d: name => `<mi mathvariant="normal">d</mi>${name}`,
  // Newton's dots for time derivatives: ẋ (order 1) and ẍ (order 2).
  dot: (base, order = 1) => `<mover accent="true">${base}<mo>${order === 2 ? '¨' : '˙'}</mo></mover>`,
  partial: (top, bottom) => `<mfrac><mrow><mo>∂</mo>${top}</mrow><mrow><mo>∂</mo>${bottom}</mrow></mfrac>`,
  // A bracketed matrix (rows of MathML cells); a column vector is a matrix with one column.
  // Brackets are drawn by CSS (.stage-mat) because, with no bundled math font, a stretchy <mo>[ stays one line tall.
  matrix: (rows, q) => `<mrow class="stage-mat${q ? ' q-' + quantity(q) : ''}"><mtable>${rows.map(row => '<mtr>' + row.map(cell => '<mtd>' + cell + '</mtd>').join('') + '</mtr>').join('')}</mtable></mrow>`,
  sp: '<mspace width="0.35em"/>',
  col: (values, q) => mml.matrix(values.map(value => [typeof value === 'string' && value.startsWith('<') ? value : mml.n(value, q)]))
}

// Marks [[velocity:slope]] in step text as a quantity-coloured term.
// $…$ spans are equations, typeset as MathML (math-typeset.mjs).
const terms = value => esc(value).replace(/\[\[([a-z]+):([^\]]+)\]\]/g, (_, q, words) => `<span class="q-term q-${quantity(q)}">${words}</span>`)
export const richText = value => proseWithMath(value, terms)

// ---- Markup ------------------------------------------------------------------------------------------------
function controlMarkup(def, state) {
  return (def.controls ?? []).filter(control => !control.when || control.when(state)).map(control => {
    if (control.kind === 'range') {
      const id = 'stage-' + def.id + '-' + control.key
      return `<label class="stage-range" for="${esc(id)}">${esc(control.label)} <input id="${esc(id)}" type="range" data-stage-range="${esc(control.key)}" min="${control.min}" max="${control.max}" step="${control.step}" value="${state[control.key]}">` +
        `<output data-stage-range-out="${esc(control.key)}">${fmt(state[control.key])}${esc(control.unit ?? '')}</output></label>`
    }
    if (control.kind === 'toggle') return `<button type="button" class="stage-chip" data-stage-toggle="${esc(control.key)}" aria-pressed="${Boolean(state[control.key])}">${esc(control.label)}</button>`
    const id = 'stage-' + def.id + '-' + control.key
    return `<label class="stage-select" for="${esc(id)}">${esc(control.label)} <select id="${esc(id)}" data-stage-select="${esc(control.key)}">` +
      control.options.map(([value, label]) => `<option value="${esc(value)}"${String(state[control.key]) === String(value) ? ' selected' : ''}>${esc(label)}</option>`).join('') + '</select></label>'
  }).join('')
}

function stepMarkup(def, index) {
  const step = def.steps[index]
  return `<div class="stage-step" data-stage-narration><p class="stage-step-count">Step ${index + 1} of ${def.steps.length}</p>
    <h4 class="stage-step-title" tabindex="-1">${esc(step.title)}</h4><p>${richText(step.text)}</p>
    <div class="stage-step-nav"><button type="button" data-stage-step="${index - 1}"${index === 0 ? ' disabled' : ''}>Back</button>
    <ol class="stage-dots" aria-label="Steps">${def.steps.map((item, i) => `<li><button type="button" data-stage-step="${i}" aria-label="Step ${i + 1}: ${esc(item.title)}"${i === index ? ' aria-current="step"' : ''}></button></li>`).join('')}</ol>
    <button type="button" class="${index < def.steps.length - 1 ? 'primary' : ''}" data-stage-step="${index + 1}"${index === def.steps.length - 1 ? ' disabled' : ''}>Next step</button></div></div>`
}

function predictMarkup(def, state) {
  const predict = def.predict
  if (!predict || !predict.when(state)) return ''
  const levels = predict.levels(state)
  const values = state.sketch ?? levels.map(() => 0)
  const fixed = predict.fixed ? ' data-stage-fixed' : ''
  if (state.revealed) return `<div class="stage-predict" data-stage-predict${fixed}><h4>${esc(predict.title)}</h4>
    <p class="stage-verdict" role="status" tabindex="-1">${richText(predict.verdict(state, values))}</p>
    <button type="button" data-stage-again>Sketch again</button></div>`
  return `<div class="stage-predict" data-stage-predict${fixed}><h4>${esc(predict.title)}</h4><p>${richText(predict.prompt)}</p>
    <div class="stage-levels">${levels.map((level, i) => `<label>${esc(level.label)} <output data-stage-level-out="${i}">${signed(values[i], 1)}</output>
      <input type="range" data-stage-level="${i}" min="${level.min}" max="${level.max}" step="${level.step}" value="${values[i]}"></label>`).join('')}</div>
    <div class="actions"><button type="button" class="primary" data-stage-reveal>Compare with the graph</button><button type="button" data-stage-skip>Show it without sketching</button></div></div>`
}

// Explain it back: the learner writes the idea in their own words first, then compares with an expert's
// version and a checklist of the ideas it should contain. Nothing is scored or stored; the point is the
// self-explanation itself, and the checklist only hints which ideas their words seem to mention.
function explainMarkup(def) {
  if (!def.explain) return ''
  const id = 'stage-explain-' + def.id
  return `<details class="stage-explain" data-stage-explain><summary>Explain it back</summary>
    <label class="field-label" for="${esc(id)}">${richText(def.explain.prompt)}</label>
    <textarea id="${esc(id)}" rows="3" data-stage-explain-text></textarea>
    <div class="actions"><button type="button" data-stage-explain-compare>Compare with an expert</button></div>
    <div data-stage-explain-result></div></details>`
}
export function explainCompare(explain, words) {
  const said = String(words).toLowerCase()
  const ideas = explain.ideas.map(idea => ({ text: idea.text, found: idea.words.some(word => new RegExp(word, 'i').test(said)) }))
  return { ideas, empty: said.trim().length < 12 }
}
function explainResult(explain, words) {
  const { ideas, empty } = explainCompare(explain, words)
  return `${empty ? '<p class="small">Writing even one sentence first makes the comparison far more useful. Here is the expert version anyway.</p>' : ''}
    <blockquote class="stage-expert" tabindex="-1"><p>${richText(explain.expert)}</p></blockquote>
    <p class="small">Ideas a complete explanation contains. A tick means your words seem to mention it; judge for yourself.</p>
    <ul class="stage-ideas">${ideas.map(idea => `<li class="${idea.found ? 'found' : 'missing'}"><span aria-hidden="true">${idea.found ? '✓' : '○'}</span> ${richText(idea.text)}<span class="visually-hidden">${idea.found ? ' (mentioned)' : ' (not spotted)'}</span></li>`).join('')}</ul>`
}

function pythonMarkup(def, state) {
  if (!def.python) return ''
  const id = 'stage-code-' + def.id
  return `<details class="stage-python"><summary>The model in Python</summary>
    <label class="field-label" for="${esc(id)}">Edit the values, then run. The stage redraws from what Python returns.</label>
    ${def.python.capture ? '<button type="button" data-stage-capture>Replace code with current settings</button>' : ''}
    <textarea id="${esc(id)}" class="stage-code" spellcheck="false" rows="${def.python.code(state).split('\n').length + 1}" data-stage-code>${esc(def.python.code(state))}</textarea>
    <div class="actions"><button type="button" data-stage-run>Run and redraw</button><button type="button" data-stage-restore>Restore the lesson values</button></div>
    <p class="small" role="status" data-stage-python-status></p></details>`
}

// ---- Listen: a short sound a stage composes from its state -------------------------------------------------
// tones: [{ f (Hz), gain (the gains of tones sounding together should sum to at most 1), start (s), duration (s), decay }].
export function playTones(tones) {
  const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (!Audio || !tones.length) return null
  const context = new Audio(), out = context.createGain()
  out.gain.value = 0.2
  out.connect(context.destination)
  let end = 0
  for (const { f, gain = 1, start = 0, duration = 2, decay = false } of tones) {
    const oscillator = context.createOscillator(), level = context.createGain(), t0 = context.currentTime + 0.05 + start
    oscillator.type = 'sine'; oscillator.frequency.value = f
    level.gain.setValueAtTime(0, t0)
    level.gain.linearRampToValueAtTime(gain, t0 + 0.02)
    if (decay) level.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
    else { level.gain.setValueAtTime(gain, t0 + duration - 0.06); level.gain.linearRampToValueAtTime(0, t0 + duration) }
    oscillator.connect(level); level.connect(out)
    oscillator.start(t0); oscillator.stop(t0 + duration + 0.05)
    end = Math.max(end, start + duration)
  }
  const timer = setTimeout(() => context.close(), (end + 0.4) * 1000)
  return { stop() { clearTimeout(timer); context.close() } }
}

function transportMarkup(clock, state, sonify, listen) {
  if (!clock) return ''
  return `<div class="stage-transport"><button type="button" data-stage-play aria-label="Play">▶</button>
    <label class="visually-hidden" for="stage-clock-${esc(clock.key)}">${esc(clock.label)}</label>
    <input id="stage-clock-${esc(clock.key)}" type="range" data-stage-clock min="${clock.min}" max="${clock.max}" step="${clock.step}" value="${state[clock.key]}">
    <output data-stage-clock-out>${esc(clock.label.split(' ')[0])} = ${fmt(state[clock.key])} ${esc(clock.unit)}</output>${sonify ? '<button type="button" class="stage-chip" data-stage-sound aria-pressed="false" title="A tone rises with speed and moves left or right with direction">Sound</button>' : ''}${listen ? '<button type="button" class="stage-chip" data-stage-listen title="Play what this stage describes">Listen</button>' : ''}</div>`
}

function viewMarkup(def, state, ctx) {
  const view = def.view(state, ctx)
  const tab = view.panels.some(panel => panel.id === state._tab) ? state._tab : view.panels[0].id
  const panels = `<div class="stage-tabs" role="tablist" aria-label="Views">${view.panels.map(panel =>
    `<button type="button" role="tab" data-stage-tab="${esc(panel.id)}" aria-selected="${panel.id === tab}">${esc(panel.label)}</button>`).join('')}</div>` +
    view.panels.map(panel => `<div class="stage-panel" data-stage-panel="${esc(panel.id)}"${panel.id === tab ? '' : ' data-stage-off'}>
      <p class="stage-panel-tag">${esc(panel.label)}</p>${panel.svg}</div>`).join('')
  const readout = `<div class="stage-equation" tabindex="0" role="group" aria-label="Equation (scrolls sideways if wide)">${view.equation}</div><p class="stage-summary" data-stage-summary>${esc(view.summary)}</p>`
  return { panels, readout }
}

export const narrow = () => globalThis.matchMedia?.('(max-width: 40rem)').matches ?? false
const context = () => ({ w: narrow() ? 360 : 560 })

export function stageMarkup(def, state = initialState(def)) {
  const clock = def.clock?.(state)
  const view = viewMarkup(def, state, context())
  return `<section class="card physics-stage" data-physics-stage="${esc(def.id)}" aria-labelledby="stage-title-${esc(def.id)}">
    <header class="stage-head"><h3 id="stage-title-${esc(def.id)}">${esc(def.title)}</h3>
      <ul class="stage-legend" aria-label="Colour key">${def.legend.map(q => `<li class="q-${quantity(q)}">${esc(q === 'efield' ? 'electric field' : q === 'bfield' ? 'magnetic field' : q)}</li>`).join('')}</ul></header>
    ${def.labs ? `<div class="stage-modes" role="tablist" aria-label="Ways to use this stage"><button type="button" role="tab" aria-selected="true" data-stage-mode="explore">Explore</button>${def.labs.map((lab, i) =>
      `<button type="button" role="tab" aria-selected="false" data-stage-mode="${i}">${esc(lab.title)}</button>`).join('')}</div>` : ''}
    <div data-stage-explore>
    ${stepMarkup(def, state._step)}
    <div class="stage-view" data-stage-view>${view.panels}</div>
    ${transportMarkup(clock, state, def.sonify, def.listen)}
    <div data-stage-readout>${view.readout}</div>
    <div class="stage-controls" data-stage-controls>${controlMarkup(def, state)}</div>
    <div data-stage-predict-slot>${predictMarkup(def, state)}</div>
    ${explainMarkup(def)}
    ${pythonMarkup(def, state)}
    </div>${def.labs ? '<div data-stage-lab hidden></div>' : ''}
    <p class="visually-hidden" aria-live="polite" data-stage-live></p></section>`
}

export function initialState(def) {
  const state = { ...def.initial, _step: 0 }
  return normalize(def, { ...state, ...def.steps[0]?.set })
}

function normalize(def, state) {
  const next = def.normalize ? def.normalize(state) : state
  const clock = def.clock?.(next)
  if (clock) next[clock.key] = Math.min(clock.max, Math.max(clock.min, Number(next[clock.key])))
  return next
}

// ---- Python model ------------------------------------------------------------------------------------------
// The practice runner allows only the math module, so the named values are written out as JSON by hand.
export const pythonFooter = names => '\ndef _stage_json(v):\n    if isinstance(v, (list, tuple)):\n        return "[" + ",".join(_stage_json(x) for x in v) + "]"\n' +
  '    if isinstance(v, (int, float)) and not isinstance(v, bool) and v == v and abs(v) != float("inf"):\n        return repr(float(v))\n    return "null"\n' +
  'print("__STAGE__{" + ",".join([' + names.map(name => `'"${name}":' + _stage_json(${name})`).join(', ') + ']) + "}")'
export function readStageOutput(output) {
  const marker = String(output ?? '').split('\n').reverse().find(line => line.startsWith('__STAGE__'))
  try { return marker ? JSON.parse(marker.slice(9)) : null } catch { return null }
}

// ---- Behaviour ---------------------------------------------------------------------------------------------
const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export function bindStage(element, def, { run } = {}) {
  let state = initialState(def)
  let frame, last, sound = false, unmount, player
  const tone = createTone()
  const $ = selector => element.querySelector(selector)
  const live = message => { const node = $('[data-stage-live]'); if (node) node.textContent = message }

  function draw({ steps = false, controls = false, predict = false, announce = true } = {}) {
    const view = viewMarkup(def, state, context())
    $('[data-stage-view]').innerHTML = view.panels
    $('[data-stage-readout]').innerHTML = view.readout
    const clock = def.clock?.(state)
    const range = $('[data-stage-clock]')
    if (clock && range) {
      Object.assign(range, { min: clock.min, max: clock.max, step: clock.step })
      range.value = state[clock.key]
      $('[data-stage-clock-out]').textContent = clock.label.split(' ')[0] + ' = ' + fmt(state[clock.key]) + ' ' + clock.unit
    }
    if (steps) $('[data-stage-narration]').outerHTML = stepMarkup(def, state._step)
    if (controls) $('[data-stage-controls]').innerHTML = controlMarkup(def, state)
    if (predict) $('[data-stage-predict-slot]').innerHTML = predictMarkup(def, state)
    if (announce && !frame) live($('[data-stage-summary]').textContent)
  }

  function set(patch, options) {
    state = normalize(def, { ...state, ...patch })
    draw(options)
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame)
    frame = undefined
    const play = $('[data-stage-play]')
    if (play) { play.textContent = '▶'; play.setAttribute('aria-label', 'Play') }
    tone.velocity(0)
    live($('[data-stage-summary]')?.textContent ?? '')
  }

  function play() {
    const start = def.clock(state)
    if (state[start.key] >= start.max - 1e-9) state[start.key] = start.min
    const button = $('[data-stage-play]')
    button.textContent = '❚❚'; button.setAttribute('aria-label', 'Pause')
    const jump = reducedMotion()
    last = undefined
    const tick = now => {
      if (!element.isConnected) return stop()
      const elapsed = last === undefined ? 0 : (now - last) / 1000
      if (jump && last !== undefined && elapsed < 0.6) { frame = requestAnimationFrame(tick); return }
      last = now
      // Read the clock on every tick: a range control may change its length while playing.
      const clock = def.clock(state)
      // Reduced motion moves in visible jumps of a tenth of the run instead of animating smoothly.
      const advance = jump ? (clock.max - clock.min) / 10 : elapsed * (clock.speed ?? 1)
      const next = Math.min(clock.max, state[clock.key] + advance)
      state = normalize(def, { ...state, [clock.key]: next })
      if (sound) tone.velocity(def.sonify(state))
      frame = next >= clock.max ? undefined : requestAnimationFrame(tick)
      draw({ announce: false })
      if (!frame) stop()
    }
    frame = requestAnimationFrame(tick)
  }

  element.addEventListener('click', event => {
    const target = event.target.closest('button')
    if (!target || !element.contains(target)) return
    if (target.matches('[data-stage-play]')) {
      if (frame) return stop()
      if (sound) tone.start()
      return play()
    }
    if (target.matches('[data-stage-sound]')) {
      sound = !sound
      target.setAttribute('aria-pressed', String(sound))
      if (!sound) tone.stop()
      return
    }
    if (target.matches('[data-stage-listen]')) {
      player?.stop()
      const heard = def.listen(state)
      player = playTones(heard.tones)
      return live(player ? heard.label : 'Sound is not available in this browser. ' + heard.label)
    }
    if (target.dataset.stageMode !== undefined) return mode(target)
    if (target.closest('[data-stage-lab]')) return
    if (target.matches('[data-stage-explain-compare]')) {
      $('[data-stage-explain-result]').innerHTML = explainResult(def.explain, $('[data-stage-explain-text]').value)
      return $('.stage-expert')?.focus?.()
    }
    stop()
    if (target.dataset.stageStep !== undefined) {
      const index = Number(target.dataset.stageStep)
      if (!def.steps[index]) return
      // A step restores the lesson's own model (Python edits, sketches and scalar values included), then applies itself.
      const fresh = { ...def.initial, custom: undefined, sketch: undefined, revealed: false, _tab: state._tab }
      set({ ...fresh, ...def.steps[index].set, _step: index }, { steps: true, controls: true, predict: true })
      $('.stage-step-title').focus()
    } else if (target.dataset.stageToggle) {
      // A toggle may change the model the verdict is computed from, so redraw a revealed verdict too.
      set({ [target.dataset.stageToggle]: !state[target.dataset.stageToggle] }, { controls: true, predict: Boolean(state.revealed) })
      $(`[data-stage-toggle="${target.dataset.stageToggle}"]`).focus()
    } else if (target.dataset.stageTab) {
      set({ _tab: target.dataset.stageTab }, { announce: false })
      $(`[data-stage-tab="${target.dataset.stageTab}"]`).focus()
    } else if (target.matches('[data-stage-reveal], [data-stage-skip]')) {
      const levels = def.predict.levels(state)
      const sketch = target.matches('[data-stage-reveal]') ? levels.map((_, i) => Number($(`[data-stage-level="${i}"]`).value)) : null
      set({ sketch, revealed: true }, { predict: true })
      $('[data-stage-predict] .stage-verdict')?.focus()
    } else if (target.matches('[data-stage-again]')) {
      set({ revealed: false }, { predict: true })
      $('[data-stage-level]')?.focus()
    } else if (target.matches('[data-stage-run]')) runPython(target)
    else if (target.matches('[data-stage-capture]')) {
      $('[data-stage-code]').value = def.python.code(state)
      $('[data-stage-python-status]').textContent = 'Current settings copied into the model.'
    } else if (target.matches('[data-stage-restore]')) {
      const area = $('[data-stage-code]')
      state = initialState(def)
      area.value = def.python.code(state)
      draw({ steps: true, controls: true, predict: true })
      $('[data-stage-python-status]').textContent = 'Lesson values restored.'
    }
  })

  function mode(button) {
    stop(); tone.stop(); unmount?.(); unmount = undefined
    for (const tab of element.querySelectorAll('[data-stage-mode]')) tab.setAttribute('aria-selected', String(tab === button))
    const explore = button.dataset.stageMode === 'explore'
    $('[data-stage-explore]').hidden = !explore
    const slot = $('[data-stage-lab]')
    slot.hidden = explore
    slot.replaceChildren()
    if (!explore) {
      const lab = def.labs[Number(button.dataset.stageMode)]
      const [markup, mount] = labKinds[lab.kind]
      slot.innerHTML = markup(lab)
      unmount = mount(slot.firstElementChild, context(), lab)
    }
    button.focus()
  }

  element.addEventListener('input', event => {
    const target = event.target
    if (target.closest('[data-stage-lab]')) return
    if (target.matches('[data-stage-clock]')) { stop(); set({ [def.clock(state).key]: Number(target.value) }) }
    else if (target.dataset.stageRange) {
      const control = def.controls.find(item => item.key === target.dataset.stageRange)
      // A range may change the model the prediction verdict is computed from, so redraw the verdict too.
      set({ [control.key]: Number(target.value) }, { predict: Boolean(state.revealed) })
      $(`[data-stage-range-out="${control.key}"]`).textContent = fmt(state[control.key]) + (control.unit ?? '')
    }
    else if (target.dataset.stageLevel !== undefined) {
      const sketch = def.predict.levels(state).map((_, i) => Number($(`[data-stage-level="${i}"]`).value))
      $(`[data-stage-level-out="${target.dataset.stageLevel}"]`).textContent = signed(Number(target.value), 1)
      state = { ...state, sketch }
      $('[data-stage-view]').innerHTML = viewMarkup(def, state, context()).panels
    }
  })
  element.addEventListener('change', event => {
    const target = event.target
    if (target.closest('[data-stage-lab]')) return
    if (target.dataset.stageSelect) {
      stop()
      const control = def.controls.find(item => item.key === target.dataset.stageSelect)
      set({ [control.key]: target.value, ...(control.resets ? { custom: undefined, sketch: undefined, revealed: false } : {}) }, { predict: true, controls: def.controls.some(item => item.when) })
      $(`[data-stage-select="${control.key}"]`)?.focus()
    }
  })

  async function runPython(button) {
    const status = $('[data-stage-python-status]')
    if (!run) return void (status.textContent = 'Python is not available here.')
    const step = state._step
    const footer = pythonFooter(def.python.names)
    status.textContent = 'Running…'
    const result = await run(button, $('[data-stage-code]').value + footer)
    if (!result || !element.isConnected) return void (status.textContent = result ? '' : 'Python is busy with another run. Try again when it finishes.')
    if (state._step !== step) {
      status.textContent = 'Step changed during the run. Run again to apply these settings.'
      return
    }
    const values = result.error || result.infrastructure ? null : readStageOutput(result.output)
    if (!values) {
      status.textContent = result.infrastructure ?? (result.error ? 'Python stopped with an error: ' + String(result.error).trim().split('\n').at(-1) : 'The code ran but its values could not be read.')
      return
    }
    const patch = def.python.read(values, state)
    if (!patch || typeof patch === 'string') return void (status.textContent = patch || 'Python returned values the stage cannot draw.')
    set(patch, { controls: true, predict: true })
    const printed = result.output.split('\n').filter(line => line && !line.startsWith('__STAGE__')).join(' · ')
    status.textContent = 'Redrawn from your Python values.' + (printed ? ' Printed: ' + printed : '')
  }

  const media = globalThis.matchMedia?.('(max-width: 40rem)')
  const resize = () => element.isConnected ? draw({ announce: false }) : media?.removeEventListener('change', resize)
  media?.addEventListener('change', resize)
  return { get state() { return state }, set, stop }
}
