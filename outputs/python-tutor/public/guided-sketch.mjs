// Plots for guided lessons, and the sketch a learner draws before the answer is known (GUIDED-LESSONS.md).
// A sketch is a row of handles at fixed times. Drag across the plot, drag one handle, or use the arrow keys.
import { dot, escapeText, label, line, number, path, svg } from './figure-kit.mjs'

export function plot(w, h, [x0, x1], [y0, y1], pad = { l: 42, r: 16, t: 30, b: 42 }) {
  const x = value => pad.l + (value - x0) * (w - pad.l - pad.r) / (x1 - x0)
  const y = value => h - pad.b - (value - y0) * (h - pad.t - pad.b) / (y1 - y0)
  const frame = (xs, ys, xName, yName) =>
    ys.map(v => line(x(x0), y(v), x(x1), y(v), 'gl-grid') + label(x(x0) - 8, y(v) + 4, number(v), 'end', 'study-tick')).join('') +
    line(x(x0), y(y0), x(x1), y(y0), 'study-axis') + line(x(x0), y(y0), x(x0), y(y1), 'study-axis') +
    xs.map(v => line(x(v), y(y0), x(v), y(y0) + 4, 'study-axis') + label(x(v), y(y0) + 18, number(v), 'middle', 'study-tick')).join('') +
    label((x(x0) + x(x1)) / 2, h - 5, xName) + label(6, 18, yName, 'start')
  const curve = (f, style, from = x0, to = x1) => path(Array.from({ length: 121 }, (_, i) => {
    const t = from + (to - from) * i / 120
    return [x(t), y(Math.max(y0, Math.min(y1, f(t))))]
  }), style)
  return { x, y, frame, curve }
}

const width = 420, height = 270
const areaOf = ({ times, max }) => plot(width, height, [0, times.at(-1)], [0, max])
const backdrop = (sketch, p) => p.frame([0, ...sketch.times].filter(Number.isInteger), sketch.ticks, sketch.xName, sketch.yName) +
  p.curve(sketch.reference.f, 'gl-curve-second', 0, sketch.reference.to) +
  label(p.x(sketch.reference.to) + 8, p.y(sketch.max) + 12, sketch.reference.label, 'start', 'gl-small')
const points = (sketch, curve, p) => [[0, sketch.start], ...sketch.times.map((t, i) => [t, curve?.[i]])]
  .filter(([, v]) => typeof v === 'number').map(([t, v]) => [p.x(t), p.y(v)])
const values = (sketch, curve) => sketch.times.map((t, i) => typeof curve?.[i] === 'number' ? t + ' s → ' + number(curve[i]) + ' ' + sketch.unit : '').filter(Boolean).join(' · ') || 'A plus marks an empty time. A dot records a speed, including zero.'
const spoken = (sketch, value) => typeof value === 'number' ? number(value) + ' ' + sketch.unit : 'not drawn yet'

export const drawn = curve => (curve ?? []).filter(v => typeof v === 'number').length

// The handles are sliders to a screen reader, so the picture is a group and not an image.
export function sketchMarkup(sketch, curve) {
  const p = areaOf(sketch), line = points(sketch, curve, p)
  return '<div class="gl-sketch"><svg viewBox="0 0 ' + width + ' ' + height + '" role="group" aria-label="' + escapeText(sketch.title) + '" data-gl-sketch>' +
    backdrop(sketch, p) + '<polyline class="gl-curve" points="' + (line.length > 1 ? line.map(point => point.join(',')).join(' ') : '') + '"/>' +
    dot(p.x(0), p.y(sketch.start), 'gl-dot', 5) + sketch.times.map((t, i) => {
      const value = curve?.[i], set = typeof value === 'number'
      return '<g class="gl-handle' + (set ? '' : ' gl-undrawn') + '" role="slider" tabindex="0" data-gl-handle="' + i + '" aria-orientation="vertical" aria-label="' +
        escapeText(sketch.handle(t)) + '" aria-valuemin="0" aria-valuemax="' + sketch.max + '" aria-valuenow="' + (set ? value : 0) + '" aria-valuetext="' + spoken(sketch, value) +
        '" transform="translate(' + p.x(t) + ' ' + p.y(set ? value : 0) + ')"><circle class="gl-grip" r="17"/><circle class="gl-dot" r="6.5"/><path class="gl-plus" d="M-6 0H6M0 -6V6"/></g>'
    }).join('') + '</svg><p class="gl-sketch-readout">' + escapeText(values(sketch, curve)) + '</p></div>'
}

// Move the marks that are already on the page. Replacing them would drop the keyboard focus and the drag.
export function paintSketch(element, sketch, curve) {
  const p = areaOf(sketch), line = points(sketch, curve, p)
  element.querySelector('polyline.gl-curve').setAttribute('points', line.length > 1 ? line.map(point => point.join(',')).join(' ') : '')
  element.nextElementSibling.textContent = values(sketch, curve)
  for (const handle of element.querySelectorAll('[data-gl-handle]')) {
    const i = Number(handle.dataset.glHandle), value = curve?.[i], set = typeof value === 'number'
    handle.setAttribute('transform', 'translate(' + p.x(sketch.times[i]) + ' ' + p.y(set ? value : 0) + ')')
    handle.setAttribute('aria-valuenow', set ? value : 0)
    handle.setAttribute('aria-valuetext', spoken(sketch, value))
    handle.classList.toggle('gl-undrawn', !set)
  }
}

const snap = (sketch, value) => Math.max(0, Math.min(sketch.max, Math.round(value / sketch.step) * sketch.step))

// The next curve after an arrow key on handle i. Null when the key means nothing here.
export function nudge(sketch, curve, i, key) {
  const now = curve?.[i] ?? curve?.slice(0, i).findLast(v => typeof v === 'number') ?? sketch.start
  const to = { ArrowUp: now + sketch.step, ArrowRight: now + sketch.step, ArrowDown: now - sketch.step, ArrowLeft: now - sketch.step,
    PageUp: now + 4 * sketch.step, PageDown: now - 4 * sketch.step, Home: 0, End: sketch.max }[key]
  return to === undefined ? null : sketch.times.map((_, n) => n === i ? snap(sketch, to) : curve?.[n] ?? null)
}

// The next curve after the pointer moves from one place to another, both in plot units.
// One handle follows the pointer when the stroke began on it. Otherwise every time that was passed is set.
export function stroke(sketch, curve, from, to, held) {
  const next = sketch.times.map((_, i) => curve?.[i] ?? null)
  if (held !== undefined) next[held] = snap(sketch, to.v)
  else {
    const closest = sketch.times.reduce((a, b) => Math.abs(a - to.t) <= Math.abs(b - to.t) ? a : b)
    sketch.times.forEach((t, i) => {
      const passed = (t - from.t) * (t - to.t) <= 0 && from.t !== to.t
      if (passed) next[i] = snap(sketch, from.v + (to.v - from.v) * (t - from.t) / (to.t - from.t))
      else if (t === closest && to.t >= sketch.times[0] / 2) next[i] = snap(sketch, to.v)
    })
  }
  return next
}

export function sketchPoint(element, sketch, event) {
  const p = areaOf(sketch), at = new DOMPoint(event.clientX, event.clientY).matrixTransform(element.getScreenCTM().inverse())
  const end = sketch.times.at(-1)
  return { t: (at.x - p.x(0)) * end / (p.x(end) - p.x(0)), v: (at.y - p.y(0)) * sketch.max / (p.y(sketch.max) - p.y(0)) }
}

// The learner's curve and the real one on the same axes, with the comparison in words.
export function sketchResult(sketch, curve) {
  const p = areaOf(sketch), line = points(sketch, curve, p), places = sketch.times.map((t, i) => [t, curve?.[i]]).filter(([, v]) => typeof v === 'number')
  const compared = [places[0], places.length > 1 ? places.at(-1) : null].filter(Boolean)
    .map(([t, v]) => 'At ' + number(t) + ' s you drew ' + number(v) + ' ' + sketch.unit + ', and the ride gives ' + sketch.truth(t).toFixed(1) + ' ' + sketch.unit + '.')
  const peak = places.find(([t, v], i) => i < places.length - 1 && v > (places[i - 1]?.[1] ?? sketch.start) && places.slice(i + 1).some(([, later]) => later < v) && places.every(([, other]) => other <= v))
  if (peak) compared.push('Your sketch peaks at ' + number(peak[1]) + ' ' + sketch.unit + ' at ' + number(peak[0]) + ' s and then falls. From rest the gap keeps shrinking without changing sign, so the ride never turns down.')
  const words = compared.length ? compared.join(' ') : sketch.none
  return '<figure class="gl-art">' + svg(width, height, sketch.result + ' ' + words, backdrop(sketch, p) + p.curve(sketch.truth, 'gl-curve') +
    (line.length > 1 ? path(line, 'gl-yours') + line.slice(1).map(([x, y]) => dot(x, y, 'gl-yours-dot', 4)).join('') : '')) +
    '<figcaption>' + sketch.result + (compared.length ? ' ' + sketch.yours : '') + ' ' + words + '</figcaption></figure>'
}
