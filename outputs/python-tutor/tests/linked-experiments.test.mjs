import test from 'node:test'
import assert from 'node:assert/strict'
import { cartMotion, figureCatalog } from '../public/study-figures.mjs'
import { secantWindow } from '../public/math-figures.mjs'
import { springState } from '../public/physics-spring.mjs'
import { shmCoefficients } from '../public/math-figures-physics-calculus.mjs'
import { comparisonKey, comparisonRoute, takeComparison } from '../public/study-links.mjs'

const { cart, secant, physSpringPeriod, mpOscillator } = figureCatalog
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, x + ' differs from ' + y)

test('three interpolations through identical samples account for all three predictions', () => {
  const start = { model: 0, time: 5 }
  for (let prediction = 0; prediction <= 2; prediction++) {
    const hidden = cart.draw({ ...start, prediction, revealed: false })
    assert.doesNotMatch(hidden.plot + hidden.result, /cart-fill|displacement|distance/)
    const { values } = cart.followUp({ ...start, prediction })
    assert.deepEqual(values, { model: prediction === 1 ? 2 : 1 })
    const outcome = cartMotion(5, prediction === 2 ? 0 : values.model)
    assert.equal(outcome.position, [-4, 0, 4][prediction])
    assert.equal(outcome.distance, [4, 4, 8][prediction])
  }
  for (let i = 0; i <= 20; i++) {
    const time = i / 4
    const left = time <= 2 ? 2 * time - time ** 2 / 2 : 2
    const after = Math.max(0, time - 2)
    for (let model = 0; model <= 2; model++) {
      const negative = model === 1 ? 2 * Math.min(2, time) : left
      const positive = [2 * after ** 2 / 3, 0, 2 * Math.max(0, time - 4) ** 2][model]
      const m = cartMotion(time, model)
      near(m.position, positive - negative)
      near(m.distance, positive + negative)
      const state = { model, time, prediction: 0, revealed: true }
      const reference = { model: (model + 1) % 3, time: 5 }
      const { plot, result } = cart.draw({ ...state, reference })
      assert.equal((plot.match(/class="plate-marker"/g) ?? []).length, 3)
      assert.match(result, /at the same time/)
    }
  }
})

test('a symmetric chord has identical slope at a corner and a smooth minimum, unlike the one-sided estimates', () => {
  for (let n = 1; n <= 16; n++) {
    const h = n / 8
    for (const [curve, a, b, c] of [[0, 4 - h, 4 + h, 4], [1, -1, 1, 0], [2, -h, h, 0]]) {
      const { left, right, central } = secantWindow(h, curve)
      assert.deepEqual([left.slope, right.slope, central], [a, b, c])
      for (const side of [0, 1]) {
        const reference = { curve, side, h }
        assert.deepEqual(secant.followUp(reference).values, { side: 1 - side })
        const result = secant.draw({ curve, h, side: 1 - side, reference })
        assert.match(result.plot, /motion-across/)
        assert.match(result.detail, [/approach 4/, /no instantaneous velocity/, /stop for an instant/][curve])
      }
    }
  }
})

test('scrubbing clamps and snaps to legal steps at any pointer position', () => {
  for (const f of [cart, secant, physSpringPeriod]) {
    for (let x = -70; x <= 400; x += 0.5) {
      for (const [k, v] of Object.entries(f.scrub.values(x))) {
        const c = f.controls.find(control => control.key === k)
        if (c.options) assert.ok(c.options[v])
        else {
          assert.ok(v >= c.min && v <= c.max)
          assert.equal((v - c.min) % c.step, 0)
        }
      }
    }
  }
})

test('reversing velocity reflects the release and runs the motion backwards with unchanged energy', () => {
  for (const cm of [-4, -2, 0, 2, 4]) for (const speed of [-0.6, -0.3, 0, 0.3, 0.6]) {
    const reference = { cm, speed, cycle: 30 }
    const v = physSpringPeriod.followUp(reference).values.speed
    assert.equal(v, speed ? -speed : 0.3)
    assert.equal(mpOscillator.followUp({ v0: speed }).values.v0, v)
    const a = cm / 100
    const maths = shmCoefficients(a, v, 20)
    for (const fraction of [0, 0.125, 0.25, 0.5, 0.75, 1]) {
      const m = springState(a, v, fraction)
      near(m.x, maths.position(m.t))
      near(m.A, Math.sqrt(a ** 2 + (v / 20) ** 2))
      near(m.phase, -maths.phase)
      if (speed) {
        const earlier = springState(a, speed, -fraction)
        near(m.x, earlier.x)
        near(m.v, -earlier.v)
        near(m.energy, earlier.energy)
      }
    }
    const drawn = physSpringPeriod.draw({ ...reference, speed: v, reference, prediction: 1, revealed: true })
    assert.match(drawn.plot, /release-square/)
    assert.doesNotMatch(drawn.plot + drawn.result + drawn.detail, /undefined|NaN|Infinity/)
  }
  assert.equal(shmCoefficients(0, 0, 1).phase, null)
  assert.match(mpOscillator.draw({ x0: 0, v0: 0, w: 1 }).result, /no defined phase/)
  const first = { x0: 0.5, v0: 1.5, w: 1 }
  assert.match(mpOscillator.draw({ x0: 0, v0: 0, w: 6, reference: first }).plot, /1.75/)
})

test('fresh cases distinguish signed displacement, limiting slopes, amplitude and a quarter turn', () => {
  const answer = (f, s) => {
    const { choices, answer, question } = f.transfer(s)
    assert.ok(question && choices.every(([label, hint]) => label && hint))
    assert.equal(new Set(choices.map(c => c[1])).size, choices.length)
    return choices[answer][0]
  }
  assert.equal(answer(cart, { prediction: 0 }), 'Neither finish')
  assert.equal(answer(cart, { prediction: 1 }), '6 m')
  assert.equal(answer(secant, { curve: 0 }), '6 m/s')
  assert.equal(answer(secant, { curve: 2 }), 'Zero average velocity')
  assert.equal(answer(physSpringPeriod, { reference: { speed: 0 } }), '0.08 m')
  assert.equal(answer(mpOscillator, { reference: { v0: 0.4 } }), '−4 cm')
  near(shmCoefficients(0.03, -0.4, 10).position(Math.PI / 20), -0.04)
})

test('a comparison is consumed once, only on the paired route and only with valid settings', () => {
  const path = '/physics#learn/physics-motion@1/physics-samples'
  const pair = comparisonRoute(path)
  assert.equal(comparisonRoute(pair.target).target, path)
  assert.equal(comparisonRoute(path + '/from-another-lesson'), undefined)
  const state = { values: { time: 1.25, model: 1 }, reference: { time: 4.25, model: 0 }, prediction: 1 }
  const data = new Map()
  const storage = { getItem: k => data.get(k), removeItem: k => data.delete(k) }
  const take = () => takeComparison(storage, path, cart, 500)
  const put = extra => data.set(comparisonKey, JSON.stringify({ ...state, destination: path, sent: 100, ...extra }))
  put({})
  assert.deepEqual(take(), state)
  assert.equal(take(), undefined)
  for (const change of [{ destination: pair.target }, { sent: -60000 }, { sent: 5000 }, { prediction: 5 },
    { reference: { time: 1.125, model: 0 } }, { values: { time: 3, model: 3 } }, { values: { time: '1', model: 0 } },
    { values: { ...state.values, revealed: true } }, { values: null }]) {
    put(change)
    assert.equal(take(), undefined)
    assert.equal(data.size, 0)
  }
  data.set(comparisonKey, '{')
  assert.equal(take(), undefined)
  assert.equal(data.size, 0)
})
