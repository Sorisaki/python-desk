// Physics stage labs and chapter opener (visual overhaul PR 1): the scoring and feedback a learner sees
// are physically right, and the markup is labelled and CSP-clean.
import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsStages } from '../public/physics-stages.mjs'
import { DRAW_STEP, drawFeedback, drawGoals, drawMarkup, drawTimes, integrate, labKinds, matchFeedback, matchMarkup, matchTargets, scoreMatch, targetAt, traceAt } from '../public/physics-stage-labs.mjs'
import { openerMarkup, openers } from '../public/physics-stage-opener.mjs'

const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-9, `${label}: ${actual} ≠ ${expected}`)
const lesson = matchTargets.find(target => target.id === 'lesson')
const sampled = (fn, step = 0.05) => Array.from({ length: Math.round(6 / step) + 1 }, (_, i) => [i * step, fn(i * step)])

test('match targets agree with the lesson trip and the trace is interpolated linearly', () => {
  near(targetAt(lesson, 1), 4, 'out at 2 m/s')
  near(targetAt(lesson, 3), 6, 'waiting')
  near(targetAt(lesson, 5), 3, 'back at 3 m/s')
  near(targetAt(matchTargets.find(t => t.id === 'speed-up'), 5), 5.5, 'curve')
  near(traceAt([[0, 0], [2, 4]], 0.5), 1, 'interpolates')
  near(traceAt([[0, 0], [2, 4]], 9), 4, 'holds the last value')
})

test('a perfect run scores 100 and each kind of mistake gets the right diagnosis', () => {
  const perfect = scoreMatch(lesson, sampled(t => targetAt(lesson, t)))
  assert.equal(perfect.score, 100)
  assert.match(matchFeedback(perfect), /matched every piece/)

  // Slow on the return: only reaches 2 m at 6 s instead of 0 m.
  const slow = scoreMatch(lesson, sampled(t => t <= 4 ? targetAt(lesson, t) : 6 - 2 * (t - 4)))
  assert.deepEqual([slow.worst.t0, slow.worst.t1], [4, 6])
  near(slow.worst.want, -3, 'target slope'); near(slow.worst.got, -2, 'learner slope')
  assert.match(matchFeedback(slow), /from 4 s to 6 s: you moved too slowly.*−3 m\/s.*−2 m\/s/)

  const wrongWay = scoreMatch(lesson, sampled(t => t <= 2 ? 2 - t : 0))
  assert.match(matchFeedback(wrongWay), /wrong way/)
  const restless = scoreMatch(lesson, sampled(t => t <= 2 ? targetAt(lesson, t) : t <= 4 ? 6 + (t - 2) : 8 - 4 * (t - 4)))
  assert.ok(restless.score < 85)
  assert.match(matchFeedback(scoreMatch(lesson, sampled(t => t <= 2 ? 2 + 2 * t : 6 + 1.5 * (t - 2)))), /stands still|too fast|wrong way/)
})

test('a drawn velocity integrates to the right displacement and distance', () => {
  assert.equal(drawTimes.length, 6 / DRAW_STEP + 1)
  const constant = integrate(drawTimes.map(() => 1))
  near(constant.x, 6, 'v = 1 m/s for 6 s'); near(constant.distance, 6, 'distance')
  const outBack = integrate(drawTimes.map(t => t < 3 ? 2 : t === 3 ? 0 : -2))
  // Out at 2 m/s, through rest at 3 s, back at 2 m/s.
  near(outBack.x, 0, 'out and back'); near(outBack.distance, 11.5, "distance out and back")
  near(integrate(drawTimes.map(t => 1), 3).x, 3, 'clipped at 3 s')
})

test('drawing feedback names the areas and whether the goal was met', () => {
  const [park, home, free] = ['park', 'home', 'free'].map(id => drawGoals.find(goal => goal.id === id))
  assert.match(drawFeedback(park, drawTimes.map(() => 5 / 6)), /^Goal reached\. .*ends at \+5 m/)
  assert.match(drawFeedback(park, drawTimes.map(() => 0.5)), /Not yet: the goal is \+5 m\..*Add area above/)
  assert.match(drawFeedback(home, drawTimes.map(() => 0)), /never got 2 m away/)
  assert.match(drawFeedback(home, drawTimes.map(t => t < 3 ? 2 : t === 3 ? 0 : -2)), /^Goal reached/)
  assert.match(drawFeedback(free, drawTimes.map(() => -1)), /below it is −6 m/)
  // Strips that cross zero are split at the crossing: alternating ±4 m/s cancels +6 m against −6 m.
  assert.match(drawFeedback(free, drawTimes.map((_, i) => i % 2 ? -4 : 4)), /above the axis is \+6 m and below it is −6 m, so the cart ends at 0 m after travelling 12 m/)
})

test('every lab a stage names exists, and lab and opener markup is labelled and CSP-clean', () => {
  const labs = Object.values(physicsStages).flatMap(def => def.labs ?? [])
  assert.ok(labs.length >= 2)
  for (const lab of labs) {
    assert.ok(labKinds[lab.kind], lab.kind)
    const markup = labKinds[lab.kind][0](lab)
    assert.doesNotMatch(markup, /\sstyle=/, lab.kind + ' has no inline style')
  }
  assert.match(matchMarkup(labs.find(l => l.kind === "match")), /role="status"/)
  assert.ok(drawMarkup(labs.find(l => l.kind === 'draw')).length > 100)
  for (const id of Object.keys(openers)) {
    const markup = openerMarkup(id)
    assert.match(markup, /<canvas [^>]*role="img" aria-label="[^"]{40,}"/)
    assert.match(markup, /data-opener-replay/)
    assert.doesNotMatch(markup, /\sstyle=/)
  }
  assert.equal(openerMarkup('nope'), '')
})
