import test from 'node:test'
import assert from 'node:assert/strict'
import { controlList } from '../public/figure-kit.mjs'
import { figureCatalog, orderTrace } from '../public/study-figures.mjs'
import { tankReading } from '../public/math-figures-dynamics.mjs'
import { weightAt } from '../public/physics-weight.mjs'

const { orders, 'dyn-stability': tank, physWeightAxes: weight } = figureCatalog
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' differs from ' + b)

// The catalogue test traverses the base controls. Also exercise every suggested comparison.
function compare(figure, values, prediction) {
  const setup = { ...values, prediction, revealed: true }
  const { question, label, reflect, values: change } = figure.followUp(setup)
  assert.ok(question && label && reflect)
  assert.equal(Object.keys(change).length, 1)
  const next = { ...values, ...change }
  for (const [key, value] of Object.entries(change)) {
    const control = controlList(figure).find(c => c.key === key)
    assert.notEqual(value, values[key])
    if (control.type === 'select') assert.ok(control.options[value])
    else assert.ok(value >= control.min && value <= control.max && (value - control.min) % (control.step ?? 1) === 0)
  }
  const { plot, result } = figure.draw({ ...setup, ...next, reference: values })
  assert.doesNotMatch(plot + result, /NaN|undefined|Infinity|on\w+=|style="/)
  return { next, plot, result }
}

test('the two products differ by exactly y, even when both go left', () => {
  for (let y = -3; y <= 3; y++) {
    for (const stage of [0, 1, 2]) {
      const { next, result } = compare(orders, { y, stage })
      assert.equal(next.stage, 2)
      assert.match(result, /ring/)
      const [x] = orderTrace(next.y, false)[2], [u] = orderTrace(next.y, true)[2]
      assert.equal(u - x, next.y)
      if (stage === 2) assert.equal(next.y, y === 0 ? 1 : y > 0 ? -y : 0)
    }
  }
})

test('each incorrect prediction becomes true at the suggested depth', () => {
  const readings = [1, 4, 9].map(tankReading)
  for (const [setting, m] of readings.entries()) {
    const outlet = [2, 4, 6][setting]
    assert.equal(m.outlet, outlet)
    assert.equal(m.rate, [1, 0, -1][setting])
    assert.equal(m.outcome, 1 + Math.sign(outlet - 4))
    for (const prediction of [0, 1, 2]) {
      const { next, plot, result } = compare(tank, { setting }, prediction)
      const other = readings[next.setting]
      assert.match(plot, /plate-ghost/)
      assert.match(result, /ring/)
      if (m.outcome !== prediction) assert.equal(other.outcome, prediction)
      else if (m.rate === 0) assert.equal((m.h - other.h) * m.capacity, 6)
      else assert.equal(other.rate, 0)
    }
  }
})

test('a rigid rotation preserves weight and complementary inclinations exchange projections', () => {
  for (let angle = 0; angle <= 60; angle += 5) {
    const m = weightAt(angle)
    near(m.length, 40)
    near(m.rebuilt[0], 0)
    near(m.rebuilt[1], -40)
    assert.ok(m.along <= 0 && m.normal < 0)
    for (const prediction of [0, 1, 2]) {
      const { next, plot, result } = compare(weight, { angle }, prediction)
      assert.match(plot, /weight-mark/)
      assert.match(result, /40 N/)
      if (angle === 30) assert.equal(next.angle, [60, 0, 45][prediction])
    }
  }
  near(weightAt(30).along, -20)
  near(weightAt(30).normal, -20 * Math.sqrt(3))
  near(weightAt(60).normal, weightAt(30).along)
  near(weightAt(45).normal, weightAt(45).along)
})
