import { lessonLink } from './course.mjs'

// A lesson system draws one featured unit as a small orrery inside the constellation:
// the unit star is the sun, each chapter is an orbit and each main lesson block is a planet.
// Only the composition below is editorial. Membership, order, destinations and learner
// evidence come from the assembled course, and the chart is withheld if they diverge.
export const systems = {
  algorithms: {
    orbits: [[60, 38], [116, 62]],
    // Unit title offset from the sun, above the outer orbit and clear of neighbouring labels.
    title: [0, -74],
    // [block id, short caption, orbit, angle in degrees (0 = east, clockwise), radius, caption side, number side, surface]
    // Numbers stay visible. The caption appears while a planet or its lesson-map entry is pointed at or focused.
    planets: [
      ['py-search-scan', 'Linear scan', 0, 190, 8, 'left', 'nw', 'ember'],
      ['py-search-half', 'Binary search', 0, 270, 9.5, 'above', 'ne', 'tide'],
      ['py-search-cost', 'Probe counts', 0, 350, 7, 'below', 'ne', 'moon'],
      ['py-sort-prefix', 'Sorted prefix', 1, 215, 10, 'left', 'sw', 'ringed'],
      ['py-sort-ties', 'Stable ties', 1, 325, 8.5, 'above', 'ne', 'verdant'],
      ['py-sort-work', 'Shift counts', 1, 95, 7.5, 'below', 'e', 'ice']
    ]
  }
}

// Legacy address of the former standalone page. It now opens the same system on the map.
export const legacySystemURL = '#roadmap/system/algorithms'

const states = { untried: 'Not tried', tried: 'Tried', correct: 'Verified correct' }
const captionSize = 10.5
const round = value => Math.round(value * 100) / 100
const number = planet => String(planet.number).padStart(2, '0')

// Palettes follow the earlier lesson-system artwork. Bands are drawn as repeating gradients.
const surfaces = {
  ember: { angle: 25, stops: [['#b76556', 0], ['#f8b883', .67], ['#e5a088', 1]], spots: [[-.25, -.3, .22, '#935348'], [.3, .32, .28, '#be775f']] },
  tide: { angle: 158, bands: ['#386b84', '#84ccd0', '#529dae', '#a9d8ca'] },
  moon: { angle: 130, stops: [['#eadcc8', 0], ['#ada4be', .55], ['#62647b', 1]], spots: [[-.38, -.02, .2, '#737181'], [.38, -.5, .26, '#aba1aa'], [.1, .45, .14, '#86829a']] },
  ringed: { angle: 14, bands: ['#755f8e', '#b08ba9', '#e5b8b4', '#a28aaa'], ring: true },
  verdant: { angle: 148, bands: ['#387574', '#85b69a', '#b7c79f', '#5d9783'], spots: [[.22, .15, .22, '#cfc180']] },
  ice: { angle: 145, stops: [['#b8ccea', 0], ['#717fa8', .58], ['#485781', 1]], spots: [[.36, -.32, .22, '#a4aabe']] }
}

export function systemLayout(node, row, course) {
  const design = systems[node?.id]
  if (!design || !row) return null
  const entries = row.chapters.flatMap(({ chapter, blocks }, orbit) => blocks.map(entry => ({ ...entry, chapter, orbit })))
  const fits = row.chapters.length === design.orbits.length && entries.length === design.planets.length &&
    entries.every((entry, i) => entry.block.id === design.planets[i][0] && entry.orbit === design.planets[i][2])
  if (!fits) return null
  const planets = entries.map((entry, i) => {
    const [id, caption, orbit, angle, size, side, tag, surface] = design.planets[i]
    const [rx, ry] = design.orbits[orbit]
    const radians = angle * Math.PI / 180
    const href = course.path + lessonLink(entry.chapter, entry.block)
    return {
      number: i + 1, id, caption, objective: entry.block.objective, orbit, size, side, tag, surface, href,
      x: round(rx * Math.cos(radians)), y: round(ry * Math.sin(radians)),
      state: entry.correct ? 'correct' : entry.tried ? 'tried' : 'untried', current: href === course.resumeHref
    }
  })
  return { id: node.id, x: node.x, y: node.y, title: node.title, design, planets, chapters: row.chapters.map(({ chapter }) => chapter.title) }
}

// Distance from the sun to the outer orbit along a unit direction, so connections meet the system edge.
export function systemBoundary(layout, ux, uy) {
  const [rx, ry] = layout.design.orbits.at(-1)
  return 1 / Math.hypot(ux / rx, uy / ry)
}

export function captionPlacement(planet) {
  const ring = planet.size + 4
  return {
    left: { x: planet.x - ring - 4, y: planet.y + 4, anchor: 'end' },
    right: { x: planet.x + ring + 4, y: planet.y + 4, anchor: 'start' },
    above: { x: planet.x, y: planet.y - ring - 3, anchor: 'middle' },
    below: { x: planet.x, y: planet.y + ring + 11, anchor: 'middle' }
  }[planet.side]
}

export function numberPlacement(planet) {
  const ring = planet.size + 4, d = ring * .74 + 2
  return {
    ne: { x: planet.x + d, y: planet.y - d + 2, anchor: 'start' }, nw: { x: planet.x - d, y: planet.y - d + 2, anchor: 'end' },
    sw: { x: planet.x - d, y: planet.y + d + 6, anchor: 'end' }, e: { x: planet.x + ring + 3, y: planet.y + 4, anchor: 'start' }
  }[planet.tag]
}

// Approximate text extent in map units, used to frame the camera and check clearances.
export function captionBox(planet) {
  const { x, y, anchor } = captionPlacement(planet)
  const width = (number(planet).length + planet.caption.length + 1) * captionSize * .54
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x
  return { left, top: y - captionSize * .8, right: left + width, bottom: y + captionSize * .25 }
}

export function systemBounds(layout) {
  const boxes = layout.planets.flatMap(planet => [captionBox(planet), {
    left: planet.x - planet.size - 6, right: planet.x + planet.size + 6, top: planet.y - planet.size - 6, bottom: planet.y + planet.size + 6
  }])
  const [rx, ry] = layout.design.orbits.at(-1)
  const [tx, ty] = layout.design.title
  const titleWidth = layout.title.length * 19 * .56
  boxes.push({ left: -rx, right: rx, top: -ry, bottom: ry },
    { left: tx - titleWidth / 2, right: tx + titleWidth / 2, top: ty - 16, bottom: ty + 5 })
  return {
    left: Math.min(...boxes.map(box => box.left)), right: Math.max(...boxes.map(box => box.right)),
    top: Math.min(...boxes.map(box => box.top)), bottom: Math.max(...boxes.map(box => box.bottom))
  }
}

// A camera view that keeps the whole system and some of its neighbours in sight.
export function systemFrame(layout, { ratio, minWidth, maxWidth, margin = 46 }) {
  const box = systemBounds(layout)
  const width = Math.min(maxWidth, Math.max(minWidth, box.right - box.left + 2 * margin, (box.bottom - box.top + 2 * margin) / ratio))
  const cx = layout.x + (box.left + box.right) / 2, cy = layout.y + (box.top + box.bottom) / 2
  return { x: cx - width / 2, y: cy - width * ratio / 2, width }
}

function surfaceDefs(planet, prefix = 'orrery-') {
  const id = prefix + planet.number
  const look = surfaces[planet.surface]
  const fill = look.bands ?
    '<linearGradient id="' + id + '-fill" gradientUnits="userSpaceOnUse" x1="0" y1="' + -planet.size + '" x2="0" y2="' + round(planet.size * .3) +
      '" spreadMethod="reflect" gradientTransform="rotate(' + (look.angle - 90) + ')">' +
      look.bands.map((color, i) => '<stop offset="' + round(i / (look.bands.length - 1)) + '" stop-color="' + color + '"/>').join('') + '</linearGradient>' :
    '<linearGradient id="' + id + '-fill" gradientTransform="rotate(' + look.angle + ' .5 .5)">' +
      look.stops.map(([color, offset]) => '<stop offset="' + offset + '" stop-color="' + color + '"/>').join('') + '</linearGradient>'
  // The lit hemisphere faces the sun, so the terminator turns as planets sit around their orbits.
  const distance = Math.hypot(planet.x, planet.y) || 1
  const fx = round(.5 - .3 * planet.x / distance), fy = round(.5 - .3 * planet.y / distance)
  return fill + '<radialGradient id="' + id + '-shade" fx="' + fx + '" fy="' + fy + '" r=".62">' +
    '<stop offset="0" stop-color="#fffbe9" stop-opacity=".26"/><stop offset=".38" stop-color="#0a1120" stop-opacity="0"/>' +
    '<stop offset=".78" stop-color="#070d1a" stop-opacity=".62"/><stop offset="1" stop-color="#050a14" stop-opacity=".9"/></radialGradient>'
}

const grain = id => '<filter id="' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".45 1.6" numOctaves="3" seed="11"/>' +
  '<feColorMatrix values="0 0 0 0 0  0 0 0 0 .02  0 0 0 0 .05  0 0 0 -1.15 .9"/><feComposite in2="SourceGraphic" operator="in"/></filter>'

export function systemDefs(layout) {
  return '<radialGradient id="orrery-sun-glow"><stop offset="0" stop-color="#ffefb8" stop-opacity=".95"/>' +
    '<stop offset=".22" stop-color="#ffd38a" stop-opacity=".62"/><stop offset=".55" stop-color="#e98d55" stop-opacity=".16"/>' +
    '<stop offset="1" stop-color="#e98d55" stop-opacity="0"/></radialGradient>' +
    grain('orrery-grain') + layout.planets.map(planet => surfaceDefs(planet)).join('')
}

function planetBody(planet, prefix = 'orrery-', [x, y] = [planet.x, planet.y]) {
  const id = prefix + planet.number
  const look = surfaces[planet.surface]
  const r = planet.size
  const ring = look.ring ? (half, opacity) => '<path class="orrery-ring" d="M' + round(-r * 1.75) + ' 0a' + round(r * 1.75) + ' ' + round(r * .5) +
    ' 0 0 ' + half + ' ' + round(r * 3.5) + ' 0" transform="rotate(-22)" opacity="' + opacity + '"/>' : () => ''
  return '<g class="orrery-body" transform="translate(' + x + ' ' + y + ')">' + ring(0, .45) +
    '<circle r="' + r + '" fill="url(#' + id + '-fill)"/>' +
    (look.spots ?? []).map(([x, y, size, color]) => '<circle cx="' + round(x * r) + '" cy="' + round(y * r) + '" r="' + round(size * r) + '" fill="' + color + '"/>').join('') +
    '<circle r="' + r + '" fill="#fff" filter="url(#' + prefix + 'grain)" opacity=".5"/>' +
    '<circle class="orrery-limb" r="' + r + '" fill="url(#' + id + '-shade)"/>' + ring(1, .95) + '</g>'
}

// The verified badge sits on the diagonal opposite the planet number.
const badgeSide = { ne: [-1, 1], nw: [1, 1], sw: [1, -1], e: [-1, -1] }

function badge(planet, [x, y] = [planet.x, planet.y]) {
  if (planet.state !== 'correct') return ''
  const r = planet.size + 4
  const [sx, sy] = badgeSide[planet.tag]
  return '<g class="orrery-badge" transform="translate(' + round(x + sx * r * .72) + ' ' + round(y + sy * r * .72) + ')">' +
    '<circle r="4.2"/><path d="M-2 0l1.4 1.4 2.6-2.8"/></g>'
}

function statusRing(planet) {
  return '<circle class="orrery-status" r="' + (planet.size + 4) + '" transform="translate(' + planet.x + ' ' + planet.y + ')"/>' + badge(planet)
}

// Decorative preview inside the unit star: every visitor sees the system and its progress at a glance.
export function systemOrbits(layout) {
  const outer = layout.design.orbits.at(-1)
  return '<g class="orrery-orbits" aria-hidden="true"><circle class="orrery-sun" r="30" fill="url(#orrery-sun-glow)"/>' +
    layout.design.orbits.map(([rx, ry], i) => '<ellipse class="orrery-orbit" data-orbit="' + (i + 1) + '" rx="' + rx + '" ry="' + ry + '"/>').join('') +
    '<ellipse class="orrery-orbit-halo" rx="' + (outer[0] + 9) + '" ry="' + (outer[1] + 6) + '"/></g>'
}

export function systemPreview(layout) {
  return '<g class="orrery-planets orrery-preview" aria-hidden="true">' + layout.planets.map(planet =>
    '<g class="orrery-planet" data-state="' + planet.state + '">' + planetBody(planet) + statusRing(planet) + '</g>').join('') + '</g>'
}

// Interactive planets follow the unit star in the DOM, so keyboard order moves from the sun to its lessons.
export function systemPlanets(layout, escape, located) {
  return '<g class="orrery-planets" data-system="' + layout.id + '" transform="translate(' + layout.x + ' ' + layout.y + ')">' + layout.planets.map(planet => {
    const caption = captionPlacement(planet), tag = numberPlacement(planet)
    const status = states[planet.state] + (planet.current ? ' · Last visited' : '')
    return '<a class="orrery-planet" href="' + escape(planet.href) + '" data-planet="' + planet.number + '" data-block="' + escape(planet.id) + '" data-state="' + planet.state + '"' +
      (planet.id === located ? ' data-located' : '') +
      (planet.current ? ' aria-current="location"' : '') + ' aria-label="' +
      escape(number(planet) + ' ' + planet.caption + ' · ' + planet.objective + ' · ' + status) + '">' +
      '<circle class="orrery-hit" r="' + Math.max(16, planet.size + 8) + '" cx="' + planet.x + '" cy="' + planet.y + '"/>' + planetBody(planet) + statusRing(planet) +
      '<circle class="atlas-reticle" r="' + round(planet.size + 10) + '" cx="' + planet.x + '" cy="' + planet.y + '" pathLength="100"/>' +
      (planet.current ? '<circle class="orrery-current" r="' + (planet.size + 7.5) + '" transform="translate(' + planet.x + ' ' + planet.y + ')"/>' : '') +
      '<text class="orrery-number" x="' + round(tag.x) + '" y="' + round(tag.y) + '" text-anchor="' + tag.anchor + '">' + number(planet) + '</text>' +
      '<text class="orrery-caption" x="' + round(caption.x) + '" y="' + round(caption.y) + '" text-anchor="' + caption.anchor + '">' +
      '<tspan class="orrery-caption-number">' + number(planet) + '</tspan> ' + escape(planet.caption) + '</text></a>'
  }).join('') + '</g>'
}

// The same planet, drawn small inside a round window of sky, marks a lesson's place on the lesson and Practice pages.
// Gradient and filter ids take their own prefix so the mark never collides with a map on the same page.
export function planetMark(planet, prefix = 'locator-') {
  const extent = round(planet.size * 1.95 + 2)
  return '<svg class="planet-mark" viewBox="' + [-extent, -extent, 2 * extent, 2 * extent].join(' ') + '" focusable="false" aria-hidden="true">' +
    '<defs>' + grain(prefix + 'grain') + surfaceDefs(planet, prefix) + '</defs>' +
    '<ellipse class="planet-mark-orbit" rx="' + round(extent - 1.5) + '" ry="' + round(extent * .36) + '" transform="rotate(-14)"/>' +
    planetBody(planet, prefix, [0, 0]) + '<circle class="planet-mark-status" r="' + (planet.size + 4) + '"/>' + badge(planet, [0, 0]) + '</svg>'
}

// Lesson-map entries carry the same numbers as the planets, so the list doubles as the chart legend.
export function systemNumbers(layout) {
  return new Map(layout.planets.map(planet => [planet.href, number(planet)]))
}

// Pointing at or focusing a planet highlights its lesson-map entry, and the reverse.
export function bindSystem(root) {
  const mark = (number, on) => root.querySelectorAll('[data-planet="' + number + '"]').forEach(element => element.toggleAttribute('data-active', on))
  for (const element of root.querySelectorAll('[data-planet]')) {
    const { planet } = element.dataset
    for (const [type, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) {
      element.addEventListener(type, () => mark(planet, on))
    }
  }
}
