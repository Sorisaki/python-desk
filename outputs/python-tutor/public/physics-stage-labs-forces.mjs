// Hands-on labs for the Forces chapter, registered into the shared lab registry:
//   fbd:  build a free-body diagram for a chosen system; every wrong arrow gets a reason.
//   slip: push a box in real time; it takes more to start it than to keep it sliding.
//   cut:  predict the path, then cut a whirling puck's string at any moment.
import { arrow, dot, esc, fmt, plot, poly, seg, signed, text, ticks } from './physics-stage.mjs'
import { clamp, createTone, labKinds, paint, reduced } from './physics-stage-labs.mjs'
import { artDefs, book, box, feltTable, floor, pin, puck, shadow, table, wash } from './physics-art.mjs'

// ---- Free-body builder (pure parts exported for tests) -----------------------------------------------------
export const fbdCards = [
  { id: 'earth-box', label: 'Earth pulls the box down, 20 N', by: 'Earth', on: 'box', fy: -20 },
  { id: 'earth-book', label: 'Earth pulls the book down, 10 N', by: 'Earth', on: 'book', fy: -10 },
  { id: 'book-box', label: 'The book presses down on the box, 10 N', by: 'book', on: 'box', fy: -10 },
  { id: 'box-book', label: 'The box pushes up on the book, 10 N', by: 'box', on: 'book', fy: 10 },
  { id: 'table-box', label: 'The table pushes up on the box', by: 'table', on: 'box', fy: null },
  { id: 'box-table', label: 'The box presses down on the table, 30 N', by: 'box', on: 'table', fy: -30 },
  { id: 'box-earth', label: 'The box pulls Earth up, 20 N', by: 'box', on: 'Earth', fy: 20 },
  { id: 'book-weight-on-box', label: 'The book’s weight acts on the box, 10 N', by: 'nobody', on: 'box', fy: -10, fake: true }
]
export const fbdSystems = { box: ['box'], book: ['book'], both: ['box', 'book'] }
const systemName = { box: 'the box', book: 'the book', both: 'the book and box together' }

export function fbdCheck(system, chosen, tablePush) {
  const members = fbdSystems[system]
  const inside = name => members.includes(name)
  const notes = []
  let right = 0
  const wanted = fbdCards.filter(card => !card.fake && inside(card.on) && !inside(card.by))
  for (const card of fbdCards) {
    const picked = chosen.includes(card.id), belongs = wanted.includes(card)
    if (picked && belongs) { right++; continue }
    if (!picked && !belongs) continue
    if (!picked) { notes.push({ id: card.id, kind: 'missing', text: `Missing: ${card.label.replace(/, \d+ N$/, '')}. It is exerted by something outside your system (${card.by === 'Earth' ? 'Earth' : 'the ' + card.by}) on something inside it (the ${card.on}).` }); continue }
    if (card.fake) notes.push({ id: card.id, kind: 'wrong', misconception: 'weight-passes-through', text: 'There is no such force. The book’s weight is Earth pulling on the book. The book acts on the box only by pressing on it, which is a separate contact force.' })
    else if (inside(card.on) && inside(card.by)) notes.push({ id: card.id, kind: 'wrong', text: `Both the ${card.by} and the ${card.on} are inside your system, so this force is internal. Its partner cancels it; leave internal forces off.` })
    else notes.push({ id: card.id, kind: 'wrong', misconception: card.by === members[0] || inside(card.by) ? 'third-law-same-object' : 'wrong-object',
      text: `This force acts on the ${card.on}, not on ${systemName[system]}. ${inside(card.by) ? 'It is the third-law partner of a force on your system; partners always act on different objects.' : 'Each arrow belongs on the diagram of the object that receives it.'}` })
  }
  const needsTable = wanted.some(card => card.id === 'table-box')
  const tableNeeded = system === 'book' ? null : 30
  if (needsTable && chosen.includes('table-box') && tablePush !== tableNeeded) {
    notes.push({ id: 'table-box', kind: 'value', misconception: tablePush === 20 ? 'phys.contact-equals-weight' : undefined,
      text: tablePush === 20 ? 'The table’s push is not just the box’s weight. Nothing accelerates, so it must also cancel the book’s 10 N press: 30 N.' : `With ${fmt(tablePush)} N up, the forces on the system do not cancel, yet nothing accelerates. The table must push 30 N.` })
  }
  const perfect = notes.length === 0
  return { perfect, right, total: wanted.length, notes }
}

function fbdMarkup(lab) {
  return `<div class="stage-lab" data-lab="fbd">
    <p class="stage-lab-brief">${esc(lab.brief)}</p>
    <div class="stage-controls"><label class="stage-select">System <select data-fbd-system><option value="box">the box</option><option value="book">the book</option><option value="both">book and box together</option></select></label></div>
    <div class="stage-fbd">
      <fieldset class="stage-cards"><legend>Choose the forces on your system</legend>${fbdCards.map(card =>
        `<button type="button" class="stage-card" data-fbd-card="${card.id}" aria-pressed="false">${esc(card.label)}</button>`).join('')}
        <label class="stage-range">Table’s push <input type="range" min="0" max="40" step="5" value="20" data-fbd-table><output data-fbd-table-out>20 N</output></label></fieldset>
      <div class="stage-panel" data-fbd-preview></div>
    </div>
    <div class="actions"><button type="button" class="primary" data-fbd-check>Check my diagram</button><button type="button" data-fbd-clear>Start again</button></div>
    <div class="stage-lab-result" role="status" data-lab-result>Pick arrows on the left; your diagram builds on the right.</div></div>`
}

function mountFbd(root, { w }) {
  const $ = selector => root.querySelector(selector)
  let system = 'box', chosen = [], push = 20
  const width = 260, h = 300
  function preview() {
    const cx = width / 2, cy = 150, k = 2.4
    const name = systemName[system]
    let body = dot(cx, cy, 'st-fill q-neutral', 6) + text(cx - 40, cy + 4, name, { anchor: 'end', cls: 'st-tick' })
    let net = 0
    chosen.forEach((id, i) => {
      const card = fbdCards.find(item => item.id === id)
      const fy = card.fy ?? push
      net += fy
      const dx = (i - (chosen.length - 1) / 2) * 12
      body += arrow(cx + dx, cy, cx + dx, cy - fy * k, 'force', { width: 2.6 })
    })
    body += text(10, 20, chosen.length ? `${chosen.length} arrow${chosen.length > 1 ? 's' : ''}, net ${signed(net)} N` : 'No arrows yet', { cls: 'st-strong' })
    if (chosen.length && Math.abs(net) > 0.01) body += text(10, h - 10, 'Nothing accelerates: net should be 0.', { cls: 'st-tick' })
    paint($('[data-fbd-preview]'), width, h, `Your free-body diagram for ${name}: ${chosen.length} arrows, net force ${fmt(net)} N.`, body)
  }
  function sync() {
    for (const button of root.querySelectorAll('[data-fbd-card]')) button.setAttribute('aria-pressed', String(chosen.includes(button.dataset.fbdCard)))
    preview()
  }
  root.addEventListener('click', event => {
    const card = event.target.closest('[data-fbd-card]')
    if (card) {
      const id = card.dataset.fbdCard
      chosen = chosen.includes(id) ? chosen.filter(item => item !== id) : [...chosen, id]
      return sync()
    }
    if (event.target.closest('[data-fbd-clear]')) { chosen = []; $('[data-lab-result]').textContent = 'Pick arrows on the left; your diagram builds on the right.'; return sync() }
    if (event.target.closest('[data-fbd-check]')) {
      const result = fbdCheck(system, chosen, push)
      const head = result.perfect ? `Correct: every arrow on ${systemName[system]} and nothing else.` :
        `${result.right} of ${result.total} needed arrows chosen. Look again at these:`
      $('[data-lab-result]').innerHTML = `<p>${esc(head)}</p>${result.notes.length ? '<ul>' + result.notes.map(note => `<li data-fbd-note="${note.id}">${esc(note.text)}</li>`).join('') + '</ul>' : ''}`
    }
  })
  root.addEventListener('input', event => {
    if (event.target.matches('[data-fbd-table]')) { push = Number(event.target.value); $('[data-fbd-table-out]').textContent = push + ' N'; preview() }
  })
  root.addEventListener('change', event => {
    if (event.target.matches('[data-fbd-system]')) { system = event.target.value; chosen = []; $('[data-lab-result]').textContent = `New system: ${systemName[system]}. Choose its arrows.`; sync() }
  })
  sync()
  return () => {}
}

// ---- Slip lab: a box you push in real time ------------------------------------------------------------------
export const slipBox = { m: 5, muS: 0.5, muK: 0.3 }
// One step of the box under push P (N): returns the new {v, sliding, f, a}. Static until P exceeds μ_s N;
// once sliding, kinetic friction opposes the motion until the box stops again.
export function slipStep({ v, sliding }, P, dt, { m, muS, muK } = slipBox) {
  const N = m * 10, limit = muS * N, kinetic = muK * N
  if (!sliding) {
    if (P <= limit) return { v: 0, sliding: false, f: P, a: 0 }
    sliding = true
  }
  const a = (P - kinetic) / m
  const next = v + a * dt
  if (next <= 0 && P <= limit) return { v: 0, sliding: false, f: Math.min(P, kinetic), a: 0 }
  return { v: Math.max(0, next), sliding: true, f: kinetic, a }
}

function slipMarkup(lab) {
  return `<div class="stage-lab" data-lab="slip">
    <p class="stage-lab-brief">${esc(lab.brief)}</p>
    <div class="stage-panel" data-slip-scene></div>
    <div class="stage-controls"><label class="stage-range">Push <input type="range" min="0" max="40" step="0.5" value="0" data-slip-push><output data-slip-out>0 N</output></label>
      <button type="button" data-slip-letgo>Let go</button><button type="button" data-slip-reset>Reset</button></div>
    <div class="stage-panel" data-slip-chart></div>
    <p class="stage-lab-result" role="status" data-lab-result>Goal: get the box moving, then keep it sliding at a steady speed for 3 seconds.</p></div>`
}

function mountSlip(root, { w }) {
  const $ = selector => root.querySelector(selector)
  let P = 0, state = { v: 0, sliding: false, f: 0, a: 0 }, x = 0, t = 0, history = [], frame, last, breakaway = null, steady = 0, done = false
  const p = 'slip'
  function draw() {
    const h = 170, ground = 140, s = 70, cx = w * 0.55
    const offset = (x * 40) % 60
    let body = wash(p, w, h) + artDefs(p) + floor(p, 0, w, ground, 30)
    for (let mark = -offset; mark < w; mark += 60) body += seg(mark, ground + 6, mark + 18, ground + 6, 'st-guide')
    body += shadow(p, cx, ground + 1, s + 8, 4) + box(p, cx - s / 2, ground - s, s, s, '5 kg')
    body += arrow(cx - s / 2 - 2 - P * 1.6, ground - s / 2, cx - s / 2 - 2, ground - s / 2, 'force', { width: 3 }) + text(cx - s / 2 - 6, ground - s / 2 - 10, 'push ' + fmt(P, 1) + ' N', { anchor: 'end', q: 'force', cls: 'st-halo' })
    body += arrow(cx, ground - 2, cx - state.f * 1.6, ground - 2, 'force', { width: 3 }) + text(cx + 6, ground + 22, 'friction ' + fmt(state.f, 1) + ' N ' + (state.sliding ? '(kinetic)' : '(static)'), { q: 'force', cls: 'st-halo' })
    body += text(w - 10, 22, 'v = ' + fmt(state.v, 2) + ' m/s', { anchor: 'end', q: 'velocity', cls: 'st-halo' })
    paint($('[data-slip-scene]'), w, h, `Box pushed with ${fmt(P, 1)} N, friction ${fmt(state.f, 1)} N, speed ${fmt(state.v, 2)} m/s.`, body)
    const C = plot({ w, h: 170, x: [Math.max(0, t - 12), Math.max(12, t)], y: [0, 40], xTicks: ticks(Math.ceil(Math.max(0, t - 12)), Math.max(12, t), 2), yTicks: ticks(0, 40, 10), xLabel: 't (s)', yLabel: 'force (N), speed ×10' })
    const recent = history.filter(([s]) => s >= t - 12)
    let chart = C.frame + seg(C.X(Math.max(0, t - 12)), C.Y(25), C.X(Math.max(12, t)), C.Y(25), 'st-guide') + seg(C.X(Math.max(0, t - 12)), C.Y(15), C.X(Math.max(12, t)), C.Y(15), 'st-guide')
    if (recent.length > 1) {
      chart += poly(recent.map(([s, push]) => [C.X(s), C.Y(push)]), 'st-line q-force')
      chart += poly(recent.map(([s, , f]) => [C.X(s), C.Y(f)]), 'st-line st-thin q-force')
      chart += poly(recent.map(([s, , , v]) => [C.X(s), C.Y(Math.min(40, v * 10))]), 'st-line q-velocity')
    }
    chart += text(C.X(Math.max(12, t)) - 4, C.Y(25) - 4, '25 N to start', { anchor: 'end', cls: 'st-tick' }) + text(C.X(Math.max(12, t)) - 4, C.Y(15) - 4, '15 N to keep going', { anchor: 'end', cls: 'st-tick' })
    paint($('[data-slip-chart]'), w, 170, 'Push (solid), friction (dashed) and speed over the last 12 seconds.', chart)
  }
  function tick(now) {
    if (!root.isConnected) return
    const dt = last === undefined ? 0 : Math.min(0.1, (now - last) / 1000)
    last = now
    const before = state.sliding
    state = slipStep(state, P, dt)
    if (!before && state.sliding && breakaway === null) breakaway = P
    x += state.v * dt; t += dt
    history.push([t, P, state.f, state.v])
    if (history.length > 2000) history.shift()
    steady = state.sliding && state.v > 0.1 && Math.abs(state.a) < 0.15 ? steady + dt : 0
    if (!done && steady >= 3) {
      done = true
      $('[data-lab-result]').textContent = `Steady sliding. It took ${fmt(breakaway ?? 25, 1)} N to break the box free, but only about ${fmt(P, 1)} N to keep it going: kinetic friction (15 N) is smaller than the static limit (25 N). Moving needs no extra force forward, only enough to cancel friction.`
    }
    draw()
    frame = requestAnimationFrame(tick)
  }
  root.addEventListener('input', event => {
    if (!event.target.matches('[data-slip-push]')) return
    P = Number(event.target.value); $('[data-slip-out]').textContent = fmt(P, 1) + ' N'
    if (frame === undefined) frame = requestAnimationFrame(tick)
  })
  root.addEventListener('click', event => {
    if (event.target.closest('[data-slip-letgo]')) { P = 0; $('[data-slip-push]').value = 0; $('[data-slip-out]').textContent = '0 N' }
    if (event.target.closest('[data-slip-reset]')) {
      P = 0; state = { v: 0, sliding: false, f: 0, a: 0 }; x = 0; t = 0; history = []; breakaway = null; steady = 0; done = false
      $('[data-slip-push]').value = 0; $('[data-slip-out]').textContent = '0 N'
      $('[data-lab-result]').textContent = 'Goal: get the box moving, then keep it sliding at a steady speed for 3 seconds.'
      draw()
    }
  })
  draw()
  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}

// ---- Cut the string -----------------------------------------------------------------------------------------
export const cutPuck = { m: 0.5, r: 2, v: 4 }
// Position of the puck (metres from the pin) at time t when the string was cut at time tc (or never).
export function puckAt(t, tc = Infinity, { r, v } = cutPuck) {
  const w = v / r, ta = Math.min(t, tc), a = w * ta
  const x = r * Math.cos(a), y = r * Math.sin(a)
  if (t <= tc) return { x, y, attached: true }
  const s = t - tc
  return { x: x - v * Math.sin(a) * s, y: y + v * Math.cos(a) * s, attached: false }
}
export const cutChoices = [
  { id: 'out', label: 'A: straight outward, away from the pin' },
  { id: 'tangent', label: 'B: straight on, along the direction it was moving' },
  { id: 'spiral', label: 'C: curving outward in a widening spiral' }
]
export function cutFeedback(choice) {
  if (choice === 'tangent') return 'As you predicted: once the string is cut no horizontal force acts, so the puck keeps the velocity it had, which was along the tangent.'
  return `It went straight on along the tangent, not ${choice === 'out' ? 'outward' : 'in a curve'}. Just before the cut its velocity had no outward part, and after the cut nothing pushes it outward. There is no “centrifugal” force on the puck; the string was the only horizontal force, and it pulled inward.`
}

function cutMarkup(lab) {
  return `<div class="stage-lab" data-lab="cut">
    <p class="stage-lab-brief">${esc(lab.brief)}</p>
    <fieldset class="stage-choices" data-cut-predict><legend>Predict first: the string is cut while the puck moves. Which path does it take?</legend>${cutChoices.map(choice =>
      `<label><input type="radio" name="cut-choice" value="${choice.id}"> ${esc(choice.label)}</label>`).join('')}</fieldset>
    <div class="stage-panel" data-cut-table tabindex="0" aria-describedby="cut-help"></div>
    <p class="small" id="cut-help">Focus the table and press Space, or use the button, to cut the string at any moment.</p>
    <div class="actions"><button type="button" class="primary" data-cut-go disabled>Start it spinning</button><button type="button" data-cut-cut disabled>Cut the string</button></div>
    <p class="stage-lab-result" role="status" data-lab-result>Choose a prediction to begin.</p></div>`
}

function mountCut(root, { w }) {
  const $ = selector => root.querySelector(selector)
  const p = 'cut', h = w < 400 ? 300 : 320
  const tone = createTone()
  let t = 0, tc = Infinity, frame, last, choice = null, running = false, flights = []
  const R = w < 400 ? 70 : 80, cx = w / 2, cy = h / 2, sc = R / cutPuck.r
  const X = x => cx + x * sc, Y = y => cy - y * sc
  function draw() {
    const pos = puckAt(t, tc)
    let body = wash(p, w, h) + artDefs(p) + feltTable(p, 8, 8, w - 16, h - 16) + `<circle class="st-guide" cx="${cx}" cy="${cy}" r="${R}" fill="none"/>`
    for (const flight of flights) if (flight.length > 1) body += poly(flight, 'st-line st-thin q-velocity st-faint')
    if (!running && !Number.isFinite(tc) && choice) {
      // The three predicted paths, drawn from the right-hand point where the puck moves up the page.
      body += `<g class="st-faint">${seg(X(2), Y(0), X(2) + 120, Y(0), 'st-sketch')}${seg(X(2), Y(0), X(2), Y(0) - 130, 'st-sketch')}${poly(ticks(0, 1.2, 0.1).map(s => [X(2 + s * s * 2), Y(s * 3.4)]), 'st-sketch')}</g>` +
        text(X(2) + 124, Y(0) + 4, 'A', { cls: 'st-strong' }) + text(X(2) + 4, Y(0) - 132, 'B', { cls: 'st-strong' }) + text(X(2 + 2.9), Y(4.1), 'C', { cls: 'st-strong' })
    }
    if (pos.attached) body += seg(cx, cy, X(pos.x), Y(pos.y), 'art-rope')
    else {
      const cut = puckAt(tc, tc)
      body += seg(cx, cy, cx + (X(cut.x) - cx) * 0.4, cy + (Y(cut.y) - cy) * 0.4, 'art-rope') + dot(X(cut.x), Y(cut.y), 'st-open q-force', 5)
    }
    body += pin(cx, cy) + shadow(p, X(pos.x) + 3, Y(pos.y) + 4, 26, 6) + puck(p, X(pos.x), Y(pos.y))
    const a = Math.min(t, tc) * cutPuck.v / cutPuck.r
    const vx = -Math.sin(a), vy = Math.cos(a)
    body += arrow(X(pos.x), Y(pos.y), X(pos.x) + vx * 44, Y(pos.y) - vy * 44, 'velocity', { width: 3 })
    if (pos.attached) body += arrow(X(pos.x), Y(pos.y), X(pos.x) - Math.cos(a) * 34, Y(pos.y) + Math.sin(a) * 34, 'force', { width: 3 }) +
      text(16, h - 22, 'string pulls 4 N inward; speed 4 m/s', { cls: 'st-tick st-halo' })
    else body += text(16, h - 22, 'string cut: no horizontal force', { cls: 'st-tick st-halo' })
    paint($('[data-cut-table]'), w, h, pos.attached ? 'A puck whirls on a string around a pin, seen from above.' : 'The string is cut; the puck slides off in a straight line along the tangent.', body)
  }
  function tick(now) {
    if (!root.isConnected) return tone.stop()
    const dt = last === undefined ? 0 : Math.min(0.05, (now - last) / 1000)
    last = now
    t += dt * (reduced() ? 0.5 : 1)
    const pos = puckAt(t, tc)
    if (!pos.attached) flights.at(-1).push([X(pos.x), Y(pos.y)])
    draw()
    if (!pos.attached && (Math.abs(X(pos.x) - cx) > w / 2 - 12 || Math.abs(Y(pos.y) - cy) > h / 2 - 12)) {
      running = false
      $('[data-lab-result]').textContent = cutFeedback(choice) + ' Start again and cut at a different moment: the path is always the tangent at the cut.'
      $('[data-cut-go]').disabled = false; $('[data-cut-go]').textContent = 'Spin it again'; $('[data-cut-cut]').disabled = true
      return
    }
    frame = requestAnimationFrame(tick)
  }
  function cut() {
    if (!running || Number.isFinite(tc)) return
    tc = t; flights.push([])
    $('[data-cut-cut]').disabled = true
  }
  root.addEventListener('change', event => {
    if (!event.target.matches('[name="cut-choice"]')) return
    choice = event.target.value
    $('[data-cut-go]').disabled = false
    $('[data-lab-result]').textContent = 'Prediction noted. Start it spinning, then cut whenever you like.'
    draw()
  })
  root.addEventListener('click', event => {
    if (event.target.closest('[data-cut-go]')) {
      t = 0; tc = Infinity; last = undefined; running = true
      $('[data-cut-go]').disabled = true; $('[data-cut-cut]').disabled = false
      $('[data-cut-table]').focus()
      cancelAnimationFrame(frame); frame = requestAnimationFrame(tick)
    }
    if (event.target.closest('[data-cut-cut]')) cut()
  })
  root.addEventListener('keydown', event => {
    if (event.target.closest('[data-cut-table]') && (event.key === ' ' || event.key === 'Enter')) { event.preventDefault(); cut() }
  })
  draw()
  return () => { cancelAnimationFrame(frame); tone.stop() }
}

Object.assign(labKinds, { fbd: [fbdMarkup, mountFbd], slip: [slipMarkup, mountSlip], cut: [cutMarkup, mountCut] })
