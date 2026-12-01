import { fieldModel, studies, lessonOrigin, lessonAddress, originUnit } from './field-studies.mjs'

const text = (x,y,words,anchor='middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}">${words}</text>`
const line = (x,y,u,v,style) => `<path class="${style}" d="M ${x} ${y} L ${u} ${v}"/>`
const circle = (x,y,r,style) => `<circle class="${style}" cx="${x}" cy="${y}" r="${r}"/>`
function arrow(x,y,u,v,style) {
  if (x === u && y === v) return circle(x,y,5,style)
  const angle = Math.atan2(v-y,u-x)
  return line(x,y,u,v,style) + `<path class="${style}" transform="translate(${u} ${v}) rotate(${angle*180/Math.PI})" d="M-7 -4L0 0L-7 4"/>`
}
function picture(name, shapes) {
  return '<svg viewBox="0 0 360 186" role="img" aria-label="'+name+'">'+shapes+'</svg>'
}
function ropes(x,y,{hx,vy}) {
  const axis = line(23,108,335,108,'lab-grid') + line(166,22,166,164,'lab-grid')
  const length = 22
  const tipX = 166+x*length, tipY = 108-y*length
  const setup = picture('Top view of the puck with the two applied force arrows',axis+
    circle(166,108,15,'lab-puck')+circle(166,108,4,'lab-pin')+
    arrow(166,108,232,64,'lab-a')+text(244,61,'A')+arrow(166,108,tipX,tipY,'lab-b')+text(tipX,tipY+(y>0?-12:20),'B')+
    text(335,128,'right','end')+text(177,20,'up','start'))
  const ox=128,oy=134
  const ex=ox+hx*length,ey=oy-vy*length
  const addition = picture('The same force arrows placed tip to tail',line(18,oy,334,oy,'lab-grid')+
    arrow(ox,oy,ox+66,oy-44,'lab-a')+arrow(ox+66,oy-44,ex,ey,'lab-b')+
    circle(ox,oy,6,'lab-pin')+circle(ex,ey,6,'lab-end')+
    (hx || vy ? text(ox,164,'Start')+text(ex+8,ey-11,'Finish','start') :
      arrow(ox+66,oy-44,ox+33,oy-22,'lab-b')+text(ox,164,'Start and finish')))
  return [['Forces on the puck',setup,'Solid arrow A stays fixed. Dashed arrow B follows your controls.'],
    ['Add tip to tail',addition,'Move B to the tip of A without rotating it. The ring marks the final tip.']]
}
function gates(x,t,{distance}) {
  const px = n=>48+(n+4)*25
  const cart=px(x)
  const track=picture('Track with initial and final cart positions',line(31,111,330,111,'lab-rail')+
    Array.from({length:11},(_,i)=>line(px(i-4),111,px(i-4),119,'lab-grid')+(i%2===0?text(px(i-4),141,i-4):'')).join('')+
    line(px(2),46,px(2),109,'lab-b')+text(px(2),32,'Start +2 m')+
    `<g transform="translate(${cart} 0)"><rect class="lab-cart" x="-16" y="84" width="32" height="16" rx="4"/>`+
    circle(-9,105,4,'lab-pin')+circle(9,105,4,'lab-pin')+'</g>'+arrow(px(2),65,cart,65,'lab-a')+text(330,166,'Position (m)','end'))
  const gx=n=>59+56*n,gy=n=>104-11*n
  const graph=picture('Position against time with a secant between two observed points',
    line(59,25,59,151,'lab-rail')+line(59,gy(0),309,gy(0),'lab-grid')+
    [-4,0,2,6].map(n=>line(55,gy(n),59,gy(n),'lab-grid')+text(43,gy(n)+4,n)).join('')+
    [0,2,4].map(n=>line(gx(n),151,gx(n),155,'lab-grid')+text(gx(n),170,n)).join('')+
    line(59,151,309,151,'lab-grid')+line(gx(t),gy(x),gx(t),151,'lab-guide')+
    text(18,17,'Position (m)','start')+text(341,184,'Time (s)','end')+
    line(gx(0),gy(2),gx(t),gy(x),'lab-b')+circle(gx(0),gy(2),5,'lab-pin')+circle(gx(t),gy(x),6,'lab-end'))
  return [['Along the track',track,'The cart marks the finish. Signed change in position: '+distance+' m.'],
    ['The same two readings',graph,'Horizontal distance on this graph is elapsed time. Its slope gives the signed average velocity.']]
}
const frames = panels => panels.map(([name,plot,caption])=>'<figure><figcaption>'+name+'</figcaption>'+plot+'<p>'+caption+'</p></figure>').join('')

export function createFieldUI({main,heading,breadcrumbs,escape,runnerFor}) {
  let running
  function cancel() {
    if (running) running.engine.cancel()
    running = undefined
  }
  function render(id, packed) {
    const study = studies.find(s=>s.id===id)
    if (!study) {
      main.innerHTML=heading('Visual field study')+'<p>This study could not be found. <a href="#learn">Browse the course map</a></p>'
      return
    }
    const origin = lessonOrigin(study,packed)
    const source = study.lessons.find(l=>origin === lessonAddress(l) || origin.startsWith(lessonAddress(l)+'/'))
    const key='python-desk.field-study.v1.'+id
    let saved
    try { saved=JSON.parse(sessionStorage.getItem(key)) } catch { saved=null }
    let x=Number.isInteger(saved?.x) && saved.x>=study.range[0] && saved.x<=study.range[1] ? saved.x : study.start
    let option=study.options.includes(saved?.option) ? saved.option : study.options[0]
    let lang=id==='gates' && (saved?.lang==='cpp' || (!saved?.lang && location.pathname==='/cpp')) ? 'cpp' : 'python'
    const remember=()=>sessionStorage.setItem(key,JSON.stringify({x,option,lang}))
    const returnToken='field~'+encodeURIComponent(location.pathname+'#field-study/'+id+(origin?'/'+encodeURIComponent(origin):''))
    const title=source?.[4] ?? originUnit(study,origin)?.title ?? 'Learn'
    const back='<a href="'+escape(origin || '#learn')+'">← Back to '+escape(title)+'</a>'
    main.innerHTML=heading(study.title,study.question,breadcrumbs([['Learn','#learn'],['Visual field study']]))+
      '<article class="field-notebook"><p class="field-brief">'+study.prompt+'</p><div class="field-plots"></div>'+
      '<div class="field-controls"><label>'+study.slider+' <b data-value aria-hidden="true"></b><input type="range" min="'+study.range[0]+'" max="'+study.range[1]+'" value="'+x+'"></label>'+
      '<label>'+study.choice+'<select data-option>'+study.options.map((o,i)=>'<option value="'+o+'"'+(o===option?' selected':'')+'>'+study.choices[i]+'</option>').join('')+'</select></label>'+
      '<button type="button" data-reset>Reset setup</button></div><details class="field-calculation"><summary>Check the calculation</summary><div role="status" data-math></div></details>'+
      '<details class="field-code"><summary>Run the matching code</summary>'+
      (id==='gates'?'<label>Language <select data-lang><option value="python">Python</option><option value="cpp">C++</option></select></label>':'')+
      '<pre class="code"><code></code></pre><p data-comparison></p><button type="button" data-run></button> <button type="button" data-stop hidden>Stop</button><pre role="status" class="output" data-output hidden></pre></details></article>'+
      '<section class="field-connections"><h2>Follow the idea into a lesson</h2><div>'+study.lessons.map(l=>
        '<a href="'+escape(lessonAddress(l)+'/'+returnToken)+'"><small>'+l[0]+'</small><strong>'+l[4]+'</strong><span aria-hidden="true">→</span></a>').join('')+'</div></section><p class="field-back">'+back+'</p>'
    const one=selector=>main.querySelector(selector)
    const range=one('.field-controls input'), choice=one('[data-option]'), language=one('[data-lang]')
    const run=one('[data-run]'), stop=one('[data-stop]'), output=one('[data-output]')
    function paint() {
      cancel()
      const model=fieldModel(id,x,option)
      const panels=id==='pulls' ? ropes(x,option,model) : gates(x,option,model)
      range.value=x
      choice.value=option
      if(language) language.value=lang
      one('[data-value]').textContent=x
      one('.field-plots').innerHTML=frames(panels)
      one('[data-math]').innerHTML='<p class="field-equation">'+model.formula+'</p><p>'+model.result+'</p><p>'+model.why+'</p>'
      one('.field-code code').textContent=model[lang]
      one('[data-comparison]').textContent=lang==='cpp'?model.comparison:''
      output.hidden=true
      run.disabled=false
      stop.hidden=true
      run.textContent=lang==='cpp'?'Compile and run C++':'Run Python'
    }
    function changed() { remember(); paint() }
    range.oninput=()=>{x=Number(range.value);changed()}
    choice.onchange=()=>{option=Number(choice.value);changed()}
    if(language) language.onchange=()=>{lang=language.value;changed()}
    one('[data-reset]').onclick=()=>{x=study.start;option=study.options[0];changed()}
    run.onclick=async()=>{
      const engine=runnerFor(lang)
      const job={engine}
      running=job
      run.disabled=true
      stop.hidden=false
      output.hidden=false
      output.textContent=lang==='cpp'?'Compiling C++…':'Running Python…'
      const result=await engine.execute(fieldModel(id,x,option)[lang])
      if (!run.isConnected || running!==job || !run.disabled) return
      running=undefined
      run.disabled=false
      stop.hidden=true
      output.textContent=result.infrastructure || result.error || result.output
    }
    stop.onclick=()=>{cancel();run.disabled=false;stop.hidden=true;output.textContent='Run stopped.';run.focus()}
    paint()
  }
  return {render,cancel}
}

