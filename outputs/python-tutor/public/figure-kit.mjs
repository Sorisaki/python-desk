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
//            Changing any control or prediction hides the answer again; draw receives state.revealed.
//   change(key, values) -> values                                      lets a control (e.g. a preset) set others.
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
  if (c.type === 'select') return '<label>' + escapeText(c.name) + '<select data-key="' + c.key + '">' +
    c.options.map((s, i) => '<option value="' + i + '"' + (i === (c.value ?? 0) ? ' selected' : '') + '>' + escapeText(s) + '</option>').join('') + '</select></label>'
  return '<label>' + escapeText(c.name) + ' <span class="study-value" data-value="' + c.key + '" aria-hidden="true">' + number(c.value) + '</span><input type="range" data-key="' + c.key +
    '" min="' + c.min + '" max="' + c.max + '" step="' + (c.step ?? 1) + '" value="' + c.value + '"></label>'
}

export function initialValues(figure) {
  return Object.fromEntries(controlList(figure).map(c => [c.key, c.value ?? 0]))
}

export function figureMarkup(id, f) {
  const predict = f.predict ? '<div class="study-predict"><fieldset class="study-group"><legend>Your prediction</legend>' +
    f.predict.fields.map(p => '<label>' + escapeText(p.name) + '<input type="number" inputmode="numeric" data-predict="' + p.key + '" min="' + p.min + '" max="' + p.max + '" step="1" required></label>').join('') +
    '</fieldset><button type="button" data-reveal>' + escapeText(f.predict.button) + '</button></div>' : ''
  return '<section class="study-figure" data-study-figure="' + id + '" aria-label="' + escapeText(f.title) + '"><h3>' + escapeText(f.title) + '</h3><p>' + escapeText(f.prompt) +
    '</p><div class="study-controls">' + f.controls.map(control).join('') + '</div>' + predict +
    '<div data-study-plot></div><p class="study-readout" role="status"></p><div data-study-detail></div><p class="small muted">' + escapeText(f.key) + '</p></section>'
}

export function bindFigure(panel, f) {
  const inputs = [...panel.querySelectorAll('[data-key]')]
  const guesses = [...panel.querySelectorAll('[data-predict]')]
  let revealed = false
  const read = () => Object.fromEntries(inputs.map(input => [input.dataset.key, Number(input.value)]))
  const draw = () => {
    const values = read()
    const prediction = guesses.map(g => g.value === '' ? null : Number(g.value))
    const { plot, result, detail } = f.draw({ ...values, values, revealed, prediction })
    for (const shown of panel.querySelectorAll('[data-value]')) shown.textContent = number(values[shown.dataset.value])
    panel.querySelector('[data-study-plot]').innerHTML = plot
    panel.querySelector('.study-readout').textContent = result
    panel.querySelector('[data-study-detail]').innerHTML = detail ?? ''
  }
  for (const input of inputs) input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', () => {
    if (f.change) {
      const next = f.change(input.dataset.key, read())
      for (const other of inputs) if (other !== input && String(next[other.dataset.key]) !== other.value) other.value = next[other.dataset.key]
    }
    revealed = false
    draw()
  })
  for (const guess of guesses) guess.addEventListener('input', () => { revealed = false; draw() })
  panel.querySelector('[data-reveal]')?.addEventListener('click', () => {
    for (const guess of guesses) if (!guess.reportValidity()) return
    revealed = true
    draw()
  })
  draw()
}
