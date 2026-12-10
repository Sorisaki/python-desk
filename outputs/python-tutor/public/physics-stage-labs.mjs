// Hands-on labs inside a Physics stage. The learner's own movement or drawing becomes the data:
//   match: drag the cart (or hold the arrow keys) to make a live position graph match a target.
//   draw:  sketch a velocity graph freehand (or set it second by second), then watch the cart drive it.
// Both work with a pointer, touch or the keyboard, and an optional tone follows the speed.
import { arrow, area, dot, esc, fmt, plot, poly, seg, signed, svg, text, ticks } from './physics-stage.mjs'

// ---- Pure models (exported for tests) ----------------------------------------------------------------------
export const matchTargets = [
  { id: 'lesson', label: 'Out, wait, back', points: [[0, 2], [2, 6], [4, 6], [6, 0]] },
  { id: 'slow-fast', label: 'Slow out, quick back', points: [[0, 1], [4, 7], [6, 3]] },
  { id: 'speed-up', label: 'Speed up steadily', curve: t => 1 + 0.18 * t * t }
]
export function targetAt(target, t) {
  if (target.curve) return target.curve(t)
  const points = target.points
  let i = 1
  while (i < points.length - 1 && t > points[i][0]) i++
  const [t0, x0] = points[i - 1], [t1, x1] = points[i]
  return x0 + (x1 - x0) * (Math.min(Math.max(t, t0), t1) - t0) / (t1 - t0)
}
// Linear interpolation of a recorded trace [[t, x], ...] (t increasing).
export function traceAt(trace, t) {
  if (!trace.length) return NaN
  if (t <= trace[0][0]) return trace[0][1]
  for (let i = 1; i < trace.length; i++) if (trace[i][0] >= t) {
    const [t0, x0] = trace[i - 1], [t1, x1] = trace[i]
    return t1 === t0 ? x1 : x0 + (x1 - x0) * (t - t0) / (t1 - t0)
  }
  return trace.at(-1)[1]
}
export const TOLERANCE = 0.5
export function scoreMatch(target, trace, duration = 6) {
  const times = ticks(0, duration, 0.1)
  const inside = times.filter(t => Math.abs(traceAt(trace, t) - targetAt(target, t)) <= TOLERANCE).length
  const windows = target.points ? target.points.slice(1).map((p, i) => [target.points[i][0], p[0]]) : [[0, 2], [2, 4], [4, 6]]
  const pieces = windows.map(([t0, t1]) => {
    const want = (targetAt(target, t1) - targetAt(target, t0)) / (t1 - t0)
    const got = (traceAt(trace, t1) - traceAt(trace, t0)) / (t1 - t0)
    return { t0, t1, want, got, miss: Math.abs(want - got) }
  })
  const worst = pieces.reduce((a, b) => b.miss > a.miss ? b : a)
  return { score: Math.round(100 * inside / times.length), pieces, worst }
}
export function matchFeedback({ score, worst }) {
  const head = score >= 85 ? `${score}% of your run stayed within ${TOLERANCE} m of the target. Excellent tracking.` :
    `${score}% of your run stayed within ${TOLERANCE} m of the target.`
  if (worst.miss < 0.35) return head + ' Your speed matched every piece.'
  const { t0, t1, want, got } = worst
  const what = Math.sign(want) !== Math.sign(got) && Math.abs(want) > 0.1 ? `you moved the wrong way` :
    Math.abs(want) < 0.1 ? `the target stands still, but you kept moving` :
    Math.abs(got) < Math.abs(want) ? `you moved too slowly` : `you moved too fast`
  return `${head} The biggest gap is from ${fmt(t0)} s to ${fmt(t1)} s: ${what}. The target’s slope there is ${signed(want, 1)} m/s; yours averaged ${signed(got, 1)} m/s.`
}

export const drawGoals = [
  { id: 'park', label: 'Park at +5 m when the clock reaches 6 s', end: 5 },
  { id: 'home', label: 'Go out and come back to the start by 6 s', end: 0, away: 2 },
  { id: 'free', label: 'Free drawing' }
]
export const DRAW_STEP = 0.25
export const drawTimes = Array.from({ length: 6 / DRAW_STEP + 1 }, (_, i) => i * DRAW_STEP)
export function integrate(samples, upTo = 6) {
  let x = 0, distance = 0
  const path = [[0, 0]]
  for (let i = 1; i < samples.length; i++) {
    const t0 = drawTimes[i - 1], t1 = Math.min(drawTimes[i], upTo)
    if (t1 <= t0) break
    const v0 = samples[i - 1], v1 = v0 + (samples[i] - v0) * (t1 - t0) / DRAW_STEP
    const piece = (t1 - t0) * (v0 + v1) / 2
    distance += v0 * v1 < 0 ? (Math.abs(v0 * v0) + Math.abs(v1 * v1)) / (2 * Math.abs(v1 - v0)) * (t1 - t0) : Math.abs(piece)
    x += piece
    path.push([t1, x])
  }
  return { x, distance, path }
}
export function drawFeedback(goal, samples) {
  const { x, distance, path } = integrate(samples)
  // Area above the axis, splitting any strip whose ends straddle zero at the crossing.
  const above = samples.reduce((sum, v1, i) => {
    if (!i) return 0
    const v0 = samples[i - 1]
    if (v0 >= 0 && v1 >= 0) return sum + DRAW_STEP * (v0 + v1) / 2
    if (v0 <= 0 && v1 <= 0) return sum
    const positive = Math.max(v0, v1)
    return sum + DRAW_STEP * positive * positive / (2 * Math.abs(v1 - v0))
  }, 0)
  const below = x - above
  const areas = `The area above the axis is ${signed(above)} m and below it is ${signed(below)} m, so the cart ends at ${signed(x)} m after travelling ${fmt(distance)} m.`
  if (goal.id === 'free') return areas
  const far = Math.max(...path.map(p => Math.abs(p[1])))
  const hit = Math.abs(x - goal.end) <= 0.25 && (goal.away === undefined || far >= goal.away)
  if (hit) return 'Goal reached. ' + areas
  if (goal.away !== undefined && far < goal.away) return `It never got ${goal.away} m away. ` + areas + ' Draw more area above the axis first, then the same area below it.'
  return `Not yet: the goal is ${signed(goal.end)} m. ` + areas + (x < goal.end ? ' Add area above the axis or remove some below it.' : ' Remove some area above the axis or add some below it.')
}

// ---- Sound: pitch follows speed, left/right follows direction, silence means at rest -----------------------
export function createTone() {
  let context, oscillator, gain, pan
  return {
    start() {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext
      if (!Audio || context) return
      context = new Audio()
      oscillator = context.createOscillator(); gain = context.createGain(); pan = context.createStereoPanner?.()
      oscillator.type = 'triangle'; gain.gain.value = 0
      oscillator.connect(gain)
      if (pan) { gain.connect(pan); pan.connect(context.destination) } else gain.connect(context.destination)
      oscillator.start()
    },
    velocity(v) {
      if (!context) return
      const now = context.currentTime
      oscillator.frequency.setTargetAtTime(180 + 70 * Math.min(6, Math.abs(v)), now, 0.03)
      gain.gain.setTargetAtTime(Math.abs(v) > 0.08 ? 0.06 : 0, now, 0.04)
      pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, v / 3)), now, 0.03)
    },
    stop() { if (context) { context.close(); context = undefined } }
  }
}

// ---- Shared drawing ----------------------------------------------------------------------------------------
const RAIL = [0, 8]
function railView(w, x, { v = 0, label = '' } = {}) {
  const left = 30, right = w - 22, X = m => left + (m - RAIL[0]) / (RAIL[1] - RAIL[0]) * (right - left)
  const base = 74
  let body = seg(left - 10, base, right + 10, base, 'st-rail')
  for (const m of ticks(0, 8, w < 400 ? 2 : 1)) body += seg(X(m), base + 4, X(m), base + 10, 'st-axis') + text(X(m), base + 24, m + ' m', { anchor: 'middle', cls: 'st-tick' })
  body += `<g><rect class="st-body" x="${(X(x) - 22).toFixed(1)}" y="${base - 30}" width="44" height="24" rx="5"/>` +
    dot(X(x) - 12, base - 4, 'st-wheel', 4) + dot(X(x) + 12, base - 4, 'st-wheel', 4) + '</g>'
  if (Math.abs(v) > 0.08) body += arrow(X(x), base - 18, X(x) + Math.max(-80, Math.min(80, v * 22)), base - 18, 'velocity')
  if (label) body += text(X(x), base - 38, label, { anchor: 'middle', cls: 'st-strong' })
  return { body, X, h: 104 }
}
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const toUnits = (svgElement, clientX, clientY) => {
  const box = svgElement.getBoundingClientRect(), view = svgElement.viewBox.baseVal
  return [(clientX - box.left) / box.width * view.width, (clientY - box.top) / box.height * view.height]
}
export const reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
// Redraws inside one persistent <svg>, so pointer capture, listeners and keyboard focus survive every frame.
export function paint(container, w, h, label, body, attributes = {}) {
  let element = container.firstElementChild
  if (!element || element.viewBox?.baseVal?.height !== h) {
    container.innerHTML = svg(w, h, label, '')
    element = container.firstElementChild
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
  }
  // Parse the new drawing as a whole <svg> so self-closing SVG tags are read in SVG context, then move its children.
  const scratch = document.createElement('div')
  scratch.innerHTML = svg(w, h, label, body)
  element.replaceChildren(...scratch.firstElementChild.childNodes)
  element.setAttribute('aria-label', label)
  return element
}

// ---- Match lab ---------------------------------------------------------------------------------------------
export function matchMarkup(lab) {
  return `<div class="stage-lab" data-lab="match">
    <p class="stage-lab-brief">${esc(lab.brief)}</p>
    <div class="stage-controls"><label class="stage-select">Target <select data-stage-target>${matchTargets.map(target =>
      `<option value="${esc(target.id)}">${esc(target.label)}</option>`).join('')}</select></label>
      <label class="stage-select">Clock <select data-lab-speed><option value="1">real time</option><option value="0.5">half speed</option></select></label>
      <button type="button" class="stage-chip" data-lab-sound aria-pressed="false">Sound</button></div>
    <div class="stage-panel" data-lab-rail></div>
    <div class="stage-panel" data-lab-graph></div>
    <div class="stage-transport"><button type="button" class="primary" data-lab-start>Start the clock</button><output data-lab-clock>t = 0 s</output></div>
    <p class="stage-lab-result" role="status" data-lab-result>Drag the cart, or focus it and hold the arrow keys. The clock runs for 6 s once you start.</p></div>`
}

export function mountMatch(root, { w }) {
  const $ = selector => root.querySelector(selector)
  const tone = createTone()
  let target = matchTargets[0], x = targetAt(target, 0), trace = [], t = 0, phase = 'ready', frame, last, sound = false, held = 0, keyTimer

  function velocityNow() {
    const recent = trace.filter(([s]) => s >= t - 0.2)
    return recent.length > 1 ? (recent.at(-1)[1] - recent[0][1]) / Math.max(0.05, recent.at(-1)[0] - recent[0][0]) : 0
  }
  function drawRail() {
    const { body, h } = railView(w, x, { v: phase === 'run' ? velocityNow() : 0, label: phase === 'run' ? 'you' : 'drag me' })
    const rail = paint($('[data-lab-rail]'), w, h, 'Your cart, position in metres', body,
      { role: 'slider', tabindex: '0', 'aria-valuemin': '0', 'aria-valuemax': '8', class: 'stage-drag-rail' })
    rail.setAttribute('aria-valuenow', fmt(x)); rail.setAttribute('aria-valuetext', fmt(x) + ' m')
  }
  function drawGraph() {
    const P = plot({ w, h: 190, x: [0, 6], y: [0, 8], xTicks: ticks(0, 6, 1), yTicks: ticks(0, 8, 2), xLabel: 't (s)', yLabel: 'x (m)' })
    const fine = ticks(0, 6, 0.1)
    const band = [...fine.map(s => [P.X(s), P.Y(Math.min(8, targetAt(target, s) + TOLERANCE))]), ...fine.reverse().map(s => [P.X(s), P.Y(Math.max(0, targetAt(target, s) - TOLERANCE))])]
    let body = P.frame + area(band, 'st-area stage-band') + poly(ticks(0, 6, 0.1).map(s => [P.X(s), P.Y(targetAt(target, s))]), 'st-line st-thin stage-target')
    if (trace.length > 1) body += poly(trace.map(([s, v]) => [P.X(s), P.Y(v)]), 'st-line q-position')
    body += dot(P.X(t), P.Y(x), 'st-fill q-position') + P.cursor(t) + text(P.X(6) - 4, P.Y(targetAt(target, 6)) - 10, 'target', { anchor: 'end', cls: 'st-tick' })
    paint($('[data-lab-graph]'), w, 190, `Target position graph, ${target.label}, with your trace so far`, body)
  }
  const draw = () => { drawRail(); drawGraph(); $('[data-lab-clock]').textContent = 't = ' + fmt(t, 1) + ' s' }

  function move(next) {
    x = clamp(next, 0, 8)
    if (phase === 'run') tone.velocity(velocityNow())
    drawRail(); if (phase !== 'run') drawGraph()
  }
  function finish() {
    phase = 'done'; cancelAnimationFrame(frame); tone.velocity(0); tone.stop()
    const result = scoreMatch(target, trace)
    $('[data-lab-result]').textContent = matchFeedback(result)
    $('[data-lab-start]').textContent = 'Try again'
    draw()
  }
  function run() {
    const speed = Number($('[data-lab-speed]').value)
    phase = 'run'; trace = [[0, x]]; t = 0; last = undefined
    if (sound) tone.start()
    $('[data-lab-start]').textContent = 'Stop'
    $('[data-lab-result]').textContent = 'Go. Keep the cart on the target line.'
    const tick = now => {
      if (!root.isConnected) return tone.stop()
      if (last !== undefined) t = Math.min(6, t + (now - last) / 1000 * speed)
      last = now
      trace.push([t, x])
      if (sound) tone.velocity(velocityNow())
      draw()
      if (t >= 6) return finish()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  function halt() {
    phase = 'ready'; cancelAnimationFrame(frame); clearTimeout(keyTimer); tone.velocity(0); tone.stop()
    $('[data-lab-start]').textContent = 'Start the clock'
  }
  function start() {
    if (phase === 'run' || phase === 'count') return halt()
    x = targetAt(target, 0); trace = []; t = 0; draw()
    phase = 'count'
    let count = 3
    const result = $('[data-lab-result]')
    const next = () => {
      if (phase !== 'count' || !root.isConnected) return
      if (count === 0) return run()
      result.textContent = `Starting in ${count}… The cart is on the target’s starting mark.`
      count--
      keyTimer = setTimeout(next, reduced() ? 700 : 800)
    }
    $('[data-lab-start]').textContent = 'Stop'
    next()
  }

  root.addEventListener('pointerdown', event => {
    const rail = event.target.closest('[data-lab-rail] svg')
    if (!rail || phase === 'done') return
    rail.setPointerCapture(event.pointerId)
    const follow = e => move((toUnits(rail, e.clientX, e.clientY)[0] - 30) / (w - 52) * 8)
    follow(event)
    rail.onpointermove = follow
    rail.onpointerup = rail.onpointercancel = () => { rail.onpointermove = null }
  })
  root.addEventListener('keydown', event => {
    if (!event.target.closest?.('svg.stage-drag-rail')) return
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key]
    if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); move(event.key === 'Home' ? 0 : 8); return }
    if (!step) return
    event.preventDefault()
    // Holding a key speeds up gently, so a keyboard learner can produce both slow and fast motion.
    held = event.repeat ? Math.min(held + 1, 12) : 0
    move(x + step * (0.05 + held * 0.012))
  })
  root.addEventListener('change', event => {
    if (event.target.matches('[data-stage-target]')) { halt(); target = matchTargets.find(item => item.id === event.target.value); x = targetAt(target, 0); trace = []; t = 0; draw() }
  })
  root.addEventListener('click', event => {
    if (event.target.closest('[data-lab-start]')) start()
    const chip = event.target.closest('[data-lab-sound]')
    if (chip) { sound = !sound; chip.setAttribute('aria-pressed', String(sound)); if (!sound) tone.stop() }
  })
  draw()
  return () => { cancelAnimationFrame(frame); clearTimeout(keyTimer); tone.stop() }
}

// ---- Draw lab ----------------------------------------------------------------------------------------------
export function drawMarkup(lab) {
  return `<div class="stage-lab" data-lab="draw">
    <p class="stage-lab-brief">${esc(lab.brief)}</p>
    <div class="stage-controls"><label class="stage-select">Goal <select data-lab-goal>${drawGoals.map(goal =>
      `<option value="${esc(goal.id)}">${esc(goal.label)}</option>`).join('')}</select></label>
      <button type="button" data-lab-clear>Clear</button><button type="button" class="stage-chip" data-lab-sound aria-pressed="false">Sound</button></div>
    <div class="stage-panel" data-lab-velocity></div>
    <details class="stage-keys"><summary>Set the velocity second by second instead</summary><div class="stage-levels">${ticks(0, 6, 1).map(s =>
      `<label>${s} s <output data-lab-key-out="${s}">0</output><input type="range" min="-4" max="4" step="0.5" value="0" data-lab-key="${s}"></label>`).join('')}</div></details>
    <div class="stage-panel" data-lab-rail></div>
    <div class="stage-panel" data-lab-position></div>
    <div class="stage-transport"><button type="button" class="primary" data-lab-drive>Drive it</button><output data-lab-clock>t = 0 s</output></div>
    <p class="stage-lab-result" role="status" data-lab-result>Draw on the velocity graph with your mouse or finger. Above the axis moves the cart right; below moves it left.</p></div>`
}

export function mountDraw(root, { w }) {
  const $ = selector => root.querySelector(selector)
  const tone = createTone()
  let samples = drawTimes.map(() => 0), goal = drawGoals[0], t = 0, frame, sound = false, driving = false
  const V = () => plot({ w, h: 190, x: [0, 6], y: [-4, 4], xTicks: ticks(0, 6, 1), yTicks: ticks(-4, 4, 2), xLabel: 't (s)', yLabel: 'v (m/s)' })
  const vAt = s => { const i = Math.min(samples.length - 2, Math.floor(s / DRAW_STEP)); return samples[i] + (samples[i + 1] - samples[i]) * (s - drawTimes[i]) / DRAW_STEP }

  function drawVelocity() {
    const P = V(), upTo = driving || t > 0 ? t : 0
    let body = P.frame
    if (upTo > 0) {
      const strip = drawTimes.filter(s => s <= upTo)
      for (let i = 1; i < strip.length; i++) {
        const corners = [[strip[i - 1], 0], [strip[i - 1], samples[i - 1]], [strip[i], samples[i]], [strip[i], 0]].map(([a, b]) => [P.X(a), P.Y(b)])
        body += area(corners, 'st-area q-position' + (samples[i - 1] + samples[i] < 0 ? ' st-area-neg' : ''))
      }
    }
    body += poly(drawTimes.map((s, i) => [P.X(s), P.Y(samples[i])]), 'st-line q-velocity') + (upTo > 0 ? P.cursor(upTo) : '')
    body += `<rect class="stage-hit" x="0" y="0" width="${w}" height="190"/>`
    paint($('[data-lab-velocity]'), w, 190, 'Your velocity graph: ' + ticks(0, 6, 1).map(s => `${signed(vAt(s), 1)} m/s at ${s} s`).join(', '), body)
  }
  function drawMotion() {
    const { path, x } = integrate(samples, Math.max(t, 0))
    const full = integrate(samples)
    const xs = full.path.map(p => p[1])
    const lo = Math.min(-2, Math.floor(Math.min(...xs))), hi = Math.max(6, Math.ceil(Math.max(...xs)))
    const P = plot({ w, h: 170, x: [0, 6], y: [lo, hi], xTicks: ticks(0, 6, 1), yTicks: ticks(lo, hi, hi - lo > 12 ? 4 : 2), xLabel: 't (s)', yLabel: 'x (m)' })
    let body = P.frame + poly(full.path.map(([a, b]) => [P.X(a), P.Y(b)]), 'st-line q-position st-ghost')
    if (goal.end !== undefined) body += seg(P.X(5.8), P.Y(goal.end), P.X(6), P.Y(goal.end), 'st-line q-energy') + text(P.X(5.7), P.Y(goal.end) + 4, 'goal', { anchor: 'end', cls: 'st-tick' })
    if (t > 0) body += poly(path.map(([a, b]) => [P.X(a), P.Y(b)]), 'st-line q-position') + dot(P.X(t), P.Y(x), 'st-fill q-position') + P.cursor(t)
    paint($('[data-lab-position]'), w, 170, `Position built from your velocity: the cart ends at ${signed(full.x)} m`, body)
    const left = 30, right = w - 22, X = m => left + (m - lo) / (hi - lo) * (right - left), base = 74
    let rail = seg(left - 10, base, right + 10, base, 'st-rail')
    for (const m of ticks(lo, hi, hi - lo > 12 ? 4 : 2)) rail += seg(X(m), base + 4, X(m), base + 10, 'st-axis') + text(X(m), base + 24, signed(m) + ' m', { anchor: 'middle', cls: 'st-tick' })
    if (goal.end !== undefined) rail += seg(X(goal.end), base - 44, X(goal.end), base, 'st-guide') + text(X(goal.end), base - 48, 'goal', { anchor: 'middle', cls: 'st-tick' })
    for (let s = 0; s < t; s += 0.5) rail += dot(X(integrate(samples, s).x), base, 'st-fill q-position st-faint', 3.2)
    rail += `<rect class="st-body" x="${(X(x) - 20).toFixed(1)}" y="${base - 28}" width="40" height="22" rx="4"/>` + dot(X(x) - 11, base - 4, 'st-wheel', 3.6) + dot(X(x) + 11, base - 4, 'st-wheel', 3.6)
    const v = t > 0 ? vAt(Math.min(t, 6)) : 0
    if (Math.abs(v) > 0.08) rail += arrow(X(x), base - 17, X(x) + Math.max(-70, Math.min(70, v * 18)), base - 17, 'velocity')
    paint($('[data-lab-rail]'), w, 104, `The cart at ${signed(x)} metres`, rail)
    $('[data-lab-clock]').textContent = 't = ' + fmt(t, 1) + ' s'
  }
  const draw = () => { drawVelocity(); drawMotion() }

  function stroke(event, svgElement, previous) {
    const [ux, uy] = toUnits(svgElement, event.clientX, event.clientY)
    const s = clamp((ux - 46) / (w - 64) * 6, 0, 6)
    const value = clamp(Math.round((4 - (uy - 22) / (190 - 52) * 8) * 4) / 4, -4, 4)
    const i = Math.round(s / DRAW_STEP)
    // Fill every sample between the previous and current pointer position so fast strokes leave no gaps.
    if (previous) {
      const [j, from] = previous, steps = Math.abs(i - j)
      for (let k = 0; k <= steps; k++) samples[j + Math.sign(i - j) * k] = from + (value - from) * (steps ? k / steps : 1)
    } else samples[i] = value
    t = 0; draw()
    return [i, value]
  }
  root.addEventListener('pointerdown', event => {
    const target = event.target.closest('[data-lab-velocity] svg')
    if (!target || driving) return
    event.preventDefault()
    target.setPointerCapture(event.pointerId)
    let previous = stroke(event, target)
    target.onpointermove = e => { previous = stroke(e, target, previous) }
    target.onpointerup = target.onpointercancel = () => { target.onpointermove = null; syncKeys() }
  })
  function syncKeys() {
    for (const input of root.querySelectorAll('[data-lab-key]')) {
      const value = vAt(Number(input.dataset.labKey))
      input.value = String(Math.round(value * 2) / 2)
      $(`[data-lab-key-out="${input.dataset.labKey}"]`).textContent = signed(Number(input.value), 1)
    }
  }
  root.addEventListener('input', event => {
    if (!event.target.matches('[data-lab-key]')) return
    const keys = [...root.querySelectorAll('[data-lab-key]')].map(input => Number(input.value))
    samples = drawTimes.map(s => { const i = Math.min(5, Math.floor(s)); return keys[i] + (keys[i + 1] - keys[i]) * (s - i) })
    $(`[data-lab-key-out="${event.target.dataset.labKey}"]`).textContent = signed(Number(event.target.value), 1)
    t = 0; draw()
  })
  root.addEventListener('change', event => {
    if (event.target.matches('[data-lab-goal]')) { goal = drawGoals.find(item => item.id === event.target.value); t = 0; draw() }
  })
  function drive() {
    if (driving) return
    driving = true; t = 0
    if (sound) tone.start()
    const jump = reduced()
    let last
    $('[data-lab-result]').textContent = 'Driving your velocity graph…'
    const tick = now => {
      if (!root.isConnected) return tone.stop()
      const elapsed = last === undefined ? 0 : (now - last) / 1000
      if (jump && last !== undefined && elapsed < 0.5) { frame = requestAnimationFrame(tick); return }
      last = now
      t = Math.min(6, t + (jump ? 0.75 : elapsed))
      if (sound) tone.velocity(vAt(Math.min(t, 6)))
      draw()
      if (t >= 6) {
        driving = false; tone.velocity(0); tone.stop()
        $('[data-lab-result]').textContent = drawFeedback(goal, samples)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  root.addEventListener('click', event => {
    if (event.target.closest('[data-lab-drive]')) drive()
    if (event.target.closest('[data-lab-clear]')) { samples = drawTimes.map(() => 0); t = 0; syncKeys(); draw(); $('[data-lab-result]').textContent = 'Cleared. Draw a new velocity graph.' }
    const chip = event.target.closest('[data-lab-sound]')
    if (chip) { sound = !sound; chip.setAttribute('aria-pressed', String(sound)); if (!sound) tone.stop() }
  })
  draw()
  return () => { cancelAnimationFrame(frame); tone.stop() }
}

export const labKinds = { match: [matchMarkup, mountMatch], draw: [drawMarkup, mountDraw] }
