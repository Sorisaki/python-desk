// Guided investigations only. The prediction is frozen before the apparatus can
// change. The original run stays visible alongside a second, adjustable run.
import { area, arrow, dot, esc, fmt, plot, poly, seg, signed, svg, text, ticks } from './physics-stage.mjs'
import { components } from './physics-stages-forces.mjs'
import { sampleModel } from './physics-stages-motion.mjs'

const label = (x, y, value, q = 'neutral', anchor = 'middle') => text(x, y, value, { anchor, q, cls: 'st-halo' })
const guide = (...points) => seg(...points, 'st-guide')
const W = 340

function instrument(force) {
  const vector = force ? [6, -8] : [3, 4]
  const unit = force ? 'N' : 'm', q = force ? 'force' : 'position'
  const tolerance = force ? 0.05 : 0.025
  return {
    title: force ? 'Zero the load cell' : 'Turn the surveyor’s ruler',
    brief: force ? 'A cable pulls 6 N east and 8 N south. A load cell reads the signed pull along its arrow. What will it register with the arrow pointing north?' :
      'A marker lies 3 m east and 4 m north of the tripod. Your ruler points north. What is the signed coordinate of the marker along the ruler?',
    unit, start: 90, range: [0, 180, 1], control: 'Axis angle from east', suffix: '°',
    worked: force ? 'North is positive on this axis. The southward pull reads −8 N. The 6 N eastward component is perpendicular to the sensor.' :
      'North is the new positive direction. Only the 4 m northward step contributes. The 5 m straight-line distance is the length of the whole arrow.',
    task: `Rotate the axis until the reading is within ${tolerance} ${unit} of zero. The vector stays fixed as the axis turns.`,
    report: 'Compare two angles. Which component changed sign? Use both components to check the length of the fixed vector.',
    columns: ['Axis', 'Along (' + unit + ')', 'Across (' + unit + ')'],
    question: force ? 'The load cell now reads nearly zero. Is the cable slack?' : 'The ruler now reads nearly zero. What would a second ruler at right angles measure in magnitude?',
    choices: force ? ['Yes, the tension vanishes.', 'No, the pull is across the axis.'] : ['About 5 m', 'About 0 m'],
    correct: force ? 1 : 0,
    explain: force ? 'The cable still pulls with √(6² + 8²) = 10 N. One sensor can miss a force. A second, perpendicular sensor would detect it.' :
      'The squared readings add to 3² + 4² = 25 m². When one component vanishes, the other carries the full length.',
    model(angle, show) {
      const [value, cross] = components(vector, angle)
      const scale = 72 / Math.hypot(...vector), a = angle * Math.PI / 180
      const point = (r, t = a) => [114 + r * Math.cos(t), 110 - r * Math.sin(t)]
      const tip = [114 + vector[0] * scale, 110 - vector[1] * scale]
      const foot = point(scale * value)
      const body = '<circle cx="114" cy="110" r="84" class="st-grid" fill="none"/>' +
        ticks(0, 355, 5).map(d => seg(...point(d % 30 ? 80 : 75, d * Math.PI / 180), ...point(84, d * Math.PI / 180), 'st-axis')).join('') +
        label(114, 17, 'N') + label(210, 114, 'E') + label(114, 211, 'S') + label(17, 114, 'W') +
        guide(...point(-86), ...point(86)) + arrow(114, 110, ...point(88), 'acceleration') +
        (show ? guide(...tip, ...foot) + seg(114, 110, ...foot, 'lab-shadow') : '') +
        arrow(114, 110, ...tip, q) + dot(114, 110, 'st-ball', 3) +
        (show ? dot(...foot, 'st-open q-acceleration', 5) : '') +
        label(278, 65, force ? 'Cable pull' : 'Offset', q) + label(278, 86, `(${vector.map(v => fmt(v)).join(', ')}) ${unit}`, q) +
        label(278, 134, force ? 'Sensor axis' : 'Ruler axis', 'acceleration') + label(278, 155, angle + '°', 'acceleration')
      const caption = `Axis ${angle}° anticlockwise from east. Fixed vector (${vector.join(', ')}) ${unit}.`
      return { value, row: [angle + '°', signed(value, 3), signed(cross, 3)], hit: Math.abs(value) <= tolerance, svg: svg(W, 220, caption, body),
        reading: `Along axis ${signed(value, 3)} ${unit} · Across ${signed(cross, 3)} ${unit}`,
        detail: `${vector[0]} cos ${angle}° ${force ? '− 8' : '+ 4'} sin ${angle}° = ${fmt(value, 3)}` }
    }
  }
}

// For x = t³ in SI units the centred slope at 1 is 3 + h².
// The two independent bounds add in the worst case before division by 2h.
const camera = {
  title: 'Choose a camera interval',
  brief: 'A calibration cart follows x = t³ in SI units. At 0.5 s and 1.5 s its nominal positions are 0.125 m and 3.375 m. Estimate velocity at 1 s using the slope between those frames.',
  unit: 'm/s', start: 0.5, range: [0.1, 1, 0.1], control: 'Time on either side of 1 s', suffix: ' s',
  worked: 'The secant gives (3.375 − 0.125) ÷ 1 = 3.25 m/s. Differentiating the calibration curve gives 3 m/s at 1 s. Even perfect frames would miss by 0.25 m/s.',
  task: 'Each frame can be off by 0.016 m. Find a half-gap h that keeps the worst possible error at or below 0.125 m/s. The shorter the gap, the closer the secant is to the tangent. But how much can you trust the two positions?',
  method: 'In SI units, the slope is [(1 + h)³ − (1 − h)³] ÷ (2h). Expand the cubes to get 3 + h². The extra h² is the curve’s contribution. If one position reads high and the other low, the difference can be off by 0.032 m. Divide by 2h and add this to the curve error for a worst-case bound.',
  report: 'Recommend a frame spacing to a colleague. Compare the error bound for your choice with one wider and one narrower gap.',
  columns: ['h (s)', 'Slope (m/s)', 'Max error (m/s)'],
  question: 'Why does the shortest gap fail this calibration?',
  choices: ['The cart accelerates more at short gaps.', 'The same position error is divided by less time.'],
  correct: 1, explain: 'At h = 0.1 s, the camera alone can contribute 0.032 ÷ 0.2 = 0.16 m/s. A smaller gap helps with curvature but amplifies measurement error.',
  model(h, show) {
    const a = 1 - h, b = 1 + h, value = (b ** 3 - a ** 3) / (2 * h)
    const bias = value - 3, noise = 0.016 / h, error = bias + noise
    const { frame, X, Y } = plot({ w: W, h: 210, x: [0, 2], y: [0, 8], xTicks: ticks(0, 2, 0.5), yTicks: ticks(0, 8, 2), xLabel: 't (s)', yLabel: 'x (m)', left: 32, top: 28 })
    const point = t => [X(t), Y(t ** 3)]
    const body = frame + poly(ticks(0, 2, 0.025).map(point), 'st-line q-position') +
      (show ? seg(X(2 / 3), Y(0), X(2), Y(4), 'lab-tangent') + label(95, 70, 'Tangent', 'acceleration') : '') +
      label(95, 48, 'Secant', 'velocity') + seg(...point(a), ...point(b), 'st-line q-velocity') +
      [a, b].map(t => guide(...point(t), X(t), Y(0)) + dot(...point(t), 'st-open q-velocity')).join('')
    const caption = `Frames at ${fmt(a)} and ${fmt(b)} s. Positions ${fmt(a ** 3, 3)} and ${fmt(b ** 3, 3)} m.`
    return { value, row: [fmt(h), fmt(value, 3), fmt(error, 3)], hit: error <= 0.125, svg: svg(W, 210, caption, body),
      reading: `Worst error ${fmt(error, 3)} m/s · Slope ${fmt(value, 3)} m/s`,
      detail: `Curvature ${fmt(bias, 3)} + camera ${fmt(noise, 3)} m/s. ${caption}` }
  }
}

function pulse(impulse) {
  const unit = impulse ? 'N·s' : 'm', q = impulse ? 'force' : 'velocity'
  const peak = impulse ? 3 : 4, depth = impulse ? 4 : 2
  return {
    title: impulse ? 'Stop a drifting cart' : 'Bring the rover home',
    brief: impulse ? 'A 2 kg cart starts at rest. Its net force rises from zero to +3 N and back in 2 s. A second triangle reaches −4 N and lasts 2 s. What total impulse does the cart receive?' :
      'A rover speeds up from rest to +4 m/s and slows to rest in 2 s. It then reverses in a triangular pulse reaching −2 m/s over a total of 2 s. Find its signed displacement.',
    unit, start: 2, range: [0.5, 5, 0.5], control: 'Duration of negative pulse', suffix: ' s',
    worked: impulse ? 'The signed triangles give +3 and −4 N·s. The net impulse is −1 N·s, so the cart finishes moving backwards at 0.5 m/s.' :
      'Each triangle contributes half its width times its signed height. The rover travels 4 m out and 2 m back, ending 2 m ahead.',
    task: impulse ? 'Adjust the second pulse so the cart finishes at rest. Keep both peak forces fixed.' :
      'Keep the same peak speeds. Adjust the return time until the rover finishes at its starting point.',
    report: impulse ? 'Use two trials to explain how a longer braking pulse can reverse the cart. Include the final velocity for each trial.' :
      'Compare a short return with a long one. Report both distance and displacement. What would a position sensor miss if you only read it at the end?',
    columns: impulse ? ['Brake (s)', 'Impulse (N·s)', 'Final v (m/s)'] : ['Return (s)', 'Shift (m)', 'Distance (m)'],
    question: impulse ? 'At the end of this balanced pair of pulses, where is the cart?' : 'At the end of this return trip, what distance does the odometer show?',
    choices: impulse ? ['Ahead of the start', 'Back at the start'] : ['0 m', '8 m'],
    correct: impulse ? 0 : 1,
    explain: impulse ? 'Momentum stays positive until the last instant. Zero net impulse restores velocity. You would need zero area under velocity to restore position.' :
      'Both 4 m legs count towards distance. On a force graph the same cancellation would restore momentum instead of position.',
    model(duration, show) {
      const data = [[0, 0], [1, peak], [2, 0], [2 + duration / 2, -depth], [2 + duration, 0]]
      const { displacement: value, distance } = sampleModel(data, 'trap', 2 + duration)
      const { frame, X, Y } = plot({ w: W, h: 205, x: [0, 7], y: [-5, 5], xTicks: ticks(0, 7, 1), yTicks: ticks(-4, 4, 2), xLabel: 't (s)', yLabel: impulse ? 'F (N)' : 'v (m/s)', left: 34, top: 26 })
      const pts = data.map(([t, v]) => [X(t), Y(v)])
      const body = frame + (show ? area(pts.slice(0, 3), 'st-area q-' + q) + area(pts.slice(2), 'st-area-neg q-' + q) : '') +
        poly(pts, 'st-line q-' + q) + pts.map(p => dot(...p, 'st-open q-' + q, 3)).join('') +
        label(X(1), Y(peak) - 9, '+' + peak, q) + label(X(2 + duration / 2), Y(-depth) + 16, '−' + depth, q)
      const caption = `Time in seconds and ${impulse ? 'force in N' : 'velocity in m/s'}. Straight segments through ${data.map(pair => '(' + pair.join(', ') + ')').join(', ')}.`
      return { value, row: [fmt(duration), signed(value), impulse ? signed(value / 2) : fmt(distance)], hit: Math.abs(value) < 1e-8, svg: svg(W, 205, caption, body),
        reading: `${impulse ? 'Impulse' : 'Displacement'} ${signed(value)} ${unit}`,
        detail: `½ × 2 × ${peak} − ½ × ${duration} × ${depth} = ${fmt(value)} ${unit}` }
    }
  }
}

export const labs = {
  'physics-measure': instrument(false),
  'physics-graphs': camera,
  'physics-samples': pulse(false),
  'physics-components': instrument(true),
  'physics-impulse': pulse(true)
}

export function fieldLab(id) {
  if (!Object.hasOwn(labs, id)) return ''
  const lab = labs[id]
  const [min, max, step] = lab.range
  return `<section class="field-lab" data-field-lab="${id}" aria-label="${esc(lab.title)}">
    <header><span>Field notebook</span><span>Unscored</span></header>
    <h3>${esc(lab.title)}</h3>
    <div data-forecast>
      <p>${esc(lab.brief)}</p>
      <form><label>Prediction (${lab.unit}) <input type="text" required maxlength="18" autocomplete="off"></label>
        <button class="primary" type="submit">Test prediction</button></form>
      <p role="alert"></p>
    </div>
    <div data-comparison hidden><p role="status"></p><details><summary>Review first run</summary>
      <p>${esc(lab.brief)}</p><p>${esc(lab.worked)}</p></details>
      <p><strong>Experiment.</strong> ${esc(lab.task)}</p>
      ${lab.method ? `<details><summary>Where does the error bound come from?</summary><p>${esc(lab.method)}</p></details>` : ''}
    </div>
    <div class="stage-panel">${lab.model(lab.start, false).svg}</div>
    <div data-adjust hidden>
      <label>${esc(lab.control)} <output></output>
        <input type="range" min="${min}" max="${max}" step="${step}" value="${lab.start}"></label>
      ${lab.suffix === '°' ? `<div class="lab-fine">
        <button type="button" data-shift="-1" aria-label="Decrease angle by one degree">−1°</button>
        <button type="button" data-shift="1" aria-label="Increase angle by one degree">+1°</button>
      </div>` : ''}
      <div class="lab-result" role="status"></div>
      <button type="button" data-record>Record trial</button>
      <div data-reason hidden><strong>${esc(lab.question)}</strong>
        ${lab.choices.map((choice, i) => `<button type="button" data-answer="${i}">${esc(choice)}</button>`).join('')}
        <p role="status"></p></div>
      <details class="lab-log">
        <summary>Trial log &amp; conclusion</summary>
        <table><caption>Simulated readings</caption>
          <thead><tr>${lab.columns.map(col => `<th scope="col">${esc(col)}</th>`).join('')}</tr></thead>
          <tbody></tbody>
        </table>
        <label>${esc(lab.report)}
          <textarea class="why-answer" rows="4" maxlength="800" placeholder="My evidence…"></textarea>
        </label>
        <small>Keep up to four trials in this tab. Starting over clears your trials and conclusion.</small>
      </details>
      <button type="button" data-reset>Start over</button>
    </div>
  </section>`
}

// Keep a scratch run across a Maths detour in this tab. Never write to the grade store.
export function bindFieldLab(root) {
  const id = root.dataset.fieldLab, lab = labs[id], key = 'mechanics-lab-v1/' + id
  const find = selector => root.querySelector(selector)
  const input = find('input[type=text]'), range = find('input[type=range]')
  const first = lab.model(lab.start, false)
  const comparison = find('[data-comparison]'), reason = find('[data-reason]')
  const log = find('.lab-log'), note = find('textarea'), record = find('[data-record]')
  let prediction = null, answer = null, trials = []
  function validSetting(n) {
    const [min, max, step] = lab.range
    return Number.isFinite(n) && n >= min && n <= max && Math.abs((n - min) / step - Math.round((n - min) / step)) < 1e-8
  }
  function showTrials() {
    find('tbody').innerHTML = trials.map(n => {
      const cells = lab.model(n, true).row.map(v => `<td>${esc(v)}</td>`).join('')
      return `<tr>${cells}</tr>`
    }).join('')
    updateRecordButton()
  }
  function updateRecordButton() {
    const recorded = trials.includes(Number(range.value))
    record.disabled = recorded
    record.textContent = recorded ? 'Trial recorded' : trials.length < 4 ? 'Record trial' : 'Replace oldest trial'
  }
  note.oninput = () => save()
  record.onclick = () => {
    trials = [...trials.slice(-3), Number(range.value)]
    showTrials()
    log.open = true
    log.querySelector('summary').focus()
    save()
  }
  function save() {
    try { sessionStorage.setItem(key, JSON.stringify({ prediction, setting: Number(range.value), answer, trials, note: note.value })) } catch { /* storage optional */ }
  }
  function adjust() {
    const setting = Number(range.value), model = lab.model(setting, true)
    find('.stage-panel').innerHTML = model.svg
    find('output').textContent = setting + lab.suffix
    range.setAttribute('aria-valuetext', setting + lab.suffix)
    const result = find('.lab-result')
    result.classList.toggle('at-target', model.hit)
    result.innerHTML = `<strong>${esc(model.reading)}</strong><span>${esc(model.detail)}</span>
      <span>${model.hit ? 'Target reached. Explain the result below.' : 'Outside the target. Adjust the slider and compare.'}</span>`
    updateRecordButton()
    reason.hidden = !model.hit
    for (const button of reason.querySelectorAll('button')) button.setAttribute('aria-pressed', String(Number(button.dataset.answer) === answer))
    reason.querySelector('p').textContent = answer === null ? '' :
      (answer === lab.correct ? 'Exactly. ' : 'Reconsider. ') + lab.explain
    save()
  }
  function reveal() {
    find('[data-forecast]').hidden = true
    comparison.hidden = find('[data-adjust]').hidden = false
    const match = prediction === Number(first.value.toFixed(8))
    comparison.querySelector('p').textContent = `${match ? 'Matched' : 'Compare'} · You predicted ${prediction} ${lab.unit}. The model gives ${signed(first.value)} ${lab.unit}.`
    comparison.querySelector('details').open = !match
    showTrials()
    adjust()
  }
  find('form').onsubmit = event => {
    event.preventDefault()
    const raw = input.value.trim().replace('−', '-').replace(',', '.')
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)) {
      find('[role=alert]').textContent = 'Enter a signed number without units.'
      input.focus()
      return
    }
    prediction = Number(raw)
    trials = [lab.start]
    reveal()
    range.focus()
  }
  function changeSetting() {
    answer = null
    adjust()
  }
  range.oninput = changeSetting
  for (const button of root.querySelectorAll('[data-shift]')) button.onclick = () => {
    range.value = Number(range.value) + Number(button.dataset.shift)
    changeSetting()
  }
  for (const button of reason.querySelectorAll('button')) button.onclick = () => {
    answer = Number(button.dataset.answer)
    adjust()
  }
  find('[data-reset]').onclick = () => {
    prediction = answer = null
    range.value = lab.start
    input.value = note.value = ''
    trials = []
    log.open = false
    find('[role=alert]').textContent = ''
    comparison.hidden = find('[data-adjust]').hidden = true
    for (const details of comparison.querySelectorAll('details')) details.open = false
    find('[data-forecast]').hidden = false
    find('.stage-panel').innerHTML = first.svg
    save()
    input.focus()
  }
  try {
    const state = JSON.parse(sessionStorage.getItem(key))
    if (Number.isFinite(state?.prediction) && validSetting(state.setting)) {
      trials = Array.isArray(state.trials) ? state.trials.filter(validSetting).slice(-4) : [lab.start]
      note.value = typeof state.note === 'string' ? state.note.slice(0, 800) : ''
      log.open = trials.length > 1 || !!note.value
      prediction = state.prediction
      range.value = state.setting
      answer = [0, 1].includes(state.answer) ? state.answer : null
      reveal()
    }
  } catch { /* An unavailable or invalid scratch record starts a fresh run. */ }
}
