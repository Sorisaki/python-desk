// Orthographic software renderer. A vertical displacement changes only screen Y.
// Walk each screen column from the near rail to the far rail, keeping the visible
// horizon. This hides folds without a GPU, a mesh library or a sort per frame.
const W = 1000, H = 600, exaggeration = 13
const clamp = x => Math.max(0, Math.min(1, x))
const square = x => x * x
const overheadUnit = 8.1, overheadCentre = 286
const angle = Math.PI / 7, obliqueUnit = 7.95
// In the oblique view every point on a chosen slice has a unique
// horizontal coordinate, independent of its current height.
export const slicePosition = (u, slice) =>
  45 + ((u * W - W / 2) / obliqueUnit - Math.sin(angle) * (slice - 30)) / Math.cos(angle)
export const overheadPoint = (u, v) => ({
  x: 45 + (u * W - W / 2) / overheadUnit,
  y: 30 + (overheadCentre - v * H) / overheadUnit
})

export function projection({ width, length }, top, view = {}) {
  const yaw = top ? 0 : view.yaw ?? angle
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const tilt = top ? 1 : view.tilt ?? 0.59, rise = Math.sqrt(1 - square(tilt))
  // Reserve room for the rails and labels as the long axis turns upright.
  const halfDepth = (width * Math.abs(s) + length * Math.abs(c)) / 2
  const unit = top ? overheadUnit : Math.min(obliqueUnit, 252 / (tilt * (halfDepth + 5)))
  const centre = top ? overheadCentre : Math.max(280, 61 + unit * tilt * halfDepth)
  const height = exaggeration * rise * unit
  const point = (x, y, z = 0) => [
    W / 2 + unit * (c * (x - width / 2) + s * (y - length / 2)),
    centre + unit * tilt * (s * (x - width / 2) - c * (y - length / 2)) - height * z
  ]
  return { c, s, tilt, rise, unit, centre, height, point }
}

// Intersect the pointer ray with the visible fold, in the same order as shade.
// The rim is fixed, so misses outside the sheet can use the flat inverse.
export function surfacePoint(model, top, u, v, radius, view) {
  const { point, unit, tilt, centre, s, c, height } = projection(model, top, view)
  for (const site of model.saddles) {
    const [x, y] = point(site.x, site.y)
    if (Math.hypot(u * W - x, v * H - y) <= radius) return site
  }
  if (top) return overheadPoint(u, v)
  const along = (u * W - W / 2) / unit, away = (centre - v * H) / (unit * tilt)
  // March in camera depth, which stays well-defined even looking straight
  // along a row. Intersect the ray with both pairs of fixed rails first.
  const x0 = model.width / 2 + c * along, y0 = model.length / 2 + s * along
  const position = d => ({ x: x0 - s * d, y: y0 + c * d })
  let start = -Infinity, end = Infinity
  for (const [origin, direction, size] of [[x0, -s, model.width], [y0, c, model.length]]) {
    if (Math.abs(direction) < 1e-10) {
      if (origin < 0 || origin > size) return position(away)
      continue
    }
    const a = -origin / direction, b = (size - origin) / direction
    start = Math.max(start, Math.min(a, b))
    end = Math.min(end, Math.max(a, b))
  }
  const offset = d => (away - d) * unit * tilt - height * model.shape(x0 - s * d, y0 + c * d) * model.scale
  if (away < start) return position(away)
  for (let low = start; low < end; low += 0.2) {
    let high = Math.min(end, low + 0.2)
    if (offset(high) > 0) continue
    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2
      if (offset(mid) > 0) low = mid
      else high = mid
    }
    return position(high)
  }
  return position(away)
}

function path(ctx, points, color, thickness = 1) {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.strokeStyle = color
  ctx.lineWidth = thickness
  ctx.stroke()
}

function frame(ctx, { width: w, length: l }, { point, tilt, c, s }) {
  const outline = (pad, dy = 0) => {
    const corners = [[-pad, -pad], [w + pad, -pad], [w + pad, l + pad], [-pad, l + pad]]
    ctx.beginPath()
    for (const [x, y] of corners) {
      const [u, v] = point(x, y)
      ctx.lineTo(u, v + dy)
    }
    ctx.closePath()
  }
  const metal = (pad, dy, colors) => {
    outline(pad, dy)
    const g = ctx.createLinearGradient(100, 50, 900, 470)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    ctx.fillStyle = g
    ctx.fill()
  }
  ctx.save()
  ctx.lineJoin = 'round'
  ctx.shadowColor = '#000b'
  ctx.shadowBlur = 28
  ctx.shadowOffsetY = 20
  const depth = 36 * (1 - tilt)
  metal(2.6, depth + 2, ['#151d2d', '#061121'])
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  // Brushed double rail, a narrow brass inset and a recessed inner lip.
  metal(2.6, depth, ['#526780', '#142331', '#304058', '#0e1d2c', '#354058', '#4c6880'])
  metal(2.6, 3, ['#101e31', '#7794a4', '#1c2a3b'])
  metal(2.6, 0, ['#e6f5f5', '#526780', '#92acbe', '#fff4df', '#5d778d'])
  metal(2.36, 0, ['#708398', '#223247', '#4d6279', '#344559', '#586e7f', '#233647'])
  metal(0.78, 0, ['#ffd891', '#946339', '#ffebc5', '#b68457'])
  metal(0.55, 0, ['#0b1c2b', '#263549'])
  metal(0.14, 0, ['#65909c', '#6ea5ac'])
  metal(0, 0, ['#172f44', '#172f44'])
  for (const side of [-1, 1]) {
    for (let x = 0; x <= w; x++) {
      const y = side === -1 ? 0 : l, size = x % 10 === 0 ? 1.3 : x % 5 === 0 ? 0.9 : 0.45
      path(ctx, [point(x, y + side), point(x, y + side * (1 + size))], '#f0f6fbac', x % 10 ? 1 : 1.8)
    }
    for (let y = 0; y <= l; y++) {
      const x = side === -1 ? 0 : w, size = y % 10 === 0 ? 1.3 : y % 5 === 0 ? 0.9 : 0.45
      path(ctx, [point(x + side, y), point(x + side * (1 + size), y)], '#f0f6fbac', y % 10 ? 1 : 1.8)
    }
  }
  for (const x of [-1.55, w + 1.55]) for (const y of [-1.55, l + 1.55]) {
    const [u, v] = point(x, y)
    const g = ctx.createRadialGradient(u - 2, v - 2, 0, u, v, 7)
    g.addColorStop(0, '#fffada')
    g.addColorStop(0.75, '#c19864')
    g.addColorStop(1, '#322c2b')
    ctx.beginPath()
    ctx.ellipse(u, v, 7, 7 * tilt, 0, 0, 2 * Math.PI)
    ctx.fillStyle = g
    ctx.fill()
    path(ctx, [[u - 3, v - 1], [u + 3, v + 1]], '#493827', 2)
  }
  ctx.font = '600 24px Segoe UI, sans-serif'
  ctx.fillStyle = '#d0e3ec'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  function label(text, [x, y], dx, dy, distance) {
    const norm = Math.hypot(dx, dy)
    ctx.save()
    ctx.translate(x + distance * dy / norm, y - distance * dx / norm)
    ctx.rotate(Math.atan2(dy, dx) + (dx < 0 ? Math.PI : 0))
    ctx.fillText(text, 0, 0)
    ctx.restore()
  }
  // Label the lower edge. Keep the side rails clear for the A/B flags.
  const sign = c >= 0 ? 1 : -1
  label('x · 90 cm', point(w / 2, sign > 0 ? 0 : l), -sign * c, -sign * s * tilt, 49 + depth)
  ctx.restore()
}

// Sample the undisturbed sheet once per mode/view. Cache its two partial
// derivatives for lighting and the line weights for its woven grid and nodes.
function allocateMesh() {
  const size = W * H
  return {
    z: new Float32Array(size), dx: new Float32Array(size), dy: new Float32Array(size),
    ink: new Float32Array(size), horizonAt: new Int16Array(size), ends: []
  }
}

function prepare(model, camera, mesh) {
  const { width, length, kx, ky } = model
  const { unit, c, s, tilt, centre } = camera
  const { z, dx, dy, ink, ends, horizonAt } = mesh
  horizonAt.fill(0)
  ends.length = 0
  // Each column advances by the same phase increments per row. Rotate the
  // sine/cosine pairs instead of evaluating four trig functions per pixel.
  const ax = kx * s / (unit * tilt), ay = -ky * c / (unit * tilt)
  const sinX = Math.sin(ax), cosX = Math.cos(ax), sinY = Math.sin(ay), cosY = Math.cos(ay)
  for (let i = 0; i < W; i++) {
    const u = (i + 0.5 - W / 2) / unit
    let near = 0, far = H, sx = 0, sy = 0, cx = 0, cy = 0
    for (let j = 0; j < H; j++) {
      const d = (centre - j - 0.5) / (unit * tilt)
      const x = width / 2 + c * u - s * d, y = length / 2 + s * u + c * d
      if (x < 0 || x > width || y < 0 || y > length) continue
      if (far === H) {
        far = j
        sx = Math.sin(kx * x)
        cx = Math.cos(kx * x)
        sy = Math.sin(ky * y)
        cy = Math.cos(ky * y)
      }
      near = j
      const k = i * H + j
      z[k] = sx * sy
      dx[k] = exaggeration * kx * cx * sy
      dy[k] = exaggeration * ky * sx * cy
      const node = Math.min(Math.abs(sx / kx), Math.abs(sy / ky))
      const thread = Math.min(Math.abs(x - Math.round(x / 1.5) * 1.5), Math.abs(y - Math.round(y / 1.5) * 1.5))
      const nextX = sx * cosX + cx * sinX, nextY = sy * cosY + cy * sinY
      cx = cx * cosX - sx * sinX
      cy = cy * cosY - sy * sinY
      sx = nextX
      sy = nextY
      ink[k] = node < 0.28 ? clamp(1.9 - node * 7) : 0.28 * clamp(1 - thread * 5)
    }
    if (far <= near) ends.push({ i, near, far })
  }
}

function shade(image, mesh, camera, scale) {
  const { z, dx, dy, ink, ends, horizonAt } = mesh
  const { c, s, rise, tilt, height } = camera
  const data = image.data
  data.fill(0)
  for (const { i, near, far } of ends) {
    let horizon = near
    for (let j = near; j >= far; j--) {
      const k = i * H + j
      // Record the silhouette of all nearer folds before drawing this row.
      // A probe change can then reuse the same depth information while paused.
      horizonAt[k] = horizon
      const a = z[k] * scale
      const screen = Math.round(j - a * height)
      if (screen > horizon) continue
      const x = -dx[k] * scale, y = -dy[k] * scale, norm = 1 / Math.sqrt(1 + x * x + y * y)
      const facing = clamp(((s * x - c * y) * rise + tilt) * norm)
      const light = clamp((0.78 - 0.54 * x + 0.31 * y) * norm)
      const sheen = square(square(square(clamp((0.97 - 0.21 * x - 0.12 * y) * norm))))
      const t = Math.abs(a) / Math.sqrt(0.04 + 0.96 * Math.abs(a)), rim = square(1 - facing)
      const lum = 0.52 + 0.48 * light
      const shine = 66 * sheen * t + 46 * rim
      const mix = ink[k] * (1 - t * 0.55)
      const tint = (1 - mix) * lum, gloss = shine * (1 - mix) + 198 * mix
      const red = (26 + t * (a > 0 ? -18 : 264)) * tint + gloss
      const green = (65 + t * (a > 0 ? 171 : 51)) * tint + gloss + 12 * mix
      const blue = (96 + t * (a > 0 ? 111 : -25)) * tint + gloss + 24 * mix
      // A steep face may cover several rows. Interpolate the threads on
      // that face, but never blend across a silhouette.
      const span = horizon - screen + 1
      const below = ((horizon + 1) * W + i) * 4
      const blend = span > 1 && horizon < near && j + 1 - z[k + 1] * scale * height <= horizon + 2
      while (horizon >= screen && horizon >= 0) {
        const p = (horizon-- * W + i) * 4
        const f = blend ? (horizon + 1 - screen) / span : 0
        data[p] = red + f * (data[below] - red)
        data[p + 1] = green + f * (data[below + 1] - green)
        data[p + 2] = blue + f * (data[below + 2] - blue)
        data[p + 3] = 255
      }
    }
  }
}

// A trail belongs to one material point. Only its height can change.
// Fade the previous tenth of a cycle so a reversal curls back on itself.
function trail(ctx, u, v, amplitude, model, camera, radius) {
  const tint = '#d5f4ff'
  const base = v + camera.height * amplitude * model.scale
  ctx.fillStyle = tint
  for (let i = model.past.length - 1; i >= 0; i--) {
    ctx.globalAlpha = 0.32 * (1 - i / model.past.length)
    ctx.beginPath()
    ctx.arc(u, base - camera.height * amplitude * model.past[i], radius * (1 - i / 8), 0, 2 * Math.PI)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  const glow = ctx.createRadialGradient(u, v, 0, u, v, radius * 4)
  glow.addColorStop(0, tint + '99')
  glow.addColorStop(0.22, tint + '44')
  glow.addColorStop(1, tint + '00')
  ctx.fillStyle = glow
  ctx.fillRect(u - radius * 4, v - radius * 4, radius * 8, radius * 8)
}

function probe(ctx, model, camera, mesh) {
  const { point, rise, height } = camera
  const { slice, width, shape, scale } = model
  // Vertical deflection leaves the column unchanged. Look up the horizon
  // at the material point's undeformed row, including in edge-on views.
  function horizon(u, base) {
    // The mesh samples pixel centres. Interpolate across columns so steep
    // sections do not flicker between solid and dashed as the camera turns.
    const left = Math.floor(u - 0.5), f = u - 0.5 - left
    const k = left * H + Math.floor(base)
    const a = mesh.horizonAt[k], b = mesh.horizonAt[k + H]
    if (!a || !b) return a || b || base
    return a + f * (b - a)
  }
  const steps = 720
  const curve = Array.from({ length: steps + 1 }, (_, i) => {
    const x = width * i / steps
    const [u, base] = point(x, slice)
    const v = base - height * shape(x, slice) * scale
    const edge = horizon(u, base)
    return { u, v, base, visible: !rise || v <= edge + 2 }
  })
  ctx.save()
  ctx.lineJoin = 'round'
  if (rise && model.past.length) {
    for (let i = 0; i < model.m; i++) for (let j = 0; j < model.n; j++) {
      const x = (i + 0.5) * width / model.m, y = (j + 0.5) * model.length / model.n
      const [u, v] = point(x, y, shape(x, y) * scale)
      if (v <= horizon(u, point(x, y)[1]) + 2) trail(ctx, u, v, shape(x, y), model, camera, 6)
    }
  }
  // Shade only exposed portions of the cut. Behind a fold, leave only
  // a fine dashed guide so the eye can follow A–B without flattening the wave.
  if (rise) {
    ctx.beginPath()
    for (let i = 0; i < steps; i++) {
      const a = curve[i], b = curve[i + 1]
      if (!a.visible || !b.visible) continue
      ctx.moveTo(a.u, a.v)
      ctx.lineTo(b.u, b.v)
      ctx.lineTo(b.u, b.base)
      ctx.lineTo(a.u, a.base)
      ctx.closePath()
    }
    ctx.fillStyle = '#ffcd5745'
    ctx.fill()
    for (let i = 15; i < steps; i += 15) {
      const { u, v, base, visible } = curve[i]
      if (visible) path(ctx, [[u, v], [u, base]], '#ffedac66', 1.5)
    }
  }
  const solid = new Path2D(), hidden = new Path2D()
  let previous
  for (let i = 1; i <= steps; i++) {
    const a = curve[i - 1], b = curve[i]
    const line = b.visible ? solid : hidden
    if (line !== previous) line.moveTo(a.u, a.v)
    line.lineTo(b.u, b.v)
    previous = line
  }
  ctx.setLineDash([8, 7])
  ctx.lineWidth = 3
  ctx.strokeStyle = '#ffe49b70'
  ctx.stroke(hidden)
  ctx.setLineDash([])
  for (const [color, thickness] of [['#13202eb0', 9], ['#ffc448', 5], ['#ffe6ac', 2]]) {
    ctx.strokeStyle = color
    ctx.lineWidth = thickness
    ctx.stroke(solid)
  }
  ctx.font = 'bold 25px Segoe UI, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [i, { u, v }] of [curve[0], curve.at(-1)].entries()) {
    const side = i ? 1 : -1
    const distance = side * 40 / Math.hypot(camera.c, camera.s * camera.tilt)
    const x = u + distance * camera.c, y = v + distance * camera.s * camera.tilt
    path(ctx, [[u, v], [x, y]], '#ffda84', 2)
    ctx.fillStyle = '#102135'
    ctx.beginPath()
    ctx.arc(x, y, 17, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffda84'
    ctx.fillText(i ? 'B' : 'A', x, y)
    ctx.beginPath()
    ctx.arc(u, v, 7, 0, Math.PI * 2)
    ctx.fillStyle = '#ffcf63'
    ctx.fill()
    ctx.strokeStyle = '#fff5bf'
    ctx.lineWidth = 3
    ctx.stroke()
  }
  // These registration marks stay at exactly the same pixels through
  // reversals, flat crossings and occlusion by a nearer lobe.
  for (const { x, y } of model.saddles) {
    const [u, v] = point(x, y)
    const selected = x === model.marker && y === slice
    const r = selected ? 19 : 16
    const halo = ctx.createRadialGradient(u, v, r, u, v, r + 10)
    halo.addColorStop(0, '#a99edc3d')
    halo.addColorStop(1, '#996aff00')
    ctx.fillStyle = halo
    ctx.fillRect(u - 40, v - 40, 80, 80)
    ctx.beginPath()
    ctx.arc(u, v, r, 0, 2 * Math.PI)
    ctx.fillStyle = '#252939'
    ctx.fill()
    ctx.strokeStyle = '#141929b0'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.strokeStyle = '#b8b1d6'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#c8c2df'
    ctx.beginPath()
    ctx.arc(u, v, 4, 0, 2 * Math.PI)
    ctx.fill()
  }
  const [u, v] = point(model.marker, slice, model.height / model.amplitude)
  const obscured = rise && v > horizon(u, point(model.marker, slice)[1]) + 2
  if (obscured && model.saddle < 0) ctx.globalAlpha = 0.55
  if (!obscured && rise && model.past.length && model.motion !== 'Fixed') {
    trail(ctx, u, v, shape(model.marker, slice), model, camera, 10)
  }
  ctx.beginPath()
  ctx.arc(u, v, 12, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.strokeStyle = '#0d2634'
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.restore()
}

export function surfaceView(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) { canvas.hidden = true; return () => {} }
  const rails = document.createElement('canvas'), surface = document.createElement('canvas')
  rails.width = surface.width = W
  rails.height = surface.height = H
  const background = rails.getContext('2d'), layer = surface.getContext('2d')
  const image = layer.createImageData(W, H)
  const mesh = allocateMesh()
  let last, camera, previousScale
  return (model, top, view = {}) => {
    const key = [model.m, model.n, top, view.yaw, view.tilt].join('/')
    if (key !== last) {
      camera = projection(model, top, view)
      background.clearRect(0, 0, W, H)
      frame(background, model, camera)
      prepare(model, camera, mesh)
      last = key
      previousScale = undefined
    }
    if (previousScale !== model.scale) {
      shade(image, mesh, camera, model.scale)
      layer.putImageData(image, 0, 0)
      previousScale = model.scale
    }
    ctx.clearRect(0, 0, W, H)
    ctx.drawImage(rails, 0, 0)
    ctx.drawImage(surface, 0, 0)
    probe(ctx, model, camera, mesh)
  }
}
