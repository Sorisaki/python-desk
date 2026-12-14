import test from 'node:test'
import assert from 'node:assert/strict'
import { mathBooks } from '../public/math-model.mjs'
import { transferFigures, lag, radialField, velocityError, wheelSpeeds } from '../public/math-figures-physics-transfer.mjs'
import { reviewSession, transfers } from '../public/math-methods-review.mjs'

const close = (a, b, tolerance = 1e-9) => assert.ok(Math.abs(a-b) < tolerance, a + ' vs ' + b)
const chapters = mathBooks['physics-maths'].chapters

test('every transfer has one section, a runnable experiment and differentiated feedback', () => {
  const parts = chapters.flatMap(c => c.parts)
  for (const [id, f] of Object.entries(transferFigures)) {
    const [name] = f.places.parts
    const matches = parts.filter(p => p.id === name)
    assert.equal(matches.length, 1, id)
    const [{ example, worked, questions, check }] = matches
    assert.ok(example.prediction && example.observed && worked.length === 2 && questions.length >= 3)
    assert.equal(new Set([check.explain, ...Object.values(check.mistakes)]).size, 3)
    assert.ok(transfers[name])
    const answers = { probeLag: [6,2,10], meterBias: [100,20,500], cloudField: [4,8,2], wheelPair: [10,4,13] }[id]
    for (const [setting, answer] of answers.entries()) {
      const draw = (guess, revealed) => f.draw({ setting, prediction: [guess], revealed })
      assert.deepEqual(draw(answer, false), draw(0, false))
      assert.doesNotMatch(draw(0, false).plot, /study-curve/)
      assert.match(draw(answer, true).result, /^Correct\./)
      assert.match(draw(answer+1, true).result, /^You predicted/)
    }
  }
})

test('step the thermal balance directly and check convergence to the ramp solution', () => {
  for (const tau of [1,3,5]) {
    let reading = 20
    const dt = 0.0001
    for (let step = 0; step < 120000; step++) reading += dt*(20 + 2*step*dt - reading)/tau
    close(lag(tau,0),0)
    close(44-reading, lag(tau,12), 0.0001)
    close(lag(tau,500), 2*tau)
  }
})

test('perturb the original projection rows and recover both errors', () => {
  for (const s of [0.02,0.1,0.5]) {
    const c = Math.sqrt(1-s*s)
    for (const bias of [0,5,10]) {
      const error = velocityError(s,bias)
      const a = 31*c + (22+error)*s, b = 31*c - (22+error)*s
      close(a-(31*c + 22*s), bias)
      close(b-(31*c - 22*s), -bias)
      close((a+b)/(2*c),31)
    }
  }
})

test('Gauss flux matches shell integration and stays constant outside the cloud', () => {
  for (const p of [0,1,2,3]) {
    const total = 4**(p+3)/(p+3)
    for (const r of [0,1,2,3,4,5,8]) {
      let inside = 0
      const dr = Math.min(r,4)/10000
      for (let i = 0; i < 10000; i++) inside += ((i+0.5)*dr)**(p+2)*dr
      close(radialField(p,r)*r*r/(16*4*4), inside/total, 2e-8)
    }
  }
})

test('signed velocities conserve angular momentum and satisfy the dissipative power law', () => {
  for (const b of [-16,0,8]) {
    assert.deepEqual(wheelSpeeds(b,0), [16,b])
    const energy = t => {
      const [u,v] = wheelSpeeds(b,t)
      return (u*u+3*v*v)/2
    }
    for (const t of [0,1,2,3,4]) {
      const [u,v] = wheelSpeeds(b,t)
      close(u+3*v,16+3*b)
      const h = 1e-5
      close((energy(t+h)-energy(t-h))/(2*h), -0.75*Math.LN2*(u-v)**2, 1e-7)
    }
  }
  close(wheelSpeeds(-16,Math.log2(3))[0], 0)
})

test('the new situations set retries with a new problem and points back to unique derivations', () => {
  const ids = ['probe-lag','meter-bias','cloud-field','wheel-pair']
  assert.deepEqual(Object.keys(transfers), ids)
  for (const n of [3,4,5,6]) {
    const answers = [3*n, 5/(1/n), 8*n/2**3, (2*6*n - 2*3*n)/3]
    ids.forEach((id,i) => {
      const { answer, slips } = transfers[id](n)
      close(answer, answers[i])
      assert.equal(new Set([answer,...slips.map(([v]) => v)]).size, 3)
      assert.equal(chapters.flatMap(c => c.parts).filter(part => part.id === id).length, 1)
    })
  }
  const set = reviewSession(ids)
  set.advance(true)
  set.advance(false)
  set.advance(false)
  assert.equal(set.current.id, ids[0])
  assert.equal(set.current.answer, 12)
  set.advance(true)
  set.advance(false)
  assert.deepEqual(set.summary, { remaining: 0, independent: 3, revisit: [ids[0]] })
})
