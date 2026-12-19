import test from 'node:test'
import assert from 'node:assert/strict'
import { physicsMathBook as book } from '../public/math-book-physics.mjs'
import { appliedFigures, chargeSteps, spinEnergy, thermalPair } from '../public/math-figures-physics-applied.mjs'
import { methods } from '../public/math-methods-review.mjs'

const close = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a-b) < tolerance, a + ' vs ' + b)

test('every textbook distractor has its own feedback and every application has a route back', () => {
  for (const chapter of book.chapters) for (const { id, check } of chapter.parts) {
    if (!check) continue
    const messages = check.choices.map((_, i) => i === check.correct ? check.explain : check.mistakes[i])
    assert.ok(messages.every(Boolean), id)
    assert.equal(new Set(messages).size, messages.length, id)
  }
  for (const part of book.chapters.at(-1).parts) {
    assert.ok(part.related.some(([id]) => id !== 'mp-applied'), part.id)
  }
})

test('capacitor steps retain the predicted gap and all four samples stay on the axes', () => {
  for (const [setting, ms] of [15, 5, 10, 20, 22].entries()) {
    chargeSteps(ms).forEach((value, i) => close(1-value, (1-ms/10)**i))
    const { plot } = appliedFigures.chargeSteps.draw({ setting, prediction: 0, revealed: true })
    const points = plot.match(/study-vector" points="([^"]+)"/)[1].split(' ')
    assert.equal(points.length, 5)
    for (const point of points) {
      const y = Number(point.split(',')[1])
      assert.ok(y >= 32 && y <= 174)
    }
  }
  assert.ok(chargeSteps(15)[1] > 1 && 1-Math.exp(-1.5) < 1)
})

test('fixed angular momentum permits both signs of energy change only at the intermediate moment', () => {
  for (const i of [1, 2, 3]) for (const j of [1, 2, 3]) {
    close(spinEnergy(i,j,0), 2/i)
    close(spinEnergy(i,j,45), 1/i+1/j)
    assert.equal(Math.sign(spinEnergy(i,j,1)-2/i), Math.sign(i-j))
  }
  for (const n of [3,4,5,6]) {
    const { prompt } = methods['mp-lin-principal-axes'](n)
    const [a,b,c] = prompt.match(/\d+/g).map(Number)
    assert.ok(a < b && b < c && c <= a+b)
  }
})

test('boundary quadrature recovers both meters even when the local velocities change', () => {
  const matrices = [[2,2,-2,0], [2,2,-2,2], [1,1,-1,1], [1,3,-1,1], [2,1,-1,2]]
  for (const [setting, [a,b,c,d]] of matrices.entries()) {
    let flux = 0, circulation = 0
    for (let i = 0; i < 128; i++) {
      const x = 2*Math.cos(i*Math.PI/64), y = 2*Math.sin(i*Math.PI/64)
      const u = a*x+b*y, v = c*x+d*y
      flux += (x*u+y*v)/64
      circulation += (x*v-y*u)/64
    }
    const { result } = appliedFigures.hiddenFlow.draw({ setting, prediction: 0, revealed: true })
    assert.ok(result.includes('Flux is ' + Math.round(flux) + 'π and circulation is −' + Math.round(-circulation) + 'π'))
  }
})

test('both thermal balances hold and the final bias meets the design bound', () => {
  for (const c of [2,10,30,60]) for (const t of [0,1,5,40]) {
    const [p,s] = thermalPair(c,t)
    close(c*p + 30*s, c*20 + 30*60)
    const h = 1e-5
    const rate = i => (thermalPair(c,t+h)[i] - thermalPair(c,t-h)[i])/(2*h)
    close(c*rate(0), 1.5*(s-p), 1e-6)
    close(30*rate(1), -1.5*(s-p), 1e-6)
  }
  close(thermalPair(10/13, Infinity)[0], 59)
  assert.ok(thermalPair(1, Infinity)[0] < 59)
})

test('field-mystery feedback notes that equal cross derivatives cancel in the curl', () => {
  const part = book.chapters.at(-1).parts.find(entry => entry.id === 'field-mystery')
  assert.ok(part)
  assert.doesNotMatch(part.check.explain, /no cross derivative/i)
  assert.match(part.check.explain, /equal cross derivatives/i)
  assert.match(part.check.explain, /curl/i)
})
