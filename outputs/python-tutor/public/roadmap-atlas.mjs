import { atlasGraph, atlasProgress, atlasSearch, families, pathways, relationships } from './roadmap-graph.mjs'
import { lessonLink } from './course.mjs'
import { bindSystem, systemBoundary, systemDefs, systemFrame, systemLayout, systemNumbers, systemOrbits, systemPlanets, systemPreview } from './roadmap-solar.mjs'
import { createSky, skyScene } from './roadmap-sky.mjs'
import { strands } from './math-model.mjs'

const names = { available: 'Available', studying: 'In progress', complete: 'Sequence complete', planned: 'Planned' }
const sides = { n: [0, -27, 'middle'], s: [0, 36, 'middle'], e: [25, 6, 'start'], w: [-26, 6, 'end'], se: [18, 31, 'start'] }
const mapURL = (mode, id) => '#roadmap/' + mode + (id ? '/' + id : '')

// A connection meets a lesson system at its outer orbit, and any other topic just outside its star.
export function edgeCurve(edge, graph, systems = new Map()) {
  const a = graph.byId.get(edge.from), b = graph.byId.get(edge.to)
  const dx = b.x - a.x, dy = b.y - a.y
  const length = Math.hypot(dx, dy)
  const inset = (node, fallback, sign) => systems.has(node.id) ?
    systemBoundary(systems.get(node.id), sign * dx / length, sign * dy / length) + 3 : fallback
  const from = inset(a, 16, 1), to = inset(b, 17, -1)
  const start = [a.x + from * dx / length, a.y + from * dy / length]
  const end = [b.x - to * dx / length, b.y - to * dy / length]
  const curve = { top: -103, arc: -38, short: 0, lower: 65 }[edge.bend] ?? (Math.abs(dx) > 185 ? -20 : 10)
  const control = [(start[0] + end[0]) / 2 - curve * dy / length, (start[1] + end[1]) / 2 + curve * dx / length]
  const fixed = point => point.map(value => Math.round(value * 100) / 100)
  return [fixed(start), fixed(control), fixed(end)]
}

function atlasLine(edge, graph, systems) {
  const [start, control, end] = edgeCurve(edge, graph, systems)
  return '<path class="atlas-edge" data-kind="' + edge.kind + '" data-from="' + edge.from + '" data-to="' + edge.to + '" d="M' +
    start.join(' ') + ' Q' + control.join(' ') + ' ' + end.join(' ') + '"' +
    (['preparation', 'specialization'].includes(edge.kind) ? ' marker-end="url(#atlas-arrow)"' : '') + '/>'
}

// Fraction of a progress arc, in pathLength units of 100. A started topic always shows a visible sliver.
export function arcLength(part, total) {
  if (!total || !part) return 0
  return Math.min(100, Math.max(3, Math.round(part / total * 1000) / 10))
}

// A taught topic's ring: a faint track, the share of checkpoints tried in gold and the share verified in mint.
export function progressArcs(progress) {
  if (!progress.total) return ''
  const arc = (css, length) => length ? '<circle class="' + css + '" r="21" pathLength="100" stroke-dasharray="' + length + ' 100" transform="rotate(-90)"/>' : ''
  return '<g class="atlas-progress" aria-hidden="true"><circle class="atlas-progress-track" r="21"/>' +
    arc('atlas-progress-tried', arcLength(progress.tried, progress.total)) + arc('atlas-progress-correct', arcLength(progress.correct, progress.total)) + '</g>'
}

export const checkpointsLabel = progress => progress.total ? progress.tried + ' of ' + progress.total + ' checkpoints tried' : ''

function atlasStar(node, progress, position, selected, activated, escape, system) {
  const [x, y, anchor] = system ? [...system.design.title, 'middle'] : sides[node.side]
  const here = position === node.id
  const kind = node.kind
  const points = kind === 'planned' ? '0,-8 8,0 0,8 -8,0' : '0,-10 3,-3 10,0 3,3 0,10 -3,3 -10,0 -3,-3'
  const title = node.id === 'kernel' ? ['Linux kernel', 'development'] : node.id === 'performance' ? ['Performance', 'engineering'] : [node.title]
  return '<a class="atlas-star" href="' + mapURL('map', node.id) + '" data-node="' + node.id + '" data-family="' + node.family +
    '" data-state="' + progress.status + '" data-type="' + kind + '"' + (system ? ' data-orrery' : '') +
    (here ? ' data-here' : '') + (selected ? ' aria-current="location"' : '') + (activated ? ' data-earned' : '') +
    ' aria-label="' + escape(title.join(' ') + (system ? ' · Lesson system with ' + system.planets.length + ' lessons' : '') +
      ' · ' + names[progress.status] + (progress.total ? ' · ' + checkpointsLabel(progress) : '') + (here ? ' · Study position' : '')) +
    '" transform="translate(' + node.x + ' ' + node.y + ')">' + (system ? systemOrbits(system) + (selected ? '' : systemPreview(system)) : '') +
    (here ? '<circle class="atlas-beacon" r="18" aria-hidden="true"/>' : '') +
    '<circle class="atlas-hit" r="23"/><circle class="atlas-reticle" r="25" pathLength="100"/>' + progressArcs(progress) +
    '<circle class="atlas-outer" r="18"/><circle class="atlas-inner" r="13"/>' +
    (kind === 'unit' ? '<rect class="atlas-core" x="-5" y="-5" width="10" height="10" rx="1" transform="rotate(45)"/>' :
      '<polygon class="atlas-core" points="' + points + '"/>') +
    (progress.status === 'complete' ? '<path class="atlas-checkmark" d="M-4 0l3 3 5-6"/>' : '') +
    '<text class="atlas-node-label" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' +
    title.map((line, i) => '<tspan x="' + x + '" dy="' + (i ? 21 : 0) + '">' + escape(line) + '</tspan>').join('') + '</text></a>'
}

function sky(width, height, systems) {
  const specks = Array.from({ length: Math.ceil(width * height / 8500) }, (_, i) => {
    const x = (67 + i * 317) % width, y = (47 + i * i * 23 + i * 53) % height
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 7 === 0 ? 1.35 : .82) + '"/>'
  }).join('')
  return '<defs><pattern id="atlas-grid" width="31" height="31" patternUnits="userSpaceOnUse">' +
    '<circle cx="1" cy="1" r=".85"/></pattern><marker id="atlas-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto">' +
    '<path d="M1 1l5 3-5 3" fill="none" stroke="context-stroke" stroke-width="1.1"/></marker>' + systems.map(systemDefs).join('') + '</defs>' +
    '<g class="atlas-sky" aria-hidden="true"><rect width="' + width + '" height="' + height + '" fill="url(#atlas-grid)"/>' +
    '<g class="atlas-specks">' + specks + '</g><g class="atlas-orbits">' +
    '<ellipse cx="222" cy="212" rx="181" ry="154"/><ellipse cx="222" cy="212" rx="168" ry="141"/>' +
    '<ellipse cx="756" cy="340" rx="309" ry="205" transform="rotate(-24 756 340)"/>' +
    '<ellipse cx="756" cy="340" rx="292" ry="188" transform="rotate(-24 756 340)"/>' +
    '<path d="M31 59V36h22m1011 0h22v23M31 548v23h22m1011 0h22v-23"/></g>' +
    '<g class="atlas-region-label"><text x="55" y="70">MATHEMATICAL MODELS</text><text x="64" y="552">PROGRAMMING</text>' +
    '<text x="355" y="75">ALGORITHMIC REASONING</text><text x="936" y="89" text-anchor="end">COMPUTER SYSTEMS</text></g></g>'
}

export function motionAllowed(view) {
  return Boolean(view?.requestAnimationFrame) && !view.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

// Eased camera path. Width changes geometrically so a zoom feels even, and the centre moves with it.
export function cameraStep(from, to, t, height) {
  if (t <= 0 || t >= 1) return { ...(t <= 0 ? from : to) }
  const eased = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
  const width = Math.exp(Math.log(from.width) + (Math.log(to.width) - Math.log(from.width)) * eased)
  const centre = [from.x + from.width / 2, from.y + height(from.width) / 2]
  const target = [to.x + to.width / 2, to.y + height(to.width) / 2]
  const x = centre[0] + (target[0] - centre[0]) * eased, y = centre[1] + (target[1] - centre[1]) * eased
  return { x: x - width / 2, y: y - height(width) / 2, width }
}

function bindCamera(svg, graph, camera, zoomButtons, changed) {
  const min = Math.max(310, Math.min(480, graph.width / 3))
  const compact = svg.clientWidth < 530
  const fit = () => ({ x: 0, y: 0, width: graph.width })
  const initial = compact ? { x: 20, y: 54, width: 595 } : fit()
  const viewport = svg.ownerDocument.defaultView
  let view = camera.view ?? initial
  let motion = 0
  let glideTarget
  const ratio = compact ? .82 : graph.height / graph.width
  const height = width => Math.min(graph.height, width * ratio)
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
  const point = (x, y) => new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse())
  const set = next => {
    view = { width: next.width, x: clamp(next.x, 0, graph.width - next.width),
      y: clamp(next.y, 0, graph.height - height(next.width)) }
    camera.view = view
    svg.setAttribute('viewBox', [view.x, view.y, view.width, height(view.width)].join(' '))
    zoomButtons.in.disabled = view.width <= min
    zoomButtons.out.disabled = view.width >= graph.width
    changed?.()
  }
  // Manual movement always wins over an automatic glide and ends any automatic return.
  const manual = () => {
    if (motion) viewport.cancelAnimationFrame(motion)
    motion = 0
    if (camera.focus) camera.focus.manual = true
  }
  function glide(target, start) {
    if (motion) viewport.cancelAnimationFrame(motion)
    motion = 0
    if (!motionAllowed(viewport)) return set(target)
    if (start) set(start)
    glideTarget = target
    const from = { ...view }, started = viewport.performance.now()
    const frame = now => {
      const t = Math.min(1, (now - started) / 560)
      set(cameraStep(from, target, t, height))
      motion = t < 1 ? viewport.requestAnimationFrame(frame) : 0
    }
    motion = viewport.requestAnimationFrame(frame)
  }
  function zoom(factor, origin = { x: view.x + view.width / 2, y: view.y + height(view.width) / 2 }) {
    const width = clamp(view.width * factor, min, graph.width)
    set({ x: origin.x - (origin.x - view.x) * width / view.width,
      y: origin.y - (origin.y - view.y) * height(width) / height(view.width), width })
  }
  function reveal(node) {
    if (!node || view.width === graph.width) return
    if (node.x > view.x + 38 && node.x < view.x + view.width - 38 && node.y > view.y + 32 && node.y < view.y + height(view.width) - 40) return
    set({ x: node.x - view.width / 2, y: node.y - height(view.width) / 2, width: view.width })
  }
  set(view)
  svg.addEventListener('focusin', event => {
    if (!motion) reveal(graph.byId.get(event.target.dataset.node ?? event.target.closest('[data-system]')?.dataset.system))
  })
  zoomButtons.in.addEventListener('click', () => { manual(); zoom(.78) })
  zoomButtons.out.addEventListener('click', () => { manual(); zoom(1 / .78) })
  zoomButtons.fit.addEventListener('click', () => { manual(); set(fit()) })
  svg.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return
    event.preventDefault()
    manual()
    zoom(Math.exp(Math.max(-.32, Math.min(.32, event.deltaY * .006))), point(event.clientX, event.clientY))
  }, { passive: false })
  svg.addEventListener('keydown', event => {
    if (event.target !== svg || event.ctrlKey || event.metaKey) return
    const shift = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key]
    if (shift) set({ x: view.x + 46 * shift[0], y: view.y + 46 * shift[1], width: view.width })
    else if (event.key === '+') zoom(.78)
    else if (event.key === '-') zoom(1 / .78)
    else if (event.key === '0') set(fit())
    else return
    manual()
    event.preventDefault()
  })

  const pointers = new Map()
  let dragged = false
  const geometry = () => {
    const [a, b = a] = pointers.values()
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) }
  }
  svg.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointers.size >= 2) return
    if (!pointers.size) dragged = false
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
  })
  svg.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return
    const previous = geometry()
    const next = { x: event.clientX, y: event.clientY }
    if (pointers.size === 1 && !dragged && Math.hypot(next.x - previous.x, next.y - previous.y) < 5) return
    if (!dragged) manual()
    dragged = true
    svg.setPointerCapture(event.pointerId)
    svg.dataset.dragging = ''
    pointers.set(event.pointerId, next)
    const current = geometry()
    if (previous.distance && current.distance) zoom(previous.distance / current.distance, point(previous.x, previous.y))
    const before = point(previous.x, previous.y), after = point(current.x, current.y)
    set({ x: view.x + before.x - after.x, y: view.y + before.y - after.y, width: view.width })
  })
  function end(event) {
    pointers.delete(event.pointerId)
    if (!pointers.size) delete svg.dataset.dragging
  }
  svg.addEventListener('pointerup', end)
  svg.addEventListener('pointercancel', end)
  svg.addEventListener('pointerleave', event => { if (!svg.hasPointerCapture(event.pointerId)) end(event) })
  svg.addEventListener('click', event => {
    if (dragged && event.detail) event.preventDefault()
    dragged = false
  }, true)
  function dispose() {
    if (!motion) return
    viewport.cancelAnimationFrame(motion)
    motion = 0
    // Restore the intended framing on remount without drawing to a retired map. A map that replaces
    // this one in the same moment (a new selection) may instead continue from the frame on screen.
    camera.live = { view: { ...view }, at: viewport.performance.now() }
    camera.view = glideTarget
  }
  return { reveal, glide, compact, ratio, view: () => view, dispose }
}

// A pointer press shows the selection outline immediately; a drag or a cancelled press clears it.
function bindPress(svg) {
  let pressed
  const release = () => { pressed?.removeAttribute('data-pressed'); pressed = undefined }
  svg.addEventListener('pointerdown', event => {
    if (event.button !== 0) return
    release()
    pressed = event.target.closest?.('.atlas-star, a.orrery-planet')
    pressed?.setAttribute('data-pressed', '')
  })
  svg.addEventListener('pointermove', () => { if (svg.hasAttribute('data-dragging')) release() })
  svg.addEventListener('pointercancel', release)
  // A completed click re-renders the map; a press that leads nowhere lets the outline go.
  svg.addEventListener('pointerup', () => {
    if (svg.hasAttribute('data-dragging')) return release()
    const element = pressed
    setTimeout(() => { if (element?.isConnected && element === pressed) release() }, 400)
  })
}

export function atlasLessonMap({ unit, chapters }, { path, resumeHref }, escape, system, located) {
  const numbers = system ? systemNumbers(system) : new Map()
  if (!chapters.length) return ''
  const sequence = chapters.map(({ chapter, blocks }) => {
    const tried = blocks.filter(block => block.tried).length
    const lessons = blocks.map(({ block, tried, correct }) => {
      const href = path + lessonLink(chapter, block)
      const current = href === resumeHref
      const state = correct ? 'correct' : tried ? 'tried' : 'untried'
      const label = correct ? 'Verified correct' : tried ? 'Tried' : 'Not tried'
      const marker = correct ? '✦' : tried ? '◆' : '◇'
      const planet = numbers.get(href)
      return '<li><a href="' + escape(href) + '" data-checkpoint="' + state + '" data-block="' + escape(block.id) + '"' +
        (planet ? ' data-planet="' + Number(planet) + '"' : '') + (block.id === located ? ' data-located' : '') +
        (current ? ' aria-current="location"' : '') + '><span class="atlas-lesson-marker" aria-hidden="true">' + marker + '</span>' +
        (planet ? '<span class="atlas-lesson-number">' + planet + '</span>' : '') +
        '<span class="atlas-lesson-title">' + escape(block.objective) + '</span>' +
        '<span class="atlas-lesson-state">' + label + (current ? ' · Last visited' : '') + '</span></a></li>'
    }).join('')
    return '<li class="atlas-lesson-chapter"><h4>' + escape(chapter.title) + '</h4>' +
      '<p>' + tried + ' of ' + blocks.length + ' checkpoints tried</p>' +
      '<ol class="atlas-lesson-blocks" role="list">' + lessons + '</ol></li>'
  }).join('')
  return '<section class="atlas-lesson-map" id="atlas-lesson-map" aria-labelledby="atlas-lesson-heading">' +
    '<header><h3 id="atlas-lesson-heading" tabindex="-1">' + escape(unit.title) + ' · Lesson map</h3>' +
    '<p>Follow the chapter order or open any lesson.' + (system ? ' Numbers match the planets in the map.' : '') + '</p></header>' +
    '<ol class="atlas-lesson-chapters" role="list">' + sequence + '</ol></section>'
}

// One compact card per course: its progress and a single link to continue, so every course is one step away.
export function atlasCourseRail(courses, evidence, courseView, selectedId, escape, mode = 'map') {
  const cards = courses.map(course => {
    const progress = evidence.get(course.id)
    const data = courseView(course.id)
    if (!progress || !data) return ''
    const [href, label] = data.resumeHref ? [data.resumeHref, 'Resume'] : data.next ?
      [data.nextHref, data.draftAtNext ? 'Resume checkpoint' : progress.tried ? 'Study next' : 'Start'] : ['#roadmap/' + course.id, 'Review course']
    const node = { id: course.id, title: course.title }
    return '<li data-family="' + escape(data.family ?? '') + '" data-rail="' + escape(course.id) + '" data-state="' + progress.status + '">' +
      '<a class="atlas-rail-name" href="' + mapURL(mode, node.id) + '"' + (selectedId === node.id ? ' aria-current="location"' : '') + '>' +
      escape(node.title) + '</a><span class="atlas-rail-state">' + (progress.status === 'complete' ? '✓ ' + names.complete : '') + '</span>' +
      '<svg class="atlas-rail-meter" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true"><rect class="atlas-rail-track" width="100" height="4" rx="2"/>' +
      '<rect class="atlas-rail-tried" width="' + arcLength(progress.tried, progress.total) + '" height="4" rx="2"/>' +
      '<rect class="atlas-rail-correct" width="' + arcLength(progress.correct, progress.total) + '" height="4" rx="2"/></svg>' +
      '<span class="atlas-rail-count">' + progress.tried + '/' + progress.total + ' tried' + (progress.correct ? ' · <b>' + progress.correct + ' verified</b>' : '') + '</span>' +
      '<a class="atlas-rail-go" href="' + escape(href) + '" aria-label="' + escape(label + ' ' + node.title) + '">' + escape(label) + '</a></li>'
  }).join('')
  return cards ? '<nav class="atlas-rail" aria-label="Your courses"><ul role="list">' + cards + '</ul></nav>' : ''
}

export function createAtlas({ main, escape }) {
  const camera = {}
  let backdrop = null
  let lens = null
  let availability = 'all', pathway = ''
  let previous = new Map()
  const heading = '<header class="page-head atlas-heading"><div><p class="atlas-kicker">Curriculum roadmap</p>' +
    '<h1 id="roadmap-course-title" tabindex="-1">Knowledge constellation</h1>' +
    '<p>Explore how programs, mathematical models, and computer systems fit together.</p></div>'
  const link = (href, title, css = '') => '<a class="' + css + '" href="' + escape(href) + '">' + escape(title) + '</a>'
  const legend = '<ul class="atlas-legend" aria-label="Connection types">' + Object.entries(relationships).map(([kind, type]) =>
    '<li title="' + escape(type.explanation) + '"><i data-kind="' + kind + '" aria-hidden="true"></i><span>' + type.name +
    '</span><span class="visually-hidden">. ' + escape(type.explanation) + '</span></li>').join('') + '</ul>'

  // Slash focuses curriculum search, as on many reference sites, unless the learner is typing.
  main.ownerDocument?.addEventListener('keydown', event => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return
    const query = main.querySelector('#atlas-query')
    const target = event.target
    if (!query || target?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"], .cm-editor')) return
    event.preventDefault()
    query.focus()
  })

  function dispose() {
    lens?.dispose()
    lens = null
    backdrop?.dispose()
    backdrop = null
  }

  function render({ mode: requested, key, fallback, located: requestedLesson, courses, courseView, readiness }) {
    // The router normally retires the previous view first; releasing it here as well keeps a direct re-render safe.
    dispose()
    const live = camera.live
    camera.live = null
    // The former standalone lesson-system address now opens the same system on the map.
    const mode = requested === 'index' ? 'index' : 'map'
    const graph = atlasGraph(courses)
    const current = courses.find(course => course.id === fallback) ?? courses[0]
    const selected = graph.byId.get(key) ?? graph.byId.get(current.id) ?? graph.nodes[0]
    const explicit = graph.byId.has(key)
    const index = mode === 'index'
    const systems = new Map(graph.nodes.flatMap(node => {
      const source = node.unitId && courseView(node.courseId)
      const layout = source && systemLayout(node, source.evidence.find(row => row.unit.id === node.unitId), source)
      return layout ? [[node.id, layout]] : []
    }))
    const selectedSystem = systems.get(selected.id)
    const course = courseView(current.id)
    const next = course.next
    const positionLabel = course.activeUnit?.title ?? next?.unit.title ?? ''
    const resume = course.resumeHref ? link(course.resumeHref, 'Resume lesson', 'atlas-resume button primary') : next ?
      link(course.nextHref, 'Start studying', 'atlas-resume') : link('#roadmap/' + current.id, 'Open course progress', 'atlas-resume')
    const evidence = new Map(graph.nodes.map(node => {
      const data = courseView(node.courseId ?? node.id)
      return [node.id, atlasProgress(data?.evidence ?? [], node, data?.activeUnit?.id)]
    }))
    const earned = new Set(graph.nodes.filter(node => previous.has(node.id) && previous.get(node.id).status !== 'complete' &&
      evidence.get(node.id).status === 'complete').map(node => node.id))
    previous = evidence
    const priority = ['specialization', 'preparation', 'contains', 'related']
    const items = graph.edges.filter(edge => edge.from === selected.id || edge.to === selected.id)
      .sort((a, b) => priority.indexOf(a.kind) - priority.indexOf(b.kind))
    const adjacent = new Set([selected.id, ...items.map(edge => edge.from === selected.id ? edge.to : edge.from)])
    const status = evidence.get(selected.id)
    const selectedCourse = courseView(selected.courseId ?? selected.id)
    const featured = selected.unitId && selectedCourse?.evidence.find(row => row.unit.id === selected.unitId)
    // A lesson named in the address (from a lesson's location control or a bookmark) is marked in the map and list.
    const located = featured && featured.chapters.some(({ blocks }) => blocks.some(({ block }) => block.id === requestedLesson)) ? requestedLesson : ''
    const lessonMap = featured ? atlasLessonMap(featured, selectedCourse, escape, selectedSystem, located) : ''
    const lessonMapButton = lessonMap ? '<button type="button" class="atlas-primary" data-open-lesson-map ' +
      'aria-controls="atlas-lesson-map">Explore lesson map ↓</button>' : ''
    const action = selectedCourse ? link('#roadmap/' + selectedCourse.id + (selected.unitId ? '/' + selected.unitId : ''),
      lessonMap ? 'Open full unit' : selected.unitId ? 'Open unit & lessons' : 'Explore course & units',
      lessonMap ? 'atlas-study-link' : 'button atlas-primary') : ''
    const recommendation = !selected.unitId && selectedCourse?.next ? link(selectedCourse.nextHref, selectedCourse.draftAtNext ? 'Resume checkpoint' : 'Study next', 'atlas-study-link') : ''
    const connection = edge => {
      const forward = edge.from === selected.id
      const other = graph.byId.get(forward ? edge.to : edge.from)
      const type = edge.kind === 'contains' && !forward ? 'Taught in' : edge.kind === 'preparation' && forward ? 'Prepares for' :
        edge.kind === 'specialization' && !forward ? 'Branches from' : relationships[edge.kind].name
      return '<li data-kind="' + edge.kind + '"><small>' + type + '</small>' + link(mapURL(mode, other.id), other.title) +
        '<p>' + escape(edge.explanation) + '</p></li>'
    }
    const details = items.length ? '<div class="atlas-relations"><h3>Connections</h3><ul>' + connection(items[0]) + '</ul>' +
      (items.length > 1 ? '<details><summary>See ' + (items.length - 1) + ' more connections</summary><ul>' + items.slice(1).map(connection).join('') + '</ul></details>' : '') + '</div>' : ''
    const overview = !index ? '<div class="atlas-chart"><div class="atlas-camera" aria-label="Map zoom">' +
      '<button type="button" data-camera="out" aria-label="Zoom out">−</button><button type="button" data-camera="in" aria-label="Zoom in">+</button>' +
      '<button type="button" data-camera="fit" aria-label="Fit entire map">Fit</button></div>' +
      '<canvas class="atlas-sky-canvas" aria-hidden="true"></canvas>' +
      '<svg class="atlas-svg" viewBox="0 0 ' + graph.width + ' ' + graph.height + '" tabindex="0" role="group" aria-label="Interactive curriculum map" aria-describedby="atlas-map-help">' +
      sky(graph.width, graph.height, [...systems.values()]) + '<g aria-hidden="true">' + graph.edges.map(edge => atlasLine(edge, graph, systems)).join('') + '</g>' +
      graph.nodes.map(node => atlasStar(node, evidence.get(node.id), current.id, node.id === selected.id, earned.has(node.id), escape, systems.get(node.id)) +
        (node.id === selected.id && selectedSystem ? systemPlanets(selectedSystem, escape, located) : '')).join('') +
      '</svg>' +
      '<div class="atlas-compass" aria-hidden="true">✦</div></div>' : '<div class="atlas-index">' + Object.entries(families).map(([family, title]) =>
      '<section data-family-section="' + family + '"><h3>' + title + '</h3><ul>' + graph.nodes.filter(node => node.family === family).map(node =>
        '<li data-index-node="' + node.id + '" data-family="' + family + '" data-state="' + evidence.get(node.id).status + '">' +
        '<a href="' + mapURL('index', node.id) + '"' + (node.id === selected.id ? ' aria-current="location"' : '') + '><span class="atlas-index-name">' +
        escape(node.title) + '</span><small>' + names[evidence.get(node.id).status] + '</small></a></li>').join('') + '</ul></section>').join('') + '</div>'

    main.innerHTML = heading + '<div class="atlas-position"><span class="atlas-position-star" aria-hidden="true">✦</span><div>' +
      '<span class="atlas-kicker">Your study position</span><strong>' + escape(current.title) + (positionLabel ? ' · ' + escape(positionLabel) : '') +
      '</strong><div class="atlas-position-links">' + resume + link(mapURL('map', current.id), 'Locate on map', 'atlas-locate') + '</div></div></div></header>' +
      '<div class="atlas-shell"><div class="atlas-toolbar"><nav aria-label="Curriculum roadmap view">' +
      '<a href="' + mapURL('map', explicit && selected.id + (located ? '/' + located : '')) + '"' + (!index ? ' aria-current="page"' : '') + '>Map</a>' +
      '<a href="' + mapURL('index', explicit && selected.id + (located ? '/' + located : '')) + '"' + (index ? ' aria-current="page"' : '') + '>Index</a></nav>' +
      '<div class="atlas-search" role="search" aria-label="Curriculum"><label class="visually-hidden" for="atlas-query">Find a topic or lesson</label>' +
      '<input type="search" id="atlas-query" placeholder="Search curriculum" aria-keyshortcuts="/" autocomplete="off" aria-controls="atlas-results">' +
      '<div id="atlas-results" class="atlas-results" hidden></div><p class="visually-hidden" id="atlas-search-status" role="status"></p></div>' +
      '<div class="atlas-options"><label><span class="visually-hidden">Learning pathway</span><select id="atlas-pathway"><option value="">All pathways</option>' +
      Object.entries(pathways).map(([id, data]) => '<option value="' + id + '">' + escape(data.title) + '</option>').join('') + '</select></label>' +
      '<label><span class="visually-hidden">Filter by availability</span><select id="atlas-availability"><option value="all">All content</option>' +
      '<option value="available">Study now</option><option value="planned">Planned areas</option></select></label></div></div>' +
      atlasCourseRail(courses, evidence, id => ({ ...courseView(id), family: graph.byId.get(id)?.family }), selected.id, escape, mode) +
      '<div class="atlas-grid"><div class="atlas-landscape">' + overview +
      '<p class="atlas-filter-count" role="status" hidden></p><div class="atlas-key">' + legend +
      (!index ? '<p class="atlas-chart-caption" id="atlas-map-help">Drag to pan · <span class="atlas-mouse-help">Ctrl + scroll to zoom</span><span class="atlas-touch-help">Pinch to zoom</span>' +
        ' <span class="visually-hidden">Tab to topics. On the map, use arrow keys to pan, plus and minus to zoom, and zero to fit.</span></p>' +
        '<p class="atlas-node-key"><span><b aria-hidden="true">✦</b> Course</span><span><b aria-hidden="true">◆</b> Taught unit</span><span><b aria-hidden="true">◇</b> Planned area</span></p>' : '') +
      '</div></div>' +
      '<aside class="atlas-inspector" aria-labelledby="atlas-selected" data-family="' + selected.family + '"' +
      (earned.has(selected.id) ? ' data-earned' : '') + '><div class="atlas-inspector-eyebrow"><span class="atlas-kicker">' + families[selected.family] +
      '</span><span class="atlas-inspector-star" aria-hidden="true">✧</span></div><h2 id="atlas-selected" tabindex="-1">' + escape(selected.title) + '</h2>' +
      '<p class="atlas-status" data-state="' + status.status + '">' + names[status.status] +
      (selected.id === current.id ? ' · Study position' : '') + '</p><p class="atlas-filter-note" hidden>This topic is outside the current filters. <button type="button" class="quiet">Show topic</button></p>' +
      '<p class="atlas-description">' + escape(selected.description) + '</p>' +
      (selected.kind === 'planned' ? '<p class="atlas-horizon-note">Lessons are still in planning.</p>' :
        '<div class="atlas-evidence"><p><strong>' + status.tried + '/' + status.total + '</strong> checkpoints tried</p>' +
        (status.total ? '<progress value="' + status.tried + '" max="' + status.total + '" aria-label="Checkpoints tried for ' + escape(selected.title) + '"></progress>' : '') +
        '<p>' + status.correct + ' verified correct' + (!featured ? ' · ' + status.completed + '/' + status.units + ' units complete' : '') + '</p></div>') +
      (action ? '<div class="atlas-panel-actions">' + lessonMapButton + action + recommendation + '</div>' : '') + details +
      (['python', ...strands.map(strand => strand.id)].includes(selected.id) ? link(mapURL(mode, 'unlocks'), 'Check application readiness ↓', 'atlas-readiness-link') : '') +
      '</aside></div>' + lessonMap + '</div>' +
      '<section class="atlas-applications" aria-labelledby="roadmap-unlocks"><header><p class="atlas-kicker">Cross-course applications</p>' +
      '<h2 id="roadmap-unlocks" tabindex="-1">Put two subjects to work</h2><p>These optional assessments require a Maths result and independent Python evidence.</p></header>' +
      '<div>' + readiness + '</div></section>'

    const pathSelect = main.querySelector('#atlas-pathway')
    const availabilitySelect = main.querySelector('#atlas-availability')
    function updateFilters() {
      const matching = new Set(graph.nodes.filter(node => (!pathway || pathways[pathway].nodes.includes(node.id)) &&
        (availability === 'all' || (node.kind === 'planned') === (availability === 'planned'))).map(node => node.id))
      main.querySelectorAll('[data-node], [data-index-node]').forEach(element => {
        const id = element.dataset.node ?? element.dataset.indexNode
        const shown = matching.has(id)
        element.toggleAttribute('hidden', !shown)
        element.toggleAttribute('data-muted', explicit && matching.has(selected.id) && !adjacent.has(id))
      })
      main.querySelectorAll('.atlas-edge').forEach(element => {
        const { from, to } = element.dataset
        element.toggleAttribute('hidden', !matching.has(from) || !matching.has(to))
        const focusing = explicit && matching.has(selected.id)
        const relevant = focusing && (selected.id === from || selected.id === to)
        element.toggleAttribute('data-highlight', relevant)
        element.toggleAttribute('data-muted', focusing && !relevant)
      })
      main.querySelectorAll('[data-system]').forEach(element => element.toggleAttribute('hidden', !matching.has(element.dataset.system)))
      main.querySelectorAll('[data-family-section]').forEach(section => section.hidden = !section.querySelector('li:not([hidden])'))
      const counter = main.querySelector('.atlas-filter-count')
      counter.hidden = !pathway && availability === 'all'
      counter.textContent = matching.size ? matching.size + ' of ' + graph.nodes.length + ' topics shown' : 'No topics match this pathway and availability filter.'
      main.querySelector('.atlas-filter-note').hidden = matching.has(selected.id)
      shown = matching
      backdrop?.update(skyScene(graph, { selected: explicit ? selected.id : undefined, here: current.id, shown,
        focusing: explicit && matching.has(selected.id), adjacent, sun: [...systems.values()][0] }))
    }
    let shown = new Set(graph.nodes.map(node => node.id))
    // Following a connection or a search result always reveals its destination.
    if (explicit && (pathway && !pathways[pathway].nodes.includes(key) ||
      availability !== 'all' && (selected.kind === 'planned') !== (availability === 'planned'))) {
      availability = 'all'
      pathway = ''
    }
    pathSelect.value = pathway
    availabilitySelect.value = availability
    pathSelect.addEventListener('change', () => { pathway = pathSelect.value; updateFilters() })
    availabilitySelect.addEventListener('change', () => { availability = availabilitySelect.value; updateFilters() })
    function clearFilters() {
      availability = availabilitySelect.value = 'all'
      pathway = pathSelect.value = ''
      updateFilters()
    }
    main.querySelector('.atlas-filter-note button').addEventListener('click', () => {
      clearFilters()
      main.querySelector(index ? '[data-index-node="' + selected.id + '"] a' : '[data-node="' + selected.id + '"]')?.focus()
    })
    updateFilters()

    // Remember on this history entry whether a lesson was opened from its planet or its list entry, so Back returns there.
    for (const [selector, origin] of [['a.orrery-planet', 'planet'], ['.atlas-lesson-blocks a', 'entry']]) {
      main.querySelectorAll(selector).forEach(link => link.addEventListener('click', event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        history.replaceState({ ...history.state, atlasOrigin: origin }, '')
      }))
    }
    main.querySelector('[data-open-lesson-map]')?.addEventListener('click', () => {
      const title = main.querySelector('#atlas-lesson-heading')
      title.focus({ preventScroll: true })
      title.scrollIntoView({ block: 'start' })
    })

    const svg = main.querySelector('.atlas-svg')
    if (svg) {
      const chart = svg.closest('.atlas-chart')
      backdrop = createSky(chart.querySelector('.atlas-sky-canvas'), svg)
      if (backdrop) {
        chart.dataset.sky = 'gl'
        chart.addEventListener('skyunavailable', () => { chart.dataset.sky = 'off' })
        updateFilters()
      }
      const buttons = Object.fromEntries([...main.querySelectorAll('[data-camera]')].map(button => [button.dataset.camera, button]))
      lens = bindCamera(svg, graph, camera, buttons, () => backdrop?.draw())
      // Selecting a lesson system glides the same map toward it; choosing another topic returns to the earlier view.
      // An interrupted glide continues from the frame that was on screen rather than jumping to its old target.
      const resume = live && svg.ownerDocument.defaultView.performance.now() - live.at < 250 ? live.view : undefined
      if (explicit && selectedSystem) {
        if (camera.focus?.id !== selected.id) {
          camera.focus = { id: selected.id, home: { ...lens.view() } }
          lens.glide(systemFrame(selectedSystem, lens.compact ?
            { ratio: lens.ratio, minWidth: 380, maxWidth: 595 } : { ratio: lens.ratio, minWidth: 720, maxWidth: graph.width }), resume)
        }
      } else if (camera.focus) {
        const { home, manual } = camera.focus
        camera.focus = null
        if (manual || !home) lens.reveal(selected)
        else lens.glide(home, resume)
      } else lens.reveal(selected)
      bindSystem(main)
      bindPress(svg)
    }
    main.querySelector('.atlas-locate').addEventListener('click', event => {
      if (location.hash !== event.currentTarget.hash) return
      event.preventDefault()
      clearFilters()
      svg?.querySelector('[data-here]')?.focus()
    })
    const query = main.querySelector('#atlas-query')
    const results = main.querySelector('#atlas-results')
    const searchStatus = main.querySelector('#atlas-search-status')
    function updateResults() {
      const { matches, count } = atlasSearch(graph, courses, query.value)
      results.hidden = !query.value.trim()
      searchStatus.textContent = results.hidden ? '' : count + (count === 1 ? ' result' : ' results')
      results.innerHTML = matches.length ? '<ul>' + matches.map(result => '<li><a href="' + escape(result.href ?? mapURL(mode, result.node)) + '">' +
        '<strong>' + escape(result.title) + '</strong><small>' + escape(result.context) + '</small></a></li>').join('') + '</ul>' +
        (count > matches.length ? '<p>Showing ' + matches.length + ' of ' + count + '. Add a word to narrow the search.</p>' : '') : '<p>No topics or lessons found.</p>'
    }
    query.addEventListener('input', updateResults)
    query.addEventListener('focus', updateResults)
    query.closest('.atlas-search').addEventListener('focusout', event => {
      if (!event.currentTarget.contains(event.relatedTarget)) results.hidden = true
    })
    query.closest('.atlas-search').addEventListener('keydown', event => {
      if (event.key === 'Escape' && !results.hidden) {
        event.preventDefault()
        query.focus()
        results.hidden = true
      } else if (event.target === query && ['ArrowDown', 'Enter'].includes(event.key) && !results.hidden) {
        event.preventDefault()
        const first = results.querySelector('a')
        if (event.key === 'ArrowDown') first?.focus()
        else first?.click()
      }
    })
    results.addEventListener('click', () => { results.hidden = true })
  }
  return { render, dispose }
}
