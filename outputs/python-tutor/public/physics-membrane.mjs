// One separated mode on a uniformly stretched, fixed rectangular membrane.
// Georgi, The Physics of Waves, §11.1, rectangular boundary and continuum limit.
import { number, path, svg } from './figure-kit.mjs'
import { surfacePoint, surfaceView } from './membrane-surface.mjs'

const pi = Math.PI
const slowMotion = 640 // physical seconds per screen second at 1× = 1/640
const clean = x => Math.abs(x) < 1e-12 ? 0 : x
const positions = (length, count) => Array.from({ length: count + 1 }, (_, i) => i * length / count)
const list = xs => xs.map(number).join(', ')
const reading = z => z !== 0 && Math.abs(z) < 0.01 ? z.toPrecision(1).replace('-', '−') : number(z)

// Controls use cm and fractions of one period. Positive z points up, y runs away from the front rail.
// The two selectors store indices, while m and n count half-waves from 1.
export function membrane({ across, depth, slice, cycle = 0, marker = 15, trails = false, tension = 400, density = 250 }) {
  const m = across + 1, n = depth + 1, width = 90, length = 60, amplitude = 3 // mm
  const kx = pi * m / width, ky = pi * n / length
  // Uniform pull in N/m, mass per area in g/m². Convert to SI before
  // combining the two perpendicular standing-wave components (Georgi §11.1).
  const waveSpeed = Math.sqrt(tension / (density / 1000))
  const frequency = waveSpeed / 2 * Math.hypot(m / (width / 100), n / (length / 100))
  const scale = clean(Math.cos(2 * pi * cycle)), rate = clean(-Math.sin(2 * pi * cycle))
  const shape = (x, y) => clean(Math.sin(kx * x) * Math.sin(ky * y))
  const z = (x, y) => amplitude * shape(x, y) * scale
  const velocity = (x, y) => 2 * pi * amplitude * shape(x, y) * rate // mm per period
  const xNodes = positions(width, m), yNodes = positions(length, n)
  const saddles = yNodes.slice(1, -1).flatMap(y => xNodes.slice(1, -1).map(x => ({ x, y })))
  const saddle = saddles.findIndex(p => p.x === marker && p.y === slice)
  const fixed = yNodes.includes(slice)
  const speed = velocity(marker, slice)
  const motion = fixed || xNodes.includes(marker) ? 'Fixed' : speed === 0 ? 'Turning' : speed > 0 ? 'Rising' : 'Falling'
  // Sample the same point in this mode at earlier phases, independent of
  // frame rate. A probe move must never leave a streak across the sheet.
  const past = trails ? Array.from({ length: 6 }, (_, i) => clean(Math.cos(2 * pi * (cycle - (i + 1) / 60)))) : []
  return { m, n, width, length, waveSpeed, frequency, amplitude, kx, ky, cycle, scale, rate, slice, fixed, marker, motion, past,
    saddles, saddle, xNodes, yNodes, shape, z, velocity, height: z(marker, slice) }
}

function describe(s) {
  if (s.saddle >= 0) return `Saddle site at x = ${number(s.marker)} cm, y = ${s.slice} cm. Two nodal lines cross here. The dot stays at 0 mm throughout the cycle.`
  if (s.fixed) return `At y = ${s.slice} cm the entire slice stays at zero. It lies on ${s.slice === 0 || s.slice === s.length ? 'a fixed edge' : 'a nodal line'}.`
  if (s.motion === 'Fixed') return `The dot at x = ${number(s.marker)} cm sits on ${s.marker === 0 || s.marker === s.width ? 'a fixed edge' : 'a node'}. Move the slice and it stays at zero for every y.`
  const here = s.scale === 0 ? 'Flat for an instant. ' : ''
  const motion = s.motion === 'Turning' ? 'turning around' : s.motion.toLowerCase()
  return here + `The dot is ${motion} at ${reading(s.height)} mm. This row has nodes at x = ${list(s.xNodes)} cm.`
}

// Step into the adjacent lobe, respecting the two sliders' resolutions.
// Keep each coordinate that is already off a nodal line.
function nearby(value, nodes, step) {
  const i = nodes.indexOf(value)
  if (i < 0) return value
  const neighbour = nodes[i + 1] ?? nodes[i - 1]
  return Math.round((value + neighbour) / (2 * step)) * step
}

function section(s) {
  const points = Array.from({ length: 121 }, (_, i) => i * s.width / 120)
  const X = x => 30 + 340 * x / s.width
  const curve = factor => points.map(x => [X(x), 43 - 10 * s.amplitude * factor * s.shape(x, s.slice)])
  let body = '<path class="mem-base" d="M30 13H370 M30 43H370 M30 73H370"/>'
  if (!s.fixed) {
    for (const sign of [-1, 1]) body += path(curve(sign), 'mem-limit')
    for (const [i, scale] of s.past.entries()) {
      body += `<g opacity="${(6 - i) * 0.052}">${path(curve(scale), 'mem-wake')}</g>`
    }
  }
  body += path(curve(s.scale), 'mem-trace')
  for (const [x, label] of [[30, 'A'], [370, 'B']]) {
    body += `<text class="mem-end" x="${x}" y="20" text-anchor="middle">${label}</text>`
  }
  for (const x of s.xNodes) {
    if (!s.fixed) body += `<circle class="mem-node" cx="${X(x)}" cy="43" r="4"/>`
    body += `<text x="${X(x)}" y="92" text-anchor="middle">${number(x)}</text>`
  }
  for (const z of [3, 0, -3]) body += `<text x="20" y="${48 - 10 * z}" text-anchor="end">${z > 0 ? '+' : ''}${number(z)}</text>`
  const x = X(s.marker), y = 43 - 10 * s.height
  body += `<path class="mem-cursor" d="M${x} 5V76"/><circle class="mem-dot" cx="${x}" cy="${y}" r="5"/>`
  return svg(400, 100, `Height in mm across y = ${s.slice} cm. Dot at x = ${number(s.marker)} cm. ${describe(s)}`, body)
}

function draw(values) {
  const model = membrane(values)
  return { plot: section(model), result: describe(model), model }
}

export const membraneFigure = {
  title: 'Where does the drum stay still?',
  prompt: 'The 2D graph shows the gold cut through the drum, viewed from the front. Drag the dot to change the cut. What happens at y = 30 cm when you change Depth from 4 to 3?',
  afterProse: true,
  places: { lesson: ['physics-wave-nodes'] },
  controls: [
    { type: 'select', key: 'across', name: 'Across (x)', options: ['1', '2', '3', '4', '5'], value: 3 },
    { type: 'select', key: 'depth', name: 'Depth (y)', options: ['1', '2', '3', '4'], value: 3 },
    { type: 'range', key: 'slice', name: 'Slice y (0–60 cm)', min: 0, max: 60, value: 38 }
  ],
  key: 'The mode counts half-waves across and along the drum. Dashes on the drum show where a crest hides the gold cut. The graph always reads from A to B. Violet rings mark fixed saddle sites where interior nodal lines cross. On the graph, faint curves show earlier positions and dashes mark the extremes.',
  draw, mount
}

const icon = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`
const playIcon = icon('M6 4L16 10 6 16Z'), pauseIcon = icon('M7 4V16M13 4V16')
const expandIcon = icon('M3 8V3H8M12 3H17V8M17 12V17H12M8 17H3V12')
const closeIcon = icon('M4 4L16 16M16 4L4 16')
const resetIcon = icon('M3 3V8H8M3 8A7 7 0 1 1 4 14')

// The same symbols identify each physical control and its terms in the equations.
const variables = {
  m: ['[data-key=across]', 'horizontal mode'], n: ['[data-key=depth]', 'depth mode'],
  x: ['[data-marker]', 'Dot position'], y: ['[data-key=slice]', 'Slice position'],
  p: ['[data-cycle]', 'Fraction of one cycle'], F: ['[data-tension]', 'Tension'],
  ρ: ['[data-density]', 'Mass per area']
}
function term(symbol) {
  const label = variables[symbol][1]
  return `<button type="button" data-term="${symbol}" aria-label="Adjust ${symbol}, ${label}" title="Adjust ${label}">${symbol}</button>`
}

function mount(panel, read) {
  const $ = selector => panel.querySelector(selector)
  const controls = $('.study-inputs'), plot = $('[data-study-plot]'), status = $('.study-readout')
  plot.innerHTML = `<div class="mem-tools">
    <strong data-mode><span>Mode </span><span data-count></span></strong>
    <select data-speed aria-label="Playback speed" title="Playback speed">
      <option value="0.25">¼×</option><option value="0.5">½×</option>
      <option value="1" selected>1×</option><option value="2">2×</option>
    </select>
    <button type="button" data-rotate aria-pressed="false" title="Drag to rotate the drum">Rotate</button>
    <button type="button" data-top>Top view</button>
    <button type="button" data-reset aria-label="Reset drum" title="Reset drum">${resetIcon}</button>
    <button type="button" data-expand aria-label="Expand drum" title="Expand drum">${expandIcon}</button>
  </div>
  <div class="mem-camera" hidden>
    <label>Orbit <span data-yaw-value></span><input type="range" min="-180" max="180" value="26" aria-label="Orbit in degrees" data-yaw></label>
    <label>Tilt <span data-tilt-value></span><input type="range" min="18" max="76" value="36" aria-label="Tilt in degrees" data-tilt></label>
    <button type="button" data-home>Reset view</button>
  </div>
  <canvas width="1000" height="600" aria-hidden="true" title="Drag anywhere on the drum to move the dot and slice"></canvas>
  <div class="mem-legend"><span>+ Above</span><span>− Below</span><span>─ Node</span><span>━ A–B</span>
    <button type="button" data-saddle></button></div>
  <div class="mem-profile">
    <div><strong data-row></strong><span>Height (mm)</span></div>
    <div data-trace></div>
    <div><span>Position x (cm)</span><span data-motion></span></div>
    <label>Dot x (cm) <span data-x aria-hidden="true"></span><input type="range" min="0" max="90" step="0.5" value="15" data-marker></label>
    <aside class="mem-flat" hidden>
      <span data-reason></span>
      <button type="button" data-nearby></button>
    </aside>
  </div>
  <div class="mem-clock">
    <button type="button" data-play>${playIcon} Play</button>
    <label>Cycle <span data-percent></span><input aria-label="Cycle (%)" type="range" min="0" max="100" value="0" data-cycle></label>
    <button type="button" data-flat>Go flat</button>
  </div>
  <div class="mem-equation" role="group" aria-label="Height of the dot in millimetres">
    <div class="mem-product">
      <span class="mem-start"><i>z</i> = 3</span>
      <span class="mem-part">sin(${term('m')}π${term('x')}/90)</span>
      <span class="mem-part">sin(${term('n')}π${term('y')}/60)</span>
      <span class="mem-part">cos(2π${term('p')})</span>
      <span class="mem-number mem-three">3</span>
      <span class="mem-number" data-factor-x></span>
      <span class="mem-number" data-factor-y></span>
      <span class="mem-number" data-factor-time></span>
      <span class="mem-result"><span>Dot height <i>z</i></span><strong data-z></strong></span>
    </div>
    <small><span class="mem-how">Multiply the three factors by 3 mm. </span>Select a symbol to adjust it. <span>Cycle fraction <i>p</i> = <i>t</i>/<i>T</i>.</span> Factors are rounded.</small>
  </div>
  <details class="mem-skin">
    <summary><span>Drum skin</span> <strong data-frequency></strong></summary>
    <div class="mem-material">
      <label>Tension <span data-pull></span><input type="range" data-tension min="100" max="1600" step="25" value="400" aria-label="Tension in newtons per metre"></label>
      <label>Mass per area <span data-mass></span><input type="range" data-density min="125" max="500" step="25" value="250" aria-label="Mass per square metre in grams"></label>
    </div>
    <div class="mem-laws">
      <div><span>Wave speed</span><div><i>v</i> = √(${term('F')}/${term('ρ')})</div><strong data-v></strong></div>
      <div><span>Frequency</span><div><i>f</i> = (<i>v</i>/2) √[<span>(${term('m')}/0.90)²</span> + <span>(${term('n')}/0.60)²]</span></div><strong data-f></strong></div>
      <div><span>Period</span><div><i>T</i> = 1/<i>f</i></div><strong data-period></strong></div>
    </div>
    <p class="mem-units">Frequency uses metres and kg/m². The graph uses centimetres for x and y.</p>
    <p data-spacing></p>
    <p data-timing></p>
    <p><strong>Try it</strong> · Raise the tension from 400 to 1600 N/m. What changes, node spacing or period?</p>
  </details>`
  $('.mem-equation').before(controls)
  const marker = $('[data-marker]'), slice = $('[data-key=slice]')
  const traceBox = $('[data-trace]')
  for (const [symbol, [selector]] of Object.entries(variables)) {
    const field = $(selector), label = field.closest('label')
    const terms = [...panel.querySelectorAll(`[data-term="${symbol}"]`)]
    label.dataset.symbol = symbol
    label.insertAdjacentHTML('afterbegin', `<i aria-hidden="true">${symbol}</i> `)
    const factor = { m: 'x', x: 'x', n: 'y', y: 'y', p: 'time' }[symbol]
    const highlight = () => {
      const active = [label, ...terms].some(el => el.matches(':hover, :focus-within'))
      for (const el of [label, ...terms]) el.classList.toggle('mem-linked', active)
      if (factor) {
        const linked = terms[0].closest('.mem-part').querySelector('.mem-linked')
        $(`[data-factor-${factor}]`).classList.toggle('mem-linked', Boolean(linked))
      }
    }
    for (const el of [label, ...terms]) {
      for (const event of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
        el.addEventListener(event, () => queueMicrotask(highlight))
      }
    }
    for (const button of terms) button.onclick = () => field.focus()
  }
  const timeFactor = $('[data-factor-time]'), zValue = $('[data-z]')
  function displayFactor(el, value) {
    const rounded = clean(value)
    el.textContent = rounded < 0 ? '(−' + reading(-rounded) + ')' : reading(rounded)
    el.classList.toggle('mem-zero', rounded === 0)
  }
  const flatNote = $('.mem-flat'), nearbyButton = $('[data-nearby]')
  function explainFlat(s) {
    const crossing = !running && s.scale === 0
    flatNote.hidden = !s.fixed && !crossing
    if (flatNote.hidden) return
    if (s.fixed) {
      const edge = s.slice === 0 || s.slice === s.length
      $('[data-reason]').textContent = edge
        ? 'Fixed edge. This entire row stays at 0 mm.'
        : 'Nodal line. This entire row stays at 0 mm throughout the cycle.'
      nearbyButton.textContent = 'Try y = ' + nearby(s.slice, s.yNodes, 1) + ' cm'
    } else {
      $('[data-reason]').textContent = 'The whole drum is passing through zero. Press Play to see the row move.'
      nearbyButton.textContent = 'Show peak'
    }
  }
  const notes = $('[data-study-detail]')
  notes.innerHTML = `<details><summary>Why does a whole row stay still?</summary>
    <p>Each direction has to fit whole half-waves between its fixed edges, just like the string. The two shapes multiply. Wherever one is zero, the other cannot move that point.</p>
    <p class="mem-formula"></p>
    <p>Here x and y are in cm from the front left corner. Height z is in mm, positive upwards. Time t starts at maximum deflection and T is one period of this mode. The frame measures 0.90 m by 0.60 m. The 3D view exaggerates height so you can see a 3 mm vibration. At 1×, one second of playback represents 1/640 second on the drum.</p>
    <p>Each gap between nodes fits half a wavelength, as on the string. For uniform tension per unit width F and mass per area ρ in kg/m², wave speed v = √(F/ρ). Both directions contribute to the frequency of mode (m, n).</p>
    <p class="mem-formula-f">f = (v/2) √[(m/0.90)² + (n/0.60)²], T = 1/f</p>
    <p>The last factor is zero at a quarter cycle. Its slope there is steepest, so points away from the nodes cross zero at their fastest. Try <strong>Go flat</strong> twice and compare the motion of the dot.</p>
    <p>This is one small vibration of a uniform, undamped membrane. Superposing modes can change which lines stay still.</p>
    <p data-nodes></p>
  </details>
  <details class="mem-try"><summary>Predict a different mode</summary>
    <p>Imagine four half-waves across and three deep. A grain rests at x = 45 cm, y = 10 cm. Which direction puts a node under it?</p>
    <div><button type="button">Across</button><button type="button">Depth</button><button type="button">Neither</button></div>
    <p role="status"></p>
  </details>`
  const answers = [
    'Yes. Four half-waves across put a node at 45 cm for every row. Change the slice and watch that point.',
    'Try again. Three half-waves in 60 cm put nodes 20 cm apart. The grain is midway between two of those lines.',
    'Try again. Divide the 90 cm width into four equal parts. Where does the second part end?'
  ]
  for (const [i, button] of [...notes.querySelectorAll('button')].entries()) {
    button.onclick = () => {
      $('.mem-try [role=status]').textContent = answers[i]
      if (i !== 0) return
      $('[data-key=across]').value = 3
      $('[data-key=depth]').value = 2
      slice.value = 10
      marker.value = 45
      seek(0)
    }
  }

  const canvas = $('canvas'), paint = surfaceView(canvas)
  const play = $('[data-play]'), clock = $('[data-cycle]'), top = $('[data-top]'), expand = $('[data-expand]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const speed = $('[data-speed]')
  const tension = $('[data-tension]'), density = $('[data-density]')
  function showMaterial(s) {
    $('[data-period]').textContent = '≈ ' + (1000 / s.frequency).toFixed(2) + ' ms'
    $('[data-f]').textContent = '≈ ' + s.frequency.toFixed(1) + ' Hz'
    $('[data-v]').textContent = `√(${tension.value}/${Number(density.value) / 1000}) ≈ ${number(s.waveSpeed)} m/s`
    $('[data-pull]').textContent = tension.value + ' N/m'
    $('[data-mass]').textContent = density.value + ' g/m²'
    $('[data-frequency]').textContent = s.frequency.toFixed(1) + ' Hz · ' + (1000 / s.frequency).toFixed(2) + ' ms per cycle'
    $('[data-spacing]').textContent = `Node spacing on the 90 × 60 cm skin is ${number(s.width / s.m)} cm across and ${number(s.length / s.n)} cm in depth.`
    const slowdown = slowMotion / Number(speed.value)
    $('[data-timing]').textContent = `At 1/${slowdown} of real speed, one cycle takes ${(slowdown / s.frequency).toFixed(2)} s on screen.`
  }
  const saddle = $('[data-saddle]')
  const rotate = $('[data-rotate]'), cameraTools = $('.mem-camera')
  const yaw = $('[data-yaw]'), tilt = $('[data-tilt]')
  let view = {}, orbit, cameraFrame
  let current
  let cycle = 0, frame, previous, overhead = false
  let running = !reduced.matches, visible = false
  let wasReduced = reduced.matches
  function render(ticking = false) {
    const s = current = membrane({ ...read(), tension: Number(tension.value), density: Number(density.value), cycle, marker: Number(marker.value), trails: running && !reduced.matches })
    const percent = Math.round(cycle * 100)
    clock.value = percent
    $('[data-percent]').textContent = (running ? percent : number(cycle * 100)) + '%'
    // During playback only vertical displacement changes. Reuse the
    // sampled profile and its six echoes instead of reparsing SVG per frame.
    if (!ticking) {
      traceBox.innerHTML = section({ ...s, scale: 1, past: s.past.map(() => 1) })
    }
    const stretch = (line, factor) => {
      // Keep the stroke visible at exactly zero (a singular SVG transform hides it).
      line.setAttribute('transform', `translate(0 43) scale(1 ${factor || 1e-7}) translate(0 -43)`)
    }
    stretch(traceBox.querySelector('.mem-trace'), s.scale)
    traceBox.querySelectorAll('.mem-wake').forEach((line, i) => stretch(line, s.past[i]))
    traceBox.querySelector('.mem-dot').setAttribute('cy', 43 - 10 * s.height)
    traceBox.querySelector('svg').setAttribute('aria-label', `Height in mm across y = ${s.slice} cm. Dot at x = ${number(s.marker)} cm. ${describe(s)}`)
    paint(s, overhead, view)
    $('[data-motion]').textContent = `${s.motion} · ${reading(s.height)} mm`
    displayFactor(timeFactor, s.scale)
    zValue.textContent = reading(s.height) + ' mm'
    if (ticking) return
    displayFactor($('[data-factor-x]'), Math.sin(s.kx * s.marker))
    displayFactor($('[data-factor-y]'), Math.sin(s.ky * s.slice))
    showMaterial(s)
    explainFlat(s)
    saddle.disabled = !s.saddles.length
    saddle.textContent = saddle.disabled ? 'No saddles' : s.saddle < 0 ? 'Find saddle' : s.saddles.length === 1 ? 'Saddle 1/1' : 'Next saddle'
    saddle.title = saddle.disabled ? 'Choose at least 2 in both directions' : 'Move to a fixed crossing of two nodal lines'
    $('[data-count]').textContent = `${s.m} × ${s.n}`
    $('[data-row]').textContent = `2D slice · y = ${s.slice} cm`
    $('[data-value=slice]').textContent = s.slice
    $('[data-x]').textContent = number(s.marker)
    $('.mem-formula').textContent = `z = 3 sin(${s.m}πx/90) sin(${s.n}πy/60) cos(2πt/T)`
    $('[data-nodes]').textContent = `Fixed lines including the edges run through x = ${list(s.xNodes)} cm and y = ${list(s.yNodes)} cm.`
    const hint = cameraTools.hidden ? 'Drag anywhere on the drum to follow a point.'
      : 'Drag to rotate or tilt. Turn off Rotate to move the dot.'
    status.textContent = running && s.motion !== 'Fixed' ? hint + ' Pause to read the height.' : describe(s)
  }
  function tick(now) {
    if (!panel.isConnected) return
    // A browser can update the media query before delivering its change
    // event. Stop on the first affected frame until the learner opts in.
    if (reduced.matches && !wasReduced) return playback(false)
    wasReduced = reduced.matches
    const elapsed = now - previous
    const period = 1000 * slowMotion / (current.frequency * Number(speed.value))
    if (elapsed > 0) {
      previous = now
      cycle = (cycle + Math.min(elapsed, 100) / period) % 1
      render(true)
    }
    frame = requestAnimationFrame(tick)
  }
  function syncClock() {
    cancelAnimationFrame(frame)
    previous = performance.now()
    if (running && visible && !document.hidden) frame = requestAnimationFrame(tick)
  }
  function playback(on) {
    running = on
    wasReduced = reduced.matches
    play.innerHTML = on ? pauseIcon + ' Pause' : playIcon + ' Play'
    syncClock()
    render()
  }
  function seek(fraction) {
    cycle = fraction
    playback(false)
  }
  play.onclick = () => playback(!running)
  speed.onchange = () => {
    syncClock()
    showMaterial(current)
  }
  tension.oninput = density.oninput = () => render()
  clock.oninput = () => seek(Number(clock.value) / 100)
  // Moving a probe must leave the drum running. Otherwise a paused row
  // can look like a permanent node.
  nearbyButton.onclick = () => {
    if (current.fixed) {
      slice.value = nearby(current.slice, current.yNodes, 1)
      marker.value = nearby(current.marker, current.xNodes, 0.5)
      render()
      slice.focus({ preventScroll: true })
    } else {
      seek(cycle === 0.25 ? 0.5 : 0)
      clock.focus({ preventScroll: true })
    }
  }
  saddle.onclick = () => {
    const site = current.saddles[(current.saddle + 1) % current.saddles.length]
    marker.value = site.x
    slice.value = site.y
    render()
  }
  marker.oninput = () => render()
  $('[data-flat]').onclick = () => seek(cycle === 0.25 ? 0.75 : 0.25)
  controls.oninput = () => render()
  function cameraReadout() {
    $('[data-yaw-value]').textContent = yaw.value + '°'
    $('[data-tilt-value]').textContent = tilt.value + '°'
  }
  function changeCamera() {
    const rad = Math.PI / 180
    view = { yaw: Number(yaw.value) * rad, tilt: Math.sin(Number(tilt.value) * rad) }
    cameraReadout()
    // Coalesce pointer events. During playback tick already paints the new view.
    cancelAnimationFrame(cameraFrame)
    cameraFrame = requestAnimationFrame(() => {
      if (panel.isConnected && (!running || !visible)) paint(current, overhead, view)
    })
  }
  function homeCamera() {
    yaw.value = yaw.defaultValue
    tilt.value = tilt.defaultValue
    view = {}
    cameraReadout()
  }
  yaw.oninput = tilt.oninput = changeCamera
  $('[data-home]').onclick = () => {
    homeCamera()
    paint(current, overhead, view)
  }
  function rotating(on) {
    orbit = undefined
    cameraTools.hidden = !on
    rotate.setAttribute('aria-pressed', String(on))
    canvas.classList.toggle('mem-rotate', on)
    canvas.title = on ? 'Drag left or right to orbit, up or down to tilt' : 'Drag anywhere on the drum to move the dot and slice'
    cameraReadout()
  }
  rotate.onclick = () => {
    if (overhead) setView(false)
    rotating(cameraTools.hidden)
    render()
  }
  function setView(value) {
    rotating(false)
    overhead = value
    top.textContent = overhead ? '3D view' : 'Top view'
  }
  top.onclick = () => {
    setView(!overhead)
    render()
  }
  $('[data-reset]').onclick = () => {
    for (const control of membraneFigure.controls) $(`[data-key="${control.key}"]`).value = control.value
    marker.value = marker.defaultValue
    speed.value = '1'
    tension.value = tension.defaultValue
    density.value = density.defaultValue
    homeCamera()
    setView(false)
    $('.mem-try [role=status]').textContent = ''
    seek(0)
  }

  // A small pointer tolerance helps land on a node on a phone. The sliders
  // still reach every half-centimetre in x and every centimetre in y.
  function snap(value, interval, tolerance) {
    const node = Math.round(value / interval) * interval
    return Math.abs(value - node) < tolerance ? node : value
  }
  function scrub(target, change) {
    let touchStart
    const move = e => {
      const box = target.getBoundingClientRect()
      if (target === canvas && orbit) {
        const degrees = orbit.yaw + 360 * (e.clientX - orbit.x) / box.width
        yaw.value = ((degrees + 180) % 360 + 360) % 360 - 180
        tilt.value = orbit.tilt - 90 * (e.clientY - orbit.y) / box.height
        changeCamera()
        return
      }
      const { across, depth } = read()
      const point = change((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height)
      const tolerance = 360 / box.width
      marker.value = snap(point.x, 90 / (across + 1), tolerance)
      if (point.y !== undefined) slice.value = snap(point.y, 60 / (depth + 1), tolerance)
      render()
    }
    target.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return
      target.setPointerCapture(e.pointerId)
      if (target === canvas && !cameraTools.hidden) {
        orbit = { x: e.clientX, y: e.clientY, yaw: Number(yaw.value), tilt: Number(tilt.value) }
        return
      }
      // A vertical swipe over the graph scrolls the lesson.
      // Wait for a tap or a horizontal drag before moving the probe.
      touchStart = e.pointerType === 'touch' && target !== canvas ? e.clientX : undefined
      if (touchStart === undefined) move(e)
    }
    target.onpointermove = e => {
      if (!target.hasPointerCapture(e.pointerId)) return
      if (touchStart !== undefined && Math.abs(e.clientX - touchStart) < 6) return
      touchStart = undefined
      move(e)
    }
    target.onlostpointercapture = () => {
      touchStart = undefined
      if (target === canvas) orbit = undefined
    }
    target.onpointerup = e => {
      if (target.hasPointerCapture(e.pointerId) && touchStart !== undefined) move(e)
    }
  }
  scrub(traceBox, x => ({ x: (400 * x - 30) * 90 / 340 }))
  scrub(canvas, (x, y) => surfacePoint(current, overhead, x, y, 18 + 3500 / canvas.getBoundingClientRect().width, view))

  // Move the same panel into a native modal, preserving the live clock, controls and focus on return.
  let dialog
  expand.onclick = () => {
    if (dialog) return dialog.close()
    dialog = document.createElement('dialog')
    dialog.className = 'mem-dialog'
    dialog.setAttribute('aria-label', membraneFigure.title)
    panel.before(dialog)
    dialog.append(panel)
    expand.innerHTML = closeIcon
    expand.title = 'Close expanded view'
    expand.setAttribute('aria-label', expand.title)
    dialog.onclose = () => {
      dialog.replaceWith(panel)
      dialog = null
      expand.innerHTML = expandIcon
      expand.title = 'Expand drum'
      expand.setAttribute('aria-label', expand.title)
      expand.focus({ preventScroll: true })
    }
    dialog.showModal()
    expand.focus()
  }
  // Keep the learner's play/pause choice separate from viewport suspension.
  // Listen to the document only while this particular plot is on screen.
  const observer = new IntersectionObserver(entries => {
    const entry = entries.at(-1)
    visible = entry.isIntersecting && panel.isConnected
    if (visible) {
      document.addEventListener('visibilitychange', syncClock)
    } else {
      document.removeEventListener('visibilitychange', syncClock)
      if (!panel.isConnected) observer.disconnect()
    }
    syncClock()
  })
  observer.observe(plot)
  playback(running)
}
