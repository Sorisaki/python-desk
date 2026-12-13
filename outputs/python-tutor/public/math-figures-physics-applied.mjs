import { arrow, dot, label, line, number, pair, path, svg } from './figure-kit.mjs'

// Each measurement returns a reference picture and a separate observation.
// Use the same scales before and after revealing, including unstable Euler steps.
function investigation(part, title, prompt, name, settings, question, options, key, measure) {
  return {
    places: { lesson: [], parts: [part] }, title, prompt, key,
    controls: [{ type: 'select', key: 'setting', name, options: settings, value: 0 }],
    predict: { kind: 'choice', prompt: question, options, button: 'Test my prediction' },
    draw({ setting, prediction, revealed }) {
      const { reference, observation, setup, correct, hints, why } = measure(setting)
      let result = setup
      if (revealed) result = (prediction === correct ? 'Correct. ' : 'Try again. ' + hints[prediction] + ' ') + why + ' ' + setup
      return { plot: svg(320, 224, result, reference + (revealed ? observation : '')), result }
    }
  }
}

function axes(vertical, horizontal, ticks, end) {
  const low = ticks[0], high = ticks.at(-1)
  const x = t => 42 + 254*t/end
  const y = v => 174 - 142*(v-low)/(high-low)
  let frame = label(42, 17, vertical, 'start') + label(169, 217, horizontal)
  for (const v of ticks) frame += label(33, y(v)+4, number(v), 'end') + line(42, y(v), 296, y(v), 'study-grid')
  frame += line(42, 32, 42, 174, 'study-axis') + line(42, 174, 296, 174, 'study-axis')
  for (const t of [0, end/2, end]) frame += label(x(t), 194, number(t))
  const curve = (f, style = 'study-curve') => path(Array.from({ length: 101 }, (_, i) =>
    [x(i*end/100), y(f(i*end/100))]), style)
  return { x, y, frame, curve }
}

export function chargeSteps(ms) {
  const values = [0]
  for (let i = 0; i < 4; i++) values.push(values[i] + (1-values[i])*ms/10)
  return values
}

const steps = [15, 5, 10, 20, 22]
function charging(setting) {
  const h = steps[setting], factor = 1-h/10
  const values = chargeSteps(h)
  const { x, y, frame, curve } = axes('Charge / full charge', 'Time (ms)', [-2, -1, 0, 1, 2, 3], 4*h)
  const points = values.map((q, i) => [x(i*h), y(q)])
  return {
    reference: frame + line(42, y(1), 296, y(1), 'study-tangent') + curve(t => 1-Math.exp(-t/10)),
    observation: path(points, 'study-arrow study-vector') + points.map(p => dot(...p)).join(''),
    setup: 'The exact fraction rises smoothly toward 1. Euler holds each current for ' + h + ' ms.',
    correct: factor >= 0 ? 0 : factor > -1 ? 1 : 2,
    hints: ['Check whether the first step adds more than a full charge.', 'Shrinking oscillations need a negative multiplier of magnitude below one.', 'Compare the absolute gaps after two steps.'],
    why: 'Euler gives ' + values.map(number).join(' → ') + '. Each step multiplies the remaining gap by ' + number(factor) + '. ' +
      (factor === 0 ? 'The calculation lands exactly on 1 in one step, too soon.' :
        factor > 0 ? 'It approaches from below.' : factor > -1 ? 'It overshoots but converges.' :
        factor === -1 ? 'It alternates forever with constant error relative to equilibrium.' : 'The error relative to equilibrium grows. The circuit itself is stable.')
  }
}

// Compare nearby states on a sphere of fixed angular momentum, not a time trace.
export function spinEnergy(i, j, degrees) {
  const theta = degrees*Math.PI/180
  return 2*(Math.cos(theta)**2/i + Math.sin(theta)**2/j)
}
const moments = [2, 1, 3]
function rotation(setting) {
  const i = moments[setting], [a, b] = [1, 2, 3].filter(n => n !== i)
  const { frame, curve, x, y } = axes('Energy (J)', 'Tilt from spin axis (degrees)', [0.5, 1, 1.5, 2], 60)
  const energy = j => spinEnergy(i, j, 60)
  const correct = i === 2 ? 0 : i === 1 ? 1 : 2
  return {
    reference: frame + dot(x(0), y(2/i)),
    observation: curve(t => spinEnergy(i, a, t)) + curve(t => spinEnergy(i, b, t), 'study-tangent'),
    setup: 'Start at ' + number(2/i) + ' J. Tilt L toward the axis of moment ' + a + ' (solid) or ' + b + ' (dashed), in kg·m².',
    correct,
    hints: ['A saddle needs both a higher and a lower energy nearby.', 'A maximum needs both tilts to lower energy.', 'A minimum needs both tilts to raise energy.'],
    why: 'At 60° the energies are ' + number(energy(a)) + ' J and ' + number(energy(b)) + ' J. ' +
      ['The curves split immediately. This is a saddle.', 'Both tilts lower energy. The starting energy is a maximum.', 'Both tilts raise energy. The starting energy is a minimum.'][correct]
  }
}

const additions = [[[1, 0], [0, -1]], [[1, 0], [0, 1]], [[0, -1], [1, 0]], [[0, 1], [1, 0]], [[1, -1], [1, 1]]]
function flow(setting) {
  const [[p, q], [s, t]] = additions[setting]
  const flux = 4*(2+p+t), circulation = 4*(-4+s-q)
  const rows = pair([1+p, 2+q]) + ' and ' + pair([s-2, 1+t])
  let reference = label(160, 16, 'Velocities on the 2 m circle') +
    '<circle class="study-grid" cx="160" cy="119" r="55"/>' + dot(160, 119) + label(266, 119, 'East')
  let observation = ''
  for (let i = 0; i < 8; i++) {
    const x = 2*Math.cos(i*Math.PI/4), y = 2*Math.sin(i*Math.PI/4)
    const origin = [160+27.5*x, 119-27.5*y]
    const vector = (u, v, style) => arrow(origin, [origin[0]+6*u, origin[1]-6*v], style)
    reference += vector(x+2*y, -2*x+y, 'study-second')
    observation += vector((1+p)*x+(2+q)*y, (s-2)*x+(1+t)*y, 'study-first')
  }
  return {
    reference, observation, correct: Number(flux !== 8) + 2*Number(circulation !== -16),
    setup: 'Dashed arrows show (x + 2y, −2x + y) in m/s. At the east point the velocity is (2, −4) m/s.',
    hints: ['Test the trace and off-diagonal difference separately.', 'Check the off-diagonal difference as well as the trace.', 'Check the trace as well as the off-diagonal difference.', 'A changed arrow need not change either total.'],
    why: 'The new matrix has rows ' + rows + ' per second. The solid arrow at the east point gives ' +
      pair([2+2*p, -4+2*s]) + ' m/s. Flux is ' + flux + 'π and circulation is ' + number(circulation) + 'π m²/s. Multiply the divergence and curl by the disk area.'
  }
}

const thermalTime = capacity => 1/(1.5*(1/capacity+1/30))
export function thermalPair(capacity, t) {
  const mean = (capacity*20 + 30*60)/(capacity+30)
  const gap = 40*Math.exp(-t/thermalTime(capacity))
  return [mean - 30*gap/(capacity+30), mean + capacity*gap/(capacity+30)]
}
const probes = [10, 30, 60, 2]
function thermometer(setting) {
  const c = probes[setting], limit = thermalPair(c, Infinity)[0]
  const { frame, x, y, curve } = axes('Temperature (°C)', 'Time (s)', [20, 30, 40, 50, 60], 40)
  const tau = thermalTime(c)
  return {
    reference: frame + dot(x(0), y(20)) + dot(x(0), y(60)),
    observation: curve(t => thermalPair(c,t)[0]) + curve(t => thermalPair(c,t)[1], 'study-tangent'),
    setup: 'The probe starts at 20 °C and the sample at 60 °C. Only the probe capacity changes, here to ' + c + ' J/K.',
    correct: c < 30 ? 0 : c === 30 ? 1 : 2,
    hints: ['To pass 40 °C the probe must need less heat per kelvin than the sample.', 'Equal temperature changes require equal capacities.', 'Which object needs more energy per degree?'],
    why: 'The probe warms and the sample cools toward ' + number(limit) + ' °C. The gap falls to 1/e of its value every ' + number(tau) + ' s. ' +
      (c === 30 ? 'The probe never quite reaches 40 °C in finite time.' : 'The larger heat capacity pulls the final temperature closer to its starting value.')
  }
}

export const appliedFigures = {
  chargeSteps: investigation('calc-rc-charging', 'Can a simulation invent an oscillation?',
    'Start with zero charge. Take four forward Euler steps, each using the current at the start of the step.',
    'Step length', steps.map(h => h + ' ms'), 'How does the calculated charge approach its target?',
    ['Without overshoot', 'Alternating, with shrinking gaps', 'It fails to converge'],
    'The smooth curve is exact. The dashed line marks full charge. Dots are Euler samples, joined only to guide the eye.', charging),
  spinEnergy: investigation('lin-intermediate-axis', 'Tilt the angular momentum',
    'Compare possible launches with the same angular momentum magnitude, 2 kg·m²/s. Redistribute it between two principal axes.',
    'Starting moment', moments.map(i => i + ' kg·m²'), 'How does the energy change for small tilts toward the other two axes?',
    ['Up one way, down the other', 'Down both ways', 'Up both ways'],
    'Each point represents a separate launch. Energy stays constant during any one free flight.', rotation),
  hiddenFlow: investigation('field-mystery', 'What can the instruments miss?',
    'Add a linear flow to the dashed reference field. Each row gives the coefficients of x and y for one velocity component.',
    'Added rows (per second)', additions.map(rows => rows.map(pair).join(' then ')), 'Which instrument changes its reading?',
    ['Neither', 'Only the flux meter', 'Only the circulation meter', 'Both'],
    'Compare dashed and solid velocities at the same eight points. The scale is the same for both fields.', flow),
  thermalPair: investigation('dyn-thermal-pair', 'Choose a different probe',
    'Keep the starting temperatures, sample and thermal contact fixed. Compare the final reading with the midpoint of the starting temperatures.',
    'Probe heat capacity', probes.map(c => c + ' J/K'), 'Where is the common limit?',
    ['Above 40 °C', 'Exactly 40 °C', 'Below 40 °C'],
    'The solid curve follows the probe and the dashed curve follows the sample. Return to 10 J/K for the questions below.', thermometer)
}
