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
  const pull = 350 * v0, net = 686 - pull
  const force = svg(194, 270, 'At the start, weight is 686 N down and brake pull is ' + number(pull) + ' N up.',
    label(97, 18, 'Starting forces', 'middle', 'gl-label') +
    line(60, 164, 166, 164, 'gl-drop') + line(47, 40, 47, 164, 'gl-line') + climber(47, 164, 1.1) +
    arrow([85, 164], [85, 164 + 686 * 0.07], 'gl-weight') +
    (pull ? arrow([85, 164], [85, 164 - pull * 0.07], 'gl-brake') : '') +
    label(98, 155 - pull * 0.035, number(pull) + ' N', 'start', 'gl-label') +
    label(98, 194, '686 N', 'start', 'gl-label') +
    label(97, 251, 'Net ' + number(Math.abs(net)) + ' N' + (net > 0 ? ' down' : net < 0 ? ' up' : ''), 'middle', 'gl-label'))
  const direction = Math.abs(start) < 1e-10 ? 'so the speed stays where it is' : start > 0 ? 'so the speed rises' : 'so the speed falls'
  return { plot: '<div class="linked-plots gl-forces">' + force + svg(360, 270, 'Slope marks for dv/dt = 9.8 − 5v with a ride that starts at ' + number(v0) + ' m/s', body) + '</div>',
    result: 'Starting at ' + number(v0) + ' m/s, the rate is 9.8 − 5 × ' + number(v0) + ' = ' + number(start) + ' m/s², ' + direction + '.' +
      (show ? ' After 0.2 s the speed is ' + fixed(show === 1 ? ride.speed(0.2) : steps[4].v) + ' m/s, and after 1 s it is ' + fixed(show === 1 ? ride.speed(1) : steps[20].v) + ' m/s.' : ''),
    detail: '<p class="small">Weight 686 N down, brake ' + number(pull) + ' N up. ' + (net === 0 ? 'They balance. You keep moving down at a constant speed.' :
      'The net force is ' + number(Math.abs(net)) + ' N ' + (net < 0 ? 'up. You are still going down, but slowing.' : 'down. You speed up.')) + '</p>' }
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
      ' m/s, so ' + (closed > 0.99 ? 'more than 99' : Math.round(100 * closed)) + ' % of the gap has closed.',
    detail: '<p class="small">Within 5 % of the terminal speed after 3τ = ' + fixed(3 * ride.tau) + ' s, by which time the climber has fallen ' +
      fixed(ride.fallen(3 * ride.tau)) + ' m of the 12 m.</p>' }
}

// A terminal speed is a bound. Find the actual impact by following the distance
// until it crosses the wall height. From rest y(t) is between vt(t − τ) and vt t.
export function atMat(ride, height) {
  let lo = height / ride.vt, hi = lo + ride.tau
  for (let i = 0; i < 44; i++) {
    const t = (lo + hi) / 2
    if (ride.fallen(t) < height) lo = t
    else hi = t
  }
  return { time: hi, speed: ride.speed(hi) }
}

function wallHeightFigure({ height, setting }) {
  const b = [156.8, 470, 470.4, 471][setting]
  const light = brakeModel(40, b), heavy = brakeModel(120, b)
  const slow = atMat(light, height), fast = atMat(heavy, height)
  const p = plot(380, 276, [0, 12], [0, setting ? 3 : 8], { l: 42, r: 16, t: 42, b: 46 })
  // Trace the parametric curve (distance, speed), sampling densely near release.
  const track = (ride, style) => {
    const end = atMat(ride, 12).time
    return path(Array.from({ length: 121 }, (_, i) => {
      const t = end * (i / 120) ** 2
      return [p.x(ride.fallen(t)), p.y(ride.speed(t))]
    }), style)
  }
  const result = 'After ' + number(height) + ' m, the 40 kg climber lands at ' + fixed(slow.speed, 3) +
    ' m/s and the 120 kg climber at ' + fixed(fast.speed, 3) + ' m/s. The speed ratio is about ' + fixed(fast.speed / slow.speed) + ' to 1.'
  return { plot: svg(380, 276, result,
    p.frame([0, 2, 4, 6, 8, 10, 12], setting ? [0, 1, 2, 3] : [0, 2, 4, 6, 8], 'distance fallen (m)', 'speed (m/s)') +
    line(p.x(0), p.y(2.5), p.x(12), p.y(2.5), 'gl-level') +
    track(light, 'gl-curve') + track(heavy, 'gl-curve-second') +
    line(p.x(height), p.y(0), p.x(height), p.y(fast.speed), 'gl-drop') +
    dot(p.x(height), p.y(slow.speed), 'gl-dot', 5) + dot(p.x(height), p.y(fast.speed), 'gl-sphere gl-other', 5)),
    result, detail: '<p class="small">Terminal speeds · ' + fixed(light.vt, 3) + ' and ' + fixed(heavy.vt, 3) +
      ' m/s, always in the ratio 3 to 1. ' + (heavy.vt > 2.5 ? 'The heavier climber’s bound exceeds 2.5 m/s.' :
        'The bound holds for both climbers on any wall.') + '</p>' }
}

// ---------- The whole ride --------------------------------------------------------------------------
const landing = 12 / standard.vt + standard.tau, bagLands = Math.sqrt(24 / gravity)
const bagTick = Number(fixed(bagLands))
// The base of the bag and the climber’s feet start at the same mark on the ruler.
function chalkBag(x, bottom, scale = 1) {
  return '<g transform="translate(' + x + ' ' + bottom.toFixed(1) + ') scale(' + scale + ')">' +
    '<path class="gl-bag" d="M-6 -12 H6 L7 -4 Q7 0 3 0 H-3 Q-7 0 -7 -4 Z"/>' +
    '<path class="gl-wire" d="M-6 -12 H6 M-2 -12 Q-5 -18 -7 -15 Q-8 -12 -2 -12 L-9 -8"/>' +
    '<path class="gl-glint" d="M-4 -9 H-2 L-2 -3 Q-5 -3 -4 -9"/></g>'
}

function rideFigure({ t, beside }) {
  // As with a thermometer turn, sample each arrival at its nearest slider tick.
  const landed = t >= Number(fixed(landing)), impact = beside && t === bagTick
  const now = landed ? landing : impact ? bagLands : t
  const depth = landed ? 12 : standard.fallen(now), v = standard.speed(now), pull = 350 * v
  const bagDepth = Math.min(12, gravity * now * now / 2), bagSpeed = gravity * Math.min(now, bagLands)
  const down = metres => 68 + metres * 21, x = 92, y = down(depth), scale = 36 / 686
  const wall = svg(190, 362, 'You have fallen ' + fixed(depth) + ' m of the 12 m wall',
    cliff(28, 18, 39, 302) + rig(x, 17, 0.56, depth * 150) +
    [0, 2, 4, 6, 8, 10, 12].map(m => line(64, down(m), 70, down(m), 'study-axis') + label(24, down(m) + 4, m, 'end', 'study-tick')).join('') +
    line(x, 26, x, y - 18, 'gl-line') + climber(x, y - 18, 0.51) +
    '<rect class="gl-mat" x="22" y="320" width="160" height="9" rx="3"/>' +
    arrow([114, y - 16], [114, y - 16 + 686 * scale], 'gl-weight') +
    (pull > 0 ? arrow([114, y - 21], [114, y - 21 - pull * scale], 'gl-brake') : '') +
    (beside ? chalkBag(155, down(bagDepth)) + label(155, 40, 'bag', 'middle', 'gl-small') : '') +
    label(95, 354, 'distance (m)'))
  const p = plot(360, 300, [0, 7], beside ? [0, 16] : [0, 2.5])
  const points = Array.from({ length: 121 }, (_, i) => {
    const s = now * i / 120
    return [p.x(s), p.y(standard.speed(s))]
  })
  // The two areas partition the rectangle v_t × time. Both have units of distance.
  const shade = (speed, cls) => path([[p.x(0), p.y(speed)], ...points, [p.x(now), p.y(speed)]], cls)
  const graph = svg(360, 300, 'Speed against time. The area under your curve is ' + fixed(depth) + ' m.',
    shade(0, 'gl-distance') + shade(standard.vt, 'gl-missed') +
    p.frame([0, 1, 2, 3, 4, 5, 6, 7], beside ? [0, 4, 8, 12, 16] : [0, 0.5, 1, 1.5, 2, 2.5], 'time (s)', 'speed (m/s)') +
    line(p.x(0), p.y(standard.vt), p.x(7), p.y(standard.vt), 'gl-level') +
    (beside && now > 0 ? p.curve(s => gravity * s, 'gl-curve-second', 0, Math.min(now, bagLands)) : '') +
    (impact ? line(p.x(now), p.y(v), p.x(now), p.y(bagSpeed), 'gl-drop') + dot(p.x(now), p.y(bagSpeed), 'gl-sphere gl-other', 5) : '') +
    line(p.x(now), p.y(v), p.x(now), p.y(0), 'gl-drop') +
    path(points, 'gl-curve') + dot(p.x(now), p.y(v), 'gl-dot', 5) +
    (!beside && now >= 3 ? label(p.x(now / 2), p.y(0.95), fixed(depth) + ' m', 'middle', 'gl-label') : ''))
  return { plot: '<div class="gl-ride linked-plots">' + wall + graph + '</div>',
    result: impact ? 'The bag lands at ' + fixed(now, 4) + ' s. You’ve fallen ' + fixed(depth) + ' m and still have ' + fixed(12 - depth) +
      ' m to go. At that instant the bag is moving at ' + fixed(bagSpeed, 1) + ' m/s and you’re moving at ' + fixed(v) + ' m/s.' :
      (landed ? 'You reached the mat after ' + fixed(landing) + ' s, moving at ' + fixed(v) + ' m/s.' :
        'After ' + fixed(t) + ' s you have fallen ' + fixed(depth) + ' m and are moving at ' + fixed(v) + ' m/s. The brake pulls up with ' +
        (Math.round(pull) === 686 ? 'just under 686' : Math.round(pull)) + ' N, and your weight is 686 N.') +
      (beside ? now >= bagLands ? ' The bag hit the mat after ' + fixed(bagLands) + ' s at ' + fixed(bagSpeed, 1) + ' m/s.' : ' The bag has fallen ' + fixed(bagDepth) + ' m and is moving at ' + fixed(bagSpeed) + ' m/s.' : ''),
    detail: '<p class="small">Area under the curve · ' + fixed(depth, 3) + ' m. At terminal speed from the start you would cover ' +
      fixed(standard.vt * now, 3) + ' m in the same time. The shaded gap accounts for the other ' + fixed(standard.vt * now - depth, 3) + ' m.</p>' }
}

// ---------- Chase a moving target --------------------------------------------------------------------
// Locate actual turns, including the transient. At a turn the probe and air agree.
export function turns(tau) {
  const { target, reading } = chase(2, tau)
  const roots = []
  for (let a = 15; a < 200; a += 30) {
    let lo = a, hi = a + 15
    const rising = target(lo) > reading(lo)
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2
      if ((target(mid) > reading(mid)) === rising) lo = mid
      else hi = mid
    }
    if (lo <= 200) roots.push(lo)
  }
  return roots
}

function chaseFigure({ kind, tau, t = 30 }) {
  // A vertical segment compares temperatures now. A horizontal one asks when the air
  // last had the reading on the dial. Only a steadily falling target gets that ruler.
  const { target, reading, size, delay } = chase(kind, tau)
  const peaks = kind === 2 ? turns(tau) : []
  // Sample the exact turn at its nearest slider tick. The readout gives the finer time.
  const turn = peaks.find(at => Math.abs(at - t) < 0.05)
  if (turn !== undefined) t = turn
  const air = target(t), dial = reading(t), gap = dial - air, earlier = t - gap / 0.03
  const p = plot(380, 280, [0, 200], kind === 2 ? [13, 17] : [8, 17], { l: 40, r: 22, t: 30, b: 44 })
  const scale = kind === 2 ? [13, 14, 15, 16, 17] : [8, 10, 12, 14, 16]
  const body = p.frame([0, 50, 100, 150, 200], scale, 'time (s)', 'temperature (°C)') +
    p.curve(target, 'gl-curve-second') + p.curve(reading, 'gl-curve') +
    peaks.map(at => dot(p.x(at), p.y(reading(at)), 'gl-dot', 4)).join('') +
    line(p.x(t), p.y(scale[0]), p.x(t), p.y(17), 'gl-drop') +
    (kind === 1 ? line(p.x(earlier), p.y(dial), p.x(t), p.y(dial), 'gl-delay') +
      dot(p.x(earlier), p.y(dial), 'gl-other gl-sphere', 3.5) : '') +
    line(p.x(t), p.y(air), p.x(t), p.y(dial), 'gl-gap') +
    dot(p.x(t), p.y(air), 'gl-other gl-sphere', 5) + dot(p.x(t), p.y(dial), 'gl-dot', 4)
  const plotName = 'At ' + number(t) + ' s the air is at ' + fixed(air) + ' °C and the thermometer reads ' + fixed(dial) + ' °C.'
  const drift = ' The air had that temperature at ' + fixed(earlier, 1) + ' s, a delay of ' + fixed(t - earlier, 1) + ' s.'
  const sense = kind === 0 && gap < 0.005 ? 'within 0.005 °C of equilibrium' :
    turn !== undefined || gap === 0 ? 'flat' : Math.abs(gap) < 0.005 ? 'nearly flat' : gap > 0 ? 'falling' : 'rising'
  return { plot: svg(380, 280, plotName, body),
    result: plotName + ' The reading is ' + sense + '.' + (kind === 1 ? drift : ''),
    detail: '<p class="small">' + (kind === 2
      ? 'Dots mark turns at ' + peaks.map(at => fixed(at, 2)).join(', ') + ' s, where the air and dial agree. After the initial transient, the reading swings by ' + fixed(size) + ' °C either way. Its peaks come ' + fixed(delay, 1) + ' s after the peaks in the air.'
      : (kind === 0 && gap < 0.005 ? 'Gap below 0.005 °C.' : 'Gap now ' + fixed(gap) + ' °C.') + (kind === 1 ? ' Limiting gap 0.030 × ' + tau + ' = ' + fixed(0.03 * tau) + ' °C.' : ' The gap tends to zero.')) + '</p>' }
}

// A ten-second cold gust in otherwise steady air. Weight accumulated during
// the gust decays after it ends. The reading is continuous at both switches.
export function probeMemory({ start, tau, t }) {
  const elapsed = Math.max(0, t - start)
  const cold = -Math.expm1(-Math.min(elapsed, 10) / tau) * Math.exp(-Math.max(0, elapsed - 10) / tau)
  const initial = Math.exp(-t / tau)
  return { cold, initial, warm: Math.max(0, 1 - initial - cold), reading: 15 - 6 * cold }
}

function memoryFigure({ start, tau, t }) {
  const { cold, initial, warm, reading } = probeMemory({ start, tau, t })
  const end = start + 10, x = s => 42 + 5 * s, temp = v => 44 + 16 * (15 - v)
  const weight = s => 292 - 82 * Math.exp((s - t) / tau)
  const base = y => line(x(0), y, x(60), y, 'study-axis')
  const axis = [0, 10, 20, 30, 40, 50, 60].map(s =>
    line(x(s), 34, x(s), 292, 'gl-grid') + label(x(s), 310, s, 'middle', 'study-tick')).join('')
  // Include the exact switches in the polyline, even if the time step changes.
  const trace = Array.from({ length: 2 * t + 1 }, (_, i) =>
    [x(i / 2), temp(probeMemory({ start, tau, t: i / 2 }).reading)])
  const area = (left, right, cls) => right <= left ? '' : path([[x(left), 292],
    ...Array.from({ length: 61 }, (_, i) => {
      const s = left + (right - left) * i / 60
      return [x(s), weight(s)]
    }), [x(right), 292]], cls)
  const air = t >= start && t < end ? 9 : 15
  const result = 'At ' + t + ' s the air is at ' + air + ' °C and the probe reads ' + fixed(reading) +
    ' °C. The gust accounts for ' + fixed(100 * cold, 1) + '% of the weight.'
  const panel = axis + label(12, 19, 'Temperature (°C)', 'start', 'gl-label') +
    [9, 12, 15].map(v => label(34, temp(v) + 4, v, 'end', 'study-tick') + line(x(0), temp(v), x(60), temp(v), 'gl-grid')).join('') +
    '<rect x="' + x(start) + '" y="34" width="50" height="117" class="gl-missed"/>' +
    path([[x(0), temp(15)], [x(start), temp(15)], [x(start), temp(9)], [x(end), temp(9)],
      [x(end), temp(15)], [x(60), temp(15)]], 'gl-curve-second') +
    path(trace, 'gl-curve') + base(151) +
    label(12, 184, 'Weight per second', 'start', 'gl-label') +
    label(34, 215, '1/τ', 'end', 'study-tick') + label(34, 296, '0', 'end', 'study-tick') +
    line(x(0), 210, x(60), 210, 'gl-grid') +
    area(0, Math.min(start, t), 'gl-distance') + area(start, Math.min(t, end), 'gl-missed') +
    area(end, t, 'gl-distance') + base(292) +
    path(trace.map(([xPos], i) => [xPos, weight(i / 2)]), 'gl-curve') +
    [start, end].filter(s => s <= t).map(s => line(x(s), weight(s), x(s), 292, 'gl-gap')).join('') +
    line(x(t), 30, x(t), 151, 'gl-tangent') + line(x(t), 201, x(t), 292, 'gl-tangent') +
    dot(x(t), temp(reading), 'gl-dot', 5) + dot(x(t), weight(t), 'gl-dot', 4) +
    label(192, 330, 'time since launch (s)')
  const shares = [['Starting reading', initial], ['15 °C air', warm], ['9 °C gust', cold]]
  const detail = '<div class="gl-shares">' + shares.map(([name, fraction]) =>
    '<span>' + name + '<strong>' + fixed(100 * fraction, 1) + '%</strong></span>').join('') + '</div>' +
    '<p class="small">Gust from ' + start + ' to ' + end + ' s. The area under the lower curve gives the air’s total weight, ' +
    fixed(100 * (1 - initial), 1) + '%. The starting reading carries the rest.</p>'
  return { plot: svg(364, 338, 'Air and probe above, weight of earlier air temperatures below. ' + result, panel), result, detail }
}

// The same balance as the wall, in SI units. Radii are entered in micrometres.
// Water spheres in still air at 20 °C, neglecting buoyancy (Kleppner & Kolenkow §3.6).
export function waterDrop(microns) {
  const a = microns * 1e-6, mass = 4 * Math.PI * a ** 3 * 1000 / 3
  return brakeModel(mass, 6 * Math.PI * 1.8e-5 * a)
}

const cloudSky = `<rect class="gl-sky" width="302" height="288" rx="8"/>
  <circle cx="248" cy="45" r="25" class="gl-sun"/>
  <path class="gl-cloud" d="M0 62 V20 Q27 2 51 25 C70 -9 122 -5 134 25 Q159 12 178 37 Q205 29 223 56 H259 L270 62Z"/>
  <path class="gl-stratus" d="M0 61 V52 H24 Q38 31 59 46 Q84 22 103 44 Q126 36 132 55 H196 L218 61Z"/>
  <path class="gl-cloud" d="M212 110 Q221 88 247 94 Q263 64 302 76 V110Z M0 175 V134 Q26 120 40 152 Q59 146 69 164 L93 175Z"/>
  <path class="gl-range" d="M0 251 L36 208 48 216 81 179 115 216 143 193 170 211 242 144 264 172 302 143 V288 H0Z"/>
  <path class="gl-snow" d="M193 190 L242 144 264 172 243 162 238 175 232 168Z M48 216 L81 179 109 210 82 197 77 205 72 199Z"/>
  <path class="gl-range gl-near" d="M0 213 L66 228 142 265 194 249 260 207 302 192 V288 H0Z"/>
  <path class="gl-forest" d="M0 240 Q51 245 115 276 Q221 267 302 222 V288 H0Z"/>
  ${Array.from({ length: 18 }, (_, i) => {
    const x = i < 9 ? 5 + i * 8 : 294 - (i - 9) * 7
    const y = i < 9 ? 244 + i * 2 : 226 + (i - 9) * 4
    return `<path class="gl-forest" transform="translate(${x} ${y}) scale(${0.65 + (i % 3) * 0.23})" d="M0 -27 L4 -14 2 -14 6 -3 4 -3 8 6 H-8 L-4 -3 -6 -3 -2 -14 -4 -14Z"/>`
  }).join('')}`

function cloudFigure({ radius, minutes }) {
  const large = waterDrop(9), chosen = waterDrop(radius), seconds = minutes * 60
  const depth = model => model.fallen(seconds)
  const duration = minutes + (minutes === 1 ? ' minute' : ' minutes')
  const y = metres => 62 + 16 * metres
  const trail = (x, model, size, cls) => {
    const end = y(depth(model))
    return line(x, 62, x, end, 'gl-trail ' + cls) +
      dot(x, end, 'gl-sphere ' + cls, 4 + size * 0.75) +
      dot(x - 1 - size / 4, end - 1 - size / 4, 'gl-glint', 1 + size / 7) +
      label(x, 35, size + ' µm', 'middle', 'gl-label gl-over')
  }
  const sky = svg(302, 288, 'After ' + minutes + ' min the 9 µm drop has fallen ' + fixed(depth(large)) +
    ' m and the ' + radius + ' µm drop ' + fixed(depth(chosen)) + ' m.',
    cloudSky + [0, 3, 6, 9, 12].map(m => line(52, y(m), 272, y(m), 'gl-drop') +
      label(46, y(m) + 5, m + ' m', 'end', 'gl-label gl-over')).join('') +
    trail(118, large, 9, 'gl-large') + trail(206, chosen, radius, 'gl-other'))
  const p = plot(320, 288, [0, 5], [0, 10], { l: 35, r: 18, t: 36, b: 47 })
  const speed = model => ms => 1000 * model.speed(ms / 1000)
  const plotBody = p.frame([0, 1, 2, 3, 4, 5], [0, 2, 4, 6, 8, 10], 'time from release (ms)', 'speed (mm/s)') +
    p.curve(speed(large), 'gl-curve') + p.curve(speed(chosen), 'gl-curve-second') +
    label(p.x(4.95), p.y(8.8), radius === 9 ? 'both · 9 µm' : '9 µm', 'end', 'gl-label gl-over') +
    (radius === 9 ? '' : label(p.x(4.95), p.y(chosen.vt * 1000) + (radius === 8 ? 16 : -9), radius + ' µm', 'end', 'gl-label gl-over')) +
    [large, chosen].map((drop, i) => dot(p.x(drop.tau * 1000), p.y(speed(drop)(drop.tau * 1000)), 'gl-sphere ' + (i ? 'gl-other' : 'gl-large'), 4)).join('')
  const graph = svg(320, 288, 'First five milliseconds. Each dot marks one time constant, at 63% of terminal speed.', plotBody)
  const describe = (model, size) => size + ' µm · ' + fixed(model.tau * 1000, 3) + ' ms to reach 63% of ' + fixed(model.vt * 1000) + ' mm/s'
  return {
    plot: '<div class="gl-cloud-pair linked-plots"><figure><figcaption>First 5 milliseconds</figcaption>' + graph +
      '</figure><figure><figcaption>After ' + duration + '</figcaption>' + sky + '</figure></div>',
    result: 'In ' + duration + ' the 9 µm drop falls ' + fixed(depth(large)) + ' m. The ' + radius + ' µm drop falls ' +
      fixed(depth(chosen)) + ' m.' + (radius === 9 ? ' The paths match.' : ' The smaller drop settles sooner and falls more slowly.'),
    detail: '<p class="small">Solid · ' + describe(large, 9) + '.<br>Dashed · ' + describe(chosen, radius) + '.</p>'
  }
}

// Millikan, Nobel lecture (23 May 1924), Table 1, p. 57. The timed path is
// 1.303 cm. Use the printed means, not individual runs or the plate spacing.
const oilPath = 13.03, fallTime = 120.35, riseTimes = [67.73, 26.40, 16.50, 11.90]
function oilFigure({ baseline }) {
  // Down is positive. Moving the reference changes only the tails of the arrows.
  const fall = oilPath / fallTime, start = baseline ? fall : 0
  const velocities = riseTimes.map(seconds => -oilPath / seconds)
  const lengths = velocities.map(v => start - v)
  const ratios = lengths.map(length => fixed(length / lengths[0]) + '×')
  const y = v => 222 + 176 * v
  const guide = (v, name) => label(58, y(v) + (v === 0 ? 2 : 8), name, 'end', 'gl-label') +
    line(66, y(v), 350, y(v), v === start ? 'gl-curve' : 'gl-level')
  const guides = baseline ? [1, 2, 3, 4].map(n => line(66, y(fall - n * lengths[0]), 350, y(fall - n * lengths[0]), 'gl-drop')).join('') : ''
  const arrows = velocities.map((v, i) => {
    const x = 100 + 72 * i
    return arrow([x, y(start)], [x, y(v)], 'gl-weight') + dot(x, y(start), 'gl-dot') +
      label(x, y(v) - 7, ratios[i], 'middle', 'gl-label gl-over') +
      label(x, 271, fixed(riseTimes[i]) + ' s')
  }).join('')
  const result = (baseline ? 'The upward changes' : 'The rise speeds') + ' are ' +
    lengths.map(value => fixed(value, 4)).join(', ') + ' mm/s. In multiples of the first, these are ' +
    ratios.join(', ') + '.'
  return {
    plot: svg(360, 284, 'From left to right, mean rise times of ' + riseTimes.map(t => fixed(t)).join(', ') +
      ' seconds. ' + result, label(13, 24, '↑ rising (v &lt; 0)', 'start', 'gl-label') + guides + guide(0, 'Rest') + guide(fall, 'Fall') + label(58, 271, 'Rise', 'end', 'gl-label') + arrows),
    result,
    detail: ''
  }
}

// A phase line uses the state, not the time, as its horizontal coordinate.
function phaseFigure({ law, position }) {
  const [name, rate, root, end, limit] = [
    ['v', v => gravity - 5 * v, 1.96, 4, 11],
    ['x', x => 6 - 2 * x, 3, 6, 7],
    ['x', x => 2 * x - 6, 3, 6, 7]
  ][law]
  const p = plot(352, 258, [0, end], [-limit, limit], { l: 39, t: 32, r: 20, b: 78 })
  const state = position === 0 ? root : root + position * (law ? 1 : 0.8)
  const value = rate(state), units = law ? '' : ' m/s'
  const direction = position === 0 ? 'stays fixed' : value > 0 ? 'increases' : 'decreases'
  const result = 'At ' + name + ' = ' + number(state) + units + ', the rate is ' + number(value) + (law ? '' : ' m/s²') +
    '. The state ' + direction + '. Both arrows point ' + (law === 2 ? 'away from ' : 'towards ') + number(root) + units + '.'
  const flow = [0.25, 0.75].map(f => {
    const x = p.x(f * end), d = Math.sign(rate(f * end)) * 31
    return arrow([x - d, 211], [x + d, 211], 'gl-weight')
  }).join('')
  return { plot: svg(352, 258, result,
    p.frame(law ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4], law ? [-6, 0, 6] : [-10, 0, 10],
      law ? 'state x' : 'speed v (m/s)', law ? 'rate dx/dt' : 'acceleration dv/dt (m/s²)') +
    line(p.x(0), p.y(0), p.x(end), p.y(0), 'gl-tangent') + p.curve(rate, 'gl-curve') +
    line(p.x(root), p.y(0), p.x(root), p.y(-limit), 'gl-level') +
    line(p.x(0), 211, p.x(end), 211, 'gl-tangent') + flow + dot(p.x(root), 211, 'gl-dot', 5) +
    line(p.x(state), p.y(value), p.x(state), p.y(-limit), 'gl-gap') +
    [p.y(value), 211].map(y => dot(p.x(state), y, 'gl-sphere gl-other', 6)).join('')), result, detail: '' }
}

// Compare samples at the same time. A step number is not a time constant.
export function gapSteps(ratio) {
  return handSteps({ vt: 1, tau: 1 }, ratio, 8).map(row => row.gap)
}
function eulerFigure({ ratio }) {
  const gaps = gapSteps(ratio), factor = 1 - ratio
  const limit = Math.max(1, Math.ceil(Math.max(...gaps.map(Math.abs))))
  const p = plot(352, 273, [0, 8], [-1.09 * limit, 1.09 * limit], { l: 38, r: 19, t: 28, b: 92 })
  const scale = r => 38 + 118 * r
  const behaviour = ratio < 1 ? 'The gap shrinks on the same side.' : ratio === 1 ? 'One step erases the gap.' :
    ratio < 2 ? 'The gap changes sign and shrinks.' : ratio === 2 ? 'It alternates forever with unchanged size.' : 'The gap changes sign and grows.'
  const result = 'Multiplier ' + number(factor) + '. ' + behaviour + ' After 8 steps the signed gap is ' +
    Number(gaps[8].toPrecision(4)) + ' times the starting gap.'
  const body = p.frame([0, 2, 4, 6, 8], [-limit, 0, limit], 'step size Δt / τ', 'gap / initial gap') +
    label(175, 216, 'step number', 'middle', 'gl-label') +
    line(38, p.y(0), 333, p.y(0), 'gl-tangent') +
    p.curve(n => Math.exp(-n * ratio), 'gl-curve-second') +
    path(gaps.map((v, n) => [p.x(n), p.y(v)]), 'gl-curve') +
    gaps.map((v, n) => dot(p.x(n), p.y(v), 'gl-dot', 4)).join('') +
    line(scale(0), 231, scale(2), 231, 'gl-weight') + line(scale(2), 231, scale(2.5), 231, 'gl-brake') +
    [0, 1, 2, 2.5].map(r => line(scale(r), 226, scale(r), 236, 'gl-tangent') + label(scale(r), 248, number(r))).join('') +
    dot(scale(ratio), 231, 'gl-sphere gl-other', 6)
  return { plot: svg(352, 273, result, body), result,
    detail: '<p class="small">Signed gaps at steps 0 to 8 · ' + gaps.map(g => Number(g.toPrecision(3))).join(', ') + '.</p>' }
}

function dragFigure({ elapsed }) {
  const linear = t => 1 - Math.exp(-t), quadratic = Math.tanh
  const chart = log => {
    const p = plot(308, 232, [0, 4], log ? [-8, 0] : [0, 1], { l: 43, r: 17, t: 34, b: 47 })
    const y = v => log ? Math.log1p(-v) : v
    const title = log ? 'ln (1 − v / vₜ)' : 'speed v / vₜ'
    return svg(308, 232, title + ' at the selected time. Linear ' + fixed(y(linear(elapsed)), 3) + ', quadratic ' + fixed(y(quadratic(elapsed)), 3),
      p.frame([0, 1, 2, 3, 4], log ? [-8, -6, -4, -2, 0] : [0, 0.5, 1], 'time × g / vₜ', title) +
      line(p.x(elapsed), p.y(log ? -8 : 0), p.x(elapsed), p.y(log ? 0 : 1), 'gl-level') +
      [linear, quadratic].map((f, i) => p.curve(t => y(f(t)), i ? 'gl-curve-second' : 'gl-curve') +
        dot(p.x(elapsed), p.y(y(f(elapsed))), i ? 'gl-sphere gl-other' : 'gl-dot', 4)).join(''))
  }
  return { plot: '<div class="gl-cloud-pair linked-plots">' + chart(false) + chart(true) + '</div>',
    result: 'At ' + fixed(elapsed * 14 / gravity) + ' s the linear model gives ' + fixed(14 * linear(elapsed)) +
      ' m/s and the quadratic model gives ' + fixed(14 * quadratic(elapsed)) + ' m/s.',
    detail: '<p class="small">Log of the remaining fraction · linear ' + fixed(-elapsed, 3) + ', quadratic ' + fixed(Math.log1p(-quadratic(elapsed)), 3) + '.</p>' }
}

// Same fraction left, with a different clock and ruler in each panel.
export const clocks = [
  ['Climber', 0, 1.96, 'm/s', 0.2, 's'],
  ['Capacitor', 0, 9, 'V', 2.2, 's'],
  ['Cooling drink', 80, 20, '°C', 10 / Math.LN2, 'min'],
  ['Carbon-14', 100, 0, '%', 5600 / Math.LN2, 'yr']
]
function sharedFigure({ elapsed }) {
  const left = Math.exp(-elapsed), readings = []
  const charts = clocks.map(([name, start, end, unit, tau, clock]) => {
    const p = plot(290, 173, [0, 4], [0, 1], { l: 53, r: 16, t: 41, b: 39 })
    const value = end + (start - end) * left
    const fraction = t => end > start ? 1 - Math.exp(-t) : Math.exp(-t)
    const describe = name + ' · ' + number(value) + ' ' + unit + ' at ' + number(elapsed * tau) + ' ' + clock
    readings.push(describe)
    const at = y => label(45, p.y(y) + 5, number(y ? Math.max(start, end) : Math.min(start, end)), 'end')
    return svg(290, 173, describe + '. Target ' + end + ' ' + unit + '.',
      label(10, 19, name + ' (' + unit + ')', 'start', 'gl-label') +
      label(280, 19, 'τ = ' + number(tau) + ' ' + clock, 'end') +
      line(53, 41, 53, 134, 'study-axis') + line(53, 134, 274, 134, 'study-axis') +
      line(53, p.y(end > start ? 1 : 0), 274, p.y(end > start ? 1 : 0), 'gl-level') +
      line(p.x(1), 41, p.x(1), 134, 'gl-drop') + at(0) + at(1) +
      [0, 1, 2, 3, 4].map(n => label(p.x(n), 155, n ? (n === 1 ? 'τ' : n + 'τ') : '0')).join('') +
      p.curve(fraction, 'gl-curve') + line(p.x(elapsed), 41, p.x(elapsed), 134, 'gl-tangent') +
      dot(p.x(elapsed), p.y(fraction(elapsed)), 'gl-sphere gl-other', 6))
  })
  return { plot: '<div class="gl-clock-grid linked-plots">' + charts.join('') + '</div>',
    result: 'Each has ' + fixed(100 * left, 1) + '% of its starting gap left. ' + readings.join('. ') + '.', detail: '' }
}

export const relaxationFigures = {
  mpWallHeight: { guided: true, title: 'Three times the mass. Three times the speed?',
    prompt: 'Start with a short drop and extend the wall. Which ratio changes? On the 12 m wall compare 470 with 470.4. Can you tell them apart on the graph alone?',
    controls: [slider('height', 'Wall height (m)', 0.1, 12, 0.5, 0.1),
      choice('setting', 'Brake constant (kg/s)', ['156.8', '470', '470.4', '471'])],
    presets: [{ label: 'Half a metre', values: { height: 0.5 } }, { label: 'Full wall', values: { height: 12 } }],
    scrub: { values: x => ({ height: (x - 42) * 12 / 322 }) },
    draw: wallHeightFigure, key: 'Solid · 40 kg. Dashed · 120 kg. The horizontal line marks 2.5 m/s. Drag along the distance axis to change the height. The dots show arrivals at different times. Speeds are rounded to the nearest 0.001 m/s.',
    places: { lesson: [block], parts: [] } },
  mpProbeMemory: { guided: true, title: 'What does the thermometer remember?',
    prompt: 'Compare Early and Late at 60 s. Choose At launch and slide the clock forwards. Watch the gust’s share grow and then fade.',
    controls: [slider('start', 'Gust begins (s)', 0, 45, 35, 5), slider('tau', 'Time constant (s)', 5, 40, 15, 5),
      slider('t', 'Read the probe at (s)', 0, 60, 60, 1)],
    presets: [{ label: 'Early', values: { start: 5, t: 60 } }, { label: 'Late', values: { start: 35, t: 60 } },
      { label: 'At launch', values: { t: 0 } }],
    scrub: { values: x => ({ t: (x - 42) / 5 }) },
    draw: memoryFigure, key: 'Above, the dashed line is the air and the solid line is the probe. Below, the area between the two gust edges belongs to cold air. The height at the clock is 1/τ. Drag either plot to change the time.',
    places: { lesson: [block], parts: [] } },
  mpOneCurve: { guided: true, title: 'Four clocks, one fraction',
    prompt: 'Move each clock forward by one of its own time constants. Which quantities rise? Which fall? Compare the fraction left to go.',
    controls: [slider('elapsed', 'Time in units of τ', 0, 4, 1, 0.1)],
    draw: sharedFigure, key: 'A dashed horizontal line marks each target. The drink loses half its temperature gap in 10 minutes. The carbon clock uses the historical half-life from section 7.',
    places: { lesson: [block], parts: [] } },
  mpPhase: { guided: true, title: 'Which way will the dot move?',
    prompt: 'Read the height of the line at the bronze dot. Above zero means motion to the right along the lower line. Can you reverse both arrows without moving the equilibrium?',
    controls: [choice('law', 'Rate equation', ['dv/dt = 9.8 − 5v', 'dx/dt = 6 − 2x', 'dx/dt = 2x − 6']), slider('position', 'Steps from equilibrium', -2, 2, -1, 1)],
    draw: phaseFigure, key: 'The lower axis is a phase line. It shows which way the state changes. Time does not run along either axis.',
    places: { lesson: [block], parts: [] } },
  mpEulerGap: { guided: true, title: 'Can a pencil make the brake unstable?',
    prompt: 'Try a step of one time constant. Does the real gap vanish too? Move through 2 in small steps and watch what happens to the size of each swing.',
    controls: [slider('ratio', 'Step size Δt / τ', 0.1, 2.5, 0.5, 0.1)],
    presets: [0.5, 1, 1.5, 2, 2.2].map(ratio => ({ label: ratio + 'τ', values: { ratio } })),
    draw: eulerFigure, key: 'Dots are Euler estimates. The dashed curve is the exact gap at the same times. The vertical scale expands when the estimates grow. The lower ruler marks the boundary at 2.',
    places: { lesson: [block], parts: [] } },
  mpDragRace: { guided: true, title: 'Two laws, one limiting speed',
    prompt: 'Both balls start at rest with acceleration g and approach 14 m/s. When the curves look alike, compare the tiny gaps on the log plot.',
    controls: [slider('elapsed', 'Elapsed time in units of vₜ / g', 0, 4, 1, 0.05)],
    draw: dragFigure, key: 'Solid · linear drag. Dashed · quadratic drag. A straight line on the log plot means the gap loses the same fraction in equal times.',
    places: { lesson: [block], parts: [] } },
  mpOilDrop: { guided: true, title: 'Where should the arrows start?',
    prompt: 'Each tip marks a steady upward velocity. Up the page means more upward motion, so the signed velocity becomes more negative. Compare the second arrow with the first. Now move the starting line to the fall. What pattern emerges across all four?',
    controls: [choice('baseline', 'Measure from', ['Rest', 'The field-off fall'])],
    draw: oilFigure, key: 'Each arrow is labelled in multiples of the first. The times below are for the same 13.03 mm rise.',
    places: { lesson: [block], parts: [] } },
  mpCloud: { guided: true, title: 'Two drops, two clocks',
    prompt: 'A small drop reaches 95% of its own terminal speed first. Can it win the race down the wall? Give it a larger radius until the two speed curves coincide.',
    controls: [slider('radius', 'Right drop radius (µm)', 1, 9, 3, 1), slider('minutes', 'Time in still air (min)', 1, 20, 10, 1)],
    presets: [{ label: 'Equal drops', values: { radius: 9 } }, { label: 'One third the radius', values: { radius: 3 } },
      { label: 'After 20 minutes', values: { minutes: 20 } }],
    draw: cloudFigure, key: 'The graph shows the first 5 ms at every setting. A dot marks one time constant. The landscape shows the later positions on a 12 m ruler. The drops are magnified. For equal radii the curves overlap.',
    places: { lesson: [block], parts: [] } },
  mpBrakeField: { guided: true, title: 'Let the equation draw the ride',
    prompt: 'Give the climber a head start. At 4 m/s, which way do you move? Which way does the graph go? Use the force arrows to predict the slope, then choose “Follow the marks”.',
    controls: [slider('v0', 'Starting speed (m/s)', 0, 5, 0, 0.02), choice('show', 'Draw', ['Slope marks only', 'Follow the marks', 'Follow them in steps of 0.05 s'])],
    presets: [{ label: 'From rest', values: { v0: 0 } }, { label: 'Balance · 1.96 m/s', values: { v0: 1.96 } }, { label: 'Head start · 4 m/s', values: { v0: 4 } }],
    draw: fieldFigure, key: 'The dashed line is the speed at which the rate is zero. Marks above it slope down and marks below it slope up.',
    places: { lesson: [block], parts: [] } },
  mpBrakeDesign: { guided: true, title: 'Change the climber, change the brake',
    prompt: 'Predict what doubling the brake constant does to the terminal speed and to the settling time. Then find a heavier climber who still lands at 1.96 m/s.',
    controls: [slider('m', 'Climber (kg)', 40, 120, 70, 5), slider('b', 'Brake constant (kg/s)', 200, 700, 350, 50), slider('t', 'Time since letting go (s)', 0, 2, 0.2, 0.1)],
    draw: designFigure, key: 'The thick curve is your ride. Once you move a slider, a dashed curve keeps the first ride in view, with 70 kg and a brake constant of 350. The straight line follows the first acceleration and meets the terminal speed at t = τ.',
    places: { lesson: [block], parts: [] } },
  mpBrakeRide: { guided: true, title: 'Watch the whole ride',
    prompt: 'Try “Bag lands”. The dots line up in time. Why are their heights so different? Read the blue area to find how far you’ve fallen. Then choose “Release” and play the race.',
    controls: [slider('t', 'Time since letting go (s)', 0, Number(fixed(landing)), 0, 0.01), choice('beside', 'Fall beside you', ['Nothing', 'A dropped chalk bag'])],
    presets: [{ label: 'Release', values: { t: 0 } }, { label: 'At 3τ', values: { t: 0.6 } },
      { label: 'Bag lands', values: { t: bagTick, beside: 1 } }, { label: 'At the mat', values: { t: Number(fixed(landing)) } }],
    scrub: { index: 1, values: x => ({ t: (x - 42) * 7 / 302 }) },
    draw: rideFigure, key: 'Drag along the graph to move through time. Weight points down, the brake pulls up. The horizontal line marks 1.96 m/s. Blue below the speed curve measures distance fallen. Bronze up to the line measures the distance lost while speeding up. The dashed curve shows the bag in free fall. At “Bag lands” the clock shows the nearest hundredth, and the dots use the unrounded time.',
    places: { lesson: [block], parts: [] } },
  mpMovingTarget: { guided: true, title: 'Chase a moving target',
    prompt: 'Does the thermometer always lag by 20 seconds? Compare launch, 30 s and 200 s. Then let the air swing and drag along the graph. Where does the reading turn round?',
    controls: [choice('kind', 'The air temperature', ['Stays at 12 °C', 'Falls steadily', 'Swings once a minute'], 1), slider('tau', 'Time constant (s)', 5, 60, 20, 5),
      slider('t', 'Time after launch (s)', 0, 200, 100, 0.1)],
    change: (key, state) => key === 'kind' && state.kind === 2 ? { ...state, t: Number(turns(state.tau)[0].toFixed(1)) } : state,
    presets: [{ label: 'First peak', values: { kind: 2 } }, { label: 'Launch', values: { t: 0 } }, { label: '30 s', values: { t: 30 } }, { label: '200 s', values: { t: 200 } }],
    scrub: { values: x => ({ t: (x - 40) * 200 / 318 }) },
    draw: chaseFigure, key: 'Dashed curve · air. Solid curve · reading. The nearest tenth of a second snaps to each turn. For steadily cooling air, read the temperature difference vertically and the delay horizontally back to the dashed curve.',
    places: { lesson: [block], parts: [] } }
}

// ---------- Pictures without controls ---------------------------------------------------------------
// One drawing at three scales. Its origin is the harness, with the lower shoe 35 units below.
// The line comes off the right side of the reel and ends at the harness, clear of the head.
const climber = (x, y, scale) => `<g class="gl-rider" transform="translate(${x} ${y}) scale(${scale})">
  <path class="gl-far" d="M9 -16 L-2 -20 -12 -31 M10 3 L-8 14 -24 7"/>
  <path class="gl-trousers" d="M12 3 Q11 8 3 11 L-9 18 -16 31"/>
  <path class="gl-boots" d="M-23 5 l-3 4 -7 -3 M-14 32 l-5 0 -5 -3"/>
  <path class="gl-shirt" d="M4 -4 L8 -21 Q12 -28 19 -23 Q24 -20 20 -11 L16 3 5 5Z"/>
  <path class="gl-strap" d="M5 -6 L17 -2 M1 0 L6 8 13 10 M0 0 L16 5"/>
  <circle class="gl-clip" r="2.8"/>
  <path class="gl-face" d="M11 -23 L11 -27 7 -28 7 -34 16 -36 19 -23Z"/>
  <path class="gl-helmet" d="M4 -33 Q5 -44 15 -43 Q24 -42 22 -31 L18 -29 14 -34Z"/>
  <path class="gl-strap" d="M16 -39 l2 2 M11 -39 l2 2"/>
  <path class="gl-arm" d="M15 -18 L7 -10 0 -17"/>
  <circle class="gl-face" cx="0" cy="-17" r="3"/>
</g>`

function cliff(left, top, width, height) {
  const grips = Array.from({ length: 16 }, (_, i) => {
    const x = [22, 62, 40, 21, 71, 46, 78][i % 7], y = 16 + i * 18
    return `<g transform="translate(${x} ${y}) rotate(${(i * 43) % 80 - 40})">
      <path class="gl-hold-${1 + i % 3}" d="M-8 3 Q-10 -3 -2 -5 L6 -4 Q11 -1 6 4 L0 5Z"/>
      <path class="gl-glint" d="M-6 1 Q-6 -3 1 -3 L6 -2 0 -1Z"/>
      <circle class="gl-bolt" cy="1" r="1.2"/></g>`
  })
  return `<g transform="translate(${left} ${top}) scale(${width / 100} ${height / 300})">
    <path class="gl-wall" d="M0 0 H94 L98 80 88 140 100 242 97 300 H0Z"/>
    <path class="gl-facet" d="M0 0 L94 0 58 72 0 130Z M0 130 L88 140 100 242 35 209Z M0 263 L100 242 97 300Z"/>
    <path class="gl-facet" d="M58 72 L98 80 88 140Z M35 209 L100 242 0 263Z"/>
    <path class="gl-ridge" d="M94 0 L98 80 88 140 100 242 97 300 M0 130 L88 140 M0 263 L100 242"/>
    ${grips.join('')}</g>`
}

function rig(x, y, scale, angle) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path class="gl-bracket" d="M-87 0 H-16 M-64 28 L-36 0"/>
    <circle class="gl-drum" cx="-14" r="21"/>
    <g transform="translate(-14 0) rotate(${angle})">
      <circle class="gl-drum-core" r="15"/>
      <path class="gl-spokes" d="M0 -12 V12 M-10.4 -6 L10.4 6 M10.4 -6 L-10.4 6"/>
      <circle class="gl-drum" r="4"/>
    </g></g>`
}

function wall() {
  return svg(242, 400, 'The climber and the chalk bag start 12 m above the mat. Only the climber is attached to the brake.',
    cliff(8, 32, 92, 338) + rig(154, 30, 1, 12) + line(154, 46, 154, 107, 'gl-line') + climber(154, 107, 1.18) +
    chalkBag(210, 148, 1.5) + label(210, 114, 'bag', 'middle', 'gl-label') +
    '<path class="gl-mat" d="M4 370 H222 L235 382 H16Z"/><path class="gl-hold-2" d="M16 382 H235 V391 H16Z"/>' +
    line(224, 149, 224, 369, 'gl-measure') + [149, 369].map(y => line(216, y, 232, y, 'gl-measure')).join('') +
    label(213, 264, '12 m', 'end', 'gl-label') + label(171, 35, 'brake', 'start', 'gl-label'))
}

function forces() {
  const scale = 72 / 686
  return '<div class="gl-panels">' + [0, 0.5, 1].map(v => {
    const pull = 350 * v, up = scale * pull
    const body = line(49, 6, 49, 58, 'gl-line') + climber(49, 58, 0.86) + arrow([84, 54], [84, 54 + 72], 'gl-weight') + label(92, 114, '686 N', 'start', 'gl-small') +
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
  return svg(360, 234, 'The gap to terminal speed after each step of 0.05 s: 1.96, 1.47, 1.10, 0.83, 0.62 and 0.47 m/s. Each bar is three quarters of the one before.',
    line(12, base, 354, base, 'study-axis') + rows.map((row, i) => {
      const x = 22 + i * step, height = row.gap * scale
      return '<rect class="gl-bar" x="' + x + '" y="' + (base - height).toFixed(1) + '" width="32" height="' + height.toFixed(1) + '" rx="3"/>' +
        label(x + 16, base - height - 7, fixed(row.gap), 'middle', 'gl-label') + label(x + 16, base + 17, fixed(row.t), 'middle', 'study-tick') +
        (i ? label(x - 13, base - rows[i - 1].gap * scale - 7, '×¾', 'middle', 'gl-ratio') : '')
    }).join('') + label(190, 228, 'time (s)') + label(6, 14, 'gap (m/s)', 'start'))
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
  const p = plot(380, 240, [0, 60], [20, 40], { l: 42, r: 16, t: 39, b: 42 }), [a, b, c] = probeReadings.map(([t, T]) => [p.x(t), p.y(T)])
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

// A schematic of the experiment, not a reconstruction of the gallery or its dimensions.
function gallery() {
  const rail = [14, 152].map(x => `<g transform="translate(${x} 0)">
    <path class="gl-drum" d="M0 131 H64 V136 H0Z M0 156 H64 L57 165 H0Z"/>
    ${Array.from({ length: 6 }, (_, i) => `<path class="gl-bracket" d="M${i * 10 + 6} 136 v20"/>`).join('')}</g>`).join('')
  const arc = (x, y) => `<path class="gl-arch" d="M${x} ${y} v-29 a9 9 0 0 1 18 0 v29Z"/>`
  return svg(230, 344, 'A balloon falls from a cathedral gallery. A pendulum beside the drop marks equal beats. Schematic, not to scale.',
    `<path class="gl-wall" d="M12 315 V93 Q13 37 100 21 V10 H130 V21 Q217 37 218 93 V315 H189 V165 H165 V85 H65 V165 H41 V315Z"/>
    <path class="gl-measure" d="M12 315 V93 Q13 37 100 21 V10 H130 V21 Q217 37 218 93 V315 M12 88 H218 M12 80 H218 M12 94 H218 M12 171 H56 M174 171 H218 M5 316 H225 M5 322 H225"/>
    <path class="gl-measure" d="M38 80 Q42 35 104 21 M72 80 Q74 35 108 21 M115 80 V21 M158 80 Q156 35 122 21 M192 80 Q188 35 126 21"/>
    ${[21, 48, 164, 191].map(x => arc(x, 132)).join('')}
    ${rail}
    <path class="gl-measure" d="M23 176 V310 M31 176 V310 M199 176 V310 M207 176 V310"/>
    <path class="gl-bracket" d="M62 152 L65 125 73 144 M65 125 L81 123 90 117"/>
    <circle class="gl-boots" cx="66" cy="115" r="6" fill="currentColor"/>
    ${line(103, 132, 103, 308, 'gl-level')}
    ${[125, 163, 220, 299].map((y, i) => `<circle class="gl-hold-1" cx="103" cy="${y}" r="10" opacity="${i === 0 ? 1 : 0.42}"/>`).join('')}
    <path class="gl-measure" d="M156 165 L178 230 M134 230 Q156 238 178 230"/>
    ${line(156, 165, 134, 230, 'gl-line') + dot(134, 230, 'gl-drum-core', 7)}
    ${label(115, 339, 'St Paul’s · 1719', 'middle', 'gl-label')}`)
}

function timing() {
  const x = seconds => 94 + 10 * seconds
  const row = (y, name, seconds, cls) => label(83, y + 4, name, 'end') +
    line(x(0), y, x(seconds), y, cls) + dot(x(seconds), y, 'gl-dot', 4) +
    label(x(seconds) + 9, y + 4, number(seconds) + ' s', 'start', 'gl-label')
  return svg(348, 180, 'The first drop took 18 seconds. For the larger drop, Stokes predicts 8 seconds and the rival predicts 14.7 seconds. The second timing was 8 seconds.',
    label(94, 17, 'Time between marks', 'start', 'gl-label') +
    line(x(0), 26, x(0), 163, 'study-axis') + line(x(8), 62, x(8), 162, 'gl-drop') +
    row(38, '4 µm', 18, 'gl-tangent') + row(80, 'Stokes', 8, 'gl-curve') +
    row(115, 'Rival', 14.7, 'gl-curve-second') + row(150, '6 µm', 8, 'gl-tangent'))
}

// The arrows trace successive trips along the same path, separated here for clarity.
function oil() {
  const spray = [[82, 31], [97, 35], [111, 32], [123, 41], [93, 45], [105, 53], [133, 56], [115, 68]]
  return svg(230, 314, 'Oil spray enters a pinhole. Between two plates the same drop crosses marks 13.03 mm apart, falling with the field off and rising with it on when charged. Schematic, drop enlarged.',
    `<path class="gl-drum" d="M18 65 V53 Q18 46 29 42 V32 H47 V42 Q58 46 58 53 V65 Z"/>
    <path class="gl-tea" d="M20 51 Q30 48 39 52 T56 51 V63 H20Z"/>
    <path class="gl-wire" d="M38 60 V24 H69 V30 M31 37 H45"/>
    <path class="gl-hold-1" d="M4 23 C4 10 23 10 29 20 H38 V27 H29 C23 37 4 37 4 23Z"/>
    ${spray.map(([x, y], i) => dot(x, y, 'gl-drum-core', i === 7 ? 3.5 : 1.7)).join('')}
    ${label(151, 25, 'Oil spray')}
    <path class="gl-sky" d="M16 88 H214 V260 H16Z"/>
    <path class="gl-plate-thick" d="M13 85 H109 M121 85 H217 M13 263 H217"/>
    ${[44, 79, 151, 186].map(x => label(x, 79, '−') + label(x, 281, '+')).join('')}
    ${[104, 244].map(y => line(18, y, 211, y, 'gl-level')).join('')}
    ${line(115, 90, 115, 244, 'gl-drop')}
    ${arrow([72, 108], [72, 240], 'gl-weight') + arrow([158, 240], [158, 108], 'gl-brake')}
    ${dot(115, 167, 'gl-sphere gl-other', 11) + dot(111, 163, 'gl-glint', 3)}
    ${label(62, 143, 'Off', 'end') + label(168, 216, 'On', 'start')}
    <path class="gl-measure" d="M205 104 h13 V244 h-13"/>
    ${label(115, 306, 'Timed path · 13.03 mm', 'middle', 'gl-label')}`)
}

export const relaxationArt = { timing, gallery, oil, wall, forces, stand, gaps, slack, halving, balloon, circuit, probe, track, cup, teaPeak }
