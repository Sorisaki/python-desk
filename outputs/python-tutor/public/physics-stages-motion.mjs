// Stages for the Measurement and motion chapter. Each uses the numbers of its lesson block, so the stage,
// the lesson text and the checkpoint never disagree. Models are pure and exported for tests.
import { area, arrow, dot, fmt, mml, niceRange, plot, poly, seg, signed, svg, text, ticks } from './physics-stage.mjs'

// ---- Models ------------------------------------------------------------------------------------------------
export const framePresets = { bead: [1.25, 0.8], round: [-2, 3, 1] }
export function frameModel(marks, origin, dir) {
  const coords = marks.map(mark => dir * (mark - origin))
  const legs = marks.slice(1).map((mark, i) => mark - marks[i])
  return { coords, displacement: coords.at(-1) - coords[0], distance: legs.reduce((sum, leg) => sum + Math.abs(leg), 0), legs }
}

// Piecewise-straight position: points [[t, x], ...] with increasing t.
export function piecewise(points, t) {
  const last = points.length - 1
  let i = 1
  while (i < last && t > points[i][0]) i++
  const [t0, x0] = points[i - 1], [t1, x1] = points[i]
  const v = (x1 - x0) / (t1 - t0)
  return { x: x0 + v * (Math.min(Math.max(t, t0), t1) - t0), v, segment: i - 1, from: points[i - 1], to: points[i] }
}
export const segmentVelocities = points => points.slice(1).map(([t1, x1], i) => (x1 - points[i][1]) / (t1 - points[i][0]))
export const lessonPath = [[0, 2], [2, 6], [4, 6], [6, 0]]
export const twoCarts = { a: [[0, 1], [4, 9]], b: [[0, 6], [4, 8]] }

export function throwModel(v0, g, t) {
  return { y: v0 * t - g * t * t / 2, v: v0 - g * t, a: -g, top: v0 / g, flight: 2 * v0 / g, peak: v0 * v0 / (2 * g) }
}

// Signed displacement from velocity samples under a straight-segment (trapezoid) or left-reading model,
// integrated from the first sample to time t. Distance splits a straight segment where it crosses zero.
export function sampleModel(samples, mode, t) {
  let displacement = 0, distance = 0
  const strips = []
  for (let i = 1; i < samples.length; i++) {
    const [a, va] = samples[i - 1], [b, vb] = samples[i]
    if (t <= a) break
    const end = Math.min(t, b), slope = mode === 'left' ? 0 : (vb - va) / (b - a)
    const vEnd = va + slope * (end - a)
    const part = (end - a) * (va + vEnd) / 2
    let travelled = Math.abs(part)
    if (va * vEnd < 0) {
      const cross = a - va / slope
      travelled = Math.abs((cross - a) * va / 2) + Math.abs((end - cross) * vEnd / 2)
    }
    displacement += part; distance += travelled
    strips.push({ a, b, end, va, vEnd, area: part, whole: end === b })
  }
  return { displacement, distance, strips, v: velocityAt(samples, mode, t) }
}
export function velocityAt(samples, mode, t) {
  let i = 1
  while (i < samples.length - 1 && t > samples[i][0]) i++
  const [a, va] = samples[i - 1], [b, vb] = samples[i]
  return mode === 'left' ? va : va + (vb - va) * (Math.min(Math.max(t, a), b) - a) / (b - a)
}
export const lessonSamples = [[0, 4], [1, 2], [4, -4]]

// ---- Shared scene: a horizontal rail ----------------------------------------------------------------------
function rail(w, h, [lo, hi], { unitLabel = 'm', top = 26 } = {}) {
  const left = 30, right = w - 26
  const X = value => left + (value - lo) / (hi - lo) * (right - left)
  const base = h - 40
  let body = seg(left - 10, base, right + 10, base, 'st-rail')
  const step = [0.25, 0.5, 1, 2].find(s => (hi - lo) / s <= (w < 400 ? 6 : 10))
  for (const mark of ticks(Math.ceil(lo / step) * step, hi, step)) body += seg(X(mark), base + 4, X(mark), base + 10, 'st-axis') +
    text(X(mark), base + 24, fmt(mark) + ' ' + unitLabel, { anchor: 'middle', cls: 'st-tick' })
  return { X, base, body, top }
}
const cart = (x, base, cls = 'st-body') => `<rect class="${cls}" x="${(x - 20).toFixed(1)}" y="${base - 28}" width="40" height="22" rx="4"/>` +
  dot(x - 11, base - 4, 'st-wheel', 3.6) + dot(x + 11, base - 4, 'st-wheel', 3.6)

// ---- 1. Frames: scale, origin and direction ----------------------------------------------------------------
const measure = {
  id: 'physics-measure', title: 'Two observers, one rail', legend: ['position', 'displacement'],
  initial: { trip: 'bead', origin: 0, dir: 1 },
  controls: [
    { key: 'trip', kind: 'select', label: 'Motion', options: [['bead', 'Bead: 1.25 m to 0.80 m'], ['round', 'Round trip: −2 m, 3 m, 1 m']] },
    { key: 'origin', kind: 'select', label: 'Zero mark at', options: [['0', 'rail 0 m'], ['1', 'rail 1 m'], ['2', 'rail 2 m']] },
    { key: 'dir', kind: 'select', label: 'Positive is', options: [['1', 'right'], ['-1', 'left']] }
  ],
  normalize: state => ({ ...state, origin: Number(state.origin), dir: Number(state.dir) }),
  steps: [
    { title: 'Choose a zero and a direction', text: 'A [[position:coordinate]] only means something once you say where zero is and which way is positive. Here zero is the rail’s 0 m mark and right is positive.', set: { trip: 'bead', origin: 0, dir: 1 } },
    { title: 'Move the zero', text: 'Put zero at the 2 m mark. Every coordinate shifts by the same amount, so the [[displacement:displacement]], later minus earlier, does not change.', set: { trip: 'bead', origin: 2, dir: 1 } },
    { title: 'Flip the direction', text: 'Now call left positive. The [[displacement:displacement]] keeps its size, 0.45 m, but its sign flips. Distance has no direction, so it does not change.', set: { trip: 'bead', origin: 2, dir: -1 } },
    { title: 'Turn around', text: 'On a round trip the legs add up to the distance, 7 m, while the [[displacement:displacement]] only compares the end with the start: +3 m.', set: { trip: 'round', origin: 0, dir: 1 } }
  ],
  view(state, { w }) {
    const marks = framePresets[state.trip]
    const { coords, displacement, distance, legs } = frameModel(marks, state.origin, state.dir)
    const range = state.trip === 'bead' ? [-0.25, 2.5] : [-3, 4]
    const h = 210
    const { X, base, body } = rail(w, h, range)
    let scene = body + text(8, base + 24, 'rail', { cls: 'st-tick' })
    // The observer's axis sits above the rail: zero flag, direction arrow and coordinate labels.
    const axisY = 52
    scene += seg(X(range[0]), axisY, X(range[1]), axisY, 'st-axis') + text(4, axisY + 16, 'your axis', { cls: 'st-tick' })
    scene += seg(X(state.origin), axisY - 10, X(state.origin), base, 'st-guide') + text(X(state.origin), axisY - 14, '0', { anchor: 'middle', q: 'position' })
    const towards = state.dir > 0 ? 1 : -1
    scene += arrow(X(state.origin), axisY, X(state.origin) + towards * (w < 400 ? 34 : 48), axisY, 'neutral', { width: 1.6, head: 7 })
    scene += text(X(state.origin) + towards * (w < 400 ? 38 : 52), axisY + 4, '+', { anchor: towards > 0 ? 'start' : 'end', cls: 'st-strong' })
    legs.forEach((leg, i) => {
      const y = base - 14 - i * 13
      scene += arrow(X(marks[i]), y, X(marks[i + 1]), y, 'neutral', { width: 1.4, head: 6 })
    })
    if (legs.length > 1) scene += text(X(Math.max(...marks)) + 8, base - 20, 'legs: ' + legs.map(leg => fmt(Math.abs(leg)) + ' m').join(' + '), { cls: 'st-tick' })
    marks.forEach((mark, i) => {
      scene += dot(X(mark), base, i === marks.length - 1 ? 'st-fill q-position' : 'st-open q-position', 5.5)
      scene += text(X(mark), axisY + 18 + (i % 2) * 12, 'x = ' + signed(coords[i]), { anchor: 'middle', q: 'position' })
    })
    const dy = axisY + 64
    scene += arrow(X(marks[0]), dy, X(marks.at(-1)), dy, 'displacement', { width: 3 }) +
      text((X(marks[0]) + X(marks.at(-1))) / 2, dy - 8, 'Δx = ' + signed(displacement) + ' m', { anchor: 'middle', q: 'displacement' }) +
      seg(X(marks[0]), dy, X(marks[0]), base, 'st-guide') + seg(X(marks.at(-1)), dy, X(marks.at(-1)), base, 'st-guide')
    const words = state.dir > 0 ? 'right' : 'left'
    const equation = mml.math(
      mml.row(mml.up('Δx', 'displacement'), mml.o('='), mml.sub(mml.v('x', 'position'), mml.t('end')), mml.o('−'), mml.sub(mml.v('x', 'position'), mml.t('start')),
        mml.o('='), mml.sn(coords.at(-1), 'position'), mml.o('−'), mml.sn(coords[0], 'position'), mml.o('='), mml.n(signed(displacement), 'displacement'), mml.u('m')),
      mml.row(mml.v('d'), mml.o('='), ...(legs.length > 1 ? [...legs.flatMap((leg, i) => [...(i ? [mml.o('+')] : []), mml.n(fmt(Math.abs(leg)))]), mml.o('=')] : []), mml.n(fmt(distance)), mml.u('m')))
    return {
      panels: [{ id: 'rail', label: 'The rail', svg: svg(w, h, `Rail with zero at ${fmt(state.origin)} metres and ${words} positive`, scene) }],
      equation,
      summary: `Zero at rail ${fmt(state.origin)} m, ${words} positive. Coordinates ${coords.map(c => signed(c) + ' m').join(', ')}. ` +
        `Displacement ${signed(displacement)} m, distance ${fmt(distance)} m.`
    }
  }
}

// ---- 2. Slope before speed ---------------------------------------------------------------------------------
const graphs = {
  id: 'physics-graphs', title: 'One motion, three views', legend: ['position', 'velocity'],
  initial: { scene: 'one', t: 1.4, triangle: false, dots: true, sketch: null, revealed: false },
  clock: state => ({ key: 't', min: 0, max: state.scene === 'two' ? 4 : (state.custom ?? lessonPath).at(-1)[0], step: 0.1, unit: 's', label: 't (clock time)' }),
  controls: [
    { key: 'scene', kind: 'select', label: 'Motion', resets: true, options: [['one', 'One cart, three pieces'], ['two', 'Two carts: higher or faster?']] },
    { key: 'triangle', kind: 'toggle', label: 'Slope triangle' },
    { key: 'dots', kind: 'toggle', label: 'Motion dots' }
  ],
  steps: [
    { title: 'Height is where', text: 'Read across to the axis: the height of the line is the cart’s [[position:position]]. Drag the clock and the dot on the graph and the cart on the rail move together.', set: { scene: 'one', t: 1.4, triangle: false } },
    { title: 'Steepness is how fast', text: 'The slope is the [[velocity:velocity]]: later minus earlier position, over the time between. In the first 2 s the line climbs 4 m, so the cart moves at +2 m/s.', set: { scene: 'one', t: 1, triangle: true } },
    { title: 'High is not fast', text: 'Between 2 s and 4 s the line is high but flat. The cart is far from the origin and its [[velocity:velocity]] is zero.', set: { scene: 'one', t: 3, triangle: true } },
    { title: 'Downhill means backwards', text: 'A falling line has a negative slope. The cart heads back toward the origin at −3 m/s while its [[position:position]] is still positive.', set: { scene: 'one', t: 5, triangle: true } },
    { title: 'Higher is not faster', text: 'Cart B starts higher, but Cart A’s line is steeper. At 3 s B is farther from the origin while A moves four times as fast. Where the lines cross, the carts share a [[position:position]], not a [[velocity:velocity]].', set: { scene: 'two', t: 3, triangle: true } }
  ],
  predict: {
    title: 'Sketch the velocity first',
    prompt: 'Before the [[velocity:velocity]] graph appears, set one level for each straight piece of the position graph. Steeper means a bigger number; downhill means negative.',
    when: state => state.scene === 'one',
    levels: state => segmentVelocities(state.custom ?? lessonPath).map((_, i, all) => {
      const points = state.custom ?? lessonPath
      return { label: `${fmt(points[i][0])}–${fmt(points[i + 1][0])} s`, min: -6, max: 6, step: 0.5, count: all.length }
    }),
    verdict(state, sketch) {
      const actual = segmentVelocities(state.custom ?? lessonPath)
      if (!sketch) return 'Here is the velocity graph. Each level is the slope of one straight piece of the position graph.'
      const signs = actual.filter((v, i) => Math.sign(v) === Math.sign(sketch[i])).length
      const exact = actual.filter((v, i) => Math.abs(v - sketch[i]) < 0.26).length
      const miss = actual.findIndex((v, i) => Math.abs(v - sketch[i]) >= 0.26)
      if (exact === actual.length) return 'Every level matches the slopes. Your dashed sketch sits on the [[velocity:velocity]] graph.'
      const points = state.custom ?? lessonPath
      const [t0, x0] = points[miss], [t1, x1] = points[miss + 1]
      return `${signs === actual.length ? 'Every sign matches.' : `${signs} of ${actual.length} signs match.`} From ${fmt(t0)} s to ${fmt(t1)} s you set ${signed(sketch[miss], 1)} m/s; ` +
        `the line changes by ${signed(x1 - x0)} m in ${fmt(t1 - t0)} s, so the [[velocity:velocity]] is ${signed(actual[miss])} m/s. Steepness, not height, sets the size.`
    }
  },
  sonify: state => piecewise(state.scene === 'two' ? twoCarts.a : state.custom ?? lessonPath, state.t).v,
  labs: [{ kind: 'match', title: 'Be the cart', brief: 'Now you are the cart. Start the clock and move it so your position graph follows the target. You cannot fake a slope: to match a steep piece you have to move fast.' }],
  python: {
    names: ['points'],
    code: state => '# Corners of the position graph: (time in s, position in m).\n# Edit them; the cart, both graphs and the equation follow.\npoints = ' +
      JSON.stringify(state.custom ?? lessonPath).replace(/\[(\-?[\d.]+),(\-?[\d.]+)\]/g, '($1, $2)').replace(/,\(/g, ', (') +
      '\n\nfor (t0, x0), (t1, x1) in zip(points, points[1:]):\n    print(f"{t0}-{t1} s: v = {(x1 - x0) / (t1 - t0):+.2f} m/s")',
    read({ points }, state) {
      const ok = Array.isArray(points) && points.length >= 2 && points.length <= 8 &&
        points.every((p, i) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && Math.abs(p[1]) <= 50 && p[0] >= 0 && p[0] <= 30 && (i === 0 || p[0] > points[i - 1][0]))
      if (!ok) return 'Use 2 to 8 corners, times from 0 to 30 s that strictly increase, and positions within ±50 m.'
      return { scene: 'one', custom: points.map(([t, x]) => [t, x]), t: Math.min(state.t, points.at(-1)[0]), sketch: null, revealed: true }
    }
  },
  view(state, { w }) {
    const two = state.scene === 'two'
    const lines = two ? [['A', twoCarts.a], ['B', twoCarts.b]] : [['', state.custom ?? lessonPath]]
    const end = lines[0][1].at(-1)[0]
    const t = state.t
    const xs = lines.flatMap(([, points]) => points.map(p => p[1]))
    const xr = niceRange(xs, 0.1)
    // Rail
    const { X: RX, base, body } = rail(w, 112, [xr.min, xr.max])
    let scene = body
    for (const [name, points] of lines) {
      const now = piecewise(points, t)
      if (state.dots) for (let s = 0; s < t - 1e-9; s += 0.5) scene += dot(RX(piecewise(points, s).x), base, 'st-fill q-position st-faint', 3.2)
      scene += cart(RX(now.x), base - (name === 'B' ? 0 : 0), name === 'B' ? 'st-body st-body-alt' : 'st-body')
      if (name) scene += text(RX(now.x), base - 34, 'Cart ' + name, { anchor: 'middle', cls: 'st-strong' })
      const length = Math.max(-80, Math.min(80, now.v * 22))
      if (Math.abs(now.v) > 1e-9) scene += arrow(RX(now.x), base - 17 - (name === 'B' ? 0 : 0), RX(now.x) + length, base - 17, 'velocity') +
        (lines.length === 1 ? text(RX(now.x) + length + Math.sign(length) * 6, base - 21, 'v = ' + signed(now.v) + ' m/s', { anchor: length > 0 ? 'start' : 'end', q: 'velocity' }) : '')
    }
    if (xr.min <= 0) scene += seg(RX(0), 18, RX(0), base, 'st-guide') + text(RX(0) + 4, 16, 'origin', { cls: 'st-tick' })
    // Position graph
    const P = plot({ w, h: 170, x: [0, end], y: [xr.min, xr.max], xTicks: ticks(0, end, end > 10 ? 2 : 1), yTicks: ticks(xr.min, xr.max, xr.step), xLabel: 't (s)', yLabel: 'x (m)' })
    let xt = P.frame
    if (state.triangle) {
      const [name, points] = lines[0]
      const { from, to } = piecewise(points, t)
      xt += area([[P.X(from[0]), P.Y(from[1])], [P.X(to[0]), P.Y(from[1])], [P.X(to[0]), P.Y(to[1])]], 'st-triangle')
      xt += text((P.X(from[0]) + P.X(to[0])) / 2, P.Y(from[1]) + (to[1] >= from[1] ? 15 : -7), 'Δt = ' + fmt(to[0] - from[0]) + ' s', { anchor: 'middle', cls: 'st-strong' })
      if (to[1] !== from[1]) xt += text(P.X(to[0]) + 6, (P.Y(from[1]) + P.Y(to[1])) / 2 + 4, 'Δx' + (name ? '_' + name : '') + ' = ' + signed(to[1] - from[1]) + ' m', { q: 'position' })
    }
    for (const [name, points] of lines) {
      xt += poly(points.map(([a, b]) => [P.X(a), P.Y(b)]), 'st-line q-position' + (name === 'B' ? ' st-dashed' : ''))
      xt += dot(P.X(t), P.Y(piecewise(points, t).x), 'st-fill q-position')
      if (name) xt += text(P.X(end) - 4, P.Y(points.at(-1)[1]) - 8, name, { anchor: 'end', q: 'position' })
    }
    xt += P.cursor(t)
    // Velocity graph
    const velocities = lines.map(([, points]) => segmentVelocities(points))
    const sketch = !two && state.sketch
    const vr = niceRange([...velocities.flat(), ...(sketch || [])], 0.2, 1)
    const V = plot({ w, h: 150, x: [0, end], y: [vr.min, vr.max], xTicks: ticks(0, end, end > 10 ? 2 : 1), yTicks: ticks(vr.min, vr.max, vr.max - vr.min > 6 ? 2 : 1), xLabel: 't (s)', yLabel: 'v (m/s)' })
    let vt = V.frame
    const hidden = !two && !state.revealed
    if (sketch) (state.custom ?? lessonPath).slice(1).forEach(([t1], i) => {
      const t0 = (state.custom ?? lessonPath)[i][0]
      vt += seg(V.X(t0), V.Y(sketch[i]), V.X(t1), V.Y(sketch[i]), 'st-sketch')
    })
    if (sketch) vt += text(V.X(end) - 4, V.Y(sketch.at(-1)) + (sketch.at(-1) > 0 ? -7 : 15), 'your sketch', { anchor: 'end', cls: 'st-strong' })
    if (hidden) vt += text(w / 2, 70, 'Sketch your levels first', { anchor: 'middle', cls: 'st-strong' })
    else lines.forEach(([name, points], k) => {
      points.slice(1).forEach(([t1], i) => {
        const t0 = points[i][0]
        vt += seg(V.X(t0), V.Y(velocities[k][i]), V.X(t1), V.Y(velocities[k][i]), 'st-line st-ghost q-velocity' + (name === 'B' ? ' st-dashed' : ''))
        if (t0 >= t) return
        vt += seg(V.X(t0), V.Y(velocities[k][i]), V.X(Math.min(t, t1)), V.Y(velocities[k][i]), 'st-line q-velocity' + (name === 'B' ? ' st-dashed' : ''))
      })
      vt += dot(V.X(t), V.Y(piecewise(points, t).v), 'st-fill q-velocity')
      if (name) vt += text(V.X(Math.min(t, end)) + 8, V.Y(velocities[k][0]) + 4, name, { q: 'velocity' })
    })
    vt += V.cursor(t)
    // Equation and summary
    let equation, summary
    if (two) {
      const a = piecewise(twoCarts.a, t), b = piecewise(twoCarts.b, t)
      const term = (n, p) => mml.row(mml.sub(mml.v('v', 'velocity'), mml.t(n)), mml.o('='), mml.frac(mml.row(mml.n(p[1][1], 'position'), mml.o('−'), mml.n(p[0][1], 'position'), mml.u('m')), mml.row(mml.n(4), mml.u('s'))),
        mml.o('='), mml.n(signed(piecewise(p, 0).v), 'velocity'), mml.u('m/s'), mml.t('   at '), mml.sub(mml.v('x', 'position'), mml.t(n)), mml.o('='), mml.n(a === undefined ? 0 : piecewise(p, t).x, 'position'), mml.u('m'))
      equation = mml.math(term('A', twoCarts.a), term('B', twoCarts.b))
      summary = `At ${fmt(t)} s Cart A is at ${fmt(a.x)} m moving at +2 m/s; Cart B is at ${fmt(b.x)} m moving at +0.5 m/s. ` +
        (Math.abs(a.x - b.x) < 0.05 ? 'They share a position here, not a velocity.' : (a.x > b.x ? 'A' : 'B') + ' is farther from the origin; A is faster.')
    } else {
      const points = state.custom ?? lessonPath
      const now = piecewise(points, t)
      const [t0, x0] = now.from, [t1, x1] = now.to
      equation = mml.math(mml.row(mml.v('v', 'velocity'), mml.o('='), mml.frac(mml.up('Δx', 'position'), mml.up('Δt')), mml.o('='),
        mml.frac(mml.row(mml.sn(x1, 'position'), mml.o('−'), mml.sn(x0, 'position'), mml.u('m')), mml.row(mml.n(t1), mml.o('−'), mml.n(t0), mml.u('s'))),
        mml.o('='), mml.n(hidden ? '?' : signed(now.v), 'velocity'), mml.u('m/s')))
      summary = `At ${fmt(t)} s the cart is at ${fmt(now.x)} m. ` + (hidden ? 'Sketch the velocity levels to reveal how fast it moves.' :
        Math.abs(now.v) < 1e-9 ? 'It is not moving.' : `It is moving ${now.v > 0 ? 'right' : 'left'} at ${fmt(Math.abs(now.v))} m/s.`)
    }
    const words = lines.map(([name, points]) => (name ? 'Cart ' + name + ': ' : '') + points.map(([a, b]) => `${fmt(b)} m at ${fmt(a)} s`).join(', ')).join('. ')
    return {
      panels: [
        { id: 'rail', label: 'The rail', svg: svg(w, 112, 'The rail. ' + summary, scene) },
        { id: 'xt', label: 'Position graph', svg: svg(w, 170, 'Position against time, straight pieces through ' + words, xt) },
        { id: 'vt', label: 'Velocity graph', svg: svg(w, 150, hidden ? 'Velocity graph, hidden until you sketch it' : 'Velocity against time: ' + velocities.map(v => v.map(n => signed(n) + ' m/s').join(', then ')).join('; and '), vt) }
      ], equation, summary
    }
  }
}

// ---- 3. Constant acceleration: a vertical throw -----------------------------------------------------------
const acceleration = {
  id: 'physics-acceleration', title: 'A ball thrown straight up', legend: ['position', 'velocity', 'acceleration'],
  initial: { v0: 15, g: 10, t: 1, tangent: true, shade: false, h: 0 },
  clock: state => ({ key: 't', min: 0, max: Number((2 * state.v0 / state.g).toFixed(2)), step: 0.05, unit: 's', label: 't (time since release)' }),
  controls: [{ key: 'tangent', kind: 'toggle', label: 'Tangent on height graph' }, { key: 'shade', kind: 'toggle', label: 'Area under velocity' },
    { key: 'h', kind: 'range', label: 'Secant width h', min: 0, max: 1.5, step: 0.05, unit: ' s', when: state => state.tangent }],
  steps: [
    { title: 'Equal times, equal changes', text: 'Each second takes 10 m/s off the [[velocity:velocity]]: +15, +5, −5, −15. The dots, one every 0.25 s, bunch up near the top because the ball covers less ground there.', set: { t: 1, tangent: false, shade: false } },
    { title: 'Slope of height is velocity', text: 'The tangent to the height graph has the slope of the [[velocity:velocity]] at that instant. It is steep at release and flattens as the ball slows.', set: { t: 0.6, tangent: true, shade: false } },
    { title: 'A tangent is a limit of secants', text: 'Join the point at $t$ to a later point $t + h$. That secant’s slope is an average [[velocity:velocity]] over the interval. Shrink $h$ with the slider: the error is exactly $−gh/2$, so it falls in proportion to $h$ and the secant turns into the tangent. The derivative is that limit.', set: { t: 0.6, tangent: true, shade: false, h: 1 } },
    { title: 'At the top, v is zero but a is not', text: 'At 1.5 s the [[velocity:velocity]] is zero, but the [[acceleration:acceleration]] is still −10 m/s². The velocity line crosses zero without bending, so its slope never changed.', set: { t: 1.5, tangent: true, shade: false } },
    { title: 'Area under velocity is height', text: 'The shaded triangle under the [[velocity:velocity]] line, ½ × 1.5 s × 15 m/s, is 11.25 m: the [[position:height]] gained.', set: { t: 1.5, tangent: false, shade: true } },
    { title: 'Back down at the same speed', text: 'At 3 s the ball is back at hand height moving at −15 m/s. The straight [[velocity:velocity]] line is symmetric about its zero crossing, so the speed matches the launch.', set: { t: 3, tangent: false, shade: true } }
  ],
  sonify: state => throwModel(state.v0, state.g, state.t).v,
  python: {
    names: ['v0', 'g'],
    code: state => `# Launch speed (m/s, up is positive) and gravity (m/s²).\nv0 = ${state.v0}\ng = ${state.g}\n\nt_top = v0 / g\nprint("top at", t_top, "s, height", v0 * t_top - g * t_top**2 / 2, "m")`,
    read({ v0, g }) {
      // g has a floor so the height and flight time, and with them the drawn ticks and dots, stay bounded.
      if (![v0, g].every(Number.isFinite) || v0 <= 0 || v0 > 40 || g < 1 || g > 30) return 'Keep v0 between 0 and 40 m/s and g between 1 and 30 m/s².'
      return { v0, g, t: v0 / g }
    }
  },
  view(state, { w }) {
    const { v0, g, t } = state
    const m = throwModel(v0, g, t)
    const yr = niceRange([m.peak], 0.12)
    // Scene: a vertical column on the left, labels on the right.
    const h = 230, ground = h - 26, Yp = y => ground - y / yr.max * (ground - 24), cx = w < 400 ? 170 : Math.round(w * 0.42), ruler = 52
    let scene = seg(cx - 50, ground, cx + 50, ground, 'st-rail') + text(cx + 56, ground + 4, 'hand height', { cls: 'st-tick' })
    scene += seg(ruler, Yp(yr.max), ruler, ground, 'st-axis')
    for (const mark of ticks(0, yr.max, yr.step)) scene += seg(ruler, Yp(mark), ruler + 6, Yp(mark), 'st-axis') + text(ruler - 5, Yp(mark) + 4, fmt(mark) + ' m', { anchor: 'end', cls: 'st-tick' })
    scene += seg(ruler, Yp(m.y), cx - 12, Yp(m.y), 'st-guide')
    for (let s = 0; s <= t + 1e-9; s += 0.25) scene += dot(cx, Yp(throwModel(v0, g, s).y), 'st-fill q-position st-faint', 3.4)
    scene += dot(cx, Yp(m.y), 'st-ball', 9)
    const vScale = 60 / v0
    scene += arrow(cx - 22, Yp(m.y), cx - 22, Yp(m.y) - m.v * vScale, 'velocity') + text(cx - 30, Yp(m.y) - m.v * vScale / 2 + 4, 'v = ' + signed(m.v, 1) + ' m/s', { anchor: 'end', q: 'velocity' })
    scene += arrow(cx + 22, Yp(m.y), cx + 22, Yp(m.y) + 34, 'acceleration') + text(cx + 30, Yp(m.y) + 26, 'a = ' + signed(-g) + ' m/s²', { q: 'acceleration' })
    const end = m.flight
    const step = end > 6 ? 1 : 0.5
    // Height graph
    const P = plot({ w, h: 180, x: [0, end], y: [0, yr.max], xTicks: ticks(0, end, step), yTicks: ticks(0, yr.max, yr.step), xLabel: 't (s)', yLabel: 'height y (m)' })
    const curve = n => Array.from({ length: n + 1 }, (_, i) => i * end / n)
    let yt = P.frame + poly(curve(60).map(s => [P.X(s), P.Y(throwModel(v0, g, s).y)]), 'st-line q-position')
    const hs = state.tangent ? Math.min(Number(state.h) || 0, end - t) : 0
    if (hs > 0.001) {
      // Secant from t to t + h: an average velocity that tends to the tangent's slope as h shrinks.
      const y2 = throwModel(v0, g, t + hs).y, slope = (y2 - m.y) / hs, span = end / 4
      const a = Math.max(0, t - span * 0.4), b = Math.min(end, t + hs + span * 0.4)
      yt += `<g class="st-dashed">${seg(P.X(a), P.Y(m.y + slope * (a - t)), P.X(b), P.Y(m.y + slope * (b - t)), 'st-line q-velocity st-thin')}</g>`
      yt += seg(P.X(t), P.Y(m.y), P.X(t + hs), P.Y(m.y), 'st-guide') + seg(P.X(t + hs), P.Y(m.y), P.X(t + hs), P.Y(y2), 'st-guide') + dot(P.X(t + hs), P.Y(y2), 'st-fill q-position st-faint', 3.5)
      yt += text(P.X(b) + 4, P.Y(m.y + slope * (b - t)) + 4, 'secant ' + signed(slope, 2), { q: 'velocity' })
    }
    if (state.tangent) {
      const span = end / 5
      const a = Math.max(0, t - span), b = Math.min(end, t + span)
      yt += seg(P.X(a), P.Y(m.y + m.v * (a - t)), P.X(b), P.Y(m.y + m.v * (b - t)), 'st-line q-velocity st-thin')
      yt += text(P.X(b) + 4, P.Y(m.y + m.v * (b - t)) + 4, 'slope ' + signed(m.v, 1) + ' m/s', { q: 'velocity' })
    }
    yt += dot(P.X(t), P.Y(m.y), 'st-fill q-position') + P.cursor(t)
    // Velocity graph
    const vmax = Math.ceil(v0 / 5) * 5
    const V = plot({ w, h: 170, x: [0, end], y: [-vmax, vmax], xTicks: ticks(0, end, step), yTicks: ticks(-vmax, vmax, vmax > 20 ? 10 : 5), xLabel: 't (s)', yLabel: 'v (m/s)' })
    let vt = V.frame
    if (state.shade) {
      const zero = Math.min(t, m.top)
      vt += area([[V.X(0), V.Y(0)], [V.X(0), V.Y(v0)], [V.X(zero), V.Y(v0 - g * zero)], [V.X(zero), V.Y(0)]], 'st-area q-position')
      if (t > m.top) vt += area([[V.X(m.top), V.Y(0)], [V.X(t), V.Y(m.v)], [V.X(t), V.Y(0)]], 'st-area st-area-neg q-position')
      vt += text(V.X(Math.min(t, m.top) / 3), V.Y(v0 / 4), 'area = ' + signed(m.y) + ' m', { q: 'position', cls: 'st-strong' })
    }
    vt += seg(V.X(0), V.Y(v0), V.X(end), V.Y(-v0), 'st-line q-velocity')
    if (!state.shade) {
      const t0 = Math.min(Math.floor(t), Math.max(0, end - 1))
      vt += area([[V.X(t0), V.Y(v0 - g * t0)], [V.X(t0 + 1), V.Y(v0 - g * t0)], [V.X(t0 + 1), V.Y(v0 - g * (t0 + 1))]], 'st-triangle')
      vt += text(V.X(t0 + 1) + 5, V.Y(v0 - g * (t0 + 0.5)) + 4, 'Δv = ' + signed(-g) + ' each second', { q: 'acceleration' })
    }
    vt += dot(V.X(t), V.Y(m.v), 'st-fill q-velocity') + V.cursor(t)
    const equation = mml.math(
      mml.row(mml.v('v', 'velocity'), mml.o('='), mml.sub(mml.v('v', 'velocity'), mml.n(0)), mml.o('+'), mml.v('a', 'acceleration'), mml.v('t'), mml.o('='),
        mml.n(v0, 'velocity'), mml.o('+'), mml.paren(mml.n(-g, 'acceleration')), mml.o('×'), mml.n(fmt(t)), mml.o('='), mml.n(signed(m.v), 'velocity'), mml.u('m/s')),
      mml.row(mml.v('y', 'position'), mml.o('='), mml.sub(mml.v('v', 'velocity'), mml.n(0)), mml.v('t'), mml.o('+'), mml.frac(mml.n(1), mml.n(2)), mml.v('a', 'acceleration'), mml.sup(mml.v('t'), mml.n(2)),
        mml.o('='), mml.n(fmt(v0 * t)), mml.o('−'), mml.n(fmt(g * t * t / 2)), mml.o('='), mml.n(fmt(m.y), 'position'), mml.u('m')),
      ...(hs > 0.001 ? [mml.row(mml.frac(mml.row(mml.v('y', 'position'), mml.paren(mml.row(mml.v('t'), mml.o('+'), mml.v('h'))), mml.o('−'), mml.v('y', 'position'), mml.paren(mml.v('t'))), mml.v('h')),
        mml.o('='), mml.v('v', 'velocity'), mml.paren(mml.v('t')), mml.o('−'), mml.frac(mml.row(mml.v('g'), mml.v('h')), mml.n(2)), mml.o('='), mml.n(signed(m.v, 2), 'velocity'), mml.o('−'), mml.n(fmt(g * hs / 2, 2)),
        mml.o('='), mml.n(signed(m.v - g * hs / 2, 2), 'velocity'), mml.u('m/s'), mml.gap, mml.o('→'), mml.v('v', 'velocity'), mml.paren(mml.v('t')), mml.sp, mml.t('as'), mml.sp, mml.v('h'), mml.o('→'), mml.n(0))] : []),
      ...(state.shade ? [mml.row(mml.v('y', 'position'), mml.paren(mml.v('t')), mml.o('='), mml.int(mml.n(0), mml.v('t')), mml.paren(mml.row(mml.sub(mml.v('v', 'velocity'), mml.n(0)), mml.o('−'), mml.v('g'), mml.v('s'))), mml.d(mml.v('s')),
        mml.o('='), mml.n(fmt(m.y), 'position'), mml.u('m'))] : []))
    const summary = `At ${fmt(t)} s the ball is ${fmt(m.y)} m above the hand, ` +
      (Math.abs(m.v) < 0.05 ? 'momentarily at rest at the top, ' : `moving ${m.v > 0 ? 'up' : 'down'} at ${fmt(Math.abs(m.v))} m/s, `) + `with acceleration ${signed(-g)} m/s².` +
      (hs > 0.001 ? ` The secant over the next ${fmt(hs, 2)} s has slope ${signed(m.v - g * hs / 2, 2)} m/s, off the tangent by ${fmt(g * hs / 2, 2)} m/s.` : '')
    return {
      panels: [
        { id: 'scene', label: 'The throw', svg: svg(w, h, 'The throw. ' + summary, scene) },
        { id: 'yt', label: 'Height graph', svg: svg(w, 180, `Height against time: a symmetric arch peaking at ${fmt(m.peak)} m at ${fmt(m.top)} s`, yt) },
        { id: 'vt', label: 'Velocity graph', svg: svg(w, 170, `Velocity against time: a straight line from ${signed(v0)} to ${signed(-v0)} m/s, crossing zero at ${fmt(m.top)} s`, vt) }
      ], equation, summary
    }
  }
}

// ---- 4. Displacement from a velocity log ------------------------------------------------------------------
const samples = {
  id: 'physics-samples', title: 'From a velocity log to a position', legend: ['velocity', 'position'],
  initial: { model: 'trap', t: 1 },
  clock: state => ({ key: 't', min: 0, max: (state.custom ?? lessonSamples).at(-1)[0], step: 0.05, unit: 's', label: 't (time)' }),
  controls: [{ key: 'model', kind: 'select', label: 'Between readings', options: [['trap', 'straight line (trapezoid)'], ['left', 'hold the left reading']] }],
  steps: [
    { title: 'Each strip is width × mean', text: 'Between two readings, a straight [[velocity:velocity]] line makes a trapezoid. Its area, width times the mean of its ends, is the [[position:displacement]] in that interval: 1 s × ½(4 + 2) m/s = +3 m.', set: { model: 'trap', t: 1 } },
    { title: 'Below the axis counts backwards', text: 'After 2 s the [[velocity:velocity]] is negative. Area below the axis subtracts, so the cart’s [[position:position]] starts to fall back.', set: { model: 'trap', t: 3 } },
    { title: 'Back where it started', text: 'By 4 s the area above and the area below cancel: net [[position:displacement]] 0 m, yet the cart travelled 8 m.', set: { model: 'trap', t: 4 } },
    { title: 'A different model, a different answer', text: 'Holding each left reading turns the strips into rectangles. The log is the same, but this model says +10 m. The readings alone cannot tell you which model is right.', set: { model: 'left', t: 4 } }
  ],
  sonify: state => velocityAt(state.custom ?? lessonSamples, state.model, state.t),
  labs: [{ kind: 'draw', title: 'Draw the velocity', brief: 'Sketch any velocity graph and the cart drives it. The position graph is built from the area under your curve, strip by strip.' }],
  python: {
    names: ['samples'],
    code: state => '# Velocity readings: (time in s, velocity in m/s).\nsamples = ' +
      JSON.stringify(state.custom ?? lessonSamples).replace(/\[(\-?[\d.]+),(\-?[\d.]+)\]/g, '($1, $2)').replace(/,\(/g, ', (') +
      '\n\ntotal = 0\nfor (t0, v0), (t1, v1) in zip(samples, samples[1:]):\n    total += (t1 - t0) * (v0 + v1) / 2\nprint("trapezoid total:", total, "m")',
    read({ samples: points }, state) {
      const ok = Array.isArray(points) && points.length >= 2 && points.length <= 8 &&
        points.every((p, i) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && Math.abs(p[1]) <= 30 && p[0] >= 0 && p[0] <= 30 && (i === 0 || p[0] > points[i - 1][0]))
      if (!ok) return 'Use 2 to 8 readings, times from 0 to 30 s that strictly increase, and velocities within ±30 m/s.'
      return { custom: points.map(([a, b]) => [a, b]), t: points.at(-1)[0], model: state.model }
    }
  },
  view(state, { w }) {
    const data = state.custom ?? lessonSamples
    const { t, model } = state
    const start = data[0][0], end = data.at(-1)[0]
    const now = sampleModel(data, model, Math.max(t, start))
    const fine = Array.from({ length: 121 }, (_, i) => start + i * (end - start) / 120)
    const path = fine.map(s => [s, sampleModel(data, model, s).displacement])
    const xr = niceRange(path.map(p => p[1]), 0.15)
    const vr = niceRange(data.map(p => p[1]), 0.2, data.some(p => Math.abs(p[1]) > 10) ? 5 : 2)
    const step = end - start > 6 ? 2 : 1
    // Rail: the cart's displacement from its starting point.
    const { X, base, body } = rail(w, 118, [Math.min(xr.min, -1), Math.max(xr.max, 1)])
    let scene = body + seg(X(0), 16, X(0), base, 'st-guide') + text(X(0) + 4, 14, 'start', { cls: 'st-tick' })
    for (let s = start; s < t - 1e-9; s += 0.25) scene += dot(X(sampleModel(data, model, s).displacement), base, 'st-fill q-position st-faint', 3)
    scene += cart(X(now.displacement), base)
    if (Math.abs(now.v) > 0.05) scene += arrow(X(now.displacement), base - 17, X(now.displacement) + Math.max(-70, Math.min(70, now.v * 16)), base - 17, 'velocity')
    // Velocity graph with strips
    const V = plot({ w, h: 190, x: [start, end], y: [vr.min, vr.max], xTicks: ticks(start, end, step), yTicks: ticks(vr.min, vr.max, vr.step), xLabel: 't (s)', yLabel: 'v (m/s)' })
    let vt = V.frame
    for (const strip of now.strips) {
      const corners = [[strip.a, 0], [strip.a, strip.va], [strip.end, strip.vEnd], [strip.end, 0]].map(([a, b]) => [V.X(a), V.Y(b)])
      vt += area(corners, 'st-area q-position' + (strip.area < 0 ? ' st-area-neg' : ''))
      if (strip.end - strip.a > (end - start) / 12) vt += text((V.X(strip.a) + V.X(strip.end)) / 2, V.Y(0) + (strip.area >= 0 ? 16 : -8), signed(strip.area, 2) + ' m', { anchor: 'middle', q: 'position', cls: 'st-strong' })
    }
    const modelLine = model === 'left' ? data.slice(1).flatMap(([b], i) => [[data[i][0], data[i][1]], [b, data[i][1]]]) : data
    vt += poly(modelLine.map(([a, b]) => [V.X(a), V.Y(b)]), 'st-line q-velocity')
    for (const [a, b] of data) vt += dot(V.X(a), V.Y(b), 'st-open q-velocity', 5)
    vt += V.cursor(t)
    // Accumulated position graph
    const P = plot({ w, h: 170, x: [start, end], y: [xr.min, xr.max], xTicks: ticks(start, end, step), yTicks: ticks(xr.min, xr.max, xr.step), xLabel: 't (s)', yLabel: 'Δx (m)' })
    const upTo = path.filter(([s]) => s <= t + 1e-9)
    let xt = P.frame + poly(path.map(([a, b]) => [P.X(a), P.Y(b)]), 'st-line q-position st-ghost') +
      (upTo.length > 1 ? poly([...upTo, [t, now.displacement]].map(([a, b]) => [P.X(a), P.Y(b)]), 'st-line q-position') : '') +
      dot(P.X(t), P.Y(now.displacement), 'st-fill q-position') + P.cursor(t)
    const terms = now.strips.map(strip => mml.sn(Number(strip.area.toFixed(2)), 'position'))
    const equation = mml.math(mml.row(mml.up('Δx', 'position'), mml.o('='), ...(terms.length ? terms.flatMap((term, i) => i ? [mml.o('+'), term] : [term]) : [mml.n(0)]),
      mml.o('='), mml.n(signed(now.displacement), 'position'), mml.u('m')),
      mml.row(mml.t('distance'), mml.o('='), mml.n(fmt(now.distance)), mml.u('m')))
    const summary = `Under the ${model === 'left' ? 'left-reading' : 'straight-line'} model, by ${fmt(t)} s the cart is ${signed(now.displacement)} m from its start and has travelled ${fmt(now.distance)} m. Its velocity now is ${signed(now.v)} m/s.`
    return {
      panels: [
        { id: 'rail', label: 'The rail', svg: svg(w, 118, 'The rail. ' + summary, scene) },
        { id: 'vt', label: 'Velocity log', svg: svg(w, 190, 'Velocity readings ' + data.map(([a, b]) => `${signed(b)} m/s at ${fmt(a)} s`).join(', ') + '. Shaded strips: ' + now.strips.map(s => signed(s.area) + ' m').join(', '), vt) },
        { id: 'xt', label: 'Position built up', svg: svg(w, 170, `Displacement built from the strips, now ${signed(now.displacement)} m`, xt) }
      ], equation, summary
    }
  }
}

export const motionStages = { [measure.id]: measure, [graphs.id]: graphs, [acceleration.id]: acceleration, [samples.id]: samples }
