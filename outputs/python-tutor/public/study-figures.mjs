import { studyText } from './math-typeset.mjs'
import { studyLink } from './study-links.mjs'
// Interactive study figures. Each figure's model is a pure exported function, so tests can check the
// geometry and the text equivalent against independent calculations. Placement lives in `places`;
// lesson and textbook renderers ask for the figures of a block or part instead of naming them.
import { number, pair, path, line, label, dot, svg, figureMarkup, bindFigure, controlList } from './figure-kit.mjs'
import { mathFigures } from './math-figures.mjs'
import { cFigures } from './c-figures.mjs'
import { pythonFiguresCore } from './python-figures-core.mjs'
import { pythonFiguresAdv } from './python-figures-adv.mjs'
import { cppFigures } from './cpp-figures.mjs'
import { physicsFigures } from './physics-figures.mjs'

export function crateTrace(visits, reset) {
  let total = 0
  return Array.from({ length: visits }, (_, i) => {
    const previous = total
    const start = reset ? 0 : previous
    const added = 3 * (i + 1)
    total = start + added
    return { previous, start, added, total }
  })
}

export function orderTrace(y, shearFirst) {
  const scale = ([x, y]) => [2 * x, y]
  const shear = ([x, y]) => [x + y, y]
  const [first, last] = shearFirst ? [shear, scale] : [scale, shear]
  const input = [2, y]
  return [input, first(input), last(first(input))]
}

const readings = [[0, -2], [2, 0], [5, 4]]
// The extra vertex is an assumption, never a fourth measured dot. Each segment
// stays on one side of zero, so its absolute signed area is the distance travelled.
const waiting = [...readings.slice(0, 2), [4, 0], readings[2]]
export function cartMotion(time, model) {
  const knots = model === 2 ? waiting : readings
  let position = 0, distance = 0
  const pieces = []
  for (let i = 1; i < knots.length; i++) {
    const [a, v] = knots[i - 1], [b, w] = knots[i]
    const width = Math.min(b, time) - a
    if (width <= 0) break
    const end = model === 1 ? v : v + (w - v) * width / (b - a)
    const area = width * (v + end) / 2
    pieces.push({ a, b: a + width, v, end, area })
    position += area
    distance += Math.abs(area)
  }
  return { pieces, position, distance }
}

export function cartTrace(time, linear) {
  const { pieces, position } = cartMotion(time, linear ? 0 : 1)
  return { pieces, position }
}

const choice = (key, name, options) => ({ type: 'select', key, name, options })
const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })

function crates(n, variant) {
  const steps = crateTrace(n, variant === 1)
  const current = steps.at(-1)
  const bars = steps.map(({start,added,total},i) => {
    const x = 62 + i * 98
    const rect = (base, height, cls) => '<rect x="'+x+'" y="'+(122-base-height)+'" width="42" height="'+height+'" class="'+cls+'"/>'
    return rect(0, start*5, 'study-carried') + rect(start*5,added*5,'study-new') +
      label(x+21,115-total*5,total) + label(x+21,145,'Crate '+(i+1))
  }).join('')
  const result = current ? 'Crate '+n+' adds 3 × '+n+' = '+current.added+'. '+(variant && n>1 ? 'Resetting discards the previous '+current.previous+'. ' : '')+
    'This visit starts at '+current.start+' and ends at '+current.total+'.' : 'Before the loop, total is 0.'
  return { plot: svg(330,158,'Total after each visited crate',line(35,123,320,123,'study-axis')+bars),
    result, detail: '<pre class="code"><code>total = 0\nfor crate in range(1, 4):\n'+(variant?'    total = 0\n':'')+'    total += 3 * crate\nprint(total)</code></pre>' }
}

function orderChallenge({ y, stage }) {
  if (stage < 2) return {
    question: 'Which point will finish farther right after both rules?',
    label: 'Finish both orders', values: { stage: 2 },
    reflect: 'If the scale tripled x, which step would triple the shift from the shear?'
  }
  if (y === 0) return {
    question: 'Do the rules agree everywhere, or did this particular input hide the swap?',
    label: 'Move up one square', values: { y: 1 },
    reflect: 'Would starting at (10, 1) change the gap? Explain which terms cancel.'
  }
  return y > 0 ? {
    question: 'Reflect the input across the x-axis. Which order will finish farther right now?',
    label: 'Try y = ' + number(-y), values: { y: -y },
    reflect: 'What happens to the gap if you double y instead of reversing its sign?'
  } : {
    question: 'Can you make the two outputs coincide without changing either rule?',
    label: 'Test the x-axis', values: { y: 0 },
    reflect: 'Would a test using only (1, 0) catch the swapped order? Which other unit vector would you try?'
  }
}

// Plot both products at one scale. A dot inside a square means exact agreement.
function orders({ y, stage, reference }) {
  const points = state => [false, true].map(reverse => orderTrace(state.y, reverse)[state.stage])
  const [first, second] = points({ y, stage })
  const px = a => 66 + 19 * a, py = b => 122 - 19 * b
  const square = (x, y) => '<rect class="order-square" x="' + (x-6) + '" y="' + (y-6) + '" width="12" height="12"/>'
  const legend = square(24, 14) + label(38, 18, 'Scale → shear', 'start') + label(72, 38, pair(first)) +
    dot(164, 14) + label(178, 18, 'Shear → scale', 'start') + label(212, 38, pair(second))
  let grid = label(270, py(0) + 4, 'x') + label(px(0), 54, 'y')
  for (let x = -2; x <= 10; x++) {
    grid += line(px(x), py(3), px(x), py(-3), x ? 'order-grid' : 'study-axis')
    if (x % 2 === 0) grid += label(px(x), 199, number(x))
  }
  for (let v = -3; v <= 3; v++) {
    grid += line(px(-2), py(v), px(10), py(v), v ? 'order-grid' : 'study-axis')
    if (v % 2 === 0) grid += label(15, py(v) + 4, number(v))
  }
  const gap = second[0] - first[0]
  const why = gap === 0 ? 'The shear adds zero.' :
    'Scaling after the shear doubles its shift. The dot ends ' + Math.abs(gap) +
      (Math.abs(gap) === 1 ? ' square' : ' squares') + (gap > 0 ? ' farther right.' : ' farther left.')
  let result = ['Both start at ' + pair(first) + '.',
    'After one rule, scaling gives ' + pair(first) + ' and shearing gives ' + pair(second) + '.',
    'Scale then shear gives ' + pair(first) + '. Shear then scale gives ' + pair(second) + '. ' + why][stage]
  if (reference) {
    const [a, b] = points(reference)
    const same = a[0] === b[0]
    for (const [x, v] of same ? [a] : [a, b]) grid += dot(px(x), py(v), 'order-ring', 9)
    result += same ? ' The ring marks their earlier meeting point ' + pair(a) + '.' :
      ' The rings mark the earlier points ' + pair(a) + ' and ' + pair(b) + '.'
  }
  const marks = line(px(first[0]), py(y), px(second[0]), py(y), 'study-rule') +
    square(px(first[0]), py(y)) + dot(px(second[0]), py(y))
  return { plot: svg(280, 210, 'The two orders on one grid. ' + result, legend + grid + marks), result }
}

const cartModels = ['Straight segments', 'Hold each reading', 'Wait from 2 to 4 s']
const cartNames = ['Straight', 'Hold', 'Wait']
const cartSigned = n => (n > 0 ? '+' : '') + number(n)

function cart({ time, model, revealed, prediction, reference }) {
  const px = t => 36 + 52 * t, py = v => 104 - 18 * v
  const x = d => 166 + 32 * d
  const points = readings.map(([t, v]) => dot(px(t), py(v), 'plate-marker', 5)).join('')
  const axes = label(10, 15, 'Velocity (m/s)', 'start', 'plate-title') + label(307, 15, 'Time (s)', 'end') +
    line(px(0), 26, px(0), 146, 'study-axis') +
    [-2, 0, 2, 4].map(v => label(24, py(v) + 4, number(v), 'end') +
      line(px(0), py(v), px(5), py(v), v ? 'study-grid' : 'study-axis')).join('') +
    [0, 1, 2, 3, 4, 5].map(t => label(px(t), 162, t)).join('')
  if (!revealed) return {
    plot: svg(332, 174, 'Three readings with gaps between them. Right is positive.', axes + points),
    result: 'The sensor reads −2, 0 and +4 m/s at 0, 2 and 5 s. Right is positive.'
  }

  const m = cartMotion(time, model)
  const first = reference && cartMotion(time, reference.model)
  // Draw separate horizontal segments at a jump. The last reading has zero duration.
  const trace = (kind, cls) => cartMotion(5, kind).pieces.map(p =>
    line(px(p.a), py(p.v), px(p.b), py(p.end), cls) +
    (kind === 1 ? dot(px(p.b), py(p.end), 'cart-open', 3) : '')).join('')
  const areas = m.pieces.map(p => '<polygon class="cart-fill" points="' +
    [[px(p.a), py(0)], [px(p.a), py(p.v)], [px(p.b), py(p.end)], [px(p.b), py(0)]].map(q => q.join(',')).join(' ') + '"/>').join('')
  const graph = axes + areas + trace(model, 'study-rule') + (first ? trace(reference.model, 'motion-first') : '') +
    line(px(time), 24, px(time), 146, 'study-now') + points
  const rail = line(16, 216, 316, 216, 'study-axis') +
    [-4, -2, 0, 2, 4].map(d => line(x(d), 216, x(d), 221, 'study-axis') + label(x(d), 236, cartSigned(d) + ' m')).join('') +
    line(x(0), 190, x(0), 216, 'study-leg') +
    (first ? `<rect x="${x(first.position) - 15}" y="193" width="30" height="22" rx="4" class="motion-first"/>` : '') +
    `<rect x="${x(m.position) - 11}" y="198" width="22" height="11" rx="3" class="study-new"/>` +
    dot(x(m.position) - 7, 212, 'study-dot', 3) + dot(x(m.position) + 7, 212, 'study-dot', 3)
  const position = (kind, state) => cartNames[kind] + ' · ' + cartSigned(state.position) + ' m'
  const marks = label(10, 184, position(model, m), 'start', 'motion-current') +
    (first ? label(322, 184, position(reference.model, first), 'end', 'motion-original') : '')
  const result = `At ${number(time)} s, ${cartNames[model]} gives ${cartSigned(m.position)} m displacement and ${number(m.distance)} m distance.` +
    (first ? ` The dashed outline follows the first rule (${cartNames[reference.model]}) at the same time, at ${cartSigned(first.position)} m.` : '')
  const sum = m.pieces.length ? m.pieces.map(p => cartSigned(p.area) + ' m').join(', ') : 'No time has elapsed.'
  const why = [
    'With straight segments, the second triangle is both wider and taller than the first.',
    'Each velocity lasts until the next reading. The last reading has no time left to act.',
    'After reaching zero velocity at 2 s, the cart waits until 4 s, then speeds up uniformly.'
  ][model]
  const feedback = !first && time === 5 && model === 0
    ? ['The first triangle does take the cart left. Compare the widths and heights.',
      'The opposite areas would have to match to bring the cart home.', 'Yes. The positive triangle is larger.'][prediction]
    : why
  return { plot: svg(332, 246, result, graph + marks + rail), result,
    detail: '<p class="small">Signed contributions so far · ' + sum + '</p><p class="small">' + feedback + '</p>' }
}

function cartChallenge({ time, model, prediction }) {
  const next = model !== 0 ? 0 : prediction === 1 ? 2 : 1
  const question = time !== 5 ? 'At this instant, how far apart will the two estimates be?' :
    model !== 0 ? 'Would straight segments put the cart on the same side of zero?' :
    ['Could the cart end on the left with these exact readings?', 'Could the cart get home if it waited two seconds before moving right?',
      'Do these three readings guarantee a finish on the right?'][prediction]
  return { question, label: ['Join the dots', 'Hold each reading', 'Add a two-second wait'][next], values: { model: next },
    reflect: 'Drag across the graph or use the clock. When do the two carts first separate? Which points did the sensor measure?' }
}

function cartTransfer({ prediction }) {
  if (prediction === 1) return {
    question: 'A cart’s velocity rises uniformly from −3 to +3 m/s in 4 s. How far does it travel, counting both directions?',
    choices: [
      ['0 m', 'Zero is the displacement. Draw the two triangles on opposite sides of the axis.'],
      ['6 m', 'Each triangle has base 2 s and height 3 m/s. The two 3 m trips cancel in displacement and add in distance.'],
      ['12 m', 'That would require a steady speed of 3 m/s. The cart slows to zero halfway through.']
    ], answer: 1
  }
  return {
    question: 'A new log reads +2 m/s at 0 s and −4 m/s at 3 s. Which finish does the log guarantee?',
    choices: [
      ['3 m left', 'A straight segment gives −3 m. What if the cart holds +2 m/s until the last instant?'],
      ['6 m right', 'Holding the first reading gives +6 m. Try a steady change of velocity instead.'],
      ['Neither finish', 'A straight segment gives −3 m. Holding the first reading gives +6 m. Both fit the two measurements.']
    ], answer: 2
  }
}

const figures = {
  crates: { title:'Watch a loop carry its total', prompt:'Predict the first crate where moving the reset inside the loop changes the total. Slide one visit at a time.',
    controls:[slider('n','Crates visited',0,3,0), choice('mode','Initialization',['Once before the loop','Reset at every crate'])],
    draw:s => crates(s.n, s.mode), key:'Bar height shows the total. The outline is carried forward; the filled part is added this visit.',
    places:{ lesson:['loops-total'], parts:['running-state'] } },
  orders: { title: 'Can you spot a reversed order?',
    prompt: 'A scale doubles x. A shear adds y to x. Starting at (2, 0), can you find a point that exposes a swap?',
    controls: [slider('y','Starting y',-3,3,0), { ...choice('stage','Stage',['Starting point','After first rule','After both rules']), value: 2 }],
    draw: orders, followUp: orderChallenge,
    key: 'A dot inside the square means the outputs agree. Change the stage to check each step.',
    places: { lesson: ['math-compose-order'], parts: ['trace-the-orders'] } },
  cart: { title: 'Where will the cart finish?',
    prompt: 'Join the velocity readings with straight lines. At 5 s, where is the cart relative to its start?',
    predict: { kind: 'choice', explore: true, options: ['Left of the start', 'Back at the start', 'Right of the start'], button: 'Run the cart' },
    controls: [slider('time', 'Elapsed time (s)', 0, 5, 5, 0.25), choice('model', 'Between samples', cartModels)],
    draw: cart, followUp: cartChallenge, transfer: cartTransfer,
    scrub: { values: x => ({ time: Math.max(0, Math.min(20, Math.round((x - 36) / 13))) / 4 }) },
    key: 'Dots are sensor readings. Shaded area below zero moves the cart left. Area above zero moves it right.',
    places: { lesson: ['math-signed-accumulation', 'physics-samples'], parts: ['choose-an-interpolation', 'physics-samples'] } },
  ...mathFigures,
  ...cFigures,
  ...pythonFiguresCore,
  ...pythonFiguresAdv,
  ...cppFigures,
  ...physicsFigures
}

export const figureCatalog = figures

export function studyFigure(id) {
  const scientific = Object.hasOwn(mathFigures, id) || Object.hasOwn(physicsFigures, id) ||
    figures[id].places?.lesson?.some(block => block.startsWith('math-'))
  return figureMarkup(id, figures[id], scientific ? studyText : undefined)
}

// Index placements once. Render fresh controls in catalogue order on each visit.
function placed(kind) {
  const byPage = new Map()
  for (const [name, figure] of Object.entries(figures)) {
    for (const id of figure.places?.[kind] ?? []) {
      if (!byPage.has(id)) byPage.set(id, new Set())
      byPage.get(id).add(name)
    }
  }
  return (id, include = () => true) => Array.from(byPage.get(id) ?? [])
    .filter(name => include(figures[name])).map(studyFigure).join('')
}
// Figures shown inside a lesson block, after its worked example.
export const lessonFigures = placed('lesson')
// Figures shown inside a textbook section or Physics study part.
export const partFigures = placed('parts')

export function bindStudyFigures(main) {
  const link = studyLink(figures)
  for (const panel of main.querySelectorAll('[data-study-figure]')) {
    const id = panel.dataset.studyFigure
    bindFigure(panel, figures[id], link?.id === id ? link : null)
  }
}

export { controlList }
