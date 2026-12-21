import test from 'node:test'
import assert from 'node:assert/strict'
import { createGuidedLessons, drillChecks, evaluateCheck, guidedLessons, lessonChecks, readNumber } from '../public/guided-lesson.mjs'
import { readAnswer } from '../public/guided-answers.mjs'
import { drawn, nudge, sketchMarkup, sketchResult, stroke } from '../public/guided-sketch.mjs'
import { atMat, brakeModel, chase, clocks, gapSteps, probeMemory, turns, coast, handSteps, relaxationArt, relaxationFigures, slackStart, standReadings, tea, waterDrop } from '../public/math-figures-relaxation.mjs'
import { relaxationDrill } from '../public/math-lesson-relaxation.mjs'
import { strands } from '../public/math-model.mjs'

const mathLearnById = Object.fromEntries(strands.flatMap(strand => strand.blocks).map(block => [block.id, block]))
const lesson = guidedLessons['mp-calc-first-order-ode']
const checks = lessonChecks(lesson)
const check = id => checks.find(entry => entry.id === id)
const near = (actual, expected, tolerance, message) => assert.ok(Math.abs(actual - expected) <= tolerance, (message ?? '') + ' expected ' + expected + ', got ' + actual)

// Integrate an equation directly, so the answers are not checked against the formulas the lesson derives.
function solve(rate, start, end, steps = 4000) {
  const h = end / steps
  let y = start, area = 0
  for (let i = 0; i < steps; i++) {
    const a = rate(y), b = rate(y + h * a / 2), c = rate(y + h * b / 2), d = rate(y + h * c)
    const next = y + h * (a + 2 * b + 2 * c + d) / 6
    area += h * (y + next) / 2
    y = next
  }
  return { y, area }
}
// The time at which a solution first crosses a value.
function reach(rate, start, value, limit) {
  let low = 0, high = limit
  const before = Math.sign(start - value)
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2
    if (Math.sign(solve(rate, start, middle, 600).y - value) === before) low = middle
    else high = middle
  }
  return low
}
const ride = v => (70 * 9.8 - 350 * v) / 70
// The same method for an equation whose right-hand side also depends on time.
function follow(rate, start, end, steps = 4000) {
  const h = end / steps
  let x = start
  for (let i = 0; i < steps; i++) {
    const t = i * h, a = rate(t, x), b = rate(t + h / 2, x + h * a / 2), c = rate(t + h / 2, x + h * b / 2), d = rate(t + h, x + h * c)
    x += h * (a + 2 * b + 2 * c + d) / 6
  }
  return x
}
const part = kind => [...lesson.opening, ...lesson.closing].flatMap(section => section.parts).find(entry => entry[kind])?.[kind]

const store = (draft, saved = []) => ({ checkpointDraft: () => draft, saveCheckpoint: (item, value) => saved.push([item, structuredClone(value)]) })
const page = draft => {
  const { map, opening, closing } = createGuidedLessons({ main: { addEventListener() {} }, store: store(draft), rerender() {} }).view(mathLearnById[lesson.block])
  return map + opening + closing
}
// Every string a learner can read in the lesson data.
const strings = value => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : []

test('a guided lesson belongs to a real block and gives every check its own id', () => {
  for (const [id, entry] of Object.entries(guidedLessons)) {
    assert.equal(entry.block, id)
    assert.ok(mathLearnById[id], id + ' is not a lesson')
    assert.ok(Number.isInteger(entry.version) && entry.version > 0)
    const ids = lessonChecks(entry).map(item => item.id)
    assert.equal(new Set(ids).size, ids.length)
    const sections = [...entry.opening, ...entry.closing].map(section => section.id)
    assert.equal(new Set(sections).size, sections.length)
  }
})

test('the rendered lesson is complete: unique ids, labelled inputs, real links, no raw markup', () => {
  const html = page()
  assert.doesNotMatch(html, /undefined|NaN|\[object|\$|\*\*/)
  assert.doesNotMatch(html, / style=| on[a-z]+=/)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
  assert.equal(new Set(ids).size, ids.length)
  for (const [, target] of html.matchAll(/<label[^>]* for="([^"]+)"/g)) assert.ok(ids.includes(target), 'no field for ' + target)
  for (const [, target] of html.matchAll(/data-gl-jump="([^"]+)"/g)) assert.ok(ids.includes(target), 'no section ' + target)
  const links = [...html.matchAll(/href="\/math#learn\/math-physics@1\/([^"]+)"/g)].map(match => match[1])
  assert.ok(links.length >= 2)
  for (const id of links) assert.ok(mathLearnById[id], 'dead link to ' + id)
  for (const { id } of checks) assert.ok(html.includes('data-gl-check="' + id + '"'), id + ' is not drawn')
})

test('every number check accepts its answer, and its rounded answer, and rejects each diagnosed slip with its own reply', () => {
  for (const item of checks.filter(entry => entry.kind === 'number')) {
    const places = Math.abs(item.answer) >= 100 ? 0 : Math.abs(item.answer) >= 10 ? 1 : 2
    assert.equal(evaluateCheck(item, String(item.answer)).ok, true, item.id)
    const rounded = item.roundUp ? Math.ceil(item.answer).toString() : item.answer.toFixed(places)
    assert.equal(evaluateCheck(item, rounded).ok, true, item.id + ' rejects its rounded answer ' + rounded)
    assert.ok(item.right && item.hint && item.wrong.length, item.id + ' needs a reply, a hint and a diagnosed slip')
    for (const [value, reply] of item.wrong) {
      const result = evaluateCheck(item, String(value))
      assert.deepEqual([result.ok, result.say], [false, reply], item.id + ' at ' + value)
    }
    const stray = evaluateCheck(item, '987654')
    assert.deepEqual([stray.ok, stray.say, stray.diagnosed], [false, item.hint, false])
    assert.ok(evaluateCheck(item, '').missing && evaluateCheck(item, 'fast').missing)
  }
})

test('every choice explains each option and has exactly one right answer', () => {
  for (const item of checks.filter(entry => entry.kind !== 'number' && entry.kind !== 'match')) {
    assert.equal(item.kind, 'choice')
    assert.ok(item.options.every(([option, why]) => option && why), item.id)
    assert.equal(item.options.filter((_, i) => evaluateCheck(item, String(i)).ok).length, 1)
    assert.ok(evaluateCheck(item, undefined).missing && evaluateCheck(item, '9').missing)
  }
  // The right answer should not always sit in the same place.
  assert.ok(new Set(checks.filter(entry => entry.kind === 'choice').map(entry => entry.correct)).size === 3)
})

test('numbers are read the way people type them', () => {
  for (const [text, value] of [['1.52', 1.52], [' −3 ', -3], ['-3', -3], ['.75', 0.75], ['1,52', 1.52], ['3/4', 0.75], ['2e-3', 0.002], ['1.52 m/s', 1.52], ['4.8 m/s²', 4.8], ['73s', 73]])
    near(readNumber(text), value, 1e-12, text)
  for (const text of ['', 'abc', '1.2.3', '1/0', null, undefined, '5 or 6']) assert.equal(readNumber(text), null, String(text))
})

test('a typed calculation is worked out, and text that is not one is refused', () => {
  for (const [text, value] of [['2.2 ln 3', 2.2 * Math.log(3)], ['1.96(1-e^-1.5)', 1.96 * (1 - Math.exp(-1.5))], ['1.96 (1 − e^(−1.5))', 1.96 * (1 - Math.exp(-1.5))], ['-ln(0.1)*0.2', 0.2 * Math.log(10)],
    ['14 tanh 1', 14 * Math.tanh(1)], ['√(2×9.8×12)', Math.sqrt(235.2)], ['2^3^2', 512], ['-2^2', -4], ['3 - 2 - 1', 0], ['12/2/3', 2], ['ln 10/0.03', Math.log(10) / 0.03], ['[4 + 1] 2 pi', null], ['(4+1)pi', 5 * Math.PI],
    ['0.5²', 0.25], ['10 e^-2', 10 * Math.exp(-2)], ['exp(1)', Math.E]]) value === null ? assert.equal(readNumber(text), null, text) : near(readNumber(text), value, 1e-12, text)
  for (const text of ['ln', '2 +', '(3', '3)', 'ln 0', '2 3', 'x + 1', 'constructor', 'alert(1)', 'e.x', '1'.repeat(200)]) assert.equal(readAnswer(text), null, text)
  // The reply says what a calculation came to, and stays quiet about a plain number or a simple fraction.
  near(evaluateCheck(check('speed-at'), '1.96(1 - e^-1.5) m/s').came, 1.52, 0.005)
  assert.equal(evaluateCheck(check('speed-at'), '1.96(1 - e^-1.5) m/s').ok, true)
  for (const text of ['1.52', '1.52 m/s']) assert.equal(evaluateCheck(check('speed-at'), text).came, undefined)
  assert.equal(evaluateCheck(check('gap-ratio'), '3/4').came, undefined)
})

test('powers respect a closed function call and arithmetic cannot hide a failed intermediate', () => {
  near(readNumber('ln(3)^2'), Math.log(3) ** 2, 1e-12)
  near(readNumber('ln 3^2'), Math.log(9), 1e-12)
  near(readNumber('tanh(1)²'), Math.tanh(1) ** 2, 1e-12)
  near(readNumber('log10(1000)^2'), 9, 1e-12)
  for (const typed of ['1/(1/0)', '(2/0)^0', 'sqrt(-1)^0', '1/exp(1000)', '1/(1e300 * 1e300)'])
    assert.equal(readAnswer(typed), null, typed)
  assert.equal(readNumber('0,857'), 0.857)
  assert.equal(readNumber('12,345'), 12345)
  for (const [id, input] of [['speed-at', '1.52 m / s'], ['choose-b', '470.4 N / (m / s)'], ['rate-at-one', '4.8 m / s ^ 2']])
    assert.ok(evaluateCheck(check(id), input).ok, input)
})

test('an answer in another unit of the same kind is the same answer', () => {
  for (const [id, text] of [['ninety', '461 ms'], ['delay-design', '45500 Ω'], ['speed-at', '5.48 km/h'], ['later-time', '166 s'], ['fins-length', '600 cm'], ['gap-ratio', '75 %']])
    assert.equal(evaluateCheck(check(id), text).ok, true, id + ' refuses ' + text)
  assert.equal(evaluateCheck(check('ninety'), '0.46 min').ok, false)
})

test('a fall can be fast to settle and slow to cover the wall', () => {
  // Work from the force per unit mass, with length in mm and time in seconds.
  // After 40 time constants we can continue at constant speed to avoid an enormous
  // integration: the omitted fraction of the gap is less than 5e-18.
  const drops = new Map()
  for (let a = 1; a <= 9; a++) {
    const rate = v => 9800 - (9 * 1.8e-5 / (2 * 1000)) * 1e12 * v / (a * a)
    const model = waterDrop(a), clock = 1 / (rate(0) - rate(1))
    const transient = solve(rate, 0, 40 * clock, 10000)
    const distance = t => (transient.area + (t - 40 * clock) * transient.y) / 1000
    drops.set(a, { distance, speed: transient.y })
    near(model.speed(clock) * 1000, solve(rate, 0, clock).y, 1e-8)
    near(model.vt * 1000, transient.y, 1e-8)
    for (const t of [6.32, 60, 600, 1200]) near(model.fallen(t), distance(t), 1e-9)
    const frame = relaxationFigures.mpCloud.draw({ radius: a, minutes: 20 })
    assert.ok(frame.result.includes(distance(1200).toFixed(2) + ' m'))
    assert.ok(frame.detail.includes((clock * 1000).toFixed(3) + ' ms'))
  }
  near(drops.get(9).distance(6.32), 0.062, 0.0005)
  near(12 / drops.get(9).speed * 1000 / 60, 20.41, 0.01)
  near(reach(ride, 0, 0.95 * 1.96, 1) / reach(v => 9.8 - 1000 * v, 0, 0.95 * 0.0098, 0.01), 200, 1e-5)
  near(waterDrop(9).vt / waterDrop(0.9).vt, 100, 1e-8)
  assert.match(check('cloud-scale').options[check('cloud-scale').correct][0], /hundredth/)
  const fast = check('cloud-inverse')
  near(drops.get(fast.answer).speed * 8, drops.get(4).speed * 18, 1e-8)
  for (const text of ['6 µm', '6 μm', '4 sqrt(18/8) um', '0.006 mm', '6e-6 m']) assert.ok(evaluateCheck(fast, text).ok, text)
  for (const text of ['6 m', '6 mm', '6 s', '6%']) assert.ok(!evaluateCheck(fast, text).ok, text)
  // Calibrate a quadratic force with the smaller drop, then solve the larger
  // drop's terminal balance numerically without assuming the scaling exponent.
  const scale = drops.get(4).speed ** 2 / 4
  const rival = solve(v => 9800 * (1 - v * v / (6 * scale)), 0, 0.02).y
  near(18 * drops.get(4).speed / rival, 14.7, 0.05)
  const historical = lesson.opening.find(s => s.id === 'clouds').parts.find(p => p.aside).aside.parts.find(p => p.table).table.rows
  const [[d1, s1, q1], [d2, s2, q2]] = historical
  near(s1 / s2, (d1 / d2) ** 2, 1e-9)
  near(q1 / q2, Math.sqrt(d1 / d2), 0.002)
  near(q2 / s2, 640, 5)
})

test('Millikan’s measured times give near-integer steps only from the field-off velocity', () => {
  // Table 1 gives 1.303 cm. Work in cm and compare times directly so the
  // distance cancels from the force ratios, independently of the display.
  const { draw } = relaxationFigures.mpOilDrop
  const times = [67.73, 26.40, 16.50, 11.90], fall = 120.35
  const fromRest = draw({ baseline: 0 }), fromFall = draw({ baseline: 1 })
  const ratios = times.map(t => (fall + t) * times[0] / ((fall + times[0]) * t))
  for (const [i, t] of times.entries()) {
    const shift = 1.303 * (1 / t + 1 / fall)
    assert.ok(fromRest.plot.includes('>' + t.toFixed(2) + ' s<'))
    assert.ok(fromRest.result.includes((times[0] / t).toFixed(2) + '×'))
    assert.ok(fromFall.result.includes((10 * shift).toFixed(4)))
    assert.ok(fromFall.plot.includes('>' + ratios[i].toFixed(2) + '×<'))
    near(ratios[i], i + 1, 0.014)
  }
  const text = strings(lesson.opening.find(section => section.id === 'clouds')).join(' ')
  assert.ok(text.includes(ratios.map(r => r.toFixed(2)).join(', ')))
  assert.match(text, /Table 1 on p\. 57/)
})

test('force arrows, swept area and apparent lag agree with the equations at the selected time', () => {
  const { mpBrakeField, mpBrakeRide, mpMovingTarget } = relaxationFigures
  const balance = mpBrakeField.presets.find(p => p.values.v0 === 1.96).values.v0
  const slider = mpBrakeField.controls[0]
  near(slider.min + Math.round((balance - slider.min) / slider.step) * slider.step, balance, 1e-12)
  const field = mpBrakeField.draw({ v0: balance, show: 1 })
  assert.match(field.result, /speed stays where it is/)
  assert.match(field.plot, /Net 0 N/)
  for (const t of [0, 0.2, 0.6, 1.5, 6.3]) {
    const { area } = solve(ride, 0, t)
    const view = mpBrakeRide.draw({ t, beside: 0 })
    assert.ok(view.detail.includes(area.toFixed(3) + ' m'))
    assert.ok(view.detail.includes((1.96 * t - area).toFixed(3) + ' m'))
  }
  for (const t of [0, 30, 200]) for (const tau of [5, 20, 60]) {
    const reading = follow((s, T) => (15 - 0.03 * s - T) / tau, 15, t)
    const delay = t - (15 - reading) / 0.03
    const view = mpMovingTarget.draw({ t, tau, kind: 1 })
    assert.ok(view.result.includes('delay of ' + delay.toFixed(1) + ' s'))
    assert.ok(view.detail.includes('Limiting gap 0.030 × ' + tau))
  }
  assert.match(mpMovingTarget.draw({ kind: 1, tau: 20, t: 30 }).result, /delay of 15.5 s/)
  assert.doesNotMatch(mpMovingTarget.draw({ kind: 2, tau: 20, t: 30 }).plot, /gl-delay/)
})

test('the answers about the climb agree with a direct numerical solution', () => {
  near(check('warm-exp').answer, (Math.exp(-5e-6) - Math.exp(5e-6)) / 2e-6, 1e-6)
  let area = 0
  for (let i = 0; i < 4000; i++) area += 0.001 / (2.0005 + i / 1000)
  near(check('warm-log').answer, area, 1e-6)
  near(check('gap-ratio').answer, (1.96 - ride(0) * 0.05) / 1.96, 1e-9)
  near(check('rate-at-one').answer, ride(1), 1e-9)
  near(check('heavier').answer, solve(v => 9.8 - 350 * v / 105, 0, 12).y, 1e-6)
  near(check('speed-at').answer, solve(ride, 0, 0.3).y, 1e-6)
  near(check('ninety').answer, reach(ride, 0, 0.9 * 1.96, 2), 1e-6)
  near(check('write-down').answer, solve(x => 12 - 3 * x, 10, 0.5).y, 1e-6)
  near(check('slip-fix').answer, solve(x => 6 - 2 * x, 0, 0.5).y, 1e-6)
  near(check('brake-constant').answer, 240 / 0.8, 1e-9); near(240 / 0.8, 480 / 1.6, 1e-9)
  let v = 0
  for (let i = 0; i < 5; i++) v += ride(v) * 0.05
  near(check('next-step').answer, v, 1e-9)
  // 12 m: the fall without a brake, the ride, the settling distance and the landing.
  near(Math.sqrt(2 * 9.8 * 12), 15, 0.4); near(Math.sqrt(2 * 9.8 * 12) * 3.6, 55, 0.5)
  // At impact the bag is 12 m down. Check where the climber is at that same instant,
  // then check the slightly later slider stop used in the replay.
  const bagTime = Math.sqrt(24 / 9.8)
  const preset = relaxationFigures.mpBrakeRide.presets.find(p => p.label === 'Bag lands')
  const impact = relaxationFigures.mpBrakeRide.draw(preset.values), atImpact = solve(ride, 0, bagTime).area
  assert.ok(impact.result.includes(bagTime.toFixed(4) + ' s'))
  assert.ok(impact.result.includes('fallen ' + atImpact.toFixed(2) + ' m'))
  assert.ok(impact.result.includes((12 - atImpact).toFixed(2) + ' m to go'))
  assert.ok(impact.detail.includes(atImpact.toFixed(3) + ' m'))
  assert.doesNotMatch(relaxationFigures.mpBrakeDesign.draw({ m: 40, b: 700, t: 2 }).result, /100 %/)
  near(ride(0), 9.8, 1e-12)
  near(bagTime, 1.56, 0.005)
  near(solve(ride, 0, bagTime).area, 2.7, 0.05)
  const replay = relaxationFigures.mpBrakeRide.draw({ t: 1.6, beside: 1 })
  assert.ok(replay.result.includes('fallen ' + solve(ride, 0, 1.6).area.toFixed(2) + ' m'))
  assert.ok(replay.result.includes('The bag hit the mat after ' + bagTime.toFixed(2) + ' s'))
  near(solve(ride, 0, 0.2).y / (9.8 * 0.2), 0.632, 0.0005)
  near(solve(ride, 0, 0.6).area, 0.80, 0.005)
  near(solve(ride, 0, 6.3).area, 12, 0.06)
  near(1.96 ** 2 / (2 * 9.8), 0.20, 0.005); near(1.96 * 3.6, 7, 0.1)
})

test('the answers to the examples and problems agree with a direct numerical solution', () => {
  near(check('coast-first').answer, reach(v => -0.005 * v * v, 10, 5, 300), 1e-4)
  near(check('coast-second').answer, reach(v => -0.005 * v * v, 5, 2.5, 300), 1e-4)
  const slack = Math.sqrt(2 * 9.8 * 1.0)
  near(slack, 4.43, 0.005); near(350 * slack, 1550, 2); near(350 * slack / 686, 2.3, 0.05); near(686 - 1550, -864, 0)
  near(reach(ride, slack, 1.05 * 1.96, 5), 0.65, 0.005)
  const charge = (R, V) => (9 - V) / (R * 100e-6)
  near(check('delay-time').answer, reach(V => charge(22e3, V), 0, 6, 20), 1e-4)
  near(reach(V => charge(check('delay-design').answer * 1000, V), 0, 6, 60), 5, 1e-3)
  const tau = check('thermo-tau').answer, probe = T => (check('thermo-final').answer - T) / tau
  near(solve(probe, 22, 10).y, 30, 1e-6); near(solve(probe, 22, 20).y, 34, 1e-6)
  near(check('thermo-wait').answer, reach(probe, 22, 37.9, 300), 1e-3)
  // An error of 0.1 °C in the last reading moves the prediction by about 0.4 °C.
  const predicted = last => last + (last - 30) ** 2 / (8 - (last - 30))
  near(predicted(34), 38, 1e-9); near(predicted(34.1) - 38, 0.4, 0.05)
  const brakes = v => -6000 * v / 3000, stop = reach(brakes, 14, 2, 10)
  near(check('fins-time').answer, stop, 1e-4); near(check('fins-length').answer, solve(brakes, 14, stop).area, 1e-3)
  near(solve(brakes, 14, 30).area, 7, 1e-3)
  const b = check('choose-b').answer, fall = m => v => 9.8 - b * v / m
  near(solve(fall(120), 0, 5).y, 2.5, 1e-3); near(check('choose-light').answer, solve(fall(40), 0, 5).y, 1e-6)
  near(solve(fall(120), 0, 3 * 120 / b).area, 1.3, 0.05)
  assert.ok(solve(fall(40), 0, 14).area < 12); near(solve(fall(120), 0, 5).area, 12, 0.2)
  const ball = v => 9.8 - 0.010 * v * v / 0.20
  near(check('quad-vt').answer, solve(ball, 0, 30).y, 1e-4); near(check('quad-speed').answer, solve(ball, 0, 14 / 9.8).y, 1e-5)
  near(check('quad-speed').answer / 14, 0.76, 0.005)
})

test('the two landing dots use the same distance and different times, even on a short wall', () => {
  const { draw } = relaxationFigures.mpWallHeight
  for (const [setting, b] of [156.8, 470, 470.4, 471].entries()) {
    for (const height of [0.1, 0.5, 3.7, 12]) {
      const frame = draw({ height, setting })
      const [light, heavy] = [40, 120].map(m => {
        const { time, speed } = atMat(brakeModel(m, b), height)
        const direct = solve(v => (9.8 * m - b * v) / m, 0, time, 12000)
        near(direct.area, height, 2e-6)
        near(direct.y, speed, 1e-8)
        assert.ok(frame.result.includes(direct.y.toFixed(3) + ' m/s'))
        return direct.y
      })
      assert.ok(frame.result.includes((heavy / light).toFixed(2) + ' to 1'))
      if (height === 12) assert.equal(heavy > 2.5, b < 470.4)
      if (setting === 0) assert.ok(heavy / light < 2.9)
    }
  }
})

test('the printed tables match the arithmetic they describe', () => {
  const tables = [...lesson.opening, ...lesson.closing].flatMap(section => section.parts).flatMap(part => [part, ...(part.split ?? [])]).filter(part => part.table).map(part => part.table)
  const table = caption => tables.find(entry => entry.caption.startsWith(caption)).rows.map(row => row.map(cell => Number(cell.replace('−', '-').replace(' %', ''))))
  for (const [speed, pull, ratio] of table('Readings')) near(pull / speed, ratio, 1e-9)
  assert.deepEqual(table('Readings').map(([speed, pull]) => [speed, pull]), standReadings)
  for (const [speed, rate] of table('What $dv/dt')) near(ride(speed), rate, 1e-9)
  let v = 0
  for (const [time, speed, rate, gap] of table('Your first fifth')) {
    near(speed, v, 6e-5, 'speed at ' + time); near(rate, ride(v), 6e-5); near(gap, 1.96 - v, 6e-5)
    v += ride(v) * 0.05
  }
  for (const [steps, left] of table('Fraction of the gap')) near(left, (1 - 1 / steps) ** steps, 6e-5)
  table('One pattern').forEach(([, left, closed, clock, speed], i) => {
    const multiple = [1, 2, 3, 5][i], exact = solve(ride, 0, 0.2 * multiple).y
    near(clock, 0.2 * multiple, 1e-9); near(left, 100 * (1.96 - exact) / 1.96, 0.06); near(left + closed, 100, 1e-9); near(speed, exact, 0.006)
  })
})

test('the sorting drill names the behaviour each equation really has', () => {
  const drill = check('which-kind')
  assert.deepEqual(drill.rows.map(row => row[1]), [0, 2, 3, 1, 0, 2, 4])
  assert.equal(new Set(drill.rows.map(row => row[1])).size, drill.options.length)
  const right = drill.rows.map(row => String(row[1]))
  assert.equal(evaluateCheck(drill, right).ok, true)
  const slip = evaluateCheck(drill, right.with(4, '1'))
  assert.deepEqual([slip.ok, slip.rows.map(row => row.ok)], [false, [true, true, true, true, false, true, true]])
  assert.ok(evaluateCheck(drill, right.with(2, '')).missing)
  near(solve(T => -0.1 * (T - 20), 90, 80).y, 20, 0.05); near(solve(I => 50 - 10 * I, 0, 3).y, 5, 1e-6)
  near(follow((t, T) => (18 - 0.01 * t - T) / 30, 18, 400) - (18 - 4), 0.30, 1e-3)
})

test('the answers about moving targets agree with a direct numerical solution', () => {
  // The balloon: the air cools by 0.030 °C each second, and the thermometer has a time constant of 20 s.
  const air = t => 15 - 5 * 6 / 1000 * t, lag = t => follow((s, T) => (air(s) - T) / 20, 15, t) - air(t)
  near(check('lag-size').answer, lag(400), 1e-6); near(check('lag-at').answer, lag(30), 1e-6)
  near(air(380) - air(400), check('lag-size').answer, 1e-9)
  // Distance on the first wall chases v_t t with the same time constant as the speed.
  near(follow((t, y) => (1.96 * t - y) / 0.2, 0, 0.6), solve(ride, 0, 0.6).area, 1e-5)
  // The tea: the given formula, the peak, and the two changes that the last part compares.
  const peak = (tau, start = 0) => {
    const rate = (t, x) => (60 * Math.exp(-t / 300) - x) / tau
    let best = [0, start], x = start
    for (let i = 0, h = 0.02; i < 10000; i++) {
      const t = i * h, a = rate(t, x), b = rate(t + h / 2, x + h * a / 2)
      x += h * b
      if (x > best[1]) best = [t + h, x]
    }
    return best
  }
  for (const t of [5, 40, 77, 200]) near(tea.reading(t), follow((s, x) => (60 * Math.exp(-s / 300) - x) / 30, 0, t), 1e-6)
  for (const t of [5, 40, 77, 200]) near(66.7 * (Math.exp(-t / 300) - Math.exp(-t / 30)), tea.reading(t), 0.04)
  const [when, reading] = peak(30)
  near(check('tea-time').answer, when, 0.1); near(check('tea-peak').answer, 20 + reading, 1e-3); near(tea.peak, when, 0.1)
  near(20 + peak(3)[1], 77, 0.5)
  const [later, warmed] = peak(30, 20)
  near(later, 65, 0.5); near(20 + warmed, 68, 0.5)
  // The five questions for another day.
  const fog = m => 30 - 0.25 * m, drink = T => -Math.log(2) / 10 * (T - 20)
  near(check('later-settle').answer, solve(fog, 0, 80).y, 1e-5); near(check('later-time').answer, reach(fog, 0, 60, 20), 1e-6)
  near(solve(drink, 80, 10).y, 50, 1e-9); near(check('later-data').answer, reach(drink, 80, 35, 60), 1e-6)
  near(check('later-lag').answer, 0.2 * 60 - follow((t, p) => (0.2 * t - p) / 3, 0, 60), 1e-6)
})

test('every round of the drill is a fair question with replies to the slips that it can tell apart', () => {
  const seen = new Set()
  for (let round = 1; round <= 300; round++) {
    const set = relaxationDrill(round)
    assert.deepEqual(relaxationDrill(round), set)
    const text = strings(set).join('\n'), note = 'round ' + round + ': ' + set.story
    assert.doesNotMatch(text, /NaN|undefined|Infinity|(?<![\d.])1[TIvV]/, note)
    seen.add(set.story)
    // Read the printed equation, not the code that made it.
    const source = set.story.match(/obeys \$([^$]+)\$/)[1].replaceAll('−', '-'), start = Number(set.story.match(/= (-?[\d.]+)\$ /)[1])
    const plain = source.match(/^(?:([\d.]+) )?d([TIvV])\/dt = ([\d.]+) - ([\d.]*)\2$/), factored = source.match(/^d([TIvV])\/dt = -([\d.]+)\(\1 - ([\d.]+)\)$/)
    const rate = plain ? x => (Number(plain[3]) - Number(plain[4] || 1) * x) / Number(plain[1] ?? 1) : x => -Number(factored[2]) * (x - Number(factored[3]))
    const [settle, clock, value] = set.parts, time = Number(value.prompt.match(/t = ([\d.]+)/)[1])
    near(rate(settle.answer), 0, 1e-6, note); near(clock.answer, 1 / (rate(0) - rate(1)), 1e-6, note)
    near(value.answer, solve(rate, start, time, 800).y, 1e-5, note)
    for (const item of set.parts) {
      assert.equal(evaluateCheck(item, item.answer.toFixed(2)).ok, true, note)
      assert.ok(item.wrong.length, note)
      for (const [slip, reply] of item.wrong) assert.deepEqual([evaluateCheck(item, String(slip)).ok, evaluateCheck(item, String(slip)).say], [false, reply], note)
    }
  }
  assert.ok(seen.size > 200, 'only ' + seen.size + ' different questions in 300 rounds')
  // Drill answers are kept apart from the lesson's own checks.
  const ids = drillChecks(part('drill'), 1).parts.map(entry => entry.id)
  assert.equal(ids.filter(id => check(id)).length, 0)
  assert.equal(new Set(ids).size, 3)
})

test('the sketch records what was drawn and compares it with the ride', () => {
  const { sketch } = part('predict'), end = sketch.times.length - 1
  const whole = stroke(sketch, undefined, { t: 0.2, v: 2 }, { t: 3, v: 2 })
  assert.deepEqual(whole, sketch.times.map(() => 2))
  // A short stroke changes only the times it passes, and a held handle moves alone and stays on the graph.
  assert.deepEqual(stroke(sketch, whole, { t: 0.9, v: 5 }, { t: 1.1, v: 5 }), [2, 5, 2, 2, 2, 2])
  assert.deepEqual(stroke(sketch, whole, { t: 3, v: 2 }, { t: 1, v: 99 }, end), [2, 2, 2, 2, 2, sketch.max])
  assert.equal(drawn(stroke(sketch, undefined, { t: 1, v: 3.1 }, { t: 1, v: 3.1 })), 1)
  assert.deepEqual(nudge(sketch, undefined, 0, 'ArrowUp'), [0.5, null, null, null, null, null])
  assert.deepEqual(nudge(sketch, [0.5, null, null, null, null, null], 1, 'ArrowUp').slice(0, 2), [0.5, 1])
  assert.equal(nudge(sketch, whole, 0, 'Home')[0], 0); assert.equal(nudge(sketch, whole, 0, 'a'), null)
  for (const t of sketch.times) near(sketch.truth(t), solve(ride, 0, t).y, 1e-6)
  assert.match(sketchResult(sketch, whole), /At 0\.5 s you drew 2 m\/s, and the ride gives 1\.8 m\/s\. At 3 s you drew 2 m\/s, and the ride gives 2\.0 m\/s\./)
  assert.doesNotMatch(sketchResult(sketch, undefined), /you drew|undefined|NaN/)
  const markup = sketchMarkup(sketch, [0.5, null, null, null, null, 2])
  assert.equal(markup.match(/role="slider"/g).length, sketch.times.length)
  assert.equal(markup.match(/aria-valuetext="not drawn yet"/g).length, sketch.times.length - 2)
})

test('the figure models match a direct solution, and every picture draws', () => {
  for (const [m, b, start] of [[70, 350, 0], [120, 200, 0], [40, 700, 5], [70, 350, slackStart]]) {
    const model = brakeModel(m, b, start), direct = solve(v => 9.8 - b * v / m, start, 0.7)
    near(model.speed(0.7), direct.y, 1e-6); near(model.fallen(0.7), direct.area, 1e-5); near(model.rate(model.vt), 0, 1e-9)
  }
  near(coast(0.005, 10).speed(60), 2.5, 1e-9); near(coast(0.005, 10).reach(1.25), 140, 1e-9)
  const steps = handSteps(brakeModel(70, 350), 0.05, 5)
  for (let i = 1; i < steps.length; i++) near(steps[i].gap / steps[i - 1].gap, 0.75, 1e-9)
  for (const [name, draw] of Object.entries(relaxationArt)) {
    const markup = draw()
    assert.doesNotMatch(markup, /NaN|undefined|Infinity/, name)
    assert.match(markup, /<title>|aria-label="/, name + ' needs a text description')
  }
  for (const figure of Object.values(relaxationFigures)) assert.equal(figure.guided, true)
  // The moving target, against a direct solution of the same equation.
  for (const [kind, tau] of [[0, 20], [1, 45], [2, 5], [2, 60]]) {
    const { target, reading, size, delay } = chase(kind, tau)
    for (const t of [10, 70, 200]) near(reading(t), follow((s, T) => (target(s) - T) / tau, 15, t), 1e-5, 'kind ' + kind + ', tau ' + tau)
    if (kind < 2) continue
    // Long after the start, the highest reading of one swing gives its size and its delay.
    const best = Array.from({ length: 6000 }, (_, i) => 1200 + i / 100).reduce((a, t) => reading(t) > reading(a) ? t : a)
    near(reading(best) - 15, size, 1e-4); near(best - 1215, delay, 0.02); near(reading(best), target(best), 2e-3)
  }
  const { draw } = relaxationFigures.mpBrakeRide
  for (const t of [0, 0.05, 1.5, 3, 6.5]) for (const beside of [0, 1]) assert.doesNotMatch(Object.values(draw({ t, beside })).join(''), /NaN|undefined|Infinity/)
  assert.match(draw({ t: 6.5, beside: 1 }).result, /after 6\.32 s, moving at 1\.96 m\/s\. The bag hit the mat after 1\.56 s at 15\.3 m\/s/)
  near(solve(ride, 0, 6.32).area, 12, 0.01)
})

test('a saved draft brings back answers, replies, opened steps, hints and the resume link', () => {
  const draft = { checks: { 'speed-at': { answer: '1.52', graded: '1.52', tries: 1 }, 'rate-at-one': { answer: '-4.8', graded: '-4.8', tries: 1 }, stable: { answer: '1', graded: '0', tries: 1 },
    'fins-time': { answer: '1', graded: '1', tries: 1 }, 'fins-length': { answer: '', shown: true }, 'fins-stop': { answer: '2', graded: '2', tries: 1 } },
  steps: { slack: 2 }, hints: { fins: 1 }, predict: { choice: '1', number: '4', kept: true }, explain: 'A <b>word</b>', last: 'speed-at' }
  const html = page(draft)
  const panel = id => html.split('data-gl-check="' + id + '"')[1].split('</section>')[0]
  assert.match(html, /Continue at 6\. Solve it exactly/)
  assert.match(panel('speed-at'), /value="1\.52"[\s\S]*gl-right/)
  assert.match(panel('rate-at-one'), /gl-wrong[\s\S]*Show the working/)
  assert.doesNotMatch(panel('stable'), /gl-verdict/, 'an answer changed since it was checked shows no verdict')
  assert.match(html, /You said that the speed peaks and then drops/)
  assert.match(html, /Your guess for the landing speed was 4/)
  assert.match(html, /A &lt;b&gt;word&lt;\/b&gt;/)
  assert.match(html.split('data-gl-step="slack-1"')[1].split('data-gl-step')[0], /<div class="gl-step"><h5/)
  assert.match(html.split('data-gl-step="slack-2"')[1].split('data-gl-step')[0], /<div class="gl-step" hidden>/)
  const solution = id => html.split('data-gl-problem="' + id + '"')[1].match(/<details class="study-disclosure gl-solution"( hidden)?>/)[1]
  assert.deepEqual([solution('fins'), solution('delay')], [undefined, ' hidden'])
  assert.match(html, /Show hint 2 of 3/)
  assert.doesNotMatch(page(), /Continue at/)
})

test('loose ends, the questions for another day and the drill come back from a saved draft', () => {
  const day = 24 * 60 * 60 * 1000
  const draft = { checks: { 'heavier': { answer: '1.96', graded: '1.96', tries: 1 }, 'delay-time': { answer: '', shown: true }, 'coast-first': { answer: '5', graded: '5', tries: 2 }, 'speed-at': { answer: '1.52', graded: '1.52', tries: 1 } },
    steps: {}, hints: {}, last: 'heavier', since: Date.now() - 2 * day, drills: { drill: { round: 3, done: 2, clean: 1 } }, points: [true], compared: true, explain: 'It pulls from the start.' }
  const html = page(draft), loose = html.split('data-gl-loose')[1].split('</section>')[0]
  assert.deepEqual([...loose.matchAll(/data-gl-to="([^"]+)"/g)].map(match => match[1]), ['heavier', 'coast-first', 'delay-time'])
  assert.match(loose, /Read the equation before you solve it, check 6/); assert.match(loose, /A cyclist stops pedalling/); assert.match(loose, /A delay circuit, part b/)
  assert.match(html, /Try 5 questions from memory<\/button><span>You started this lesson 2 days ago\./)
  assert.match(html, /<div class="gl-later-questions" tabindex="-1">/)
  assert.match(html, /Sets finished: 2\. Finished with no mistakes: 1\./)
  assert.ok(html.includes(drillChecks(part('drill'), 3).parts[2].answer === undefined ? 'never' : 'data-gl-check="drill-value"'))
  assert.match(html, /data-gl-point="0" checked/); assert.doesNotMatch(html, /data-gl-point="1" checked/)
  // On the first day they stay folded, and nothing is offered at the top.
  const today = page({ ...draft, since: Date.now() - 60 * 1000 })
  assert.match(today, /<div class="gl-later-questions" tabindex="-1" hidden>/); assert.match(today, /Open the five questions/)
  assert.doesNotMatch(today, /questions from memory/)
  // A draft from before these parts existed opens as it did.
  const earlier = page({ checks: { 'which-kind': { answer: ['0', '2', '3', '1', '0', '2'], graded: ['0', '2', '3', '1', '0', '2'], tries: 1 } }, steps: {}, hints: {} })
  assert.match(earlier.split('data-gl-check="which-kind"')[1], /Choose a kind for every equation first/)
})

test('practice answers are stored only as an unscored draft', () => {
  const handlers = {}, saved = []
  const main = { addEventListener: (type, handler) => { handlers[type] = handler }, querySelector: () => null }
  // This store has no checkpoint method. Any attempt to record evidence would throw.
  createGuidedLessons({ main, store: store(undefined, saved), rerender() {} }).view(mathLearnById[lesson.block])
  const field = { dataset: { glPredict: 'number' }, value: '3', closest: () => ({}), hasAttribute: () => false }
  handlers.input({ target: field })
  assert.deepEqual(saved, [[{ id: 'guided-mp-calc-first-order-ode', version: 1 }, { checks: {}, steps: {}, hints: {}, predict: { number: '3' } }]])
})

test('the lesson never sends the reader to a source and says plainly that its numbers are invented', () => {
  const text = strings([lesson.opening, lesson.closing]).join('\n')
  assert.match(text, /made up for the lesson/)
  assert.doesNotMatch(text, /Boyce|Kleppner|textbook/i)
  assert.equal(createGuidedLessons({ main: { addEventListener() {} }, store: store(), rerender() {} }).view(mathLearnById['mp-calc-gradient']), null)
})

test('units, grouped numbers and logarithms keep their meaning in calculations and guesses', () => {
  for (const [text, answer] of [['1,000', 1000], ['1,234,567.89', 1234567.89], ['1,52', 1.52], ['log10(10)', 1], ['2log10(100)', 4], ['log10(100) + 1', 3]])
    near(readNumber(text), answer, 1e-9)
  const generated = [1, 2, 3, 4].flatMap(n => drillChecks(part('drill'), n).parts)
  for (const c of [...checks, ...generated].filter(c => c.kind === 'number' && c.unit)) {
    assert.ok(evaluateCheck(c, c.answer + ' ' + c.unit).ok, c.id)
    for (const suffix of [' bananas', ' %', ['s', 'min'].includes(c.unit) ? ' kg' : ' s'])
      assert.ok(evaluateCheck(c, c.answer + suffix).missing, c.id + suffix)
  }
  for (const [id, answer] of [['delay-design', '45,500 Ω'], ['delay-design', '45500 ohms'], ['delay-design', '45500 ohm'],
    ['delay-design', '45.5 kohm'], ['later-time', '166 seconds'], ['later-time', '2.77 mins'], ['later-time', '2.77 minutes'],
    ['ninety', '0.461 sec'], ['fins-length', '0.006 km'], ['cloud-inverse', '6000 nm'], ['lag-size', '0.6 C'],
    ['choose-b', '470.4 N/(m/s)'], ['choose-b', '470.4 N·s/m'], ['choose-b', '470.4 N s/m'], ['choose-b', '471']])
    assert.ok(evaluateCheck(check(id), answer).ok, answer)
  for (const b of [470, 470.39, 471.01]) assert.equal(evaluateCheck(check('choose-b'), String(b)).ok, false)
  assert.match(evaluateCheck(check('choose-b'), '470').say, /bound/)
  assert.ok(120 * 9.8 / 470 > 2.5 && 120 * 9.8 / 471 < 2.5)
  for (const [id, input] of [['speed-at', '1.5'], ['thermo-tau', '14'], ['quad-speed', '11']])
    assert.match(evaluateCheck(check(id), input).say, /decimal place/)
  for (const [number, expected] of [['10 km/h', '2.778'], ['2 * 3', '6']]) {
    const recap = page({ predict: { number } }).split('data-gl-revisit')[1].replaceAll('&nbsp;', ' ').replaceAll('\u00a0', ' ')
    assert.ok(recap.includes('landing speed was ' + expected + ' m/s.'), number)
  }
  assert.doesNotMatch(page(), /v_\((on|off)\)/)
  assert.match(page(), /<mi mathvariant="normal">off<\/mi>/)
})

test('phase arrows, the Euler boundary and the two drag laws agree with independent calculations', () => {
  for (let i = 1; i <= 25; i++) {
    const r = i / 10
    gapSteps(r).forEach((v, n) => near(v, (1 - r) ** n, 1e-10))
    const view = relaxationFigures.mpEulerGap.draw({ ratio: r })
    assert.match(view.result, i < 10 ? /same side/ : i === 10 ? /erases/ : i < 20 ? /sign and shrinks/ : i === 20 ? /unchanged/ : /grows/)
  }
  for (const law of [0, 1, 2]) for (const position of [-2, -1, 0, 1, 2]) {
    const x = law ? 3 + position : 1.96 + 0.8 * position
    const rate = [ride(x), 6 - 2 * x, 2 * x - 6][law]
    assert.ok(relaxationFigures.mpPhase.draw({ law, position }).result.includes(!position ? 'stays fixed' : rate > 0 ? 'increases' : 'decreases'))
  }
  for (const elapsed of [0, 0.25, 1, 2, 4]) {
    const frame = relaxationFigures.mpDragRace.draw({ elapsed })
    for (const power of [1, 2]) {
      const v = solve(v => 9.8 * (1 - (v / 14) ** power), 0, elapsed * 14 / 9.8).y
      assert.ok(frame.result.includes(v.toFixed(2) + ' m/s'))
      assert.ok(frame.detail.includes(Math.log(1 - v / 14).toFixed(3).replace('-', '−')))
    }
  }
})

test('four clocks, moving probe turns, drop scales and the sketch agree with their physical cases', () => {
  for (const elapsed of [0, 1, 2, 4]) {
    const view = relaxationFigures.mpOneCurve.draw({ elapsed })
    for (const [i, [, initial, , unit, tau]] of clocks.entries()) {
      const rate = [ride, v => (9 - v) / 2.2, t => -(t - 20) * Math.LN2 / 10, n => -n * Math.LN2 / 5600][i]
      const value = solve(rate, initial, elapsed * tau).y
      assert.ok(view.result.includes(Number(value.toFixed(2)) + ' ' + unit))
    }
  }
  near(4.25 + 14.75, 19, 1e-12)
  near(clocks[3][4], 8079, 0.5)
  near(reach(ride, 0, 0.98, 1), 0.139, 0.0005)
  near(10 - waterDrop(9).vt * 1000, 0.2, 1e-8)
  near(waterDrop(1000).vt, 121, 0.5)
  near(200 / 3 * (1 / 30 - 1 / 300), 2, 1e-12)
  assert.ok(evaluateCheck(check('oil-scale'), '1').ok)
  const moving = relaxationFigures.mpMovingTarget
  for (const tau of [5, 20, 60]) {
    const flat = moving.draw({ kind: 0, tau, t: 200 })
    if (tau < 60) assert.doesNotMatch(flat.result + flat.detail, /is falling|Gap now 0.00/)
    const preset = moving.change('kind', { kind: 2, tau, t: 0 })
    assert.match(moving.draw(preset).result, /is flat/)
    for (const t of turns(tau)) {
      const air = s => 15 + 1.5 * Math.sin(Math.PI * s / 30)
      near(follow((s, v) => (air(s) - v) / tau, 15, t), air(t), 1e-7)
      assert.match(moving.draw({ kind: 2, tau, t: Number(t.toFixed(2)) }).result, /flat/)
    }
  }
  const { sketch } = part('predict')
  assert.match(sketchResult(sketch, [2, 5, 2]), /peaks at 5/)
  assert.equal(drawn(stroke(sketch, [], { t: 0.75, v: 3 }, { t: 0.75, v: 3 })), 1)
})

test('the gust has the weight of its interval and the probe follows the rate at both switches', () => {
  for (const start of [0, 5, 35, 45]) for (const tau of [5, 15, 40]) {
    for (const t of [0, start, start + 1, start + 5, start + 10, start + 11, 60]) {
      const { initial, warm, cold, reading } = probeMemory({ start, tau, t })
      // Integrate separately up to and after the switch so RK4 sees no discontinuity.
      const end = start + 10
      const atEnd = solve(v => (9 - v) / tau, 15, Math.max(0, Math.min(end, t) - start), 500).y
      near(reading, solve(v => (15 - v) / tau, atEnd, Math.max(0, t - end), 500).y, 1e-8)
      near(initial + warm + cold, 1, 1e-12)
      near(initial * 15 + warm * 15 + cold * 9, reading, 1e-11)
      assert.ok(Math.min(initial, warm, cold) >= 0)
      // Sum narrow strips of the plotted kernel independently of the closed form.
      const width = Math.max(0, Math.min(t, end) - start) / 1000
      let area = 0
      for (let i = 0; i < 1000; i++) area += width / tau * Math.exp((start + width * (i + 0.5) - t) / tau)
      near(area, cold, 2e-7)
    }
  }
  const early = probeMemory({ start: 5, t: 60, tau: 15 }), late = probeMemory({ start: 35, t: 60, tau: 15 })
  near((15 - 9) * 0.1, 0.6, 1e-12)
  near(early.reading, 14.85, 0.005)
  near(late.reading, 13.93, 0.005)
  near(early.cold / late.cold, Math.exp(-2), 1e-12)
  assert.equal((15 * 50 + 9 * 10) / 60, 14)
  assert.ok(evaluateCheck(check('gust-order'), '2').ok)
})

test('half-life and logarithms stay inside the right side of the fraction bar', () => {
  const shown = { shown: true }
  const html = page({ checks: { 'sensor-step': shown, 'thermo-tau': shown, 'tea-time': shown } })
  for (const n of [10, 12, 5600]) {
    const fraction = html.split('<mfrac><mn>' + n + '</mn>').slice(1).map(s => s.split('</mfrac>')[0])
    assert.ok(fraction.some(s => s.includes('>ln</mi>') && s.includes('<mn>2</mn>')), String(n))
  }
  assert.match(html, /<mfrac><mrow><mrow><mi mathvariant="normal">ln<\/mi>[^]*?<mn>10<\/mn><\/mrow><mn>0\.03<\/mn><\/mfrac>/)
})

test('the sensor experiment uses one elapsed time and diagnoses a change of sign', () => {
  const inputs = mathLearnById[lesson.block].teaching.experiment.inputs
  for (const [, id] of page().matchAll(/data-gl-experiment="([^"]+)"/g)) assert.ok(inputs.some(input => input.id === id), id)
  const code = inputs.find(input => input.id === 'sensor-step')
  const rows = code.observed.split('\n').slice(1)
  assert.equal(rows.length, 4)
  const rate = v => -Math.log(2) / 12 * v
  near(solve(rate, 8, 12).y, 4, 1e-9)
  near(solve(rate, 8, 24).y, 2, 1e-9)
  near(reach(rate, 8, 8 / Math.E, 36), 17.31, 0.005)
  near(check('sensor-step').answer, 8 + 36 * rate(8), 1e-12)
  for (const row of rows) {
    const [dt, value, exact] = row.trim().split(/\s+/).map(Number)
    near(value, 8 * (1 + dt * rate(1)) ** (36 / dt), 0.0005)
    near(exact, solve(rate, 8, 36).y, 1e-9)
  }
  assert.match(evaluateCheck(check('sensor-step'), '1').say, /Three halvings/)
  assert.ok(evaluateCheck(check('sensor-step'), '-8.64 °C').ok)
})
