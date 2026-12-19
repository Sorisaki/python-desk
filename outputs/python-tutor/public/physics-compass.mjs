// Ørsted and Ampère. Keep east to the right in both views. Facing north,
// a northward current goes into the page and curls clockwise.
import { arrow, dot, label, line, path, svg } from './figure-kit.mjs'

export function compassModel({ south, above, cancel }) {
  const wire = 0.2 * 10 / 0.02 // μT for I in A and r in m
  const east = (south ? -1 : 1) * (above ? 1 : -1) * wire
  const north = cancel ? 0 : 25
  const angle = Math.atan2(east, north) * 180 / Math.PI
  const side = east < 0 ? 'west' : 'east'
  const bearing = north ? Math.round(Math.abs(angle)) + '° ' + side + ' of north' : 'due ' + side + ' (90°)'
  return { wire, east, north, angle, side, bearing }
}

const ring = (x, y, r, cls = 'study-axis') => dot(x, y, cls, r)
function endOn(x, y, out, r = 9) {
  const d = r * 0.44
  return ring(x, y, r, 'wire-section') + (out ? dot(x, y, 'wire-core', r * 0.32)
    : line(x - d, y - d, x + d, y + d, 'wire-cross') + line(x - d, y + d, x + d, y - d, 'wire-cross'))
}

function wireView({ south, above }, show) {
  const y = above ? 58 : 186, sign = south ? -1 : 1
  const heading = south ? '10 A out' : '10 A in'
  const sense = south ? 'Counterclockwise' : 'Clockwise'
  const tangent = (y, dir) => arrow([134, y], [134 + 56 * dir, y], 'study-vector') +
    label(134 + 67 * dir, y + 5, dir === 1 ? 'East' : 'West', dir === 1 ? 'start' : 'end')
  const body = label(134, 19, 'Facing north', 'middle', 'plate-title') +
    ring(134, 122, 64, show ? 'field-loop' : 'study-leg') +
    line(134, 122, 134, y, 'study-leg') + label(120, (y + 122) / 2 + 4, '2 cm', 'end') +
    endOn(134, 122, south, 12) + label(134, above ? 155 : 97, heading) +
    (show ? tangent(58, sign) + tangent(186, -sign) +
      arrow([198, 122 - 9 * sign], [198, 122 + 9 * sign], 'study-first') : '') +
    dot(134, y, 'plate-marker', 5) + label(134, above ? 44 : 208, 'Compass') +
    label(134, 233, show ? sense + ' field' : 'Which way does the field curl?')
  return svg(268, 242, (south ? '10 A toward you' : '10 A away from you') + '. The compass is 2 cm ' + (above ? 'above' : 'below') + ' the wire.' +
    (show ? ' ' + sense + ' field. ' + (south ? 'West above and east below.' : 'East above and west below.') : ''), body)
}

function needle(x, y, angle, length) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${length / 68})">
    <path class="needle-tail" d="M-6 0L0 68L6 0Z"/>
    <path class="needle-tip" d="M-6 0L0 -68L6 0Z"/>
    <path class="needle-facet" d="M0 -68L6 0L0 68Z"/>
    ${dot(0, 0, 'needle-pin', 5)}</g>`
}

function dial(m, show) {
  // The wire contribution lies along the dotted east-west diameter. Place
  // the Earth vector at its tip to make the small right triangle readable.
  const dx = m.east * 0.68, dy = -m.north * 0.68
  const ticks = Array.from({ length: 72 }, (_, i) =>
    `<path class="study-axis" transform="rotate(${5 * i} 134 122)" d="M134 32v${i % 3 ? 4 : 9}"/>`).join('')
  const bearing = show ? m.bearing : 'North tip  ·  ?'
  const a = m.angle * Math.PI / 180
  const body = label(134, 19, 'From above', 'middle', 'plate-title') +
    ring(134, 122, 93, 'compass-rim') + ring(134, 122, 90) + ticks +
    label(134, 57, 'N') + label(134, 200, 'S') + label(24, 127, 'W') + label(244, 127, 'E') +
    line(134, 61, 134, 184, 'study-leg') + line(56, 122, 212, 122, 'study-leg') +
    (show ? `<path class="bearing-arc" d="M134 87A35 35 0 0 ${dx > 0 ? 1 : 0} ${134 + 35 * Math.sin(a)} ${122 - 35 * Math.cos(a)}"/>` +
      (dy ? arrow([134, 122], [134 + dx, 122], 'study-second') +
        arrow([134 + dx, 122], [134 + dx, 122 + dy], 'study-first') : '') +
      needle(134, 122, m.angle, Math.hypot(dx, dy)) :
      arrow([134, 122], [134, 105], 'study-first') + label(134, 92, 'Earth') + dot(134, 122, 'needle-pin', 5)) +
    label(134, 233, bearing, 'middle', 'plate-title')
  return svg(268, 242, 'Compass seen from above. ' + (show ? 'The solid tip points ' + bearing : 'Earth’s field points north.'), body)
}

function reversals(s) {
  const cases = [0, 1].map(south => '<tr><th scope="row">' + (south ? 'South' : 'North') + '</th>' +
    [0, 1].map(above => {
      const m = compassModel({ south, above, cancel: s.cancel })
      return `<td${south === s.south && above === s.above ? ' aria-current="true"' : ''}>
        <svg viewBox="0 0 44 44" aria-hidden="true">${ring(22, 22, 20)}${line(22, 3, 22, 41, 'study-leg')}${needle(22, 22, m.angle, 18)}</svg>
        ${Math.round(Math.abs(m.angle))}° ${m.side}</td>`
    }).join('') + '</tr>').join('')
  return `<table class="wire-cases"><caption>Ørsted’s reversal · angle from north</caption>
    <thead><tr><th scope="col">Current</th><th scope="col">Below wire</th><th scope="col">Above wire</th></tr></thead>
    <tbody>${cases}</tbody></table>`
}

function draw(s) {
  const m = compassModel(s)
  const plot = '<div class="linked-plots">' + wireView(s, s.revealed) + dial(m, s.revealed) + '</div>'
  if (!s.revealed) return { plot, result: 'The compass is 2 cm below a 10 A wire. Earth contributes 25 μT north.' }
  const feedback = ['Yes. Earth keeps the tip a little north of west.', 'West is the wire’s contribution alone. Earth adds a northward component.', 'Look along the current. At the bottom of a clockwise circle the tangent points left.'][s.prediction]
  const result = `The wire adds ${m.wire} μT ${m.side}. With ${m.north} μT north, the needle points ${m.bearing}.`
  const detail = `<p>${!s.south && !s.above && !s.cancel ? feedback + ' ' : ''}Reverse just the current, then move the compass. Which change restores the first reading?</p>
    ${reversals(s)}
    <details class="study-disclosure"><summary>Ampère cancels the Earth</summary>
    <p>In September 1820, after seeing Arago repeat Ørsted’s experiment in Paris, André-Marie Ampère tried cancelling Earth’s influence. The needle turned perpendicular to the wire. Choose “Cancelled” to remove the northward arrow from this experiment.</p>
    <p>Ampère also wound wire into coils. He proposed that tiny circulating currents could account for the field of a permanent magnet.</p>
    <a href="https://www.lindahall.org/about/news/scientist-of-the-day/andre-marie-ampere/">Linda Hall Library · André-Marie Ampère</a></details>`
  return { plot, result, detail }
}

// Three right-hand rules compared on the same page. The long coil is
// sectioned through its axis, so currents through the page appear in pairs.
function fieldPatterns(reverse) {
  const sign = reverse ? -1 : 1
  const direction = reverse ? 'clockwise' : 'counterclockwise'
  const face = reverse ? 'into' : 'out of'
  const along = reverse ? 'left' : 'right'
  const wire = label(120, 19, 'Straight wire', 'middle', 'plate-title') +
    [26, 51, 88].map(r => ring(120, 120, r, 'field-loop') +
      arrow([120 + r, 120 + sign * 8], [120 + r, 120 - sign * 8], 'study-first')).join('') +
    endOn(120, 120, !reverse, 12)
  const loop = label(120, 19, 'One loop · face on', 'middle', 'plate-title') +
    ring(120, 120, 72, 'wire-loop') +
    [1, -1].map(side => arrow([120 + side * 72, 120 + side * sign * 10], [120 + side * 72, 120 - side * sign * 10], 'wire-current')).join('') +
    ring(120, 120, 16, 'field-loop') +
    (reverse ? line(113, 113, 127, 127, 'field-loop') + line(127, 113, 113, 127, 'field-loop') : dot(120, 120, 'field-core', 6))
  const coil = label(120, 19, 'Long coil · section', 'middle', 'plate-title') +
    [1, -1].map(side => {
      const y = 120 - 75 * side
      return `<path class="field-loop" d="M46 ${120 - 14 * side} C-8 ${120 - 14 * side} 0 ${y} 120 ${y} S248 ${120 - 14 * side} 194 ${120 - 14 * side}Z"/>` +
        arrow([132, 120 - 14 * side], [132 + sign * 24, 120 - 14 * side], 'study-first') +
        arrow([120 + sign * 10, y], [120 - sign * 10, y], 'study-first') +
        Array.from({ length: 10 }, (_, i) => endOn(39 + 18 * i, 120 - side * 29, sign === side, 7)).join('')
    }).join('') + arrow([120 - sign * 100, 120], [120 + sign * 100, 120], 'study-first')
  const panel = (body, text) => '<figure>' + svg(240, 218, text, body) + '<figcaption>' + text + '</figcaption></figure>'
  const descriptions = [`Current ${face} the page. The field circles ${direction}.`, `Current runs ${direction}. The field points ${face} the page.`, `Inside the coil the field points ${along}. Outside it returns the other way.`]
  return {
    plot: '<div class="linked-plots field-patterns">' + [wire, loop, coil].map((body, i) => panel(body, descriptions[i])).join('') + '</div>',
    result: 'A straight current makes circles. A loop sends the field through its centre. Many turns give nearly parallel field lines deep inside a long coil.',
    detail: '<p>The two rows are cuts through the same turns of wire. Follow a field line back outside the coil. The ends act as a pair of poles.</p>'
  }
}

export const compassFigures = {
  physWireCompass: {
    title: 'Which way will the north tip turn?',
    prompt: 'Look north along the wire, then look down at the compass. Predict the first reading before you change the arrangement.',
    predict: { kind: 'choice', explore: true, options: ['Partway west', 'Exactly west', 'Toward the east'], button: 'Check the needle' },
    controls: [
      { type: 'select', key: 'south', name: 'Current', options: ['10 A north', '10 A south'] },
      { type: 'select', key: 'above', name: 'Compass position', options: ['Below wire', 'Above wire'] },
      { type: 'select', key: 'cancel', name: 'Earth’s field', options: ['25 μT north', 'Cancelled'] }
    ],
    draw, afterProse: true, key: 'A cross points away from you and a dot points toward you. The dashed arrow shows the wire alone. The solid tip follows the sum.',
    places: { lesson: ['physics-magnetic-sources'] }
  },
  physFieldPatterns: {
    title: 'From a straight wire to a coil',
    prompt: 'Point your right thumb along the straight current, then curl your fingers along the loop current. Which direction does the thumb show in each case?',
    controls: [{ type: 'select', key: 'reverse', name: 'Current direction', options: ['Original', 'Reversed'] }],
    draw: s => fieldPatterns(s.reverse),
    key: 'Copper marks the current and green marks the field. A dot comes toward you and a cross goes away. The lines show direction, not measured field strength.',
    places: { parts: ['physics-magnetic-sources'] }
  }
}

// An oblique schematic of the lesson arrangement, not a facsimile.
// The columns of the projection are east and south. Lift the wire by
// 43 screen units so it passes directly above the pivot.
export function oerstedApparatus() {
  const marks = Array.from({ length: 72 }, (_, i) =>
    `<path class="study-axis" transform="rotate(${5 * i})" d="M0 -83v${i % 3 ? 4 : 9}"/>`).join('')
  const m = compassModel({ south: 0, above: 0, cancel: 0 })
  const dial = `<g transform="matrix(1 .22 -.54 .64 159 141)">
    <path class="wire-section" d="M-88 0v10a88 88 0 0 0 176 0V0Z"/>
    ${ring(0, 0, 88, 'compass-rim')}${ring(0, 0, 83)}${marks}
    ${line(0, -70, 0, 70, 'study-leg')}${line(-70, 0, 70, 0, 'study-leg')}
    ${needle(0, 0, m.angle, 73)}</g>`
  const stand = (x, y) => `<g transform="translate(${x} ${y})">
    <ellipse cy="43" rx="14" ry="6" class="wire-section"/>
    <path class="wire-section" d="M-4 0V43H4V0Z"/>${endOn(0, 0, true, 6)}</g>`
  const body = stand(231.9, 11.6) + dial + stand(86.1, 184.4) +
    line(69.9, 203.6, 237.3, 5.2, 'wire-loop') +
    arrow([188.7, 62.8], [207.6, 40.4], 'wire-current') +
    label(193, 23, 'Current north', 'end') + line(159, 98, 159, 139, 'study-leg') +
    line(92, 110, 56, 81, 'study-axis') + label(8, 72, 'North tip', 'start') +
    label(270, 171, 'East', 'start') + label(49, 121, 'West', 'end') +
    label(194, 225, 'Compass below the wire')
  return '<figure class="story-apparatus">' + svg(320, 240, 'A wire carries current north directly above the pivot of a horizontal compass. The north tip swings to the west.', body) +
    '<figcaption>The lesson arrangement, drawn from above at an angle. The wire passes over the pivot. The needle swings sideways.</figcaption></figure>'
}
