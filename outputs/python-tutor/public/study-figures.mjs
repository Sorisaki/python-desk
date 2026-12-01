// The three experiments use the same models for their geometry and text equivalents.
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

const number = n => Number(n.toFixed(2)).toString().replace('-', '−')
const pair = point => '(' + point.map(number).join(', ') + ')'
const path = (points, cls) => '<polyline class="' + cls + '" points="' + points.map(p => p.join(',')).join(' ') + '"/>'
const line = (x,y,u,v,cls) => path([[x,y],[u,v]], cls)
const label = (x,y,s,anchor = 'middle') => '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+s+'</text>'
const dot = (x,y) => '<circle class="study-dot" cx="'+x+'" cy="'+y+'" r="4"/>'
const svg = (w,h,name,body) => '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+name+'">'+body+'</svg>'
const choice = (name, options) => '<label>'+name+'<select>'+options.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label>'
const slider = (name,min,max,value,step=1) => '<label>'+name+' <span class="study-value" aria-hidden="true">'+value+'</span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>'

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

function orders(y, stage) {
  const panels = [false,true].map(reverse => {
    const trace = orderTrace(y, reverse)
    const [x,v] = trace[stage]
    const px = a => 59 + 14*a, py = b => 81 - 14*b
    const grid = [-2,0,2,4,6,8,10].map(a => line(px(a),25,px(a),137,a?'study-grid':'study-axis')+label(px(a),154,a)).join('') +
      [-3,-2,-1,0,1,2,3].map(b=>line(25,py(b),212,py(b),b?'study-grid':'study-axis')+(b%2===0?label(17,py(b)+4,b):'')).join('')
    const name = reverse ? 'Shear → scale' : 'Scale → shear'
    const caption = ['Input', reverse?'After shear':'After scale', 'Final point'][stage]+' '+pair([x,v])
    return '<figure><figcaption>'+name+'</figcaption>'+svg(235,163,caption,grid+label(216,78,'x')+label(62,15,'y')+
      path([[px(0),py(0)],[px(x),py(v)]],'study-rule')+dot(px(x),py(v)))+'<p>'+caption+'</p></figure>'
  })
  const end = [false,true].map(r=>pair(orderTrace(y,r)[stage]))
  return { plot:'<div class="study-pair">'+panels.join('')+'</div>', result: ['Both start at '+end[0]+'.',
    'After one rule: scale gives '+end[0]+' and shear gives '+end[1]+'.',
    'Scale then shear gives '+end[0]+'. Shear then scale gives '+end[1]+'. '+(y===0?'With y = 0 the shear adds zero.':'Scaling second also doubles the horizontal contribution from y.')][stage] }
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
    controls:()=>slider('Crates visited',0,3,0)+choice('Initialization',['Once before the loop','Reset at every crate']),
    draw:crates, key:'Bar height shows the total. The outline is carried forward; the filled part is added this visit.' },
  orders: {title:'Move one point through two rules', prompt:'Start at (2, y). Scaling doubles x. Shearing adds y to x. Predict where each point will land, then advance the stage. Try y = 0.',
    controls:()=>slider('Starting y',-3,3,3)+choice('Stage',['Starting point','After first rule','After both rules']),
    draw:orders, key:'Each dot is the current point. Both grids use the same coordinate scale.' },
  cart: {title:'Move a cart through a velocity graph', prompt:'At 0, 2 and 5 seconds the velocities are −2, 0 and +4 m/s. Predict which side of the start the cart ends on. Advance time, then change the assumption between samples.',
    controls:()=>slider('Elapsed time (s)',0,5,0,0.5)+choice('Between samples',['Connect with a straight line','Hold the earlier velocity']),
    draw:cart, key:'Dots are measured velocities. The dashed line marks the selected time. Shaded area below zero moves the cart left; area above zero moves it right.' }
}

export function studyFigure(id) {
  const f = figures[id]
  return '<section class="study-figure" data-study-figure="'+id+'" aria-label="'+f.title+'"><h3>'+f.title+'</h3><p>'+f.prompt+
    '</p><div class="study-controls">'+f.controls()+'</div><div data-study-plot></div><p class="study-readout" role="status"></p><div data-study-detail></div><p class="small muted">'+f.key+'</p></section>'
}

export function bindStudyFigures(main) {
  for (const panel of main.querySelectorAll('[data-study-figure]')) {
    const range = panel.querySelector('input'), mode = panel.querySelector('select')
    const f = figures[panel.dataset.studyFigure]
    const draw = () => {
      const {plot,result,detail} = f.draw(range.valueAsNumber, Number(mode.value))
      panel.querySelector('.study-value').textContent = range.value
      panel.querySelector('[data-study-plot]').innerHTML = plot
      panel.querySelector('.study-readout').textContent = result
      panel.querySelector('[data-study-detail]').innerHTML = detail ?? ''
    }
    range.oninput = draw
    mode.onchange = draw
    draw()
  }
}
