// One separated mode on a uniformly stretched, fixed rectangular membrane.
// Georgi, The Physics of Waves, §11.1, rectangular boundary and continuum limit.
import { number, path, svg } from './figure-kit.mjs'
import { overheadPoint, slicePosition, surfaceView } from './membrane-surface.mjs'

const pi = Math.PI
const clean = x => Math.abs(x) < 1e-12 ? 0 : x
const positions = (length, count) => Array.from({ length: count + 1 }, (_, i) => i * length / count)
const list = xs => xs.map(number).join(', ')
const reading = z => z !== 0 && Math.abs(z) < 0.01 ? z.toPrecision(1).replace('-', '−') : number(z)

// Controls use cm and fractions of one period. Positive z points up, y runs away from the front rail.
// The two selectors store indices, while m and n count half-waves from 1.
export function membrane({ across, depth, slice, cycle = 0, marker = 15, trails = false }) {
  const m = across + 1, n = depth + 1, width = 90, length = 60, amplitude = 3 // mm
  const kx = pi * m / width, ky = pi * n / length
  const scale = clean(Math.cos(2 * pi * cycle)), rate = clean(-Math.sin(2 * pi * cycle))
  const shape = (x, y) => clean(Math.sin(kx * x) * Math.sin(ky * y))
  const z = (x, y) => amplitude * shape(x, y) * scale
  const velocity = (x, y) => 2 * pi * amplitude * shape(x, y) * rate // mm per period
  const xNodes = positions(width, m), yNodes = positions(length, n)
  const fixed = yNodes.includes(slice)
  const speed = velocity(marker, slice)
  const motion = fixed || xNodes.includes(marker) ? 'Fixed' : speed === 0 ? 'Turning' : speed > 0 ? 'Rising' : 'Falling'
  // Sample the same point in this mode at earlier phases, independent of
  // frame rate. A probe move must never leave a streak across the sheet.
  const past = trails ? Array.from({ length: 6 }, (_, i) => clean(Math.cos(2 * pi * (cycle - (i + 1) / 60)))) : []
  return { m, n, width, length, amplitude, kx, ky, cycle, scale, rate, slice, fixed, marker, motion, past,
    xNodes, yNodes, shape, z, velocity, height: z(marker, slice) }
}

function describe(s) {
  if (s.fixed) return `At y = ${s.slice} cm the entire slice stays at zero. It lies on ${s.slice === 0 || s.slice === s.length ? 'a fixed edge' : 'a nodal line'}.`
  if (s.motion === 'Fixed') return `The dot at x = ${number(s.marker)} cm sits on ${s.marker === 0 || s.marker === s.width ? 'a fixed edge' : 'a node'}. Move the slice and it stays at zero for every y.`
  const here = s.scale === 0 ? 'Flat for an instant. ' : ''
  const motion = s.motion === 'Turning' ? 'turning around' : s.motion.toLowerCase()
  return here + `The dot is ${motion} at ${reading(s.height)} mm. This row has nodes at x = ${list(s.xNodes)} cm.`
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
  for (const x of s.xNodes) {
    if (!s.fixed) body += `<circle class="mem-node" cx="${X(x)}" cy="43" r="4"/>`
    body += `<text x="${X(x)}" y="92" text-anchor="middle">${number(x)}</text>`
  }
  for (const z of [3, 0, -3]) body += `<text x="20" y="${48 - 10 * z}" text-anchor="end">${z > 0 ? '+' : ''}${number(z)}</text>`
  // At a zero crossing, show which way each lobe is going. The nodes stay put.
  if (!s.fixed && Math.abs(s.scale) < 0.4) {
    for (let i = 0; i < s.m; i++) {
      const x = s.width * (i + 0.5) / s.m, d = Math.sign(s.velocity(x, s.slice))
      const opacity = Math.min(1, (0.4 - Math.abs(s.scale)) * 4)
      body += `<path class="mem-motion" opacity="${opacity}" d="M${X(x)} ${43 - 10 * s.z(x, s.slice)}v${-20 * d}m-5 ${5 * d}l5 ${-5 * d} 5 ${5 * d}"/>`
    }
  }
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
  prompt: 'All four edges are fixed. Before moving the gold slice to y = 30 cm, predict whether that whole row will stay still. Then change Depth from 2 to 3.',
  afterProse: true,
  places: { lesson: ['physics-wave-nodes'] },
  controls: [
    { type: 'select', key: 'across', name: 'Across (x)', options: ['1', '2', '3', '4', '5'], value: 2 },
    { type: 'select', key: 'depth', name: 'Depth (y)', options: ['1', '2', '3', '4'], value: 1 },
    { type: 'range', key: 'slice', name: 'Slice y (cm)', min: 0, max: 60, value: 15 }
  ],
  key: 'The mode counts half-waves across and along the drum. The gold slice stays visible behind crests. Faint curves show earlier positions, dashes mark the extremes and arrows show motion near a flat crossing.',
  draw, mount
}

const icon = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`
const playIcon = icon('M6 4L16 10 6 16Z'), pauseIcon = icon('M7 4V16M13 4V16')
const expandIcon = icon('M3 8V3H8M12 3H17V8M17 12V17H12M8 17H3V12')
const closeIcon = icon('M4 4L16 16M16 4L4 16')
const resetIcon = icon('M3 3V8H8M3 8A7 7 0 1 1 4 14')

function mount(panel, read) {
  const $ = selector => panel.querySelector(selector)
  const controls = $('.study-inputs'), plot = $('[data-study-plot]'), status = $('.study-readout')
  plot.innerHTML = `<div class="mem-tools">
    <strong data-mode><span>Mode </span><span data-count></span></strong>
    <select data-speed aria-label="Playback speed" title="Playback speed">
      <option value="0.25">¼×</option><option value="0.5">½×</option>
      <option value="1" selected>1×</option><option value="2">2×</option>
    </select>
    <button type="button" data-top>Top view</button>
    <button type="button" data-reset aria-label="Reset drum" title="Reset drum">${resetIcon}</button>
    <button type="button" data-expand aria-label="Expand drum" title="Expand drum">${expandIcon}</button>
  </div>
  <canvas width="1000" height="600" aria-hidden="true" title="Drag along the gold slice to move the dot"></canvas>
  <div class="mem-legend"><span>+ Above</span><span>− Below</span><span>─ Node</span><span>━ Slice</span></div>
  <div class="mem-profile">
    <div><strong data-row></strong><span>Height (mm)</span></div>
    <div data-trace></div>
    <div><span>Position x (cm)</span><span data-motion></span></div>
    <label>Dot x (cm) <span data-x aria-hidden="true"></span><input type="range" min="0" max="90" step="0.5" value="15" data-marker></label>
  </div>
  <div class="mem-clock">
    <button type="button" data-play>${playIcon} Play</button>
    <label>Cycle <span data-percent></span><input aria-label="Cycle (%)" type="range" min="0" max="100" value="0" data-cycle></label>
    <button type="button" data-flat>Go flat</button>
  </div>`
  plot.after(controls)
  const marker = $('[data-marker]'), slice = $('[data-key=slice]')
  const traceBox = $('[data-trace]')
  const notes = $('[data-study-detail]')
  notes.innerHTML = `<details><summary>Why does a whole row stay still?</summary>
    <p>Each direction has to fit whole half-waves between its fixed edges, just like the string. The two shapes multiply. Wherever one is zero, the other cannot move that point.</p>
    <p class="mem-formula"></p>
    <p>Here x and y are in cm from the front left corner. Height z is in mm, positive upwards. Time t starts at maximum deflection and T is one period of this mode. At 1×, each mode takes four seconds on screen. Playback speed and exaggerated height are viewing aids.</p>
    <p>The last factor is zero at a quarter cycle. Its slope there is steepest, so points away from the nodes cross zero at their fastest. Try <strong>Go flat</strong> twice and compare the arrows.</p>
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
  let cycle = 0, frame, previous, overhead = false
  let running = !reduced.matches, visible = false
  let stepping = reduced.matches
  function render(ticking = false) {
    const { model: s, plot: trace, result } = draw({ ...read(), cycle, marker: Number(marker.value), trails: running && !reduced.matches })
    const percent = Math.round(cycle * 100)
    clock.value = percent
    $('[data-percent]').textContent = (running ? percent : number(cycle * 100)) + '%'
    traceBox.innerHTML = trace
    paint(s, overhead)
    $('[data-motion]').textContent = `${s.motion} · ${reading(s.height)} mm`
    if (ticking) return
    $('[data-count]').textContent = `${s.m} × ${s.n}`
    $('[data-row]').textContent = `Slice at ${s.slice} cm`
    $('[data-value=slice]').textContent = s.slice
    $('[data-x]').textContent = number(s.marker)
    $('.mem-formula').textContent = `z = 3 sin(${s.m}πx/90) sin(${s.n}πy/60) cos(2πt/T)`
    $('[data-nodes]').textContent = `Fixed lines including the edges run through x = ${list(s.xNodes)} cm and y = ${list(s.yNodes)} cm.`
    status.textContent = running && s.motion !== 'Fixed'
      ? (overhead ? 'Tap the drum to move both the dot and the slice.' : 'Drag along the gold slice to follow another point.') + ' Pause to read the height.'
      : result
  }
  function tick(now) {
    if (!panel.isConnected) return
    // A browser can update the media query before delivering its change
    // event. Stop on the first affected frame until the learner opts in.
    if (reduced.matches && !stepping) return playback(false)
    stepping = reduced.matches
    const elapsed = now - previous
    const period = 4000 / Number(speed.value)
    if (elapsed >= (stepping ? period / 4 : 15)) {
      previous = now
      // Quarter-period steps put both zero crossings on screen in reduced motion.
      cycle = stepping
        ? (Math.floor(cycle * 4) + 1) % 4 / 4
        : (cycle + Math.min(elapsed, 100) / period) % 1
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
    stepping = reduced.matches
    play.innerHTML = on ? pauseIcon + ' Pause' : playIcon + ' Play'
    syncClock()
    render()
  }
  function seek(fraction) {
    cycle = fraction
    playback(false)
  }
  play.onclick = () => playback(!running)
  speed.onchange = syncClock
  clock.oninput = () => seek(Number(clock.value) / 100)
  // Moving a probe must leave the drum running. Otherwise a paused row
  // can look like a permanent node.
  marker.oninput = () => render()
  $('[data-flat]').onclick = () => seek(cycle === 0.25 ? 0.75 : 0.25)
  controls.oninput = () => render()
  function setView(value) {
    overhead = value
    canvas.classList.toggle('mem-overhead', overhead)
    canvas.title = overhead ? 'Tap to move the dot and slice' : 'Drag along the gold slice to move the dot'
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
      // A vertical swipe over the graph or the 3D view scrolls the lesson.
      // Wait for a tap or a horizontal drag before moving the probe.
      touchStart = e.pointerType === 'touch' && !(target === canvas && overhead) ? e.clientX : undefined
      if (touchStart === undefined) move(e)
    }
    target.onpointermove = e => {
      if (!target.hasPointerCapture(e.pointerId)) return
      if (touchStart !== undefined && Math.abs(e.clientX - touchStart) < 6) return
      touchStart = undefined
      move(e)
    }
    target.onpointerup = e => {
      if (target.hasPointerCapture(e.pointerId) && touchStart !== undefined) move(e)
    }
  }
  scrub(traceBox, x => ({ x: (400 * x - 30) * 90 / 340 }))
  scrub(canvas, (x, y) => overhead ? overheadPoint(x, y) : { x: slicePosition(x, Number(slice.value)) })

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
