// Pictures for the guided lesson on first-order equations (math-lesson-relaxation.mjs).
// The models are pure and exported, so tests/guided-lesson.test.mjs can check them against independent
// arithmetic. `relaxationFigures` follow the contract in figure-kit.mjs and carry `guided: true`, because
// the lesson places them itself. `relaxationArt` holds the pictures without controls.
import { arrow, dot, label, line, number, path, svg } from './figure-kit.mjs'
import { plot } from './guided-sketch.mjs'

export const gravity = 9.8
export const block = 'mp-calc-first-order-ode'
const slider = (key, name, min, max, value, step) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const fixed = (n, places = 2) => Number(n).toFixed(places).replace('-', '−')

// One climber on a brake that pulls back with b newtons per (m/s).
export function brakeModel(m, b, start = 0) {
  const tau = m / b, vt = m * gravity / b
  return { tau, vt, rate: v => gravity - v / tau, speed: t => vt + (start - vt) * Math.exp(-t / tau),
    fallen: t => vt * t + (start - vt) * tau * (1 - Math.exp(-t / tau)) }
}

// Hold each rate for a whole step, as a person does with a pencil.
export function handSteps({ tau, vt }, dt, count, start = 0) {
  const rows = []
  for (let i = 0, v = start; i <= count; i++) {
    const rate = (vt - v) / tau
    rows.push({ t: i * dt, v, rate, gap: vt - v })
    v += rate * dt
  }
  return rows
}

// Air drag alone: dv/dt = −kv². Each halving takes twice as long as the one before.
export const coast = (k, start) => ({ speed: t => start / (1 + k * start * t), reach: v => (1 / v - 1 / start) / k })

// A thermometer that starts at 15 °C and chases a target: one that stands still, one that falls by
// 0.03 °C every second, or one that swings by 1.5 °C once a minute.
const swing = 2 * Math.PI / 60
export function chase(kind, tau) {
  const decay = t => Math.exp(-t / tau), q = swing * tau
  return [
    { target: () => 12, reading: t => 12 + 3 * decay(t) },
    { target: t => 15 - 0.03 * t, reading: t => 15 - 0.03 * (t - tau * (1 - decay(t))) },
    { target: t => 15 + 1.5 * Math.sin(swing * t), reading: t => 15 + 1.5 * (Math.sin(swing * t) - q * Math.cos(swing * t) + q * decay(t)) / (1 + q * q),
      size: 1.5 / Math.hypot(1, q), delay: Math.atan(q) / swing }
  ][kind]
}

// Tea in a thin cup, and the thermometer put into it. Temperatures are measured from the room, at 20 °C.
export const tea = { liquid: t => 60 * Math.exp(-t / 300), reading: t => 60 / 0.9 * (Math.exp(-t / 300) - Math.exp(-t / 30)), peak: Math.log(10) / 0.03 }

// ---------- Read the equation: slope marks ----------------------------------------------------------
const standard = brakeModel(70, 350)
function fieldFigure({ v0, show }) {
  const p = plot(360, 270, [0, 1], [0, 5]), ride = brakeModel(70, 350, v0), start = ride.rate(v0)
  const marks = []
  for (let t = 0.05; t < 1; t += 0.1) for (let v = 0.25; v < 5; v += 0.5) {
    const dx = p.x(1) - p.x(0), dy = (p.y(0) - p.y(1)) * standard.rate(v), size = Math.hypot(dx, dy), half = 8
    marks.push(line(p.x(t) - half * dx / size, p.y(v) + half * dy / size, p.x(t) + half * dx / size, p.y(v) - half * dy / size, 'gl-mark'))
  }
  const steps = handSteps(standard, 0.05, 20, v0)
  const body = p.frame([0, 0.2, 0.4, 0.6, 0.8, 1], [0, 1, 2, 3, 4, 5], 'time (s)', 'speed, downward (m/s)') + marks.join('') +
    line(p.x(0), p.y(standard.vt), p.x(1), p.y(standard.vt), 'gl-level') + label(p.x(1) - 3, p.y(standard.vt) - 7, '1.96', 'end', 'gl-label gl-over') +
    (show === 1 ? p.curve(ride.speed, 'gl-curve') : '') +
    (show === 2 ? path(steps.map(s => [p.x(s.t), p.y(s.v)]), 'gl-curve') + steps.map(s => dot(p.x(s.t), p.y(s.v), 'gl-dot', 2.5)).join('') : '') +
    dot(p.x(0), p.y(v0), 'gl-dot', 5)
  const direction = Math.abs(start) < 0.05 ? 'so the speed stays where it is' : start > 0 ? 'so the speed rises' : 'so the speed falls'
  return { plot: svg(360, 270, 'Slope marks for dv/dt = 9.8 − 5v with a ride that starts at ' + number(v0) + ' m/s', body),
    result: 'Starting at ' + number(v0) + ' m/s, the rate is 9.8 − 5 × ' + number(v0) + ' = ' + number(start) + ' m/s², ' + direction + '.' +
      (show ? ' After 0.2 s the speed is ' + fixed(show === 1 ? ride.speed(0.2) : steps[4].v) + ' m/s, and after 1 s it is ' + fixed(show === 1 ? ride.speed(1) : steps[20].v) + ' m/s.' : ''),
    detail: '' }
}

// ---------- Two climbers, one clock -----------------------------------------------------------------
function designFigure({ m, b, t }) {
  const p = plot(360, 270, [0, 2], [0, 6]), ride = brakeModel(m, b), v = ride.speed(t), closed = 1 - Math.exp(-t / ride.tau)
  const reference = brakeModel(70, 350), same = m === 70 && b === 350
  // The first tangent runs from the origin to the terminal speed, and gets there at t = τ.
  const body = p.frame([0, 0.5, 1, 1.5, 2], [0, 1, 2, 3, 4, 5, 6], 'time (s)', 'speed (m/s)') +
    line(p.x(0), p.y(ride.vt), p.x(2), p.y(ride.vt), 'gl-level') +
    line(p.x(0), p.y(0), p.x(ride.tau), p.y(ride.vt), 'gl-tangent') + line(p.x(ride.tau), p.y(0), p.x(ride.tau), p.y(ride.vt), 'gl-drop') +
    label(p.x(ride.tau) + 5, p.y(0) - 7, 'τ', 'start', 'gl-label') +
    (same ? '' : p.curve(reference.speed, 'gl-curve-second')) + p.curve(ride.speed, 'gl-curve') +
    (ride.vt - v > 0.12 ? line(p.x(t), p.y(v), p.x(t), p.y(ride.vt), 'gl-gap') : '') + dot(p.x(t), p.y(v), 'gl-dot', 5)
  return { plot: svg(360, 270, 'Speed against time for a ' + m + ' kg climber on a ' + b + ' kg/s brake', body),
    result: 'Terminal speed ' + fixed(ride.vt) + ' m/s, time constant ' + fixed(ride.tau) + ' s. At ' + number(t) + ' s the speed is ' + fixed(v) +
      ' m/s, so ' + Math.round(100 * closed) + ' % of the gap has closed.',
    detail: '<p class="small">Within 5 % of the terminal speed after 3τ = ' + fixed(3 * ride.tau) + ' s, by which time the climber has fallen ' +
      fixed(ride.fallen(3 * ride.tau)) + ' m of the 12 m.</p>' }
}

// ---------- The whole ride --------------------------------------------------------------------------
const landing = 12 / standard.vt + standard.tau
function rideFigure({ t, beside }) {
  const landed = t >= landing, depth = Math.min(12, standard.fallen(t)), v = standard.speed(Math.min(t, landing)), pull = 350 * v
  const bagLands = Math.sqrt(24 / gravity), bagDepth = Math.min(12, gravity * t * t / 2), bagSpeed = gravity * Math.min(t, bagLands)
  const down = metres => 62 + metres * 22, x = 92, y = down(depth), scale = 38 / 686
  const wall = svg(190, 350, 'You have fallen ' + fixed(depth) + ' m of the 12 m wall', '<rect class="gl-wall" x="30" y="50" width="34" height="278"/>' +
    [0, 2, 4, 6, 8, 10, 12].map(m => line(64, down(m), 70, down(m), 'study-axis') + label(24, down(m) + 4, m, 'end', 'study-tick')).join('') +
    '<rect class="gl-drum" x="76" y="2" width="32" height="18" rx="5"/>' + line(x, 20, x, y - 41, 'gl-line') + person(x, y - 20) +
    arrow([x + 18, y - 18], [x + 18, y - 18 + 686 * scale], 'gl-weight') + (pull > 20 ? arrow([x + 18, y - 22], [x + 18, y - 22 - pull * scale], 'gl-brake') : '') +
    (beside ? '<rect class="gl-bag" x="148" y="' + (down(bagDepth) - 9).toFixed(1) + '" width="14" height="13" rx="3"/>' + label(155, 40, 'bag', 'middle', 'gl-small') : '') +
    '<rect class="gl-mat" x="22" y="328" width="160" height="9" rx="3"/>')
  const p = plot(360, 300, [0, 7], beside ? [0, 16] : [0, 2.5])
  const graph = svg(360, 300, 'Speed against time, up to ' + number(t) + ' s', p.frame([0, 1, 2, 3, 4, 5, 6, 7], beside ? [0, 4, 8, 12, 16] : [0, 0.5, 1, 1.5, 2, 2.5], 'time (s)', 'speed (m/s)') +
    line(p.x(0), p.y(standard.vt), p.x(7), p.y(standard.vt), 'gl-level') + (beside && t > 0 ? p.curve(s => gravity * s, 'gl-curve-second', 0, Math.min(t, bagLands)) : '') +
    (t > 0 ? p.curve(standard.speed, 'gl-curve', 0, Math.min(t, landing)) : '') + dot(p.x(Math.min(t, landing)), p.y(v), 'gl-dot', 5))
  return { plot: '<div class="gl-ride linked-plots">' + wall + graph + '</div>',
    result: (landed ? 'You reached the mat after ' + fixed(landing) + ' s, moving at ' + fixed(v) + ' m/s.' :
      'After ' + fixed(t) + ' s you have fallen ' + fixed(depth) + ' m and are moving at ' + fixed(v) + ' m/s. The brake pulls up with ' + Math.round(pull) + ' N, and your weight is 686 N.') +
      (beside ? t >= bagLands ? ' The bag hit the mat after ' + fixed(bagLands) + ' s at ' + fixed(bagSpeed, 1) + ' m/s.' : ' The bag has fallen ' + fixed(bagDepth) + ' m and is moving at ' + fixed(bagSpeed) + ' m/s.' : ''),
    detail: '' }
}

// ---------- Chase a moving target --------------------------------------------------------------------
function chaseFigure({ kind, tau }) {
  const p = plot(380, 280, [0, 200], [8, 17]), { target, reading, size, delay } = chase(kind, tau)
  const body = p.frame([0, 50, 100, 150, 200], [8, 10, 12, 14, 16], 'time (s)', 'temperature (°C)') + p.curve(target, 'gl-curve-second') + p.curve(reading, 'gl-curve') +
    (reading(200) - target(200) > 0.12 && kind === 1 ? line(p.x(200), p.y(target(200)), p.x(200), p.y(reading(200)), 'gl-gap') : '') + dot(p.x(0), p.y(15), 'gl-dot', 5)
  const gap = Math.abs(reading(200) - target(200))
  return { plot: svg(380, 280, 'A thermometer with a time constant of ' + tau + ' s and the air temperature it chases', body),
    result: kind === 2 ? 'The air swings by 1.50 °C either way. Once the start has faded, the reading swings by ' + fixed(size) + ' °C and turns round ' + fixed(delay, 1) + ' s after the air does.' :
      'After 200 s the air is at ' + fixed(target(200)) + ' °C and the thermometer reads ' + fixed(reading(200)) + ' °C. The gap is ' + fixed(gap) + ' °C' +
      (kind === 1 ? ', and 0.030 × ' + tau + ' = ' + fixed(0.03 * tau) + '.' : '.'),
    detail: '' }
}

export const relaxationFigures = {
  mpBrakeField: { guided: true, title: 'Let the equation draw the ride',
    prompt: 'Each short mark shows the slope that the equation gives at that speed. Set a starting speed of 4 m/s. Which way should the curve go? Decide, and then follow the marks.',
    controls: [slider('v0', 'Starting speed (m/s)', 0, 5, 0, 0.25), choice('show', 'Draw', ['Slope marks only', 'Follow the marks', 'Follow them in steps of 0.05 s'])],
    draw: fieldFigure, key: 'The dashed line is the speed at which the rate is zero. Marks above it slope down and marks below it slope up.',
    places: { lesson: [block], parts: [] } },
  mpBrakeDesign: { guided: true, title: 'Change the climber, change the brake',
    prompt: 'Predict what doubling the brake constant does to the terminal speed and to the settling time. Then find a heavier climber who still lands at 1.96 m/s.',
    controls: [slider('m', 'Climber (kg)', 40, 120, 70, 5), slider('b', 'Brake constant (kg/s)', 200, 700, 350, 50), slider('t', 'Time since letting go (s)', 0, 2, 0.2, 0.1)],
    draw: designFigure, key: 'The thick curve is your ride. Once you move a slider, a dashed curve keeps the first ride in view, with 70 kg and a brake constant of 350. The straight line follows the first acceleration and meets the terminal speed at t = τ.',
    places: { lesson: [block], parts: [] } },
  mpBrakeRide: { guided: true, title: 'Watch the whole ride',
    prompt: 'Before you press play, decide where on the wall you will stop speeding up. Then watch the pull arrow grow until it matches your weight. Run it again beside a chalk bag that was dropped at the same moment, with no brake.',
    controls: [slider('t', 'Time since letting go (s)', 0, 6.5, 0, 0.05), choice('beside', 'Fall beside you', ['Nothing', 'A dropped chalk bag'])],
    draw: rideFigure, key: 'Blue is your weight and bronze is the pull of the brake. The dashed level is 1.96 m/s. The numbers for the bag leave out air drag.',
    places: { lesson: [block], parts: [] } },
  mpMovingTarget: { guided: true, title: 'Chase a moving target',
    prompt: 'Let the air cool steadily and predict what doubling the time constant does to the gap. Then let the air swing. Look at the points where the reading turns round. What do they have in common?',
    controls: [choice('kind', 'The air temperature', ['Stays at 12 °C', 'Falls steadily', 'Swings once a minute'], 1), slider('tau', 'Time constant (s)', 5, 60, 20, 5)],
    draw: chaseFigure, key: 'The dashed curve is the air and the solid curve is the reading. Both start at 15 °C, except that the still air is at 12 °C from the beginning.',
    places: { lesson: [block], parts: [] } }
}

// ---------- Pictures without controls ---------------------------------------------------------------
const hold = (x, y, turn, tone) => '<ellipse class="gl-hold-' + tone + '" cx="' + x + '" cy="' + y + '" rx="7" ry="4.5" transform="rotate(' + turn + ' ' + x + ' ' + y + ')"/>'
function wall() {
  const holds = [[52, 330, 20, 1], [94, 306, -15, 2], [60, 278, 5, 3], [104, 250, 30, 1], [56, 226, -25, 2], [92, 196, 10, 3], [50, 170, 15, 1],
    [100, 148, -20, 2], [62, 118, 0, 3], [46, 92, 25, 1], [104, 74, -10, 2]].map(args => hold(...args)).join('')
  const climber = '<g class="gl-climber" transform="translate(0 -46)"><circle cx="158" cy="128" r="8"/><path d="M158 137 L161 163"/><path d="M159 143 L171 133 L170 118"/>' +
    '<path d="M159 144 L147 152 L136 147"/><path d="M161 163 L148 176 L132 175"/><path d="M161 163 L157 182 L141 192"/></g>'
  return svg(230, 372, 'A climber at the top of a 12 m wall, hanging from a line that runs up to a brake drum',
    '<path class="gl-wall" d="M30 350 L30 44 L112 44 L126 350 Z"/>' + holds +
    '<rect class="gl-drum" x="140" y="20" width="44" height="30" rx="6"/><circle class="gl-drum-core" cx="162" cy="35" r="8"/>' +
    line(112, 35, 140, 35, 'gl-bracket') + line(162, 50, 161, 112, 'gl-line') + climber +
    '<rect class="gl-mat" x="18" y="350" width="192" height="13" rx="3"/>' +
    line(204, 146, 204, 346, 'gl-measure') + line(199, 146, 209, 146, 'gl-measure') + line(199, 346, 209, 346, 'gl-measure') +
    label(197, 250, '12 m', 'end', 'gl-label') + label(192, 32, 'brake', 'start', 'gl-small'))
}

const person = (x, y) => '<g class="gl-climber"><circle cx="' + x + '" cy="' + (y - 15) + '" r="6"/><path d="M' + x + ' ' + (y - 8) + ' V' + (y + 8) +
  ' M' + (x - 10) + ' ' + (y - 3) + ' H' + (x + 10) + ' M' + (x - 7) + ' ' + (y + 20) + ' L' + x + ' ' + (y + 8) + ' L' + (x + 7) + ' ' + (y + 20) + '"/></g>'
function forces() {
  const scale = 72 / 686
  return '<div class="gl-panels">' + [0, 0.5, 1].map(v => {
    const pull = 350 * v, up = scale * pull
    const body = person(64, 54) + arrow([84, 54], [84, 54 + 72], 'gl-weight') + label(92, 114, '686 N', 'start', 'gl-small') +
      (pull ? arrow([84, 48], [84, 48 - up], 'gl-brake') + label(92, 48 - up / 2 + 4, number(pull) + ' N', 'start', 'gl-small') : '')
    const caption = v ? 'At ' + number(v) + ' m/s' : 'At the instant you let go'
    return '<figure>' + svg(150, 136, caption + ': weight 686 N down, brake ' + number(pull) + ' N up', body) + '<figcaption>' + caption + '</figcaption></figure>'
  }).join('') + '</div>'
}

export const standReadings = [[0.5, 175], [1, 350], [1.5, 525], [2, 700]]
function stand() {
  const p = plot(330, 220, [0, 2], [0, 800], { l: 46, r: 16, t: 30, b: 42 })
  return svg(330, 220, 'Pull of the brake against line speed. Four readings lie on a straight line through zero with slope 350 kg/s.',
    p.frame([0, 0.5, 1, 1.5, 2], [0, 200, 400, 600, 800], 'line speed (m/s)', 'pull (N)') +
    line(p.x(0), p.y(0), p.x(2), p.y(700), 'gl-level') + standReadings.map(([v, f]) => dot(p.x(v), p.y(f), 'gl-dot', 5)).join(''))
}

function gaps() {
  const rows = handSteps(standard, 0.05, 5), base = 190, scale = 140 / 1.96, step = 58
  return svg(360, 226, 'The gap to terminal speed after each step of 0.05 s: 1.96, 1.47, 1.10, 0.83, 0.62 and 0.47 m/s. Each bar is three quarters of the one before.',
    line(12, base, 354, base, 'study-axis') + rows.map((row, i) => {
      const x = 22 + i * step, height = row.gap * scale
      return '<rect class="gl-bar" x="' + x + '" y="' + (base - height).toFixed(1) + '" width="32" height="' + height.toFixed(1) + '" rx="3"/>' +
        label(x + 16, base - height - 7, fixed(row.gap), 'middle', 'gl-label') + label(x + 16, base + 17, fixed(row.t), 'middle', 'study-tick') +
        (i ? label(x - 13, base - rows[i - 1].gap * scale - 7, '×¾', 'middle', 'gl-ratio') : '')
    }).join('') + label(190, 222, 'time (s)') + label(6, 14, 'gap (m/s)', 'start'))
}

export const slackStart = Math.sqrt(2 * gravity * 1)
function slack() {
  const p = plot(360, 240, [0, 1], [0, 5])
  return svg(360, 240, 'Two rides on the same brake. From rest the speed rises to 1.96 m/s. From 4.43 m/s it falls to 1.96 m/s.',
    p.frame([0, 0.2, 0.4, 0.6, 0.8, 1], [0, 1, 2, 3, 4, 5], 'time since the line went tight (s)', 'speed (m/s)') +
    line(p.x(0), p.y(1.96), p.x(1), p.y(1.96), 'gl-level') + p.curve(brakeModel(70, 350).speed, 'gl-curve-second') +
    p.curve(brakeModel(70, 350, slackStart).speed, 'gl-curve') + label(p.x(0.2), p.y(3.3), 'after 1 m of slack', 'start', 'gl-label') +
    label(p.x(0.26), p.y(0.85), 'from rest', 'start', 'gl-label'))
}

function halving() {
  const bike = coast(0.005, 10), decay = t => 10 * 2 ** (-t / 20)
  const panel = (title, f, marks, caption) => {
    const p = plot(320, 220, [0, 150], [0, 10], { l: 34, r: 14, t: 30, b: 42 })
    return '<figure>' + svg(320, 220, title + ': ' + caption, p.frame([0, 50, 100, 150], [0, 2.5, 5, 10], 'time (s)', 'speed (m/s)') + p.curve(f, 'gl-curve') +
      marks.map(([t, v]) => line(p.x(t), p.y(0), p.x(t), p.y(v), 'gl-drop') + dot(p.x(t), p.y(v), 'gl-dot', 4.5)).join('')) +
      '<figcaption><strong>' + title + '</strong> ' + caption + '</figcaption></figure>'
  }
  return '<div class="gl-panels gl-panels-two">' +
    panel('Cyclist, dv/dt = −kv².', bike.speed, [[20, 5], [60, 2.5], [140, 1.25]], 'Halvings take 20 s, then 40 s, then 80 s.') +
    panel('Exponential decay.', decay, [[20, 5], [40, 2.5], [60, 1.25]], 'Every halving takes 20 s.') + '</div>'
}

function balloon() {
  return svg(230, 330, 'A balloon climbs at 5 m/s and carries a thermometer into colder air', [0, 1, 2, 3].map(i => '<rect class="gl-air-' + i + '" x="0" y="' + i * 78 + '" width="230" height="78"/>').join('') +
    line(0, 312, 230, 312, 'study-axis') + '<path class="gl-balloon" d="M104 34 C146 34 152 82 130 104 C118 116 112 122 110 128 L98 128 C96 122 90 116 78 104 C56 82 62 34 104 34 Z"/>' +
    line(104, 128, 104, 176, 'gl-line') + '<rect class="gl-probe" x="99" y="176" width="10" height="34" rx="5"/><circle class="gl-probe-bulb" cx="104" cy="212" r="8"/>' +
    arrow([168, 190], [168, 120], 'gl-brake') + label(178, 160, '5 m/s', 'start', 'gl-label') + label(14, 24, 'colder', 'start', 'gl-small') + label(14, 302, 'warmer', 'start', 'gl-small') + label(92, 200, 'T', 'end', 'gl-label'))
}

const wire = (...points) => path(points, 'gl-wire')
function circuit() {
  return svg(380, 214, 'A 9.0 V battery, a 22 kΩ resistor and a 100 µF capacitor in one loop, with an alarm across the capacitor',
    wire([60, 96], [60, 40], [128, 40]) + wire([204, 40], [320, 40], [320, 74]) + wire([60, 112], [60, 180], [320, 180], [320, 146]) + wire([256, 40], [256, 98]) + wire([256, 112], [256, 180]) +
    wire([128, 40], [134, 30], [146, 50], [158, 30], [170, 50], [182, 30], [194, 50], [204, 40]) +
    line(42, 96, 78, 96, 'gl-plate') + line(50, 112, 70, 112, 'gl-plate-thick') + line(236, 98, 276, 98, 'gl-plate') + line(236, 112, 276, 112, 'gl-plate') +
    '<rect class="gl-drum" x="292" y="74" width="56" height="72" rx="8"/><path class="gl-bell" d="M308 118 C308 92 332 92 332 118 Z"/>' + dot(320, 123, 'gl-dot', 4) +
    label(166, 20, '22 kΩ', 'middle', 'gl-label') + label(84, 109, '9.0 V', 'start', 'gl-label') + label(228, 108, '100 µF', 'end', 'gl-label') + label(320, 202, 'alarm at 6.0 V', 'middle', 'gl-small') + label(46, 88, '+', 'middle', 'gl-small'))
}

const probeReadings = [[0, 22], [10, 30], [20, 34]]
function probe() {
  const p = plot(380, 240, [0, 60], [20, 40]), [a, b, c] = probeReadings.map(([t, T]) => [p.x(t), p.y(T)])
  return svg(380, 240, 'Three readings: 22 °C at 0 s, 30 °C at 10 s and 34 °C at 20 s. What comes next is not shown.', p.frame([0, 10, 20, 30, 40, 50, 60], [20, 25, 30, 35, 40], 'time (s)', 'temperature (°C)') +
    line(b[0], b[1], b[0], a[1], 'gl-gap') + line(a[0], a[1], b[0], a[1], 'gl-drop') + line(c[0], c[1], c[0], b[1], 'gl-gap') + line(b[0], b[1], c[0], b[1], 'gl-drop') +
    label(b[0] + 8, (a[1] + b[1]) / 2 + 4, '+8', 'start', 'gl-label') + label(c[0] + 8, (b[1] + c[1]) / 2 + 4, '+4', 'start', 'gl-label') + label(p.x(40), p.y(36), '?', 'middle', 'gl-ratio') +
    [a, b, c].map(([x, y]) => dot(x, y, 'gl-dot', 5)).join(''))
}

function track() {
  const magnet = i => '<rect class="gl-magnet" x="' + (150 + i * 27) + '" y="112" width="20" height="16" rx="2"/>'
  return svg(400, 170, 'A train enters a row of magnets at 14 m/s and must leave it at 2 m/s. The length of the row is unknown.',
    line(8, 108, 392, 108, 'gl-rail-line') + [0, 1, 2, 3, 4, 5].map(magnet).join('') + '<rect class="gl-car" x="38" y="66" width="84" height="30" rx="7"/><rect class="gl-fin" x="52" y="96" width="56" height="10"/>' +
    dot(56, 100, 'gl-wheel', 7) + dot(104, 100, 'gl-wheel', 7) + arrow([60, 46], [130, 46], 'gl-weight') + label(94, 34, '14 m/s', 'middle', 'gl-label') +
    arrow([330, 46], [346, 46], 'gl-weight') + label(338, 34, '2 m/s', 'middle', 'gl-label') + line(150, 146, 305, 146, 'gl-measure') + line(150, 141, 150, 151, 'gl-measure') + line(305, 141, 305, 151, 'gl-measure') + label(228, 164, 'how long?', 'middle', 'gl-label'))
}

function cup() {
  return svg(230, 220, 'A thermometer stands in a cup of tea', '<path class="gl-tea" d="M50 96 H160 L150 188 H60 Z"/><path class="gl-cup" d="M44 76 H166 L154 196 H56 Z M165 100 C206 96 204 152 158 156"/>' +
    '<g transform="rotate(16 112 120)"><rect class="gl-probe" x="107" y="18" width="10" height="134" rx="5"/><circle class="gl-probe-bulb" cx="112" cy="156" r="9"/></g>' +
    '<path class="gl-line" d="M74 62 C66 50 82 42 74 28 M98 60 C90 48 106 40 98 26"/>' + line(30, 204, 190, 204, 'study-axis'))
}

// The reading turns round exactly where it meets the tea.
function teaPeak() {
  const p = plot(380, 250, [0, 300], [0, 60]), { liquid, reading, peak } = tea
  return svg(380, 250, 'The tea cools from 60 °C above the room. The reading climbs, meets the tea curve at 77 s and 46 °C, and then falls just behind it.',
    p.frame([0, 60, 120, 180, 240, 300], [0, 20, 40, 60], 'time (s)', 'temperature above the room (°C)') + p.curve(liquid, 'gl-curve-second') + p.curve(reading, 'gl-curve') +
    line(p.x(peak), p.y(0), p.x(peak), p.y(reading(peak)), 'gl-drop') + dot(p.x(peak), p.y(reading(peak)), 'gl-dot', 5) + label(p.x(peak) + 10, p.y(reading(peak)) - 10, 'highest reading', 'start', 'gl-label') +
    label(p.x(300), p.y(10), 'tea (dashed) and reading', 'end', 'gl-small'))
}

export const relaxationArt = { wall, forces, stand, gaps, slack, halving, balloon, circuit, probe, track, cup, teaPeak }
