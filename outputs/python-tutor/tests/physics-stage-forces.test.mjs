// Forces chapter stages and labs (visual overhaul): the models reproduce the lesson's numbers, the labs judge
// a learner's diagram and motion correctly, and explain-it-back spots the ideas it lists.
import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsBook } from '../public/physics-course.mjs'
import { physicsStages } from '../public/physics-stages.mjs'
import { explainCompare, initialState, stageMarkup } from '../public/physics-stage.mjs'
import { boxLesson, carAt, crateLesson, curveModel, deltaV, leavesRoad, partnerOf, pullModel, components, pushModel, systemForces } from '../public/physics-stages-forces.mjs'
import { cutFeedback, fbdCheck, puckAt, slipStep } from '../public/physics-stage-labs-forces.mjs'
import { openerMarkup } from '../public/physics-stage-opener.mjs'

const near = (actual, expected, label, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} ≠ ${expected}`)
const lesson = id => physicsBook.chapters.flatMap(chapter => chapter.parts).find(part => part.id === id).lesson.join(' ')

test('system stage: the table pushes 30 N on the box and changing the system keeps the physics', () => {
  const sum = system => systemForces(system).reduce((total, force) => total + force.fy, 0)
  for (const system of ['box', 'book', 'both']) near(sum(system), 0, system + ' is balanced')
  assert.equal(systemForces('box').find(force => force.by === 'table').fy, 30)
  assert.ok(!systemForces('box').some(force => force.by === 'Earth' && force.on === 'book'), 'the book’s weight is not on the box')
  assert.deepEqual(systemForces('both').map(force => Math.abs(force.fy)), [30, 30])
  const partner = partnerOf(systemForces('box')[1])
  assert.deepEqual([partner.by, partner.on, partner.fy], ['box', 'book', 10])
  assert.match(lesson('physics-system'), /table must push up with 30 N/)
})

test('rope stage: (12, 5) N, N = 35 N, a = 2 m/s²; level rope gives about 4.6 N and 2.1 m/s²; best angle tan θ = μ', () => {
  const tilted = pullModel(crateLesson)
  near(tilted.tx, 12, 'Tx', 1e-9); near(tilted.ty, 5, 'Ty', 1e-9); near(tilted.N, 35, 'N', 1e-9); near(tilted.f, 4, 'friction', 1e-9); near(tilted.ax, 2, 'a', 1e-9)
  const level = pullModel({ ...crateLesson, angle: 0 })
  near(level.N, 40, 'level N'); near(level.f, 4.6, 'level friction', 0.05); near(level.ax, 2.1, 'level a', 0.02)
  const best = pullModel({ ...crateLesson, angle: tilted.best })
  for (const angle of [0, 3, 10, 22.6, 40]) assert.ok(best.ax >= pullModel({ ...crateLesson, angle }).ax - 1e-12, 'peak at ' + angle)
  near(Math.tan(tilted.best * Math.PI / 180), crateLesson.mu, 'tan θ = μ')
  const steep = pullModel({ ...crateLesson, T: 50, angle: 60 })
  assert.ok(steep.lifts); near(steep.N, 0, 'lift-off N')
  // Tilted axes change the components, not the vector.
  const [a, b] = components([12, 5], 30)
  near(Math.hypot(a, b), 13, 'length kept')
  near(components([12, 5], crateLesson.angle)[1], 0, 'rope lies along x′', 1e-9)
})

test('contact stage: 20 N gives 20 N static friction, 30 N slides against 15 N at 3 m/s²', () => {
  const rest = pushModel(20), slide = pushModel(30)
  assert.equal(rest.slides, false); assert.equal(rest.f, 20); assert.equal(rest.limit, 25)
  assert.equal(slide.slides, true); near(slide.f, 15, 'kinetic'); near(slide.a, 3, 'a')
  assert.equal(pushModel(25).slides, false, 'at the limit it still holds')
  assert.match(lesson('physics-contact'), /friction is exactly 20 N, not 25 N/)
  assert.equal(boxLesson.m, 5)
})

test('curve stage: 2000 N at 10 m/s, 8000 N at 20 m/s, and Δv turns inward as Δt shrinks', () => {
  const slow = curveModel(10), fast = curveModel(20)
  assert.deepEqual([slow.a, slow.need, slow.holds], [2, 2000, true])
  assert.deepEqual([fast.need, fast.holds], [8000, false])
  near(fast.path, 400000 / 7000, 'runs wide on the widest circle the grip allows')
  assert.equal(leavesRoad(10), Infinity)
  assert.ok(leavesRoad(20) > 1 && leavesRoad(20) < 6, 'leaves the road within a few seconds')
  const start = carAt(10, 0)
  near(start.x, 50, 'starts at r'); near(Math.hypot(carAt(10, 7).x, carAt(10, 7).y), 50, 'stays on the curve')
  const big = deltaV(10, 2, 3), small = deltaV(10, 2, 0.25)
  assert.ok(small.off < big.off && small.off < 2, 'direction closes on the centre')
  near(small.rate, 2, 'Δv/Δt → v²/r', 0.01)
  assert.match(lesson('physics-circular'), /2000 N/); assert.match(lesson('physics-circular'), /8000 N/)
})

test('free-body builder: right diagrams pass, and each wrong arrow gets the right reason', () => {
  assert.equal(fbdCheck('box', ['earth-box', 'book-box', 'table-box'], 30).perfect, true)
  assert.equal(fbdCheck('book', ['earth-book', 'box-book'], 20).perfect, true)
  assert.equal(fbdCheck('both', ['earth-box', 'earth-book', 'table-box'], 30).perfect, true)
  const fake = fbdCheck('box', ['earth-box', 'book-weight-on-box', 'table-box'], 30)
  assert.match(fake.notes.find(note => note.id === 'book-weight-on-box').text, /no such force/)
  assert.ok(fake.notes.some(note => note.kind === 'missing' && note.id === 'book-box'))
  const partner = fbdCheck('box', ['earth-box', 'book-box', 'table-box', 'box-table'], 30)
  assert.match(partner.notes[0].text, /acts on the table.*third-law partner/)
  const internal = fbdCheck('both', ['earth-box', 'earth-book', 'table-box', 'book-box'], 30)
  assert.match(internal.notes[0].text, /internal/)
  const weightOnly = fbdCheck('box', ['earth-box', 'book-box', 'table-box'], 20)
  assert.equal(weightOnly.notes[0].misconception, 'phys.contact-equals-weight')
})

test('slip lab: it takes more than 25 N to start the box and 15 N keeps it sliding steadily', () => {
  let state = { v: 0, sliding: false }
  state = slipStep(state, 24, 0.1); assert.equal(state.sliding, false); assert.equal(state.f, 24)
  state = slipStep(state, 26, 0.1); assert.equal(state.sliding, true); near(state.a, 11 / 5, 'breakaway a')
  const steady = slipStep({ ...state, v: 2 }, 15, 0.1); near(steady.a, 0, 'steady'); near(steady.v, 2, 'keeps going')
  let coast = { v: 1, sliding: true }
  for (let i = 0; i < 30; i++) coast = slipStep(coast, 0, 0.05)
  assert.equal(coast.sliding, false, 'friction stops it once you let go'); assert.equal(coast.v, 0)
})

test('cut lab: after the cut the puck leaves along the tangent, never outward', () => {
  const tc = 0.6
  const cut = puckAt(tc, tc), later = puckAt(tc + 0.5, tc)
  const radial = [cut.x, cut.y], step = [later.x - cut.x, later.y - cut.y]
  near(radial[0] * step[0] + radial[1] * step[1], 0, 'path is perpendicular to the radius at the cut', 1e-9)
  near(Math.hypot(...step), 2, 'speed 4 m/s for 0.5 s')
  assert.match(cutFeedback('tangent'), /As you predicted/)
  assert.match(cutFeedback('out'), /centrifugal/)
})

test('explain-it-back finds the ideas a learner mentions, and every Forces stage and opener is labelled', () => {
  const def = physicsStages['physics-system']
  const found = explainCompare(def.explain, 'Earth pulls on the book so it belongs on the book; the box only feels the contact force.')
  assert.deepEqual(found.ideas.map(idea => idea.found), [true, true, true])
  assert.equal(explainCompare(def.explain, 'no idea').empty, true)
  for (const id of ['physics-system', 'physics-components', 'physics-contact', 'physics-circular']) {
    const stage = physicsStages[id]
    assert.ok(stage.explain && stage.labs?.length !== 0, id + ' has explain-it-back')
    assert.doesNotMatch(stageMarkup(stage, initialState(stage)), /\sstyle=/)
  }
  assert.match(openerMarkup('physics-forces'), /aria-label="Animation: a book on a box/)
})

test('curve stage at 20 m/s shows the needed and the actual acceleration separately', () => {
  const def = physicsStages['physics-circular']
  const view = def.view({ ...initialState(def), v: 20, t: 1, revealed: true, _step: 4 }, { w: 560 })
  assert.match(view.equation, /needed:\s.*8<\/mn>.*actual:\s.*7<\/mn>.*57\.1/s)
  assert.match(view.summary, /actual acceleration is 7 m\/s², not the 8 m\/s²/)
  assert.doesNotMatch(def.view({ ...initialState(def), v: 10 }, { w: 560 }).equation, /actual/)
})

test('prediction verdicts follow the stage’s current model after a Python edit', () => {
  const contact = physicsStages['physics-contact']
  const heavy = { ...initialState(contact), m: 10 }
  assert.match(contact.predict.verdict(heavy, [20, 30]), /Right for 20 N.*Right for 30 N: the box stays at rest/)
  assert.match(contact.predict.verdict(initialState(contact), [20, 15]), /Right for 20 N.*Right for 30 N: past the 25 N limit/)
  assert.match(contact.predict.verdict(initialState(contact), [25, 15]), /not 25 N: that is only the most/)
  const pull = physicsStages['physics-components']
  assert.match(pull.predict.verdict({ ...initialState(pull), T: 20 }, [40, 35, 28]), /N = 40 − 20 sin θ/)
})

test('calculus and linear algebra on the Forces stages: tilted axes are an orthonormal change of basis, da/dθ vanishes at the best angle, and a rotating r gives −ω²r', () => {
  const pull = physicsStages['physics-components']
  const tilted = pull.view({ ...initialState(pull), ...pull.steps[4].set }, { w: 560 }).equation
  assert.match(tilted, /<msup><mi>R<\/mi><mrow><mi mathvariant="normal">T<\/mi><\/mrow><\/msup>/, 'shows Rᵀ')
  assert.match(tilted, /<mn class="q-acceleration">8(\.00)?<\/mn>/, 'the net force keeps its length, 8 N')
  // Rotation preserves the length of every vector.
  for (const tilt of [0, 17, 45, 60]) near(Math.hypot(...components([7, -3], tilt)), Math.hypot(7, -3), 'length at ' + tilt + '°', 1e-12)
  const best = pull.view({ ...initialState(pull), ...pull.steps[3].set, angle: pullModel({ ...crateLesson }).best }, { w: 560 }).equation
  assert.match(best, /level: the best angle/)
  assert.match(pull.view({ ...initialState(pull), ...pull.steps[2].set, angle: 30 }, { w: 560 }).equation, /past the peak/)
  const curve = physicsStages['physics-circular']
  const eq = curve.view({ ...initialState(curve), ...curve.steps[2].set }, { w: 560 }).equation
  assert.match(eq, /<mo>˙<\/mo>/, 'ṙ = ωJr')
  assert.match(eq, /<mn>0\.20<\/mn>|<mn>0\.2<\/mn>/, 'ω = v/r = 0.2 rad/s')
  assert.doesNotMatch(curve.view({ ...initialState(curve), ...curve.steps[4].set }, { w: 560 }).equation, /J/, 'no circular-motion rows once the car runs wide')
})

test('tilted axes past the rope keep the sign of the rope’s first component', () => {
  const pull = physicsStages['physics-components']
  const eq = pull.view({ ...initialState(pull), ...pull.steps[4].set, tilt: 60 }, { w: 560 }).equation
  assert.match(eq, /<mi>y′<\/mi><\/mrow><\/msub><mo>=<\/mo><mo>−<\/mo><mn class="q-force">7\.9<\/mn>/)
})

test('a frictionless floor still draws the magnified contact', () => {
  const push = physicsStages['physics-contact']
  for (const P of [0, 10]) {
    const html = stageMarkup(push, { ...initialState(push), muS: 0, muK: 0, P })
    assert.doesNotMatch(html, /NaN/, `push ${P} N`)
  }
})
