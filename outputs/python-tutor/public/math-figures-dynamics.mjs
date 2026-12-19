import { arrow, dot, label, line, number, path, svg } from './figure-kit.mjs'

// Show only the axes and the chosen apparatus setting until the prediction.
// A second, dashed trace always has a different line style as well as colour.
function sweep(slug, title, name, settings, prompt, options, key, measure) {
  return {
    title, prompt, key,
    controls: [{ type: 'select', key: 'setting', name, options: settings, value: 0 }],
    places: { lesson: ['mp-dyn-' + slug], parts: ['mp-dyn-' + slug + '-lab'] },
    predict: { kind: 'choice', options, button: 'Reveal the trace' },
    draw({ setting, prediction, revealed }) {
      const { horizontal, vertical, end, low, high, curves, markers, correct, why, setup } = measure(setting)
      const x = u => 44 + 248 * u / end
      const y = v => 184 - 150 * (v - low) / (high - low)
      let body = label(44, 18, vertical, 'start') + label(168, 222, horizontal) +
        line(44, 34, 44, 184, 'study-rule') + line(44, y(0), 292, y(0), 'study-rule')
      for (const v of new Set([low, 0, high])) body += label(35, y(v) + 4, number(v), 'end')
      for (const u of [0, end/2, end]) body += label(x(u), 202, number(u))
      let result = setup
      if (revealed) {
        for (const [index, f] of curves.entries()) {
          const points = Array.from({ length: 161 }, (_, i) => [x(end*i/160), y(f(end*i/160))])
          body += path(points, index ? 'study-tangent' : 'study-curve')
        }
        for (const [u, v] of markers) body += dot(x(u), y(v))
        result += (prediction === correct ? ' Correct. ' : ' Look again. ') + options[correct] + '. ' + why
      }
      return { plot: svg(320, 232, result, body), result }
    }
  }
}

// Measure a signed balance before translating it into a change in depth.
const depths = [1, 4, 9]
const outcomes = ['It rises', 'It stays fixed', 'It falls']
export function tankReading(h) {
  const inlet = 4, outlet = 2 * Math.sqrt(h), capacity = 2
  const rate = (inlet - outlet) / capacity
  return { h, inlet, outlet, capacity, rate, outcome: 1 - Math.sign(rate) }
}

function tankPlot(m, revealed, before) {
  const height = h => 115 - 9 * h
  const level = height(m.h)
  let tank = '<rect x="17" y="' + level + '" width="79" height="' + (115 - level) + '" class="tank-water"/>' +
    path([[16, 17], [16, 116], [97, 116], [97, 17]], 'study-axis') +
    line(17, level, 96, level, 'study-rule') +
    depths.map(h => line(9, height(h), 16, height(h), 'study-axis')).join('') +
    label(56, 135, m.h + ' cm') +
    label(124, 27, 'In   ' + m.inlet + ' L/min', 'start') +
    arrow([124, 42], [124 + m.inlet * 21, 42], 'study-first') +
    label(124, 80, 'Out   ' + (revealed ? m.outlet : '?') + ' L/min', 'start') +
    (revealed ? arrow([124, 95], [124 + m.outlet * 21, 95], 'study-second') : line(124, 95, 250, 95, 'study-grid'))
  if (before) tank += line(16, height(before.h), 97, height(before.h), 'mode-guide')
  if (revealed) {
    const x = h => 30 + 23 * h
    const y = rate => 218 - 22 * rate
    const curve = Array.from({ length: 101 }, (_, i) => [x(i/10), y(tankReading(i/10).rate)])
    tank += label(15, 156, 'Rate (cm/min)', 'start') + line(30, 170, 30, 248, 'study-axis') +
      line(30, 218, 263, 218, 'study-axis') +
      [-1, 0, 1, 2].map(r => label(23, y(r)+4, number(r), 'end')).join('') +
      depths.map(h => label(x(h), 262, h)).join('') + label(145, 282, 'Depth (cm)') +
      path(curve, 'study-curve') + line(x(m.h), y(m.rate), x(m.h), 248, 'study-now') + dot(x(m.h), y(m.rate), 'study-dot', 5)
    if (before) tank += dot(x(before.h), y(before.rate), 'plate-ghost', 5)
  }
  const description = 'Water at ' + m.h + ' cm.' + (revealed ? ' The outlet grows with depth. The rate crosses zero at 4 cm.' : '')
  return svg(280, revealed ? 291 : 146, description, tank)
}

const tank = {
  title: 'Will the water rise or fall?',
  prompt: 'Each extra centimetre holds 2 L. The tap delivers 4 L/min. At depth h in centimetres the drain takes 2√h L/min.',
  controls: [{ type: 'select', key: 'setting', name: 'Starting depth', options: depths.map(h => h + ' cm') }],
  places: { lesson: ['mp-dyn-stability'], parts: ['mp-dyn-stability-lab'] },
  predict: { kind: 'choice', options: outcomes, button: 'Reveal the trace' },
  key: 'Arrow lengths show flow. The graph measures rate against depth. Each point represents a different starting level.',
  followUp({ setting, prediction }) {
    const current = tankReading(depths[setting])
    const missed = prediction !== current.outcome
    const target = missed ? depths.findIndex(h => tankReading(h).outcome === prediction) : current.rate ? 1 : 0
    return {
      question: missed ? 'At which mark would your prediction hold?' :
        current.rate ? 'Can the water stop rising or falling while both flows continue?' :
          'Scoop out 6 L. Which flow responds to the change?',
      label: missed ? 'Find that depth' : 'Test at ' + depths[target] + ' cm', values: { setting: target },
      reflect: missed ? 'At 6 cm, which flow is larger? Use the curve to check your reasoning.' :
        'If the tank held 4 L per centimetre, would the balance depth change? What about the rate at 1 cm?'
    }
  },
  draw({ setting, prediction, revealed, reference }) {
    const m = tankReading(depths[setting])
    const before = reference && tankReading(depths[reference.setting])
    let result = 'At ' + m.h + ' cm, compare the two flows before dividing by the tank capacity.'
    if (revealed) {
      const verdict = prediction === m.outcome ? 'Correct. ' :
        ['A rise needs more water entering than leaving. ', 'A steady level needs equal flows. ', 'A fall needs more water leaving than entering. '][prediction]
      const comparison = before ? 'At ' + before.h + ' cm (ring), the rate was ' + number(before.rate) + ' cm/min. ' +
        (prediction === m.outcome ? 'Your prediction works here. ' : 'Only the outlet flow changes. ') : verdict
      result = comparison + 'At ' + m.h + ' cm, ' + m.inlet + ' L/min in and ' + m.outlet + ' L/min out give (' +
        m.inlet + ' − ' + m.outlet + ') ÷ ' + m.capacity + ' = ' + number(m.rate) + ' cm/min. ' + outcomes[m.outcome] + '.'
      if (!before) result += ' Below 4 cm the rate is positive. Above it the rate is negative. Both point toward balance.'
    }
    return { plot: tankPlot(m, revealed, before), result }
  }
}

export const dynamicsFigures = {
  'dyn-stability': tank,
  'dyn-damping': sweep('damping', 'Look for a crossing', 'Launch velocity', ['−9 mm/s', '−6 mm/s', '0 mm/s', '−12 mm/s'],
    'Will the pen cross zero after launch?', ['Once', 'Never', 'Repeatedly'],
    'The curve follows the pen. A dot marks any finite crossing.',
    setting => {
      const v = [-9, -6, 0, -12][setting]
      const b = v + 6
      const x = t => (3 + b*t) * Math.exp(-2*t)
      return {
        horizontal: 'Time (s)', vertical: 'Position (mm)', end: 2, low: -1, high: 3,
        curves: [x], markers: b < 0 ? [[-3/b, 0]] : [], correct: b < 0 ? 0 : 1,
        setup: 'Start at 3 mm with velocity ' + number(v) + ' mm/s. The repeated root is −2 per second.',
        why: 'The bracket starts at 3 mm and changes at ' + number(b) + ' mm/s. ' +
          (b < 0 ? 'It vanishes at ' + number(-3/b) + ' s. The pen reaches ' + number(x(-3/b + 0.5)) + ' mm at ' + number(-3/b + 0.5) + ' s before returning toward zero from below.' : 'It stays positive while the exponential decays.')
      }
    }),
  'dyn-resonance': sweep('resonance', 'Tune the drive', 'Damping coefficient', ['6 kg/s', '8 kg/s', '2 kg/s'],
    'Where is the largest displacement?', ['At zero frequency', 'Between 0 and 5 rad/s', 'At 5 rad/s'],
    'Solid shows displacement amplitude. Dashed shows mean power. Each is divided by its own maximum. Dots mark the two maxima.',
    setting => {
      const c = [6, 8, 2][setting]
      const amplitude = w => 12 / Math.hypot(25 - w*w, c*w)
      const peak = Math.sqrt(Math.max(0, 25 - c*c/2))
      const power = 72 / c
      return {
        horizontal: 'Drive (rad/s)', vertical: 'Fraction of peak', end: 10, low: 0, high: 1,
        curves: [w => amplitude(w) / amplitude(peak), w => c * (w * amplitude(w))**2 / (2 * power)],
        markers: [[peak, 1], [5, 1]], correct: peak ? 1 : 0,
        setup: 'A 12 N drive acts on 1 kg with stiffness 25 N/m and damping ' + c + ' kg/s.',
        why: 'The ruler peaks at ' + number(peak) + ' rad/s (' + number(amplitude(peak)) + ' m). The wattmeter peaks at 5 rad/s (' + power + ' W), where inertia cancels the spring term.'
      }
    }),
  'dyn-modes': sweep('modes', 'Watch the left cart', 'Right mass', ['3 kg', '1 kg', '0.5 kg'],
    'Which way is the left cart moving after half a relative cycle?', ['Left', 'Stationary', 'Right'],
    'Solid shows the left cart and dashed the right. The dot marks their common velocity at maximum compression.',
    setting => {
      const m = [3, 1, 0.5][setting]
      const v = 4/(1 + m)
      const relative = t => 4 * Math.cos(2 * Math.PI * t)
      return {
        horizontal: 'Fraction of a cycle', vertical: 'Velocity (cm/s)', end: 0.5, low: -2, high: 6,
        curves: [t => v + relative(t)*m/(1+m), t => v - relative(t)/(1+m)],
        markers: [[0.25, v]], correct: setting,
        setup: 'The spring starts relaxed. The 1 kg left cart travels right at 4 cm/s. The ' + m + ' kg right cart starts at rest.',
        why: 'Both pass through ' + number(v) + ' cm/s after a quarter cycle. At half a cycle the relative velocity has reversed. The readings are ' + number(2*v-4) + ' and ' + number(2*v) + ' cm/s.'
      }
    })
}
