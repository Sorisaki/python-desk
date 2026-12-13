import { dot, label, line, number, path, svg } from './figure-kit.mjs'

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

export const dynamicsFigures = {
  'dyn-stability': sweep('stability', 'Read a rate curve', 'Starting depth', ['1 cm', '4 cm', '9 cm'],
    'What will happen to the level just after this reading?', ['It rises', 'It stays fixed', 'It falls'],
    'The dot marks the starting rate. The horizontal axis shows depth, so this curve is not a movie of the motion.',
    setting => {
      const h = [1, 4, 9][setting]
      const rate = x => 2 - Math.sqrt(x)
      return {
        horizontal: 'Depth (cm)', vertical: 'Rate (cm/min)', end: 10, low: -1.5, high: 2,
        curves: [rate], markers: [[h, rate(h)]], correct: setting,
        setup: 'The tank holds 2 L/cm. At ' + h + ' cm compare the inlet of 4 L/min with an outlet of 2√h L/min.',
        why: 'The rate is ' + number(rate(h)) + ' cm/min. It falls with depth, passing through zero at 4 cm. Levels on either side move toward that mark.'
      }
    }),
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
