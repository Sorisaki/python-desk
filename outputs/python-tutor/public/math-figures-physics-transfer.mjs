// Predict an observable before revealing a trace. All scenarios have whole-number answers.
import { dot, label, line, number, path, svg } from './figure-kit.mjs'
import { axes } from './math-physics-plot.mjs'

export const lag = (tau, t) => 2*tau*(1-Math.exp(-t/tau))
function probe(tau) {
  const { x, y, frame, curve } = axes('Rise above 20 °C (K)', 'Time (s)', [0,6,12,18,24], 12)
  const reading = t => 2*t - lag(tau,t)
  const answer = 2*tau
  return {
    answer, setup: 'The bath warms at 2 K/s. Both start at 20 °C. The time constant is ' + tau + ' s.',
    before: frame + curve(t => 2*t, 'study-tangent'),
    after: curve(reading) + line(x(12), y(24), x(12), y(reading(12)), 'study-rule') + dot(x(12),y(reading(12))),
    hint: guess => guess === 0 ? 'If the readings agreed, what would drive the probe to warm?' :
      guess === tau ? 'A time in seconds needs a rate to turn it into a temperature difference.' :
      'Try a constant gap. How fast would the probe have to warm?',
    result: 'After 12 s the probe has warmed by ' + number(reading(12)) + ' K. The gap is ' + number(lag(tau,12)) + ' K and tends to ' + answer +
      ' K because only that gap drives the probe at 2 K/s.'
  }
}

export function velocityError(s, bias) {
  return bias/s
}
function sensors(s) {
  const { x, y, frame, curve } = axes('North error (cm/s)', 'Bias on first meter (cm/s)', [0,100,200,300,400,500], 10)
  const answer = velocityError(s,10)
  return {
    answer, setup: 'The north components of the unit directions are +' + s + ' and −' + s + '. Biases are equal and opposite.',
    before: frame + dot(x(0), y(0)),
    after: curve(bias => velocityError(s,bias)) + dot(x(10), y(answer)) +
      label(x(10)-6, y(answer) + (answer === 500 ? 22 : -12), answer + ' cm/s', 'end'),
    hint: guess => guess === 0 ? 'Opposite biases cancel in the sum. Which component uses the difference?' :
      guess === 20 ? 'The difference contains two north contributions. How large is each coefficient?' :
      'Subtract the two rows to remove the east velocity. Then solve for the error.',
    result: 'The north error grows linearly from zero to ' + answer + ' cm/s. A 20 cm/s difference of biases is divided by ' + number(2*s) + '. The east estimate is unchanged.'
  }
}

export const radialField = (p, r) => r < 4 ? 16*(r/4)**(p+1) : 16*(4/r)**2
function charge(p) {
  const { x, y, frame } = axes('Field (N/C)', 'Radius (cm)', [0,4,8,12,16], 8)
  const segment = (start, style) => path(Array.from({length: 81}, (_, i) => {
    const r = start + i/20
    return [x(r),y(radialField(p,r))]
  }), style)
  const answer = radialField(p,2)
  return {
    answer, setup: 'Density varies as r to the power ' + p + '. The field falls from 16 N/C at 4 cm to 4 N/C at 8 cm.',
    before: frame + segment(4,'study-tangent') + dot(x(4),y(16)) + label(x(2),194,'2'),
    after: segment(0,'study-curve') + dot(x(2),y(answer)),
    hint: guess => guess === 64 ? 'The exterior formula assumes the full charge is enclosed. What fraction lies inside 2 cm?' :
      guess === 8 ? 'A linear interior field assumes a uniform volume density.' :
      'Count charge in thin spherical layers, then divide by the area at the measuring radius.',
    result: 'Inside, the field rises from zero as radius to the power ' + (p+1) + '. At half radius it is ' + answer + ' N/C. All three exterior curves coincide.'
  }
}

// Time is measured in half-lives of the angular velocity difference.
export function wheelSpeeds(b, time) {
  const mean = (16+3*b)/4
  const difference = (16-b)*2**(-time)
  return [mean + 3*difference/4, mean - difference/4]
}
function wheels(b) {
  const { x, y, frame, curve } = axes('Angular velocity (rad/s)', 'Elapsed half-lives', [-16,-8,0,8,16], 4)
  const [answer,other] = wheelSpeeds(b,1)
  const mean = (16+3*b)/4
  return {
    answer, setup: 'Wheel A starts at +16 rad/s and B at ' + number(b) + ' rad/s. B has three times the inertia of A.',
    before: frame + dot(x(0),y(16)) + dot(x(0),y(b)) + label(x(1),194,'1'),
    after: curve(t => wheelSpeeds(b,t)[0]) + curve(t => wheelSpeeds(b,t)[1], 'study-tangent') +
      dot(x(1),y(answer)) + dot(x(1),y(other)),
    hint: guess => guess === 8 ? 'The difference halves. A itself would halve only if the final speed were zero.' :
      guess === mean ? 'That is the common limit. Only one half-life has passed.' :
      'Combine the new angular velocity difference with conservation of angular momentum.',
    result: 'After one half-life A reads ' + answer + ' and B reads ' + number(other) +
      ' rad/s. Both approach ' + number(mean) + ' rad/s. ' + (b < 0
        ? 'A reverses after about 1.585 half-lives. B slows while continuing clockwise.'
        : 'A slows while B gains speed.')
  }
}

function experiment(id, title, prompt, control, settings, quantity, key, measure) {
  return {
    title, prompt, key, places: { lesson: [], parts: [id] },
    controls: [{ key: 'setting', type: 'select', name: control, options: settings.map(number), value: 0 }],
    predict: { fields: [{ key: 'reading', name: quantity, min: -9999, max: 9999 }], button: 'Compare readings' },
    draw({ setting, revealed, prediction }) {
      const { answer, before, after, setup, hint, result } = measure(settings[setting])
      const guess = prediction[0]
      const feedback = revealed ? (answer === guess ? 'Correct. ' : 'You predicted ' + number(guess) + '. ' + hint(guess) + ' ') + result + ' ' : ''
      return { plot: svg(320,224,feedback + setup,before + (revealed ? after : '')), result: feedback + setup }
    }
  }
}

export const transferFigures = {
  probeLag: experiment('probe-lag', 'Chase a moving temperature',
    'Enter the limiting gap between bath and probe for an ideal ramp continuing indefinitely.',
    'Time constant (s)', [3,1,5], 'Bath minus probe (K)',
    'Dashed shows the bath. Solid shows the probe. The vertical segment marks the gap at 12 s, before it settles.', probe),
  meterBias: experiment('meter-bias', 'How far off course?',
    'The first reading is high by 10 cm/s and the second low by 10 cm/s. Predict the resulting northward error.',
    'North component s', [0.1,0.5,0.02], 'North error (cm/s)',
    'The line shows the error as the opposite biases grow. Compare the slopes on these fixed axes.', sensors),
  cloudField: experiment('cloud-field', 'Look inside the cloud',
    'The outer reading stays fixed. Predict the outward electric field halfway to the surface.',
    'Density exponent p', [1,0,2], 'Field at 2 cm (N/C)',
    'Dashed shows the common exterior field. Solid shows the interior prediction, marked at half radius.', charge),
  wheelPair: experiment('wheel-pair', 'Read two tachometers',
    'The difference in angular velocities has just halved. Predict the reading on wheel A.',
    'Initial B (rad/s)', [0,-16,8], 'A after one half-life (rad/s)',
    'Solid follows A and dashed follows B. The dots at one half-life mark the two simultaneous readings.', wheels)
}
