// Interactive Physics figures, including SVG plots and a 3D membrane.
// Models are pure and exported for independent numerical verification.
// Strict CSP: zero inline style="..." or on*= attributes; zero external URLs.
import { arrow, dot, escapeText, label, line, number, path, svg } from './figure-kit.mjs'

import { springFigure } from './physics-spring.mjs'
import { weightFigure } from './physics-weight.mjs'
export { springAmplitudes, springModel } from './physics-spring.mjs'
import { lastEntry, plates, rootPanel, settlingPlot } from './study-planes.mjs'
import { compassFigures } from './physics-compass.mjs'
import { membraneFigure } from './physics-membrane.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const rect = (x, y, w, h, cls, extra = '') =>
  `<rect class="${cls}" x="${Number(x.toFixed(2))}" y="${Number(y.toFixed(2))}" width="${Number(w.toFixed(2))}" height="${Number(h.toFixed(2))}" rx="4"${extra}/>`
const clean = n => (Math.abs(n) < 1e-9 ? 0 : n)
const signed = n => {
  const c = clean(n)
  return c > 0 ? '+' + number(c) : number(c)
}

// ---------- 1. physReferenceFrame (physics-measure) --------------------------------------------
export const refTrips = [
  { label: '+1 m -> +3 m (direct)', marks: [1, 3] },
  { label: '+1 m -> +3 m -> +2 m (out & back)', marks: [1, 3, 2] },
  { label: '−1 m -> +2 m -> −1 m (round trip)', marks: [-1, 2, -1] }
]
export function referenceFrameModel(tripIdx, origin, dirIdx) {
  const trip = refTrips[tripIdx]
  const sign = dirIdx === 0 ? 1 : -1
  const coords = trip.marks.map(m => clean(sign * (m - origin)))
  const displacement = clean(coords.at(-1) - coords[0])
  let distance = 0
  for (let i = 1; i < trip.marks.length; i++) distance += Math.abs(trip.marks[i] - trip.marks[i - 1])
  return {
    tripLabel: trip.label,
    marks: trip.marks,
    origin,
    sign,
    dirLabel: dirIdx === 0 ? 'Right +' : 'Left +',
    coords,
    displacement,
    distance
  }
}

function drawReferenceFrame(s) {
  const t = referenceFrameModel(s.trip, s.origin, s.dir)
  const px = m => 190 + m * 36
  let body = line(28, 76, 352, 76, 'study-axis')
  for (let m = -3; m <= 4; m++) {
    const x = px(m)
    body += line(x, 71, x, 81, 'study-axis') + label(x, 96, number(m), 'middle', 'study-tick')
    body += label(x, 114, number(clean(t.sign * (m - t.origin))), 'middle', m === t.origin ? 'study-big' : 'study-tick')
  }
  body += label(24, 96, 'Rail', 'end', 'study-tick') + label(24, 114, 'x\'', 'end', 'study-tick')
  const ox = px(t.origin)
  body += dot(ox, 76, 'study-new', 5) + label(ox, 134, 'Origin (0\')', 'middle')
  const axisStart = t.sign > 0 ? [ox + 8, 146] : [ox - 8, 146]
  const axisEnd = t.sign > 0 ? [ox + 68, 146] : [ox - 68, 146]
  body += arrow(axisStart, axisEnd, 'study-first') + label(t.sign > 0 ? ox + 74 : ox - 74, 150, '+ axis', t.sign > 0 ? 'start' : 'end', 'study-tick')
  t.marks.forEach((m, i) => {
    const y = 44 - i * 11
    if (i > 0) body += arrow([px(t.marks[i - 1]), y], [px(m), y], i === 1 ? 'study-second' : 'study-scaled')
  })
  body += dot(px(t.marks[0]), 66, 'study-open study-probe', 4) + dot(px(t.marks.at(-1)), 66, 'study-dot', 5)
  body += arrow([px(t.marks[0]), 58], [px(t.marks.at(-1)), 58], 'study-vector')
  const coordPath = t.coords.map(c => number(c) + ' m').join(' -> ')
  const result = `${t.dirLabel}, origin at rail ${number(t.origin)} m. Coordinates: ${coordPath}. Displacement Δx = ${signed(t.displacement)} m; distance travelled = ${number(t.distance)} m.`
  const detail = `<p class="small">Moving the origin shifts every coordinate equally and leaves Δx unchanged. Reversing + flips the sign of Δx, while distance (${number(t.distance)} m) stays non-negative and frame-independent.</p>`
  return { plot: svg(380, 162, `Rail frame with origin at ${number(t.origin)} m and ${t.dirLabel}`, body), result, detail }
}

// ---------- 2. physSlopeSpeed (physics-graphs) ------------------------------------------------
export const slopeScenarios = [
  { label: 'A rises 1->9 m; B starts higher 6->8 m', a: [1, 2], b: [6, 0.5], answer: 0 },
  { label: 'A flat at 6 m (v=0); B falls 5->1 m', a: [6, 0], b: [5, -1], answer: 1 },
  { label: 'Crossing lines: A −2->6 m; B 6->−2 m', a: [-2, 2], b: [6, -2], answer: 2 }
]
export function slopeSpeedModel(scenarioIdx, t) {
  const sc = slopeScenarios[scenarioIdx]
  const [a0, va] = sc.a
  const [b0, vb] = sc.b
  const xa = clean(a0 + va * t)
  const xb = clean(b0 + vb * t)
  const higher = xa > xb ? 'Cart A' : xb > xa ? 'Cart B' : 'Tied'
  const fasterIdx = Math.abs(va) > Math.abs(vb) ? 0 : Math.abs(vb) > Math.abs(va) ? 1 : 2
  return { label: sc.label, t, a0, va, b0, vb, xa, xb, higher, fasterIdx }
}

function drawSlopeSpeed(s) {
  const m = slopeSpeedModel(s.scenario, s.t)
  const revealed = Boolean(s.revealed)
  const px = t => 48 + t * 62
  const py = x => 148 - x * 12
  let body = line(48, 22, 48, 174, 'study-axis') + line(48, 148, 306, 148, 'study-axis')
  for (let t = 0; t <= 4; t++) body += line(px(t), 148, px(t), 153, 'study-axis') + label(px(t), 166, number(t), 'middle', 'study-tick')
  for (let x = -2; x <= 10; x += 2) body += line(44, py(x), 300, py(x), x === 0 ? 'study-axis' : 'study-grid') + label(39, py(x) + 4, number(x), 'end', 'study-tick')
  body += label(306, 180, 'Time t (s)', 'end', 'study-tick') + label(10, 14, 'Position x (m)', 'start', 'study-tick')
  body += line(px(0), py(m.a0), px(4), py(m.a0 + 4 * m.va), 'study-first')
  body += line(px(0), py(m.b0), px(4), py(m.b0 + 4 * m.vb), 'study-second')
  body += line(px(m.t), 22, px(m.t), 174, 'study-now')
  body += dot(px(m.t), py(m.xa), 'study-dot', 4.5) + dot(px(m.t), py(m.xb), 'study-open study-probe', 4.5)
  if (revealed) {
    // Draw rise/run slope triangle on Cart A and Cart B over 1 s where inside [0,4]
    const t0 = Math.min(m.t, 3), t1 = t0 + 1
    body += line(px(t0), py(m.a0 + m.va * t0), px(t1), py(m.a0 + m.va * t0), 'study-leg') +
      line(px(t1), py(m.a0 + m.va * t0), px(t1), py(m.a0 + m.va * t1), 'study-first')
    body += label(250, 34, `v_A=${signed(m.va)} m/s`, 'start', 'study-tick') + label(250, 48, `v_B=${signed(m.vb)} m/s`, 'start', 'study-tick')
  } else {
    body += label(250, 34, 'v_A = ?', 'start', 'study-tick') + label(250, 48, 'v_B = ?', 'start', 'study-tick')
  }
  const fasterText = ['Cart A moves faster (larger |slope|)', 'Cart B moves faster (larger |slope|)', 'Both share the same speed |v|'][m.fasterIdx]
  const result = !revealed
    ? `At t = ${number(m.t)} s: x_A = ${number(m.xa)} m, x_B = ${number(m.xb)} m (${m.higher} is higher on the graph). Predict which cart is moving faster, then reveal.`
    : `At t = ${number(m.t)} s: x_A = ${number(m.xa)} m (slope v_A = ${signed(m.va)} m/s), x_B = ${number(m.xb)} m (slope v_B = ${signed(m.vb)} m/s). ${fasterText}.`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === m.fasterIdx ? ' Your prediction matches the slopes.' : ' Compare height with steepness: position height does not measure speed.')
    : ''
  const detail = `<ul class="study-legend"><li><span class="study-swatch study-first"></span>Cart A</li><li><span class="study-swatch study-second"></span>Cart B</li></ul>` +
    (checkNote ? `<p class="small">${escapeText(checkNote)}</p>` : '')
  return { plot: svg(340, 186, `Position-time graph for ${m.label} at t = ${number(m.t)} s`, body), result, detail }
}

// ---------- 3. physProjectile (physics-acceleration) ------------------------------------------
export const projVy0 = [10, 15, 20]
export const projVx0 = [0, 4, 8]
export function projectileModel(vyIdx, vxIdx, tIdx) {
  const g = 10
  const vy0 = projVy0[vyIdx]
  const vx0 = projVx0[vxIdx]
  const totalT = (2 * vy0) / g
  const frac = tIdx * 0.25
  const t = clean(frac * totalT)
  const x = clean(vx0 * t)
  const y = clean(vy0 * t - 0.5 * g * t * t)
  const vx = vx0
  const vy = clean(vy0 - g * t)
  const maxH = clean((vy0 * vy0) / (2 * g))
  const maxR = clean(vx0 * totalT)
  return { g, vy0, vx0, totalT, frac, t, x, y, vx, vy, ay: -g, maxH, maxR, atApex: tIdx === 2 }
}

function drawProjectile(s) {
  const m = projectileModel(s.vy0, s.vx0, s.tIdx)
  const revealed = Boolean(s.revealed)
  const xScale = m.maxR > 0 ? 115 / m.maxR : 1
  const yScale = 98 / m.maxH
  const px = x => (m.maxR > 0 ? 28 + x * xScale : 90)
  const py = y => 136 - y * yScale
  const arc = Array.from({ length: 21 }, (_, i) => {
    const ti = (i / 20) * m.totalT
    return [px(m.vx0 * ti), py(m.vy0 * ti - 0.5 * m.g * ti * ti)]
  })
  let left = line(18, 136, 162, 136, 'study-axis') + path(arc, 'study-curve') + dot(px(m.x), py(m.y), 'study-dot', 5)
  left += label(18, 16, 'Trajectory (y vs x)', 'start', 'study-tick')
  left += arrow([px(m.x), py(m.y)], [px(m.x) + m.vx * 3, py(m.y) - m.vy * 1.4], 'study-first')
  if (revealed) {
    left += arrow([px(m.x), py(m.y)], [px(m.x), py(m.y) + 24], 'study-vector')
    const axAnchor = px(m.x) > 110 ? 'end' : 'start'
    const axLabelX = px(m.x) > 110 ? px(m.x) - 8 : px(m.x) + 8
    left += label(axLabelX, py(m.y) + 22, 'a = −10', axAnchor, 'study-tick')
  }
  // Right panel: v_y(t)
  const tx = t => 32 + (t / m.totalT) * 124
  const ty = v => 86 - v * 2.5
  let right = line(32, 26, 32, 148, 'study-axis') + line(30, ty(0), 162, ty(0), 'study-axis')
  right += label(18, 16, 'v_y(t) (m/s)', 'start', 'study-tick') + label(160, 162, 't (s)', 'end', 'study-tick')
  right += line(tx(m.t), 26, tx(m.t), 148, 'study-now')
  if (revealed) {
    right += line(tx(0), ty(m.vy0), tx(m.totalT), ty(-m.vy0), 'study-rule') + dot(tx(m.t), ty(m.vy), 'study-dot', 4.5)
    right += label(95, 138, 'Constant slope = −10 m/s²', 'middle', 'study-tick')
  } else {
    right += label(95, 70, 'Slope hidden until reveal', 'middle', 'study-tick')
  }
  const plot = `<div class="study-pair"><figure><figcaption>Path &amp; velocity</figcaption>${svg(175, 170, 'Projectile trajectory and velocity vector', left)}</figure><figure><figcaption>Vertical velocity clock</figcaption>${svg(175, 170, 'Vertical velocity versus time', right)}</figure></div>`
  const result = !revealed
    ? `At t = ${number(m.t)} s (${m.atApex ? 'apex: v_y = 0' : `v_y = ${signed(m.vy)} m/s`}), height y = ${number(m.y)} m, v_x = ${number(m.vx)} m/s. Predict a_y (up is +), then reveal.`
    : `At t = ${number(m.t)} s: x = ${number(m.x)} m, y = ${number(m.y)} m, v = (${number(m.vx)}, ${signed(m.vy)}) m/s, and a_y = −10 m/s² everywhere (including at the peak where v_y = 0).`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === 1 ? ' Correct: gravity never turns off when v_y crosses zero.' : ' Watch the straight v_y(t) line: its slope stays −10 m/s² even at v_y = 0.')
    : ''
  return { plot, result, detail: `<p class="small">g = 10 m/s² downward, drag negligible.${escapeText(checkNote)}</p>` }
}

// ---------- 4. physVelocityArea (physics-samples) ---------------------------------------------
export const velMidTimes = [1, 2, 3]
export function velocityAreaModel(midIdx, mode, tMax) {
  const midT = velMidTimes[midIdx]
  const pts = [[0, 4], [midT, 2], [4, -4]]
  let disp = 0, dist = 0
  const pieces = []
  for (let i = 1; i < pts.length; i++) {
    const [a, va] = pts[i - 1], [b, vb] = pts[i]
    if (tMax <= a) break
    const endT = Math.min(b, tMax)
    const dt = endT - a
    if (dt <= 0) continue
    const vend = mode === 1 ? va : va + (vb - va) * (dt / (b - a))
    const vstart = va
    let pieceDisp, pieceDist
    if (mode === 1) {
      pieceDisp = dt * vstart
      pieceDist = dt * Math.abs(vstart)
    } else {
      pieceDisp = dt * (vstart + vend) / 2
      if (vstart * vend >= 0) pieceDist = Math.abs(pieceDisp)
      else {
        const tz = dt * Math.abs(vstart) / (Math.abs(vstart) + Math.abs(vend))
        pieceDist = 0.5 * tz * Math.abs(vstart) + 0.5 * (dt - tz) * Math.abs(vend)
      }
    }
    const used = mode === 2 ? pieceDist : pieceDisp
    disp += used
    dist += pieceDist
    pieces.push({ a, b: endT, vstart, vend: mode === 1 ? vstart : vend, area: clean(used) })
  }
  return { midT, mode, tMax, pts, disp: clean(disp), dist: clean(dist), pieces }
}

function drawVelocityArea(s) {
  const m = velocityAreaModel(s.midT, s.mode, s.t)
  const px = t => 46 + t * 62, py = v => 92 - v * 14
  let body = line(46, 20, 46, 162, 'study-axis') + line(42, py(0), 308, py(0), 'study-axis')
  for (let t = 0; t <= 4; t++) body += label(px(t), 174, number(t), 'middle', 'study-tick')
  for (let v = -4; v <= 4; v += 2) body += line(42, py(v), 300, py(v), v === 0 ? 'study-axis' : 'study-grid') + label(36, py(v) + 4, number(v), 'end', 'study-tick')
  for (const p of m.pieces) {
    const spans = (m.mode !== 1 && p.vstart * p.vend < 0)
      ? (() => {
          const tZero = p.a + (p.b - p.a) * Math.abs(p.vstart) / (Math.abs(p.vstart) + Math.abs(p.vend))
          return [[p.a, tZero, p.vstart, 0], [tZero, p.b, 0, p.vend]]
        })()
      : [[p.a, p.b, p.vstart, p.vend]]
    for (const [sa, sb, sv1, sv2] of spans) {
      const cls = m.mode === 2 ? 'study-below' : (sv1 + sv2) >= 0 ? 'study-below' : 'study-above'
      const y1 = m.mode === 2 ? py(Math.abs(sv1)) : py(sv1)
      const y2 = m.mode === 2 ? py(Math.abs(sv2)) : py(sv2)
      body += `<polygon class="${cls}" points="${[[px(sa), py(0)], [px(sa), y1], [px(sb), y2], [px(sb), py(0)]].map(q => q.map(n => Number(n.toFixed(2))).join(',')).join(' ')}"/>`
    }
  }
  const curvePts = m.mode === 1 ? [[0, 4], [m.midT, 4], [m.midT, 2], [4, 2]] : m.pts
  body += path(curvePts.map(([t, v]) => [px(t), py(v)]), 'study-rule')
  for (const [t, v] of m.pts) body += dot(px(t), py(v), 'study-dot', 4)
  body += line(px(m.tMax), 20, px(m.tMax), 162, 'study-now')
  body += label(306, 186, 'Time t (s)', 'end', 'study-tick') + label(10, 14, 'v (m/s)', 'start', 'study-tick')
  const modeName = ['Trapezoid linear segments', 'Left-endpoint step', 'Unsigned abs() distance trap'][m.mode]
  const result = `${modeName}, middle sample at t = ${number(m.midT)} s, up to t = ${number(m.tMax)} s: accumulated ${m.mode === 2 ? 'unsigned total' : 'signed displacement'} = ${signed(m.disp)} m (true path distance = ${number(m.dist)} m).`
  const detail = `<p class="small">${m.pieces.length ? 'Interval contributions: ' + m.pieces.map(p => `${signed(p.area)} m (${number(p.a)}–${number(p.b)} s)`).join(', ') + '.' : 'At t = 0 s no interval has elapsed.'}</p>`
  return { plot: svg(330, 192, `Velocity-time samples using ${modeName}`, body), result, detail }
}

// ---------- 5. physSystemCut (physics-system) --------------------------------------------------
export const sysPushes = [6, 12, 18]
export function systemCutModel(pushIdx, pushSide, boundary) {
  const push = sysPushes[pushIdx]
  const mA = 4, mB = 2
  const dir = pushSide === 0 ? 1 : -1
  const accel = clean((dir * push) / (mA + mB))
  // Push right on 4 kg => contact on 2 kg is +2*a, on 4 kg is -2*a. Push left on 2 kg => contact on 4 kg is +4*a (left), on 2 kg is -4*a (right).
  const contactMag = pushSide === 0 ? clean(mB * Math.abs(accel)) : clean(mA * Math.abs(accel))
  const sysMass = boundary === 0 ? mA + mB : boundary === 1 ? mA : mB
  const netForce = clean(sysMass * accel)
  return { push, pushSide, boundary, mA, mB, dir, accel, contactMag, sysMass, netForce }
}

function drawSystemCut(s) {
  const m = systemCutModel(s.push, s.pushSide, s.boundary)
  let body = line(28, 118, 332, 118, 'study-axis')
  body += rect(108, 70, 74, 48, m.boundary === 2 ? 'study-open' : 'study-below') + label(145, 98, '4 kg', 'middle')
  body += rect(184, 78, 52, 40, m.boundary === 1 ? 'study-open' : 'study-below') + label(210, 102, '2 kg', 'middle')
  const boxCoords = [[98, 60, 148, 64], [98, 60, 92, 64], [178, 68, 66, 56]][m.boundary]
  body += rect(...boxCoords, 'study-frame', ' stroke-dasharray="5 3"')
  // External push arrow
  if (m.pushSide === 0) body += arrow([46, 94], [106, 94], 'study-vector') + label(72, 84, `${number(m.push)} N`, 'middle')
  else body += arrow([298, 98], [238, 98], 'study-vector') + label(272, 88, `${number(m.push)} N`, 'middle')
  // Contact force arrows on single-cart boundaries
  if (m.boundary === 1) {
    const fc = m.pushSide === 0 ? -m.contactMag : -m.contactMag
    body += arrow([224, 94], [184, 94], 'study-first') + label(206, 62, `Contact ${number(Math.abs(fc))} N`, 'middle', 'study-tick')
  } else if (m.boundary === 2) {
    const fc = m.contactMag
    body += arrow([146, 98], [182, 98], 'study-first') + label(162, 62, `Contact ${number(fc)} N`, 'middle', 'study-tick')
  } else {
    body += label(172, 50, 'Internal contact cancels inside boundary', 'middle', 'study-tick')
  }
  const sysLabel = ['Combined 4 kg + 2 kg system', 'Left 4 kg cart alone', 'Right 2 kg cart alone'][m.boundary]
  const result = `${sysLabel}: push = ${number(m.push)} N ${m.dir > 0 ? 'right on 4 kg' : 'left on 2 kg'}. Both carts accelerate at ${signed(m.accel)} m/s². Contact force between carts = ${number(m.contactMag)} N (3rd-law pair on different carts). Net external horizontal force on chosen system = ${signed(m.netForce)} N.`
  const detail = `<p class="small">Only forces exerted by agents outside the dashed boundary enter ΣF_ext = (${number(m.sysMass)} kg)(${signed(m.accel)} m/s²) = ${signed(m.netForce)} N.</p>`
  return { plot: svg(360, 138, `${sysLabel} free-body cut`, body), result, detail }
}

// ---------- 6. physInclineFbd (physics-components) --------------------------------------------
export const cratePulls = [10, 20, 30, 50]
export const crateAngles = [0, 30, 60]
export const crateMus = [0, 0.2, 0.4]
export function inclineFbdModel(pullIdx, angleIdx, muIdx) {
  const mass = 4, g = 10, weight = mass * g
  const pull = cratePulls[pullIdx], angle = crateAngles[angleIdx], mu = crateMus[muIdx]
  const rad = (angle * Math.PI) / 180
  const tx = clean(pull * Math.cos(rad))
  const ty = clean(pull * Math.sin(rad))
  const lifted = ty > weight + 1e-9
  const normal = lifted ? 0 : clean(weight - ty)
  const ay = lifted ? clean((ty - weight) / mass) : 0
  const friction = lifted ? 0 : clean(mu * normal)
  const netX = clean(tx - friction)
  const ax = clean(netX / mass)
  return { mass, weight, pull, angle, mu, tx, ty, normal, friction, netX, ax, ay, lifted }
}

function drawInclineFbd(s) {
  const m = inclineFbdModel(s.pull, s.angle, s.mu)
  let body = line(30, 128, 330, 128, 'study-axis') + rect(138, 86, 56, 40, 'study-below') + dot(166, 106, 'study-dot', 4)
  // Weight down (40 N)
  body += arrow([166, 106], [166, 152], 'study-second') + label(174, 154, `W=${number(m.weight)} N`, 'start', 'study-tick')
  // Normal up
  if (m.normal > 0) body += arrow([166, 106], [166, 106 - m.normal * 1.15], 'study-first') + label(158, 56, `N=${number(m.normal)} N`, 'end', 'study-tick')
  // Tension at angle
  const rad = (m.angle * Math.PI) / 180
  const len = Math.min(82, m.pull * 1.65)
  const dx = len * Math.cos(rad), dy = len * Math.sin(rad)
  body += arrow([166, 106], [166 + dx, 106 - dy], 'study-vector')
  body += line(166, 106, 166 + dx, 106, 'study-leg') + line(166 + dx, 106, 166 + dx, 106 - dy, 'study-leg')
  body += label(170 + dx, 102 - dy, `T=${number(m.pull)} N`, 'start', 'study-tick')
  if (m.friction > 0) body += arrow([166, 106], [166 - Math.min(70, m.friction * 3), 106], 'study-scaled') + label(112, 98, `f_k=${number(m.friction)} N`, 'end', 'study-tick')
  const result = m.lifted
    ? `T = ${number(m.pull)} N at ${number(m.angle)}°: T_y = ${number(m.ty)} N exceeds 40 N weight! The crate lifts off the floor (N = 0 N, f_k = 0 N, a_y = ${signed(m.ay)} m/s²), a_x = ${signed(m.ax)} m/s².`
    : `Sliding right, T = ${number(m.pull)} N at ${number(m.angle)}°, μ_k = ${number(m.mu)}: T_x = ${number(m.tx)} N, T_y = ${number(m.ty)} N, N = ${number(m.normal)} N, f_k = ${number(m.friction)} N, net F_x = ${signed(m.netX)} N, a_x = ${signed(m.ax)} m/s².`
  const detail = `<p class="small">Vertical balance holds (N = 40 − T_y) only while T_y ≤ 40 N. Higher tilt lowers both normal force and friction, but also reduces forward pull T_x.</p>`
  return { plot: svg(360, 168, `Free-body diagram for 4 kg crate with ${number(m.pull)} N pull at ${number(m.angle)} degrees`, body), result, detail }
}

// ---------- 7. physFriction (physics-contact) -------------------------------------------------
export const fricMasses = [3, 5]
export const fricSurfaces = [
  { label: 'Dry floor (μ_s = 0.50, μ_k = 0.30)', muS: 0.5, muK: 0.3 },
  { label: 'Rough floor (μ_s = 0.60, μ_k = 0.40)', muS: 0.6, muK: 0.4 }
]
export function frictionModel(massIdx, surfIdx, push) {
  const mass = fricMasses[massIdx], g = 10, normal = mass * g
  const surf = fricSurfaces[surfIdx]
  const fsMax = clean(surf.muS * normal)
  const fkVal = clean(surf.muK * normal)
  const slips = push > fsMax + 1e-9
  const frictionMag = slips ? fkVal : push
  const accel = slips ? clean((push - fkVal) / mass) : 0
  return { mass, normal, ...surf, push, fsMax, fkVal, slips, frictionMag, accel, answerIdx: slips ? 2 : 0 }
}

function drawFriction(s) {
  const m = frictionModel(s.mass, s.surface, s.push)
  const revealed = Boolean(s.revealed)
  const px = p => 44 + p * 6.2, py = f => 148 - f * 3.1
  let body = line(44, 24, 44, 148, 'study-axis') + line(44, 148, 304, 148, 'study-axis')
  for (let p = 0; p <= 40; p += 10) body += label(px(p), 162, number(p), 'middle', 'study-tick')
  for (let f = 0; f <= 30; f += 10) body += line(44, py(f), 296, py(f), f === 0 ? 'study-axis' : 'study-grid') + label(38, py(f) + 4, number(f), 'end', 'study-tick')
  body += label(302, 174, 'Push (N)', 'end', 'study-tick') + label(10, 14, 'Friction (N)', 'start', 'study-tick')
  body += line(px(m.fsMax), 24, px(m.fsMax), 148, 'study-now') + label(px(m.fsMax) + 4, 34, `Max=${number(m.fsMax)} N`, 'start', 'study-tick')
  if (revealed) {
    body += line(px(0), py(0), px(m.fsMax), py(m.fsMax), 'study-first')
    body += line(px(m.fsMax), py(m.fkVal), px(40), py(m.fkVal), 'study-vector')
    body += dot(px(m.push), py(m.frictionMag), 'study-dot', 5)
  } else {
    body += label(176, 92, 'Predict static vs slip before reveal', 'middle', 'study-tick')
  }
  const result = !revealed
    ? `${number(m.mass)} kg box (N = ${number(m.normal)} N), ${m.label}, push = ${number(m.push)} N. Static limit μ_s N = ${number(m.fsMax)} N. Predict the friction force, then reveal.`
    : `${m.slips ? 'Slips (kinetic)' : 'Holds (static)'}: push ${number(m.push)} N ${m.slips ? '>' : '≤'} limit ${number(m.fsMax)} N, so friction = ${number(m.frictionMag)} N left and a = ${signed(m.accel)} m/s².`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === m.answerIdx ? ' Your prediction matches.' : ' Static friction matches the push up to μ_s N rather than staying equal to μ_s N below threshold.')
    : ''
  return { plot: svg(330, 180, `Friction versus push for ${number(m.mass)} kg box`, body), result, detail: `<p class="small">Kinetic friction μ_k N = ${number(m.fkVal)} N acts only once sliding starts.${escapeText(checkNote)}</p>` }
}

// ---------- 8. physCircular (physics-circular) -------------------------------------------------
export const circSpeeds = [2, 4, 6]
export const circRadii = [1, 2, 4]
export const circPositions = [
  { label: 'Rightmost (moving up)', ang: 0, vx: 0, vy: 1, nx: -1, ny: 0 },
  { label: 'Top (moving left)', ang: 90, vx: -1, vy: 0, nx: 0, ny: -1 },
  { label: 'Leftmost (moving down)', ang: 180, vx: 0, vy: -1, nx: 1, ny: 0 },
  { label: 'Bottom (moving right)', ang: 270, vx: 1, vy: 0, nx: 0, ny: 1 }
]
export function circularModel(speedIdx, radiusIdx, posIdx, cut) {
  const mass = 0.5, v = circSpeeds[speedIdx], r = circRadii[radiusIdx]
  const pos = circPositions[posIdx]
  const ac = clean((v * v) / r)
  const tension = cut === 0 ? clean(mass * ac) : 0
  return { mass, v, r, ...pos, cut, ac: cut === 0 ? ac : 0, requiredAc: ac, tension, answerIdx: cut === 0 ? 0 : 2 }
}

function drawCircular(s) {
  const m = circularModel(s.speed, s.radius, s.pos, s.cut)
  const revealed = Boolean(s.revealed)
  const cx = 175, cy = 98, R = 28 + m.r * 11
  const px = cx - m.nx * R, py = cy + m.ny * R // SVG y is downward!
  let body = `<circle class="study-grid" cx="${cx}" cy="${cy}" r="${R}"/>` + dot(cx, cy, 'study-axis', 3)
  if (m.cut === 0) body += line(cx, cy, px, py, 'study-leg')
  else body += line(cx, cy, (cx + px) / 2, (cy + py) / 2, 'study-now') + label((cx + px) / 2, (cy + py) / 2 - 6, 'cut!', 'middle', 'study-tick')
  body += dot(px, py, 'study-dot', 5.5)
  const vLen = 22 + m.v * 4
  body += arrow([px, py], [px + m.vx * vLen, py - m.vy * vLen], 'study-first')
  if (revealed) {
    if (m.cut === 0) {
      const fLen = Math.min(R - 6, 18 + m.ac * 1.5)
      body += arrow([px, py], [px + m.nx * fLen, py - m.ny * fLen], 'study-vector')
      body += label(cx, 18, `a_inward = ${number(m.ac)} m/s², T = ${number(m.tension)} N`, 'middle', 'study-tick')
    } else {
      body += line(px, py, px + m.vx * 65, py - m.vy * 65, 'study-tangent')
      body += label(cx, 18, 'F_net = 0: straight tangent coast!', 'middle', 'study-tick')
    }
  } else {
    body += label(cx, 18, 'Net force direction hidden until reveal', 'middle', 'study-tick')
  }
  const result = !revealed
    ? `0.5 kg puck at ${m.label}, speed v = ${number(m.v)} m/s, r = ${number(m.r)} m (${m.cut ? 'string cut' : 'string intact'}). Predict net force direction, then reveal.`
    : m.cut === 0
      ? `String intact at ${m.label}: v = ${number(m.v)} m/s, r = ${number(m.r)} m gives inward a = v²/r = ${number(m.ac)} m/s² and string tension T = ${number(m.tension)} N toward the centre (no outward force).`
      : `String just cut at ${m.label}: tension drops to 0 N, so a = 0 m/s² and the puck coasts straight along the tangent at ${number(m.v)} m/s.`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === m.answerIdx ? ' Your prediction matches.' : ' Remember: no outward centrifugal force acts on the puck.')
    : ''
  return { plot: svg(350, 196, `Circular motion puck at ${m.label}`, body), result, detail: `<p class="small">Green arrow shows tangent velocity v.${escapeText(checkNote)}</p>` }
}

// ---------- 9. physWorkAngle (physics-work) ----------------------------------------------------
export const workForces = [4, 8, 12]
export const workAngles = [0, 60, 90, 120, 180]
export const workDisps = [1, 2, 3]
export function workAngleModel(forceIdx, angleIdx, dispIdx) {
  const mass = 2, k0 = 4 // starts at 2 m/s
  const force = workForces[forceIdx], angle = workAngles[angleIdx], disp = workDisps[dispIdx]
  const rad = (angle * Math.PI) / 180
  const fAlong = clean(force * Math.cos(rad))
  const work = clean(fAlong * disp)
  const rawKf = clean(k0 + work)
  const reversed = rawKf < 0
  const stopDist = reversed ? clean(k0 / (-fAlong)) : null
  const vf = reversed ? 0 : clean(Math.sqrt((2 * rawKf) / mass))
  return { mass, k0, force, angle, disp, fAlong, work, kf: Math.max(0, rawKf), rawKf, reversed, stopDist, vf }
}

function drawWorkAngle(s) {
  const m = workAngleModel(s.force, s.angle, s.disp)
  let body = line(34, 108, 326, 108, 'study-axis')
  const startX = 95, endX = startX + m.disp * 52
  body += rect(startX - 16, 84, 32, 24, 'study-below') + arrow([startX, 124], [endX, 124], 'study-first')
  body += label((startX + endX) / 2, 142, `Δx = +${number(m.disp)} m`, 'middle', 'study-tick')
  const rad = (m.angle * Math.PI) / 180
  const fLen = 20 + m.force * 3.2
  body += arrow([startX, 96], [startX + fLen * Math.cos(rad), 96 - fLen * Math.sin(rad)], 'study-vector')
  body += label(startX + fLen * Math.cos(rad), 86 - fLen * Math.sin(rad), `F=${number(m.force)} N @ ${number(m.angle)}°`, 'middle', 'study-tick')
  const projX = startX + (m.fAlong / m.force) * fLen
  body += arrow([startX, 70], [projX, 70], 'study-scaled') + label(startX, 58, `F cos θ = ${signed(m.fAlong)} N`, 'middle', 'study-tick')
  const result = `F = ${number(m.force)} N at θ = ${number(m.angle)}° over +${number(m.disp)} m: F_along = ${signed(m.fAlong)} N, work W = F d cos θ = ${signed(m.work)} J. From K₀ = 4 J: ` +
    (m.reversed ? `sled stops after ${number(m.stopDist)} m (before ${number(m.disp)} m) and reverses.` : `K_f = ${number(m.kf)} J, final speed v_f = ${number(m.vf)} m/s.`)
  const detail = `<p class="small">Perpendicular components (such as θ = 90°) transfer 0 J of energy; opposing components (θ &gt; 90°) do negative work.</p>`
  return { plot: svg(360, 156, `Force ${number(m.force)} N at ${number(m.angle)} degrees over ${number(m.disp)} metres`, body), result, detail }
}

// ---------- 10. physEnergyBar (physics-energy) -------------------------------------------------
export const energyHeights = [2, 4, 6]
export const energyDrags = [0, 20, 40]
export function energyBarModel(trackIdx, hIdx, dragIdx, refIdx) {
  const mass = 2, g = 10, h0 = energyHeights[hIdx]
  const refY = refIdx === 0 ? 0 : h0
  const uTop = clean(mass * g * (h0 - refY))
  const uBot = clean(mass * g * (0 - refY))
  const available = mass * g * h0
  const thermal = Math.min(available, energyDrags[dragIdx])
  const kBot = clean(available - thermal)
  const vBot = clean(Math.sqrt((2 * kBot) / mass))
  const total = clean(uTop) // matches uBot + kBot + thermal
  return { track: trackIdx === 0 ? 'Steep chute' : 'Long gentle curve', h0, refIdx, uTop, uBot, kBot, thermal, total, vBot, ideal: thermal === 0 }
}

function drawEnergyBar(s) {
  const m = energyBarModel(s.track, s.h0, s.drag, s.ref)
  const revealed = Boolean(s.revealed)
  let body = line(22, 156, 152, 156, 'study-axis') + label(22, 16, m.track, 'start', 'study-tick')
  const topY = 156 - m.h0 * 16
  const curve = s.track === 0
    ? [[30, topY], [54, 140], [86, 156], [140, 156]]
    : [[30, topY], [78, topY + (156 - topY) * 0.45], [122, 150], [140, 156]]
  body += path(curve, 'study-curve') + dot(30, topY, 'study-open study-probe', 4) + dot(134, 156, 'study-dot', 4)
  // Energy bars on right half
  const zeroY = 104, scale = 0.62
  body += line(176, zeroY, 344, zeroY, 'study-axis') + label(174, zeroY + 4, '0 J', 'end', 'study-tick')
  const bar = (x, val, cls, lbl) => {
    const h = Math.abs(val) * scale
    const y = val >= 0 ? zeroY - h : zeroY
    const valY = val >= 0 ? y - 5 : y + h + 11
    return rect(x, y, 28, Math.max(h, 1.5), cls) + label(x + 14, 204, lbl, 'middle', 'study-tick') + label(x + 14, valY, number(val), 'middle', 'study-tick')
  }
  body += bar(190, m.uTop, 'study-first', 'U_top')
  if (revealed) {
    body += bar(232, m.uBot, 'study-second', 'U_bot') + bar(272, m.kBot, 'study-below', 'K_bot') + bar(312, m.thermal, 'study-above', 'E_th')
  } else {
    body += label(286, 74, 'Hidden until reveal', 'middle', 'study-tick')
  }
  const result = !revealed
    ? `${m.track}, height drop ${number(m.h0)} m, 2 kg sled, thermal transfer ${number(m.thermal)} J (${m.refIdx ? 'zero height at top' : 'zero height at bottom'}). Predict bottom speed, then reveal.`
    : `${m.track} (${number(m.h0)} m drop): ΔU_g = ${signed(m.uBot - m.uTop)} J, K_bot = ${number(m.kBot)} J, E_thermal = ${number(m.thermal)} J, v_bot = ${number(m.vBot)} m/s.`
  const ans = m.ideal ? 0 : 1
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === ans ? ' Your prediction matches.' : ' Without dissipation, path steepness changes travel time, not final speed.')
    : ''
  return { plot: svg(360, 212, `Energy bar chart for ${m.track} dropping ${number(m.h0)} m`, body), result, detail: `<p class="small">Shifting reference height shifts U_top and U_bot equally while ΔU_g and K_bot stay invariant.${escapeText(checkNote)}</p>` }
}

// ---------- 11. physCollision (physics-impulse) ------------------------------------------------
export const colCases = [
  { label: '2 kg (+3 m/s) & 1 kg (−3 m/s)', m1: 2, v1: 3, m2: 1, v2: -3 },
  { label: '2 kg (+6 m/s) & 4 kg (0 m/s)', m1: 2, v1: 6, m2: 4, v2: 0 },
  { label: '2 kg (+4 m/s) & 2 kg (−4 m/s)', m1: 2, v1: 4, m2: 2, v2: -4 }
]
export function collisionModel(caseIdx, mode, phase) {
  const { label: name, m1, v1, m2, v2 } = colCases[caseIdx]
  const p1i = clean(m1 * v1), p2i = clean(m2 * v2), pTot = clean(p1i + p2i)
  const kBefore = clean(0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2)
  let v1f, v2f
  if (mode === 0) {
    v1f = v2f = clean(pTot / (m1 + m2))
  } else {
    v1f = clean(((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2))
    v2f = clean(((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2))
  }
  const p1f = clean(m1 * v1f), p2f = clean(m2 * v2f)
  const kAfter = clean(0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f)
  return { name, m1, v1, m2, v2, mode, phase, p1i, p2i, pTot, kBefore, v1f, v2f, p1f, p2f, kAfter, kLoss: clean(kBefore - kAfter) }
}

function drawCollision(s) {
  const m = collisionModel(s.caseIdx, s.mode, s.phase)
  const revealed = Boolean(s.revealed)
  const showAfter = m.phase === 1 && revealed
  let body = line(24, 96, 336, 96, 'study-axis')
  const v1 = showAfter ? m.v1f : m.v1
  const v2 = showAfter ? m.v2f : m.v2
  if (showAfter && m.mode === 0) {
    body += rect(148, 60, 64, 34, 'study-below') + label(180, 81, `${number(m.m1 + m.m2)} kg`, 'middle')
    body += arrow([180, 44], [180 + v1 * 10, 44], 'study-vector') + label(180, 30, `v=${signed(v1)} m/s`, 'middle', 'study-tick')
  } else {
    const x1 = showAfter ? 115 : 88, x2 = showAfter ? 245 : 262
    body += rect(x1 - 24, 60, 48, 34, 'study-first') + label(x1, 81, `${number(m.m1)} kg`, 'middle')
    body += rect(x2 - 24, 60, 48, 34, 'study-second') + label(x2, 81, `${number(m.m2)} kg`, 'middle')
    if (m.phase === 0 || revealed) {
      body += arrow([x1, 44], [x1 + v1 * 8, 44], 'study-first') + label(x1, 30, `${signed(v1)} m/s`, 'middle', 'study-tick')
      body += arrow([x2, 44], [x2 + v2 * 8, 44], 'study-second') + label(x2, 30, `${signed(v2)} m/s`, 'middle', 'study-tick')
    } else {
      body += label(180, 36, 'After-collision velocities hidden until reveal', 'middle', 'study-tick')
    }
  }
  body += label(24, 126, `Total P = ${signed(m.pTot)} kg·m/s`, 'start', 'study-tick')
  if (revealed || m.phase === 0) {
    body += label(336, 126, `K_before = ${number(m.kBefore)} J${revealed ? `, K_after = ${number(m.kAfter)} J` : ''}`, 'end', 'study-tick')
  }
  const modeLabel = m.mode === 0 ? 'Inelastic latch' : 'Elastic bounce'
  const result = !revealed
    ? `${modeLabel} (${m.name}): P_before = ${signed(m.pTot)} kg·m/s, K_before = ${number(m.kBefore)} J. Predict what stays conserved, then reveal.`
    : `${modeLabel}: P_before = P_after = ${signed(m.pTot)} kg·m/s. Final velocities: (${signed(m.v1f)}, ${signed(m.v2f)}) m/s. Kinetic energy: ${number(m.kBefore)} J -> ${number(m.kAfter)} J (loss ${number(m.kLoss)} J).`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === m.mode ? ' Your prediction matches.' : ' Internal contact forces cancel in total momentum; only elastic bounces conserve translational K.')
    : ''
  return { plot: svg(360, 144, `${modeLabel} collision for ${m.name}`, body), result, detail: `<p class="small">External horizontal impulse is negligible during brief contact.${escapeText(checkNote)}</p>` }
}

// ---------- 12. physTorqueLever (physics-moments, physics-couple) ------------------------------
export const torqueRadii = [1, 2, 3]
export const wrenchAngles = [0, 30, 90, 180]
export const pairConfigs = [
  { label: 'Both up (+10 N, +10 N)', fl: 10, fr: 10 },
  { label: 'Couple +CCW (−10 N left, +10 N right)', fl: -10, fr: 10 },
  { label: 'Couple −CW (+10 N left, −10 N right)', fl: 10, fr: -10 },
  { label: 'Opposite at centre (+10 N, −10 N at r = 0)', fl: 10, fr: -10, center: true }
]
export function torqueLeverModel(mode, rIdx, cfg) {
  const r = torqueRadii[rIdx]
  if (mode === 0) {
    const f = 20, angle = wrenchAngles[cfg]
    const rad = (angle * Math.PI) / 180
    const dPerp = clean(r * Math.sin(rad))
    const tau = clean(f * dPerp)
    const fx = clean(f * Math.cos(rad)), fy = clean(f * Math.sin(rad))
    const ans = tau !== 0 ? 3 : 1 // single nonzero force translates centre unless tau=0 -> translates only (1); here tau!=0 -> both (3)
    return { mode, r, angle, f, dPerp, tau, netF: f, fx, fy, ans, desc: `${number(f)} N at ${number(angle)}°, r = ${number(r)} m` }
  }
  const p = pairConfigs[cfg]
  const netF = clean(p.fl + p.fr)
  const tau = p.center ? 0 : clean((-r) * p.fl + r * p.fr)
  const ans = netF === 0 && tau === 0 ? 0 : netF !== 0 && tau === 0 ? 1 : netF === 0 && tau !== 0 ? 2 : 3
  return { mode, r, ...p, netF, tau, ans, desc: `${p.label}, arms ±${number(p.center ? 0 : r)} m` }
}

function drawTorqueLever(s) {
  const m = torqueLeverModel(s.mode, s.r, s.config)
  const revealed = Boolean(s.revealed)
  const pivX = 175, pivY = 92, px = x => pivX + x * 42
  let body = line(px(-3.2), pivY, px(3.2), pivY, 'study-axis') + dot(pivX, pivY, 'study-open study-probe', 5) + label(pivX, pivY + 18, 'Pivot', 'middle', 'study-tick')
  if (m.mode === 0) {
    const appX = px(m.r), rad = (m.angle * Math.PI) / 180
    const ux = Math.cos(rad), uy = Math.sin(rad)
    body += dot(appX, pivY, 'study-dot', 4) + arrow([appX, pivY], [appX + 46 * ux, pivY - 46 * uy], 'study-vector')
    if (revealed) {
      // Line of action & perpendicular arm from pivot
      body += line(appX - 75 * ux, pivY + 75 * uy, appX + 75 * ux, pivY - 75 * uy, 'study-leg')
      const footX = appX - (m.r * ux) * 42 * ux, footY = pivY + (m.r * ux) * 42 * uy
      if (m.dPerp > 0) body += line(pivX, pivY, footX, footY, 'study-first') + label((pivX + footX) / 2, (pivY + footY) / 2 - 6, `d_⊥=${number(m.dPerp)} m`, 'middle', 'study-tick')
    }
  } else {
    const lx = px(m.center ? 0 : -m.r), rx = px(m.center ? 0 : m.r)
    body += arrow([lx, pivY], [lx, pivY - m.fl * 3.8], 'study-first')
    body += arrow([rx, pivY + (m.center ? 4 : 0)], [rx, pivY - m.fr * 3.8], 'study-second')
    body += label(lx - 6, pivY - m.fl * 4.2, `${signed(m.fl)} N`, 'end', 'study-tick')
    body += label(rx + 6, pivY - m.fr * 4.2, `${signed(m.fr)} N`, 'start', 'study-tick')
  }
  if (!revealed) body += label(175, 22, 'Net force & torque hidden until reveal', 'middle', 'study-tick')
  else body += label(175, 22, `ΣF = ${number(m.netF)} N, Στ = ${signed(m.tau)} N·m`, 'middle', 'study-tick')
  const outcome = ['Neither translates nor spins', 'Translates only (Στ = 0)', 'Spins only (ΣF = 0 couple)', 'Both translates and spins'][m.ans]
  const result = !revealed
    ? `Setup: ${m.desc}. Predict whether the bar translates, spins, both, or neither, then reveal.`
    : `${m.desc}: ΣF = ${number(m.netF)} N, Στ = ${signed(m.tau)} N·m -> ${outcome}.`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === m.ans ? ' Your prediction matches.' : ' Check ΣF and Στ = r_x F_y − r_y F_x separately.')
    : ''
  return { plot: svg(350, 152, `Torque and equilibrium setup: ${m.desc}`, body), result, detail: `<p class="small">Counterclockwise torque is positive.${escapeText(checkNote)}</p>` }
}

// ---------- 13. physBridgeSupports (physics-supports, physics-balance) -------------------------
export const bridgeLoads = [20, 40, 60, 100]
export function bridgeSupportsModel(loadIdx, loadX) {
  const beamW = 20, xL = 1, xR = 5
  const loadW = bridgeLoads[loadIdx]
  // Moment about left support x = 1: (xR - xL)*R - (3 - 1)*20 - (loadX - 1)*loadW = 0
  const R = clean((40 + (loadX - xL) * loadW) / (xR - xL))
  const L = clean(beamW + loadW - R)
  const checkAboutRight = clean(-(xR - xL) * L + (xR - 3) * beamW + (xR - loadX) * loadW)
  const ans = L < -1e-9 ? 1 : R < -1e-9 ? 2 : 0
  return { beamW, loadW, loadX, xL, xR, L, R, feasible: ans === 0, checkAboutRight, ans }
}

function drawBridgeSupports(s) {
  const m = bridgeSupportsModel(s.load, s.loadX)
  const revealed = Boolean(s.revealed)
  const px = x => 36 + x * 48
  let body = rect(px(0), 76, 288, 12, 'study-open') + label(px(3), 70, 'Beam 20 N', 'middle', 'study-tick')
  body += arrow([px(3), 88], [px(3), 110], 'study-leg')
  body += arrow([px(m.loadX), 42], [px(m.loadX), 75], 'study-vector') + label(px(m.loadX), 32, `${number(m.loadW)} N @ ${number(m.loadX)} m`, 'middle', 'study-tick')
  body += `<polygon class="study-state" points="${px(1) - 10},108 ${px(1)},88 ${px(1) + 10},108"/>`
  body += `<polygon class="study-state" points="${px(5) - 10},108 ${px(5)},88 ${px(5) + 10},108"/>`
  for (let x = 0; x <= 6; x++) body += label(px(x), 146, `${x} m`, 'middle', 'study-tick')
  if (revealed) {
    body += arrow([px(1), 134], [px(1), 134 - Math.sign(m.L) * Math.min(34, Math.abs(m.L) * 0.3)], m.L >= 0 ? 'study-first' : 'study-above')
    body += arrow([px(5), 134], [px(5), 134 - Math.sign(m.R) * Math.min(34, Math.abs(m.R) * 0.3)], m.R >= 0 ? 'study-first' : 'study-above')
    body += label(px(1), 162, `L=${signed(m.L)} N`, 'middle', 'study-tick') + label(px(5), 162, `R=${signed(m.R)} N`, 'middle', 'study-tick')
  } else {
    body += label(180, 162, 'Reactions L & R hidden until reveal', 'middle', 'study-tick')
  }
  const verdict = m.feasible ? 'Feasible: both supports push upward.' : m.ans === 1 ? 'Not feasible for uncoupled support: L < 0 means board lifts at left and tips clockwise about R!' : 'Not feasible for uncoupled support: R < 0 means board lifts at right and tips counterclockwise about L!'
  const result = !revealed
    ? `6 m board (20 N at 3 m) on resting supports at 1 m and 5 m, load ${number(m.loadW)} N at x = ${number(m.loadX)} m. Predict feasibility, then reveal.`
    : `Load ${number(m.loadW)} N at ${number(m.loadX)} m: R = ${signed(m.R)} N, L = ${signed(m.L)} N. ${verdict}`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === m.ans ? ' Your prediction matches.' : ' Check whether an outboard load makes a resting support negative.')
    : ''
  return { plot: svg(360, 174, `6 m beam with ${number(m.loadW)} N load at ${number(m.loadX)} m`, body), result, detail: `<p class="small">Second-pivot torque check about x = 5 m: ${number(m.checkAboutRight)} N·m.${escapeText(checkNote)}</p>` }
}

// ---------- 14. physHarmonicOsc (physics-repeat-motion, physics-spring-motion) ----------------
export const oscAmps = [4, 8]
export const oscMasses = [0.5, 2.0]
export const oscKs = [50, 200]
export function harmonicOscModel(ampIdx, massIdx, kIdx, phaseIdx) {
  const ampCm = oscAmps[ampIdx], ampM = ampCm / 100
  const mass = oscMasses[massIdx], k = oscKs[kIdx]
  const frac = phaseIdx * 0.25
  const period = clean(2 * Math.PI * Math.sqrt(mass / k))
  const omega = clean(Math.sqrt(k / mass))
  const xM = clean(ampM * Math.cos(2 * Math.PI * frac))
  const xCm = clean(xM * 100)
  const v = clean(-ampM * omega * Math.sin(2 * Math.PI * frac))
  const vmax = clean(ampM * omega)
  const force = clean(-k * xM)
  const accel = clean(force / mass)
  const eTot = clean(0.5 * k * ampM * ampM)
  return { ampCm, ampM, mass, k, frac, period, xCm, xM, v, vmax, force, accel, eTot }
}

function drawHarmonicOsc(s) {
  const m = harmonicOscModel(s.amp, s.mass, s.k, s.phase)
  const revealed = Boolean(s.revealed)
  const eqX = 165, cartX = eqX + m.xCm * 8
  let body = line(28, 86, 300, 86, 'study-axis') + line(eqX, 24, eqX, 96, 'study-now') + label(eqX, 18, 'x = 0', 'middle', 'study-tick')
  // Zigzag spring from wall x=34 to cartX-18
  const wallX = 34, endX = cartX - 18, coils = 6
  const pts = [[wallX, 70]]
  for (let i = 1; i < coils * 2; i++) pts.push([wallX + ((endX - wallX) * i) / (coils * 2), i % 2 ? 60 : 80])
  pts.push([endX, 70])
  body += path(pts, 'study-curve') + line(wallX, 46, wallX, 88, 'study-axis')
  body += rect(cartX - 18, 54, 36, 32, 'study-below') + label(cartX, 74, `${number(m.mass)}kg`, 'middle', 'study-tick')
  if (Math.abs(m.force) > 0) body += arrow([cartX, 44], [cartX + Math.sign(m.force) * 32, 44], 'study-vector') + label(cartX, 34, `F=${signed(m.force)} N`, 'middle', 'study-tick')
  if (Math.abs(m.v) > 0) body += arrow([cartX, 98], [cartX + Math.sign(m.v) * 32, 98], 'study-first') + label(cartX, 114, `v=${signed(m.v)} m/s`, 'middle', 'study-tick')
  if (revealed) body += label(175, 134, `T = 2π√(m/k) = ${number(m.period)} s · v_max = ${number(m.vmax)} m/s · E = ${number(m.eTot)} J`, 'middle', 'study-tick')
  else body += label(175, 134, 'Period T & v_max hidden until reveal', 'middle', 'study-tick')
  const result = !revealed
    ? `m = ${number(m.mass)} kg, k = ${number(m.k)} N/m, A = ${number(m.ampCm)} cm, at t/T = ${number(m.frac)} (x = ${signed(m.xCm)} cm). Predict how doubling A affects T and v_max, then reveal.`
    : `At t/T = ${number(m.frac)}: x = ${signed(m.xCm)} cm, F = ${signed(m.force)} N, v = ${signed(m.v)} m/s. Period T = ${number(m.period)} s (independent of amplitude), v_max = ${number(m.vmax)} m/s, total energy = ${number(m.eTot)} J.`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === 0 ? ' Your prediction matches: doubling A doubles force & speed so T stays constant.' : ' In Hooke\'s-law SHM, doubling amplitude leaves T = 2π√(m/k) unchanged while doubling top speed.')
    : ''
  return { plot: svg(340, 146, `Spring-cart oscillation at x = ${signed(m.xCm)} cm`, body), result, detail: `<p class="small">Red arrow is restoring force F = −kx; green arrow is velocity v.${escapeText(checkNote)}</p>` }
}

// ---------- 15. physWaveMedium (physics-wave-travel, Wittmann Particle Pulses!) ----------------
export const waveTensions = [4, 16]
export const waveDensities = [0.25, 1.0]
export const waveAmps = [2, 6]
export const waveFreqs = [1, 2]
export const waveTimes = [0.5, 1.0, 1.5]
export function waveMediumModel(tensionIdx, densityIdx, ampIdx, freqIdx, tIdx) {
  const tension = waveTensions[tensionIdx], mu = waveDensities[densityIdx]
  const amp = waveAmps[ampIdx], freq = waveFreqs[freqIdx], time = waveTimes[tIdx]
  const speed = clean(Math.sqrt(tension / mu))
  const wavelength = clean(speed / freq)
  const crestX = clean(speed * time)
  // Painted ribbon at x = 4 m: oscillates strictly vertically as wave passes
  const ribbonX = 4
  const ribbonY = crestX >= ribbonX ? clean(amp * Math.sin(2 * Math.PI * (freq * time - ribbonX / wavelength))) : 0
  return { tension, mu, amp, freq, time, speed, wavelength, crestX, ribbonX, ribbonY }
}

function drawWaveMedium(s) {
  const m = waveMediumModel(s.tension, s.density, s.amp, s.freq, s.tIdx)
  const revealed = Boolean(s.revealed)
  const px = x => 26 + x * 24, py = y => 86 - y * 8.5
  let body = line(26, py(0), 334, py(0), 'study-axis')
  for (let x = 0; x <= 12; x += 2) body += label(px(x), 156, `${x} m`, 'middle', 'study-tick')
  const pts = Array.from({ length: 61 }, (_, i) => {
    const x = (i / 60) * 12
    const phase = m.freq * m.time - x / m.wavelength
    const y = x <= m.crestX ? m.amp * Math.sin(2 * Math.PI * phase) : 0
    return [px(x), py(y)]
  })
  body += path(pts, 'study-curve')
  // Fixed ribbon at x = 4 m moves ONLY vertically!
  body += line(px(m.ribbonX), 26, px(m.ribbonX), 144, 'study-now') + dot(px(m.ribbonX), py(m.ribbonY), 'study-dot', 5)
  body += arrow([px(m.ribbonX), py(0)], [px(m.ribbonX), py(m.ribbonY)], 'study-first')
  body += label(px(m.ribbonX) + 6, 30, 'Ribbon @ 4 m moves up/down only', 'start', 'study-tick')
  if (revealed) {
    body += label(24, 18, `v = √(T/μ) = ${number(m.speed)} m/s · λ = v/f = ${number(m.wavelength)} m`, 'start', 'study-tick')
  } else {
    body += label(24, 18, 'Wave speed v & λ hidden until reveal', 'start', 'study-tick')
  }
  const result = !revealed
    ? `String tension ${number(m.tension)} N, density ${number(m.mu)} kg/m, amplitude ${number(m.amp)} cm, driver ${number(m.freq)} Hz at t = ${number(m.time)} s. Predict whether a larger flick (amplitude) speeds the wave up, then reveal.`
    : `Wave speed v = √(${number(m.tension)}/${number(m.mu)}) = ${number(m.speed)} m/s (independent of ${number(m.amp)} cm amplitude!), wavelength λ = ${number(m.wavelength)} m, leading front at ${number(m.crestX)} m; ribbon at 4 m has y = ${signed(m.ribbonY)} cm.`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === 1 ? ' Your prediction matches: medium properties (T, μ) fix wave speed, not flick amplitude.' : ' Watch out for the Particle Pulses trap: flicking harder raises amplitude, NOT string wave speed.')
    : ''
  return { plot: svg(356, 168, `Travelling string wave with ${number(m.amp)} cm amplitude`, body), result, detail: `<p class="small">Source sets f; medium sets v = √(T/μ); λ = v/f adjusts.${escapeText(checkNote)}</p>` }
}

// ---------- 16. physSuperposition (physics-wave-superpose, Wittmann point-by-point!) -----------
export const supCases = [
  { label: 'Opposite equal triangles (+3 mm & −3 mm)', a: [0, 1.5, 3, 1.5, 0], b: [0, -1.5, -3, -1.5, 0] },
  { label: 'Asymmetric broad (+4 mm) & narrow (−2 mm)', a: [0, 3, 4, 3, 0], b: [0, 0, -2, 0, 0] },
  { label: 'Same-sign pulses (+3 mm & +2 mm)', a: [0, 1.5, 3, 1.5, 0], b: [0, 1, 2, 1, 0] }
]
export function superpositionModel(caseIdx, step) {
  const sc = supCases[caseIdx]
  // Grid x = 0..12 (13 integer positions). Pulse A centre moves 4 -> 5 -> 6 -> 7 -> 8; Pulse B moves 8 -> 7 -> 6 -> 5 -> 4
  const cA = 4 + step, cB = 8 - step
  const xs = Array.from({ length: 13 }, (_, x) => x)
  const y1 = xs.map(x => { const d = x - cA + 2; return d >= 0 && d < 5 ? sc.a[d] : 0 })
  const y2 = xs.map(x => { const d = x - cB + 2; return d >= 0 && d < 5 ? sc.b[d] : 0 })
  const sum = xs.map((_, i) => clean(y1[i] + y2[i]))
  const flatOverlap = caseIdx === 0 && step === 2
  return { label: sc.label, step, cA, cB, xs, y1, y2, sum, flatOverlap }
}

function drawSuperposition(s) {
  const m = superpositionModel(s.caseIdx, s.step)
  const revealed = Boolean(s.revealed)
  const px = x => 26 + x * 25, py = y => 88 - y * 12
  let body = line(26, py(0), 332, py(0), 'study-axis')
  for (let x = 0; x <= 12; x += 2) body += label(px(x), 156, `${x} m`, 'middle', 'study-tick')
  for (let y = -4; y <= 4; y += 2) body += line(26, py(y), 326, py(y), y === 0 ? 'study-axis' : 'study-grid') + label(18, py(y) + 4, number(y), 'end', 'study-tick')
  body += path(m.xs.map((x, i) => [px(x), py(m.y1[i])]), 'study-first')
  body += path(m.xs.map((x, i) => [px(x), py(m.y2[i])]), 'study-second')
  if (revealed) {
    body += path(m.xs.map((x, i) => [px(x), py(m.sum[i])]), 'study-vector')
    body += label(180, 18, `At x=6: ${signed(m.y1[6])} + ${signed(m.y2[6])} = ${signed(m.sum[6])} mm`, 'middle', 'study-tick')
  } else {
    body += label(180, 18, 'Combined string shape hidden until reveal', 'middle', 'study-tick')
  }
  const result = !revealed
    ? `${m.label} at step ${number(m.step)} (centres at ${number(m.cA)} m and ${number(m.cB)} m). Predict the combined displacement across x, then reveal.`
    : `${m.label} at step ${number(m.step)}: pointwise sum at x = 5, 6, 7 m gives [${signed(m.sum[5])}, ${signed(m.sum[6])}, ${signed(m.sum[7])}] mm.${m.flatOverlap ? ' Flat string everywhere yet kinetic energy is maximal; both pulses emerge intact afterward.' : ''}`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === 0 ? ' Your prediction matches.' : ' Add signed displacements at every x, not just at the peaks.')
    : ''
  return { plot: svg(348, 168, `Superposition of ${m.label} at step ${number(m.step)}`, body), result, detail: `<ul class="study-legend"><li><span class="study-swatch study-first"></span>Pulse A (right)</li><li><span class="study-swatch study-second"></span>Pulse B (left)</li><li><span class="study-swatch study-vector"></span>Total y₁ + y₂</li></ul>${checkNote ? `<p class="small">${escapeText(checkNote)}</p>` : ''}` }
}

// ---------- 17. physStandingSound (physics-wave-nodes, physics-wave-sound) -------------------
export function standingSoundModel(mode, paramIdx, snap) {
  const n = paramIdx + 1 // 1, 2, 3
  if (mode === 2) {
    // Two-tone beats: f1 = 260 Hz, df = 2*n Hz (2, 4, 6 Hz), t in {0.1, 0.2, 0.3, 0.4} s
    const f1 = 260, df = 2 * n, f2 = f1 + df, t = (snap + 1) * 0.1
    const env = clean(Math.abs(Math.cos(Math.PI * df * t)))
    return { mode, n, f1, f2, df, t, env, label: `Beats f₁=${f1} Hz, f₂=${f2} Hz (Δf=${df} Hz)` }
  }
  const L = 4, v = 16 // fixed-fixed lambda = 2L/n, fixed-open lambda = 4L/(2n-1)
  const k = mode === 0 ? n : 2 * n - 1
  const wavelength = clean((mode === 0 ? 2 * L : 4 * L) / k)
  const freq = clean(v / wavelength)
  const phase = snap * 0.25 // 0, 1/4, 1/2, 3/4 cycle
  const timeScale = clean(Math.cos(2 * Math.PI * phase))
  const velScale = clean(-Math.sin(2 * Math.PI * phase))
  const nodes = []
  for (let i = 0; i <= (mode === 0 ? n : n - 1); i++) nodes.push(clean((i * wavelength) / 2))
  return { mode, n, L, v, wavelength, freq, phase, timeScale, velScale, nodes, label: mode === 0 ? `Fixed–fixed mode n=${n}` : `Fixed–open mode ${n}` }
}

function drawStandingSound(s) {
  const m = standingSoundModel(s.mode, s.param, s.snap)
  let body = ''
  if (m.mode === 2) {
    const px = t => 32 + t * 560, py = y => 86 - y * 44
    body += line(32, py(0), 320, py(0), 'study-axis')
    const envPts = Array.from({ length: 51 }, (_, i) => [px((i / 50) * 0.5), py(Math.abs(Math.cos(Math.PI * m.df * (i / 50) * 0.5)))])
    const envNeg = Array.from({ length: 51 }, (_, i) => [px((i / 50) * 0.5), py(-Math.abs(Math.cos(Math.PI * m.df * (i / 50) * 0.5)))])
    body += path(envPts, 'study-first') + path(envNeg, 'study-first')
    body += line(px(m.t), 30, px(m.t), 140, 'study-now') + dot(px(m.t), py(m.env), 'study-dot', 4.5)
    body += label(180, 18, `Beat frequency |f₁ − f₂| = ${m.df} Hz`, 'middle', 'study-tick')
    body += label(318, 154, 'Time (s)', 'end', 'study-tick')
    return { plot: svg(344, 164, m.label, body), result: `${m.label} at t = ${number(m.t)} s: beat envelope amplitude = ${number(m.env)} (normalized). Beat rate = ${m.df} per second.`, detail: '<p class="small">Beats come from two overlapping tones; Doppler shift comes from relative motion of one source/listener.</p>' }
  }
  const px = x => 32 + x * 70, py = y => 86 - y * 40
  body += line(32, py(0), 312, py(0), 'study-axis') + line(32, 34, 32, 138, 'study-axis')
  if (m.mode === 0) body += line(312, 34, 312, 138, 'study-axis')
  const kRad = (2 * Math.PI) / m.wavelength
  const pts = Array.from({ length: 49 }, (_, i) => {
    const x = (i / 48) * m.L
    return [px(x), py(Math.sin(kRad * x) * m.timeScale)]
  })
  body += path(pts, 'study-vector')
  for (const nx of m.nodes) body += dot(px(nx), py(0), 'study-open study-probe', 4.5)
  if (Math.abs(m.velScale) > 0.5) {
    // Show motion arrows at antinodes during flat t = T/4 or 3T/4 crossing!
    for (let x = m.wavelength / 4; x <= m.L + 0.01; x += m.wavelength / 2) {
      const dir = Math.sin(kRad * x) * m.velScale
      body += arrow([px(x), py(0)], [px(x), py(0) - Math.sign(dir) * 28], 'study-first')
    }
  }
  body += label(172, 18, `${m.label}: λ=${number(m.wavelength)} m, f=${number(m.freq)} Hz`, 'middle', 'study-tick')
  const flatNote = Math.abs(m.timeScale) < 1e-6 ? ' String passes flat through 0 at this quarter cycle, yet only the circled nodes stay 0 for all t!' : ''
  const result = `${m.label} at t/T = ${number(m.phase)}: λ = ${number(m.wavelength)} m, f = ${number(m.freq)} Hz. Permanent nodes at x = ${m.nodes.map(number).join(', ')} m.${flatNote}`
  return { plot: svg(344, 152, `${m.label} standing wave`, body), result, detail: '<p class="small">Circles mark permanent nodes; green arrows at flat snapshots show antinodes still moving fast.</p>' }
}

// ---------- 18. physChargeField (physics-charge-interactions, physics-electric-field) ----------
export const cfDists = [1, 2]
export const cfTests = [-1, 0, 1]
export function chargeFieldModel(rightSign, distIdx, testIdx) {
  const k = 9e9, q1u = 2, q2u = rightSign === 0 ? 2 : -2, d = cfDists[distIdx], testU = cfTests[testIdx]
  const eSingle = clean((k * 2e-6) / (d * d)) // 18000 at d=1, 4500 at d=2
  const e1x = eSingle // +2 uC at -d pushes + test at origin right
  const e2x = rightSign === 0 ? -eSingle : eSingle // +2 uC at +d pushes left; -2 uC at +d pulls right
  const eNet = clean(e1x + e2x)
  const forceMn = clean((testU * 1e-6 * eNet) * 1000)
  const pairForceN = clean((k * Math.abs(q1u * q2u) * 1e-12) / ((2 * d) * (2 * d)))
  return { q1u, q2u, d, testU, eSingle, e1x, e2x, eNet, forceMn, pairForceN, attract: rightSign === 1 }
}

function drawChargeField(s) {
  const m = chargeFieldModel(s.rightSign, s.dist, s.testQ)
  const ox = 180, oy = 86, sx = m.d * 58
  let body = line(28, oy, 332, oy, 'study-grid')
  body += `<circle class="study-first" cx="${ox - sx}" cy="${oy}" r="14"/>` + label(ox - sx, oy + 4, '+2μC', 'middle')
  body += `<circle class="${m.q2u > 0 ? 'study-first' : 'study-second'}" cx="${ox + sx}" cy="${oy}" r="14"/>` + label(ox + sx, oy + 4, `${m.q2u > 0 ? '+2' : '−2'}μC`, 'middle')
  body += dot(ox, oy, 'study-dot', 4) + label(ox, oy + 18, `q_test=${signed(m.testU)}μC`, 'middle', 'study-tick')
  const eScale = 0.0014
  body += arrow([ox, oy - 16], [ox + m.eNet * eScale, oy - 16], 'study-vector') + label(ox, oy - 26, `E_net=${signed(m.eNet)} N/C`, 'middle', 'study-tick')
  if (m.testU !== 0 && m.forceMn !== 0) {
    body += arrow([ox, oy + 32], [ox + m.forceMn * 1.1, oy + 32], 'study-scaled') + label(ox, oy + 48, `F=${signed(m.forceMn)} mN`, 'middle', 'study-tick')
  }
  const result = `Sources +2 μC at −${number(m.d)} m and ${signed(m.q2u)} μC at +${number(m.d)} m (${m.attract ? 'attract' : 'repel'} each other with equal ${number(m.pairForceN * 1000)} mN third-law pair). At origin: E₁ = +${number(m.eSingle)} N/C, E₂ = ${signed(m.e2x)} N/C -> E_net = ${signed(m.eNet)} N/C (exists even when q_test = 0). On q_test = ${signed(m.testU)} μC, F = ${signed(m.forceMn)} mN.`
  return { plot: svg(360, 150, `Electric field and test force at origin for sources at plus or minus ${number(m.d)} m`, body), result, detail: '<p class="small">Negative test charge reverses F relative to E_net; doubling d cuts each source contribution to one quarter.</p>' }
}

// ---------- 19. physPotentialCap (physics-electric-potential, physics-capacitance) -------------
export function potentialCapModel(mode, option, param) {
  if (mode === 0) {
    const k = 9e9, d = param === 0 ? 1 : 2, q2 = option === 0 ? 2 : -2
    const v1 = clean((k * 2e-6) / d), v2 = clean((k * q2 * 1e-6) / d)
    const vTot = clean(v1 + v2)
    const e1 = clean((k * 2e-6) / (d * d)), e2 = option === 0 ? -e1 : e1, eTot = clean(e1 + e2)
    return { mode, option, param, d, q2, v1, v2, vTot, eTot }
  }
  const c0 = 4, v0 = 6, q0 = c0 * v0 // uF, V, uC
  const cap = param === 0 ? c0 : c0 / 2
  const connected = option === 0
  const volt = connected ? v0 : clean(q0 / cap)
  const charge = connected ? clean(cap * v0) : q0
  const energy = clean(0.5 * cap * volt * volt)
  return { mode, option, param, cap, connected, volt, charge, energy, batterySupplied: connected && param === 0 ? 144 : null }
}

function drawPotentialCap(s) {
  const m = potentialCapModel(s.mode, s.option, s.param)
  if (m.mode === 0) {
    const ox = 180, oy = 84, sx = m.d * 56
    let body = line(26, oy, 334, oy, 'study-axis')
    body += `<circle class="study-first" cx="${ox - sx}" cy="${oy}" r="13"/>` + label(ox - sx, oy + 4, '+2μC', 'middle')
    body += `<circle class="${m.q2 > 0 ? 'study-first' : 'study-second'}" cx="${ox + sx}" cy="${oy}" r="13"/>` + label(ox + sx, oy + 4, `${m.q2 > 0 ? '+2' : '−2'}μC`, 'middle')
    body += dot(ox, oy, 'study-dot', 4) + arrow([ox, oy - 18], [ox + m.eTot * 0.0014, oy - 18], 'study-vector')
    body += label(ox, 34, `V(0) = ${signed(m.vTot)} V · E_x(0) = ${signed(m.eTot)} N/C`, 'middle', 'study-tick')
    const result = `Midpoint of +2 μC and ${signed(m.q2)} μC at ±${number(m.d)} m: scalar V = ${signed(m.vTot)} V while vector E_x = ${signed(m.eTot)} N/C.`
    return { plot: svg(360, 134, `Midpoint scalar potential and vector field`, body), result, detail: '<p class="small">Like charges cancel E yet add to large V; opposite charges cancel V yet add to strong E.</p>' }
  }
  const gap = m.param === 0 ? 32 : 64
  let body = line(74, 40, 74, 108, 'study-axis') + label(74, 30, `+${number(m.charge)} μC`, 'middle', 'study-tick')
  body += line(74 + gap, 40, 74 + gap, 108, 'study-axis') + label(74 + gap, 30, `−${number(m.charge)} μC`, 'middle', 'study-tick')
  body += label(250, 54, `C = ${number(m.cap)} μF`, 'middle') + label(250, 74, `ΔV = ${number(m.volt)} V`, 'middle') + label(250, 94, `U = ${number(m.energy)} μJ`, 'middle')
  const modeStr = m.connected ? 'Connected to 6 V battery (ΔV fixed)' : 'Disconnected (Q = 24 μC fixed)'
  const result = `${modeStr}, gap ${m.param === 0 ? 'd₀' : '2d₀'} (C = ${number(m.cap)} μF): Q = ${number(m.charge)} μC, ΔV = ${number(m.volt)} V, stored energy U = ${number(m.energy)} μJ.`
  return { plot: svg(360, 128, `Parallel-plate capacitor ${modeStr}`, body), result, detail: '<p class="small">Pulling disconnected plates apart holds Q fixed and doubles V and U (work done by hand); connected plates hold ΔV fixed and return charge to the battery.</p>' }
}

// ---------- 20. physCircuitSwitch (physics-current-voltage, physics-resistor-network, physics-kirchhoff)
export const circSeries = [0, 2]
export const circRight = [3, 6]
export function circuitSwitchModel(closed, seriesIdx, rightIdx) {
  const sourceV = 12, rSeries = circSeries[seriesIdx], rLeft = 6, rRight = circRight[rightIdx]
  const gBranches = 1 / rLeft + (closed ? 1 / rRight : 0)
  const vA = clean(sourceV / (1 + rSeries * gBranches))
  const iLeft = clean(vA / rLeft)
  const iRight = closed ? clean(vA / rRight) : 0
  const iSource = clean(iLeft + iRight)
  const kclResidual = clean(iSource - iLeft - iRight)
  const pSource = clean(sourceV * iSource)
  const pLoss = clean(iSource * iSource * rSeries + vA * iLeft + vA * iRight)
  return { sourceV, rSeries, rLeft, rRight, closed: Boolean(closed), vA, iLeft, iRight, iSource, kclResidual, pSource, pLoss }
}

function drawCircuitSwitch(s) {
  const m = circuitSwitchModel(s.closed, s.series, s.right)
  const revealed = Boolean(s.revealed)
  let body = line(40, 32, 40, 146, 'study-axis') + line(40, 32, 300, 32, 'study-axis') + line(40, 146, 300, 146, 'study-axis')
  body += line(175, 32, 175, 146, 'study-axis') // 6 ohm branch
  body += line(300, 32, 300, 56, 'study-axis') + (m.closed ? line(300, 56, 300, 82, 'study-first') : line(300, 56, 318, 76, 'study-above')) + line(300, 82, 300, 146, 'study-axis')
  body += dot(175, 32, 'study-dot', 4) + dot(175, 146, 'study-dot', 4)
  body += label(22, 92, '12V', 'middle', 'study-tick') + label(108, 22, `R_s=${number(m.rSeries)}Ω`, 'middle', 'study-tick')
  body += label(166, 92, '6Ω', 'end', 'study-tick') + label(312, 114, `${number(m.rRight)}Ω`, 'start', 'study-tick')
  body += label(175, 22, 'A', 'middle', 'study-tick') + label(175, 162, 'B', 'middle', 'study-tick')
  if (revealed) {
    body += arrow([118, 42], [148, 42], 'study-vector') + arrow([148, 136], [118, 136], 'study-vector')
    body += label(133, 56, `I=${number(m.iSource)}A`, 'middle', 'study-tick')
    body += label(186, 92, `I₁=${number(m.iLeft)}A`, 'start', 'study-tick')
    body += label(288, 114, `I₂=${number(m.iRight)}A`, 'end', 'study-tick')
    body += label(236, 22, `V_A=${number(m.vA)}V`, 'middle', 'study-tick')
  } else {
    body += label(236, 22, 'Currents & V_A hidden until reveal', 'middle', 'study-tick')
  }
  const result = !revealed
    ? `12 V ideal source, series ${number(m.rSeries)} Ω, left branch 6 Ω, right ${number(m.rRight)} Ω switch ${m.closed ? 'CLOSED' : 'OPEN'}. Predict source current change, then reveal.`
    : `Switch ${m.closed ? 'CLOSED' : 'OPEN'}: V_A = ${number(m.vA)} V, I_source = ${number(m.iSource)} A (identical upstream & downstream!), I_left = ${number(m.iLeft)} A, I_right = ${number(m.iRight)} A, power ${number(m.pSource)} W = ${number(m.pLoss)} W.`
  const ans = m.closed ? 1 : 0
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === ans ? ' Your prediction matches.' : ' Closing a parallel path lowers total resistance and increases source current while upstream and downstream currents stay equal.')
    : ''
  return { plot: svg(346, 172, `DC circuit with ${m.closed ? 'closed' : 'open'} parallel branch`, body), result, detail: `<p class="small">Kirchhoff junction residual I_source − I₁ − I₂ = ${number(m.kclResidual)} A.${escapeText(checkNote)}</p>` }
}

// ---------- 21. physRcDecay (physics-capacitor-time) -------------------------------------------
export const rcResistors = [2, 4]
export const rcCaps = [250, 500]
export const rcMults = [0, 0.5, 1, 2, 3, 5]
export function rcDecayModel(mode, rIdx, cIdx, tIdx) {
  const v0 = 10, rK = rcResistors[rIdx], cUf = rcCaps[cIdx]
  const tau = clean(rK * 1e3 * cUf * 1e-6) // 0.5, 1.0, or 2.0 s
  const mult = rcMults[tIdx], time = clean(mult * tau)
  const decay = Math.exp(-mult)
  const vc = clean(mode === 0 ? v0 * (1 - decay) : v0 * decay)
  const vr = clean(mode === 0 ? v0 - vc : -vc)
  const iMa = clean((Math.abs(vr) / (rK * 1e3)) * 1000) * (mode === 0 ? 1 : -1)
  return { mode, v0, rK, cUf, tau, mult, time, vc, vr, iMa: clean(iMa) }
}

function drawRcDecay(s) {
  const m = rcDecayModel(s.mode, s.r, s.c, s.tIdx)
  const px = u => 46 + u * 52, py = v => 148 - v * 11
  let body = line(46, 24, 46, 148, 'study-axis') + line(46, 148, 316, 148, 'study-axis')
  for (let u = 0; u <= 5; u++) body += label(px(u), 162, `${u}τ`, 'middle', 'study-tick')
  for (let v = 0; v <= 10; v += 5) body += line(46, py(v), 308, py(v), v === 0 ? 'study-axis' : 'study-grid') + label(38, py(v) + 4, `${v} V`, 'end', 'study-tick')
  const pts = Array.from({ length: 51 }, (_, i) => {
    const u = (i / 50) * 5
    const vc = m.mode === 0 ? 10 * (1 - Math.exp(-u)) : 10 * Math.exp(-u)
    return [px(u), py(vc)]
  })
  body += path(pts, 'study-vector') + line(px(m.mult), 24, px(m.mult), 148, 'study-now') + dot(px(m.mult), py(m.vc), 'study-dot', 5)
  body += label(180, 18, `τ = RC = ${number(m.tau)} s · t = ${number(m.time)} s`, 'middle', 'study-tick')
  const result = `${m.mode === 0 ? 'Charging' : 'Discharging'} (${number(m.rK)} kΩ, ${number(m.cUf)} μF, τ = ${number(m.tau)} s) at t = ${number(m.mult)}τ (${number(m.time)} s): V_C = ${number(m.vc)} V, I = ${signed(m.iMa)} mA.`
  return { plot: svg(340, 174, `RC ${m.mode === 0 ? 'charging' : 'discharging'} curve`, body), result, detail: '<p class="small">Capacitor voltage cannot jump instantaneously at switching (V_C stays continuous at t = 0).</p>' }
}

// ---------- 22. physMagForcePath (physics-magnetic-force, -paths) -----------------
export const magAngles = [0, 30, 90]
export const magFields = [0.25, 0.5]
export const magSpeeds = [20, 40]
export function magForcePathModel(chargeIdx, angleIdx, bIdx, speedIdx) {
  const mass = 2e-9, qAbs = 2e-6, qSign = chargeIdx === 0 ? 1 : -1
  const angle = magAngles[angleIdx], b = magFields[bIdx], v = magSpeeds[speedIdx]
  const rad = (angle * Math.PI) / 180
  const vPerp = clean(v * Math.sin(rad))
  const vPar = clean(v * Math.cos(rad))
  const forceUn = clean((qAbs * vPerp * b) * 1e6) // micro-Newtons
  const radiusCm = forceUn > 0 ? clean(((mass * vPerp) / (qAbs * b)) * 100) : null
  return { qSign, angle, b, v, vPerp, vPar, forceUn, radiusCm, bendDir: forceUn === 0 ? 'straight' : qSign > 0 ? 'up (+q)' : 'down (−q)' }
}

function drawMagForcePath(s) {
  const m = magForcePathModel(s.charge, s.angle, s.b, s.speed)
  let body = line(18, 94, 154, 94, 'study-grid') + arrow([18, 94], [154, 94], 'study-axis') + label(150, 86, 'B (from coil I)', 'end', 'study-tick')
  const rad = (m.angle * Math.PI) / 180
  body += arrow([36, 94], [36 + 52 * Math.cos(rad), 94 - 52 * Math.sin(rad)], 'study-first')
  body += label(90, 44, `v_⊥=${number(m.vPerp)} m/s`, 'middle', 'study-tick') + label(90, 114, `v_∥=${number(m.vPar)} m/s`, 'middle', 'study-tick')
  // Right panel: looking down B (into page), v_perp right, F up (+q) or down (-q)
  let right = label(24, 24, '× B into page', 'start', 'study-tick') + dot(78, 86, 'study-dot', 5)
  if (m.vPerp > 0) {
    right += arrow([78, 86], [134, 86], 'study-first') + label(138, 89, 'v_⊥', 'start', 'study-tick')
    right += arrow([78, 86], [78, 86 - m.qSign * 44], 'study-vector') + label(86, 86 - m.qSign * 40, `F=${number(m.forceUn)}μN`, 'start', 'study-tick')
  } else {
    right += label(88, 86, 'v ∥ B -> F = 0', 'start', 'study-tick')
  }
  const plot = `<div class="study-pair"><figure><figcaption>Angle to field B</figcaption>${svg(170, 134, 'Velocity decomposition along and across magnetic field generated by coil current', body)}</figure><figure><figcaption>Perpendicular force (W = 0)</figcaption>${svg(170, 134, 'Lorentz force perpendicular to velocity and field', right)}</figure></div>`
  const pathText = m.radiusCm === null ? 'straight path along B (zero force)' : `${m.angle === 90 ? 'circle' : 'helix'} bending ${m.bendDir}, r = ${number(m.radiusCm)} cm`
  const result = `q = ${m.qSign > 0 ? '+2' : '−2'} μC, v = ${number(m.v)} m/s at ${number(m.angle)}° to B = ${number(m.b)} T (coil right-hand grip sets B): F = ${number(m.forceUn)} μN, ${pathText}. Magnetic force is perpendicular to v so speed stays ${number(m.v)} m/s (W = 0).`
  return { plot, result, detail: '<p class="small">Right-hand grip along coil current gives B; reversing charge sign flips bend direction while magnetic force never changes kinetic energy.</p>' }
}

// ---------- 23. physFaradayLenz (physics-magnetic-flux, physics-faraday-lenz) -------------------
export const faradayAngles = [0, 60, 90]
export const faradayTurns = [10, 50]
export function faradayLenzModel(rateIdx, angleIdx, turnsIdx) {
  const area = 0.04, dt = 0.2
  const angle = faradayAngles[angleIdx], turns = faradayTurns[turnsIdx]
  const bStart = rateIdx === 2 ? 0.7 : 0.2
  const bEnd = rateIdx === 0 ? 0.7 : rateIdx === 1 ? 0.2 : 0.2
  const bSteady = rateIdx === 1 ? 0.7 : null
  const bi = bSteady ?? bStart, bf = bSteady ?? bEnd
  const cosT = clean(Math.cos((angle * Math.PI) / 180))
  const phi1mWb = clean(bi * area * cosT * 1000)
  const phi2mWb = clean(bf * area * cosT * 1000)
  const dPhiMwb = clean(phi2mWb - phi1mWb)
  const emfV = clean((-turns * (dPhiMwb / 1000)) / dt)
  const ans = angle === 90 || rateIdx === 1 ? 1 : rateIdx === 0 ? 0 : 2
  return { rateIdx, angle, turns, bi, bf, phi1mWb, phi2mWb, dPhiMwb, emfV, ans }
}

function drawFaradayLenz(s) {
  const m = faradayLenzModel(s.rate, s.angle, s.turns)
  const revealed = Boolean(s.revealed)
  const rad = (m.angle * Math.PI) / 180
  // Loop seen edge-on vs face-on: draw tilted loop and outward normal n̂
  let body = `<ellipse class="study-open study-probe" cx="120" cy="88" rx="${Math.max(8, Number((44 * Math.cos(rad)).toFixed(2)))}" ry="48"/>`
  body += arrow([120, 88], [186, 88], 'study-first') + label(192, 92, 'B_out', 'start', 'study-tick')
  body += arrow([120, 88], [120 + 48 * Math.cos(rad), 88 - 48 * Math.sin(rad)], 'study-second') + label(120 + 50 * Math.cos(rad), 86 - 50 * Math.sin(rad), 'n̂', 'start', 'study-tick')
  body += label(258, 48, `Φ₁=${number(m.phi1mWb)} mWb`, 'middle', 'study-tick') + label(258, 66, `Φ₂=${number(m.phi2mWb)} mWb`, 'middle', 'study-tick')
  if (revealed) {
    body += label(258, 96, `ε = ${signed(m.emfV)} V`, 'middle')
    body += label(258, 116, m.ans === 1 ? 'No induced current' : m.ans === 0 ? 'CW (opposes rise)' : 'CCW (reinforces drop)', 'middle', 'study-tick')
  } else {
    body += label(258, 102, 'Induced emf hidden until reveal', 'middle', 'study-tick')
  }
  const rateText = ['Rising outward B (0.2->0.7 T)', 'Steady large B (0.7 T)', 'Falling outward B (0.7->0.2 T)'][m.rateIdx]
  const result = !revealed
    ? `${rateText}, N = ${number(m.turns)} turns, θ = ${number(m.angle)}° from normal n̂: Φ shifts from ${number(m.phi1mWb)} to ${number(m.phi2mWb)} mWb in 0.2 s. Predict induced current, then reveal.`
    : `${rateText}, θ = ${number(m.angle)}° from normal, N = ${number(m.turns)}: ΔΦ = ${signed(m.dPhiMwb)} mWb in 0.2 s -> ε = ${signed(m.emfV)} V (${['clockwise opposing rise', 'zero emf', 'counterclockwise opposing drop'][m.ans]}).`
  const checkNote = revealed && Number.isInteger(s.prediction)
    ? (s.prediction === m.ans ? ' Your prediction matches.' : ' Remember: θ is measured from the normal n̂, and Lenz opposes the CHANGE in flux (not the flux itself).')
    : ''
  return { plot: svg(356, 154, `Coil flux and Faraday-Lenz induction at ${number(m.angle)} degrees from normal`, body), result, detail: `<p class="small">Steady nonzero flux gives zero emf; a loop parallel to B (θ = 90° from n̂) threads zero flux.${escapeText(checkNote)}</p>` }
}

// ---------- 24. physTransformerEm (physics-generator-transformer, -electromagnetic-waves) ------
export const txScales = [1, 2, 4]
export const txAmps = [3, 6]
export function transformerEmModel(system, scaleIdx, ampIdx) {
  const scale = txScales[scaleIdx], amp = txAmps[ampIdx]
  if (system < 2) {
    const vp = 120, pLoad = 2400, isAC = system === 0
    const vs = isAC ? clean(vp * scale) : 0
    const ip = isAC ? clean(pLoad / vp) : 20 // primary current
    const is = isAC ? clean(pLoad / vs) : 0
    const lineLoss = isAC ? clean(is * is * amp) : 0
    return { system, scale, amp, vp, vs, ip, is, pLoad, lineLoss, isAC }
  }
  const c = 3e8, freqMhz = 100 * scale
  const wavelength = clean(c / (freqMhz * 1e6))
  const ePeak = amp, bPeakNt = clean((ePeak / c) * 1e9)
  return { system, scale, amp, c, freqMhz, wavelength, ePeak, bPeakNt }
}

function drawTransformerEm(s) {
  const m = transformerEmModel(s.system, s.scale, s.amp)
  if (m.system < 2) {
    let body = rect(115, 36, 110, 74, 'study-open') + rect(133, 52, 74, 42, 'study-grid')
    body += label(170, 26, m.isAC ? 'AC changing core flux' : 'Steady DC -> ΔΦ/Δt = 0', 'middle', 'study-tick')
    body += label(66, 68, `Primary ${number(m.vp)} V`, 'middle', 'study-tick') + label(66, 86, `N_p, I=${number(m.ip)}A`, 'middle', 'study-tick')
    body += label(278, 68, `Secondary ${number(m.vs)} V`, 'middle') + label(278, 86, `${number(m.scale)}× turns, I_s=${number(m.is)}A`, 'middle', 'study-tick')
    if (m.isAC) body += label(170, 130, `Line (${number(m.amp)} Ω) heat loss = ${number(m.lineLoss)} W`, 'middle', 'study-tick')
    else body += label(170, 130, 'Zero steady output on DC!', 'middle', 'study-tick')
    const result = m.isAC
      ? `Ideal AC transformer (ratio ${number(m.scale)}×): V_s = ${number(m.vs)} V, I_s = ${number(m.is)} A, power in = out = 2400 W, ${number(m.amp)} Ω line loss = ${number(m.lineLoss)} W.`
      : `Steady DC input (${number(m.vp)} V): core flux stays constant (ΔΦ/Δt = 0), so secondary V_s = 0 V and I_s = 0 A.`
    return { plot: svg(346, 144, `Transformer with ${m.isAC ? 'AC' : 'steady DC'} input`, body), result, detail: '<p class="small">Raising voltage by k lowers line current by k and cuts I²R line losses by k² while conserving ideal power.</p>' }
  }
  const px = x => 26 + x * 48, py = y => 84 - y * 40
  let body = line(26, py(0), 322, py(0), 'study-axis') + arrow([26, py(0)], [326, py(0)], 'study-axis')
  const ptsE = Array.from({ length: 49 }, (_, i) => [px((i / 48) * 6), py(Math.sin((2 * Math.PI * i * m.scale) / 48) * (m.ePeak / 6))])
  body += path(ptsE, 'study-vector') + label(176, 20, `f = ${number(m.freqMhz)} MHz · λ = c/f = ${number(m.wavelength)} m`, 'middle', 'study-tick')
  body += label(176, 134, `Vacuum speed c = 3.00×10⁸ m/s · E₀ = ${number(m.ePeak)} V/m · B₀ = ${number(m.bPeakNt)} nT`, 'middle', 'study-tick')
  const result = `Vacuum EM wave at ${number(m.freqMhz)} MHz: c = 3.00×10⁸ m/s, λ = ${number(m.wavelength)} m, E₀ = ${number(m.ePeak)} V/m, B₀ = E₀/c = ${number(m.bPeakNt)} nT (E ⊥ B ⊥ c).`
  return { plot: svg(348, 146, `Vacuum electromagnetic wave at ${number(m.freqMhz)} MHz`, body), result, detail: '<p class="small">In vacuum all electromagnetic frequencies travel at the same speed c and need no material medium.</p>' }
}

// ---------- Exported figure catalog covering 36/36 Physics blocks ------------------------------
// ---------- Rigid bodies (physics-rotation, -inertia, -angular-momentum, -spin-axes) -----------
export const wheelSpins = [20, 10, 30]
export function rollingWheelModel(caseIdx) {
  const R = 0.3, v = 6, omega = wheelSpins[caseIdx]
  const bottom = clean(v - omega * R), top = clean(v + omega * R)
  const state = bottom === 0 ? 'rolling without slipping' : bottom > 0 ? 'skidding forward (spin too slow)' : 'spinning in place faster than it travels (spin too fast)'
  return { R, v, omega, bottom, top, state }
}
export const rodOffsets = [0, 0.15, 0.3, 0.45, 0.6]
export function rodAxisModel(offsetIdx) {
  const M = 3, L = 1.2, tau = 3.6, d = rodOffsets[offsetIdx]
  const I = M * L * L / 12 + M * d * d
  return { M, L, tau, d, I, alpha: tau / I }
}
export const skaterRadii = [4.0, 2.5, 1.6]
export function skaterModel(armsIdx) {
  const I1 = 4.0, w1 = 2, I = skaterRadii[armsIdx], L = I1 * w1, omega = L / I
  return { I, L, omega, kinetic: 0.5 * I * omega * omega }
}
export const tensorI = [[8, -2, 0], [-2, 8, 0], [0, 0, 4]]
export const tensorSpins = [[1, 0, 0], [1, 1, 0], [0, 0, 1], [1, 1, 1]]
export function tensorSpinModel(spinIdx) {
  const w = tensorSpins[spinIdx]
  const L = tensorI.map(row => row[0] * w[0] + row[1] * w[1] + row[2] * w[2])
  const dotWL = L[0] * w[0] + L[1] * w[1] + L[2] * w[2]
  const cosine = dotWL / (Math.hypot(...L) * Math.hypot(...w))
  const angle = clean(Math.acos(Math.min(1, cosine)) * 180 / Math.PI)
  return { w, L, angle, principal: angle < 1e-6 }
}

function drawRollingWheel(s) {
  const m = rollingWheelModel(s.spin), cx = 120, cy = 84, r = 40, k = 6
  const point = (y, v, text, cls) => arrow([cx, y], [cx + v * k, y], cls) + label(cx + Math.max(v, 0) * k + 8, y + 4, text, 'start', 'study-tick')
  let body = '<circle class="study-open" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>' + line(20, cy + r, 330, cy + r, 'study-axis')
  body += point(cy - r, m.top, `top ${number(m.top)} m/s`, 'study-vector') + point(cy, m.v, `centre ${number(m.v)} m/s`, 'study-first') + point(cy + r, m.bottom, `contact ${number(m.bottom)} m/s`, 'study-second')
  const result = `Centre 6 m/s, radius 0.30 m, spin ${number(m.omega)} rad/s: top ${number(m.top)} m/s, bottom ${number(m.bottom)} m/s relative to the road. The wheel is ${m.state}.`
  return { plot: svg(350, 150, 'Speeds of the top, centre and contact point of a wheel: ' + result, body), result, detail: '<p class="small">Each point moves at the centre’s velocity plus the spin velocity ωR.</p>' }
}

function drawRodAxis(s) {
  const m = rodAxisModel(s.offset), scale = 200, x0 = 60, y = 80
  let body = rect(x0, y - 6, m.L * scale, 12, 'study-open') + dot(x0 + m.L * scale / 2, y, 'study-dot', 3) + label(x0 + m.L * scale / 2, y + 28, 'centre of mass', 'middle', 'study-tick')
  body += dot(x0 + m.L * scale / 2 + m.d * scale, y, 'study-open study-probe', 6) + label(x0 + m.L * scale / 2 + m.d * scale, y - 18, `axis ${number(m.d)} m from centre`, 'middle', 'study-tick')
  const result = `Rod 3 kg, 1.2 m, torque 3.6 N·m about an axis ${number(m.d)} m from the centre: I = ${number(m.I)} kg·m², angular acceleration ${number(m.alpha)} rad/s².`
  return { plot: svg(350, 130, 'Rod with a movable axis: ' + result, body), result, detail: '<p class="small">I = ML²/12 + Md², so the axis position changes the response to the same torque.</p>' }
}

function drawSkater(s) {
  const m = skaterModel(s.arms), cx = 175, cy = 80, reach = 12 + m.I * 12
  let body = dot(cx, cy, 'study-dot', 5) + line(cx - reach, cy, cx + reach, cy, 'study-first') + dot(cx - reach, cy, 'study-open', 5) + dot(cx + reach, cy, 'study-open', 5)
  body += label(cx, cy + 36, `ω = ${number(m.omega)} rad/s`, 'middle', 'study-tick')
  const result = `Moment of inertia ${number(m.I)} kg·m² at ω = ${number(m.omega)} rad/s: L = ${number(m.L)} kg·m²/s (unchanged), kinetic energy ${number(m.kinetic)} J.`
  return { plot: svg(350, 130, 'Skater with arms at different radii: ' + result, body), result, detail: '<p class="small">L = Iω stays 8 kg·m²/s with no external torque, while kinetic energy changes.</p>' }
}

function drawTensorSpin(s) {
  const m = tensorSpinModel(s.spin), ox = 90, oy = 90, kw = 28, kl = 10
  let body = line(ox - 10, oy, 330, oy, 'study-axis') + line(ox, oy + 10, ox, 10, 'study-axis')
  body += arrow([ox, oy], [ox + m.w[0] * kw, oy - m.w[1] * kw], 'study-first') + arrow([ox, oy], [ox + m.L[0] * kl, oy - m.L[1] * kl], 'study-second')
  body += label(330, oy + 16, 'x (view along z)', 'end', 'study-tick') + label(ox + 6, 14, 'y', 'start', 'study-tick')
  const lText = '(' + m.L.map(number).join(', ') + ')'
  const result = `ω = (${m.w.join(', ')}) rad/s gives L = ${lText} kg·m²/s, an angle of ${number(m.angle)}° from ω. ` + (m.principal ? 'ω lies along a principal axis, so L is parallel to ω.' : 'ω is not along a principal axis, so L tilts away from ω.')
  return { plot: svg(350, 130, 'L and ω projected on the xy plane: ' + result, body), result, detail: '<p class="small">Green is ω scaled up; the second arrow is L (scaled down), both projected onto the xy plane.</p>' }
}

// ---------- Oscillators (physics-shm-ode, -damped-motion, -driven-resonance, -pendulum-limits) -----------
export const damperValues = [4, 10, 20, 50]
export function damperModel(idx) {
  const m = 2, k = 50, c = damperValues[idx], w0 = Math.sqrt(k / m), gamma = c / (2 * m)
  const disc = gamma * gamma - w0 * w0
  const regime = Math.abs(disc) < 1e-9 ? 'critically damped' : disc < 0 ? 'underdamped' : 'overdamped'
  const x = t => {
    if (disc < -1e-9) { const wd = Math.sqrt(-disc); return Math.exp(-gamma * t) * (Math.cos(wd * t) + gamma / wd * Math.sin(wd * t)) }
    if (Math.abs(disc) < 1e-9) return (1 + gamma * t) * Math.exp(-gamma * t)
    const q = Math.sqrt(disc), r1 = -gamma + q, r2 = -gamma - q
    return (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1)
  }
  return { c, gamma, w0, Q: w0 / (2 * gamma), regime, settle: lastEntry(x, gamma, w0, 0.01), x }
}
export const driveFrequencies = [5, 9.9, 10, 15]
export function driveModel(idx) {
  const w0 = 10, gamma = 1, F = 1, w = driveFrequencies[idx]
  const amp = x => F / Math.sqrt((w0 * w0 - x * x) ** 2 + (2 * gamma * x) ** 2)
  return { w, amp: amp(w), lag: Math.atan2(2 * gamma * w, w0 * w0 - w * w) * 180 / Math.PI, response: amp }
}
export const pendulumStarts = [10, 60, 120, 170]
export function pendulumModel(idx) {
  const deg = pendulumStarts[idx], T0 = 2.0071
  const T = [2.0109, 2.154, 2.7555, 4.896][idx]
  return { deg, T, ratio: T / T0, series: 1 + (deg * Math.PI / 180) ** 2 / 16 }
}

function drawDamper(s) {
  if (!s.revealed) {
    const coils = Array.from({ length: 19 }, (_, i) => [65 + 6 * i, 49 + (i % 2 ? 7 : -7)])
    const body = line(32, 31, 32, 122, 'study-curve') + line(32, 122, 296, 122, 'study-axis') +
      path([[32, 49], [55, 49], ...coils, [193, 49], [222, 49]], 'study-curve') +
      label(120, 23, 'Spring · 50 N/m') +
      '<rect x="74" y="80" width="96" height="26" class="study-carried"/>' +
      line(32, 93, 74, 93, 'study-curve') + line(124, 81, 124, 105, 'study-curve') +
      line(124, 93, 222, 93, 'study-curve') + label(120, 146, 'Oil damper · c') +
      '<rect x="222" y="31" width="66" height="90" rx="4" class="study-carried"/>' +
      label(255, 80, '2 kg') + label(255, 146, 'x = 1 m')
    return { plot: svg(320, 164, 'Spring and oil piston act in parallel on the 2 kg block released at 1 m.', body),
      result: 'The drawing turns the hanging spring sideways. Measured from equilibrium, the restoring force at release is 50 N. The piston exerts zero force until the block moves.' }
  }
  const m = damperModel(s.c), roots = rootPanel(m.gamma, m.w0)
  const all = damperValues.map((_, i) => damperModel(i))
  const bars = all.map((d, i) => {
    const y = 30 + i * 24
    return label(30, y + 4, (s.c === i ? '▸ ' : '') + d.c, 'end') +
      rect(40, y - 5, 36 * d.settle, 10, s.c === i ? 'plate-primary' : 'plate-comparison') +
      label(274, y + 4, d.settle.toFixed(2) + ' s', 'end', s.c === i ? 'plate-value' : '')
  }).join('')
  const times = all.map(d => d.c + ' kg/s in ' + d.settle.toFixed(2) + ' s').join(', ')
  const comparison = svg(280, 119, times, label(140, 14, 'Damping (kg/s) and settling time') + bars)
  const feedback = ['At 4 kg/s a quick first crossing still leaves a large swing.', 'The 10 kg/s damper overshoots the band.', 'Yes. At 20 kg/s the double root wins among these four.', 'At 50 kg/s the strongest damper leaves a very slow return.'][s.prediction]
  return { plot: plates(settlingPlot(m, 6, 0.01), roots.plot) + comparison,
    result: `At c = ${m.c} kg/s the motion is ${m.regime} (Q = ${number(m.Q)}). It stays within 1 cm after ${m.settle.toFixed(2)} s. ${roots.text}`,
    detail: '<p>' + feedback + ' Compare 4 and 50 kg/s. One rings and one creeps, yet they finish within 0.14 s of each other.</p>' }
}

function drawDrive(s) {
  const m = driveModel(s.drive), pts = []
  for (let i = 0; i <= 150; i++) { const w = 1 + i / 150 * 19; pts.push([30 + (w - 1) / 19 * 290, 118 - Math.min(m.response(w), 0.056) / 0.056 * 100]) }
  const px = 30 + (m.w - 1) / 19 * 290, py = 118 - Math.min(m.amp, 0.056) / 0.056 * 100
  const body = line(30, 118, 320, 118, 'study-axis') + path(pts, 'study-curve') + dot(px, py, 'study-dot', 5) + label(320, 136, 'drive ω (rad/s)', 'end', 'study-tick')
  const result = `Driving at ${number(m.w)} rad/s (natural 10 rad/s, γ = 1/s, 1 N): steady amplitude ${number(m.amp * 100)} cm, phase lag ${number(m.lag)}°.`
  return { plot: svg(350, 145, 'Resonance curve with the chosen drive frequency marked: ' + result, body), result, detail: '<p class="small">Compare 9.9 and 10 rad/s. The largest displacement occurs near 9.9. The quarter-cycle lag and maximum mean power occur at 10.</p>' }
}

function drawPendulum(s) {
  const m = pendulumModel(s.start), cx = 175, cy = 62, len = 55, th = m.deg * Math.PI / 180
  const bob = [cx + len * Math.sin(th), cy + len * Math.cos(th)]
  const body = line(cx, cy, cx, cy + len, 'study-axis') + line(cx, cy, bob[0], bob[1], 'study-first') + dot(bob[0], bob[1], 'study-open study-probe', 7) + label(cx, 142, `period ${number(m.T)} s, ${number(m.ratio)} × the small-angle value`, 'middle', 'study-tick')
  const result = `Start angle ${m.deg}° on a 1.0 m pendulum: period ${number(m.T)} s, ${number(m.ratio)} times 2.007 s; the series 1 + θ₀²/16 predicts ${number(m.series)}.`
  return { plot: svg(350, 150, 'Pendulum released from a chosen angle: ' + result, body), result, detail: '<p class="small">The restoring force is weaker than a spring’s at large angles, so the period grows.</p>' }
}


// ---------- Coupled oscillators (physics-two-masses, -mode-expansion, -molecule-modes, -chain-limit) -----------
export const couplingValues = [5, 50, 150]
export const pullPatterns = ['Pull the left block only', 'Pull both the same way', 'Pull them in opposition']
export function twoMassModel(couplingIdx, patternIdx) {
  const m = 1, k = 100, kc = couplingValues[couplingIdx], w1 = Math.sqrt(k / m), w2 = Math.sqrt((k + 2 * kc) / m)
  // In-phase mode (1, 1) and opposed mode (1, −1); amplitudes of each from the start (x1, x2) = (0.02, 0), (0.02, 0.02) or (0.02, −0.02).
  const [c1, c2] = [[0.01, 0.01], [0.02, 0], [0, 0.02]][patternIdx]
  return { kc, w1, w2, c1, c2, transfer: Math.PI / (w2 - w1), x1: t => c1 * Math.cos(w1 * t) + c2 * Math.cos(w2 * t), x2: t => c1 * Math.cos(w1 * t) - c2 * Math.cos(w2 * t) }
}
export const projectionMethods = ['Plain dot product', 'Mass-weighted dot product']
export const projectionStarts = ['Pull the 1 kg block 3 cm', 'Pull the 2 kg block 3 cm']
export function projectionModel(methodIdx, startIdx) {
  const M = [1, 2], w = methodIdx === 0 ? [1, 1] : M, modes = [[1, 1], [2, -1]], x0 = [[0.03, 0], [0, 0.03]][startIdx]
  const dot2 = (a, b) => w[0] * a[0] * b[0] + w[1] * a[1] * b[1]
  const c = modes.map(phi => dot2(phi, x0) / dot2(phi, phi))
  const rebuilt = [0, 1].map(i => c[0] * modes[0][i] + c[1] * modes[1][i])
  return { c, x0, rebuilt, error: Math.hypot(rebuilt[0] - x0[0], rebuilt[1] - x0[1]) }
}
export const moleculeModes = [
  { name: 'Symmetric stretch', shape: [1, 0, -1], omega: 5 },
  { name: 'Asymmetric stretch', shape: [1, -4, 1], omega: Math.sqrt(125) },
  { name: 'Translation of the whole molecule', shape: [1, 1, 1], omega: 0 }
]
export function moleculeModel(idx) {
  const mode = moleculeModes[idx], masses = [2, 1, 2]
  const cm = mode.shape.reduce((sum, v, i) => sum + masses[i] * v, 0)
  const stretch = [mode.shape[1] - mode.shape[0], mode.shape[2] - mode.shape[1]]
  return { ...mode, cm, stretch }
}
export const chainSizes = [5, 20, 50]
export const chainPicks = ['Lowest mode', 'Middle mode', 'Highest mode']
export function chainModel(sizeIdx, pickIdx) {
  const N = chainSizes[sizeIdx], n = [1, Math.round(N / 2), N][pickIdx], w0 = 10
  const chain = 2 * w0 * Math.sin(n * Math.PI / (2 * (N + 1))), string = n * Math.PI * w0 / (N + 1)
  return { N, n, chain, string, ratio: chain / string, ceiling: 2 * w0 }
}

function drawTwoMasses(s) {
  const m = twoMassModel(s.coupling, s.pattern), a = [], b = [], T = 7
  for (let i = 0; i <= 700; i++) { const t = i / 700 * T; a.push([30 + t / T * 290, 70 - 2000 * m.x1(t)]); b.push([30 + t / T * 290, 70 - 2000 * m.x2(t)]) }
  const body = line(30, 70, 320, 70, 'study-axis') + path(a, 'study-first') + path(b, 'study-curve') + label(320, 138, '7 s', 'end', 'study-tick') +
    label(30, 14, `modes at ${number(m.w1)} and ${number(m.w2)} rad/s`, 'start', 'study-tick')
  const beat = m.c1 > 0 && m.c2 > 0 ? `, energy changes blocks about every ${number(m.transfer)} s` : ', one mode only, so the blocks keep their pattern'
  const result = `Wall springs 100 N/m, coupling ${m.kc} N/m, 1 kg blocks. Mode frequencies ${number(m.w1)} and ${number(m.w2)} rad/s${beat}.`
  return { plot: svg(350, 145, 'Displacements of two coupled blocks against time: ' + result, body), result, detail: '<p class="small">Green is the left block and purple the right. Pulling one block excites both modes, and weak coupling makes slow beats.</p>' }
}

function drawProjection(s) {
  const m = projectionModel(s.method, s.start), sc = 1500, base = 112
  let body = line(30, base, 320, base, 'study-axis')
  const bars = [[m.x0[0], 70, 'study-open'], [m.rebuilt[0], 95, 'study-first'], [m.x0[1], 185, 'study-open'], [m.rebuilt[1], 210, 'study-first']]
  for (const [v, x, cls] of bars) body += rect(x, v >= 0 ? base - v * sc : base, 18, Math.abs(v) * sc, cls)
  body += label(95, 132, 'block 1', 'middle', 'study-tick') + label(210, 132, 'block 2', 'middle', 'study-tick') + label(30, 14, 'open bar: start, filled bar: rebuilt from modes', 'start', 'study-tick')
  const result = `${projectionMethods[s.method]}: amplitudes ${number(m.c[0] * 1000)} and ${number(m.c[1] * 1000)} mm rebuild (${number(m.rebuilt[0] * 1000)}, ${number(m.rebuilt[1] * 1000)}) mm against the start (${number(m.x0[0] * 1000)}, ${number(m.x0[1] * 1000)}) mm.`
  return { plot: svg(350, 145, 'Starting displacement against the displacement rebuilt from two modes: ' + result, body), result, detail: '<p class="small">Only the mass-weighted dot product, with the 2 kg block counted twice, makes the two modes perpendicular, so only it rebuilds the start.</p>' }
}

function drawMolecule(s) {
  const m = moleculeModel(s.mode), xs = [70, 175, 280], rs = [14, 9, 14], sc = 22
  let body = line(40, 70, 310, 70, 'study-axis')
  xs.forEach((x, i) => {
    body += dot(x, 70, 'study-open', rs[i])
    if (Math.abs(m.shape[i]) > 1e-9) body += arrow([x, 70], [x + m.shape[i] * sc, 70], 'study-first')
  })
  body += label(175, 118, `${m.name}: ω = ${number(m.omega)} rad/s`, 'middle', 'study-tick')
  const result = `${m.name}: shape (${m.shape.map(number).join(', ')}), ω = ${number(m.omega)} rad/s, springs change length by ${number(m.stretch[0])} and ${number(m.stretch[1])} units, mass-weighted sum ${m.cm}.`
  return { plot: svg(350, 135, 'Displacement arrows of one mode of a three-atom molecule: ' + result, body), result, detail: '<p class="small">The vibrations keep the centre of mass fixed. The translation stretches no spring, so its frequency is zero.</p>' }
}

function drawChain(s) {
  // The vertical axis runs to 1.6 times the ceiling, so the string line (π/2 times the ceiling at the far end) and every marker fit without clamping.
  const m = chainModel(s.size, s.pick), pts = [], top = 1.6, yOf = value => 118 - value / (top * m.ceiling) * 100
  for (let i = 0; i <= 100; i++) { const x = i / 100; pts.push([30 + x * 290, yOf(m.ceiling * Math.sin(Math.PI * x / 2))]) }
  const x = m.n / (m.N + 1), px = 30 + x * 290
  const body = line(30, 118, 320, 118, 'study-axis') + line(30, yOf(0), 320, yOf(m.ceiling * Math.PI / 2), 'study-first') + path(pts, 'study-curve') +
    line(30, yOf(m.ceiling), 320, yOf(m.ceiling), 'study-axis') + label(34, yOf(m.ceiling) - 3, 'ceiling 2√(k/m)', 'start', 'study-tick') +
    dot(px, yOf(m.chain), 'study-dot', 5) + dot(px, yOf(m.string), 'study-open study-probe', 4) + label(320, 136, 'mode number / (N + 1)', 'end', 'study-tick') + label(30, 12, 'curve: chain, straight line: string', 'start', 'study-tick')
  const result = `${m.N} masses, mode ${m.n}: chain ${number(m.chain)} rad/s, string ${number(m.string)} rad/s, ratio ${number(m.ratio)}; the chain can never exceed ${m.ceiling} rad/s.`
  return { plot: svg(350, 145, 'Chain mode frequency against a string line: ' + result, body), result, detail: '<p class="small">The curve is 2√(k/m) sin(θ/2). The low modes follow the straight line of a string, the high ones fall below it, and the string line passes the chain’s ceiling.</p>' }
}


// ---------- The wave equation (physics-string-equation, -reflect-transmit, -string-fourier, -dispersion) -----------
export const splitTimes = [0, 0.01, 0.02, 0.03]
export const splitStarts = ['Released from rest', 'Started moving to the right']
const bumpAt = x => 10 * Math.exp(-(((x - 1) / 0.08) ** 2))
export function splitModel(timeIdx, startIdx) {
  const t = splitTimes[timeIdx], c = 20
  const y = startIdx === 0 ? x => (bumpAt(x - c * t) + bumpAt(x + c * t)) / 2 : x => bumpAt(x - c * t)
  return { t, c, shift: c * t, y }
}
export const junctionDensities = [0.05, 0.2, 0.8, 20]
export function junctionModel(idx) {
  const c1 = 20, mu2 = junctionDensities[idx], c2 = Math.sqrt(80 / mu2)
  const r = (c2 - c1) / (c2 + c1), t = 2 * c2 / (c1 + c2)
  return { mu2, c1, c2, r, t, reflected: r * r, transmitted: c1 / c2 * t * t }
}
export const pluckPoints = [0.5, 1 / 3, 0.2]
export const pluckPointNames = ['Middle', 'One third', 'One fifth']
export const pluckTerms = [1, 3, 10, 40]
export function pluckModel(pointIdx, termsIdx) {
  const p = pluckPoints[pointIdx], N = pluckTerms[termsIdx], h = 10
  const b = n => 2 * h * Math.sin(n * Math.PI * p) / (Math.PI ** 2 * n * n * p * (1 - p))
  const shape = x => x <= p ? h * x / p : h * (1 - x) / (1 - p)
  const sum = x => { let total = 0; for (let n = 1; n <= N; n++) total += b(n) * Math.sin(n * Math.PI * x); return total }
  let worst = 0
  for (let i = 0; i <= 200; i++) worst = Math.max(worst, Math.abs(shape(i / 200) - sum(i / 200)))
  return { p, N, b, shape, sum, worst }
}
export const groupTimes = [0, 10, 20]
export function groupModel(timeIdx) {
  const g = 9.8, k1 = 2 * Math.PI / 105, k2 = 2 * Math.PI / 95, w1 = Math.sqrt(g * k1), w2 = Math.sqrt(g * k2), t = groupTimes[timeIdx]
  const vg = (w2 - w1) / (k2 - k1), vp = (w1 + w2) / (k1 + k2)
  return { t, vg, vp, envelopeAt: vg * t, crestAt: vp * t, height: x => (Math.cos(k1 * x - w1 * t) + Math.cos(k2 * x - w2 * t)) / 2, envelope: x => Math.abs(Math.cos(((k2 - k1) * x - (w2 - w1) * t) / 2)) }
}

function drawSplit(s) {
  const m = splitModel(s.time, s.start), pts = []
  for (let i = 0; i <= 200; i++) { const x = i / 100; pts.push([30 + x * 145, 90 - 6 * m.y(x)]) }
  const body = line(30, 90, 320, 90, 'study-axis') + path(pts, 'study-curve') + label(30, 108, 'x = 0', 'start', 'study-tick') + label(320, 108, '2 m', 'end', 'study-tick') +
    label(30, 14, `t = ${number(m.t * 1000)} ms`, 'start', 'study-tick')
  const moved = `each pulse has moved ${number(m.shift * 100)} cm`
  const result = m.t === 0
    ? `At t = 0 the string holds the 10 mm bump. ${s.start === 0 ? 'It is at rest, so it will split into two halves.' : 'It already has the velocity of a pulse moving right.'}`
    : s.start === 0
    ? `Released from rest, at t = ${number(m.t * 1000)} ms ${moved}: two copies of half the height travel apart at 20 m/s.`
    : `With the matching starting velocity, at t = ${number(m.t * 1000)} ms the whole 10 mm bump has moved ${number(m.shift * 100)} cm to the right.`
  return { plot: svg(350, 115, 'A bump on a stretched string at a chosen time: ' + result, body), result, detail: '<p class="small">The same shape at t = 0 gives different motions for different starting velocities.</p>' }
}

function drawJunction(s) {
  const m = junctionModel(s.density), knot = 175, base = 70
  const bump = (centre, height, width) => { const pts = []; for (let i = -30; i <= 30; i++) { const u = i / 10; pts.push([centre + u * width, base - 3 * height * Math.exp(-u * u)]) } return pts }
  const narrow = m.c2 / m.c1 // the same duration covers less string where the wave is slower
  const body = line(15, base, 335, base, 'study-axis') + line(knot, 20, knot, 120, 'study-axis') +
    path(bump(95, 10 * m.r, 13), 'study-first') + path(bump(255, 10 * m.t, 13 * narrow), 'study-curve') +
    label(knot, 132, 'knot', 'middle', 'study-tick') + label(95, 14, 'reflected', 'middle', 'study-tick') + label(255, 14, 'transmitted', 'middle', 'study-tick')
  const result = `Second string ${number(m.mu2)} kg/m: a 10 mm pulse gives a reflected height of ${number(10 * m.r)} mm and a transmitted height of ${number(10 * m.t)} mm. Energy: ${number(m.reflected * 100)} % back, ${number(m.transmitted * 100)} % onward.`
  return { plot: svg(350, 140, 'Reflected and transmitted pulses at a knot: ' + result, body), result, detail: '<p class="small">A lighter second string returns the pulse the same way up, a heavier one inverts it, and identical strings return nothing.</p>' }
}

function drawPluck(s) {
  const m = pluckModel(s.point, s.terms), shape = [], sum = []
  for (let i = 0; i <= 200; i++) { const x = i / 200; shape.push([30 + x * 290, 100 - 8 * m.shape(x)]); sum.push([30 + x * 290, 100 - 8 * m.sum(x)]) }
  const body = line(30, 100, 320, 100, 'study-axis') + path(shape, 'study-first') + path(sum, 'study-curve') + label(30, 118, '0', 'start', 'study-tick') + label(320, 118, '1 m', 'end', 'study-tick')
  const missing = [2, 3, 4, 5].filter(n => Math.abs(m.b(n)) < 1e-9)
  const result = `${pluckPointNames[s.point]} pluck with ${m.N} term${m.N === 1 ? '' : 's'}: largest error ${number(m.worst)} mm. Among harmonics 2 to 5, ${missing.length ? missing.join(' and ') + (missing.length === 1 ? ' is' : ' are') + ' missing' : 'none is missing'}.`
  return { plot: svg(350, 125, 'A plucked string and the sum of its first modes: ' + result, body), result, detail: '<p class="small">The straight lines are the pluck and the curve is the sum of modes. A node at the pluck point removes a mode.</p>' }
}

function drawGroup(s) {
  const m = groupModel(s.time), wave = [], upper = [], lower = []
  const px = x => 30 + x / 1200 * 290
  for (let i = 0; i <= 600; i++) { const x = i * 2; wave.push([px(x), 75 - 40 * m.height(x)]); upper.push([px(x), 75 - 40 * m.envelope(x)]); lower.push([px(x), 75 + 40 * m.envelope(x)]) }
  const body = line(30, 75, 320, 75, 'study-axis') + path(upper, 'study-first') + path(lower, 'study-first') + path(wave, 'study-curve') +
    dot(px(m.envelopeAt), 28, 'study-open study-probe', 5) + dot(px(m.crestAt), 122, 'study-dot', 5) + label(320, 14, '1200 m of sea', 'end', 'study-tick') + label(30, 14, `t = ${m.t} s`, 'start', 'study-tick')
  const result = `After ${m.t} s the envelope peak has moved ${number(m.envelopeAt)} m (${number(m.vg)} m/s) and the crest that started under it ${number(m.crestAt)} m (${number(m.vp)} m/s).`
  return { plot: svg(350, 135, 'A group of deep-water waves: ' + result, body), result, detail: '<p class="small">The open ring follows the group, the filled dot one crest. The crest runs ahead at twice the speed.</p>' }
}

export const physicsFigures = {
  physMembrane: membraneFigure,
  ...compassFigures,
  physReferenceFrame: {
    title: 'Compare position, displacement, and distance across frames',
    prompt: 'Shift the zero mark or flip which direction is positive. Predict which quantities stay identical and which reverse sign.',
    presets: [
      { label: 'Base frame (0 m, right +)', values: { trip: 0, origin: 0, dir: 0 } },
      { label: 'Shifted origin (+2 m)', values: { trip: 0, origin: 2, dir: 0 } },
      { label: 'Reversed axis (left +)', values: { trip: 1, origin: 0, dir: 1 } },
      { label: 'Round trip (Δx = 0, d = 6 m)', values: { trip: 2, origin: 0, dir: 0 } }
    ],
    controls: [choice('trip', 'Rail trip', refTrips.map(t => t.label)), slider('origin', 'Origin at rail mark (m)', -2, 2, 0), choice('dir', 'Positive direction', ['Right (+)', 'Left (+)'])],
    draw: drawReferenceFrame,
    key: 'Upper labels show rail marks; lower labels show coordinates x\' in the chosen frame. Arrow shows net displacement.',
    places: { lesson: ['physics-measure'] }
  },
  physSlopeSpeed: {
    title: 'Separate graph height from velocity slope',
    prompt: 'Compare Cart A and Cart B at time t. Remember: height is position, slope is velocity.',
    presets: [
      { label: 'Higher vs steeper (t = 2 s)', values: { scenario: 0, t: 2 } },
      { label: 'High plateau (v_A = 0)', values: { scenario: 1, t: 2 } },
      { label: 'Crossing at t = 2 s', values: { scenario: 2, t: 2 } }
    ],
    controls: [choice('scenario', 'Motion pair', slopeScenarios.map(s => s.label)), slider('t', 'Clock time t (s)', 0, 4, 2)],
    predict: { kind: 'choice', prompt: 'At this clock time, which cart is moving faster (larger |v|)?', options: ['Cart A has the larger speed |v|', 'Cart B has the larger speed |v|', 'Both carts have the same speed |v|'], button: 'Reveal slopes & speeds' },
    draw: drawSlopeSpeed,
    key: 'Green is Cart A; dashed purple is Cart B. Vertical line marks time t.',
    places: { lesson: ['physics-graphs'] }
  },
  physProjectile: {
    title: 'Track a projectile’s velocity and acceleration at peak',
    prompt: 'Step along the flight from launch to landing (g = 10 m/s²). Focus on the apex where vertical velocity crosses zero.',
    presets: [
      { label: 'Straight-up peak (v_y = 0)', values: { vy0: 1, vx0: 0, tIdx: 2 } },
      { label: 'Angled throw peak (v_x = 8)', values: { vy0: 1, vx0: 2, tIdx: 2 } },
      { label: 'Landing symmetry (t = T)', values: { vy0: 1, vx0: 1, tIdx: 4 } }
    ],
    controls: [choice('vy0', 'Initial v_y0', projVy0.map(v => `${v} m/s`), 1), choice('vx0', 'Initial v_x0', projVx0.map(v => `${v} m/s`), 1), slider('tIdx', 'Flight step (0..4 quarters)', 0, 4, 2)],
    predict: { kind: 'choice', prompt: 'At this instant, what is the vertical acceleration a_y (up is +)?', options: ['0 m/s² at peak (because v_y = 0)', '−10 m/s² downward throughout flight', '+10 m/s² up, −10 m/s² down'], button: 'Reveal acceleration & v_y(t)' },
    draw: drawProjectile,
    key: 'Left shows spatial path and instantaneous velocity; right plots v_y(t) on the shared clock.',
    places: { lesson: ['physics-acceleration'] }
  },
  physVelocityArea: {
    title: 'Compare velocity sampling models across a reversal',
    prompt: 'Move the middle sample or switch between trapezoid, left-step, and unsigned distance rules across a sign reversal.',
    presets: [
      { label: 'Lesson linear (t_mid=1, net 0)', values: { midT: 0, mode: 0, t: 4 } },
      { label: 'Shifted sample (t_mid=2, net +4)', values: { midT: 1, mode: 0, t: 4 } },
      { label: 'Left-step model (+10 m)', values: { midT: 0, mode: 1, t: 4 } },
      { label: 'Unsigned abs() trap (distance)', values: { midT: 0, mode: 2, t: 4 } }
    ],
    controls: [choice('midT', 'Middle timestamp (2 m/s)', velMidTimes.map(t => `${t} s`)), choice('mode', 'Model', ['Trapezoid linear', 'Left-endpoint step', 'Unsigned abs() trap']), slider('t', 'Elapsed time (s)', 0, 4, 4)],
    draw: drawVelocityArea,
    key: 'Shaded regions below v = 0 subtract from signed displacement; unsigned abs() flips negative motion positive.',
    places: { lesson: ['physics-samples'] }
  },
  physSystemCut: {
    title: 'Redraw the system boundary for two pushing carts',
    prompt: 'Switch the dashed boundary between both carts and each cart individually. Watch internal forces appear or cancel.',
    presets: [
      { label: '12 N right on 4 kg · both carts', values: { push: 1, pushSide: 0, boundary: 0 } },
      { label: '12 N right on 4 kg · 2 kg alone (4 N)', values: { push: 1, pushSide: 0, boundary: 2 } },
      { label: '12 N left on 2 kg · 4 kg alone (8 N)', values: { push: 1, pushSide: 1, boundary: 1 } }
    ],
    controls: [choice('push', 'Push force', sysPushes.map(p => `${p} N`), 1), choice('pushSide', 'Push direction & cart', ['Right on 4 kg', 'Left on 2 kg']), choice('boundary', 'System boundary', ['Both carts (6 kg)', '4 kg cart alone', '2 kg cart alone'])],
    draw: drawSystemCut,
    key: 'Only arrows crossing the dashed system boundary enter ΣF_external = m_system a.',
    places: { lesson: ['physics-system'] }
  },
  physWeightAxes: weightFigure,
  physInclineFbd: {
    title: 'Resolve rope tension and weight on a crate',
    prompt: 'Tilt the rope or raise the pull on a sliding 4 kg crate. Watch normal force, friction, and the lift-off limit.',
    presets: [
      { label: 'Horizontal 20 N (N = 40 N)', values: { pull: 1, angle: 0, mu: 1 } },
      { label: 'Tilted 20 N at 30° (N drops)', values: { pull: 1, angle: 1, mu: 1 } },
      { label: 'Lift-off 50 N at 60° (N = 0)', values: { pull: 3, angle: 2, mu: 1 } }
    ],
    controls: [choice('pull', 'Rope tension T', cratePulls.map(p => `${p} N`), 1), choice('angle', 'Rope angle θ', crateAngles.map(a => `${a}°`), 1), choice('mu', 'Kinetic μ_k', crateMus.map(u => number(u)), 1)],
    draw: drawInclineFbd,
    key: 'Orange arrow is tension T; dashed legs show T_x and T_y. Normal force adjusts to keep vertical balance until T_y > 40 N.',
    places: { lesson: ['physics-components'] }
  },
  physFriction: {
    title: 'Test static grip up to μₛN vs kinetic slip',
    prompt: 'Increase the push against a resting box. Predict whether friction equals the push, μ_s N, or μ_k N.',
    presets: [
      { label: 'Gentle push 16 N (static)', values: { mass: 1, surface: 0, push: 16 } },
      { label: 'Hard push 32 N (slips)', values: { mass: 1, surface: 0, push: 32 } },
      { label: 'Zero push (0 N)', values: { mass: 1, surface: 0, push: 0 } }
    ],
    controls: [choice('mass', 'Box mass', fricMasses.map(m => `${m} kg`), 1), choice('surface', 'Surface', fricSurfaces.map(s => s.label)), slider('push', 'Horizontal push (N)', 0, 40, 16, 8)],
    predict: { kind: 'choice', prompt: 'What friction model applies for this push?', options: ['Static friction matches the push (a = 0)', 'Maximum static limit μ_s N even below threshold', 'Kinetic friction μ_k N (box slides and accelerates)'], button: 'Reveal friction curve' },
    draw: drawFriction,
    key: 'Vertical dashed line marks the slip limit μ_s N; friction drops to μ_k N once the box slides.',
    places: { lesson: ['physics-contact'] }
  },
  physCircular: {
    title: 'Trace inward acceleration and string-cut path',
    prompt: 'Inspect the velocity and net force at each position, then cut the string to test whether any outward force exists.',
    presets: [
      { label: 'Rightmost moving up (intact)', values: { speed: 1, radius: 1, pos: 0, cut: 0 } },
      { label: 'Fast tight turn (6 m/s, 1 m)', values: { speed: 2, radius: 0, pos: 1, cut: 0 } },
      { label: 'String cut (straight tangent)', values: { speed: 1, radius: 1, pos: 0, cut: 1 } }
    ],
    controls: [choice('speed', 'Speed v', circSpeeds.map(v => `${v} m/s`), 1), choice('radius', 'Radius r', circRadii.map(r => `${r} m`), 1), choice('pos', 'Position', circPositions.map(p => p.label)), choice('cut', 'String state', ['Intact (circling)', 'Just cut!'])],
    predict: { kind: 'choice', prompt: 'Which way does the net force point right now?', options: ['Inward toward the circle centre', 'Outward centrifugal push away from centre', 'Zero net force — coasts straight along tangent'], button: 'Reveal force & path' },
    draw: drawCircular,
    key: 'Green arrow is tangent velocity v; orange arrow shows net force when present.',
    places: { lesson: ['physics-circular'] }
  },
  physWorkAngle: {
    title: 'Project force onto displacement for signed work',
    prompt: 'Change the angle between force and displacement from 0° to 180°. Observe when work is positive, zero, or negative.',
    presets: [
      { label: 'Forward pull (0°, +W)', values: { force: 1, angle: 0, disp: 1 } },
      { label: 'Tilted 60° (cos 60° = ½)', values: { force: 1, angle: 1, disp: 1 } },
      { label: 'Perpendicular (90°, W = 0)', values: { force: 1, angle: 2, disp: 1 } },
      { label: 'Opposing brake (180°, −W)', values: { force: 1, angle: 4, disp: 1 } }
    ],
    controls: [choice('force', 'Force F', workForces.map(f => `${f} N`), 1), choice('angle', 'Angle θ to Δx', workAngles.map(a => `${a}°`), 1), choice('disp', 'Displacement Δx', workDisps.map(d => `${d} m`), 1)],
    draw: drawWorkAngle,
    key: 'Work W = (F cos θ)Δx depends only on the component parallel to motion.',
    places: { lesson: ['physics-work'] }
  },
  physEnergyBar: {
    title: 'Compare steep vs gentle slides with and without dissipation',
    prompt: 'Switch between the steep chute and gentle curve, turn drag on or off, and move the zero reference height.',
    presets: [
      { label: 'Steep ideal (no drag)', values: { track: 0, h0: 1, drag: 0, ref: 0 } },
      { label: 'Gentle ideal (same speed!)', values: { track: 1, h0: 1, drag: 0, ref: 0 } },
      { label: 'With drag (20 J thermal)', values: { track: 1, h0: 1, drag: 1, ref: 0 } },
      { label: 'Top zero-reference (U_bot < 0)', values: { track: 0, h0: 1, drag: 0, ref: 1 } }
    ],
    controls: [choice('track', 'Slide shape', ['Steep chute', 'Long gentle curve']), choice('h0', 'Vertical drop', energyHeights.map(h => `${h} m`), 1), choice('drag', 'Thermal dissipation', energyDrags.map(d => `${d} J`)), choice('ref', 'Zero U_g level', ['Bottom (y = 0)', 'Top (y = h₀)'])],
    predict: { kind: 'choice', prompt: 'How does bottom speed compare with the steep frictionless chute?', options: ['Same speed (only vertical drop Δh matters without drag)', 'Slower because dissipative work reduces kinetic energy', 'Faster on the steeper chute even with zero drag'], button: 'Reveal energy bars & speed' },
    draw: drawEnergyBar,
    key: 'Total energy stays constant; drag transfers mechanical energy into thermal energy.',
    places: { lesson: ['physics-energy'] }
  },
  physCollision: {
    title: 'Audit momentum and kinetic energy across collisions',
    prompt: 'Compare inelastic latching collisions with elastic bounces. Watch total momentum P vs total kinetic energy K.',
    presets: [
      { label: 'Lesson latch (2@+3, 1@−3)', values: { caseIdx: 0, mode: 0, phase: 1 } },
      { label: 'Dock latch (2@+6, 4@0)', values: { caseIdx: 1, mode: 0, phase: 1 } },
      { label: 'Opposite latch (v_f = 0, K_f = 0)', values: { caseIdx: 2, mode: 0, phase: 1 } },
      { label: 'Elastic bounce (K conserved)', values: { caseIdx: 0, mode: 1, phase: 1 } }
    ],
    controls: [choice('caseIdx', 'Initial carts', colCases.map(c => c.label)), choice('mode', 'Collision type', ['Inelastic latch', 'Elastic bounce']), choice('phase', 'Snapshot', ['Before contact', 'After contact'])],
    predict: { kind: 'choice', prompt: 'Assuming negligible external horizontal impulse, which totals stay conserved?', options: ['Total momentum only (translational K drops)', 'Both total momentum and total kinetic energy', 'Kinetic energy only (momentum cancels)'], button: 'Reveal collision outcome' },
    draw: drawCollision,
    key: 'Signed momentum p = mv adds as a vector; kinetic energy ½mv² is always non-negative.',
    places: { lesson: ['physics-impulse'] }
  },
  physTorqueLever: {
    title: 'Trace line of action, lever arm, and force couples',
    prompt: 'Explore how pulling angle changes the perpendicular arm d_⊥, and contrast parallel pushes with a spinning couple.',
    presets: [
      { label: 'Along wrench (0°, d_⊥ = 0)', values: { mode: 0, r: 1, config: 0 } },
      { label: '30° angle (d_⊥ = r/2)', values: { mode: 0, r: 1, config: 1 } },
      { label: 'Force couple (ΣF = 0, Στ ≠ 0)', values: { mode: 1, r: 1, config: 1 } },
      { label: 'Symmetric lift (ΣF ≠ 0, Στ = 0)', values: { mode: 1, r: 1, config: 0 } }
    ],
    controls: [choice('mode', 'Experiment', ['Single wrench force', 'Force pair']), choice('r', 'Arm offset r', torqueRadii.map(r => `${r} m`), 1), choice('config', 'Angle / Pair layout', ['0° / Both up', '30° / Couple +CCW', '90° / Couple −CW', '180° / Same line opp'])],
    predict: { kind: 'choice', prompt: 'Does the bar start translating its centre, spinning, both, or neither?', options: ['Neither (ΣF = 0 and Στ = 0)', 'Translates only (ΣF ≠ 0, Στ = 0)', 'Spins only (ΣF = 0, Στ ≠ 0)', 'Both translates and spins'], button: 'Reveal ΣF and Στ' },
    draw: drawTorqueLever,
    key: 'Dashed line extends the force line of action; green segment shows perpendicular lever arm d_⊥.',
    places: { lesson: ['physics-moments', 'physics-couple'] }
  },
  physBridgeSupports: {
    title: 'Solve two support reactions and test lift-off limits',
    prompt: 'Using the table’s 6 m board on resting supports at 1 m and 5 m (separate from the 4 m worked example above), slide the added load and spot when a support loses contact.',
    presets: [
      { label: 'Balanced inside (40 N @ 4 m)', values: { load: 1, loadX: 4 } },
      { label: 'Over left support (40 N @ 1 m)', values: { load: 1, loadX: 1 } },
      { label: 'Outboard tip right (100 N @ 6 m)', values: { load: 3, loadX: 6 } },
      { label: 'Outboard tip left (100 N @ 0 m)', values: { load: 3, loadX: 0 } }
    ],
    controls: [choice('load', 'Added load', bridgeLoads.map(w => `${w} N`), 1), slider('loadX', 'Load position x (m)', 0, 6, 4)],
    predict: { kind: 'choice', prompt: 'Can simple resting supports (push up only) hold the board level?', options: ['Feasible: both L ≥ 0 and R ≥ 0', 'Fails at left support (L < 0 — tips clockwise about R)', 'Fails at right support (R < 0 — tips counterclockwise about L)'], button: 'Reveal reactions L and R' },
    draw: drawBridgeSupports,
    key: 'A negative reaction from an equilibrium equation warns that a push-only contact lifts off.',
    places: { lesson: ['physics-supports', 'physics-balance'] }
  },
  physHarmonicOsc: {
    title: 'Test amplitude independence in simple harmonic motion',
    prompt: 'Double the stretch amplitude or step through quarter cycles of a frictionless mass-spring oscillator.',
    presets: [
      { label: 'Release peak 4 cm (t = 0)', values: { amp: 0, mass: 0, k: 0, phase: 0 } },
      { label: 'Equilibrium crossing (t = T/4, max v)', values: { amp: 0, mass: 0, k: 0, phase: 1 } },
      { label: 'Double amplitude 8 cm (same T!)', values: { amp: 1, mass: 0, k: 0, phase: 1 } },
      { label: '4× mass (2× period)', values: { amp: 0, mass: 1, k: 0, phase: 0 } }
    ],
    controls: [choice('amp', 'Amplitude A', oscAmps.map(a => `${a} cm`)), choice('mass', 'Mass m', oscMasses.map(m => `${m} kg`)), choice('k', 'Spring k', oscKs.map(k => `${k} N/m`)), slider('phase', 'Cycle quarter (0..4)', 0, 4, 0)],
    predict: { kind: 'choice', prompt: 'If you double amplitude A (keeping m and k fixed), what happens to period T and top speed?', options: ['Period stays same; top speed doubles & energy quadruples', 'Period doubles along with amplitude', 'Period halves because spring pulls harder'], button: 'Reveal T and v_max' },
    draw: drawHarmonicOsc,
    key: 'Dashed line marks equilibrium x = 0 where force vanishes and speed peaks.',
    places: { lesson: ['physics-repeat-motion', 'physics-spring-motion'] }
  },
  physWaveMedium: {
    title: 'Separate hand-flick amplitude from string wave speed',
    prompt: 'Change tension, string density, flick amplitude, and source frequency. Track the painted ribbon at x = 4 m.',
    presets: [
      { label: 'Base string (4 N, 0.25 kg/m -> 4 m/s)', values: { tension: 0, density: 0, amp: 0, freq: 0, tIdx: 2 } },
      { label: 'Harder flick (6 cm, same 4 m/s!)', values: { tension: 0, density: 0, amp: 1, freq: 0, tIdx: 2 } },
      { label: '4× tension (16 N -> 8 m/s)', values: { tension: 1, density: 0, amp: 0, freq: 0, tIdx: 1 } },
      { label: 'Heavy string (1.0 kg/m -> 2 m/s)', values: { tension: 0, density: 1, amp: 0, freq: 1, tIdx: 2 } }
    ],
    controls: [choice('tension', 'Tension T', waveTensions.map(t => `${t} N`)), choice('density', 'Linear density μ', waveDensities.map(d => `${d} kg/m`)), choice('amp', 'Flick amplitude', waveAmps.map(a => `${a} cm`)), choice('freq', 'Driver frequency', waveFreqs.map(f => `${f} Hz`)), slider('tIdx', 'Clock snapshot', 0, 2, 2)],
    predict: { kind: 'choice', prompt: 'If you flick the same string harder (3× amplitude, same T and μ), what happens to wave speed?', options: ['Faster flick speeds the wave up along the string', 'Speed v = √(T/μ) stays unchanged; only amplitude grows', 'Higher amplitude makes wavelength λ shrink'], button: 'Reveal wave speed & λ' },
    draw: drawWaveMedium,
    key: 'The wave pattern travels horizontally at v = √(T/μ), while the string ribbon at 4 m oscillates strictly up and down.',
    places: { lesson: ['physics-wave-travel'] }
  },
  physSuperposition: {
    title: 'Add asymmetric pulses point by point during overlap',
    prompt: 'Step two counter-propagating pulses through overlap. Watch asymmetric shoulders and the flat-zero energy instant.',
    presets: [
      { label: 'Opposite pulses at flat zero (step 2)', values: { caseIdx: 0, step: 2 } },
      { label: 'Pulses re-emerge intact (step 4)', values: { caseIdx: 0, step: 4 } },
      { label: 'Asymmetric broad + narrow (step 2)', values: { caseIdx: 1, step: 2 } },
      { label: 'Same-sign reinforcement (step 2)', values: { caseIdx: 2, step: 2 } }
    ],
    controls: [choice('caseIdx', 'Pulse pair', supCases.map(c => c.label)), slider('step', 'Overlap step', 0, 4, 2)],
    predict: { kind: 'choice', prompt: 'During and after overlap in a linear medium, how do the pulses combine?', options: ['Pointwise sum y₁(x) + y₂(x) everywhere; pulses pass through unchanged', 'Peaks collide/cancel and pulses vanish or bounce back', 'Displacements average (y₁ + y₂)/2 during overlap'], button: 'Reveal resultant string' },
    draw: drawSuperposition,
    key: 'Green and dashed purple show individual pulses; solid orange reveals their pointwise signed sum.',
    places: { lesson: ['physics-wave-superpose'] }
  },
  physStandingSound: {
    title: 'Explore standing modes, open-vs-fixed ends, and beats',
    prompt: 'Inspect fixed-fixed strings, fixed-open tubes, and two-tone sound beats. Compare a flat t = T/4 crossing with permanent nodes.',
    presets: [
      { label: 'Fixed-fixed n=2 peak (t = 0)', values: { mode: 0, param: 1, snap: 0 } },
      { label: 'Flat crossing (t = T/4, nodes still 0!)', values: { mode: 0, param: 1, snap: 1 } },
      { label: 'Fixed-open pipe n=1 (L = λ/4)', values: { mode: 1, param: 0, snap: 0 } },
      { label: 'Two-tone 4 Hz beats', values: { mode: 2, param: 1, snap: 1 } }
    ],
    controls: [choice('mode', 'Wave system', ['Fixed–fixed string', 'Fixed–open pipe', 'Two-tone sound beats']), choice('param', 'Mode / Beat separation', ['1st / Δf=2 Hz', '2nd / Δf=4 Hz', '3rd / Δf=6 Hz'], 1), slider('snap', 'Time snapshot (0..3)', 0, 3, 0)],
    draw: drawStandingSound,
    key: 'Circles mark permanent nodes; green arrows at t = T/4 prove antinodes still move rapidly through zero.',
    places: { lesson: ['physics-wave-nodes', 'physics-wave-sound'] }
  },
  physChargeField: {
    title: 'Compare Coulomb pairs, vector fields, and test-charge force',
    prompt: 'Toggle the right source charge, double the separation, or remove the test charge to separate E from F = qE.',
    presets: [
      { label: 'Like +/+ at ±1 m (E = 0)', values: { rightSign: 0, dist: 0, testQ: 2 } },
      { label: 'Dipole +/− with −1 μC test', values: { rightSign: 1, dist: 0, testQ: 0 } },
      { label: 'Double separation ±2 m (¼ field!)', values: { rightSign: 1, dist: 1, testQ: 2 } },
      { label: 'No test charge (E still exists!)', values: { rightSign: 1, dist: 0, testQ: 1 } }
    ],
    controls: [choice('rightSign', 'Right source charge', ['+2 μC (like)', '−2 μC (unlike)']), choice('dist', 'Distance d from origin', cfDists.map(d => `${d} m`)), choice('testQ', 'Test charge at origin', cfTests.map(q => `${signed(q)} μC`))],
    draw: drawChargeField,
    key: 'Orange arrow is electric field E_net (independent of q_test); dotted blue arrow is force F = q_test E_net.',
    places: { lesson: ['physics-charge-interactions', 'physics-electric-field'] }
  },
  physPotentialCap: {
    title: 'Contrast scalar V vs vector E and isolated vs connected capacitors',
    prompt: 'Switch between midpoint E/V cancellation and capacitor plate separation while connected or isolated.',
    presets: [
      { label: 'Like ++ midpoint (E=0, V≠0)', values: { mode: 0, option: 0, param: 0 } },
      { label: 'Opposite +− midpoint (V=0, E≠0)', values: { mode: 0, option: 1, param: 0 } },
      { label: 'Capacitor connected (ΔV fixed 6 V)', values: { mode: 1, option: 0, param: 1 } },
      { label: 'Capacitor isolated (Q fixed 24 μC)', values: { mode: 1, option: 1, param: 1 } }
    ],
    controls: [choice('mode', 'System', ['Point charges (V vs E)', 'Parallel capacitor (d₀ vs 2d₀)']), choice('option', 'Condition', ['Like ++ / Battery connected', 'Opposite +− / Disconnected']), choice('param', 'Spacing', ['Base (1 m / d₀)', 'Doubled (2 m / 2d₀)'])],
    draw: drawPotentialCap,
    key: 'Scalar V adds signed numbers while vector E adds directional arrows; disconnecting fixes Q while a battery fixes ΔV.',
    places: { lesson: ['physics-electric-potential', 'physics-capacitance'] }
  },
  physCircuitSwitch: {
    title: 'Trace switch state, parallel sharing, and Kirchhoff residuals',
    prompt: 'Open or close the parallel branch and vary series resistance. Predict total source current and upstream vs downstream equality.',
    presets: [
      { label: 'Open switch (R_s=2Ω -> I=1.5A)', values: { closed: 0, series: 1, right: 0 } },
      { label: 'Closed 3Ω parallel (I rises to 3A!)', values: { closed: 1, series: 1, right: 0 } },
      { label: 'Ideal wire R_s=0 (V_A stays 12V!)', values: { closed: 1, series: 0, right: 0 } }
    ],
    controls: [choice('closed', 'Right branch switch', ['Open', 'Closed']), choice('series', 'Common R_s', circSeries.map(r => `${r} Ω`), 1), choice('right', 'Switched branch R₂', circRight.map(r => `${r} Ω`))],
    predict: { kind: 'choice', prompt: 'How does source current behave in this switch setting?', options: ['Same as open baseline (only 6 Ω branch carries current)', 'Larger total current (parallel branch lowers equivalent R)', 'Drops downstream after R_s because resistors consume charge'], button: 'Reveal currents & node V_A' },
    draw: drawCircuitSwitch,
    key: '12 V source fixes terminal voltage rather than current; steady current in any single path is equal upstream and downstream.',
    places: { lesson: ['physics-current-voltage', 'physics-resistor-network', 'physics-kirchhoff'] }
  },
  physRcDecay: {
    title: 'Step RC charging and discharging across time constants',
    prompt: 'Adjust R and C to shift τ = RC and step across 0τ to 5τ. Verify continuity of capacitor voltage at t = 0.',
    presets: [
      { label: 'Switch closes (t = 0, V_C = 0)', values: { mode: 0, r: 0, c: 1, tIdx: 0 } },
      { label: 'One time constant (t = τ, ~63%)', values: { mode: 0, r: 0, c: 1, tIdx: 2 } },
      { label: 'Essentially full (t = 5τ)', values: { mode: 0, r: 0, c: 1, tIdx: 5 } },
      { label: 'Discharge at t = τ (~37%)', values: { mode: 1, r: 1, c: 0, tIdx: 2 } }
    ],
    controls: [choice('mode', 'Mode', ['Charging (0 -> 10 V)', 'Discharging (10 -> 0 V)']), choice('r', 'Resistance R', rcResistors.map(r => `${r} kΩ`)), choice('c', 'Capacitance C', rcCaps.map(c => `${c} μF`), 1), slider('tIdx', 'Time step (0..5)', 0, 5, 2)],
    draw: drawRcDecay,
    key: 'Curve plots V_C(t) toward 10 V or 0 V with characteristic time τ = RC.',
    places: { lesson: ['physics-capacitor-time'] }
  },
  physMagForcePath: {
    title: 'Trace Lorentz force, charge sign, and constant-speed circles',
    prompt: 'Flip charge sign, tilt v relative to B, or double B. Observe perpendicular force F = q(v × B) doing zero work.',
    presets: [
      { label: 'Negative charge ⊥ B (bends down)', values: { charge: 1, angle: 2, b: 1, speed: 1 } },
      { label: 'Positive charge ⊥ B (bends up)', values: { charge: 0, angle: 2, b: 1, speed: 1 } },
      { label: '30° tilt -> helical motion', values: { charge: 0, angle: 1, b: 1, speed: 1 } },
      { label: '0° parallel -> zero force!', values: { charge: 0, angle: 0, b: 1, speed: 1 } }
    ],
    controls: [choice('charge', 'Particle charge', ['+2 μC', '−2 μC'], 1), choice('angle', 'Angle between v and B', magAngles.map(a => `${a}°`), 2), choice('b', 'Field B', magFields.map(b => `${number(b)} T`), 1), choice('speed', 'Speed v', magSpeeds.map(v => `${v} m/s`), 1)],
    draw: drawMagForcePath,
    key: 'Green arrow is velocity; orange arrow is magnetic force F ⊥ v (zero work, constant speed).',
    places: { lesson: ['physics-magnetic-force', 'physics-magnetic-paths'] }
  },
  physFaradayLenz: {
    title: 'Measure flux through the normal and Lenz opposing change',
    prompt: 'Change whether outward B rises, holds steady, or falls, and tilt the coil normal θ relative to B. Predict the induced current.',
    presets: [
      { label: 'Rising B, θ=0° (CW opposes rise)', values: { rate: 0, angle: 0, turns: 1 } },
      { label: 'Steady large B (ε = 0 V!)', values: { rate: 1, angle: 0, turns: 1 } },
      { label: 'Falling B (CCW reinforces drop)', values: { rate: 2, angle: 0, turns: 1 } },
      { label: 'B in coil plane (θ=90° -> Φ = 0)', values: { rate: 0, angle: 2, turns: 1 } }
    ],
    controls: [choice('rate', 'Outward magnetic field', ['Rising (0.2 -> 0.7 T)', 'Steady (0.7 -> 0.7 T)', 'Falling (0.7 -> 0.2 T)']), choice('angle', 'Angle θ from normal n̂', faradayAngles.map(a => `${a}°`)), choice('turns', 'Coil turns N', faradayTurns.map(n => `${n} turns`), 1)],
    predict: { kind: 'choice', prompt: 'Which way does the induced current (and its own field) act?', options: ['Clockwise — induced B into page opposes rising outward flux', 'Zero induced emf/current — flux is constant or θ = 90° in plane', 'Counterclockwise — induced B out of page opposes falling outward flux'], button: 'Reveal flux & emf' },
    draw: drawFaradayLenz,
    key: 'Angle θ is measured strictly from normal n̂ (green); Lenz opposes the change ΔΦ/Δt.',
    places: { lesson: ['physics-magnetic-flux', 'physics-faraday-lenz'] }
  },
  physTransformerEm: {
    title: 'Audit transformer AC/DC transfer and vacuum EM wave speed',
    prompt: 'Contrast AC step-up power conservation against steady DC failure, or vary radio frequency at fixed vacuum speed c.',
    presets: [
      { label: 'AC step-up 4× (line loss ÷ 16)', values: { system: 0, scale: 2, amp: 0 } },
      { label: 'Steady DC input (V_s = 0 V!)', values: { system: 1, scale: 2, amp: 0 } },
      { label: '100 MHz vacuum wave (λ = 3 m)', values: { system: 2, scale: 0, amp: 0 } },
      { label: '400 MHz wave (same speed c!)', values: { system: 2, scale: 2, amp: 1 } }
    ],
    controls: [choice('system', 'System', ['Transformer (AC source)', 'Transformer (steady DC trap)', 'Vacuum EM wave']), choice('scale', 'Turns ratio / Frequency', ['1× / 100 MHz', '2× / 200 MHz', '4× / 400 MHz']), choice('amp', 'Line R / Peak E₀', ['3 Ω / 3 V/m', '6 Ω / 6 V/m'])],
    draw: drawTransformerEm,
    key: 'Transformers require changing flux (AC); vacuum EM waves share speed c = fλ with |E| = c|B|.',
    places: { lesson: ['physics-generator-transformer', 'physics-electromagnetic-waves'] }
  },
  physRollingWheel: {
    title: 'Compare the top, centre and contact point of a wheel',
    prompt: 'A wheel with its centre moving at 6 m/s spins at 20, 10 or 30 rad/s. Find which point is at rest, and which wheel skids.',
    presets: [{ label: 'Rolling (20 rad/s)', values: { spin: 0 } }, { label: 'Skidding (10 rad/s)', values: { spin: 1 } }, { label: 'Spinning too fast (30 rad/s)', values: { spin: 2 } }],
    controls: [choice('spin', 'Spin rate', wheelSpins.map(w => `${w} rad/s`))],
    draw: drawRollingWheel,
    key: 'Without slipping, the contact point is at rest and the top moves at twice the centre’s speed.',
    places: { lesson: ['physics-rotation'] }
  },
  physRodAxis: {
    title: 'Move the axis along a rod and watch I change',
    prompt: 'The same 3.6 N·m torque acts on a rod about axes at different distances from its centre. Compare the angular accelerations.',
    presets: [{ label: 'Through the centre', values: { offset: 0 } }, { label: 'Through one end', values: { offset: 4 } }],
    controls: [choice('offset', 'Axis position', rodOffsets.map(d => `${number(d)} m from centre`))],
    draw: drawRodAxis,
    key: 'I = ML²/12 + Md²: the axis is part of the question.',
    places: { lesson: ['physics-inertia'] }
  },
  physSkaterSpin: {
    title: 'Pull in the arms: angular momentum fixed, spin rate not',
    prompt: 'A skater spins at 2 rad/s with I = 4.0 kg·m². Move her arms in and compare ω, L and the kinetic energy.',
    presets: [{ label: 'Arms out', values: { arms: 0 } }, { label: 'Arms in', values: { arms: 2 } }],
    controls: [choice('arms', 'Arm position', ['Arms out (I = 4.0)', 'Half in (I = 2.5)', 'Arms in (I = 1.6)'])],
    draw: drawSkater,
    key: 'With no external torque L = Iω stays constant, so ω rises as I falls.',
    places: { lesson: ['physics-angular-momentum'] }
  },
  physTensorSpin: {
    title: 'Spin a body about different axes and compare L with ω',
    prompt: 'A body has I = [[8, −2, 0], [−2, 8, 0], [0, 0, 4]] kg·m². Choose a spin direction and see whether L points along ω.',
    presets: [{ label: 'Off a principal axis', values: { spin: 0 } }, { label: 'Along a principal axis (1, 1, 0)', values: { spin: 1 } }],
    controls: [choice('spin', 'Spin ω (rad/s)', ['(1, 0, 0)', '(1, 1, 0)', '(0, 0, 1)', '(1, 1, 1)'])],
    draw: drawTensorSpin,
    key: 'L = Iω is parallel to ω only along an eigenvector of I, a principal axis.',
    places: { lesson: ['physics-spin-axes'] }
  },
  physSpringPeriod: springFigure,
  physDampingRegimes: {
    title: 'Compare four dampers on the same spring',
    prompt: 'A 2 kg mass on a 50 N/m spring is displaced by 1 m and let go with damping c = 4, 10, 20 or 50 kg/s. Find the damper that settles fastest.',
    predict: { kind: 'choice', explore: true, prompt: 'Which stays within 1 cm first?', options: damperValues.map(c => c + ' kg/s'), button: 'Compare returns' },
    controls: [choice('c', 'Damping c', damperValues.map(c => `${c} kg/s`))],
    draw: drawDamper, afterProse: true,
    key: 'The dot marks the last entry into the band. Each root is divided by ω₀ = 5 rad/s on the plot. A dot inside a ring marks a double root.',
    places: { lesson: ['physics-damped-motion'], parts: ['physics-damped-motion'] }
  },
  physResonanceCurve: {
    title: 'Slide the drive frequency across the resonance peak',
    prompt: 'A 1 N force drives a lightly damped spring with natural frequency 10 rad/s. Choose the drive frequency and read the steady amplitude and phase lag.',
    presets: [{ label: 'Below resonance (5)', values: { drive: 0 } }, { label: 'At resonance (10)', values: { drive: 2 } }, { label: 'Above resonance (15)', values: { drive: 3 } }],
    controls: [choice('drive', 'Drive frequency', driveFrequencies.map(w => `${w} rad/s`), 2)],
    draw: drawDrive,
    key: 'The steady vibration is at the driver’s frequency; the amplitude peaks near the natural frequency, with a 90° lag there.',
    places: { lesson: ['physics-driven-resonance'] }
  },
  physPendulumPeriod: {
    title: 'Release a pendulum from larger and larger angles',
    prompt: 'A 1.0 m pendulum is released from rest at 10°, 60°, 120° or 170°. Compare its period with the small-angle formula and with the first correction.',
    presets: [{ label: 'Small swing (10°)', values: { start: 0 } }, { label: 'Wide swing (120°)', values: { start: 2 } }],
    controls: [choice('start', 'Release angle', pendulumStarts.map(d => `${d}°`))],
    draw: drawPendulum,
    key: 'Larger swings take longer. The period is amplitude-independent only for a linear restoring force.',
    places: { lesson: ['physics-pendulum-limits'] }
  },
  physTwoMasses: {
    title: 'Pull one coupled block and see both modes at work',
    prompt: 'Two 1 kg blocks sit on 100 N/m wall springs and are joined by a coupling spring. Choose the coupling and the pull. Find which pull leaves a single frequency.',
    presets: [{ label: 'Weak coupling, one block pulled', values: { coupling: 0, pattern: 0 } }, { label: 'Strong coupling, one block pulled', values: { coupling: 2, pattern: 0 } }, { label: 'Both pulled the same way', values: { coupling: 2, pattern: 1 } }],
    controls: [choice('coupling', 'Coupling spring', couplingValues.map(c => `${c} N/m`)), choice('pattern', 'Starting pull', pullPatterns)],
    draw: drawTwoMasses,
    key: 'Green is the left block and purple the right. A pull along one mode shape leaves a single frequency.',
    places: { lesson: ['physics-two-masses'] }
  },
  physModeProjection: {
    title: 'Project a start onto the modes with and without the masses',
    prompt: 'Blocks of 1 kg and 2 kg have modes (1, 1) and (2, −1). Project the start with each dot product and see whether the pieces rebuild it.',
    presets: [{ label: 'Plain dot product', values: { method: 0, start: 0 } }, { label: 'Mass-weighted dot product', values: { method: 1, start: 0 } }],
    controls: [choice('method', 'Projection', projectionMethods), choice('start', 'Start', projectionStarts)],
    draw: drawProjection,
    key: 'The kinetic energy ½ vᵀM v defines the dot product for which the modes are perpendicular.',
    places: { lesson: ['physics-mode-expansion'] }
  },
  physMoleculeModes: {
    title: 'Look at the three modes of a three-atom molecule',
    prompt: 'End atoms are 2 kg, the middle atom 1 kg, springs 50 N/m. Step through the modes and find the one that is not a vibration.',
    presets: [{ label: 'Symmetric stretch', values: { mode: 0 } }, { label: 'Asymmetric stretch', values: { mode: 1 } }, { label: 'Translation', values: { mode: 2 } }],
    controls: [choice('mode', 'Mode', moleculeModes.map(m => m.name))],
    draw: drawMolecule,
    key: 'Arrows show each atom’s displacement in the mode. A mode that stretches no spring has zero frequency.',
    places: { lesson: ['physics-molecule-modes'] }
  },
  physChainModes: {
    title: 'Compare a chain of masses with a string',
    prompt: 'For k/m = 100 s⁻², compare the chain’s mode frequency with the string value for the lowest, middle and highest modes of chains of 5, 20 and 50 masses.',
    presets: [{ label: '5 masses, highest mode', values: { size: 0, pick: 2 } }, { label: '50 masses, lowest mode', values: { size: 2, pick: 0 } }, { label: '50 masses, highest mode', values: { size: 2, pick: 2 } }],
    controls: [choice('size', 'Number of masses', chainSizes.map(n => `${n}`)), choice('pick', 'Mode', chainPicks)],
    draw: drawChain,
    key: 'The low modes follow the string line. The chain has a ceiling at 2√(k/m) that a string does not have.',
    places: { lesson: ['physics-chain-limit'] }
  },
  physStringSplit: {
    title: 'Release a bump and compare two starting velocities',
    prompt: 'A 10 mm bump sits on a string with c = 20 m/s. Release it from rest, or start it already moving, and step through time.',
    presets: [{ label: 'From rest, later', values: { time: 3, start: 0 } }, { label: 'Moving right, later', values: { time: 3, start: 1 } }, { label: 'At the start', values: { time: 0, start: 0 } }],
    controls: [choice('time', 'Time', splitTimes.map(t => `${number(t * 1000)} ms`)), choice('start', 'Starting velocity', splitStarts)],
    draw: drawSplit,
    key: 'From rest the bump splits into two halves. With the matching velocity it travels one way, whole.',
    places: { lesson: ['physics-string-equation'] }
  },
  physJunction: {
    title: 'Change the second string and watch the echo flip',
    prompt: 'A 10 mm pulse arrives from a 0.2 kg/m string at a knot. Choose the second string and predict the sign of the echo.',
    presets: [{ label: 'Much lighter', values: { density: 0 } }, { label: 'Identical', values: { density: 1 } }, { label: 'Much heavier', values: { density: 3 } }],
    controls: [choice('density', 'Second string', junctionDensities.map(m => `${number(m)} kg/m`))],
    draw: drawJunction,
    key: 'r = (c₂ − c₁)/(c₂ + c₁) and t = 2c₂/(c₁ + c₂). Heights are not energies.',
    places: { lesson: ['physics-reflect-transmit'] }
  },
  physPluck: {
    title: 'Build a plucked string from its modes',
    prompt: 'Choose where the string is plucked and how many modes to add. Find which modes never appear.',
    presets: [{ label: 'One fifth, one mode', values: { point: 2, terms: 0 } }, { label: 'One fifth, ten modes', values: { point: 2, terms: 2 } }, { label: 'Middle, forty modes', values: { point: 0, terms: 3 } }],
    controls: [choice('point', 'Pluck point', pluckPointNames), choice('terms', 'Number of modes', pluckTerms.map(n => `${n}`))],
    draw: drawPluck,
    key: 'The corner is the hardest part to build: it needs the short waves.',
    places: { lesson: ['physics-string-fourier'] }
  },
  physWaveGroup: {
    title: 'Follow a group of waves and one of its crests',
    prompt: 'Two deep-water waves of 95 m and 105 m add. Step through time and compare the envelope with a crest.',
    presets: [{ label: 'Start', values: { time: 0 } }, { label: 'After 20 s', values: { time: 2 } }],
    controls: [choice('time', 'Time', groupTimes.map(t => `${t} s`))],
    draw: drawGroup,
    key: 'The group moves at dω/dk, half the crest speed on deep water.',
    places: { lesson: ['physics-dispersion'] }
  }
}
