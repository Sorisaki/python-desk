// The simulation panel for a Physics lesson part: settings, a Run button that executes the model in the isolated
// Python runner, "break it" presets, charts with a text alternative and a data table, and the model's equations and code.
// This is the fallback host from the B3 contract. When the shared stage mounts sims itself, this panel is the part to drop.
// Every function that builds markup or a chart is pure (data in, string out) so tests can call it without a browser.
import { esc, fmt, poly, richText, seg, svg, text } from './physics-stage.mjs'
import { cleanSimParams, physicsSims, planSimRuns, readSimOutput, simProgram } from './physics-sims.mjs'

export const simById = id => physicsSims.find(sim => sim.id === id)

const short = (value, digits = 3) => value === null || value === undefined || !Number.isFinite(value) ? '—' : Number(value.toPrecision(digits)).toString().replace('-', '−')
const finite = value => typeof value === 'number' && Number.isFinite(value)

// ---- Axes ------------------------------------------------------------------------------------------------------
function niceAxis(low, high) {
  if (!Number.isFinite(low) || !Number.isFinite(high)) return { min: 0, max: 1, step: 0.2 }
  if (high - low < 1e-12 * Math.max(1, Math.abs(high))) { low -= 0.5; high += 0.5 }
  const raw = (high - low) / 5, power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map(m => m * power).find(s => s >= raw)
  const min = Math.floor(low / step + 1e-9) * step, max = Math.ceil(high / step - 1e-9) * step
  return { min, max, step }
}
const tickList = ({ min, max, step }) => Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => Number((min + i * step).toPrecision(12)))
const tickLabel = value => Math.abs(value) < 1e-12 ? '0' : Math.abs(value) >= 1e4 || Math.abs(value) < 1e-2 ? value.toExponential(0).replace('e+', 'e').replace('-', '−') : String(Number(value.toPrecision(4))).replace('-', '−')

// The points a curve draws, as separate runs where a value was not a finite number.
function curvePoints(plot, curve, data) {
  const xs = plot.kind === 'order' ? [] : (curve.x && curve.x !== 't' ? data.series[curve.x] : data.t) ?? [], ys = data.series[curve.series] ?? []
  const out = []
  let run = []
  ys.forEach((raw, i) => {
    const x = xs[i]
    let y = raw
    if (plot.log && finite(y)) y = Math.log10(Math.max(Math.abs(y), 1e-16))
    if (finite(x) && finite(y)) run.push([x, Math.max(-1e9, Math.min(1e9, y))])
    else if (run.length) { out.push(run); run = [] }
  })
  if (run.length) out.push(run)
  return out
}

// The order plot is drawn from events: log error against log step for each method.
function orderCurves(plot, events) {
  const orders = events.filter(event => event.kind === 'order')
  return plot.curves.map(curve => {
    const found = orders.find(event => event.method === curve.method)
    const points = found ? found.counts.map((count, i) => [Math.log10(found.t_check / count), Math.log10(Math.max(found.errors[i], 1e-300))]) : []
    return { ...curve, runs: points.length ? [points] : [], order: found?.order }
  })
}

// The chart for one plot: { svg, curves } where each curve keeps its label and drawing style for the legend.
export function chartSvg(plot, data, { w = 560, h = 300 } = {}) {
  const curves = plot.kind === 'order' ? orderCurves(plot, data.events) : plot.curves.map(curve => ({ ...curve, runs: curvePoints(plot, curve, data) }))
  const points = curves.flatMap(curve => curve.runs.flat())
  if (!points.length) return { svg: svg(w, h, plot.title + ': no data', text(w / 2, h / 2, 'No finite values to draw', { anchor: 'middle', cls: 'st-tick' })), curves }
  const left = 52, right = 16, top = 22, bottom = 36
  let xs = points.map(point => point[0]), ys = points.map(point => point[1])
  let x = niceAxis(Math.min(...xs), Math.max(...xs)), y = niceAxis(Math.min(...ys), Math.max(...ys))
  if (plot.equal) {
    const span = Math.max(x.max - x.min, y.max - y.min), cx = (x.min + x.max) / 2, cy = (y.min + y.max) / 2
    x = niceAxis(cx - span / 2, cx + span / 2); y = niceAxis(cy - span / 2, cy + span / 2)
    const common = Math.max(x.max - x.min, y.max - y.min)
    x = { ...x, max: x.min + common }; y = { ...y, max: y.min + common }
  }
  const plotW = plot.equal ? Math.min(w - left - right, h - top - bottom) : w - left - right, plotH = h - top - bottom
  const X = value => left + (value - x.min) / (x.max - x.min) * plotW, Y = value => top + plotH - (value - y.min) / (y.max - y.min) * plotH
  let body = ''
  for (const value of tickList(y)) body += seg(left, Y(value), left + plotW, Y(value), value === 0 ? 'st-axis' : 'st-grid') + text(left - 7, Y(value) + 4, tickLabel(value), { anchor: 'end', cls: 'st-tick' })
  for (const value of tickList(x)) body += seg(X(value), top + plotH, X(value), top + plotH + 4, 'st-axis') + text(X(value), top + plotH + 17, tickLabel(value), { anchor: 'middle', cls: 'st-tick' })
  body += seg(left, top - 6, left, top + plotH, 'st-axis') + seg(left, top + plotH, left + plotW + 4, top + plotH, 'st-axis')
  body += text(left + 4, top - 8, plot.yLabel, { cls: 'st-tick' }) + text(left + plotW, top + plotH + 31, plot.xLabel, { anchor: 'end', cls: 'st-tick' })
  for (const curve of curves) {
    for (const run of curve.runs) {
      const kind = ['st-line', 'q-' + (curve.q ?? 'neutral'), curve.dash ? 'sim-' + curve.dash : ''].filter(Boolean).join(' ')
      body += run.length === 1 ? `<circle class="st-fill q-${curve.q ?? 'neutral'}" cx="${X(run[0][0]).toFixed(1)}" cy="${Y(run[0][1]).toFixed(1)}" r="3"/>` : poly(run.map(([a, b]) => [X(a), Y(b)]), kind)
    }
    if (plot.kind === 'order' && curve.order !== undefined && curve.runs[0]) {
      const last = curve.runs[0].at(-1)
      body += text(X(last[0]) - 4, Y(last[1]) - 7, 'slope ' + short(curve.order, 2), { anchor: 'end', q: curve.q, cls: 'sim-slope' })
    }
  }
  return { svg: svg(w, h, plot.title, body), curves }
}

// A sentence per curve, so the chart has a text alternative.
export function describePlot(plot, data) {
  const curves = plot.kind === 'order' ? orderCurves(plot, data.events) : plot.curves.map(curve => ({ ...curve, runs: curvePoints(plot, curve, data) }))
  return curves.map(curve => {
    const points = curve.runs.flat()
    if (!points.length) return `${curve.label}: no finite values.`
    const ys = points.map(point => point[1]), first = points[0][1], last = points.at(-1)[1]
    return `${curve.label}: from ${short(first)} to ${short(last)}, lowest ${short(Math.min(...ys))}, highest ${short(Math.max(...ys))}.`
  }).join(' ')
}

// A table of at most `rows` evenly spaced samples for the same curves.
export function dataTable(plot, data, rows = 10) {
  if (plot.kind === 'order') {
    const orders = data.events.filter(event => event.kind === 'order')
    const counts = orders[0]?.counts ?? []
    return `<table class="sim-table"><caption>${esc(plot.title)}: the error at a quarter of an orbit</caption><thead><tr><th scope="col">Steps in the check</th>` +
      plot.curves.map(curve => `<th scope="col">${esc(curve.label)} error (AU)</th>`).join('') + '</tr></thead><tbody>' +
      counts.map((count, i) => `<tr><th scope="row">${count}</th>` + plot.curves.map(curve => `<td>${short(orders.find(event => event.method === curve.method)?.errors[i], 3)}</td>`).join('') + '</tr>').join('') + '</tbody></table>'
  }
  const n = data.t.length, picks = [...new Set(Array.from({ length: Math.min(rows, n) }, (_, i) => Math.round(i * (n - 1) / Math.max(1, Math.min(rows, n) - 1))))]
  const head = plot.x === 't' ? '<th scope="col">t</th>' : ''
  const columns = plot.curves.flatMap(curve => [...(curve.x && curve.x !== 't' ? [[curve.x, (curve.label || curve.series) + ', x']] : []), [curve.series, curve.x && curve.x !== 't' ? curve.label + ', y' : curve.label]])
  const unique = columns.filter(([name], i) => columns.findIndex(([other]) => other === name) === i)
  return `<table class="sim-table"><caption>${esc(plot.title)}: ${picks.length} of ${n} samples</caption><thead><tr>${head}` + unique.map(([, label]) => `<th scope="col">${esc(label)}</th>`).join('') +
    '</tr></thead><tbody>' + picks.map(i => '<tr>' + (plot.x === 't' ? `<th scope="row">${short(data.t[i])}</th>` : '') +
      unique.map(([name]) => `<td>${short(data.series[name]?.[i])}</td>`).join('') + '</tr>').join('') + '</tbody></table>'
}

const keyMarkup = curve => `<li><svg class="sim-key st-key" viewBox="0 0 30 10" aria-hidden="true"><path class="st-line q-${esc(curve.q ?? 'neutral')}${curve.dash ? ' sim-' + curve.dash : ''}" d="M1,5L29,5"/></svg> ${esc(curve.label)}</li>`

// ---- Markup -----------------------------------------------------------------------------------------------------
function controlMarkup(sim, param, value) {
  const id = `sim-${sim.id}-${param.key}`, note = param.note ? `<small class="sim-note" id="${esc(id)}-note">${esc(param.note)}</small>` : ''
  const described = param.note ? ` aria-describedby="${esc(id)}-note"` : ''
  if (param.kind === 'select')
    return `<label class="sim-field" for="${esc(id)}"><span>${esc(param.label)}</span><select id="${esc(id)}" data-sim-param="${esc(param.key)}"${described}>` +
      param.options.map(([option, label]) => `<option value="${esc(option)}"${String(option) === String(value) ? ' selected' : ''}>${esc(label)}</option>`).join('') + `</select>${note}</label>`
  return `<label class="sim-field" for="${esc(id)}"><span>${esc(param.label)}</span><input id="${esc(id)}" type="range" data-sim-param="${esc(param.key)}" min="${param.min}" max="${param.max}" step="${param.step}" value="${value}"${described}>` +
    `<output data-sim-out="${esc(param.key)}">${esc(fmt(value, 3))}${esc(param.unit ?? '')}</output>${note}</label>`
}

export function simMarkup(sim) {
  const values = cleanSimParams(sim)
  return `<section class="card physics-sim" data-physics-sim="${esc(sim.id)}" aria-labelledby="sim-title-${esc(sim.id)}">
    <header class="sim-head"><p class="sim-tag">Simulation · runs real Python</p><h3 id="sim-title-${esc(sim.id)}">${esc(sim.title)}</h3></header>
    <p class="sim-predict"><strong>Predict first.</strong> ${esc(sim.predict ?? '')}</p>
    <div class="sim-controls">${sim.params.map(param => controlMarkup(sim, param, values[param.key])).join('')}</div>
    <div class="sim-actions"><button type="button" data-sim-run>Run the simulation</button><button type="button" class="secondary" data-sim-reset>Back to the lesson settings</button></div>
    <div class="sim-break"><p class="sim-break-title">Break it: settings where the model fails</p><ul>${sim.breakIt.map(way => `<li><button type="button" class="secondary" data-sim-break="${esc(way.id)}">${esc(way.label)}</button></li>`).join('')}</ul>
      <p class="sim-why" data-sim-why role="status" hidden></p></div>
    <p class="small" role="status" data-sim-status></p>
    <div class="sim-results" data-sim-results hidden></div>
    <details class="stage-python"><summary>The model: equations and Python</summary>
      <div class="sim-model"><h4>${esc(sim.model.title)}</h4><ul>${sim.model.lines.map(line => `<li>${richText(line)}</li>`).join('')}</ul></div>
      <label class="field-label" for="sim-code-${esc(sim.id)}">The model in Python. You can edit it and run again; it must define simulate(**params) and return t, series and events.</label>
      <textarea id="sim-code-${esc(sim.id)}" class="stage-code" spellcheck="false" rows="${Math.min(30, sim.python.trim().split('\n').length + 1)}" data-sim-code>${esc(sim.python.trim())}</textarea>
    </details></section>`
}

// width: the drawing width in SVG units (the panel's width in pixels), so the labels stay as legible as the page text.
export function resultsMarkup(sim, results, active, values, width = 560) {
  const plot = sim.plots.find(item => item.id === active) ?? sim.plots[0], data = results.byPlot[plot.id]
  const w = Math.round(Math.max(300, Math.min(720, width))), chart = chartSvg(plot, data, { w, h: Math.max(250, Math.round(w * 0.56)) })
  const summary = sim.summarize ? sim.summarize(results.events, values) : []
  return `<div class="sim-tabs" role="group" aria-label="Charts">${sim.plots.map(item => `<button type="button" class="secondary" data-sim-plot="${esc(item.id)}" aria-pressed="${item.id === plot.id}">${esc(item.title)}</button>`).join('')}</div>
    <div class="stage-panel sim-chart"><p class="stage-panel-tag">${esc(plot.title)}</p>${chart.svg}</div>
    <ul class="sim-legend">${chart.curves.map(keyMarkup).join('')}</ul>
    <p class="small sim-describe">${esc(describePlot(plot, data))}</p>
    <h4 class="sim-heading">What the run shows</h4><ul class="sim-summary">${summary.map(line => `<li>${esc(line)}</li>`).join('')}</ul>
    <details class="study-disclosure"><summary>The numbers behind this chart</summary>${dataTable(plot, data)}</details>`
}

// ---- Behaviour --------------------------------------------------------------------------------------------------
export function bindSim(element, sim, { run } = {}) {
  const $ = selector => element.querySelector(selector)
  const defaults = cleanSimParams(sim)
  let values = { ...defaults }, results = null, active = sim.plots[0].id, running = false, dirty = false, why = ''
  const status = message => { $('[data-sim-status]').textContent = message }
  const codeBox = $('[data-sim-code]'), original = codeBox.value

  function syncControls() {
    for (const param of sim.params) {
      const input = element.querySelector(`[data-sim-param="${param.key}"]`)
      input.value = String(values[param.key])
      const out = element.querySelector(`[data-sim-out="${param.key}"]`)
      if (out) out.textContent = fmt(values[param.key], 3) + (param.unit ?? '')
    }
  }
  function show() {
    const box = $('[data-sim-results]')
    box.hidden = !results
    if (results) box.innerHTML = resultsMarkup(sim, results, active, results.values, element.clientWidth - 34)
    const note = $('[data-sim-why]')
    note.hidden = !why
    note.textContent = why
  }

  async function runOnce() {
    const button = $('[data-sim-run]')
    status('Running the simulation…')
    // Snapshot the settings and code once, so every batch of this run and its summary describe the same simulation
    // even if the learner moves a slider while Python is busy.
    const used = cleanSimParams(sim, values), code = codeBox.value
    const fresh = { events: null, byPlot: {}, values: used }
    for (const batch of planSimRuns(sim)) {
      const result = await run(button, simProgram(sim, used, { emit: batch.emit, code }))
      if (!element.isConnected) return
      if (!result) return void status('Python is busy with another run. Press Run again when it finishes.')
      if (result.infrastructure) return void status(result.infrastructure)
      if (result.error) return void status('The model stopped with an error: ' + String(result.error).trim().split('\n').at(-1))
      const data = readSimOutput(result.output)
      if (!data) return void status('The model ran, but its output could not be read. Check that simulate returns t, series and events.')
      fresh.events ??= data.events
      for (const id of batch.plots) fresh.byPlot[id] = data
    }
    if (dirty) return // settings changed while this run was going: a replacement run follows, so skip the stale picture
    results = fresh
    show()
    const lines = sim.summarize ? sim.summarize(fresh.events, used) : []
    status('Done. ' + (lines[0] ?? ''))
  }
  async function execute() {
    if (!run) return void status('Python is not available here.')
    if (running) { dirty = true; return }
    running = true
    try { do { dirty = false; await runOnce() } while (dirty && element.isConnected) } finally { running = false }
  }

  element.addEventListener('input', event => {
    const key = event.target.dataset?.simParam
    if (!key || event.target.type !== 'range') return
    const out = element.querySelector(`[data-sim-out="${key}"]`)
    if (out) out.textContent = fmt(Number(event.target.value), 3) + (sim.params.find(param => param.key === key).unit ?? '')
  })
  element.addEventListener('change', event => {
    const key = event.target.dataset?.simParam
    if (!key) return
    values = cleanSimParams(sim, { ...values, [key]: event.target.value })
    why = ''
    if (results || running) execute()
  })
  element.addEventListener('click', event => {
    const target = event.target.closest('button')
    if (!target || !element.contains(target)) return
    if (target.matches('[data-sim-run]')) execute()
    else if (target.matches('[data-sim-reset]')) { values = { ...defaults }; codeBox.value = original; why = ''; syncControls(); if (results || running) execute(); else show() }
    else if (target.dataset.simBreak) {
      const way = sim.breakIt.find(item => item.id === target.dataset.simBreak)
      values = cleanSimParams(sim, { ...defaults, ...way.set }); why = way.why; syncControls(); show(); execute()
    } else if (target.dataset.simPlot) {
      active = target.dataset.simPlot; show()
      $(`[data-sim-plot="${active}"]`)?.focus()
    }
  })
  // Redraw when the panel's width changes (the lesson column is narrow beside the stage and narrower on a phone).
  let drawnWidth = element.clientWidth
  if (globalThis.ResizeObserver) new ResizeObserver(() => {
    if (!element.isConnected || Math.abs(element.clientWidth - drawnWidth) < 24) return
    drawnWidth = element.clientWidth
    show()
  }).observe(element)
  return { get values() { return values } }
}
