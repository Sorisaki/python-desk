import { studyText } from './math-typeset.mjs'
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
export function cartTrace(time, linear) {
  let position = 0
  const pieces = []
  for (let i = 1; i < readings.length; i++) {
    const [a, v] = readings[i - 1]
    const [b, w] = readings[i]
    const width = Math.max(0, Math.min(b, time) - a)
    if (!width) break
    const end = linear ? v + (w - v) * width / (b - a) : v
    const area = width * (v + end) / 2
    pieces.push({ a, b: a + width, v, end, area })
    position += area
  }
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

function cart(time, model) {
  const linear = model === 0
  const {pieces, position} = cartTrace(time, linear)
  const px = t => 48 + 50*t, py = v => 105-18*v
  const points = linear ? readings : [[0,-2],[2,-2],[2,0],[5,0]]
  const areas = pieces.map(p=>'<polygon class="study-area" points="'+[[px(p.a),py(0)],[px(p.a),py(p.v)],[px(p.b),py(p.end)],[px(p.b),py(0)]].map(q=>q.join(',')).join(' ')+'"/>').join('')
  const graph = svg(334,177,'Sampled velocity and signed area up to '+time+' seconds',areas+line(48,26,48,148,'study-axis')+line(46,105,305,105,'study-axis')+
    label(15,17,'Velocity (m/s)','start')+label(302,175,'Time (s)','end')+
    [-2,0,2,4].map(v=>label(31,py(v)+4,number(v))).join('')+[0,1,2,3,4,5].map(t=>label(px(t),161,t)).join('')+
    path(points.map(([t,v])=>[px(t),py(v)]),'study-rule')+readings.map(([t,v])=>dot(px(t),py(v))).join('')+line(px(time),26,px(time),148,'study-now'))
  const rail = x=>163+30*x
  const pos = rail(position)
  const track = svg(334,66,'Cart position '+number(position)+' metres',line(32,34,298,34,'study-axis')+
    [-4,-2,0,2,4].map(x=>line(rail(x),34,rail(x),40,'study-axis')+label(rail(x),58,number(x)+' m')).join('')+
    '<rect class="study-new" x="'+(pos-12)+'" y="16" width="24" height="12" rx="3"/>'+dot(pos-7,30)+dot(pos+7,30))
  return {plot:graph+track,result:'At '+time+' s, signed displacement is '+number(position)+' m. Cart position is measured from its start.',
    detail:'<p class="small">'+(pieces.length?'Signed contributions so far: '+pieces.map(p=>number(p.area)+' m over '+p.a+'–'+p.b+' s').join(', ')+'.':'The elapsed area is zero.')+' Values rounded to two decimal places.</p>'}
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
  cart: {title:'Move a cart through a velocity graph', prompt:'At 0, 2 and 5 seconds the velocities are −2, 0 and +4 m/s. Predict which side of the start the cart ends on. Advance time, then change the assumption between samples.',
    controls:[slider('time','Elapsed time (s)',0,5,0,0.5), choice('model','Between samples',['Connect with a straight line','Hold the earlier velocity'])],
    draw:s => cart(s.time, s.model), key:'Dots are measured velocities. The dashed line marks the selected time. Shaded area below zero moves the cart left; area above zero moves it right.',
    places:{ lesson:['math-signed-accumulation'], parts:['choose-an-interpolation', 'physics-samples'] } },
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
  for (const panel of main.querySelectorAll('[data-study-figure]')) bindFigure(panel, figures[panel.dataset.studyFigure])
}

export { controlList }
