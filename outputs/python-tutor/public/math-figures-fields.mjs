// One measurement per experiment. Until a prediction is submitted the SVG
// shows the apparatus and the field, without the measured total.
import { arrow, label, line, number, svg } from './figure-kit.mjs'

const range = (key, name, min, max, value) => ({ type: 'range', key, name, min, max, value })
const select = (key, name, ...options) => ({ type: 'select', key, name, options, value: 0 })
const circle = (r, cls = 'study-curve') => `<circle cx="160" cy="112" r="${r}" class="${cls}"/>`
const preset = (label, values) => ({ label, values })
const point = (r, t) => [160 + r * Math.cos(t), 112 - r * Math.sin(t)]
const sample = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')

function lab(id, title, prompt, controls, presets, quantity, measure, key) {
  return {
    title, prompt, controls, presets, key,
    places: { lesson: ['mp-field-' + id], parts: ['field-' + id] },
    predict: { fields: [{ key: 'total', name: quantity, min: -999, max: 999 }], button: 'Test prediction' },
    draw(state) {
      const { body, setup, total, reasoning, diagnose, next } = measure(state)
      let result = setup
      if (state.revealed) {
        const [guess] = state.prediction
        const feedback = guess === total ? 'Correct.' : 'You predicted ' + number(guess) + '. ' + diagnose(guess)
        result = setup + ' ' + feedback + ' ' + reasoning + ' ' + next
      }
      return { plot: svg(320, 224, setup, body), result }
    }
  }
}

function ring({ n, j }) {
  // The selector stays valid as n changes.
  const k = j ? 1 : n
  const dr = 92 / n
  const setup = `Disk of radius ${n} m. The highlighted band runs from ${k - 1} to ${k} m. Each band is one metre wide.`
  return {
    setup,
    body: `<circle cx="160" cy="112" r="${(k - 0.5) * dr}" stroke="var(--accent)" stroke-opacity="0.3" fill="none" stroke-width="${dr}"/>` +
      sample(n, i => circle((i + 1) * dr)) +
      line(160, 112, 252, 112, 'study-rule') + label(267, 116, n + ' m', 'start'),
    total: 2 * k - 1,
    reasoning: `Area divided by π is ${k}² − ${k - 1}² = ${2 * k - 1} m².`,
    diagnose: g => g === k * k ? 'You counted the inner disk too.' : g === 2 * k ? 'The outside circumference overestimates the band. Use its middle radius.' : 'Subtract the two disk areas. Equal widths can hide very different circumferences.',
    next: 'Compare the two bands without changing the radius.'
  }
}

function gate({ tilt, area, side }) {
  const angle = [0, 60, 90, 120, 180][tilt]
  const t = angle * Math.PI / 180
  const normal = t + side * Math.PI
  const half = 28 + area * 6
  const total = Math.round(2 * area * Math.cos(normal))
  const setup = `Water moves right at 2 m/s. The gate has area ${area} m². Its chosen normal points ${angle + 180 * side}° counterclockwise from the flow.`
  return {
    setup, total,
    body: sample(5, i => arrow([14, 32 + i * 40], [66, 32 + i * 40], 'study-first')) +
      line(...point(half, t - Math.PI / 2), ...point(half, t + Math.PI / 2), 'study-curve') +
      arrow([160, 112], point(67, normal), 'study-vector') + label(...point(84, normal), 'n'),
    reasoning: `Normal speed = ${number(total / area)} m/s. Signed flow = ${number(total / area)} × ${area} = ${number(total)} m³/s.`,
    diagnose: g => g === -total ? 'Follow the arrow marked n to choose the sign.' : Math.abs(g) === 2 * area ? 'Full speed counts only for a normal parallel to the flow.' : 'Project onto n first, then multiply by the gate area.',
    next: 'Flip n alone. What changes about the water?'
  }
}

function flow({ a, b, r, reverse }, circulation) {
  const sign = reverse ? -1 : 1
  const scale = 25
  const size = r * scale
  const rate = circulation ? b : a
  const total = sign * 2 * rate * r * r
  const setup = `F = (ax − by, bx + ay, 0), a = ${number(a)}, b = ${number(b)}. Radius ${r}. Read ${circulation ? (reverse ? 'clockwise' : 'counterclockwise') : (reverse ? 'inward' : 'outward')} along the circle. The long marker sets the positive direction.`
  const field = sample(8, i => {
    const t = i * Math.PI / 4
    const [x, y] = point(size, t)
    return arrow([x, y], [x + 7 * r * (a * Math.cos(t) - b * Math.sin(t)), y - 7 * r * (b * Math.cos(t) + a * Math.sin(t))], 'study-first')
  })
  const marker = circulation ? arrow([274, 112 + 26 * sign], [274, 112 - 26 * sign], 'study-vector')
    : arrow([285 - 21 * sign, 112], [285 + 21 * sign, 112], 'study-vector')
  return {
    setup, total,
    body: circle(size) + field + marker + label(12, 19, 'R = ' + r, 'start'),
    reasoning: `Signed ${circulation ? 'tangential' : 'normal'} speed = ${number(sign * rate * r)}. Multiply by 2π × ${r} to get ${number(total)}π. The ${circulation ? 'curl component' : 'divergence'} is ${number(2 * rate)} before orientation.`,
    diagnose: g => g === -total ? 'Check the direction marker at the right edge.' :
      g === sign * 2 * (circulation ? a : b) * r * r ? 'You used the perpendicular measurement. Resolve the arrow at (R, 0).' :
        'One R comes from speed and one from circumference. The derivative alone is a density.',
    next: `Change ${circulation ? 'a' : 'b'} alone and explain why this total survives.`
  }
}

function vortex({ r, core, both }) {
  const speed = radius => core ? radius : 1 / radius
  const vectorScale = core ? 10 : 24
  const loop = (radius, direction) => circle(26 * radius) + sample(8, i => {
    const t = (i + 0.5) * Math.PI / 4
    const [x, y] = point(26 * radius, t)
    return arrow([x, y], [x - vectorScale * speed(radius) * Math.sin(t), y - vectorScale * speed(radius) * Math.cos(t)], 'study-first')
  }) + arrow([160 + direction * 12, 112 - 26 * radius], [160 - direction * 12, 112 - 26 * radius], 'study-vector')
  const outer = r * speed(r)
  const setup = `Counterclockwise speed ${core ? 'r' : '1/r'}. Outer path counterclockwise at R = ${r}.${both ? ' Include the clockwise inner path at radius 1.' : ' Trace only the outer path.'} ${core ? 'Smooth centre.' : 'Centre excluded.'}`
  return {
    setup, total: 2 * (outer - both),
    body: loop(r, 1) + (both ? loop(1, -1) : '') + label(160, 116, core ? '0' : '×'),
    reasoning: `In multiples of π the outer path contributes 2 × ${r} × ${core ? r : '(1/' + r + ')'} = ${2 * outer}. ${both ? 'Subtract 2 for the inner path.' : 'There is no inner path in this measurement.'} Total = ${2 * (outer - both)}π.`,
    diagnose: g => both && g === 2 * (outer + 1) ? 'The two paths have opposite orientations.' : !core && !both && g === 0 ? 'A disk through the missing centre fails the smoothness test.' : 'Multiply speed by circumference on each selected path separately.',
    next: 'Switch speed laws. Does moving the outer path still preserve its contribution?'
  }
}

const flowControls = (name, ...options) => [
  range('a', 'Expansion a', -1, 1, 1), range('b', 'Spin b', -1, 1, 1),
  range('r', 'Radius R', 1, 3, 2), select('reverse', name, ...options)
]
const flows = [preset('Pure spin', { a: 0, b: 1 }), preset('Sink', { a: -1, b: 0 }), preset('Spiral', { a: 1, b: -1 })]

export const fieldFigures = {
  'field-rings': lab('rings', 'Weigh a painted band', 'Predict the coefficient of π in the area of the shaded band.',
    [range('n', 'Radius (m)', 2, 6, 4), select('j', 'Band', 'Outermost', 'Innermost')], [],
    'Area / π (m²)', ring, 'The disk fills the frame at every radius. The rings have equal radial widths.'),
  'field-gate': lab('gate', 'Turn a gate in a current', 'How much water crosses each second? Give a signed whole number.',
    [{ ...select('tilt', 'Tilt', '0°', '60°', '90°', '120°', '180°'), value: 1 }, range('area', 'Area (m²)', 1, 4, 3), select('side', 'Normal', 'As tilted', 'Reversed')],
    [preset('Face on', { tilt: 0, side: 0 }), preset('Edge on', { tilt: 2, side: 0 })],
    'Flow (m³/s)', gate, 'Side view. The bar is the gate, n is its normal. The arrow length for n is fixed.'),
  'field-source': lab('source', 'Measure a leak', 'A cylinder has height 1. Predict the signed flow through its curved wall, divided by π.',
    flowControls('Wall normal', 'Outward', 'Inward'), flows, 'Flux / π', s => flow(s, false),
    'Top view. Short arrows sample the velocity. The field is horizontal throughout the cylinder.'),
  'field-spin': lab('spin', 'Take a loop integral', 'Use the same current. Predict the circulation around the rim divided by π.',
    flowControls('Path', 'Counterclockwise', 'Clockwise'), flows, 'Circulation / π', s => flow(s, true),
    'Top view. Compare the short velocity arrows with the direction marker on the right.'),
  'field-hole': lab('hole', 'Trace a whirlpool', 'Predict the sum of the selected circulations divided by π.',
    [range('r', 'Outer radius', 2, 3, 2), select('core', 'Speed law', 'Inverse radius', 'Solid rotation'), select('both', 'Paths', 'Outer only', 'Both rims')], [],
    'Total / π', vortex, 'The arrow along the top of each circle marks traversal. Other arrows show the flow. A cross marks a missing point.')
}
