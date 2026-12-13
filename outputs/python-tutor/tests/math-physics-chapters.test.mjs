import assert from 'node:assert/strict'
import test from 'node:test'
import { mathBooks, mathTrack, bookOrigin, mathReturn, mathReadingURL, strands } from '../public/math-model.mjs'

const strand = strands.find(item => item.id === 'physics-maths')
const book = mathBooks[strand.id]
const chapters = book.chapters.filter(c => c.topic)
const plot = id => chapters.find(c => c.id === 'mp-' + id).parts[1].graph.curves.map(c => c.points)
const close = (value, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(value - expected) < tolerance, value + ' vs ' + expected)

test('each lesson has a prediction, a model and a new problem set with intact returns and distinct feedback', () => {
  assert.deepEqual(chapters.map(c => c.id), strand.blocks.map(b => b.id))
  assert.equal(new Set(chapters.map(c => c.topic)).size, chapters.length)
  assert.deepEqual(book.groups.slice(0, -1).flatMap(g => g.chapters), chapters.map(c => c.id))
  for (const c of chapters) {
    const [opening, model] = c.parts
    const { check, margin, source } = opening
    const end = c.parts.at(-1)
    assert.ok(new URL((margin?.source ?? source)[1]).protocol === 'https:')
    assert.equal(new Set(check.choices).size, 3)
    assert.equal(new Set([check.explain, ...Object.values(check.mistakes)]).size, 3)
    for (const i of check.choices.keys()) if (check.correct !== i) assert.ok(check.mistakes[i])
    assert.equal(model.worked.length, 2)
    assert.ok(end.questions.length >= 3 && end.questions.every(([q, a]) => q && a))
    assert.equal(mathTrack.bank.find(task => task.id === c.practice).objective, c.id)
    for (const part of [opening, model, end]) {
      const [url] = mathReturn(strand, bookOrigin(c, part.id, c.id))
      assert.equal(url, mathReadingURL(strand, c.id, c.id, part.id))
    }
  }
})

function integral(points) {
  return points.slice(1).reduce((total, [x, y], i) => total + (x - points[i][0]) * (y + points[i][1]) / 2, 0)
}

test('graph areas predict the photographed impulse, coasting distance and work difference', () => {
  for (const pulse of plot('calc-ftc-substitution')) close(integral(pulse) / 1000, 15, 0.001)
  const [first, second] = plot('calc-first-order-ode')
  for (const speed of [first, second]) close(speed.find(([time]) => time === 2)[1], 3)
  close(integral(first), 6 * (2 / Math.log(2)) * 15 / 16, 0.002)
  close(integral(second), 12 * Math.log(5), 0.002)
  const [bent, straight] = plot('calc-line-integral')
  close(3 * (integral(straight) - integral(bent)), 1, 0.0001)
})

test('room-frame tracks separate after release and both cart signals satisfy the original force balances', () => {
  const [guided, released] = plot('lin-rotation')
  assert.deepEqual(guided[0], released[0])
  for (const [i, [x, y]] of guided.entries()) {
    const time = i / 120
    close(Math.hypot(x, y), 0.3 + 0.4 * time)
    close(Math.atan2(y, x), 2 * time)
  }
  close(released[1][0], 0.3 + 0.4 * 0.5)
  close(released[1][1], 0.6 * 0.5)
  const carts = plot('lin-symmetric')
  close(carts[0][0][1], 6)
  close(carts[1][0][1], 0)
  close(carts[0].at(-1)[1], 0)
  close(carts[1].at(-1)[1], -6)
  for (const [i, cart] of carts.entries()) {
    const dt = Math.PI * cart[1][0]
    for (let j = 1; j < cart.length - 1; j++) {
      const x = cart[j][1], other = carts[1 - i][j][1]
      const acceleration = (cart[j - 1][1] + cart[j + 1][1] - 2 * x) / dt ** 2
      close(acceleration, -4 * x + 6 * (other - x), 0.013)
    }
  }
})

test('ring power agrees with pixel weighting and the finite wire encloses only its swept current', () => {
  const [pixels, rings] = plot('field-rings')
  const weighted = pixels.map(([r, intensity]) => r * intensity)
  rings.forEach(([, y], i) => close(y, weighted[i] / Math.max(...weighted), 0.0001))
  const [field, circulation] = plot('field-hole')
  field.forEach(([r, b], i) => {
    close(r * b, circulation[i][1])
    close(r * b, r > 1 ? 1 : r ** 2)
  })
})
