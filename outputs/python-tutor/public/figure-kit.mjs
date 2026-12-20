// Shared parts for interactive study figures.
// A figure is plain data: a title, a prompt, a list of native controls, a pure draw(state) function and a key.
// draw returns { plot, result, detail } as markup and text. The readout text is the figure's text equivalent,
// so every value the picture shows must also appear in `result` or `detail`.
//
// Control specs:
//   { type: 'range', key, name, min, max, step?, value }
//   { type: 'select', key, name, options: [label...], value? }        value is the option index
//   { type: 'group', legend, controls: [...] }                         a fieldset around related controls
// Optional figure fields:
//   predict: { fields: [{ key, name, min, max }], button }             number inputs and a reveal button.
//         or { kind: 'choice', prompt?, options: string[], button }    radio choices and a reveal button (prediction is option index or null).
//            Changing any control, preset, or prediction hides the answer again; draw receives state.revealed.
//   predict.explore: true opens controls after a fixed starting prediction. Changing the
//     guess restores the starting setup. Subsequent experiments keep the answer visible.
//   afterProse: true puts the figure directly after the lesson's opening explanation.
//   presets: [{ label, values }]                                       quick-apply preset buttons (.study-presets).
//   change(key, values) -> values                                      lets a control (e.g. a preset) set others.
//   followUp(state) -> { question, label, values, reflect }           one reversible change and a transfer prompt.
//     draw receives reference (the original control values) while comparing. A new prediction clears it.
//   places: { lesson: [blockId...], parts: [textbookPartId...] }      where the figure appears.

export const number = n => Number(Number(n).toFixed(2)).toString().replace('-', '−')
export const pair = point => '(' + point.map(number).join(', ') + ')'
export const escapeText = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const path = (points, cls) => '<polyline class="' + cls + '" points="' + points.map(p => p.map(v => Number(v.toFixed(2))).join(',')).join(' ') + '"/>'
export const line = (x, y, u, v, cls) => path([[x, y], [u, v]], cls)
export const label = (x, y, s, anchor = 'middle', cls = '') => '<text x="' + Number(x.toFixed(2)) + '" y="' + Number(y.toFixed(2)) + '" text-anchor="' + anchor + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + s + '</text>'
export const dot = (x, y, cls = 'study-dot', r = 4) => '<circle class="' + cls + '" cx="' + Number(x.toFixed(2)) + '" cy="' + Number(y.toFixed(2)) + '" r="' + r + '"/>'
export const svg = (w, h, name, body) => '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + escapeText(name) + '">' + body + '</svg>'

// An arrow from p to q in screen units. A zero-length arrow becomes a ringed point so it stays visible.
export function arrow(p, q, cls) {
  const dx = q[0] - p[0], dy = q[1] - p[1], length = Math.hypot(dx, dy)
  if (length < 0.5) return '<circle class="study-zero ' + cls + '" cx="' + p[0] + '" cy="' + p[1] + '" r="6"/>'
  const head = Math.min(11, length * 0.55), wing = head * 0.48, ux = dx / length, uy = dy / length
  const back = [q[0] - head * ux, q[1] - head * uy]
  const tip = [q, [back[0] - wing * uy, back[1] + wing * ux], [back[0] + wing * uy, back[1] - wing * ux]]
  return line(p[0], p[1], back[0], back[1], 'study-arrow ' + cls) +
    '<polygon class="study-head ' + cls + '" points="' + tip.map(t => t.map(v => Number(v.toFixed(2))).join(',')).join(' ') + '"/>'
}

const flat = controls => controls.flatMap(c => c.type === 'group' ? flat(c.controls) : [c])
export const controlList = figure => flat(figure.controls)

function control(c) {
  if (c.type === 'group') return '<fieldset class="study-group"><legend>' + escapeText(c.legend) + '</legend>' + c.controls.map(control).join('') + '</fieldset>'
  if (c.type === 'select') return '<label>' + escapeText(c.name) + '<select data-key="' + escapeText(c.key) + '">' +
    c.options.map((s, i) => '<option value="' + i + '"' + (i === (c.value ?? 0) ? ' selected' : '') + '>' + escapeText(s) + '</option>').join('') + '</select></label>'
  return '<label>' + escapeText(c.name) + ' <span class="study-value" data-value="' + escapeText(c.key) + '" aria-hidden="true">' + number(c.value) + '</span><input type="range" data-key="' + escapeText(c.key) +
    '" min="' + c.min + '" max="' + c.max + '" step="' + (c.step ?? 1) + '" value="' + c.value + '"></label>'
}

export function initialValues(figure) {
  return Object.fromEntries(controlList(figure).map(c => [c.key, c.value ?? 0]))
}

function predictMarkup(id, predict, format, followUp) {
  if (!predict) return ''
  if (predict.kind === 'choice') {
    const name = 'study-predict-' + escapeText(id)
    const legend = predict.prompt ? format(predict.prompt) : 'Your prediction'
    return '<div class="study-predict study-predict-choice"><fieldset class="study-group study-predict-options"><legend>' + legend + '</legend>' +
      predict.options.map((opt, i) => '<label class="study-choice"><input type="radio" name="' + name + '" value="' + i + '" data-predict-choice required> <span>' + format(opt) + '</span></label>').join('') +
      '</fieldset>' + (followUp ? '<span data-first-guess hidden></span>' : '') +
      '<button type="button" data-reveal>' + escapeText(predict.button) + '</button></div>'
  }
  return '<div class="study-predict"><fieldset class="study-group"><legend>Your prediction</legend>' +
    predict.fields.map(p => '<label>' + escapeText(p.name) + '<input type="number" inputmode="numeric" data-predict="' + escapeText(p.key) + '" min="' + p.min + '" max="' + p.max + '" step="1" required></label>').join('') +
    '</fieldset><button type="button" data-reveal>' + escapeText(predict.button) + '</button></div>'
}

export function figureMarkup(id, f, format = escapeText) {
  const presets = f.presets?.length ? '<div class="study-presets" role="group" aria-label="Presets">' +
    f.presets.map((p, i) => '<button type="button" data-preset="' + i + '">' + escapeText(p.label) + '</button>').join('') +
    '</div>' : ''
  const controls = presets + '<div class="study-controls">' + f.controls.map(control).join('') + '</div>'
  const prediction = predictMarkup(id, f.predict, format, f.followUp)
  const inputs = f.predict?.explore
    ? prediction + '<div data-explore hidden>' + controls + '</div>'
    : controls + prediction
  const questionId = 'study-question-' + escapeText(id)
  const followUp = f.followUp ? '<div class="study-follow-up" hidden><span id="' + questionId +
    '"></span><button type="button" aria-describedby="' + questionId + '"></button></div>' : ''
  return '<section class="study-figure" data-study-figure="' + escapeText(id) + '" aria-label="' + escapeText(f.title) + '"><h3>' + escapeText(f.title) + '</h3><p>' + format(f.prompt) +
    '</p><div class="study-inputs">' + inputs +
    '</div><div data-study-plot></div><p class="study-readout" role="status"></p><div data-study-detail></div>' + followUp + '<p class="small muted">' + format(f.key) + '</p></section>'
}

export function bindFigure(panel, f) {
  const inputs = [...panel.querySelectorAll('[data-key]')]
  const guesses = [...panel.querySelectorAll('[data-predict]')]
  const choices = [...panel.querySelectorAll('[data-predict-choice]')]
  const presetButtons = [...panel.querySelectorAll('[data-preset]')]
  let revealed = false
  const followUp = f.followUp && panel.querySelector('.study-follow-up')
  const reveal = panel.querySelector('[data-reveal]')
  const options = followUp && panel.querySelector('.study-predict-options')
  const summary = followUp && panel.querySelector('[data-first-guess]')
  let reference = null
  let suggestion
  const explore = f.predict?.explore && panel.querySelector('[data-explore]')
  const read = () => Object.fromEntries(inputs.map(input => [input.dataset.key, Number(input.value)]))
  const predictionValue = () => {
    if (f.predict?.kind === 'choice') {
      const chosen = choices.find(choice => choice.checked)
      return chosen ? Number(chosen.value) : null
    }
    return guesses.map(g => g.value === '' ? null : Number(g.value))
  }
  const draw = () => {
    if (explore) {
      explore.hidden = !revealed
      if (!revealed) {
        const start = initialValues(f)
        for (const input of inputs) input.value = String(start[input.dataset.key])
      }
    }
    const values = read()
    const prediction = predictionValue()
    if (f.predict && !revealed) reference = null
    const state = { ...values, values, revealed, prediction, reference }
    const { plot, result, detail } = f.draw(state)
    if (followUp) {
      if (options) {
        options.hidden = revealed
        summary.hidden = !revealed
        summary.textContent = revealed ? 'First prediction · “' + f.predict.options[prediction] + '”' : ''
        reveal.textContent = revealed ? 'Predict again' : f.predict.button
      }
      // Keep the question tied to the experiment that was accepted, even during further exploration.
      if (!reference) suggestion = (!f.predict || revealed) ? f.followUp(state) : null
      followUp.hidden = !suggestion
      followUp.querySelector('span').textContent = (reference ? suggestion.reflect : suggestion?.question) ?? ''
      followUp.querySelector('button').textContent = reference ? 'Restore first case' : suggestion?.label ?? ''
    }
    for (const shown of panel.querySelectorAll('[data-value]')) shown.textContent = number(values[shown.dataset.value])
    panel.querySelector('[data-study-plot]').innerHTML = plot
    panel.querySelector('.study-readout').textContent = result
    const notes = panel.querySelector('[data-study-detail]')
    // Keep the companion explanation open while its linked readings change.
    const open = notes.querySelector?.('details')?.open
    notes.innerHTML = detail ?? ''
    const updated = notes.querySelector?.('details')
    if (open && updated) updated.open = true
  }
  for (const input of inputs) input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', () => {
    if (f.change) {
      const next = f.change(input.dataset.key, read())
      for (const other of inputs) if (other !== input && Object.hasOwn(next, other.dataset.key) && String(next[other.dataset.key]) !== other.value) other.value = String(next[other.dataset.key])
    }
    if (!explore) {
      if (options) for (const choice of choices) choice.checked = false
      revealed = false
    }
    draw()
  })
  for (const guess of guesses) guess.addEventListener('input', () => { revealed = false; draw() })
  for (const choice of choices) choice.addEventListener('change', () => { revealed = false; draw() })
  function applyValues(values) {
    const entries = Object.entries(values)
    for (const [key, value] of entries) {
      const target = inputs.find(input => input.dataset.key === key)
      if (target) target.value = String(value)
    }
    if (f.change) {
      for (const [key] of entries) {
        const next = f.change(key, read())
        if (!next) continue
        for (const other of inputs) if (Object.hasOwn(next, other.dataset.key) && String(next[other.dataset.key]) !== other.value) other.value = String(next[other.dataset.key])
      }
    }
  }
  followUp?.querySelector('button').addEventListener('click', () => {
    if (reference) {
      applyValues(reference)
      reference = null
    } else if (suggestion) {
      reference = read()
      applyValues(suggestion.values)
    }
    draw()
  })
  for (const button of presetButtons) button.addEventListener('click', () => {
    const preset = f.presets?.[Number(button.dataset.preset)]
    if (!preset) return
    applyValues(preset.values ?? {})
    if (!explore) revealed = false
    draw()
  })
  for (const guess of guesses) guess.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return
    event.preventDefault()
    reveal?.click()
  })
  reveal?.addEventListener('click', () => {
    if (options && revealed) {
      for (const choice of choices) choice.checked = false
      revealed = false
      draw()
      choices[0].focus()
      return
    }
    if (f.predict?.kind === 'choice') {
      if (choices.length && !choices[0].reportValidity()) return
    } else {
      for (const guess of guesses) if (!guess.reportValidity()) return
    }
    revealed = true
    draw()
  })
  draw()
}
