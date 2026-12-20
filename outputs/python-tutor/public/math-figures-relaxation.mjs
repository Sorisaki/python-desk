// Pictures for the guided lesson on first-order equations (math-lesson-relaxation.mjs).
// The models are pure and exported, so tests/guided-lesson.test.mjs can check them against independent
// arithmetic. `relaxationFigures` follow the contract in figure-kit.mjs and carry `guided: true`, because
// the lesson places them itself. `relaxationArt` holds the pictures without controls.
import { arrow, dot, label, line, number, path, svg } from './figure-kit.mjs'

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

function plot(w, h, [x0, x1], [y0, y1], pad = { l: 42, r: 16, t: 30, b: 42 }) {
  const x = value => pad.l + (value - x0) * (w - pad.l - pad.r) / (x1 - x0)
  const y = value => h - pad.b - (value - y0) * (h - pad.t - pad.b) / (y1 - y0)
  const frame = (xs, ys, xName, yName) =>
    ys.map(v => line(x(x0), y(v), x(x1), y(v), 'gl-grid') + label(x(x0) - 8, y(v) + 4, number(v), 'end', 'study-tick')).join('') +
    line(x(x0), y(y0), x(x1), y(y0), 'study-axis') + line(x(x0), y(y0), x(x0), y(y1), 'study-axis') +
    xs.map(v => line(x(v), y(y0), x(v), y(y0) + 4, 'study-axis') + label(x(v), y(y0) + 18, number(v), 'middle', 'study-tick')).join('') +
    label((x(x0) + x(x1)) / 2, h - 5, xName) + label(6, 14, yName, 'start')
  const curve = (f, style, from = x0, to = x1) => path(Array.from({ length: 121 }, (_, i) => {
    const t = from + (to - from) * i / 120
    return [x(t), y(Math.max(y0, Math.min(y1, f(t))))]
  }), style)
  return { x, y, frame, curve }
}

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
  const rows = handSteps(standard, 0.05, 5), base = 190, scale = 140 / 1.96, step = 54
  return svg(360, 226, 'The gap to terminal speed after each step of 0.05 s: 1.96, 1.47, 1.10, 0.83, 0.62 and 0.47 m/s. Each bar is three quarters of the one before.',
    line(20, base, 350, base, 'study-axis') + rows.map((row, i) => {
      const x = 30 + i * step, height = row.gap * scale
      return '<rect class="gl-bar" x="' + x + '" y="' + (base - height).toFixed(1) + '" width="32" height="' + height.toFixed(1) + '" rx="3"/>' +
        label(x + 16, base - height - 7, fixed(row.gap), 'middle', 'gl-label') + label(x + 16, base + 17, fixed(row.t), 'middle', 'study-tick') +
        (i ? label(x - 11, base - rows[i - 1].gap * scale - 7, '×¾', 'middle', 'gl-ratio') : '')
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

export const relaxationArt = { wall, forces, stand, gaps, slack, halving }
