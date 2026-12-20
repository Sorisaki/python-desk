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

function projection({ width, length }, top) {
  const c = top ? 1 : Math.cos(angle), s = top ? 0 : Math.sin(angle)
  const tilt = top ? 1 : 0.59, rise = Math.sqrt(1 - square(tilt))
  const unit = top ? overheadUnit : obliqueUnit, centre = top ? overheadCentre : 280
  const height = exaggeration * rise * unit
  const point = (x, y, z = 0) => [
    W / 2 + unit * (c * (x - width / 2) + s * (y - length / 2)),
    centre + unit * tilt * (s * (x - width / 2) - c * (y - length / 2)) - height * z
  ]
  return { c, s, tilt, rise, unit, centre, height, point }
}

// Intersect the pointer ray with the visible fold, in the same order as shade.
// The rim is fixed, so misses outside the sheet can use the flat inverse.
export function surfacePoint(model, top, u, v, radius) {
  const { point, unit, tilt, centre, s, c } = projection(model, top)
  for (const site of model.saddles) {
    const [x, y] = point(site.x, site.y)
    if (Math.hypot(u * W - x, v * H - y) <= radius) return site
  }
  if (top) return overheadPoint(u, v)
  const along = (u * W - W / 2) / unit, away = (centre - v * H) / (unit * tilt)
  const start = Math.max(0, (slicePosition(u, 0) - model.width) * c / s)
  const end = Math.min(model.length, slicePosition(u, 0) * c / s)
  const offset = y => {
    const x = slicePosition(u, y)
    return point(x, y, model.shape(x, y) * model.scale)[1] - v * H
  }
  for (let low = start; low < end; low += 0.25) {
    let high = Math.min(end, low + 0.25)
    if (offset(high) > 0) continue
    if (offset(low) < 0) break
    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2
      if (offset(mid) > 0) low = mid
      else high = mid
    }
    return { x: slicePosition(u, high), y: high }
  }
  return { x: 45 + c * along - s * away, y: 30 + s * along + c * away }
}

function path(ctx, points, color, thickness = 1) {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.strokeStyle = color
  ctx.lineWidth = thickness
  ctx.stroke()
}

function frame(ctx, { width: w, length: l }, { point, tilt }) {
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
  const [x, y] = point(w / 2, 0)
  ctx.fillText('x · 90 cm', x - (tilt === 1 ? 0 : 28), y + depth + 55)
  const [a, b] = point(w, l / 2)
  ctx.translate(a + (tilt === 1 ? 60 : 84), b + (tilt === 1 ? 0 : 33))
  ctx.rotate(tilt === 1 ? -Math.PI / 2 : -0.87)
  ctx.fillText('y · 60 cm', 0, 0)
  ctx.restore()
}

// Sample the undisturbed sheet once per mode/view. Cache its two partial
// derivatives for lighting and the line weights for its woven grid and nodes.
function prepare(model, camera) {
  const { width, length, kx, ky, shape } = model
  const { unit, c, s, tilt, centre } = camera
  const size = W * H
  const z = new Float32Array(size), dx = new Float32Array(size), dy = new Float32Array(size)
  const ink = new Float32Array(size), ends = []
  for (let i = 0; i < W; i++) {
    const u = (i + 0.5 - W / 2) / unit
    let near = 0, far = H
    for (let j = 0; j < H; j++) {
      const d = (centre - j - 0.5) / (unit * tilt)
      const x = width / 2 + c * u - s * d, y = length / 2 + s * u + c * d
      if (x < 0 || x > width || y < 0 || y > length) continue
      near = j
      far = Math.min(far, j)
      const k = i * H + j
      const sx = Math.sin(kx * x), sy = Math.sin(ky * y)
      z[k] = shape(x, y)
      dx[k] = exaggeration * kx * Math.cos(kx * x) * sy
      dy[k] = exaggeration * ky * sx * Math.cos(ky * y)
      const node = Math.min(Math.abs(sx / kx), Math.abs(sy / ky))
      const thread = Math.min(Math.abs(x - Math.round(x / 1.5) * 1.5), Math.abs(y - Math.round(y / 1.5) * 1.5))
      ink[k] = node < 0.28 ? clamp(1.9 - node * 7) : 0.28 * clamp(1 - thread * 5)
    }
    if (far <= near) ends.push({ i, near, far })
  }
  return { z, dx, dy, ink, ends }
}

function shade(image, mesh, camera, scale) {
  const { z, dx, dy, ink, ends } = mesh
  const { c, s, rise, tilt, height } = camera
  const data = image.data
  data.fill(0)
  for (const { i, near, far } of ends) {
    let horizon = near
    for (let j = near; j >= far; j--) {
      const k = i * H + j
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

function probe(ctx, model, camera) {
  const { point, rise } = camera
  const { slice, width, shape, scale } = model
  const curve = Array.from({ length: 241 }, (_, i) => {
    const x = width * i / 240
    return point(x, slice, shape(x, slice) * scale)
  })
  ctx.save()
  ctx.lineJoin = 'round'
  if (rise && model.past.length) {
    for (let i = 0; i < model.m; i++) for (let j = 0; j < model.n; j++) {
      const x = (i + 0.5) * width / model.m, y = (j + 0.5) * model.length / model.n
      const [u, v] = point(x, y, shape(x, y) * scale)
      trail(ctx, u, v, shape(x, y), model, camera, 6)
    }
  }
  // Close the section along its zero-height chord, just like the SVG profile.
  if (rise) {
    ctx.beginPath()
    for (const [u, v] of curve) ctx.lineTo(u, v)
    ctx.fillStyle = '#ffcd5745'
    ctx.fill()
    ctx.setLineDash([7, 6])
    path(ctx, [curve[0], curve.at(-1)], '#fff1bda8', 2)
    ctx.setLineDash([])
    for (let i = 5; i < 240; i += 5) {
      path(ctx, [point(width * i / 240, slice), curve[i]], '#ffedac66', 1.5)
    }
  }
  // Deliberately trace the entire cut, even where a nearer crest hides the surface.
  path(ctx, curve, '#13202eb0', 9)
  ctx.shadowBlur = 6
  ctx.shadowColor = '#ffac3299'
  path(ctx, curve, '#ffc448', 5)
  path(ctx, curve, '#ffe6ac', 2)
  ctx.shadowBlur = 0
  ctx.font = 'bold 25px Segoe UI, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [i, [u, v]] of [curve[0], curve.at(-1)].entries()) {
    const side = i ? 1 : -1
    const x = u + side * 40, y = v + side * 40 * camera.s * camera.tilt / camera.c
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
  if (rise && model.past.length && model.motion !== 'Fixed') {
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
  let last, camera, mesh, previousScale
  return (model, top) => {
    const key = [model.m, model.n, top].join('/')
    if (key !== last) {
      camera = projection(model, top)
      background.clearRect(0, 0, W, H)
      frame(background, model, camera)
      mesh = prepare(model, camera)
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
    probe(ctx, model, camera)
  }
}
