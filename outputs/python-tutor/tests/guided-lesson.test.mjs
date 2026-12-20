import test from 'node:test'
import assert from 'node:assert/strict'
import { createGuidedLessons, evaluateCheck, guidedLessons, lessonChecks, readNumber } from '../public/guided-lesson.mjs'
import { brakeModel, coast, handSteps, relaxationArt, relaxationFigures, slackStart, standReadings } from '../public/math-figures-relaxation.mjs'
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
    assert.equal(evaluateCheck(item, item.answer.toFixed(places)).ok, true, item.id + ' rejects its rounded answer ' + item.answer.toFixed(places))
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
  assert.deepEqual(drill.rows.map(row => row[1]), [0, 2, 3, 1, 0, 2])
  const right = drill.rows.map(row => String(row[1]))
  assert.equal(evaluateCheck(drill, right).ok, true)
  const slip = evaluateCheck(drill, right.with(4, '1'))
  assert.deepEqual([slip.ok, slip.rows.map(row => row.ok)], [false, [true, true, true, true, false, true]])
  assert.ok(evaluateCheck(drill, right.with(2, '')).missing)
  near(solve(T => -0.1 * (T - 20), 90, 80).y, 20, 0.05); near(solve(I => 50 - 10 * I, 0, 3).y, 5, 1e-6)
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
