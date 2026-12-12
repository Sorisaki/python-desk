// Short, unscored mathematical investigations. A prediction always refers to
// the original setup. After feedback the same graph can test other cases.
import { area, dot, esc, fmt, mml, poly, seg, svg, text, ticks } from './physics-stage.mjs'
import { equationLine } from './math-typeset.mjs'

const label = (x, y, value, q, anchor = 'middle') =>
  text(x, y, value, { q, anchor, cls: 'st-halo' })
const line = (points, q, dashed = false) => poly(points, 'st-line q-' + q + (dashed ? ' st-dashed' : ''))
const mark = (x, y, q) => dot(x, y, 'st-open q-' + q, 4)
const caption = (height, title, body, reading) =>
  '<figure class="stage-panel">' + svg(380, height, title, body) + '<figcaption>' + esc(reading) + '</figcaption></figure>'

// A common time axis. The styles of a line and its legend match even without colour.
function graph({ end, times, values, unit, first, second }) {
  const X = t => 44 + t / end * 312
  const Y = v => 176 - (v - values[0]) * 130 / (values.at(-1) - values[0])
  let body = ''
  for (const [i, [name, q]] of [first, second].entries()) {
    const x = 46 + i * 157
    body += line([[x, 20], [x + 27, 20]], q, i === 1) + label(x + 35, 25, name, q, 'start')
  }
  for (const y of values) body += seg(44, Y(y), 356, Y(y), y === 0 ? 'st-axis' : 'st-grid') +
    label(36, Y(y) + 4, fmt(y, 3), null, 'end')
  for (const t of times) body += seg(X(t), 46, X(t), 176, 'st-grid') + label(X(t), 196, fmt(t))
  body += label(18, 29, unit) + label(372, 196, 's')
  const trace = (f, q, dashed = false) => line(ticks(0, 120, 1).map(i => [X(i * end / 120), Y(f(i * end / 120))]), q, dashed)
  return { body, X, Y, trace }
}

// Per turn, Wb. The two straight segments meet at 0.10 s.
export function fluxAt(t) {
  return t <= 0.1 ? 0.02 * t : 0.01 * (0.3 - t)
}
export const meanEmf = (a, b) => -50 * (fluxAt(b) - fluxAt(a)) / (b - a)

function fluxGraph([a, b]) {
  const X = t => 57 + 990 * t, Y = t => 99 - 30000 * fluxAt(t)
  const voltage = meanEmf(a, b)
  let body = area([[X(a), 28], [X(b), 28], [X(b), 200], [X(a), 200]], 'st-area q-position') +
    label(57, 18, 'Flux per turn (mWb)', 'bfield', 'start') +
    label(57, 124, 'Induced emf (V)', 'voltage', 'start') +
    seg(54, 99, 359, 99, 'st-axis') + seg(54, 159, 359, 159, 'st-axis') +
    seg(X(0.1), 29, X(0.1), 202, 'st-guide') +
    line([0, 0.1, 0.3].map(t => [X(t), Y(t)]), 'bfield') +
    line([[X(a), Y(a)], [X(b), Y(b)]], 'neutral', true) +
    mark(X(a), Y(a), 'neutral') + mark(X(b), Y(b), 'neutral') +
    label(33, 44, '2') + label(33, 103, '0') + label(33, 163, '0') +
    line([[X(0), 193], [X(0.1), 193]], 'voltage') + line([[X(0.1), 142], [X(0.3), 142]], 'voltage') +
    label(30, 197, '−1') + label(30, 146, '+0.5') +
    line([[X(a), 159 - voltage * 34], [X(b), 159 - voltage * 34]], 'neutral', true)
  for (const t of [0, 0.1, 0.2, 0.3]) body += label(X(t), 220, fmt(t) + ' s')
  return caption(232, 'Flux rises to 2 mWb then falls. Voltage jumps from −1 to +0.5 V.',
    body, 'Dashed lines join the flux samples and mark the mean emf. In this window the change is ' +
      fmt(1000 * (fluxAt(b) - fluxAt(a))) + ' mWb per turn. The mean is ' + fmt(voltage) + ' V.')
}

// Time measured in seconds, RC = 1 s, V in volts. Euler samples lie on its grid only.
export const charged = t => -9 * Math.expm1(-t)
export const eulerVoltage = (h, n) => 9 * (1 - (1 - h) ** n)
function chargeGraph(h) {
  const factor = 1 - h
  const { body, X, Y, trace } = graph({ end: 5, times: [0, 1, 2, 3, 4, 5], unit: 'V',
    values: [-12, -6, 0, 9, 18, 24], first: ['Exact', 'voltage'], second: ['Euler samples', 'force'] })
  const points = ticks(0, Math.floor(5 / h), 1).map(i => [X(h * i), Y(eulerVoltage(h, i))])
  const note = h < 1 ? 'The gap shrinks without reversing.' : h === 1 ? 'Euler lands on 9 V too soon.' :
    h < 2 ? 'The voltage alternates around 9 V with smaller swings.' : h === 2 ?
      'The samples bounce forever between 0 and 18 V.' : 'The samples alternate and move farther from equilibrium.'
  return caption(210, 'Exact charging approaches 9 V. Dashed segments connect numerical steps.',
    body + seg(44, Y(9), 356, Y(9), 'st-guide') + trace(charged, 'voltage') +
      line(points, 'force', true) + points.map(([x, y]) => mark(x, y, 'force')).join(''),
    'After ' + fmt(h) + ' s the exact voltage is ' + fmt(charged(h), 3) + ' V. Euler gives ' + fmt(9 * h) +
      ' V. Each step multiplies the numerical gap by ' + fmt(factor) + '. ' + note)
}

// Identical capacitors with a resistor between the nodes. leak = 1 adds
// a matching resistor to ground at EACH node. Here 1/(RC) = 1 per second.
export function pairAt(t, leak, left = 6, right = 0) {
  const mean = (left + right) / 2 * Math.exp(-leak * t)
  const half = (left - right) / 2 * Math.exp(-(2 + leak) * t)
  return { mean, half, a: mean + half, b: mean - half }
}
// Same clock drives the circuit readings, mode coordinates and plot cursor.
function circuit(leak, { a, b }) {
  const wire = points => poly(points, 'math-wire')
  let body = label(190, 18, '10 kΩ') + wire([[86, 37], [150, 37], [157, 30], [168, 44], [179, 30],
    [190, 44], [201, 30], [212, 44], [223, 30], [230, 37], [294, 37]]) +
    wire([[86, 101], [294, 101]]) + wire([[190, 101], [190, 110]]) +
    wire([[176, 110], [204, 110]]) + wire([[181, 115], [199, 115]]) + wire([[186, 120], [194, 120]]) +
    label(190, 77, fmt((a - b) / 10, 3) + ' mA →', 'current')
  for (const [x, name, value, q, side] of [[86, 'A', a, 'efield', -1], [294, 'B', b, 'force', 1]]) {
    body += label(x, 20, name + ' = ' + fmt(value) + ' V', q) + dot(x, 37, 'st-fill q-' + q, 3) +
      wire([[x, 37], [x, 62]]) + wire([[x - 16, 62], [x + 16, 62]]) +
      wire([[x - 16, 71], [x + 16, 71]]) + wire([[x, 71], [x, 101]])
    if (leak) {
      const u = x + side * 55
      body += wire([[x, 37], [u, 37], [u, 49], [u - 6, 54], [u + 6, 60], [u - 6, 66],
        [u + 6, 72], [u - 6, 78], [u, 83], [u, 101], [x, 101]]) + label(u, 121, '10 kΩ')
    }
  }
  return '<div class="stage-panel math-circuit">' + svg(380, 127,
    'Identical capacitors joined by a resistor. Current from A to B is ' + fmt((a - b) / 10, 3) +
    ' mA. ' + (leak ? 'Each node also has a resistor to ground.' : 'No current flows to ground through a resistor.'), body) + '</div>'
}

function rateMatrix(leak, modes) {
  const matrix = modes ? [[-leak, 0], [0, -2 - leak]] : [[-1 - leak, 1], [1, -1 - leak]]
  const names = modes ? ['m', 'd'] : ['A', 'B']
  const column = prime => mml.col(names.map(name => mml.v(name + prime)))
  return mml.math(mml.v('τ') + column('′') + mml.o('=') +
    mml.matrix(matrix.map(row => row.map(n => mml.n(n)))) + column(''))
}

function pairGraph([leak, modes], time = 1) {
  const [one, two] = modes ? ['mean', 'half'] : ['a', 'b']
  const { body, X, Y, trace } = graph({ end: 2, times: [0, 0.5, 1, 1.5, 2], unit: 'V', values: [0, 1.5, 3, 4.5, 6],
    first: [modes ? 'Mean' : 'Node A', 'efield'], second: [modes ? 'Half difference' : 'Node B', 'force'] })
  const v = pairAt(time, leak)
  return circuit(leak, v) + rateMatrix(leak, modes) + caption(210, modes ? 'The mean voltage and half difference evolve independently.' : 'Node A starts at 6 V and node B starts at 0 V.',
    body + seg(X(time), 46, X(time), 176, 'st-guide') + trace(t => pairAt(t, leak)[one], 'efield') +
      trace(t => pairAt(t, leak)[two], 'force', true) + mark(X(time), Y(v[one]), 'efield') + mark(X(time), Y(v[two]), 'force'),
    'At ' + fmt(time) + ' s the mean is ' + fmt(v.mean) + ' V and the half difference is ' + fmt(v.half) + ' V. Adding gives A = ' +
      fmt(v.a) + ' V. Subtracting gives B = ' + fmt(v.b) + ' V. ' +
      (leak ? 'Both eventually reach zero through the ground resistors.' : 'The sum stays 6 V even while energy dissipates.'))
}

// Centimetres and seconds. A repeated root −5 / s at m = 2 kg, k = 50 N/m.
export const criticalPosition = (t, v) => (1 + (v + 5) * t) * Math.exp(-5 * t)
function dampingGraph(v) {
  const { body, X, Y, trace } = graph({ end: 1.2, times: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], unit: 'cm',
    values: [-0.5, 0, 0.5, 1], first: ['Chosen start', 'position'], second: ['From rest', 'neutral'] })
  const crossing = v < -5 ? -1 / (v + 5) : null
  const status = crossing === null ? 'The displacement stays positive for all finite times.' :
    'The mass crosses once at ' + fmt(crossing, 3) + ' s and approaches zero from below.'
  return caption(210, 'Displacement from equilibrium for the chosen start and release from rest.',
    body + trace(t => criticalPosition(t, 0), 'neutral', true) + trace(t => criticalPosition(t, v), 'position') +
    (crossing === null ? '' : mark(X(crossing), Y(0), 'force')),
    'The linear factor is ' + (v === -5 ? '1' : '1 ' + (v < -5 ? '− ' : '+ ') + Math.abs(v + 5) + 't') +
    ' with t in seconds. ' + status + (v === 0 ? ' The two traces coincide.' : ''))
}

const coil = {
  setup: 'A 50-turn coil has outward flux per turn rising linearly from zero to 2 mWb in 0.10 s, then falling linearly to zero at 0.30 s. Take counterclockwise as positive.',
  ask: 'A meter averages from 0.05 to 0.15 s, centred on the peak. What does it read?',
  choices: [
    ['0 V', 'A centred window gives zero only if its endpoint fluxes agree. The exit is gentler than the entry.'],
    ['−0.25 V', 'The equal halves of the window have different slopes. Their induced voltages average to −0.25 V.'],
    ['+0.50 V', 'That is the reading on the falling segment alone. Include the last half of the rise as well.']
  ],
  correct: 1, control: 'Averaging window', draw: fluxGraph,
  options: [['Across peak · 0.05–0.15 s', [0.05, 0.15]], ['Narrower · 0.08–0.12 s', [0.08, 0.12]],
    ['From left · 0.05–0.10 s', [0.05, 0.1]], ['From right · 0.10–0.15 s', [0.1, 0.15]], ['Whole trip · 0–0.30 s', [0, 0.3]]],
  steps: [
    ['Measure a secant', 'The endpoint readings are 1 and 1.5 mWb. The slope is 0.0005 Wb divided by 0.10 s. Multiplying by −50 gives −0.25 V.', 'ℰ_avg = −N ΔΦ/Δt'],
    ['Test both sides', 'Narrowing a centred window leaves its average unchanged. Now compare the two one-sided windows. At the ideal corner the left and right rates disagree, so there is no instantaneous derivative. A real rounded peak would need a different model.'],
    ['Integrate back', 'The areas are (−1 V)(0.10 s) and (+0.5 V)(0.20 s). Their sum vanishes, as the flux returns to its starting value. In a purely resistive circuit heating depends on the square of voltage, so both pulses heat the resistor.']
  ],
  transfer: ['Keep the slopes but add 4 mWb to the entire trace. Which readings change?', 'All flux readings rise by the offset. Every difference, every secant and the induced voltages stay fixed.']
}

const rc = {
  setup: 'A 9 V source charges an empty 100 μF capacitor through 10 kΩ. The time constant τ = RC is 1 s. A computer estimates the first step by holding the initial rate for 1.5 s.',
  ask: 'The computer reports 13.5 V. What would an ideal voltmeter on the capacitor show?',
  choices: [
    ['Below 9 V', 'The current decreases during the step. The initial slope overestimates the rise.'],
    ['Exactly 9 V', 'Reaching 9 V in finite time would require the remaining gap to vanish. The exponential stays positive.'],
    ['13.5 V', 'That uses the initial 9 V/s for the whole step. As soon as charge accumulates, less voltage drives the current.']
  ],
  correct: 0, control: 'Euler step h', draw: chargeGraph,
  options: [1.5, 0.25, 0.5, 1, 2, 2.5].map(h => [h + ' s', h]),
  steps: [
    ['Write a balance', 'The resistor current (9 − V)/R charges the capacitor at C dV/dt. Equating them gives dV/dt = (9 − V)/τ. The units are volts per second.'],
    ['Solve for the missing voltage', 'Set g = 9 − V. Then g′ = −g/τ. For a nonzero starting gap integrate g′/g from 0 to t to obtain ln|g(t)/g(0)| = −t/τ. Here g₀ = 9 V, so V(t) = 9(1 − exp(−t/τ)) in volts. Its derivative is g/τ as required. Starting at equilibrium instead gives the constant solution g = 0.', 'g(t) = g₀ e^(−t/τ)'],
    ['Check a numerical step', 'Euler subtracts h g/τ from the current gap. Its multiplier 1 − h/τ goes negative for h > τ. The numerical gap shrinks in magnitude only for 0 < h < 2τ. Try 2 s and 2.5 s to find the boundary.']
  ],
  transfer: ['Start at 12 V on the same 9 V supply. Will the capacitor pass below 9 V?', 'The starting gap is −3 V. Multiplying by a positive exponential keeps it negative, so V approaches 9 V from above.']
}

const pair = {
  setup: 'Two 100 μF capacitors share a grounded lower plate. Their upper nodes A and B start at 6 V and 0 V. Connect the upper nodes through a 10 kΩ resistor. At first there is no other conducting path. In the second experiment each node gets a 10 kΩ path to ground.',
  ask: 'With the pair isolated, what voltages do A and B approach?',
  choices: [
    ['Both 0 V', 'The resistor dissipates energy, but charge has no path out of the pair of upper plates.'],
    ['A stays at 6 V', 'The initial voltage difference drives a current from A to B, so A cannot stay fixed.'],
    ['Both 3 V', 'Equal final voltages stop the current. Equal capacitances and conserved total upper-plate charge fix the value at 3 V.']
  ],
  correct: 2, clock: true, control: 'Choose coordinates and connections', draw: pairGraph,
  options: [['Isolated · node voltages', [0, false]], ['Isolated · modes', [0, true]],
    ['With ground paths · nodes', [1, false]], ['With ground paths · modes', [1, true]]],
  steps: [
    ['Build the matrix from the current', 'The bridge current is (A − B)/R. Node A loses exactly what B gains. With τ = RC = 1 s the equations are τA′ = −A + B and τB′ = A − B. Read the two rows as (−1, 1) and (1, −1).'],
    ['Find directions the matrix preserves', 'An equal pair (1, 1) maps to zero. An opposite pair (1, −1) maps to −2 times itself. Write (A, B) = m(1, 1) + d(1, −1). Each eigenvector has squared length 2, so dividing each dot product by 2 gives m = (A + B)/2 and d = (A − B)/2. Adding and subtracting the equations gives m′ = 0 and d′ = −2d/τ.', 'd(t) = d₀ e^(−2t/τ)'],
    ['Reconstruct and test', 'Initially m = d = 3 V. Recover A = m + d and B = m − d. Adding a 10 kΩ ground resistor at each node subtracts A and B from the respective right sides. Subtracting the identity leaves the eigenvectors unchanged. The eigenvalues become −1 and −3, so the two decay times are τ and τ/3.']
  ],
  transfer: ['With no ground resistors, replace the capacitor at A with 200 μF. Is 3 V still the limit?', 'The conserved charge is now 200A + 100B in μC with voltages in volts. Equal final voltages give 1200/300 = 4 V. The arithmetic mean worked because the capacitances matched.']
}

const spring = {
  setup: 'Use m = 2 kg, k = 50 N/m and c = 20 kg/s. This is critical damping. Start 1 cm above equilibrium and push down at 10 cm/s. Take upward as positive.',
  ask: 'How many times will the mass pass through equilibrium?',
  choices: [
    ['Never', 'Release from rest would stay on one side. A downward kick can make the linear factor change sign.'],
    ['Once', 'The exponential is always positive, while the linear factor has one positive-time zero.'],
    ['Repeatedly', 'Repeated crossings would need an oscillatory factor. At the repeated root, the second solution is time times an exponential.']
  ],
  correct: 1, control: 'Initial velocity', draw: dampingGraph,
  options: [-10, 0, -5, -6, -15].map(v => [fmt(v) + ' cm/s', v]),
  steps: [
    ['Find the repeated root', 'Divide mx″ = −cx′ − kx by the mass. With t in seconds, x″ + 10x′ + 25x = 0. Trying exp(rt) gives (r + 5)² = 0. A single exponential would tie the initial slope to the initial position.'],
    ['Recover a second solution', 'Let x = u(t) exp(−5t). The product rule gives x′ = (u′ − 5u) exp(−5t) and x″ = (u″ − 10u′ + 25u) exp(−5t). Substitution cancels every term except u″ exp(−5t). Thus u″ = 0 and u = A + Bt.', 'x(t) = (A + Bt)e^(−5t)'],
    ['Use both initial readings', 'In centimetres, x(0) = A = 1 and x′(0) = B − 5A = −10, so B = −5 cm/s. Only 1 − 5t can vanish. The crossing is at 0.20 s. Compare the threshold velocity −5 cm/s with −6 cm/s.']
  ],
  transfer: ['Double the initial displacement to 2 cm and keep the velocity at −10 cm/s. Does the crossing remain?', 'Now B = −10 + 5 × 2 = 0. The motion is a pure exponential, so it stays above equilibrium at every finite time.']
}

export const mathLabs = {
  'physics-faraday-lenz': coil, 'physics-capacitor-time': rc,
  'physics-kirchhoff': pair, 'physics-damped-motion': spring
}

function investigation(id, lab) {
  return `<div data-math-investigation="${esc(id)}">
    <p>${esc(lab.setup)}</p>
    <p><strong>${esc(lab.ask)}</strong></p>
    <fieldset class="math-prediction"><legend>Predict first · unscored</legend>
      ${lab.choices.map(([label], i) => `<button type="button" data-math-guess="${i}">${esc(label)}</button>`).join('')}
    </fieldset>
    <div data-math-solution hidden>
      <p tabindex="-1" class="math-feedback" data-math-feedback></p>
      <label>${esc(lab.control)}
        <select data-math-case>${lab.options.map(([name], i) => `<option value="${i}">${esc(name)}</option>`).join('')}</select>
      </label>
      ${lab.clock ? '<label class="stage-range">Time (s) <input type="range" min="0" max="2" step="0.05" value="1" data-math-time><output>1 s</output></label>' : ''}
      <div data-math-view aria-live="polite" aria-atomic="true"></div>
      <ol class="guide-steps">${lab.steps.map(([heading, body, equation]) =>
        `<li><strong>${esc(heading)}</strong><p>${esc(body)}</p>${equation ? equationLine(equation) : ''}</li>`).join('')}</ol>
      <p class="study-prediction">${esc(lab.transfer[0])}</p>
      <details class="study-disclosure"><summary>Check the new case</summary><p>${esc(lab.transfer[1])}</p></details>
      <button type="button" data-math-retry>Try the original prediction again</button>
    </div>
  </div>`
}

export function mathsPanel(id, path, links, challenge = '') {
  const lab = mathLabs[id]
  return `<details class="study-disclosure physics-math-path" data-math-path="${esc(id)}">
    <summary><span>${lab ? 'Maths lab' : 'Maths'}</span> ${esc(path.title)}</summary>
    <div class="physics-math-body">
      ${lab ? investigation(id, lab) : `<p>${esc(path.prompt)}</p>
        <details class="study-disclosure"><summary>Work through the reasoning</summary><p>${esc(path.reasoning)}</p></details>`}
      ${challenge ? `<p class="book-lesson">${challenge}</p>` : ''}
      <nav aria-label="Related maths"><strong>Review the method</strong><ul>${links.map(a => '<li>' + a + '</li>').join('')}</ul></nav>
    </div>
  </details>`
}

export function bindMathLab(element) {
  const lab = mathLabs[element.dataset.mathInvestigation]
  const field = element.querySelector('fieldset')
  const answer = element.querySelector('[data-math-solution]')
  const feedback = element.querySelector('[data-math-feedback]')
  const select = element.querySelector('[data-math-case]')
  const view = element.querySelector('[data-math-view]')
  const time = element.querySelector('[data-math-time]')
  const draw = () => {
    if (time) element.querySelector('output').textContent = time.value + ' s'
    view.innerHTML = lab.draw(lab.options[select.selectedIndex][1], time?.valueAsNumber)
  }
  if (time) time.oninput = draw
  select.onchange = draw
  for (const button of field.querySelectorAll('button')) button.onclick = () => {
    const choice = Number(button.dataset.mathGuess)
    const [label, reason] = lab.choices[choice]
    const verdict = choice === lab.correct ? 'Correct. ' : 'The result is “' + lab.choices[lab.correct][0] + '”. '
    feedback.textContent = 'You chose “' + label + '”. ' + verdict + reason
    field.hidden = true
    answer.hidden = false
    select.selectedIndex = 0
    if (time) time.value = time.defaultValue
    draw()
    feedback.focus()
  }
  element.querySelector('[data-math-retry]').onclick = () => {
    answer.hidden = true
    answer.querySelector('details').open = false
    field.hidden = false
    field.querySelector('button').focus()
  }
}
