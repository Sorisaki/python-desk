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

export const openers = {
  'physics-motion': {
    title: 'The motion becomes a graph',
    question: 'A cart leaves a trail of dots on the rail, one every half second. Lift each dot to the height of its position at the moment it was made, and the trail becomes a graph. What does the graph’s steepness tell you that the trail alone hides?',
    description: 'Animation: a cart moves right from 2 m to 6 m in 2 s, waits 2 s, then returns to 0 m in 2 s, dropping a dot every half second. The dots then rise to form a position–time graph: a steep rise, a flat stretch, and a steeper fall.',
    scene: motionScene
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
