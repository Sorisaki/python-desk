// One separated mode on a uniformly stretched, fixed rectangular membrane.
// Georgi, The Physics of Waves, §11.1, rectangular boundary and continuum limit.
import { number, path, svg } from './figure-kit.mjs'
import { overheadPoint, surfaceView } from './membrane-surface.mjs'

const pi = Math.PI
const clean = x => Math.abs(x) < 1e-12 ? 0 : x
const positions = (length, count) => Array.from({ length: count + 1 }, (_, i) => i * length / count)
const list = xs => xs.map(number).join(', ')
const reading = z => z !== 0 && Math.abs(z) < 0.01 ? z.toPrecision(1).replace('-', '−') : number(z)

// Controls use cm and fractions of one period. Positive z points up, y runs away from the front rail.
// The two selectors store indices, while m and n count half-waves from 1.
export function membrane({ across, depth, slice, cycle = 0, marker = 15 }) {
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
  return { m, n, width, length, amplitude, kx, ky, cycle, scale, rate, slice, fixed, marker, motion,
    xNodes, yNodes, shape, z, velocity, height: z(marker, slice) }
}

function describe(s) {
  if (s.fixed) return `At y = ${s.slice} cm the entire slice stays at zero. It lies on ${s.slice === 0 || s.slice === s.length ? 'a fixed edge' : 'a nodal line'}.`
  if (s.motion === 'Fixed') return `The dot at x = ${number(s.marker)} cm sits on a node. Move the slice and it stays at zero for every y.`
  const here = s.scale === 0 ? 'Flat for an instant. ' : ''
  const motion = s.motion === 'Turning' ? 'turning around' : s.motion.toLowerCase()
  return here + `The dot is ${motion} at ${reading(s.height)} mm. This row has nodes at x = ${list(s.xNodes)} cm.`
}

function section(s) {
  const points = Array.from({ length: 121 }, (_, i) => i * s.width / 120)
  const X = x => 30 + 340 * x / s.width
  const curve = factor => points.map(x => [X(x), 43 - 10 * s.amplitude * factor * s.shape(x, s.slice)])
  let body = '<path class="mem-base" d="M30 13H370 M30 43H370 M30 73H370"/>'
  for (const sign of [-1, 1]) body += path(curve(sign), 'mem-limit')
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
      body += `<path class="mem-motion" d="M${X(x)} ${43 - 10 * s.z(x, s.slice)}v${-20 * d}m-5 ${5 * d}l5 ${-5 * d} 5 ${5 * d}"/>`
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
  prompt: 'Fix all four edges of a drumhead. Move the gold slice to y = 30 cm. Will that whole row stay still when you press Play?',
  afterProse: true,
  places: { lesson: ['physics-wave-nodes'] },
  controls: [
    { type: 'select', key: 'across', name: 'Across (x)', options: ['1', '2', '3', '4', '5'], value: 2 },
    { type: 'select', key: 'depth', name: 'Depth (y)', options: ['1', '2', '3', '4'], value: 1 },
    { type: 'range', key: 'slice', name: 'Slice y (cm)', min: 0, max: 60, value: 15 }
  ],
  key: 'The mode counts half-waves across and along the drum. The gold line traces the slice even behind a crest. Dashes mark its extremes. Arrows show motion near a flat crossing.',
  draw, mount
}

const icon = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`
const playIcon = icon('M6 4L16 10 6 16Z'), pauseIcon = icon('M7 4V16M13 4V16')
const expandIcon = icon('M3 8V3H8M12 3H17V8M17 12V17H12M8 17H3V12')
const closeIcon = icon('M4 4L16 16M16 4L4 16')

function mount(panel, read) {
  const $ = selector => panel.querySelector(selector)
  const controls = $('.study-inputs'), plot = $('[data-study-plot]'), status = $('.study-readout')
  plot.innerHTML = `<div class="mem-tools">
    <strong data-mode></strong><span data-hint></span>
    <button type="button" data-top>Top view</button>
    <button type="button" data-expand aria-label="Expand drum" title="Expand drum">${expandIcon}</button>
  </div>
  <canvas width="1000" height="600" aria-hidden="true"></canvas>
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
    <p>Here x and y are in cm from the front left corner. Height z is in mm, positive upwards. Time t starts at maximum deflection and T is one period of this mode. The animation stretches every period to four seconds and exaggerates height.</p>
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
  let cycle = 0, frame, start, previous, overhead = false
  function render(ticking = false) {
    const { model: s, plot: trace, result } = draw({ ...read(), cycle, marker: Number(marker.value) })
    const percent = Math.round(cycle * 100)
    clock.value = percent
    $('[data-percent]').textContent = percent + '%'
    traceBox.innerHTML = trace
    paint(s, overhead)
    $('[data-motion]').textContent = `${s.motion} · ${reading(s.height)} mm`
    if (ticking) return
    $('[data-mode]').textContent = `Mode ${s.m} × ${s.n}`
    $('[data-row]').textContent = `Slice at ${s.slice} cm`
    $('[data-value=slice]').textContent = s.slice
    $('[data-x]').textContent = number(s.marker)
    $('.mem-formula').textContent = `z = 3 sin(${s.m}πx/90) sin(${s.n}πy/60) cos(2πt/T)`
    $('[data-nodes]').textContent = `Fixed lines including the edges run through x = ${list(s.xNodes)} cm and y = ${list(s.yNodes)} cm.`
    status.textContent = frame && s.motion !== 'Fixed'
      ? 'Watch the gold curve reverse. The marked nodes stay still. Pause to read the height.'
      : result
  }
  function seek(fraction) {
    cancelAnimationFrame(frame)
    frame = undefined
    play.innerHTML = playIcon + ' Play'
    cycle = fraction
    render()
  }
  function tick(now) {
    if (!panel.isConnected) return
    if (document.hidden || now - previous > 2000) return seek(cycle)
    if (now - previous >= (reduced.matches ? 1000 : 1000 / 32)) {
      previous = now
      // Quarter-period steps put both zero crossings on screen in reduced motion.
      const next = reduced.matches
        ? (Math.floor(cycle * 4) + 1) % 4 / 4
        : Math.round(((now - start) / 4000) % 1 * 100) / 100
      if (next !== cycle) {
        cycle = next
        render(true)
      }
    }
    frame = requestAnimationFrame(tick)
  }
  play.onclick = () => {
    if (frame) return seek(cycle)
    play.innerHTML = pauseIcon + ' Pause'
    previous = performance.now()
    start = previous - cycle * 4000
    frame = requestAnimationFrame(tick)
    render()
  }
  clock.oninput = () => seek(Number(clock.value) / 100)
  // Moving a probe must leave the drum running. Otherwise a paused row
  // can look like a permanent node.
  marker.oninput = () => render()
  $('[data-flat]').onclick = () => seek(cycle === 0.25 ? 0.75 : 0.25)
  controls.oninput = () => render()
  top.onclick = () => {
    overhead = !overhead
    canvas.classList.toggle('mem-overhead', overhead)
    $('[data-hint]').textContent = overhead ? 'Tap to probe' : ''
    top.textContent = overhead ? '3D view' : 'Top view'
    render()
  }

  // The graph and overhead view are unambiguous picking planes. Use the
  // native sliders for the same operations with the keyboard.
  function scrub(target, change) {
    const move = e => {
      const box = target.getBoundingClientRect()
      change((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height)
      render()
    }
    target.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0 || (target === canvas && !overhead)) return
      target.setPointerCapture(e.pointerId)
      move(e)
    }
    target.onpointermove = e => { if (target.hasPointerCapture(e.pointerId)) move(e) }
  }
  scrub(traceBox, x => { marker.value = (400 * x - 30) * 90 / 340 })
  scrub(canvas, (x, y) => {
    const point = overheadPoint(x, y)
    marker.value = point.x
    slice.value = point.y
  })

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
  render()
}
