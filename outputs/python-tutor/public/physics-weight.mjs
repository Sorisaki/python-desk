import { arrow, dot, label, line, number, pair, svg } from './figure-kit.mjs'
import { frameTrace } from './math-figures-physics-linear.mjs'

// Project the same weight as in the crate example. Only the measuring axes turn.
export function weightAt(angle) {
  const { e1, e2, c, rebuilt } = frameTrace(angle, false, [0, -40])
  const [along, normal] = c
  return { angle, e1, e2, along, normal, rebuilt, length: Math.hypot(...c) }
}

function diagram(m, revealed, before) {
  const origin = [140, 95]
  const on = ([x, y], distance) => [140 + x * distance, 95 - y * distance]
  const tip = on([0, -1], 96)
  const ramp = '<g transform="translate(140 95) rotate(-' + m.angle + ')">' +
    line(-100, 16, 93, 16, 'ramp-edge') +
    Array.from({ length: 16 }, (_, i) => line(12*i-89, 16, 12*i-95, 23, 'study-grid')).join('') +
    '<rect x="-21" y="-15" width="42" height="30" rx="2" class="ramp-crate"/></g>'
  let body = line(24, 95, 256, 95, 'study-grid') + line(140, 24, 140, 191, 'study-grid') + ramp +
    arrow(origin, on(m.e1, 80), 'study-first') + arrow(origin, on(m.e2, 60), 'study-second') +
    label(...on(m.e1, 99), '+s') + label(...on(m.e2, 73), '+n') +
    label(12, 22, m.angle + '°', 'start', 'study-big')
  if (revealed) {
    const a = on(m.e1, m.along * 2.4), b = on(m.e2, m.normal * 2.4)
    body += line(...a, ...tip, 'mode-guide') + line(...b, ...tip, 'study-tangent') +
      arrow(origin, a, 'study-first') + arrow(origin, b, 'study-second')
    for (const [name, key, y, cls] of [['Along', 'along', 240, 'study-first'], ['Normal', 'normal', 269, 'study-second']]) {
      const end = value => 62 + Math.abs(value) * 3.55
      body += label(6, y + 4, name, 'start') + line(end(0), y, end(40), y, 'study-grid') +
        line(end(0), y, end(m[key]), y, 'weight-bar ' + cls) + dot(end(m[key]), y, 'study-dot', 3) +
        label(274, y + 4, number(m[key]) + ' N', 'end')
      if (before) body += line(end(before[key]), y - 8, end(before[key]), y + 8, 'study-axis weight-mark')
    }
  }
  body += arrow(origin, tip, 'study-vector') + dot(...origin) + label(140, 210, '40 N')
  return svg(280, revealed ? 286 : 220, 'Weight points vertically down as the axes turn through ' + m.angle + ' degrees.', body)
}

export const weightFigure = {
  title: 'One weight, two axes',
  afterProse: true,
  places: { lesson: ['physics-components'], parts: ['physics-components'] },
  prompt: 'Put the 40 N crate on a 30° ramp. Which component of weight has the greater magnitude?',
  predict: { kind: 'choice', explore: true, options: ['Along the ramp', 'Into the ramp', 'They are equal'], button: 'Resolve the weight' },
  controls: [{ type: 'range', name: 'Ramp angle (degrees)', key: 'angle', min: 0, max: 60, step: 5, value: 30 }],
  key: 'The solid +s axis runs uphill. The dashed +n axis points out of the ramp. Both components describe one force.',
  followUp({ angle, prediction }) {
    const trial = (target, question, reflect) => ({
      question, label: target ? 'Try ' + target + '°' : 'Flatten the ramp', values: { angle: target }, reflect
    })
    if (angle === 30 && prediction === 2) return trial(45, 'Where would your equal split work?',
      'If each component measured 20 N, what length would the two perpendicular components give?')
    if (angle === 30 && prediction === 0) return trial(60, 'Would the downhill component be larger on a steeper ramp?',
      'At what angle between 30° and 60° would the two lengths be equal?')
    if (angle === 0) return trial(45, 'What tilt would give two equal lengths?',
      'How large would each component be for a 60 N crate at 45°?')
    if (angle === 45) return trial(50, 'Tip the ramp a little farther. Which component grows?',
      'Which component would vanish if the ramp stood vertically?')
    if (angle > 30) return trial(90 - angle, 'What would swap the two lengths?',
      'Why do complementary angles exchange the projections?')
    return trial(0, 'Which component vanishes when the ramp lies flat?',
      'What if the ramp stood vertically? Predict the signed components before doing the calculation.')
  },
  draw({ angle, prediction, revealed, reference }) {
    const m = weightAt(angle)
    const before = reference && weightAt(reference.angle)
    const plot = diagram(m, revealed, before)
    if (!revealed) return { plot, result: 'In ground coordinates the weight is (0, −40) N. Picture its shadow on each tilted axis.' }
    const reason = angle === 0 ? 'The whole weight points into the surface.' :
      angle === 45 ? 'Both projections have the same length.' :
        angle > 45 ? 'The downhill component is larger.' : 'The component into the ramp is larger.'
    const feedback = angle === 30 && !before ? [
      'The 30° angle is measured from the horizontal. The downhill share uses sine.',
      'Correct. The normal axis is closer to vertical.',
      'Equal shares require equal angles to the two axes.'
    ][prediction] : reason
    const comparison = before ? ' The ticks mark ' + pair([before.along, before.normal]) + ' N at ' + before.angle + '°.' : ''
    const result = feedback + ' At ' + angle + '°, (−40 sin θ, −40 cos θ) ≈ ' + pair([m.along, m.normal]) +
      ' N. The length stays ' + number(m.length) + ' N.' + comparison
    return { plot, result }
  }
}
