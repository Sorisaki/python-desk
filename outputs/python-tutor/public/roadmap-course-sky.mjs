// A course's own constellation: every lesson is a star, drawn as a tree that grows from a walnut horizon.
// The first unit is the trunk and each later unit is a limb, with later chapters forking off as twigs.
// The geometry depends only on the curriculum, never on progress, so a star keeps its place as it lights.
import { lessonLink } from './course.mjs'
import { levelName, restingToShow, skySummary } from './roadmap-stars.mjs'

export const SKY = Object.freeze({ width: 1000, height: 640, ground: 590 })

const curve = (x0, y0, cx, cy, x1, y1) => t => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1]
const round = value => Math.round(value * 10) / 10
const rad = deg => deg * Math.PI / 180

// Split a course into limbs. Several units: one limb per unit, forking by chapter.
// One unit: one limb per chapter. One chapter: groups of about a quarter of the lessons.
export function treeSegments(stars) {
  const group = (list, key) => {
    const out = []
    for (const star of list) {
      const id = key(star)
      if (out.at(-1)?.id !== id) out.push({ id, title: '', stars: [] })
      out.at(-1).stars.push(star)
    }
    return out
  }
  const units = group(stars, star => star.unit.id).map(seg => ({ ...seg, title: seg.stars[0].unit.title }))
  if (units.length > 1) return units.map(seg => ({ ...seg, twigs: group(seg.stars, star => star.chapter.id).map(twig => twig.stars) }))
  const chapters = group(stars, star => star.chapter.id).map(seg => ({ ...seg, title: seg.stars[0].chapter.title }))
  if (chapters.length > 1) return chapters.map(seg => ({ ...seg, twigs: [seg.stars] }))
  const size = Math.max(1, Math.ceil(stars.length / 4))
  const chunks = []
  for (let i = 0; i < stars.length; i += size) chunks.push(stars.slice(i, i + size))
  return chunks.map((chunk, i) => ({ id: 'part-' + i, title: '', stars: chunk, twigs: [chunk] }))
}

// Sample a curve into points with a width that tapers from `w0` to `w1`.
function limbShape(path, w0, w1, from = 0, to = 1, steps = 16) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + (to - from) * i / steps
    return [...path(t), w0 + (w1 - w0) * (i / steps) ** .8]
  })
}

const heading = (path, t) => {
  const [x0, y0] = path(Math.max(0, t - .01)), [x1, y1] = path(Math.min(1, t + .01))
  return Math.atan2(y1 - y0, x1 - x0)
}

// A walnut's crown. A short trunk splits into two or three main limbs, and each unit grows as a branch off
// one of them, lowest first, so the course reads from the lower left, up through the crown, to the right.
// A unit's later chapters fork off its branch as twigs. Every lesson sits on the wood itself, and the gold
// vein that joins lit lessons runs along the branch. The whole crown is scaled to fit the frame.
export function treeLayout(stars) {
  const { width, ground } = SKY
  const base = width / 2
  const segments = treeSegments(stars)
  const n = segments.length
  const ray = (x, y, angle, length) => [x + Math.cos(angle) * length, y + Math.sin(angle) * length]
  const bough = (x, y, angle, length, sway) => {
    const [cx, cy] = ray(x, y, angle - sway, length * .5)
    const [ex, ey] = ray(x, y, angle, length)
    return curve(x, y, cx, cy, ex, ey)
  }
  // 1. Plan the wood in unscaled coordinates.
  const plan = []
  const trunkTop = ground - 150
  const trunk = curve(base, ground + 12, base - 14, ground - 80, base + 2, trunkTop)
  plan.push({ kind: 'trunk', path: trunk, w: [48, 24] })
  const scaffolds = n <= 2 ? 1 : n <= 5 ? 2 : 3
  const groups = Array.from({ length: scaffolds }, (_, g) => segments.slice(Math.round(g * n / scaffolds), Math.round((g + 1) * n / scaffolds)))
  const spread = { 1: [0], 2: [-30, 30], 3: [-54, 0, 54] }[scaffolds]
  const up = -Math.PI / 2
  groups.forEach((group, g) => {
    const lean = rad(spread[g])
    const length = 70 + 34 * group.length
    const main = bough(base, trunkTop + 8, up + lean, length, lean * .5)
    plan.push({ kind: 'limb', path: main, w: [22 - 2 * scaffolds, 8] })
    const outward = Math.sign(spread[g]) || 1
    group.forEach((segment, i) => {
      const last = i === group.length - 1
      const at = last ? 1 : .3 + .62 * i / Math.max(1, group.length - 1)
      const [x, y] = main(at)
      // Branches alternate sides of their limb, starting on the outside; the last one carries the limb on.
      const side = last ? 0 : (i % 2 ? -1 : 1) * outward
      // Inward branches lean less, so they stay clear of the neighbouring limb.
      const angle = heading(main, at) + side * rad(scaffolds === 1 || side === outward && spread[g] ? 44 : spread[g] ? 20 : 30)
      const [first, ...forks] = segment.twigs
      const reach = 46 + 26 * first.length + (forks.length ? 30 : 0)
      const path = bough(x, y, angle, reach, side ? side * rad(-12) : rad(6) * outward)
      plan.push({ kind: 'branch', path, w: [last ? 8 : 6.5, 2], segment, first, forks, side: side || outward, reach })
    })
  })
  // 2. Twigs for later chapters.
  for (const item of plan.filter(entry => entry.forks?.length)) {
    item.mainEnd = .55
    item.twigs = item.forks.map((twig, k) => {
      const at = item.forks.length === 1 ? .8 : .62 + .34 * k / (item.forks.length - 1)
      const [x, y] = item.path(at)
      const side = (k % 2 ? -1 : 1) * item.side
      const path = bough(x, y, heading(item.path, at) + side * rad(30), 40 + 20 * twig.length, side * rad(-10))
      return { kind: 'twig', path, w: [4.5, 1.3], at, stars: twig }
    })
  }
  // 3. Scale the crown about the foot of the trunk so wood and labels fit the frame.
  const points = plan.flatMap(item => [item, ...(item.twigs ?? [])]).flatMap(item => Array.from({ length: 9 }, (_, i) => item.path(i / 8)))
  const left = Math.min(...points.map(point => point[0])), right = Math.max(...points.map(point => point[0]))
  const top = Math.min(...points.map(point => point[1]))
  const scale = Math.min(1.25, (base - 120) / Math.max(1, base - left), (width - 120 - base) / Math.max(1, right - base), (ground - 60) / Math.max(1, ground - top))
  const fit = path => t => { const [x, y] = path(t); return [base + (x - base) * scale, ground + (y - ground) * scale] }
  // 4. Place the wood and the lessons.
  const placed = new Map()
  const lines = []
  const labels = []
  const branches = []
  const along = (path, list, from, to, start) => {
    let last = start
    list.forEach((star, i) => {
      const t = list.length === 1 ? (from + to) / 2 : from + (to - from) * i / (list.length - 1)
      const [x, y] = path(t)
      placed.set(star.id, { ...star, x: round(x), y: round(y), angle: round(heading(path, t) * 180 / Math.PI), side: i % 2 ? 1 : -1 })
      if (last) lines.push([last.id, star.id, sampleBetween(last, path, t)])
      last = { id: star.id, path, t }
    })
    return last
  }
  const widths = item => item.kind === 'trunk' ? item.w : item.w.map(w => w * Math.max(.7, scale))
  for (const item of plan) {
    const path = fit(item.path)
    branches.push({ kind: item.kind, points: limbShape(path, ...widths(item)) })
    if (item.kind !== 'branch') continue
    const last = along(path, item.first, .4, item.forks.length ? item.mainEnd : .95, null)
    let tip = { at: path(1), angle: heading(path, 1) }
    for (const twig of item.twigs ?? []) {
      const twigPath = fit(twig.path)
      branches.push({ kind: 'twig', points: limbShape(twigPath, ...widths(twig), 0, 1, 10) })
      along(twigPath, twig.stars, .36, .95, { ...last, fork: twig.at })
      const end = twigPath(1)
      if (Math.abs(end[0] - base) + (ground - end[1]) * .5 > Math.abs(tip.at[0] - base) + (ground - tip.at[1]) * .5) tip = { at: end, angle: heading(twigPath, 1) }
    }
    if (item.segment.title) {
      const [x, y] = ray(...tip.at, tip.angle, 30)
      const anchor = x > base + 60 ? 'start' : x < base - 60 ? 'end' : 'middle'
      labels.push({ id: item.segment.id, x: round(x), y: round(y + (anchor === 'middle' ? -8 : 4)), anchor, text: item.segment.title })
    }
  }
  // Thinner wood is drawn first, so each branch grows out from under its parent.
  const order = ['twig', 'branch', 'limb', 'trunk']
  branches.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))
  return { stars: stars.map(star => placed.get(star.id)), lines, labels, branches }
}

// Points along the wood between two lessons. On one branch the vein follows the curve; across a fork it
// runs back to the fork and out along the twig.
function sampleBetween(start, path, t) {
  const span = (on, a, b, steps) => Array.from({ length: steps + 1 }, (_, i) => on(a + (b - a) * i / steps))
  const points = start.path === path ? span(path, start.t, t, 6) : [...span(start.path, start.t, start.fork, 3), ...span(path, 0, t, 5)]
  return points.map(point => point.map(round))
}

export function wrapWords(text, width = 22) {
  const out = ['']
  for (const word of String(text).split(/\s+/)) {
    if (out.at(-1) && (out.at(-1) + ' ' + word).length > width) out.push(word)
    else out[out.length - 1] = (out.at(-1) + ' ' + word).trim()
  }
  return out
}

// Keep labels inside the frame and apart: each label, from the top down, keeps its place if it is free,
// otherwise it moves to the nearest free height above or below.
export const labelBox = label => {
  const wide = Math.max(...label.lines.map(line => line.length)) * 6.9
  const left = label.anchor === 'start' ? label.x : label.anchor === 'end' ? label.x - wide : label.x - wide / 2
  return [left, label.y - 12, left + wide, label.y + (label.lines.length - 1) * 15 + 3]
}
export function placeLabels(labels, obstacles = []) {
  const fitted = labels.map(label => fitLabel(label)).sort((a, b) => a.y - b.y)
  const done = []
  const clash = (a, b) => !(a[2] + 6 <= b[0] || b[2] + 6 <= a[0] || a[3] + 4 <= b[1] || b[3] + 4 <= a[1])
  for (const label of fitted) {
    const home = label.y
    for (let step = 0; step < 60; step++) {
      label.y = round(home + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 8)
      const box = labelBox(label)
      if (box[1] >= 4 && box[3] <= SKY.ground - 4 && !done.some(other => clash(box, labelBox(other))) && !obstacles.some(other => clash(box, other))) break
    }
    done.push(label)
  }
  return fitted
}

export function fitLabel(label, width = SKY.width) {
  const lines = wrapWords(label.text)
  const wide = Math.max(...lines.map(line => line.length)) * 6.9
  let { x, y, anchor } = label
  if (anchor === 'start' && x + wide > width - 12) { anchor = 'end'; x = width - 12; y -= 18 }
  if (anchor === 'end' && x - wide < 12) { anchor = 'start'; x = 12; y -= 18 }
  if (anchor === 'middle') { x = Math.min(width - 12 - wide / 2, Math.max(12 + wide / 2, x)); y -= (lines.length - 1) * 15 }
  return { ...label, x: round(x), y: round(y), anchor, lines }
}

// Sky drawn above the frame, shown when the picture is taller than its shape (beside a long side panel).
const OVERHEAD = 360

// Deterministic background specks so the sky never shimmers between renders.
function specks(count, height) {
  let seed = 7
  const next = () => {
    seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t)
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
  return Array.from({ length: count }, () => '<circle cx="' + round(next() * SKY.width) + '" cy="' + round(next() * (height + OVERHEAD) - OVERHEAD) +
    '" r="' + round(.35 + next() * .8) + '" opacity="' + round(.12 + next() * .38) + '"/>').join('')
}

const lit = level => level === 'verified' || level === 'practised' || level === 'recalled'

// Visual size of each earned level: star radius, glow, ray length, and how many walnut leaves have opened.
const look = { open: [2.6, 0, 0, 0], tried: [2.4, .15, 0, 1], verified: [3, .35, 0, 2], practised: [3.5, .55, 7, 3], recalled: [4, .78, 11, 4] }
const leafTone = { tried: 0, verified: 1, practised: 2, recalled: 3 }

export function starStatus(star) {
  return levelName[star.level] + (star.resting ? ' · resting' : '')
}

const hashOf = text => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296 }

// A tapered branch outline from sampled points with widths, smoothed through the midpoints.
function branchPath(points) {
  const side = sign => points.map(([x, y, w], i) => {
    const [px, py] = points[Math.max(0, i - 1)], [nx, ny] = points[Math.min(points.length - 1, i + 1)]
    const dx = nx - px, dy = ny - py, len = Math.hypot(dx, dy) || 1
    return [round(x - dy / len * sign * w / 2), round(y + dx / len * sign * w / 2)]
  })
  const smooth = list => list.slice(1, -1).map((p, i) => 'Q' + p.join(' ') + ' ' + round((p[0] + list[i + 2][0]) / 2) + ' ' + round((p[1] + list[i + 2][1]) / 2)).join('') + 'L' + list.at(-1).join(' ')
  const left = side(1), right = side(-1).reverse()
  const tip = points.at(-1)
  return 'M' + left[0].join(' ') + smooth(left) + 'Q' + round(tip[0] + (tip[0] - points.at(-2)[0]) * .4) + ' ' + round(tip[1] + (tip[1] - points.at(-2)[1]) * .4) + ' ' +
    right[0].join(' ') + smooth(right) + 'Z'
}

// A walnut leaf: a stalk with two pairs of leaflets and a larger one at the tip, all one shade.
function walnutLeaf(angle, size, tone) {
  const blade = (at, scale, dir) => '<path d="M0 0C' + round(scale * .3) + ' ' + round(-scale * .3) + ' ' + round(scale * .78) + ' ' + round(-scale * .24) + ' ' + round(scale) +
    ' 0C' + round(scale * .78) + ' ' + round(scale * .24) + ' ' + round(scale * .3) + ' ' + round(scale * .3) + ' 0 0Z" transform="translate(' + round(at) + ' 0)rotate(' + dir + ')"/>'
  return '<g class="csky-leaf" data-tone="' + tone + '" transform="rotate(' + round(angle) + ')"><path class="csky-rachis" d="M0 0Q' + round(size * .5) + ' ' + round(size * .04) + ' ' + round(size * .92) + ' 0"/>' +
    blade(size * .4, size * .36, -52) + blade(size * .4, size * .36, 52) + blade(size * .66, size * .36, -46) + blade(size * .66, size * .36, 46) + blade(size * .9, size * .48, 0) + '</g>'
}

// Leaves open beside a lesson in pairs along the branch, leaning towards its tip. A resting star's leaves
// turn the colour of an autumn walnut, which is as far as dimming goes.
function leavesFor(star) {
  const count = look[star.level][3]
  if (!count) return ''
  const tone = star.resting && star.glow < .9 ? 'amber' : leafTone[star.level]
  const leaves = Array.from({ length: count }, (_, i) => {
    const side = (i % 2 ? -1 : 1) * star.side
    const lean = i < 2 ? 58 : 30
    const size = (i < 2 ? 25 : 19) + 4 * (count / 4) + hashOf(star.id + i) * 4
    return walnutLeaf(star.angle + side * (lean + hashOf(star.id + 'a' + i) * 14), size, tone)
  })
  return '<g transform="translate(' + star.x + ' ' + star.y + ')">' + leaves.join('') + '</g>'
}

export function courseSkySVG({ course, stars, layout, href, selected, next, escape }) {
  const { width, height, ground } = SKY
  const byId = new Map(layout.stars.map(star => [star.id, star]))
  const branches = layout.branches.map(branch => '<path class="csky-branch" data-kind="' + branch.kind + '" d="' + branchPath(branch.points) + '"/>').join('')
  // Gold veins run along the wood between lit lessons, so the constellation is the tree itself.
  const lines = layout.lines.map(([from, to, points]) => {
    const a = byId.get(from), b = byId.get(to)
    if (!lit(a.level) || !lit(b.level)) return ''
    return '<polyline class="csky-line"' + (a.resting || b.resting ? ' data-rest' : '') + ' points="' + points.map(point => point.join(',')).join(' ') + '"/>'
  }).join('')
  const leaves = layout.stars.map(leavesFor).join('')
  const starMarks = layout.stars.map(star => {
    const [r, glowBase, spikeBase] = look[star.level]
    const soft = star.resting ? star.glow : 1
    const radius = round(r * (star.resting ? .8 + .2 * soft : 1))
    const glow = round(glowBase * (star.resting ? soft * .7 : 1))
    const spike = round(spikeBase * (star.resting ? Math.max(0, soft - .5) * 1.4 : 1))
    const label = star.title + ' · ' + star.unit.title + ' · ' + starStatus(star) + (star.id === next ? ' · Next lesson' : '')
    return '<a class="csky-star" href="' + escape(href(star)) + '" data-star="' + escape(star.id) + '" data-level="' + star.level + '"' +
      (star.resting ? ' data-rest' : '') + (star.id === next ? ' data-next' : '') + (star.id === selected ? ' aria-current="location"' : '') +
      ' aria-label="' + escape(label) + '" transform="translate(' + star.x + ' ' + star.y + ')">' +
      '<circle class="csky-hit" r="12"/>' +
      (glow ? '<circle class="csky-glow" r="' + round(radius * 6) + '" opacity="' + glow + '"/>' : '') +
      (spike > 0 ? '<path class="csky-spike" d="M-' + spike + ' 0H' + spike + 'M0 -' + spike + 'V' + spike + '"/>' : '') +
      '<circle class="csky-core" r="' + radius + '"/>' +
      (star.id === next ? '<circle class="csky-next" r="9"/>' : '') +
      '<circle class="csky-ring" r="11"/></a>'
  }).join('')
  const segmentState = id => {
    const members = layout.stars.filter(star => star.unit.id === id || star.chapter.id === id)
    return !members.length ? 'off' : members.every(star => lit(star.level)) ? 'lit' : members.some(star => star.level !== 'open') ? 'started' : 'off'
  }
  const labels = placeLabels(layout.labels, layout.stars.map(star => [star.x - 9, star.y - 9, star.x + 9, star.y + 9])).map(label => '<text class="csky-label" data-state="' + segmentState(label.id) + '" x="' + label.x + '" y="' + label.y +
    '" text-anchor="' + label.anchor + '">' + label.lines.map((line, i) => '<tspan x="' + label.x + '" dy="' + (i ? 15 : 0) + '">' + escape(line) + '</tspan>').join('') + '</text>').join('')
  const horizon = 'M0 ' + (ground + 8) + ' C 220 ' + (ground - 6) + ', 380 ' + (ground - 4) + ', 500 ' + (ground - 2) + ' S 800 ' + (ground - 10) + ', ' + width + ' ' + (ground + 4)
  // Roots spread just under the horizon, tapering like the branches.
  const roots = [[-1, 120, 18], [1, 140, 14], [-1, 60, 30], [1, 70, 30]].map(([dir, reach, drop]) =>
    '<path class="csky-root" d="' + branchPath(limbShape(curve(width / 2 + dir * 12, ground + 4, width / 2 + dir * reach * .45, ground + 6, width / 2 + dir * reach, ground + drop), 12, 1.2, 0, 1, 8)) + '"/>').join('')
  return '<svg class="csky-svg" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="xMidYMax meet" role="group" aria-label="' + escape(course + ' constellation tree') + '">' +
    '<defs><radialGradient id="csky-glow"><stop offset="0" stop-color="#ffe9c4" stop-opacity=".95"/><stop offset=".35" stop-color="#f3c996" stop-opacity=".35"/>' +
    '<stop offset="1" stop-color="#f3c996" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="csky-nebula" cx=".5" cy=".46" r=".6"><stop offset="0" stop-color="#26385a" stop-opacity=".5"/><stop offset=".65" stop-color="#143433" stop-opacity=".14"/><stop offset="1" stop-color="#0d1620" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="csky-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2619"/><stop offset="1" stop-color="#1c130d"/></linearGradient>' +
    '<linearGradient id="csky-bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2619"/><stop offset=".45" stop-color="#6a4630"/><stop offset=".6" stop-color="#7a5338"/><stop offset="1" stop-color="#3a2619"/></linearGradient></defs>' +
    '<g class="csky-backdrop" aria-hidden="true"><rect class="csky-night" y="-' + OVERHEAD + '" width="' + width + '" height="' + (height + OVERHEAD) + '"/><rect width="' + width + '" height="' + height + '" fill="url(#csky-nebula)"/>' +
    '<g class="csky-specks">' + specks(170, ground - 20) + '</g>' +
    '<path class="csky-ground" d="' + horizon + ' V ' + height + ' H 0 Z"/><path class="csky-horizon" d="' + horizon + '"/>' +
    '<g class="csky-roots">' + roots + '</g></g>' +
    '<g class="csky-tree" aria-hidden="true">' + branches + '</g>' +
    '<g class="csky-lines" aria-hidden="true">' + lines + '</g>' +
    '<g class="csky-leaves" aria-hidden="true">' + leaves + '</g>' +
    '<g class="csky-labels" aria-hidden="true">' + labels + '</g>' + starMarks + '</svg>'
}

// The page around the picture: course switcher, picture, a key, the selected star and the same stars as a list.
export function courseSkyPage({ view, stars, courses, selectedId, practiceHref, escape }) {
  const { id, title, path, next } = view
  const layout = treeLayout(stars)
  const nextId = next?.checkpoint ? stars.find(star => star.block.checkpoint === next.checkpoint)?.id : undefined
  const selected = stars.find(star => star.id === selectedId) ?? stars.find(star => star.id === nextId) ?? stars.find(star => star.level === 'open') ?? stars.at(-1)
  const href = star => '#roadmap/sky/' + id + '/' + star.id
  const lessonHref = star => path + lessonLink(star.chapter, star.block)
  const link = (target, text, css = '') => '<a' + (css ? ' class="' + css + '"' : '') + ' href="' + escape(target) + '">' + escape(text) + '</a>'
  const summary = skySummary(stars)
  const resting = restingToShow(stars)
  const weeks = star => Math.max(1, Math.round((Date.now() - star.last) / (7 * 864e5)))
  const chips = '<nav class="csky-courses" aria-label="Course constellations">' + courses.map(course =>
    '<a href="#roadmap/sky/' + escape(course.id) + '"' + (course.id === id ? ' aria-current="page"' : '') + '>' + escape(course.title) + '</a>').join('') +
    '<a class="csky-whole" href="#roadmap/map/' + escape(id) + '">Whole sky</a></nav>'
  let inspector = ''
  if (selected) {
    const practice = practiceHref(selected)
    const describe = {
      open: 'Not started yet. Study the lesson and answer its checkpoint to kindle this star.',
      tried: 'You’ve tried the checkpoint. Answer it correctly to light this star.',
      verified: 'Verified correct. ' + (practice ? 'An independent Practice pass makes it shine.' : 'This star stays lit.'),
      practised: 'Shining from independent Practice. Recalling it again on a later day adds long rays.',
      recalled: 'Recalled after a break, so it shines its brightest.'
    }[selected.level]
    const rest = selected.resting ? '<p class="csky-rest-note">You last practised this about ' + weeks(selected) + ' week' + (weeks(selected) === 1 ? '' : 's') +
      ' ago, so it has dimmed a little. It only dims so far and never goes out. One review, whenever you like, brings it back and makes the next rest longer.' +
      (practice ? '' : ' Its next fresh check will appear in Practice when the review schedule offers it.') + '</p>' : ''
    const primary = next && selected.id !== nextId ? link(view.nextHref, 'Continue learning', 'button primary') :
      link(lessonHref(selected), selected.level === 'open' ? 'Study this lesson' : 'Open lesson', 'button primary')
    const secondary = [selected.id === nextId || !next ? '' : link(lessonHref(selected), 'Open lesson', 'csky-quiet'),
      practice && (selected.resting || selected.level === 'verified') ? link(practice, selected.resting ? 'Refresh this star' : 'Practise this lesson', 'csky-quiet') : '']
      .filter(Boolean).join('')
    inspector = '<aside class="atlas-inspector csky-inspector" aria-labelledby="csky-selected"><p class="atlas-kicker">' + escape(selected.unit.title + ' · ' + selected.chapter.title) + '</p>' +
      '<h2 id="csky-selected" tabindex="-1">' + escape(selected.title) + '</h2><p class="atlas-status" data-level="' + selected.level + '">' + escape(starStatus(selected)) +
      (selected.id === nextId ? ' · Next lesson' : '') + '</p>' + (selected.resting ? '' : '<p>' + escape(describe) + '</p>') + rest +
      '<div class="atlas-panel-actions">' + primary + secondary + '</div>' +
      (next && selected.id !== nextId ? '<p class="csky-next-line"><strong>Next new star:</strong> ' + escape(next.title) + '</p>' : '') +
      '</aside>'
  }
  const shown = [['open', 'Not started'], ['tried', 'Tried'], ['verified', 'Verified'], ['practised', 'Practised'], ['recalled', 'Recalled']]
  if (summary.resting) shown.push(['rest', 'Resting'])
  const key = '<ul class="csky-key" role="list" aria-label="Key">' + shown.map(([level, name]) =>
    '<li data-level="' + level + '"><i aria-hidden="true"></i>' + name + '</li>').join('') + '</ul>'
  const restingList = resting.length ? '<section class="csky-resting" aria-labelledby="csky-resting-title"><h3 id="csky-resting-title">When you have a spare minute</h3>' +
    '<ul role="list">' + resting.map(star => '<li>' + link(href(star), star.title) + '</li>').join('') + '</ul>' +
    '<p>Optional. New lessons come first, and a resting star never goes out.</p></section>' : ''
  const list = '<details class="csky-list"><summary>All ' + stars.length + ' stars as a list</summary>' +
    [...new Map(stars.map(star => [star.unit.id, star.unit])).values()].map(unit => '<section><h3>' + escape(unit.title) + '</h3><ul role="list">' +
      stars.filter(star => star.unit.id === unit.id).map(star => '<li data-level="' + star.level + '"' + (star.resting ? ' data-rest' : '') + '>' +
        link(href(star), star.title) + '<em>' + escape(starStatus(star)) + (star.id === nextId ? ' · Next lesson' : '') + '</em></li>').join('') + '</ul></section>').join('') + '</details>'
  return '<header class="page-head atlas-heading csky-heading"><div><p class="atlas-kicker">Your sky · ' + escape(title) + '</p>' +
    '<h1 id="roadmap-course-title" tabindex="-1">Knowledge constellation</h1>' +
    '<p>Each lesson is a star on your course’s walnut tree. Learn it and it lights. Practise it and leaves open around it.</p></div>' +
    '<p class="csky-count"><b>' + summary.lit + '</b> of ' + summary.total + ' stars lit</p></header>' +
    '<div class="atlas-shell csky-shell"><div class="atlas-toolbar csky-toolbar">' + chips + '</div><div class="atlas-grid csky-grid"><div class="csky-landscape">' +
    '<div class="csky-chart">' + courseSkySVG({ course: title, stars, layout, href, selected: selected?.id, next: nextId, escape }) + '</div>' + key + '</div>' +
    '<div class="csky-side">' + inspector + restingList + '</div></div>' + list + '</div>'
}
