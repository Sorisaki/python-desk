import test from 'node:test'
import assert from 'node:assert/strict'
import { membrane, membraneFigure } from '../public/physics-membrane.mjs'
import { projection, surfacePoint, overheadPoint, slicePosition } from '../public/membrane-surface.mjs'
import { lessonFigures } from '../public/study-figures.mjs'

const near = (a, b, epsilon = 1e-9) => assert.ok(Math.abs(a - b) < epsilon, `${a} vs ${b}`)
const start = { across: 2, depth: 1, slice: 15 }

test('the membrane follows the opening explanation only on the fixed-end lesson', () => {
  const opening = id => lessonFigures(id, f => f.afterProse)
  assert.match(opening('physics-wave-nodes'), /data-study-figure="physMembrane"/)
  for (const id of ['physics-wave-superpose', 'physics-wave-sound']) assert.doesNotMatch(opening(id), /physMembrane/)
})

test('all 20 modes meet four fixed edges, alternate signs and solve the wave equation', () => {
  for (let m = 1; m <= 5; m++) for (let n = 1; n <= 4; n++) {
    const settings = { across: m - 1, depth: n - 1, slice: 15 }
    const s = membrane(settings)
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
      near(s.z(i * 90 / m, 7), 0)
      near(s.z(8, j * 60 / n), 0)
      if (i < m && j < n) near(s.z((i + 0.5) * 90 / m, (j + 0.5) * 60 / n), (i + j) % 2 ? -3 : 3)
    }
    // Independent finite differences in cm and seconds for an arbitrary wave speed.
    const c = 300, frequency = c / 2 * Math.hypot(m / 90, n / 60)
    const u = (x, y, t) => membrane({ ...settings, cycle: frequency * t }).z(x, y)
    const second = (f, h) => (f(h) - 2 * f(0) + f(-h)) / (h * h)
    const xx = second(d => u(13 + d, 17, 0.017), 0.001)
    const yy = second(d => u(13, 17 + d, 0.017), 0.001)
    const tt = second(d => u(13, 17, 0.017 + d), 0.000001)
    near(tt / (c * c), xx + yy, 1e-7)
  }
})

test('matching zero heights can be falling, rising or fixed. The motion, graph and text agree', () => {
  const draw = patch => membraneFigure.draw({ ...start, ...patch })
  const down = draw({ cycle: 0.25 }), up = draw({ cycle: 0.75 })
  for (const view of [down, up]) {
    near(view.model.height, 0)
    assert.doesNotMatch(view.plot, /mem-motion/)
    assert.equal(view.plot.match(/class="mem-node"/g).length, 4)
    assert.match(view.plot, /class="mem-dot" cx="86.666\d+" cy="43"/)
  }
  near(down.model.velocity(15, 15), -6 * Math.PI)
  near(up.model.velocity(15, 15), 6 * Math.PI)
  assert.match(down.result, /falling at 0 mm/)
  assert.match(up.result, /rising at 0 mm/)
  for (const cycle of [0, 0.1, 0.25, 0.5, 0.75, 1]) {
    const centre = draw({ slice: 30, cycle })
    assert.doesNotMatch(centre.plot, /mem-motion/)
    assert.match(centre.result, /entire slice stays at zero/)
    assert.equal(draw({ marker: 30, cycle }).model.motion, 'Fixed')
    assert.equal(draw({ marker: 45, cycle, across: 3, depth: 2, slice: 10 }).model.motion, 'Fixed')
  }
  near(draw({ marker: 45, depth: 2, slice: 10 }).model.height, -3)
  near(draw({ depth: 2, slice: 30 }).model.height, -3)
  assert.deepEqual(overheadPoint(0.5, 286 / 600), { x: 45, y: 30 })
})

test('fading traces follow the selected mode through a wrap and never move a fixed point', () => {
  for (const cycle of [0, 0.025, 0.25, 0.49, 0.75, 1]) {
    const s = membrane({ ...start, cycle, trails: true })
    assert.equal(s.past.length, 6)
    for (const [i, scale] of s.past.entries()) {
      const prior = membrane({ ...start, cycle: (cycle + 1 - (i + 1) / 60) % 1 })
      near(3 * s.shape(15, 15) * scale, prior.height)
      near(s.shape(30, 15) * scale, 0)
    }
  }
  assert.deepEqual(membrane(start).past, [])
  for (const y of [0, 15, 30, 60]) for (const x of [0, 22.5, 45, 90]) {
    const projected = 500 + 7.95 * ((x - 45) * Math.cos(Math.PI / 7) + (y - 30) * Math.sin(Math.PI / 7))
    near(slicePosition(projected / 1000, y), x)
  }
})

test('only interior crossings are saddle sites, fixed through both reversals and both flat instants', () => {
  for (let across = 0; across < 5; across++) for (let depth = 0; depth < 4; depth++) {
    for (const cycle of [0, 0.12, 0.25, 0.5, 0.75, 0.99]) {
      const model = membrane({ ...start, across, depth, cycle })
      assert.equal(model.saddles.length, across * depth)
      for (const { x, y } of model.saddles) {
        assert.ok(x > 0 && x < 90 && y > 0 && y < 60)
        near(model.z(x, y), 0)
        near(model.velocity(x, y), 0)
        if (model.scale) {
          assert.ok(model.z(x + 1, y + 1) * model.z(x - 1, y + 1) < 0)
          assert.ok(model.z(x + 1, y + 1) * model.z(x + 1, y - 1) < 0)
        }
      }
    }
  }
})

test('oblique picking follows visible material above, on and below the plane', () => {
  const angle = Math.PI / 7
  for (const cycle of [0, 0.25, 0.5]) {
    const model = membrane({ ...start, across: 0, depth: 0, cycle })
    const u = 500 + 7.95 * (-9 * Math.cos(angle) - 4 * Math.sin(angle))
    const v = 280 + 7.95 * (0.59 * (-9 * Math.sin(angle) + 4 * Math.cos(angle))
      - 13 * Math.sqrt(1 - 0.59 ** 2) * model.z(36, 26) / 3)
    const hit = surfacePoint(model, false, u / 1000, v / 600, 18)
    near(hit.x, 36, 0.001)
    near(hit.y, 26, 0.001)
  }
})

test('probe follows the camera through side, reverse and steep views, including raised silhouettes', () => {
  for (const angle of [-180, -120, -90, -40, 0, 35, 90, 130, 180]) {
    for (const elevation of [18, 36, 76]) {
      const view = { yaw: angle * Math.PI / 180, tilt: Math.sin(elevation * Math.PI / 180) }
      const model = membrane({ ...start, cycle: 0.25 })
      const camera = projection(model, false, view)
      for (const [x, y] of [[12, 10], [38, 34], [76, 56]]) {
        const [u, v] = camera.point(x, y)
        const hit = surfacePoint(model, false, u / 1000, v / 600, 0, view)
        near(hit.x, x, 0.001)
        near(hit.y, y, 0.001)
      }
    }
  }
  // The front face of this peak projects beyond the far rail.
  const view = { yaw: 0, tilt: 0.32 }
  const model = membrane({ ...start, across: 0, depth: 0 })
  const camera = projection(model, false, view)
  const [u, v] = camera.point(45, 30, 1)
  assert.ok(v < camera.point(45, 60)[1])
  near(surfacePoint(model, false, u / 1000, v / 600, 0, view).y, 30, 0.001)
})

test('SI membrane frequency follows both fixed spans, tension and surface density', () => {
  const settings = { across: 2, depth: 1, slice: 15 }
  const mode = membrane(settings)
  near(mode.waveSpeed, 40)
  near(mode.frequency, 40 * Math.sqrt(2) / 0.6)
  near(membrane({ ...settings, tension: 1600 }).frequency, 2 * mode.frequency)
  near(membrane({ ...settings, density: 500 }).frequency, mode.frequency / Math.sqrt(2))
  for (let m = 1; m <= 5; m++) for (let n = 1; n <= 4; n++) {
    const s = membrane({ ...settings, across: m - 1, depth: n - 1, density: 125, tension: 900 })
    near((2 * Math.PI * s.frequency) ** 2, 900 / 0.125 * ((m * Math.PI / 0.9) ** 2 + (n * Math.PI / 0.6) ** 2), 1e-7)
  }
})
