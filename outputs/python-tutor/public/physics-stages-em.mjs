// Four experiments on the existing E&M lesson data. Units follow the instrument labels.
// Model checks: openstax-university-physics vol. 2, §§7.4, 10.5, 11.3 and 13.1.
import { area, arrow, dot, fmt, mml as m, plot, poly, seg, signed, svg, text, ticks } from './physics-stage.mjs'
import { electricProbe, intervalSlopes } from './physics-visuals.mjs'

const mid = { anchor: 'middle', cls: 'st-halo' }
const end = { anchor: 'end', cls: 'st-halo' }
const eq = m.o('=')
const panel = (id, label, w, h, description, body) => ({ id, label, svg: svg(w, h, description, body) })
const range = (key, label, min, max, step, unit) => ({ kind: 'range', key, label, min, max, step, unit })
const select = (key, label, options) => ({ kind: 'select', key, label, options })
const level = (label, min, max, step = 1) => ({ label, min, max, step })
const predicting = state => state._step === 1 && !state.revealed
const predict = (title, prompt, levels, verdict) => ({
  title, prompt, levels: () => levels, fixed: true, when: state => state._step === 1,
  // Skipping a prediction is different from predicting zero.
  verdict(state, values) {
    if (state.sketch === null) return verdict(state, null)
    const readings = levels.map((level, i) => level.label + ' ' + signed(values[i], 1))
    return 'Your sketch (dashed) — ' + readings.join(', ') + '. ' + verdict(state, values)
  }
})
const idea = (text, ...words) => ({ text, words })
const cursor = (graph, x, y, q) => graph.cursor(x) + dot(graph.X(x), graph.Y(y), 'st-open q-' + q, 5)
const line = (graph, xs, fn, q) => poly(xs.map(x => [graph.X(x), graph.Y(fn(x))]), 'st-line q-' + q)
const dashed = (x, y) => dot(x, y, 'st-sketch', 7)
// Keep the units above the graph and out of the plotted data at the right edge.
function axes({ xLabel, yLabel, ...config }) {
  return plot({ ...config, xLabel: '', yLabel: yLabel + '  ·  ' + xLabel })
}
const numeric = keys => state => {
  const next = { ...state }
  for (const key of keys) next[key] = Number(state[key])
  return next
}

// Keep code, sliders and select options on the same domain. Only the listed parameters
// cross back from the sandbox. Never interpret printed text as drawing instructions.
function pythonModel(controls, code) {
  const names = controls.map(c => c.key)
  return {
    names, capture: true, code,
    read(values) {
      const patch = {}
      for (const c of controls) {
        const value = values[c.key]
        const valid = Number.isFinite(value) && (c.kind === 'select'
          ? c.options.some(([n]) => n === value)
          : value >= c.min && value <= c.max && Math.abs((value - c.min) / c.step - Math.round((value - c.min) / c.step)) < 1e-8)
        if (!valid) return c.kind === 'select' ? `Use ${c.options.map(([n]) => n).join(' or ')} for ${c.key}.`
          : `Use ${c.key} from ${c.min} to ${c.max} in steps of ${c.step}.`
        patch[c.key] = value
      }
      return patch
    }
  }
}

// On the line between point charges at ±2 m. k ≈ 9×10⁹ in SI, so μC gives kV and kV/m.
export function fieldProbe({ x, right, test }) {
  const a = 2 + x, b = 2 - x
  const { contributions, field, force } = electricProbe([[-a, 0, 2], [b, 0, right]], test)
  const V = 18 / a + 9 * right / b
  return { leftE: contributions[0][0] / 1000, rightE: contributions[1][0] / 1000,
    E: field[0] / 1000, V, F: force[0], U: test * V } // mN and mJ
}

const probeControls = [
  range('x', 'Probe x', -1, 1, 0.05, ' m'),
  select('right', 'Right source', [[2, '+2 μC'], [-2, '−2 μC']]),
  select('test', 'Test charge', [[1, '+1 μC'], [-1, '−1 μC']])
]
const potential = {
  id: 'physics-electric-potential', title: 'What does zero mean?', legend: ['voltage', 'efield', 'force'],
  initial: { x: 0, right: 2, test: 1, _tab: 'probe' },
  controls: probeControls, normalize: numeric(['right', 'test']),
  steps: [
    { title: 'Slide a probe between two charges', text: 'Fix two +2 μC sources at −2 and +2 m. At the centre, each contributes +9 kV relative to infinity. Compare the two [[efield:field arrows]] there. Move the probe to the right. Which source now wins?', set: { _tab: 'probe' } },
    { title: 'Reverse just one source', text: 'Keep the probe halfway between the sources. Make the right source negative. Predict the height of the [[voltage:voltage curve]] and the signed [[efield:field]] there. Right is positive.', set: { right: -2, _tab: 'probe' } },
    { title: 'Read the slope at the crossing', text: 'The curve crosses zero going downhill. The tangent falls by 9 kV per metre, so the field points right. Compare that crossing with the flat bottom between two positives. Switch the right source back and forth at the same x.', set: { right: -2, _tab: 'profile' } },
    { title: 'Send in a negative probe', text: 'Now change only the test charge. Each source stays fixed. The [[force:force]] reverses even though the [[efield:field]] and the entire voltage curve stay put. Which way would a negative bead start to move from rest?', set: { right: -2, test: -1, x: 0.5, _tab: 'probe' } },
    { title: 'Measure a slope with two readings', text: 'Read V at −0.1 and +0.1 m. Divide the drop by 0.2 m to estimate the centre field. In Python, shrink h and compare with the arrow sum. Why do the estimates agree more closely over a shorter span?', set: { right: -2, _tab: 'profile' } }
  ],
  predict: predict('Which quantity cancels?', 'At x = 0 m, choose both readings for the opposite pair.',
    [level('V (kV)', -12, 18), level('Eₓ (kV/m)', -9, 9, 0.5)],
    (s, guess) => {
      const { V, E } = fieldProbe(s)
      const hint = !guess ? '' : guess[0] !== V ? 'Keep the sign of each source when adding voltages. '
        : guess[1] !== E ? 'Draw the arrow toward the negative source first. ' : 'Both readings match. '
      return hint + 'The voltages add to zero. Both fields point right, so 4.5 + 4.5 gives +9 kV/m. Zero height can have a steep slope.'
    }),
  explain: {
    prompt: 'A bead at a point of zero voltage starts to move. How can you tell which way?',
    expert: 'The voltage at one point depends on the chosen zero. Its change per metre gives the field with a minus sign. A positive bead accelerates downhill in voltage, a negative one uphill. Both go downhill in potential energy.',
    ideas: [idea('A reference fixes the voltage zero.', 'reference', 'infinity', 'zero'), idea('The local slope fixes the field.', 'gradient', 'slope', 'change', 'drop'), idea('The charge sign fixes the force direction.', 'negative', 'positive', 'sign', 'qE')]
  },
  python: pythonModel(probeControls, s => `x = ${s.x}       # m
right = ${s.right}   # right source in microcoulombs
test = ${s.test}    # test charge in microcoulombs

def voltage(z):
    return 18 / (2 + z) + 9 * right / (2 - z)

E = 18 / (2 + x)**2 - 9 * right / (2 - x)**2
print("V (kV)", round(voltage(x), 4), "E (kV/m)", round(E, 4))
print("force (mN)", round(test * E, 4))
for h in [0.2, 0.1, 0.01]:
    estimate = (voltage(x - h) - voltage(x + h)) / (2*h)
    print(h, round(estimate, 4))`),
  view(s, { w }) {
    const { x, right, test } = s, { V, E, leftE, rightE, F, U } = fieldProbe(s)
    const hide = predicting(s), X = z => w / 2 + (w - 96) * z / 4, p = X(x)
    let scene = seg(X(-2), 65, X(2), 65, 'st-axis')
    for (const [z, q] of [[-2, 2], [2, right]]) {
      scene += dot(X(z), 65, 'st-open q-charge', 16) + text(X(z), 69, q > 0 ? '+' : '−', { ...mid, q: 'charge' })
      scene += text(X(z), 36, signed(q) + ' μC', mid) + text(X(z), 99, signed(z) + ' m', mid)
    }
    scene += text(p, 40, 'x = ' + fmt(x) + ' m', mid) + dot(p, 65, 'st-ball', 9) + text(p, 69, test > 0 ? '+' : '−', mid)
    if (hide) {
      scene += text(w / 2, 140, 'Your field estimate (kV/m)', mid)
      scene += seg(32, 174, w - 32, 174, 'st-guide') + text(32, 198, '−9', mid) + text(w / 2, 198, '0', mid) + text(w - 32, 198, '+9', mid)
      scene += dashed(w / 2 + (s.sketch?.[1] ?? 0) * (w / 2 - 32) / 9, 174)
    }
    else {
      const scale = (w / 2 - 32) / 20
      scene += seg(w / 2, 108, w / 2, 211, 'st-guide')
      for (const [i, [name, value, q]] of [['Left', leftE, 'efield'], ['Right', rightE, 'efield'], ['Net Eₓ', E, 'efield'], ['Force', F, 'force']].entries()) {
        const y = 118 + i * 28
        scene += arrow(w / 2, y, w / 2 + value * scale, y, q)
        scene += text(value < 0 ? w - 15 : 15, y + 4, name + '  ' + signed(value) + (i === 3 ? ' mN' : ' kV/m'), { anchor: value < 0 ? 'end' : 'start', q })
      }
    }
    const g = axes({ w, h: 198, x: [-1, 1], y: [-15, 27], xTicks: ticks(-1, 1, 0.5), yTicks: [-12, 0, 12, 24], xLabel: 'x (m)', yLabel: 'V (kV)', top: 32, right: 28 })
    let graph = g.frame
    if (!hide) {
      const lo = Math.max(-1, x - 0.8), hi = Math.min(1, x + 0.8)
      graph += line(g, ticks(-1, 1, 0.02), z => fieldProbe({ ...s, x: z }).V, 'voltage')
      const lowY = g.Y(V - E * (lo - x)), highY = g.Y(V - E * (hi - x))
      graph += area([[g.X(lo), lowY], [g.X(hi), lowY], [g.X(hi), highY]], 'st-area q-efield')
      graph += seg(g.X(lo), lowY, g.X(hi), highY, 'st-line st-dashed q-efield')
      graph += cursor(g, x, V, 'voltage')
    }
    if (s.sketch || hide) {
      graph += dashed(g.X(0), g.Y(s.sketch?.[0] ?? 0))
      if (!hide) scene += dashed(w / 2 + s.sketch[1] * (w / 2 - 32) / 20, 174)
    }
    const summary = hide ? 'The sources have opposite signs and are equally far from the probe.' :
      `At x = ${fmt(x)} m, V is ${signed(V)} kV and the tangent slope is ${signed(-E)} kV/m. Eₓ is ${signed(E)} kV/m. The ${signed(test)} μC probe feels ${signed(F)} mN and has ${signed(U)} mJ of potential energy relative to infinity.`
    return {
      panels: [panel('probe', 'Probe', w, 220, hide ? summary : `Fields from left and right sources: ${signed(leftE)} and ${signed(rightE)} kV/m. Net ${signed(E)} kV/m.`, scene),
        panel('profile', 'Voltage & tangent', w, 198, hide ? 'Predict the midpoint voltage before revealing the curve.' : `Voltage ${signed(V)} kV. ${summary}`, graph)],
      equation: m.math(m.v('V', 'voltage') + eq + (hide ? m.o('?') : m.n(signed(V))) + m.u('kV'),
        m.sub(m.v('E', 'efield'), m.v('x')) + eq + m.o('−') + m.frac(m.d(m.v('V')), m.d(m.v('x'))) + eq + (hide ? m.o('?') : m.n(signed(E))) + m.u('kV/m')),
      summary
    }
  }
}

// R in kΩ, C in μF, t in seconds. Keep the Euler samples separate from
// the exact circuit so a bad time step cannot reverse the physical current.
export function rcModel({ R, C, discharge, step, t }) {
  const tau = R * C / 1000, supply = discharge ? 0 : 9, initial = 9 - supply
  const voltage = time => supply + (initial - supply) * Math.exp(-time / tau)
  const V = voltage(t), I = (supply - V) / R, dt = step * tau
  const samples = [[0, initial]]
  if (step > 0) {
    for (let i = 1; i * step <= 5 + 1e-9; i++) {
      const previous = samples.at(-1)[1]
      samples.push([i * dt, previous + dt * (supply - previous) / tau])
    }
  }
  return { tau, supply, voltage, V, I, dt, samples }
}

const rcControls = [
  select('discharge', 'Switch', [[0, 'Charge from 9 V'], [1, 'Discharge through R']]),
  range('R', 'Resistance', 5, 20, 5, ' kΩ'),
  range('C', 'Capacitance', 50, 200, 50, ' μF'),
  select('step', 'Euler step', [[0, 'Exact only'], [0.05, '0.05 τ'], [0.5, '0.5 τ'], [1, '1 τ'], [1.5, '1.5 τ'], [2, '2 τ']])
]
const capacitor = {
  id: 'physics-capacitor-time', title: 'Where did the nine volts go?', legend: ['voltage', 'current', 'charge'],
  initial: { t: 0, R: 10, C: 100, discharge: 0, step: 0, _tab: 'loop' },
  controls: rcControls, normalize: numeric(['discharge', 'step']),
  clock: s => ({ key: 't', min: 0, max: 5 * s.R * s.C / 1000, step: 0.01, speed: s.R * s.C / 2000, unit: 's', label: 't (time after switching)' }),
  steps: [
    { title: 'Close the switch', text: 'Play the first second. At first the entire 9 V is across the resistor. As the plates charge, watch that drop shrink. The arrow shows [[current:current]] direction only. The gap between the plates stays insulating.', set: { _tab: 'loop' } },
    { title: 'Remove the battery', text: 'Start again with 9 V on the capacitor. Connect just the 10 kΩ resistor across it. After one second, will the plates be empty? Predict how much [[voltage:voltage]] remains.', set: { discharge: 1, t: 1, _tab: 'trace' } },
    { title: 'Track the remaining gap', text: 'Every time constant leaves about 37% of the previous gap to the final voltage. On discharge that gap is the capacitor voltage itself. Double R and compare at the same second. What changes at the same multiple of τ?', set: { discharge: 1, t: 1, _tab: 'trace' } },
    { title: 'Can a 9 V battery charge this to 13.5 V?', text: 'Charge from zero. The Euler method updates voltage in jumps. It holds the initial rate of 9 V/s for 1.5 s. Its first dot lands above the battery voltage. Follow the next two dots. Why can the exact circuit never follow that zigzag?', set: { t: 1.5, step: 1.5, _tab: 'trace' } },
    { title: 'Find the stability boundary', text: 'At a step of 2τ the computed gap changes sign without getting smaller. Try 1τ, then 0.05τ. Which one reaches 9 V in a single jump? Which follows the smooth curve? Use Python to compare at matching times.', set: { t: 2, step: 2, _tab: 'trace' } }
  ],
  predict: predict('Read the voltmeter', 'Discharging from 9 V at t = τ = 1 s.',
    [level('Remaining voltage (V)', 0, 9, 0.1)],
    (s, guess) => {
      const { V } = rcModel(s)
      const hint = !guess ? '' : Math.abs(guess[0] - V) < 0.15 ? 'That agrees to the nearest few tenths. '
        : guess[0] < 1 ? 'The current weakens as the plates lose charge. ' : guess[0] > 4.5 ? 'More than half has already drained away. ' : ''
      return hint + `About ${fmt(V)} V remains. The other ${fmt(9 - V)} V is the drop since switching. That drop equals the voltage gained in one time constant when charging from zero.`
    }),
  explain: {
    prompt: 'An ideal charging simulation reads 13.5 V on a 9 V supply. What would you change first, and how would you check the fix?',
    expert: 'The charging rate falls as the capacitor voltage rises. Euler kept the starting rate for too long. Shorten the step and compare at the same physical time with the exponential. The ideal voltage must rise toward 9 V from below.',
    ideas: [idea('The voltage gap sets the current.', 'gap', 'current', 'rate', 'difference'), idea('Refine the time step.', 'short', 'small', 'step', 'refine'), idea('Check against the exact curve at equal times.', 'exact', 'exponential', 'time', 'curve')]
  },
  python: pythonModel(rcControls, s => `from math import exp
R = ${s.R}      # kilohms
C = ${s.C}     # microfarads
discharge = ${s.discharge}   # 1 to remove the battery
step = ${s.step}   # Euler step in units of tau, 0 for exact only

tau = R*C/1000
target = 0 if discharge else 9
start = 9 - target
v = start
print("tau (s)", tau)
if step:
    for i in range(1, int(5/step) + 1):
        v += step * (target - v)
        if i <= 3 or i == int(5/step):
            exact = target + (start - target)*exp(-i*step)
            print("s, Euler, exact", round(i*step*tau, 4), round(v, 4), round(exact, 4))
else:
    for n in [0, 1, 5]:
        print(n*tau, "s", round(target + (start - target)*exp(-n), 4), "V")`),
  view(s, { w }) {
    const { t, R, C, discharge, step } = s, hide = predicting(s)
    const { tau, supply, V, I, voltage, dt, samples } = rcModel(s)
    const k = step ? Math.min(samples.length - 1, Math.round(t / dt)) : 0
    const [sampleTime, estimate] = samples[k]
    const a = 50, b = w - a, c = w / 2
    let loop = poly([[a, 86], [a, 48], [c - 36, 48]], 'st-spring') +
      poly([[c + 36, 48], [b, 48], [b, 92]], 'st-spring') +
      poly([[b, 112], [b, 160], [a, 160], [a, 118]], 'st-spring')
    loop += poly([[c - 36, 48], ...ticks(0, 9, 1).map(i => [c - 31.5 + i * 7, 48 + (i % 2 ? 8 : -8)]), [c + 36, 48]], 'st-spring')
    loop += text(c, 29, R + ' kΩ', mid)
    if (discharge) loop += seg(a, 86, a, 118, 'st-spring') + text(a + 10, 106, 'Wire')
    else loop += seg(a, 86, a, 97, 'st-spring') + seg(a, 107, a, 118, 'st-spring') +
      seg(a - 16, 97, a + 16, 97, 'st-spring') + seg(a - 8, 107, a + 8, 107, 'st-spring') +
      text(a - 27, 100, '+') + text(a + 24, 106, '9 V', { q: 'voltage' })
    loop += seg(b - 26, 92, b + 26, 92, 'st-spring') + seg(b - 26, 112, b + 26, 112, 'st-spring')
    loop += text(b, 184, C + ' μF', mid)
    if (!hide) {
      for (const sign of [-1, 1]) {
        const y = 102 - sign * 14
        loop += seg(b - 25, y, b - 25 + 50 * V / 9, y, 'st-line q-charge')
        loop += text(b + 31, y + 4, sign > 0 ? '+' : '−', { q: 'charge' })
      }
      loop += text(c, 80, 'IR = ' + signed(supply - V) + ' V', { ...mid, q: 'voltage' })
      loop += text(b - 38, 106, fmt(V) + ' V', { ...end, q: 'voltage' })
      loop += text(c, 128, signed(I, 3) + ' mA', { ...mid, q: 'current' })
      // Bottom wire: positive loop current flows left. Keep a visible tip as it decays.
      loop += arrow(c + 36 * Math.sign(I), 146, c - 36 * Math.sign(I), 146, 'current')
      loop += text(a, 184, 'Q = ' + fmt(C * V, 1) + ' μC', mid)
    }
    const g = axes({ w, h: 213, x: [0, 5 * tau], y: [step > 1 && discharge ? -10 : -1, step > 1 && !discharge ? 19 : 10], xTicks: ticks(0, 5 * tau, tau),
      yTicks: ticks(step > 1 && discharge ? -9 : 0, step > 1 && !discharge ? 18 : 9, 3), xLabel: 't (s)', yLabel: 'V (V)', right: 24, top: 36 })
    let graph = g.frame + seg(g.X(0), g.Y(9), g.X(5 * tau), g.Y(9), 'st-guide')
    if (!hide) {
      graph += line(g, ticks(0, 5 * tau, tau / 100), voltage, 'voltage')
      if (step) {
        const points = samples.map(([time, value]) => [g.X(time), g.Y(value)])
        graph += seg(g.X(sampleTime), g.Y(estimate), g.X(sampleTime), g.Y(voltage(sampleTime)), 'st-line q-charge st-thin')
        graph += dot(g.X(sampleTime), g.Y(estimate), 'st-open q-charge', 5)
        graph += poly(points, 'st-sketch') + points.map(([x, y]) => dot(x, y, 'st-wheel', step < 0.1 ? 1.5 : 3.5)).join('')
      }
      graph += cursor(g, t, V, 'voltage')
    } else graph += dot(g.X(0), g.Y(9), 'st-fill q-voltage')
    if (s.sketch || hide) graph += dashed(g.X(tau), g.Y(s.sketch?.[0] ?? 0))
    const summary = hide ? 'The capacitor starts at 9 V. Predict the reading after one time constant.' :
      `At ${fmt(t)} s (${fmt(t / tau)} τ), the capacitor reads ${fmt(V, 3)} V. The plates hold ±${fmt(C * V, 1)} μC. Current is ${signed(I, 3)} mA, positive clockwise.` +
      (step ? ` Euler dot ${k} at ${fmt(sampleTime, 4)} s gives ${fmt(estimate, 3)} V, an error of ${signed(estimate - voltage(sampleTime), 3)} V.` : '')
    return {
      panels: [panel('loop', 'Circuit', w, 198, summary, loop),
        panel('trace', step ? 'Exact & Euler dots' : 'Voltage', w, 213, hide ? summary : `The exact curve ${discharge ? 'falls from 9 V toward zero' : 'rises from zero toward 9 V'}. ${summary}`, graph)],
      equation: m.math(m.v('τ') + eq + m.v('R') + m.v('C') + eq + m.n(tau) + m.u('s'),
        m.sub(m.v('V', 'voltage'), m.v('C')) + eq + (hide ? m.o('?') : (discharge ? '' : m.n(9) + m.o('−')) +
          m.n(9) + m.sup(m.v('e'), m.row(m.o('−'), m.v('t'), m.o('/'), m.v('τ'))) + eq + m.n(fmt(V, 3))) + m.u('V')),
      summary
    }
  }
}

// Right-handed frame: the bead starts along +x in the transverse plane,
// +z points out of the screen. q in μC, mass 2 μg, B in teslas.
// z advances out of the screen even if B is reversed. f is elapsed gyroperiods.
export function orbitModel({ q, B, transverse, f }) {
  const vz = Math.sqrt(60 ** 2 - transverse ** 2)
  const omega = -q * 1e-6 * B / 2e-9
  const period = 2 * Math.PI / Math.abs(omega)
  const radius = transverse / Math.abs(omega), pitch = vz * period
  const angle = 2 * Math.PI * f * Math.sign(omega)
  const vx = transverse * Math.cos(angle), vy = transverse * Math.sin(angle)
  return {
    period, pitch, radius, vz, vx, vy,
    x: vy / omega, y: (transverse - vx) / omega, z: pitch * f,
    fx: q * B * vy, fy: -q * B * vx // μN
  }
}

const orbitControls = [
  select('q', 'Charge', [[2, '+2 μC'], [-2, '−2 μC']]),
  select('B', 'Field', [[-0.5, '0.5 T into page'], [0.5, '0.5 T out of page'], [-1, '1 T into page'], [1, '1 T out of page']]),
  range('transverse', 'Across B', 0, 60, 1, ' m/s')
]
// Project the same world points as the two orthographic views. The receding
// half turns are dashed. One scale is used for x, y and z within this inset.
function pathInset(s, p, w) {
  const angle = 0.4 * Math.PI
  const scale = Math.min(p.radius ? 62 / p.radius : Infinity, (w - 96) / (2 * (p.pitch * Math.cos(angle) + p.radius * Math.sin(angle))))
  const center = -Math.sign(s.q * s.B) * p.radius
  const project = ({ x, y, z }) => [
    w / 2 + scale * ((z - p.pitch) * Math.cos(angle) + (y - center) * Math.sin(angle)),
    92 - scale * x
  ]
  const axisX = z => project({ x: 0, y: center, z })[0]
  let drawing = seg(axisX(0), 92, axisX(2 * p.pitch), 92, 'st-guide')
  for (const near of [false, true]) {
    for (const [start, stop] of [[0, 0.25], [0.25, 0.75], [0.75, 1.25], [1.25, 1.75], [1.75, 2]]) {
      const point = orbitModel({ ...s, f: (start + stop) / 2 })
      if ((point.y < center) !== near) continue
      const points = ticks(start, stop, 0.01).map(f => project(orbitModel({ ...s, f })))
      drawing += poly(points, 'st-line q-velocity' + (near || !p.radius ? '' : ' st-thin st-faint'))
    }
  }
  drawing += dot(...project(orbitModel({ ...s, f: 0 })), 'st-open q-velocity', 4)
  drawing += dot(...project(p), 'st-ball', 6)
  drawing += text(14, 20, 'Oblique view', { cls: 'st-strong' })
  drawing += text(w - 14, 20, 'advance per T: ' + fmt(p.pitch * 100) + ' cm', end)
  return drawing
}
const magnetic = {
  id: 'physics-magnetic-paths', title: 'One speed, three paths', legend: ['bfield', 'velocity', 'force'],
  initial: { q: 2, B: -0.5, transverse: 60, f: 0, _tab: 'face' },
  controls: orbitControls, normalize: numeric(['q', 'B']),
  clock: () => ({ key: 'f', min: 0, max: 2, step: 0.01, unit: 'T', label: 't (in gyroperiods)', speed: 0.2 }),
  steps: [
    { title: 'Follow the turn from above', text: 'A 2 μg bead enters a uniform field at 60 m/s to the right. Crosses mean into the page. Press Play. The [[force:force]] turns with the bead, always at right angles to its [[velocity:velocity]]. One turn takes one period T.', set: { _tab: 'face' } },
    { title: 'Tilt the launch', text: 'Keep the same speed. Send 36 m/s to the right and 48 m/s out of the page. How strongly does the field bend the positive bead at launch? Decide on the sign before you calculate.', set: { transverse: 36, _tab: 'face' } },
    { title: 'Unroll a helix', text: 'From the front the bead traces a small circle. The side graph plots x against distance out of the page (+z). After one turn the front view puts the bead back at the start. How far away is it really?', set: { transverse: 36, f: 1, _tab: 'side' } },
    { title: 'Reverse the charge', text: 'Compare the bend at launch with the positive bead. Reverse the field as well. Can you restore the original circle without changing the outward drift? Watch the two views together.', set: { q: -2, transverse: 36, f: 0, _tab: 'face' } },
    { title: 'Shrink the circle to a point', text: 'Set all 60 m/s along the field axis. A motionless dot in the front view can still be moving. Which measurement distinguishes this case from a bead at rest? Try doubling the field magnitude.', set: { transverse: 0, f: 0.5, _tab: 'side' } }
  ],
  predict: predict('Which component counts?', 'Initial vertical force on +2 μC in 0.5 T into the page. Up is positive.',
    [level('Fᵧ (μN)', -60, 60, 1)],
    (s, guess) => {
      const { fy } = orbitModel(s)
      const hint = !guess ? '' : guess[0] === fy ? 'Both sign and magnitude agree. ' : guess[0] < 0 ? 'Right crossed with into the page gives up. '
        : guess[0] === 60 ? 'Using the whole speed includes motion along the field axis. ' : 'Use only the 36 m/s across the field. '
      return hint + 'The outward 48 m/s contributes no force. The transverse part gives 2 × 36 × 0.5 = 36 μN upward.'
    }),
  explain: {
    prompt: 'The magnetic force never vanishes on the helix. Why does the bead keep the same speed?',
    expert: 'The force points inward, perpendicular to both the circular velocity and the drift. Its dot product with velocity is zero, so it does no work. It rotates the transverse velocity while the axial velocity stays constant.',
    ideas: [idea('Force and velocity are perpendicular.', 'perpendicular', 'right angle', 'normal'), idea('Power and work vanish.', 'work', 'dot product', 'power', 'energy'), idea('The axial component is unchanged.', 'axial', 'parallel', 'drift', 'along')]
  },
  python: pythonModel(orbitControls, s => `from math import pi, sqrt
q = ${s.q}       # microcoulombs
B = ${s.B}       # teslas, positive out of page
transverse = ${s.transverse}   # m/s

vz = sqrt(60**2 - transverse**2)
omega = -q * 1e-6 * B / 2e-9
T = 2*pi / abs(omega)
print("launch force up (uN)", -q*transverse*B)
print("radius (cm)", round(100*transverse/abs(omega), 3))
print("advance per T (cm)", round(100*vz*T, 3))`),
  view(s, { w }) {
    const hide = predicting(s), { B, transverse, f } = s
    const p = orbitModel(s), direction = B < 0 ? 'into' : 'out of'
    const kind = !transverse ? 'straight line' : p.vz ? 'helix' : 'circle'
    // The origin stays on the centre line at launch. Move the viewport with
    // the orbit centre, using one spatial scale across all charges and fields.
    const scale = 650, cx = w / 2, cy = 141, sense = -Math.sign(s.q * B)
    const X = x => cx + scale * x, Y = y => cy - scale * (y - (hide ? 0 : sense * p.radius))
    const x = X(p.x), y = Y(p.y)
    let scene = ''
    for (const gx of ticks(cx - 140, cx + 140, 35)) {
      for (const gy of ticks(53, 229, 35)) {
        scene += B < 0 ? seg(gx - 3, gy - 3, gx + 3, gy + 3, 'st-line q-bfield st-fine st-faint') +
          seg(gx - 3, gy + 3, gx + 3, gy - 3, 'st-line q-bfield st-fine st-faint') :
          dot(gx, gy, 'st-fill q-bfield st-faint', 2.5)
      }
    }
    scene += text(14, 21, (B < 0 ? '×  ' : '•  ') + Math.abs(B) + ' T ' + direction + ' page', { q: 'bfield' })
    if (!hide && transverse) {
      scene += dot(cx, cy, 'st-guide', scale * p.radius) + seg(cx, cy, x, y, 'st-guide')
      scene += poly(ticks(0, 1, 0.01).map(u => {
        const r = orbitModel({ ...s, f: f * u })
        return [X(r.x), Y(r.y)]
      }), 'st-line q-velocity st-fine')
    }
    if (hide) scene += text(x, y - 64, '↑ positive force', mid) + text(x, y + 76, '↓ negative force', mid)
    if (s.sketch || hide) scene += dashed(x, y - 0.85 * (s.sketch?.[0] ?? 0))
    if (transverse) {
      scene += arrow(x, y, x + p.vx * 0.68, y - p.vy * 0.68, 'velocity')
      if (!hide) scene += arrow(x, y, x + p.fx * 0.85, y - p.fy * 0.85, 'force')
    }
    scene += dot(x, y, 'st-ball', 6)
    scene += text(cx, 274, `Across B: ${transverse} m/s    ·    Out of page: ${fmt(p.vz, 1)} m/s`, mid)
    // Side view is a spatial projection onto z and x. Axes use different scales.
    const g = axes({ w, h: 174, x: [0, 160], y: [-14, 14], xTicks: ticks(0, 160, 40), yTicks: [-12, 0, 12],
      xLabel: 'z (cm)', yLabel: 'x (cm)', top: 32, right: 22 })
    let side = g.frame
    if (!hide) {
      const points = ticks(0, 2, 0.01).map(u => {
        const r = orbitModel({ ...s, f: u })
        return [g.X(100 * r.z), g.Y(100 * r.x)]
      })
      side += poly(points, 'st-line q-velocity') + dot(g.X(100 * p.z), g.Y(100 * p.x), 'st-ball', 5)
    } else side += text(w / 2, 72, 'Predict the launch force first', mid)
    const summary = hide ? 'The bead starts to the right and out of the page. Predict the initial vertical force.' :
      `Path: ${kind}. At ${fmt(1000 * f * p.period)} ms the bead is ${fmt(p.z * 100)} cm out of the page. Force (right, up) = (${signed(p.fx)}, ${signed(p.fy)}) μN. Speed stays 60 m/s.`
    return {
      panels: [panel('face', 'Front view', w, 288, summary, scene),
        panel('side', 'Side view', w, hide ? 174 : 342, hide ? summary : `Side projection, z horizontal. Advance per field period is ${fmt(100 * p.pitch)} cm. ${summary}`,
          side + (hide ? '' : '<g transform="translate(0 168)">' + pathInset(s, p, w) + '</g>'))],
      equation: m.math(m.vec('F', 'force') + eq + m.v('q') + m.vec('v', 'velocity') + m.o('×') + m.vec('B', 'bfield'),
        hide ? m.sub(m.v('F'), m.v('y')) + eq + m.o('?') :
          m.v('r') + eq + m.n(fmt(100 * p.radius)) + m.u('cm') + m.gap + m.v('T') + eq + m.n(fmt(1000 * p.period)) + m.u('ms')),
      summary
    }
  }
}

// Same straight segments as the lesson. An offset changes absolute flux,
// stretching changes its slope. An ideal corner has no two-sided derivative.
export function inductionModel({ turns, offset, stretch, closed, t }) {
  const points = [[0, 4], [2, 8], [5, 8], [7, 2]].map(([time, flux]) => [time * stretch, flux + offset])
  const intervals = intervalSlopes(points, -turns)
  const i = intervals.findIndex(({ end }) => t <= end)
  const { rate, start, end, change } = intervals[i]
  const flux = points[i][1] + (t - start) * change / (end - start)
  const corner = i < intervals.length - 1 && t === end
  const emf = corner ? null : rate
  const current = !closed ? 0 : corner ? null : emf / 10 // mV / Ω = mA
  return { points, intervals, i, flux, emf, current }
}

const inductionControls = [
  range('turns', 'Turns', 5, 20, 5, ''),
  range('offset', 'Flux offset', -10, 0, 1, ' μWb'),
  select('stretch', 'Duration', [[1, 'Original'], [2, 'Twice as long']]),
  select('closed', 'Coil', [[1, 'Closed · 10 Ω'], [0, 'Open']])
]
const induction = {
  keepInvestigation: true, id: 'physics-faraday-lenz', title: 'A coil that measures change', legend: ['bfield', 'voltage', 'current'],
  initial: { turns: 10, offset: 0, stretch: 1, closed: 1, t: 3, _tab: 'coil' },
  controls: inductionControls, normalize: numeric(['stretch', 'closed']),
  clock: s => ({ key: 't', min: 0, max: 7 * s.stretch, step: 0.05, unit: 'ms', label: 't (coil time)', speed: 0.8 }),
  steps: [
    { title: 'Pause on the plateau', text: 'A ten-turn coil sits in a changing field. Dots point out of the page and crosses point in. At 3 ms the flux is largest, yet the meter reads zero. Scrub to either side. What changes when the meter wakes up?', set: { _tab: 'coil' } },
    { title: 'Turn slopes into voltages', text: 'Read the change per turn over each interval. Outward flux is positive. A positive emf runs counterclockwise. Sketch three constant levels for the whole coil, keeping that convention throughout.', set: { _tab: 'signals' } },
    { title: 'Catch the reversal', text: 'On the final ramp, outward flux falls by 6 μWb per turn in 2 ms. Counterclockwise current creates an outward field to oppose the decrease. The shaded area is height × duration. It equals minus the turns times the flux change. Compare it with the first ramp.', set: { t: 6, _tab: 'signals' } },
    { title: 'Add a steady background', text: 'Subtract 7 μWb from every flux reading. The field now reverses during the first ramp. Does the current reverse as flux crosses zero? Slide the offset and watch what stays fixed.', set: { t: 1.5, offset: -7, _tab: 'coil' } },
    { title: 'Stretch time and break the loop', text: 'Take twice as long. The last pulse is half as tall and twice as wide. Now open the coil. Which signal disappears? Assume a fixed applied flux, a purely resistive load and negligible self-inductance.', set: { stretch: 2, t: 12, _tab: 'coil' } }
  ],
  predict: predict('Sketch the emf', 'Each segment has constant slope. Use 1 μWb/ms = 1 mV.',
    [level('0–2 ms (mV)', -40, 40, 5), level('2–5 ms (mV)', -40, 40, 5), level('5–7 ms (mV)', -40, 40, 5)],
    (s, guess) => {
      const { intervals } = inductionModel(s)
      const miss = guess && intervals.findIndex(({ rate }, i) => guess[i] !== rate)
      const hint = !guess ? '' : miss === -1 ? 'All three levels agree. ' : miss === 1 ? 'A high plateau still has zero slope. '
        : `Check the ${miss === 0 ? 'first' : 'last'} ramp. ${guess[miss] === -intervals[miss].rate ? 'Reverse the slope sign for Lenz’s law.' : 'Divide the change by 2 ms, then multiply by −10.'} `
      return hint + 'The slopes are +2, 0 and −3 μWb/ms. The coil gives −20, 0 and +30 mV.'
    }),
  explain: {
    prompt: 'If the same magnet moves twice as slowly past an open coil, what happens to the pulse height, area and current?',
    expert: 'For the same flux change in twice the time, the average emf halves. The signed area stays equal to minus the turns times the flux change. The open coil still has an emf but no sustained current because the conducting path is broken.',
    ideas: [idea('A slower change lowers the voltage.', 'half', 'slower', 'rate', 'slope'), idea('The signed area is unchanged.', 'area', 'integral', 'unchanged'), idea('An open path prevents sustained current.', 'broken', 'open', 'current')]
  },
  python: pythonModel(inductionControls, s => `turns = ${s.turns}
offset = ${s.offset}   # microWebers per turn
stretch = ${s.stretch}
closed = ${s.closed}    # 0 for an open circuit

times = [t*stretch for t in [0, 2, 5, 7]]
flux = [p + offset for p in [4, 8, 8, 2]]
area = 0
for i in range(3):
    dt = times[i+1] - times[i]
    emf = -turns*(flux[i+1] - flux[i])/dt
    current = emf/10 if closed else 0
    print(emf, "mV", current, "mA")
    area += emf*dt
print("area (mV ms)", area)`),
  view(s, { w }) {
    const hide = predicting(s), { t, turns, stretch, closed } = s
    const { points, intervals, i, flux, emf, current } = inductionModel(s)
    const { start, end: stop, rate } = intervals[i]
    const direction = current === null ? 'corner' : !current ? 'no current' : current > 0 ? 'counterclockwise' : 'clockwise'
    const cx = w * 0.27, cy = 92, r = 60
    let coil = ''
    // Show one representative turn, with a physical gap on the right when open.
    for (const radius of [r - 4, r, r + 4]) {
      const angle = closed ? 0 : 0.21
      coil += poly(ticks(0, 100, 1).map(k => {
        const a = angle + (2 * Math.PI - 2 * angle) * k / 100
        return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)]
      }), 'st-line q-neutral st-fine')
    }
    for (const dx of [-25, 0, 25]) for (const dy of [-25, 0, 25]) {
      const a = 1 + Math.abs(flux) / 2, x = cx + dx, y = cy + dy
      if (flux > 0) coil += dot(x, y, 'st-fill q-bfield', a)
      if (flux < 0) coil += seg(x - a, y - a, x + a, y + a, 'st-line q-bfield st-fine') + seg(x - a, y + a, x + a, y - a, 'st-line q-bfield st-fine')
    }
    if (current && !hide) {
      const d = Math.sign(current)
      for (const sign of [-1, 1]) coil += arrow(cx - d * sign * 18, cy + sign * r, cx + d * sign * 18, cy + sign * r, 'current', { head: 12, width: 4 })
    }
    coil += text(cx, 180, turns + ' turns · ' + (closed ? '10 Ω' : 'open'), mid)
    const meter = w * 0.73
    coil += text(meter, 55, signed(flux) + ' μWb per turn', { ...mid, q: 'bfield' })
    coil += text(meter, 75, flux === 0 ? 'zero flux' : flux > 0 ? '• out of page' : '× into page', mid)
    if (!hide) {
      coil += text(meter, 108, emf === null ? 'emf undefined' : signed(emf) + ' mV', { ...mid, q: 'voltage' })
      coil += text(meter, 132, current === null ? 'current undefined' : signed(current) + ' mA', { ...mid, q: 'current' })
      coil += text(meter, 151, direction, mid)
    }
    const common = { w, h: 139, x: [0, 7 * stretch], xTicks: points.map(([time]) => time), xLabel: 't (ms)', right: 26, top: 32 }
    const g = axes({ ...common, y: [-9, 9], yTicks: [-8, 0, 8], yLabel: 'Flux per turn (μWb)' })
    const limit = Math.max(40, 3 * turns / stretch)
    const h = axes({ ...common, y: [-limit - 5, limit + 5], yTicks: [-limit, 0, limit], yLabel: 'Coil emf (mV)' })
    let upper = g.frame + poly(points.map(([x, y]) => [g.X(x), g.Y(y)]), 'st-line q-bfield')
    for (const [x, y] of points) upper += dot(g.X(x), g.Y(y), 'st-fill q-bfield', 3) + text(g.X(x) + (x === 0 ? 10 : x === 7 * stretch ? -10 : 0), g.Y(y) + (y > 4 ? 16 : -8), fmt(y), mid)
    upper += cursor(g, t, flux, 'bfield')
    let lower = h.frame
    const preview = s._step === 0
    if (preview) {
      if (emf !== null) lower += cursor(h, t, emf, 'voltage')
      lower += text(h.X(3.5 * stretch), h.Y(0) - 14, 'Move the clock to sample the emf', mid)
    } else if (!hide) {
      if (emf !== null) lower += area([[h.X(start), h.Y(0)], [h.X(start), h.Y(rate)], [h.X(stop), h.Y(rate)], [h.X(stop), h.Y(0)]], 'st-area q-voltage')
      for (const { start, end, rate } of intervals) {
        lower += seg(h.X(start), h.Y(rate), h.X(end), h.Y(rate), 'st-line q-voltage')
        for (const time of [start, end]) lower += dot(h.X(time), h.Y(rate), 'st-open q-voltage', 3)
        lower += text(h.X((start + end) / 2), h.Y(rate) + (rate > 0 ? 16 : -8), signed(rate), { ...mid, q: 'voltage' })
      }
      lower += emf === null ? h.cursor(t) : cursor(h, t, emf, 'voltage')
    }
    if (s.sketch || hide) intervals.forEach(({ start, end }, j) => {
      lower += seg(h.X(start), h.Y(s.sketch?.[j] ?? 0), h.X(end), h.Y(s.sketch?.[j] ?? 0), 'st-sketch')
    })
    const summary = hide ? 'Flux per turn is +4, +8, +8 and +2 μWb at 0, 2, 5 and 7 ms. Sketch one level per interval.' :
      `At ${fmt(t)} ms the flux is ${signed(flux)} μWb per turn. ` + (emf === null ?
        `At this ideal corner the emf jumps from ${signed(rate)} to ${signed(intervals[i + 1].rate)} mV. There is no unique slope here.` :
        `Emf ${signed(emf)} mV, ${current ? signed(current) + ' mA (' + direction + ')' : 'no current'}. Signed area from ${start} to ${stop} ms: ${signed(rate * (stop - start))} mV·ms.`)
    return {
      panels: [panel('coil', 'Coil', w, 192, summary, coil),
        panel('signals', 'Flux & emf', w, 278, hide || preview ? summary : 'Interval emfs in mV: ' + intervals.map(a => signed(a.rate)).join(', '), upper + '<g transform="translate(0 139)">' + lower + '</g>')],
      equation: m.math(m.v('ℰ', 'voltage') + eq + m.o('−') + m.v('N') + m.frac(m.row(m.o('Δ'), m.v('Φ', 'bfield')), m.row(m.o('Δ'), m.v('t'))) +
        (hide ? eq + m.o('?') : emf === null ? '' : eq + m.n(signed(emf)) + m.u('mV'))),
      summary
    }
  }
}

export const emStages = Object.fromEntries([potential, capacitor, magnetic, induction].map(stage => [stage.id, stage]))
