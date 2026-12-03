// A course's own constellation: every lesson is a star, drawn as a tree that grows from a walnut horizon.
// The first unit is the trunk and each later unit is a limb, with later chapters forking off as twigs.
// The geometry depends only on the curriculum, never on progress, so a star keeps its place as it lights.
import { lessonLink } from './course.mjs'
import { levelName, restingToShow, skySummary } from './roadmap-stars.mjs'

export const SKY = Object.freeze({ width: 1000, height: 680, ground: 626 })

const curve = (x0, y0, cx, cy, x1, y1) => t => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1]
const round = value => Math.round(value * 10) / 10

// Split a course into the trunk and limbs. Several units: one segment per unit, twigs by chapter.
// One unit: one segment per chapter. One chapter: groups of about three lessons.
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
function limbShape(path, w0, w1, from = 0, to = 1, steps = 14) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + (to - from) * i / steps
    return [...path(t), w0 + (w1 - w0) * i / steps]
  })
}

// Where a lesson sits: just off its branch on a short stem, alternating sides, so leaves can gather round it.
function offBranch(path, t, side, reach) {
  const [x, y] = path(t)
  const [x2, y2] = path(Math.min(1, t + .02))
  const dx = x2 - x, dy = y2 - y, len = Math.hypot(dx, dy) || 1
  return { from: [x, y], at: [x - dy / len * side * reach, y + dx / len * side * reach] }
}

export function treeLayout(stars) {
  const { width, ground } = SKY
  const base = width / 2
  const segments = treeSegments(stars)
  const placed = new Map()
  const lines = []
  const labels = []
  const branches = []
  const stems = []
  const put = (star, spot) => {
    placed.set(star.id, { ...star, x: round(spot.at[0]), y: round(spot.at[1]) })
    stems.push([spot.from.map(round), spot.at.map(round)])
  }
  // Trunk: rises from the walnut ground, a little crooked, thick at the base.
  const trunkStars = segments[0].stars
  const tall = Math.min(240, 80 + 22 * trunkStars.length)
  const trunk = curve(base, ground + 10, base - 30, ground - tall * .5, base - 4, ground - tall)
  branches.push({ kind: 'trunk', points: limbShape(trunk, 34, 13) })
  trunkStars.forEach((star, i) => put(star, offBranch(trunk, .14 + .8 * (i + .5) / trunkStars.length, i % 2 ? 1 : -1, 30)))
  for (let i = 1; i < trunkStars.length; i++) lines.push([trunkStars[i - 1].id, trunkStars[i].id])
  if (segments[0].title) labels.push({ id: segments[0].id, x: base + 44, y: ground - 24, anchor: 'start', text: segments[0].title })
  // Limbs leave the trunk at rising heights, alternating sides: low limbs reach wide and flat like a walnut's
  // broad crown, higher ones are shorter and climb, and the last is the leader growing straight up.
  const limbs = segments.slice(1)
  const top = trunk(1)
  let previousBase = trunkStars.at(-1).id
  limbs.forEach((segment, j) => {
    const m = limbs.length
    const f = m > 1 ? j / (m - 1) : 1
    const side = j === m - 1 ? 0 : j % 2 ? 1 : -1
    const span = Math.max(80, top[1] - 110)
    const climb = Math.min(230, span, 34 * m)
    const sx = base - 4 + (j % 2 ? 4 : -4) * (1 - f), sy = top[1] + 30 - f * climb
    const reach = side ? 340 - f * 170 : 0
    const ex = sx + side * reach, ey = side ? sy - 70 - f * 30 : Math.max(64, sy - 60 - 26 * segment.stars.length)
    const limb = curve(sx, sy, sx + side * reach * .5, side ? sy - 4 : (sy + ey) / 2, ex, ey)
    branches.push({ kind: 'limb', points: limbShape(limb, 15 - 6 * f, 2.2) })
    // The trunk continues up between limbs as the leader.
    const below = j ? top[1] + 30 - (j - 1) / (m - 1) * climb : top[1] + 6
    if (below > sy + 1) branches.push({ kind: 'leader', points: limbShape(curve(base - 4, below, base - 3, (below + sy) / 2, sx, sy), 13 - 6 * f, 12 - 6 * f, 0, 1, 4) })
    const [main, ...twigs] = segment.twigs
    const mainEnd = twigs.length ? .6 : .96
    main.forEach((star, i) => put(star, offBranch(limb, .14 + (mainEnd - .14) * (i + .5) / main.length, i % 2 ? 1 : -1, 17)))
    lines.push([previousBase, main[0].id])
    for (let i = 1; i < main.length; i++) lines.push([main[i - 1].id, main[i].id])
    const [fx, fy] = limb(mainEnd)
    const [tx, ty] = limb(1)
    twigs.forEach((twig, k) => {
      const up = k % 2 === 1
      const lift = 1 + Math.floor(k / 2) * .5
      const gx = up ? fx + (side || 1) * 34 * lift : tx + (side ? 0 : 24 * k), gy = up ? fy - 100 * lift : ty - 22 * Math.floor(k / 2)
      const twigPath = curve(fx, fy, (fx + gx) / 2 + (up ? (side || 1) * -10 : 0), (fy + gy) / 2 + (up ? 0 : -14), gx, gy)
      branches.push({ kind: 'twig', points: limbShape(twigPath, 4.5 - 1.5 * f, 1.2, 0, 1, 8) })
      twig.forEach((star, i) => put(star, offBranch(twigPath, .25 + .7 * (i + .5) / twig.length, i % 2 ? -1 : 1, 14)))
      lines.push([main.at(-1).id, twig[0].id])
      for (let i = 1; i < twig.length; i++) lines.push([twig[i - 1].id, twig[i].id])
    })
    previousBase = main[0].id
    if (segment.title) {
      const tips = segment.stars.map(star => placed.get(star.id))
      const tip = tips.reduce((a, s) => side ? (side * s.x > side * a.x ? s : a) : (s.y < a.y ? s : a))
      labels.push({ id: segment.id, x: side ? tip.x + side * 22 : tip.x, y: side ? tip.y + 4 : tip.y - 24,
        anchor: side > 0 ? 'start' : side < 0 ? 'end' : 'middle', text: segment.title })
    }
  })
  return { stars: stars.map(star => placed.get(star.id)), lines, labels, branches, stems }
}

export function wrapWords(text, width = 22) {
  const out = ['']
  for (const word of String(text).split(/\s+/)) {
    if (out.at(-1) && (out.at(-1) + ' ' + word).length > width) out.push(word)
    else out[out.length - 1] = (out.at(-1) + ' ' + word).trim()
  }
  return out
}

// Keep labels inside the frame: a label that would run off one side turns to face inward, above its tip.
// Labels on the same side never overlap: each is pushed down below the one above it.
export function placeLabels(labels) {
  const fitted = labels.map(label => fitLabel(label))
  for (const anchor of ['start', 'end', 'middle']) {
    let bottom = -Infinity
    for (const label of fitted.filter(item => item.anchor === anchor).sort((a, b) => a.y - b.y)) {
      if (label.y - 12 < bottom + 8) label.y = round(bottom + 22)
      bottom = label.y + (label.lines.length - 1) * 15 + 3
    }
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

// Deterministic background specks so the sky never shimmers between renders.
function specks(count, height) {
  let seed = 7
  const next = () => {
    seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t)
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
  return Array.from({ length: count }, () => '<circle cx="' + round(next() * SKY.width) + '" cy="' + round(next() * height) +
    '" r="' + round(.35 + next() * .8) + '" opacity="' + round(.12 + next() * .38) + '"/>').join('')
}

const lit = level => level === 'verified' || level === 'practised' || level === 'recalled'

// Visual size of each earned level: star radius, glow, ray length, and how many walnut leaves have opened.
const look = { open: [1.6, 0, 0, 0], tried: [2.2, .2, 0, 2], verified: [2.8, .4, 0, 3], practised: [3.4, .6, 8, 4], recalled: [4, .82, 13, 5] }

export function starStatus(star) {
  return levelName[star.level] + (star.resting ? ' · resting' : '')
}

const hashOf = text => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296 }

// A tapered branch outline from sampled points with widths.
function branchPath(points) {
  const side = sign => points.map(([x, y, w], i) => {
    const [px, py] = points[Math.max(0, i - 1)], [nx, ny] = points[Math.min(points.length - 1, i + 1)]
    const dx = nx - px, dy = ny - py, len = Math.hypot(dx, dy) || 1
    return [round(x - dy / len * sign * w / 2), round(y + dx / len * sign * w / 2)]
  })
  const left = side(1), right = side(-1).reverse()
  return 'M' + left.map(p => p.join(' ')).join('L') + 'L' + right.map(p => p.join(' ')).join('L') + 'Z'
}

// A walnut leaf: a short stalk with paired leaflets and one at the tip. Leaflets warm to amber as a star rests.
const LEAF_TONES = 4
function walnutLeaf(seed, angle, size, amber) {
  const leaflets = []
  const pairs = 2
  for (let i = 0; i <= pairs; i++) {
    const at = size * (.35 + .6 * i / pairs)
    const scale = size * (i === pairs ? .5 : .4)
    const tone = Math.floor(hashOf(seed + i) * LEAF_TONES)
    const warm = hashOf(seed + 'w' + i) < amber
    const blade = (dir, extra) => '<path class="csky-leaflet" data-tone="' + (warm ? 'amber' : tone) + '" d="M0 0 C ' + round(scale * .3) + ' ' + round(-scale * .28) + ', ' +
      round(scale * .75) + ' ' + round(-scale * .26) + ', ' + round(scale) + ' 0 C ' + round(scale * .75) + ' ' + round(scale * .26) + ', ' + round(scale * .3) + ' ' +
      round(scale * .28) + ', 0 0Z" transform="translate(' + round(at) + ' 0) rotate(' + dir + ')' + extra + '"/>'
    leaflets.push(i === pairs ? blade(0, '') : blade(-58, '') + blade(58, ''))
  }
  return '<g transform="rotate(' + round(angle) + ')"><path class="csky-rachis" d="M0 0H' + round(size * .95) + '"/>' + leaflets.join('') + '</g>'
}

export function courseSkySVG({ course, stars, layout, href, selected, next, escape }) {
  const { width, height, ground } = SKY
  const byId = new Map(layout.stars.map(star => [star.id, star]))
  const branches = layout.branches.map(branch => '<path class="csky-branch" data-kind="' + branch.kind + '" d="' + branchPath(branch.points) + '"/>').join('')
  const stems = layout.stems.map(([[x1, y1], [x2, y2]]) => '<path class="csky-stem" d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '"/>').join('')
  // Constellation threads join lit stars, drawn over the tree so the two read as one picture.
  const lines = layout.lines.map(([from, to]) => {
    const a = byId.get(from), b = byId.get(to)
    if (!lit(a.level) || !lit(b.level)) return ''
    return '<line class="csky-line"' + (a.resting || b.resting ? ' data-rest' : '') + ' x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/>'
  }).join('')
  const leaves = layout.stars.map(star => {
    const count = look[star.level][3]
    if (!count) return '<circle class="csky-bud" cx="' + star.x + '" cy="' + star.y + '" r="2.6"/>'
    const amber = star.resting ? Math.min(.7, (1 - star.glow) / .4 * .7) : 0
    const turn = hashOf(star.id) * 360
    return '<g transform="translate(' + star.x + ' ' + star.y + ')">' + Array.from({ length: count }, (_, i) =>
      walnutLeaf(star.id + i, turn + i * (360 / count) + hashOf(star.id + 'a' + i) * 30, 17 + 2 * count + hashOf(star.id + 's' + i) * 5, amber)).join('') + '</g>'
  }).join('')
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
      (star.resting ? '<circle class="csky-rest" r="' + round(radius + 5) + '"/>' : '') +
      (star.id === next ? '<circle class="csky-next" r="9"/><circle class="csky-next csky-next-outer" r="14"/>' : '') +
      '<circle class="csky-ring" r="11"/></a>'
  }).join('')
  const segmentState = id => {
    const members = layout.stars.filter(star => star.unit.id === id || star.chapter.id === id)
    return !members.length ? 'off' : members.every(star => lit(star.level)) ? 'lit' : members.some(star => star.level !== 'open') ? 'started' : 'off'
  }
  const labels = placeLabels(layout.labels).map(label => '<text class="csky-label" data-state="' + segmentState(label.id) + '" x="' + label.x + '" y="' + label.y +
    '" text-anchor="' + label.anchor + '">' + label.lines.map((line, i) => '<tspan x="' + label.x + '" dy="' + (i ? 15 : 0) + '">' + escape(line) + '</tspan>').join('') + '</text>').join('')
  const nextStar = byId.get(next)
  const nextTag = nextStar ? '<text class="csky-next-tag" x="' + (nextStar.x + 16) + '" y="' + (nextStar.y + 4) + '" aria-hidden="true">Next</text>' : ''
  const grain = Array.from({ length: 6 }, (_, i) => '<path d="M0 ' + (ground + 14 + i * 8) + ' Q 500 ' + (ground + 6 + i * 9 + (i % 2 ? 6 : -4)) + ' ' + width + ' ' + (ground + 12 + i * 8) + '"/>').join('')
  const horizon = 'M0 ' + ground + ' C 180 ' + (ground - 18) + ', 330 ' + (ground - 6) + ', 500 ' + (ground - 10) + ' S 820 ' + (ground - 26) + ', ' + width + ' ' + (ground - 8)
  // Grass along the horizon, a few blades at a time.
  const grass = Array.from({ length: 70 }, (_, i) => {
    const x = round(6 + i * (width - 12) / 69 + (hashOf('g' + i) - .5) * 8)
    const y = round(ground - 12 * Math.sin(x / width * Math.PI) * .9 - (x > 500 ? (x - 500) / 500 * 10 : 0) + 2)
    const h = round(4 + hashOf('h' + i) * 7)
    return '<path d="M' + x + ' ' + y + 'q' + round(hashOf('b' + i) * 4 - 2) + ' -' + h / 2 + ' ' + round(hashOf('c' + i) * 6 - 3) + ' -' + h + '"/>'
  }).join('')
  const roots = [-1, 1, -.5, .5].map((dir, i) => '<path d="M' + (width / 2 + dir * 6) + ' ' + (ground + 2) + ' q ' + round(dir * 22) + ' ' + (6 + i * 2) + ' ' + round(dir * (46 + i * 8)) + ' ' + (14 + i * 3) + '"/>').join('')
  return '<svg class="csky-svg" viewBox="0 0 ' + width + ' ' + height + '" role="group" aria-label="' + escape(course + ' constellation tree') + '">' +
    '<defs><radialGradient id="csky-glow"><stop offset="0" stop-color="#ffe9c4" stop-opacity=".95"/><stop offset=".35" stop-color="#f3c996" stop-opacity=".35"/>' +
    '<stop offset="1" stop-color="#f3c996" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="csky-nebula" cx=".5" cy=".4" r=".62"><stop offset="0" stop-color="#2c3c5c" stop-opacity=".55"/><stop offset=".6" stop-color="#173a3a" stop-opacity=".18"/><stop offset="1" stop-color="#0d1620" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="csky-moon" cx=".82" cy=".1" r=".5"><stop offset="0" stop-color="#e9efe0" stop-opacity=".16"/><stop offset="1" stop-color="#e9efe0" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="csky-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2f20"/><stop offset=".25" stop-color="#33221a"/><stop offset="1" stop-color="#1f140d"/></linearGradient>' +
    '<linearGradient id="csky-bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1b12"/><stop offset=".35" stop-color="#5a3a27"/><stop offset=".55" stop-color="#7a5236"/><stop offset="1" stop-color="#2a1b12"/></linearGradient>' +
    '<linearGradient id="csky-grain" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5236" stop-opacity="0"/><stop offset=".5" stop-color="#b5875e" stop-opacity=".35"/>' +
    '<stop offset="1" stop-color="#7a5236" stop-opacity="0"/></linearGradient></defs>' +
    '<g class="csky-backdrop" aria-hidden="true"><rect class="csky-night" width="' + width + '" height="' + height + '"/><rect width="' + width + '" height="' + height + '" fill="url(#csky-nebula)"/>' +
    '<rect width="' + width + '" height="' + height + '" fill="url(#csky-moon)"/><g class="csky-specks">' + specks(170, ground - 10) + '</g>' +
    '<path class="csky-ground" d="' + horizon + ' V ' + height + ' H 0 Z"/><path class="csky-horizon" d="' + horizon + '"/><g class="csky-grain">' + grain + '</g>' +
    '<g class="csky-roots">' + roots + '</g><g class="csky-grass">' + grass + '</g></g>' +
    '<g class="csky-tree" aria-hidden="true">' + branches + stems + '</g>' +
    '<g class="csky-leaves" aria-hidden="true">' + leaves + '</g>' +
    '<g class="csky-lines" aria-hidden="true">' + lines + '</g><g class="csky-labels" aria-hidden="true">' + labels + '</g>' + starMarks + nextTag + '</svg>'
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
  const key = '<ul class="csky-key" role="list">' + [['open', 'Not started'], ['tried', 'Tried'], ['verified', 'Verified'], ['practised', 'Practised'],
    ['recalled', 'Recalled after a break'], ['rest', 'Resting (an optional review)']].map(([level, name]) =>
    '<li data-level="' + level + '"><i aria-hidden="true"></i>' + name + '</li>').join('') + '</ul>'
  const list = '<details class="csky-list"><summary>All ' + stars.length + ' stars as a list</summary>' +
    [...new Map(stars.map(star => [star.unit.id, star.unit])).values()].map(unit => '<section><h3>' + escape(unit.title) + '</h3><ul role="list">' +
      stars.filter(star => star.unit.id === unit.id).map(star => '<li data-level="' + star.level + '"' + (star.resting ? ' data-rest' : '') + '>' +
        link(href(star), star.title) + '<em>' + escape(starStatus(star)) + (star.id === nextId ? ' · Next lesson' : '') + '</em></li>').join('') + '</ul></section>').join('') + '</details>'
  return '<header class="page-head atlas-heading csky-heading"><div><p class="atlas-kicker">Your sky · ' + escape(title) + '</p>' +
    '<h1 id="roadmap-course-title" tabindex="-1">Knowledge constellation</h1>' +
    '<p>Every lesson is a star. Learn it and it lights; practise it and it shines. Over time your course grows into a tree of stars.</p></div>' +
    '<p class="csky-count"><b>' + summary.lit + '</b> of ' + summary.total + ' stars lit</p></header>' +
    '<div class="atlas-shell csky-shell"><div class="atlas-toolbar csky-toolbar">' + chips + '</div><div class="atlas-grid csky-grid"><div class="csky-landscape">' +
    '<div class="csky-chart">' + courseSkySVG({ course: title, stars, layout, href, selected: selected?.id, next: nextId, escape }) + '</div>' + key + '<p class="csky-tally">' + summary.lit + ' of ' + summary.total + ' stars lit' +
    (resting.length ? '. Resting, when you have time: ' + resting.map(star => link(href(star), star.title)).join(', ') + '. New stars come first.' : '.') + '</p></div>' +
    inspector + '</div>' + list + '</div>'
}
