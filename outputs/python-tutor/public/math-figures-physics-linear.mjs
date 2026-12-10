// Interactive figures for Mathematics for Physics, tranche M2 (vectors, frames, rotations, orthogonalisation,
// elimination, the spectral theorem and the inertia tensor). Each model is a pure exported function so the tests can
// check it against an independent calculation; each draw turns the model into SVG and a text equivalent.
import { number, pair, line, label, svg, arrow } from './figure-kit.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const clean = n => Math.abs(n) < 5e-10 ? 0 : n
const num = n => number(clean(n))
const rad = degrees => degrees * Math.PI / 180

function frame2d(extent, size) {
  const c = size / 2, unit = (size / 2 - 16) / extent
  const to = ([x, y]) => [c + x * unit, c - y * unit]
  let body = ''
  for (let n = -extent; n <= extent; n++) {
    const [gx] = to([n, 0]), [, gy] = to([0, n])
    body += line(gx, 14, gx, size - 14, n ? 'study-grid' : 'study-axis') + line(14, gy, size - 14, gy, n ? 'study-grid' : 'study-axis')
  }
  return { to, body: body + label(size - 8, c - 5, 'x', 'end') + label(c + 6, 12, 'y', 'start') }
}
const polygon = (points, cls) => '<polygon class="' + cls + '" points="' + points.map(p => p.map(v => Number(v.toFixed(2))).join(',')).join(' ') + '"/>'
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1]
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const matvec = (m, v) => m.map(row => dot3(row, v))
const matmul = (a, b) => a.map(row => [0, 1, 2].map(j => row.reduce((sum, x, k) => sum + x * b[k][j], 0)))

// ---------- Dot and cross product of two vectors in a plane --------------------------------------
export function crossTrace(angle, lengthB, lengthA = 3) {
  const t = rad(angle), a = [lengthA, 0], b = [lengthB * Math.cos(t), lengthB * Math.sin(t)]
  const dot = dot2(a, b), area = Math.abs(a[0] * b[1] - a[1] * b[0])
  return { a, b, dot, area, projection: dot / lengthA, lengthA, lengthB }
}
function crossAreaFigure(s) {
  const t = crossTrace(s.angle, s.lengthB), { to, body } = frame2d(6, 260), o = to([0, 0])
  const foot = to([t.projection, 0]), tip = to(t.b)
  const sum = [t.a[0] + t.b[0], t.a[1] + t.b[1]]
  const plot = svg(260, 260, 'The vector a of length 3 along x, and b of length ' + number(s.lengthB) + ' at ' + number(s.angle) + ' degrees, with the parallelogram they span and the projection of b on a',
    body + polygon([o, to(t.a), to(sum), tip], 'study-area') + line(tip[0], tip[1], foot[0], foot[1], 'study-grid') +
    arrow(o, to(t.a), 'study-first') + arrow(o, tip, 'study-second') + arrow(o, foot, 'study-scaled'))
  const sin2 = t.area * t.area, cos2 = t.dot * t.dot
  return {
    plot,
    result: 'a·b = |a||b| cos θ = ' + num(t.dot) + ', so b has component ' + num(t.projection) + ' along a. |a × b| = |a||b| sin θ = ' + num(t.area) + ', the area of the parallelogram. ' +
      'Check: (a·b)² + |a × b|² = ' + num(cos2) + ' + ' + num(sin2) + ' = ' + num(cos2 + sin2) + ' = |a|²|b|² = ' + num(9 * s.lengthB * s.lengthB) + '.' +
      (t.area < 1e-9 ? ' The vectors are parallel, so the cross product is the zero vector.' : t.dot < -1e-9 ? ' The dot product is negative: the arrows lean apart.' : Math.abs(t.dot) < 1e-9 ? ' The dot product is 0: the vectors are perpendicular and the area is as large as it can be.' : ''),
    detail: '<p class="small">The shaded parallelogram has area |a × b|, which points out of the page. The dotted arrow is the projection of b on a, of signed length a·b / |a|.</p>'
  }
}

// ---------- Coordinates in a turned orthonormal frame or in a slanted one -------------------------
export function frameTrace(angle, slanted, v = [4, 3]) {
  const t = rad(angle)
  const e1 = [Math.cos(t), Math.sin(t)]
  const e2 = slanted ? [Math.cos(t + Math.PI / 4), Math.sin(t + Math.PI / 4)] : [-Math.sin(t), Math.cos(t)]
  const c = [dot2(e1, v), dot2(e2, v)]
  const rebuilt = [c[0] * e1[0] + c[1] * e2[0], c[0] * e1[1] + c[1] * e2[1]]
  const det = e1[0] * e2[1] - e1[1] * e2[0]
  const exact = [(v[0] * e2[1] - v[1] * e2[0]) / det, (e1[0] * v[1] - e1[1] * v[0]) / det]
  return { v, e1, e2, c, rebuilt, exact, error: Math.hypot(rebuilt[0] - v[0], rebuilt[1] - v[1]) }
}
function frameCoordsFigure(s) {
  const t = frameTrace(s.angle, s.kind === 1), { to, body } = frame2d(6, 260), o = to([0, 0])
  const plot = svg(260, 260, (s.kind === 1 ? 'A slanted frame' : 'An orthonormal frame') + ' turned by ' + number(s.angle) + ' degrees, with the vector v = (4, 3) and the vector rebuilt from the dot-product coordinates',
    body + arrow(o, to(t.rebuilt), 'study-scaled') + arrow(o, to([t.e1[0] * 5, t.e1[1] * 5]), 'study-first') + arrow(o, to([t.e2[0] * 5, t.e2[1] * 5]), 'study-second') + arrow(o, to(t.v), 'study-vector'))
  const same = t.error < 1e-9
  return {
    plot,
    result: 'The frame vectors are e₁ = ' + pair(t.e1) + ' and e₂ = ' + pair(t.e2) + '. The recipe c = e·v gives c = ' + pair(t.c) + ', which rebuilds ' + pair(t.rebuilt) + (same ? ', equal to v = (4, 3).' : ', not v = (4, 3): it misses by ' + num(t.error) + '.') +
      ' c₁² + c₂² = ' + num(t.c[0] ** 2 + t.c[1] ** 2) + (same ? ' = |v|² = 25.' : ', while |v|² = 25.') + (same ? '' : ' The true coordinates of v in this slanted frame are ' + pair(t.exact) + ', and finding them needs a 2 × 2 system.'),
    detail: '<p class="small">Solid arrows: the frame (long), v (heavy) and the vector rebuilt from c₁e₁ + c₂e₂ (dotted). They coincide only when the frame is orthonormal.</p>'
  }
}

// ---------- Two rotations in both orders -----------------------------------------------------------
export function rotationMatrix(axis, degrees) {
  const t = rad(degrees), c = Math.cos(t), s = Math.sin(t)
  return axis === 0 ? [[1, 0, 0], [0, c, -s], [0, s, c]] : axis === 1 ? [[c, 0, s], [0, 1, 0], [-s, 0, c]] : [[c, -s, 0], [s, c, 0], [0, 0, 1]]
}
export function rotationOrder(axisA, angleA, axisB, angleB) {
  const a = rotationMatrix(axisA, angleA), b = rotationMatrix(axisB, angleB)
  const aThenB = matmul(b, a), bThenA = matmul(a, b)
  let difference = 0
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) difference = Math.max(difference, Math.abs(aThenB[i][j] - bThenA[i][j]))
  return { aThenB, bThenA, difference }
}
const oblique = ([x, y, z]) => [y - 0.45 * x, z - 0.35 * x]
function rotationPanel(m, title) {
  const size = 170, c = size / 2, unit = 56
  const to = p => { const [u, w] = oblique(p); return [c + u * unit, c + 12 - w * unit] }
  const o = to([0, 0, 0]), column = j => [m[0][j], m[1][j], m[2][j]]
  let body = ''
  for (const [j, cls, name] of [[0, 'study-first', 'x'], [1, 'study-second', 'y'], [2, 'study-vector', 'z']]) {
    const tip = to(column(j))
    body += arrow(o, tip, cls) + label(tip[0] + (tip[0] >= o[0] ? 6 : -6), tip[1] - 4, name + '′', tip[0] >= o[0] ? 'start' : 'end')
  }
  return { body: body + label(c, 14, title, 'middle', 'study-tick'), size }
}
function rotationOrderFigure(s) {
  const t = rotationOrder(s.first, s.angleA, s.second, s.angleB)
  const left = rotationPanel(t.aThenB, 'first, then second'), right = rotationPanel(t.bThenA, 'second, then first')
  const names = ['x', 'y', 'z']
  const plot = svg(350, 170, 'The turned unit arrows after a rotation of ' + number(s.angleA) + ' degrees about ' + names[s.first] + ' and ' + number(s.angleB) + ' degrees about ' + names[s.second] + ', in both orders',
    left.body + '<g transform="translate(180 0)">' + right.body + '</g>')
  const fmt = m => '[' + m.map(row => '[' + row.map(num).join(', ') + ']').join(', ') + ']'
  return {
    plot,
    result: 'Rotating ' + number(s.angleA) + '° about ' + names[s.first] + ' and then ' + number(s.angleB) + '° about ' + names[s.second] + ' gives ' + fmt(t.aThenB) + '. The other order gives ' + fmt(t.bThenA) + '. ' +
      (t.difference < 1e-9 ? 'The two matrices are equal: these two rotations commute.' : 'The largest entry that differs does so by ' + num(t.difference) + ', so the order matters.'),
    detail: '<p class="small">Each panel shows where the three unit arrows land, in an oblique view with x pointing toward you. Columns of the matrix are the arrows x′, y′ and z′.</p>'
  }
}

// ---------- One Gram–Schmidt step in the plane -----------------------------------------------------
export function gramStep(angle, length2, length1 = 3) {
  const t = rad(angle), v1 = [length1, 0], v2 = [length2 * Math.cos(t), length2 * Math.sin(t)]
  const q1 = [1, 0], c = dot2(q1, v2), u2 = [v2[0] - c * q1[0], v2[1] - c * q1[1]]
  const r22 = Math.hypot(u2[0], u2[1])
  return { v1, v2, q1, c, u2, r22, q2: r22 > 1e-9 ? [u2[0] / r22, u2[1] / r22] : null, area: length1 * r22 }
}
function gramFigure(s) {
  const t = gramStep(s.angle, s.length2), { to, body } = frame2d(4, 260), o = to([0, 0])
  const foot = to([t.c, 0]), tip = to(t.v2)
  const plot = svg(260, 260, 'The vector v₂ of length ' + number(s.length2) + ' at ' + number(s.angle) + ' degrees from v₁, with its component along q₁ removed and the leftover u₂',
    body + arrow(o, to(t.v1), 'study-first') + arrow(o, tip, 'study-second') + arrow(o, foot, 'study-scaled') + arrow(foot, tip, 'study-vector'))
  const tiny = t.r22 < 0.35
  return {
    plot,
    result: 'q₁ = (1, 0). The part of v₂ along q₁ is q₁·v₂ = ' + num(t.c) + ', so the leftover is u₂ = ' + pair(t.u2) + ', of length R₂₂ = |v₂| sin θ = ' + num(t.r22) + '. ' +
      (t.q2 ? 'Then q₂ = ' + pair(t.q2) + '. ' : 'The leftover is 0, so v₂ is parallel to v₁ and adds no direction. ') +
      'The box on v₁ and v₂ has area |v₁| R₂₂ = ' + num(t.area) + '.' + (tiny && t.q2 ? ' The leftover is short compared with v₂: the vectors are nearly dependent, and rounding error in u₂ is then a large fraction of it.' : ''),
    detail: '<p class="small">Dotted arrow: the projection of v₂ on q₁. Heavy arrow: the leftover u₂, perpendicular to q₁. Dividing it by its length gives q₂.</p>'
  }
}

// ---------- Three cables and the box they span ------------------------------------------------------
export function cableTrace(lean, load = [0, 0, 12]) {
  const d1 = [1, 0, 2], d2 = [0, 1, 2], d3 = [lean, lean, 2]
  const det = dot3(d1, cross3(d2, d3))
  let coefficients = null, tensions = null
  if (Math.abs(det) > 1e-9) {
    // The direction vectors are not unit vectors: cable i pulls with the force c_i d_i, so its tension is c_i |d_i|.
    coefficients = [dot3(load, cross3(d2, d3)) / det, dot3(d1, cross3(load, d3)) / det, dot3(d1, cross3(d2, load)) / det]
    tensions = coefficients.map((c, i) => c * Math.hypot(...[d1, d2, d3][i]))
  }
  return { d1, d2, d3, det, rank: Math.abs(det) > 1e-9 ? 3 : 2, coefficients, tensions, load }
}
function cableFigure(s) {
  const t = cableTrace(s.lean), size = 280, to = p => { const [u, w] = oblique(p); return [size / 2 + u * 52, size / 2 + 40 - w * 38] }
  const o = to([0, 0, 0])
  const corners = []
  for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1])
    corners.push({ key: [a, b, c], p: to([0, 1, 2].map(i => a * t.d1[i] + b * t.d2[i] + c * t.d3[i])) })
  let body = ''
  for (const p of corners) for (const q of corners) {
    const diff = p.key.map((v, i) => Math.abs(v - q.key[i])).reduce((x, y) => x + y, 0)
    if (diff === 1 && p.key.join('') < q.key.join('')) body += line(p.p[0], p.p[1], q.p[0], q.p[1], 'study-grid')
  }
  body += arrow(o, to(t.d1), 'study-first') + arrow(o, to(t.d2), 'study-second') + arrow(o, to(t.d3), 'study-vector')
  body += label(to(t.d1)[0], to(t.d1)[1] - 6, 'd₁') + label(to(t.d2)[0], to(t.d2)[1] - 6, 'd₂') + label(to(t.d3)[0], to(t.d3)[1] - 6, 'd₃')
  const plot = svg(size, size, 'The cable directions d₁ = (1, 0, 2), d₂ = (0, 1, 2) and d₃ = (' + number(s.lean) + ', ' + number(s.lean) + ', 2) with the box they span', body)
  return {
    plot,
    result: 'd₃ = (' + number(s.lean) + ', ' + number(s.lean) + ', 2). The determinant, the volume of the box, is a·(b × c) = ' + num(t.det) + ', so the rank is ' + t.rank + '. ' +
      (t.tensions ? 'For the load (0, 0, 12) the coefficients c in c₁d₁ + c₂d₂ + c₃d₃ are ' + t.coefficients.map(num).join(', ') + ', so the cable tensions c|d| are ' + t.tensions.map(num).join(', ') + (t.tensions.some(v => v < -1e-9) ? '. A negative tension means that cable would have to push, so a real cable cannot do it.' : '.') : 'The three cables lie in one plane, so no tensions balance the out-of-plane load (0, 0, 12). A load in that plane would have a whole family of solutions.'),
    detail: '<p class="small">The slider leans the third cable. At d₃ = (0.5, 0.5, 2) it equals the average of d₁ and d₂, the box is flat, and elimination ends with a zero pivot. At d₃ = (−1, −1, 2) the symmetric tripod has volume 6.</p>'
  }
}

// ---------- A symmetric 2 × 2 matrix: its quadratic form and principal axes -------------------------
export function symmetricTrace(a, b, d, phi) {
  const mean = (a + d) / 2, radius = Math.hypot((a - d) / 2, b)
  const lambdaMax = mean + radius, lambdaMin = mean - radius
  const axisMax = 0.5 * Math.atan2(2 * b, a - d)
  const t = rad(phi), u = [Math.cos(t), Math.sin(t)], au = [a * u[0] + b * u[1], b * u[0] + d * u[1]]
  const stretch = Math.hypot(au[0], au[1])
  const cosine = stretch < 1e-9 ? 1 : (u[0] * au[0] + u[1] * au[1]) / stretch
  const angleBetween = Math.acos(Math.max(-1, Math.min(1, cosine))) * 180 / Math.PI
  return { lambdaMax, lambdaMin, axisMax, axisMaxDegrees: axisMax * 180 / Math.PI, u, au, angleBetween, definite: lambdaMin > 1e-9 }
}
function symmetricFigure(s) {
  const t = symmetricTrace(s.a, s.b, s.d, s.phi), { to, body } = frame2d(3, 260), o = to([0, 0])
  const points = []
  let curve = ''
  for (let k = 0; k <= 120; k++) {
    const w = k / 120 * 2 * Math.PI, c = Math.cos(w), sn = Math.sin(w), q = s.a * c * c + 2 * s.b * c * sn + s.d * sn * sn
    if (q > 0.12) points.push(to([c / Math.sqrt(q), sn / Math.sqrt(q)]))
    else if (points.length) { curve += '<polyline class="study-curve" points="' + points.map(p => p.map(v => Number(v.toFixed(2))).join(',')).join(' ') + '"/>'; points.length = 0 }
  }
  if (points.length) curve += '<polyline class="study-curve" points="' + points.map(p => p.map(v => Number(v.toFixed(2))).join(',')).join(' ') + '"/>'
  const ax = [Math.cos(t.axisMax) * 2.8, Math.sin(t.axisMax) * 2.8], ay = [-ax[1], ax[0]]
  const axes = line(to([-ax[0], -ax[1]])[0], to([-ax[0], -ax[1]])[1], to(ax)[0], to(ax)[1], 'study-now') + line(to([-ay[0], -ay[1]])[0], to([-ay[0], -ay[1]])[1], to(ay)[0], to(ay)[1], 'study-now')
  const scale = 1 / Math.max(1, Math.hypot(...t.au) / 2.6)
  const plot = svg(260, 260, 'The curve vᵀAv = 1 for A = [[' + number(s.a) + ', ' + number(s.b) + '], [' + number(s.b) + ', ' + number(s.d) + ']], its principal axes, a unit vector u at ' + number(s.phi) + ' degrees and the image Au',
    body + curve + axes + arrow(o, to(t.u), 'study-first') + arrow(o, to([t.au[0] * scale, t.au[1] * scale]), 'study-vector'))
  const onAxis = t.angleBetween < 0.5 || t.angleBetween > 179.5
  return {
    plot,
    result: 'The eigenvalues are λ = ' + num(t.lambdaMax) + ' and ' + num(t.lambdaMin) + ' (sum ' + num(t.lambdaMax + t.lambdaMin) + ' = trace ' + num(s.a + s.d) + ', product ' + num(t.lambdaMax * t.lambdaMin) + ' = det ' + num(s.a * s.d - s.b * s.b) + '). The principal axis for λ = ' + num(t.lambdaMax) + ' lies at ' + num(t.axisMaxDegrees) + '°, and the other is perpendicular to it. ' +
      'Au = ' + pair(t.au) + ' makes an angle of ' + num(t.angleBetween) + '° with u' + (onAxis ? ': u lies on a principal axis, and Au is only a stretch of u.' : '.') +
      (t.definite ? ' The curve vᵀAv = 1 is an ellipse with semi-axes ' + num(1 / Math.sqrt(t.lambdaMax)) + ' and ' + num(1 / Math.sqrt(t.lambdaMin)) + ' along the principal axes.' : ' A is not positive definite, so vᵀAv = 1 is not an ellipse here.'),
    detail: '<p class="small">Dashed lines: the principal axes. Light arrow: u. Heavy arrow: Au, drawn at reduced length when it is long. They line up only on a principal axis.</p>'
  }
}

// ---------- Angular momentum of the four-mass body versus its spin axis -----------------------------
export function inertiaTrace(m, phi, heavy = 3) {
  const a = 2 * m + 2 * heavy, c = -2 * m
  const t = rad(phi), omega = [Math.cos(t), Math.sin(t)]
  const l = [a * omega[0] + c * omega[1], c * omega[0] + a * omega[1]]
  const cosine = dot2(omega, l) / Math.hypot(l[0], l[1])
  return { a, c, omega, l, tilt: Math.acos(Math.max(-1, Math.min(1, cosine))) * 180 / Math.PI, energy: 0.5 * dot2(omega, l), moments: [4 * m, 2 * heavy, 4 * m + 2 * heavy] }
}
function inertiaFigure(s) {
  const t = inertiaTrace(s.m, s.phi), { to, body } = frame2d(3, 260), o = to([0, 0])
  const along = line(to([-2.6, -2.6])[0], to([-2.6, -2.6])[1], to([2.6, 2.6])[0], to([2.6, 2.6])[1], 'study-now') + line(to([-2.6, 2.6])[0], to([-2.6, 2.6])[1], to([2.6, -2.6])[0], to([2.6, -2.6])[1], 'study-now')
  const scale = 2.4 / Math.max(2.4, Math.hypot(...t.l) / 1.5)
  const plot = svg(260, 260, 'The spin vector ω at ' + number(s.phi) + ' degrees in the xy plane and the angular momentum L = Iω for a pair of ' + number(s.m) + ' kg masses on the diagonal and a pair of 3 kg masses on z, with the principal axes dashed',
    body + along + arrow(o, to([t.l[0] * scale / 4, t.l[1] * scale / 4]), 'study-vector') + arrow(o, to([t.omega[0] * 2, t.omega[1] * 2]), 'study-first'))
  const principal = t.tilt < 0.5
  return {
    plot,
    result: 'With ω = (' + num(t.omega[0]) + ', ' + num(t.omega[1]) + ', 0) rad/s, I = [[' + t.a + ', ' + num(t.c) + ', 0], [' + num(t.c) + ', ' + t.a + ', 0], [0, 0, ' + num(4 * s.m) + ']] kg·m², so L = ' + pair([t.l[0], t.l[1], 0]) + ' kg·m²/s. L makes an angle of ' + num(t.tilt) + '° with ω' + (principal ? ': ω lies on a principal axis, and L = ' + num(dot2(t.l, t.omega)) + ' ω.' : '.') +
      ' The kinetic energy is ½ ω·L = ' + num(t.energy) + ' J. The principal moments are ' + t.moments.map(num).join(', ') + ' kg·m².',
    detail: '<p class="small">Light arrow: ω. Heavy arrow: L, drawn at a quarter of its length. Dashed lines: the principal axes along (1, 1) and (1, −1). L is parallel to ω only when ω lies along one of them.</p>'
  }
}

export const linearFigures = {
  crossArea: { title: 'The dot and cross product of two vectors', prompt: 'Turn b around a fixed a. Before moving the angle slider, predict where the dot product is 0 and where the cross product is largest.',
    controls: [slider('angle', 'Angle θ between a and b, degrees', 0, 180, 60, 5), slider('lengthB', 'Length of b', 1, 5, 3, 0.5)],
    draw: crossAreaFigure, key: 'The shaded parallelogram is the area |a × b|. The dotted arrow is the part of b along a, whose signed length is a·b / |a|.',
    places: { lesson: ['mp-lin-dot-cross'], parts: ['cross-as-area-and-torque'] } },
  frameCoords: { title: 'Coordinates in an orthonormal and in a slanted frame', prompt: 'Turn the frame, then switch to the slanted frame. Before switching, predict whether c = e·v will still rebuild v.',
    controls: [slider('angle', 'Turn the frame by, degrees', 0, 90, 30, 5), choice('kind', 'Frame', ['Orthonormal, turned axes', 'Slanted, second axis 45° from the first'], 0)],
    draw: frameCoordsFigure, key: 'The heavy arrow is v = (4, 3). The dotted arrow is c₁e₁ + c₂e₂ with c = e·v. It lies on v only for an orthonormal frame.',
    places: { lesson: ['mp-lin-orthonormal'], parts: ['coordinates-by-dot-product'] } },
  rotationOrder: { title: 'Two rotations, in both orders', prompt: 'Choose two axes and two angles. Before reading the matrices, predict whether swapping the order changes where the three arrows land.',
    controls: [choice('first', 'First rotation about', ['x', 'y', 'z'], 0), slider('angleA', 'Angle of the first rotation, degrees', 0, 180, 90, 15), choice('second', 'Second rotation about', ['x', 'y', 'z'], 1), slider('angleB', 'Angle of the second rotation, degrees', 0, 180, 90, 15)],
    draw: rotationOrderFigure, key: 'Each panel is an oblique view of the turned unit arrows x′ (first colour), y′ (second colour) and z′ (heavy). Equal panels mean the rotations commute.',
    places: { lesson: ['mp-lin-rotation'], parts: ['rotations-do-not-commute'] } },
  gramStep: { title: 'One Gram–Schmidt step', prompt: 'Move v₂ toward v₁. Before moving the angle slider, predict what happens to the length of the leftover when the vectors become nearly parallel.',
    controls: [slider('angle', 'Angle between v₁ and v₂, degrees', 5, 175, 50, 5), slider('length2', 'Length of v₂', 1, 4, 2.5, 0.5)],
    draw: gramFigure, key: 'The dotted arrow is the part of v₂ along q₁. The heavy arrow is the leftover u₂. Its length R₂₂ is the height of v₂ above the line of v₁.',
    places: { lesson: ['mp-lin-gram-schmidt'], parts: ['subtract-and-normalise'] } },
  cableBox: { title: 'Three cables, the box they span and the rank', prompt: 'Lean the third cable. Before moving the slider, predict the lean at which the determinant is 0.',
    controls: [slider('lean', 'Horizontal lean of the third cable', -2, 2, -1, 0.25)],
    draw: cableFigure, key: 'The three arrows are the cable directions, and the outlined box is the parallelepiped they span. Its volume is the determinant.',
    places: { lesson: ['mp-lin-elimination'], parts: ['determinant-volume'] } },
  symmetricAxes: { title: 'A symmetric matrix and its principal axes', prompt: 'Change the matrix and turn the test vector u. Before moving the angle slider, predict at which angles Au points along u.',
    controls: [slider('a', 'Entry A₁₁', 1, 5, 3, 1), slider('b', 'Entry A₁₂ = A₂₁', -2, 2, 1, 1), slider('d', 'Entry A₂₂', 1, 5, 2, 1), slider('phi', 'Direction of u, degrees', 0, 180, 20, 15)],
    draw: symmetricFigure, key: 'The curve is vᵀAv = 1. Its axes are the eigenvectors, and its semi-axes are 1/√λ. Au lines up with u only on an axis.',
    places: { lesson: ['mp-lin-symmetric'], parts: ['quadratic-form'] } },
  inertiaTilt: { title: 'Angular momentum off the principal axes', prompt: 'Spin the body about directions in the xy plane. Before moving the slider, predict the two directions at which L is parallel to ω.',
    controls: [slider('phi', 'Direction of ω in the xy plane, degrees', 0, 180, 0, 5), slider('m', 'Mass of the diagonal pair, kg', 0.5, 3, 1, 0.5)],
    draw: inertiaFigure, key: 'The light arrow is ω and the heavy arrow is L = Iω. The dashed lines are the principal axes (1, 1) and (1, −1). Tilt of L from ω is 0 only on them.',
    places: { lesson: ['mp-lin-principal-axes'], parts: ['principal-frame'] } }
}
