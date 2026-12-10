// Chapter openers: a short animated scene at the start of a chapter that poses the question the chapter
// answers. The canvas is a second channel for one idea, not decoration: its caption states the same idea in
// words, the animation never loops, and reduced motion shows the finished picture straight away.
import { esc } from './physics-stage.mjs'

const palette = { sky: '#101b27', star: '#d1e5e5', rail: '#526478', ink: '#f1eadb', muted: '#c0cad7', position: '#7fd3cf', velocity: '#f4c27a', gold: '#f3c996' }
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u)
const span = (p, a, b) => ease((p - a) / (b - a))

// Measurement and motion: a cart's strobe trail lifts off the rail and becomes its position–time graph.
const trail = [[0, 2], [2, 6], [4, 6], [6, 0]]
const at = t => { let i = 1; while (i < 3 && t > trail[i][0]) i++; const [t0, x0] = trail[i - 1], [t1, x1] = trail[i]; return x0 + (x1 - x0) * (t - t0) / (t1 - t0) }
function motionScene(g, p, W, H) {
  const left = W * 0.12, right = W * 0.9, railY = H * 0.86, top = H * 0.14
  const RX = x => left + x / 8 * (right - left), T = t => left + t / 6 * (right - left), Y = x => railY - 26 - x / 8 * (railY - 26 - top)
  const run = span(p, 0.02, 0.52) * 6
  const lift = u => span(p, 0.55 + u * 0.06, 0.66 + u * 0.06)
  const axes = span(p, 0.54, 0.64), line = span(p, 0.76, 0.88), notes = span(p, 0.88, 0.97)
  // Rail and its marks
  g.strokeStyle = palette.rail; g.lineWidth = 3; g.lineCap = 'round'
  g.beginPath(); g.moveTo(left - 14, railY); g.lineTo(right + 14, railY); g.stroke()
  g.fillStyle = palette.muted; g.font = '13px system-ui, sans-serif'; g.textAlign = 'center'
  for (let m = 0; m <= 8; m += 2) g.fillText(m + ' m', RX(m), railY + 22)
  // Axes of the graph fade in as the dots lift
  g.globalAlpha = axes
  g.strokeStyle = palette.rail; g.lineWidth = 1.2
  g.beginPath(); g.moveTo(left, top - 6); g.lineTo(left, Y(0)); g.lineTo(right + 10, Y(0)); g.stroke()
  g.textAlign = 'left'; g.fillText('position x', left + 8, top - 2); g.textAlign = 'right'; g.fillText('time t', right + 10, Y(0) - 8)
  g.textAlign = 'center'; for (let s = 0; s <= 6; s += 2) g.fillText(s + ' s', T(s), Y(0) + 18)
  g.globalAlpha = 1
  // Strobe dots: laid down on the rail by the moving cart, then lifted to (t, x)
  const dots = []
  for (let s = 0; s <= run + 1e-9; s += 0.5) dots.push(s)
  dots.forEach((s, i) => {
    const u = lift(i / dots.length)
    const x0 = RX(at(s)), y0 = railY, x1 = T(s), y1 = Y(at(s))
    const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u
    if (u > 0 && u < 1) { g.strokeStyle = palette.position; g.globalAlpha = 0.18; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); g.globalAlpha = 1 }
    g.shadowColor = palette.position; g.shadowBlur = 12; g.fillStyle = palette.position
    g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); g.shadowBlur = 0
  })
  // The cart
  if (p < 0.6) {
    const cx = RX(at(Math.min(run, 6)))
    g.globalAlpha = 1 - span(p, 0.52, 0.58)
    g.strokeStyle = palette.ink; g.lineWidth = 1.6; g.fillStyle = '#1a2937'
    g.beginPath(); g.roundRect(cx - 24, railY - 32, 48, 24, 5); g.fill(); g.stroke()
    g.fillStyle = palette.ink; for (const dx of [-13, 13]) { g.beginPath(); g.arc(cx + dx, railY - 5, 4, 0, 7); g.fill() }
    g.fillStyle = palette.gold; g.textAlign = 'center'; g.fillText('t = ' + Math.min(run, 6).toFixed(1) + ' s', cx, railY - 42)
    g.globalAlpha = 1
  }
  // The line through the dots, drawn left to right
  if (line > 0) {
    g.strokeStyle = palette.position; g.lineWidth = 3; g.shadowColor = palette.position; g.shadowBlur = 8
    g.beginPath()
    const end = line * 6
    for (let s = 0; s <= end + 1e-9; s += 0.05) { const px = T(s), py = Y(at(s)); s ? g.lineTo(px, py) : g.moveTo(px, py) }
    g.stroke(); g.shadowBlur = 0
  }
  if (notes > 0) {
    g.globalAlpha = notes; g.font = '600 14px system-ui, sans-serif'; g.fillStyle = palette.velocity; g.textAlign = 'center'
    g.fillText('steep: fast', T(1) - 30, Y(4) - 14)
    g.fillText('flat: stopped', T(3), Y(6) - 14)
    g.fillText('falling: going back', T(5) + 46, Y(3) - 6)
    g.globalAlpha = 1
  }
}


// Forces and Newton's laws: every force is one end of an interaction. The pairs appear, then a loop picks
// the box and only the ends that land on it stay bright.
function forcesScene(g, p, W, H) {
  const force = '#ff9d8b', faint = '#ffd2c8', ground = H * 0.93
  g.font = '15px system-ui, sans-serif'
  const box = [W * 0.36, H * 0.33, W * 0.17, H * 0.37], bookR = [W * 0.38, H * 0.25, W * 0.13, H * 0.08]
  const tableTop = box[1] + box[3]
  const draw = (alpha, fn) => { g.globalAlpha = alpha; fn(); g.globalAlpha = 1 }
  // Ground, labelled Earth
  g.strokeStyle = palette.rail; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.08, ground); g.lineTo(W * 0.92, ground); g.stroke()
  g.fillStyle = palette.muted; g.font = '13px system-ui, sans-serif'; g.textAlign = 'left'; g.fillText('Earth', W * 0.08, ground + 20)
  // Table, box and book
  const appear = span(p, 0, 0.1)
  draw(appear, () => {
    g.fillStyle = '#5a4030'; g.strokeStyle = palette.ink; g.lineWidth = 1.2
    g.beginPath(); g.roundRect(W * 0.27, tableTop, W * 0.35, 12, 3); g.fill(); g.stroke()
    for (const x of [W * 0.29, W * 0.59]) { g.beginPath(); g.roundRect(x, tableTop + 10, 10, ground - tableTop - 10, 2); g.fill(); g.stroke() }
    g.fillStyle = '#9a7c55'; g.beginPath(); g.roundRect(...box, 4); g.fill(); g.stroke()
    g.fillStyle = '#3a6584'; g.beginPath(); g.roundRect(...bookR, 3); g.fill(); g.stroke()
    g.fillStyle = palette.ink; g.textAlign = 'center'; g.fillText('box', box[0] + box[2] / 2, box[1] + box[3] * 0.62)
    g.textAlign = 'left'; g.fillText('book', bookR[0] + bookR[2] + 8, bookR[1] + 13); g.fillText('table', W * 0.63, tableTop + 10)
  })
  const cx = box[0] + box[2] / 2
  // Each pair: [on-box end, partner end], drawn as arrows joined by a glowing arc.
  const pairs = [
    { onBox: [cx, box[1] + box[3] / 2, 0, 44], other: [cx, ground - 4, 0, -44], label: 'Earth ↔ box' },
    { onBox: [cx + W * 0.045, box[1] + 2, 0, 26], other: [cx + W * 0.045, bookR[1] - 2, 0, -26], label: 'book ↔ box' },
    { onBox: [cx - W * 0.05, tableTop - 2, 0, -66], other: [cx - W * 0.05, tableTop + 14, 0, 54], label: 'table ↔ box' }
  ]
  const focus = span(p, 0.74, 0.86)
  pairs.forEach((pair, i) => {
    const grow = span(p, 0.14 + i * 0.17, 0.26 + i * 0.17)
    if (grow <= 0) return
    for (const [end, isBox] of [[pair.onBox, true], [pair.other, false]]) {
      const [x, y, dx, dy] = end
      draw(grow * (isBox ? 1 : 1 - focus * 0.82), () => {
        g.strokeStyle = isBox ? force : faint; g.fillStyle = g.strokeStyle; g.lineWidth = 3.5; g.shadowColor = force; g.shadowBlur = 10
        const tx = x + dx * grow, ty = y + dy * grow
        g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke()
        const sgn = Math.sign(dy) || 1
        g.beginPath(); g.moveTo(tx, ty + sgn * 2); g.lineTo(tx - 6, ty - sgn * 9); g.lineTo(tx + 6, ty - sgn * 9); g.closePath(); g.fill(); g.shadowBlur = 0
      })
    }
    // The arc that ties the two ends of one interaction together.
    draw(grow * 0.55 * (1 - focus * 0.7), () => {
      const [x1, y1, , d1] = pair.onBox, [x2, y2, , d2] = pair.other
      const side = W * [0.17, 0.1, 0.12][i]
      g.strokeStyle = faint; g.setLineDash([4, 5]); g.lineWidth = 1.4
      g.beginPath(); g.moveTo(x1 + 8, y1 + d1 / 2); g.bezierCurveTo(x1 + side, y1 + d1 / 2, x2 + side, y2 + d2 / 2, x2 + 8, y2 + d2 / 2); g.stroke(); g.setLineDash([])
      g.fillStyle = faint; g.textAlign = 'left'; g.font = '12px system-ui, sans-serif'
      // Labels sit clear of the table and the box: Earth's pair below the table top, the table's pair beside the box.
      const at = [[W * 0.64, (tableTop + ground) / 2 + 18], [x1 + side * 0.82, (y1 + y2) / 2 + d1 / 4], [box[0] + box[2] + 18, tableTop - 10]][i]
      g.fillText(pair.label, ...at)
      g.font = '13px system-ui, sans-serif'
    })
  })
  // The system loop around the box
  const loop = span(p, 0.66, 0.76)
  if (loop > 0) draw(loop, () => {
    g.strokeStyle = palette.gold; g.setLineDash([8, 6]); g.lineWidth = 2
    g.beginPath(); g.roundRect(box[0] - 10, box[1] - 8, box[2] + 20, box[3] + 14, 12); g.stroke(); g.setLineDash([])
    g.fillStyle = palette.gold; g.textAlign = 'right'; g.fillText('system: the box', box[0] - 16, box[1] + 10)
  })
  const notes = span(p, 0.88, 0.97)
  if (notes > 0) draw(notes, () => {
    g.font = '600 14px system-ui, sans-serif'; g.textAlign = 'left'; g.fillStyle = force
    g.fillText('3 arrows act on the box.', W * 0.72, H * 0.3)
    g.fillStyle = palette.muted; g.font = '14px system-ui, sans-serif'
    g.fillText('Their partners act on Earth,', W * 0.72, H * 0.38); g.fillText('the book and the table.', W * 0.72, H * 0.45)
  })
}

// Work and energy: a bead rocks in a valley while its energy bar keeps a constant height and its state
// (position, velocity) traces a closed loop in phase space.
function conservationScene(g, p, W, H) {
  const blue = '#a8c9eb', gold = palette.gold
  const left = W * 0.05, right = W * 0.5, base = H * 0.86, top = H * 0.14
  const TX = u => left + u * (right - left), TY = u => base - (2 * u - 1) ** 2 * (base - top)
  const cycles = 2, run = span(p, 0.04, 0.86), phase = run * cycles * 2 * Math.PI
  const u = 0.5 - 0.42 * Math.cos(phase), v = 0.42 * Math.sin(phase)
  // Valley
  g.strokeStyle = blue; g.lineWidth = 3; g.beginPath()
  for (let i = 0; i <= 80; i++) { const s = i / 80; i ? g.lineTo(TX(s), TY(s)) : g.moveTo(TX(s), TY(s)) }
  g.stroke()
  g.fillStyle = gold; g.beginPath(); g.arc(TX(u), TY(u) - 9, 9, 0, 2 * Math.PI); g.fill()
  // Energy bar: potential (blue) below, kinetic (gold) above, total fixed
  const bx = W * 0.54, bw = W * 0.035, total = base - top, Uh = (2 * u - 1) ** 2 / (0.84 ** 2) * total
  g.fillStyle = blue; g.fillRect(bx, base - Uh, bw, Uh)
  g.fillStyle = gold; g.fillRect(bx, top, bw, total - Uh)
  g.strokeStyle = palette.ink; g.lineWidth = 1; g.strokeRect(bx, top, bw, total)
  g.fillStyle = palette.muted; g.font = '13px system-ui, sans-serif'; g.textAlign = 'center'
  g.fillText('K', bx + bw / 2, top - 6); g.fillText('U', bx + bw / 2, base + 18)
  // Phase space: position across, velocity up; the trail is the motion so far
  const cx = W * 0.8, cy = H * 0.5, rx = W * 0.14, ry = H * 0.34
  const axes = span(p, 0.02, 0.12)
  g.globalAlpha = axes; g.strokeStyle = palette.rail; g.lineWidth = 1.2
  g.beginPath(); g.moveTo(cx - rx - 16, cy); g.lineTo(cx + rx + 16, cy); g.moveTo(cx, cy + ry + 14); g.lineTo(cx, cy - ry - 14); g.stroke()
  g.fillStyle = palette.muted; g.textAlign = 'left'; g.fillText('velocity', cx + 6, cy - ry - 4); g.textAlign = 'right'; g.fillText('position', cx + rx + 16, cy + 18)
  g.globalAlpha = 1
  g.strokeStyle = gold; g.lineWidth = 2.5; g.beginPath()
  const steps = Math.max(1, Math.round(run * 240))
  for (let i = 0; i <= steps; i++) {
    const a = i / 240 * cycles * 2 * Math.PI, x = cx - rx * Math.cos(a), y = cy - ry * Math.sin(a)
    i ? g.lineTo(x, y) : g.moveTo(x, y)
  }
  g.stroke()
  g.fillStyle = gold; g.beginPath(); g.arc(cx + (u - 0.5) / 0.42 * rx, cy - v / 0.42 * ry, 5, 0, 2 * Math.PI); g.fill()
  const notes = span(p, 0.88, 0.97)
  if (notes > 0) {
    g.globalAlpha = notes; g.font = '600 14px system-ui, sans-serif'; g.fillStyle = gold; g.textAlign = 'left'
    g.fillText('K + U never changes,', W * 0.6, H * 0.94 - 18); g.fillStyle = palette.muted; g.font = '14px system-ui, sans-serif'
    g.fillText('so the state goes round one closed loop.', W * 0.6, H * 0.94)
    g.globalAlpha = 1
  }
}

export const openers = {
  'physics-motion': {
    title: 'The motion becomes a graph',
    question: 'A cart leaves a trail of dots on the rail, one every half second. Lift each dot to the height of its position at the moment it was made, and the trail becomes a graph. What does the graph’s steepness tell you that the trail alone hides?',
    description: 'Animation: a cart moves right from 2 m to 6 m in 2 s, waits 2 s, then returns to 0 m in 2 s, dropping a dot every half second. The dots then rise to form a position–time graph: a steep rise, a flat stretch, and a steeper fall.',
    scene: motionScene
  },
  'physics-forces': {
    title: 'Every force has two ends',
    question: 'A book rests on a box on a table. Each push or pull is one end of an interaction between two objects. Which ends belong on the box’s diagram, and where do their partners act?',
    description: 'Animation: a book on a box on a table. Three interactions appear as pairs of equal and opposite arrows joined by arcs: Earth and box, book and box, table and box. A dashed loop then circles the box, and only the three arrows acting on the box stay bright; their partners on Earth, the book and the table fade.',
    scene: forcesScene
  },
  'physics-conservation': {
    title: 'What refuses to change?',
    question: 'A bead rocks back and forth in a valley. Its height and speed change all the time, yet one number stays fixed, and plotting position against velocity turns the motion into a single closed curve. What is conserved, and what does the shape of that curve tell you?',
    description: 'Animation: a bead oscillates in a U-shaped valley. Beside it an energy bar keeps a constant height while its potential part (bottom) and kinetic part (top) trade places. On the right, the bead’s position and velocity trace the same closed oval twice in phase space.',
    scene: conservationScene
  }
}

export function openerMarkup(id) {
  const opener = openers[id]
  if (!opener) return ''
  return `<section class="card physics-opener" data-physics-opener="${esc(id)}" aria-labelledby="opener-${esc(id)}">
    <canvas width="1000" height="300" role="img" aria-label="${esc(opener.description)}"></canvas>
    <div class="physics-opener-text"><h2 id="opener-${esc(id)}">${esc(opener.title)}</h2><p>${esc(opener.question)}</p>
    <button type="button" data-opener-replay>Play again</button></div></section>`
}

export function bindOpener(element) {
  const opener = openers[element.dataset.physicsOpener]
  const canvas = element.querySelector('canvas')
  const g = canvas.getContext?.('2d')
  if (!opener || !g) return
  let frame
  const stars = Array.from({ length: 70 }, (_, i) => [(i * 137.5) % 1000, (i * 71.3) % 300, ((i * 13) % 7) / 7])
  function paint(p) {
    const ratio = Math.min(2, globalThis.devicePixelRatio || 1)
    const width = canvas.clientWidth || 1000, height = width * 0.3
    if (canvas.width !== Math.round(width * ratio)) { canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio) }
    g.setTransform(canvas.width / 1000, 0, 0, canvas.height / 300, 0, 0)
    g.clearRect(0, 0, 1000, 300)
    for (const [x, y, a] of stars) { g.fillStyle = palette.star; g.globalAlpha = 0.15 + a * 0.35; g.fillRect(x, y, 1.4, 1.4) }
    g.globalAlpha = 1
    opener.scene(g, p, 1000, 300)
  }
  function play() {
    cancelAnimationFrame(frame)
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return paint(1)
    const start = performance.now(), length = 12000
    const tick = now => {
      if (!element.isConnected) return
      const p = Math.min(1, (now - start) / length)
      paint(p)
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  element.querySelector('[data-opener-replay]').onclick = play
  play()
}
