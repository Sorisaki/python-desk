// Energy chapter stages: the calculus and linear algebra behind each picture reproduce the lesson's numbers.
import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsStages } from '../public/physics-stages.mjs'
import { initialState, stageMarkup } from '../public/physics-stage.mjs'
import { afterCollision, apply, bottomSpeed, collision, curveDrag, linearise, pulse, riemann, simulate, workAlong } from '../public/physics-stages-energy.mjs'

const near = (actual, expected, label, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} ≠ ${expected}`)

test('work: the lesson sled gains 12 J and the tilted rope does 20 J over 4 m', () => {
  const sled = workAlong({ force: 'sled', path: 'straight' })
  near(sled.totals.pull, 15, 'pull'); near(sled.totals.friction, -3, 'friction'); near(sled.net, 12, 'net')
  near(Math.sqrt(2 * (4 + sled.net) / 2), 4, 'final speed')
  near(workAlong({ force: 'rope', path: 'straight' }).net, 20, 'rope work')
})

test('work: a constant pull is path independent, friction scales with length, the spring returns its work', () => {
  for (const path of ['straight', 'arc', 'detour']) near(workAlong({ force: 'sled', path }).totals.pull, 15, path + ' pull', 1e-6)
  near(workAlong({ force: 'sled', path: 'detour' }).totals.friction, -6, 'detour friction')
  near(workAlong({ force: 'sled', path: 'arc' }).totals.friction, -1.5 * Math.PI, 'arc friction', 1e-4)
  for (const path of ['straight', 'arc', 'detour']) near(workAlong({ force: 'spring', path }).net, 0, path + ' spring', 1e-6)
})

test('work: Riemann sums of chords converge to the line integral from the side the chords cut', () => {
  const exact = workAlong({ force: 'sled', path: 'arc' }).net
  const errors = [2, 4, 16, 64].map(n => riemann({ force: 'sled', path: 'arc' }, n).sum - exact)
  assert.ok(errors.every(error => error > 0), 'chords are shorter than the arc, so friction is underestimated')
  assert.ok(errors.every((error, i) => i === 0 || error < errors[i - 1]), 'the error shrinks as N grows: ' + errors)
  near(errors.at(-1), 0, 'N = 64', 0.01)
})

test('energy: both slides end at 10 m/s, the chute sooner; tuned friction leaves 8 m/s and 540 J for a 30 kg child', () => {
  const chute = bottomSpeed('chute'), curve = bottomSpeed('curve')
  near(chute.v, 10, 'chute speed', 0.05); near(curve.v, 10, 'curve speed', 0.05)
  assert.ok(chute.t < curve.t, 'the steep chute is faster in time')
  const slowed = bottomSpeed('curve', curveDrag)
  near(slowed.v, 8, 'speed with friction', 1e-3)
  near(30 * 10 * 5 - 0.5 * 30 * 8 * 8, 540, 'internal energy')
})

test('energy: valleys are centres and hilltops saddles; the saddle eigenvectors satisfy J v = λ v', () => {
  const valley = linearise('waves', 8)
  assert.equal(valley.kind, 'centre'); near(valley.omega, Math.PI / Math.sqrt(8) * Math.sqrt(10), 'ω = π√(g/8)', 1e-9)
  const hill = linearise('waves', 4)
  assert.equal(hill.kind, 'saddle')
  for (const [vector, lambda] of [[hill.vectors[0], hill.lambda], [hill.vectors[1], -hill.lambda]]) {
    const image = apply(hill.J, vector)
    near(image[0], lambda * vector[0], 'J v = λ v (row 1)', 1e-9); near(image[1], lambda * vector[1], 'J v = λ v (row 2)', 1e-9)
  }
})

test('energy: semi-implicit Euler keeps an undamped orbit’s energy bounded; explicit Euler pumps it up', () => {
  const symplectic = simulate({ track: 'waves', v0: 6, T: 12 }), euler = simulate({ track: 'waves', v0: 6, integrator: 'euler', T: 12, dt: 0.02 })
  const peak = run => Math.max(...run.map(sample => Math.abs(sample.v)))
  assert.ok(Math.abs(peak(symplectic) - 6) < 0.1, 'semi-implicit speed peak stays near 6 m/s: ' + peak(symplectic))
  assert.ok(peak(euler) > 6.5, 'explicit Euler gains speed: ' + peak(euler))
})

test('impulse: stop −3 N·s, bounce −6 N·s; 0.01 s averages 600 N and 0.05 s 120 N; the area is the impulse', () => {
  near(pulse({ outcome: 'stop', T: 0.01, shape: 'sine' }).J, -3, 'stop')
  const fast = pulse({ outcome: 'bounce', T: 0.01, shape: 'sine' }), slow = pulse({ outcome: 'bounce', T: 0.05, shape: 'sine' })
  near(fast.J, -6, 'bounce'); near(fast.average, -600, 'fast average'); near(slow.average, -120, 'padded average')
  let area = 0
  for (let i = 0; i < 2000; i++) area += fast.F((i + 0.5) / 2000 * 0.01) * 0.01 / 2000
  near(area, -6, 'numerical area', 1e-4); near(fast.impulse(0.01), -6, 'running integral at the end')
  near(fast.p(0.01), -3, 'momentum after the bounce')
})

test('collision map: latch and elastic match the lesson; eigenvectors are momentum and relative motion', () => {
  const latch = afterCollision(0), elastic = afterCollision(1)
  assert.deepEqual(latch.v.map(v => Number(v.toFixed(9))), [1, 1]); near(latch.K, 1.5, 'latched K'); near(latch.p, 3, 'momentum')
  assert.deepEqual(elastic.v.map(v => Number(v.toFixed(9))), [-1, 5]); near(elastic.K, 13.5, 'elastic K')
  for (const e of [0, 0.4, 1]) {
    const C = collision(e)
    near(C.Mu[0][1], C.Mu[1][0], 'symmetric in mass-weighted coordinates')
    // D M D⁻¹ equals the mass-weighted matrix: a change of basis.
    near(C.D[0] * C.Mv[0][1] / C.D[1], C.Mu[0][1], 'similarity D M D⁻¹')
    const along = apply(C.Mu, C.n), across = apply(C.Mu, C.perp)
    near(along[0], C.n[0], 'n̂ has eigenvalue 1'); near(along[1], C.n[1], 'n̂ has eigenvalue 1')
    near(across[0], -e * C.perp[0], 'n̂⊥ has eigenvalue −e'); near(across[1], -e * C.perp[1], 'n̂⊥ has eigenvalue −e')
    near(C.n[0] * C.perp[0] + C.n[1] * C.perp[1], 0, 'orthonormal eigenbasis')
  }
})

test('energy stages render at both widths, hide answers before a prediction, and show only relevant controls', () => {
  for (const id of ['physics-work', 'physics-energy', 'physics-impulse']) {
    const def = physicsStages[id]
    const html = stageMarkup(def, initialState(def))
    assert.match(html, /<math display="block"/)
    assert.doesNotMatch(html, /NaN|undefined/, id)
  }
  const impulse = physicsStages['physics-impulse']
  const wall = stageMarkup(impulse, initialState(impulse)), carts = stageMarkup(impulse, { ...initialState(impulse), scene: 'carts', t: 2 })
  assert.match(wall, /data-stage-range="T"/); assert.doesNotMatch(wall, /data-stage-range="e"/)
  assert.match(carts, /data-stage-range="e"/); assert.doesNotMatch(carts, /data-stage-range="T"/)
  assert.match(wall, /Hidden until you predict/)
})

test('prediction verdicts follow the active model, and friction swaps √(2gh) for an energy balance', () => {
  const energy = physicsStages['physics-energy'], work = physicsStages['physics-work']
  assert.match(energy.predict.verdict({ ...initialState(energy), g: 2.5 }, [5, 5]), /^Both right\. .*= 5 m\/s/)
  assert.doesNotMatch(energy.predict.verdict({ ...initialState(energy), g: 2.5 }, [10, 10]), /Both right/)
  assert.match(work.predict.verdict({ ...initialState(work), P: 8, f: 2 }, [24, -12]), /^Both right\./)
  const frictionStep = { ...initialState(energy), ...energy.steps[3].set }
  const view = energy.view(frictionStep, { w: 560 })
  assert.doesNotMatch(view.equation, /bottom/)
  assert.match(view.equation, /class="q-thermal">Q</)
})

test('prediction ranges cover every accepted model value, and a slow-gravity race runs to the bottom', () => {
  const energy = physicsStages['physics-energy'], work = physicsStages['physics-work']
  const speedTop = energy.predict.levels({ ...initialState(energy), g: 30 })[0].max
  assert.ok(speedTop >= Math.sqrt(2 * 30 * 5), 'speed slider reaches √(2·30·5)')
  const [pull, friction] = work.predict.levels({ ...initialState(work), P: 20, f: 5 })
  assert.ok(pull.max >= 60 && friction.min <= -30, 'work sliders reach 60 J and −30 J')
  const slow = { ...initialState(energy), track: 'curve', g: 1 }
  const end = energy.clock(slow).max
  assert.ok(end > bottomSpeed('curve', 0, 1).t, 'the clock outlasts the slow descent')
  const view = energy.view({ ...slow, t: end, revealed: true }, { w: 560 })
  assert.match(view.summary, /height 0 m/)
})

test('Codex round: stopping sleds are refused, drag stays in the equation, friction changes the race answer, and damping turns centres into spirals', () => {
  const work = physicsStages['physics-work']
  assert.equal(typeof work.python.read({ P: 0, f: 5 }, initialState(work)), 'string', 'a sled that stops is refused')
  assert.equal(typeof work.python.read({ P: 5, f: 1 }, initialState(work)), 'object', 'the lesson values are accepted')
  const energy = physicsStages['physics-energy']
  const friction = { ...initialState(energy), ...energy.steps[3].set }
  assert.match(energy.view(friction, { w: 560 }).equation, new RegExp(`<mn>${curveDrag.toFixed(3).replace(/0+$/, '')}`), 'the expanded force keeps −bṡ')
  const verdict = energy.predict.verdict({ ...initialState(energy), drag: true }, [10, 10])
  assert.doesNotMatch(verdict, /^Both right/)
  assert.match(verdict, /8\.93 m\/s.*8 m\/s/)
  const valley = linearise('waves', 8, 10, curveDrag), hill = linearise('waves', 4, 10, curveDrag)
  assert.equal(valley.kind, 'focus')
  assert.ok(valley.re < 0)
  assert.equal(hill.kind, 'saddle')
  for (const l of hill.lambdas) near(l * l + curveDrag * l + hill.J[1][0] * -1, 0, 'hilltop eigenvalue', 1e-9)
  const waves = { ...initialState(energy), ...energy.steps[5].set, drag: true }
  assert.match(energy.view(waves, { w: 560 }).summary, /stable spiral|saddle with eigenvalues [+]/)
})

test('no force and path reachable from the controls shows negative kinetic energy', async () => {
  const { startEnergy } = await import('../public/physics-stages-energy.mjs')
  for (const force of ['sled', 'rope', 'spring']) for (const path of ['straight', 'arc', 'detour']) {
    const state = { force, path, P: 5, f: 1 }
    for (let i = 0; i <= 60; i++) assert.ok(startEnergy(state) + workAlong(state, i / 60, 60).net >= -1e-9, `${force} on ${path} at ${i}/60`)
  }
  const work = physicsStages['physics-work']
  const spring = { ...initialState(work), force: 'spring', path: 'detour', s: 1.5 }
  assert.doesNotMatch(work.view(spring, { w: 560 }).equation, /<mn class="q-kinetic">−/)
})

test('a bead that leaves the hills track ends the clock there, and strong gravity keeps the energy line in view', () => {
  const energy = physicsStages['physics-energy']
  const fast = { ...initialState(energy), track: 'waves', v0: 12 }
  const end = energy.clock(fast).max
  assert.ok(end < 2, 'the clock stops when the bead reaches the end: ' + end)
  assert.equal(energy.clock({ ...fast, v0: 6 }).max, 12)
  const heavy = { ...initialState(energy), g: 30, revealed: true, _step: 1, track: 'curve' }
  const svgText = energy.view(heavy, { w: 560 }).panels.find(panel => panel.id === 'landscape').svg
  const guide = svgText.match(/<path class="st-guide" d="M[\d.]+,([\d.-]+)L/)
  assert.ok(guide && Number(guide[1]) >= 0, 'the starting energy line is inside the plot')
})
