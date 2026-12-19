// A course's own constellation: every lesson is a star, drawn as a nocturnal walnut tree on a moonlit hill.
// The trunk carries the scaffolds and each unit (or chapter) grows as a branch with twigs for later chapters.
// Geometry depends strictly on the curriculum, never on progress, so every star keeps its place as it lights.
import { lessonLink } from './course.mjs'
import { restingToShow, skySummary } from './roadmap-stars.mjs'
import {
  canopyFoliage,
  celestialBackdrop,
  goldenVeins,
  hashOf,
  round,
  sculptedWood,
  starGlyph,
  starStatus,
  starlightMotes,
  tooltipLayer,
  treeDefs
} from './roadmap-tree-art.mjs'

export const SKY = Object.freeze({ width: 1000, height: 640, ground: 590 })
export { starStatus }

const curve = (x0, y0, cx, cy, x1, y1) => t => [
  (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1,
  (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1
]
const cubic = (x0, y0, c1x, c1y, c2x, c2y, x1, y1) => t => {
  const u = 1 - t
  return [
    u ** 3 * x0 + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t ** 3 * x1,
    u ** 3 * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t ** 3 * y1
  ]
}
const rad = deg => deg * Math.PI / 180
const lit = level => level === 'verified' || level === 'practised' || level === 'recalled'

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

// Sample a curve into points with a width that tapers from `w0` to `w1` (plus optional root flare).
function limbShape(path, w0, w1, from = 0, to = 1, steps = 16, widthFn = null) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const frac = i / steps
    const t = from + (to - from) * frac
    const w = widthFn ? widthFn(frac) : w0 + (w1 - w0) * frac ** .8
    return [...path(t), round(w)]
  })
}

const heading = (path, t) => {
  const [x0, y0] = path(Math.max(0, t - .01)), [x1, y1] = path(Math.min(1, t + .01))
  return Math.atan2(y1 - y0, x1 - x0)
}

// Build wavy longitudinal bark fissure paths along a sampled curve.
function sampleBarkLines(points, lanes, seedKey, { segmentId = '', fromFrac = .08, toFrac = .92 } = {}) {
  const out = []
  const last = points.length - 1
  const iStart = Math.max(1, Math.floor(last * fromFrac))
  const iEnd = Math.min(last - 1, Math.ceil(last * toFrac))
  if (iEnd - iStart < 3) return out
  lanes.forEach((lane, li) => {
    const pts = []
    for (let i = iStart; i <= iEnd; i++) {
      const [x, y, w] = points[i]
      const [px, py] = points[i - 1], [nx, ny] = points[i + 1]
      const dx = nx - px, dy = ny - py, len = Math.hypot(dx, dy) || 1
      const wobble = Math.sin(i * 1.15 + hashOf(seedKey + li) * 6.2) * .06
      const offset = (lane + wobble) * w
      pts.push([round(x - dy / len * offset), round(y + dx / len * offset)])
    }
    const d = 'M' + pts[0].join(' ') + pts.slice(1).map((p, k) => {
      if (k === pts.length - 2) return 'L' + p.join(' ')
      const mid = [round((p[0] + pts[k + 1][0]) / 2), round((p[1] + pts[k + 1][1]) / 2)]
      return 'Q' + p.join(' ') + ' ' + mid.join(' ')
    }).join('')
    out.push({ d, ridge: li % 2 === 1, segmentId })
  })
  return out
}

// A walnut's crown. A gnarled S-curved trunk with flared surface roots splits into scaffold limbs,
// each carrying unit branches and chapter twigs. Every lesson sits directly on the wood, while
// decorative fine shoots and engraved bark complete the nocturnal walnut silhouette.
export function treeLayout(stars) {
  const { width, ground } = SKY
  const base = width / 2
  const segments = treeSegments(stars)
  const n = segments.length
  const ray = (x, y, angle, length) => [x + Math.cos(angle) * length, y + Math.sin(angle) * length]
  const bough = (x, y, angle, length, sway) => {
    const [cx, cy] = ray(x, y, angle - sway, length * .52)
    const [ex, ey] = ray(x, y, angle, length)
    return curve(x, y, cx, cy, ex, ey)
  }

  // 1. Plan the wood in unscaled coordinates.
  const plan = []
  const trunkTop = ground - 160
  const trunk = cubic(base, ground + 14, base - 20, ground - 48, base + 14, ground - 112, base + 2, trunkTop)
  const trunkWidth = u => 35 - 12 * u ** .85 + 31 * (1 - u) ** 3.2
  plan.push({ kind: 'trunk', path: trunk, w: [66, 23], widthFn: trunkWidth })

  const scaffolds = n <= 2 ? 1 : n <= 5 ? 2 : 3
  const groups = Array.from({ length: scaffolds }, (_, g) =>
    segments.slice(Math.round(g * n / scaffolds), Math.round((g + 1) * n / scaffolds))
  )
  const spread = { 1: [0], 2: [-33, 33], 3: [-49, 0, 49] }[scaffolds]
  const up = -Math.PI / 2

  groups.forEach((group, g) => {
    const lean = rad(spread[g])
    const length = 82 + 34 * group.length + (n <= 4 ? 22 : 0)
    const main = bough(base + 1, trunkTop + 10, up + lean, length, lean * .48)
    const mainItem = { kind: 'limb', path: main, w: [23 - 2 * scaffolds, 8.5], scaffold: g }
    plan.push(mainItem)
    const outward = Math.sign(spread[g]) || 1
    group.forEach((segment, i) => {
      const last = i === group.length - 1
      const at = last ? 1 : .32 + .6 * i / Math.max(1, group.length - 1)
      const [x, y] = main(at)
      const side = last ? 0 : (i % 2 ? -1 : 1) * outward
      const angle = heading(main, at) + side * rad(scaffolds === 1 || side === outward && spread[g] ? 43 : spread[g] ? 21 : 30)
      const [first, ...forks] = segment.twigs
      // Keep small courses graceful while still respecting dense courses
      const reach = Math.max(88, 46 + 26 * first.length + (forks.length ? 30 : 0))
      const path = bough(x, y, angle, reach, side ? side * rad(-14) : rad(7) * outward)
      plan.push({
        kind: 'branch', path, w: [last ? 9.5 : 7.5, 2.2],
        segment, first, forks, side: side || outward, reach,
        parent: mainItem, parentAt: at, scaffold: g
      })
    })
  })

  // 2. Twigs for later chapters, plus decorative natural shoots for every branch/twig.
  for (const item of plan.filter(entry => entry.kind === 'branch')) {
    if (item.forks?.length) {
      item.mainEnd = .56
      item.twigs = item.forks.map((twig, k) => {
        const at = item.forks.length === 1 ? .78 : .6 + .35 * k / (item.forks.length - 1)
        const [x, y] = item.path(at)
        const side = (k % 2 ? -1 : 1) * item.side
        const path = bough(x, y, heading(item.path, at) + side * rad(30), Math.max(66, 40 + 20 * twig.length), side * rad(-11))
        return { kind: 'twig', path, w: [5.0, 1.4], at, stars: twig, segmentId: item.segment.id }
      })
    } else {
      item.twigs = []
    }

    // Fine outer botanical shoots (decorative wood only, no stars)
    const shoots = []
    const shootFrom = (hostPath, at, dirSide, lenBase, w0 = 1.9) => {
      const [sx, sy] = hostPath(at)
      const ang = heading(hostPath, at) + dirSide * rad(26 + hashOf(item.segment.id + at + dirSide) * 14)
      const len = lenBase + hashOf(item.segment.id + 'l' + at) * 16
      const sp = bough(sx, sy, ang, len, dirSide * rad(-10))
      shoots.push({ path: sp, w: [w0, .44], segmentId: item.segment.id })
      return sp
    }
    shootFrom(item.path, .7, item.side, 34, 1.8)
    shootFrom(item.path, .88, -item.side, 30, 1.5)
    if (!item.twigs.length && item.first.length <= 3) {
      const sp1 = shootFrom(item.path, .44, -item.side, 48, 2.8)
      shootFrom(sp1, .55, item.side, 30, 1.5)
      if (n <= 4) {
        const sp2 = shootFrom(item.path, .64, item.side, 46, 2.5)
        shootFrom(sp2, .52, -item.side, 26, 1.3)
        shootFrom(item.path, .94, item.side * .35, 38, 1.5)
      }
    }
    for (const tw of item.twigs) {
      shootFrom(tw.path, .78, -item.side, 28, 1.4)
    }
    item.shoots = shoots
  }

  // 3. Scale the crown about the foot of the trunk so wood and labels fit the frame.
  const allWood = plan.flatMap(item => [item, ...(item.twigs ?? []), ...(item.shoots ?? [])])
  const points = allWood.flatMap(item => Array.from({ length: 9 }, (_, i) => item.path(i / 8)))
  const left = Math.min(...points.map(point => point[0])), right = Math.max(...points.map(point => point[0]))
  const top = Math.min(...points.map(point => point[1]))
  const scale = Math.min(1.22, (base - 115) / Math.max(1, base - left), (width - 115 - base) / Math.max(1, right - base), (ground - 46) / Math.max(1, ground - top))
  const fit = path => t => { const [x, y] = path(t); return [base + (x - base) * scale, ground + (y - ground) * scale] }

  // 4. Place wood, roots, bark fissures, deduplicated sap-vein paths, stars, and labels.
  const placed = new Map()
  const lines = []
  const labels = []
  const branches = []
  const shoots = []
  const scaffoldPaths = []
  const branchConnectors = []
  const barkLines = []

  const along = (path, list, from, to, start, segmentId, scaffold) => {
    let last = start
    list.forEach((star, i) => {
      const t = list.length === 1 ? (from + to) / 2 : from + (to - from) * i / (list.length - 1)
      const [x, y] = path(t)
      placed.set(star.id, {
        ...star,
        segmentId,
        scaffold,
        x: round(x),
        y: round(y),
        angle: round(heading(path, t) * 180 / Math.PI),
        side: i % 2 ? 1 : -1
      })
      if (last) lines.push([last.id, star.id, sampleBetween(last, path, t)])
      last = { id: star.id, path, t }
    })
    return { last, firstT: list.length === 1 ? (from + to) / 2 : from }
  }

  const widths = item => item.kind === 'trunk' ? item.w : item.w.map(w => w * Math.max(.72, scale))
  const span = (on, a, b, steps) => Array.from({ length: steps + 1 }, (_, i) => on(a + (b - a) * i / steps))
  const scaledTrunk = fit(trunk)
  const trunkVein = span(scaledTrunk, .22, .98, 10).map(p => p.map(round))

  for (const item of plan) {
    const path = fit(item.path)
    const pts = limbShape(path, ...widths(item), 0, 1, item.kind === 'trunk' ? 22 : 16,
      item.widthFn ? u => item.widthFn(u) * (u < .3 ? 1 : Math.max(.85, scale)) : null)
    branches.push({ kind: item.kind, points: pts, segmentId: item.segment?.id ?? '' })

    if (item.kind === 'trunk') {
      barkLines.push(...sampleBarkLines(pts, [-.28, -.12, .05, .21], 'trunk', { fromFrac: .06, toFrac: .94 }))
      // Subtle burl/knot arc near trunk crown
      const [kx, ky] = path(.84)
      barkLines.push({ d: 'M' + round(kx - 5) + ' ' + round(ky + 4) + 'Q' + round(kx + 1) + ' ' + round(ky - 3) + ' ' + round(kx + 5) + ' ' + round(ky + 3), ridge: false, segmentId: '' })
    } else if (item.kind === 'limb') {
      barkLines.push(...sampleBarkLines(pts, [-.16, .16], 'limb' + item.scaffold, { fromFrac: .12, toFrac: .88 }))
    }

    if (item.kind !== 'branch') continue
    const segId = item.segment.id
    barkLines.push(...sampleBarkLines(pts, [0], 'br' + segId, { segmentId: segId, fromFrac: .1, toFrac: .6 }))

    const { last, firstT } = along(path, item.first, .4, item.forks.length ? item.mainEnd : .95, null, segId, item.scaffold)

    const limbPath = fit(item.parent.path)
    scaffoldPaths.push({
      scaffold: item.scaffold,
      segmentId: segId,
      at: item.parentAt,
      points: span(limbPath, 0, item.parentAt, 7).map(p => p.map(round))
    })
    branchConnectors.push({
      segmentId: segId,
      points: span(path, 0, firstT, 6).map(p => p.map(round))
    })

    let tip = { at: path(1), angle: heading(path, 1) }
    for (const twig of item.twigs ?? []) {
      const twigPath = fit(twig.path)
      branches.push({ kind: 'twig', points: limbShape(twigPath, ...widths(twig), 0, 1, 10), segmentId: segId })
      along(twigPath, twig.stars, .36, .95, { ...last, fork: twig.at }, segId, item.scaffold)
      const end = twigPath(1)
      if (Math.abs(end[0] - base) + (ground - end[1]) * .5 > Math.abs(tip.at[0] - base) + (ground - tip.at[1]) * .5) {
        tip = { at: end, angle: heading(twigPath, 1) }
      }
    }

    for (const shoot of item.shoots ?? []) {
      const sp = fit(shoot.path)
      const sPts = limbShape(sp, ...widths(shoot), 0, 1, 7)
      // Clamp shoot endpoints cleanly inside frame margins
      const clamped = sPts.map(([sx, sy, sw]) => [Math.min(width - 14, Math.max(14, sx)), Math.min(ground - 12, Math.max(18, sy)), sw])
      shoots.push({ points: clamped, segmentId: segId })
    }

    if (item.segment.title) {
      const [probeX] = ray(...tip.at, tip.angle, 36)
      const anchor = probeX > base + 60 ? 'start' : probeX < base - 60 ? 'end' : 'middle'
      const [x, y] = ray(...tip.at, tip.angle, anchor === 'middle' ? 32 : 38)
      labels.push({
        id: segId,
        x: round(x),
        y: round(y + (anchor === 'middle' ? -8 : 4)),
        tipX: round(tip.at[0]),
        tipY: round(tip.at[1]),
        anchor,
        text: item.segment.title
      })
    }
  }

  // 6 sinuous buttress surface roots emerging smoothly from inside the flared trunk collar
  const roots = [
    [-1, 152, 22, 19, 2.2, -9],  [1, 162, 20, 19, 2.2, 8],
    [-1, 98,  29, 14, 1.8, 7],   [1, 106, 28, 14, 1.8, -6],
    [-1, 52,  32, 10.5, 1.5, -5], [1, 58,  32, 10.5, 1.5, 5]
  ].map(([dir, reach, drop, w0, w1, wave]) => ({
    points: limbShape(
      cubic(
        base + dir * 10, ground - 6,
        base + dir * reach * .28, ground + 6 + wave * .4,
        base + dir * reach * .64, ground + drop * .65 - wave * .6,
        base + dir * reach, ground + drop
      ),
      w0, w1, 0, 1, 11
    )
  }))

  // Thinner wood is drawn first, so each branch grows cleanly out from under its parent.
  const order = ['twig', 'branch', 'limb', 'trunk']
  branches.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))

  return {
    stars: stars.map(star => placed.get(star.id)),
    lines,
    trunkVein,
    scaffoldPaths,
    branchConnectors,
    labels,
    branches,
    roots,
    shoots,
    barkLines
  }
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

// Bounding rectangle of a label (including optional progress count subline `meta`).
export const labelBox = label => {
  const titleWidth = Math.max(...label.lines.map(line => line.length)) * 7.5
  const metaWidth = label.meta ? String(label.meta).length * 6.8 : 0
  const wide = Math.max(titleWidth, metaWidth)
  const left = label.anchor === 'start' ? label.x : label.anchor === 'end' ? label.x - wide : label.x - wide / 2
  const bottom = label.y + (label.lines.length - 1) * 15 + (label.meta ? 19 : 3)
  return [left, label.y - 12, left + wide, bottom]
}

export function fitLabel(label, width = SKY.width) {
  const lines = wrapWords(label.text)
  const wide = Math.max(...lines.map(line => line.length)) * 7.5
  let { x, y, anchor } = label
  if (anchor === 'start' && x + wide > width - 12) { anchor = 'end'; x = width - 12; y -= 18 }
  if (anchor === 'end' && x - wide < 12) { anchor = 'start'; x = 12; y -= 18 }
  if (anchor === 'middle') {
    x = Math.min(width - 12 - wide / 2, Math.max(12 + wide / 2, x))
    y -= (lines.length - 1) * 15
  }
  const rx = round(x), ry = round(y)
  return { ...label, x: rx, y: ry, homeX: rx, homeY: ry, anchor, lines }
}

// Keep labels inside the frame, clear of stars/leaves/moon, and near their own branch tip.
export function placeLabels(labels, obstacles = []) {
  const fitted = labels.map(label => fitLabel(label)).sort((a, b) => a.y - b.y)
  const done = []
  const labelClash = (a, b) => !(a[2] + 8 <= b[0] || b[2] + 8 <= a[0] || a[3] + 10 <= b[1] || b[3] + 10 <= a[1])
  const objClash = (a, b) => !(a[2] + 6 <= b[0] || b[2] + 6 <= a[0] || a[3] + 6 <= b[1] || b[3] + 6 <= a[1])
  const fits = box =>
    box[0] >= 8 && box[2] <= SKY.width - 8 &&
    box[1] >= 8 && box[3] <= SKY.ground - 6 &&
    !done.some(other => labelClash(box, labelBox(other))) &&
    !obstacles.some(other => objClash(box, other))

  const candidates = []
  for (const dx of [0, -22, 22, -44, 44, -66, 66, -88, 88, -110, 110, -132, 132, -154, 154]) {
    for (let step = 0; step < 64; step++) {
      const dy = (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 8
      candidates.push([dx, dy, dx * dx + dy * dy])
    }
  }
  candidates.sort((a, b) => a[2] - b[2])

  for (const label of fitted) {
    const homeX = label.homeX ?? label.x
    const homeY = label.homeY ?? label.y
    let found = false
    for (const [dx, dy] of candidates) {
      label.x = round(homeX + dx)
      label.y = round(homeY + dy)
      if (fits(labelBox(label))) {
        found = true
        break
      }
    }
    if (!found) {
      label.x = homeX
      label.y = homeY
    }
    done.push(label)
  }
  return fitted
}

// Sky drawn above the frame, shown when the picture is taller than its shape (beside a long side panel).
const OVERHEAD = 360

export function courseSkySVG({ course, stars, layout, href, selected, next, escape }) {
  const { width, height, ground } = SKY
  const byId = new Map(layout.stars.map(star => [star.id, star]))

  const segmentStats = id => {
    const members = layout.stars.filter(star => star.segmentId === id || star.unit.id === id || star.chapter.id === id)
    const litCount = members.filter(star => lit(star.level)).length
    const started = members.some(star => star.level !== 'open')
    const state = !members.length ? 'off' : litCount === members.length ? 'lit' : started ? 'started' : 'off'
    return { members, litCount, total: members.length, state }
  }
  const segmentState = id => segmentStats(id).state
  const allSegments = [...new Set(layout.stars.map(s => s.segmentId).filter(Boolean))]
  const segmentComplete = new Set(allSegments.filter(id => segmentState(id) === 'lit'))
  const segmentLit = new Set(layout.stars.filter(s => lit(s.level)).map(s => s.segmentId).filter(Boolean))

  const totalLit = stars.filter(s => lit(s.level)).length
  const progress = stars.length ? totalLit / stars.length : 0

  // Localized soft aura halos behind active/completed branches
  const branchAuras = []
  for (const segId of segmentLit) {
    const members = layout.stars.filter(s => s.segmentId === segId && lit(s.level))
    if (!members.length) continue
    const cx = members.reduce((sum, s) => sum + s.x, 0) / members.length
    const cy = members.reduce((sum, s) => sum + s.y, 0) / members.length
    const allDone = segmentComplete.has(segId)
    branchAuras.push({ x: cx, y: cy, r: allDone ? 105 : 74, tone: allDone ? 'emerald' : 'gold', opacity: allDone ? .34 : .18 })
  }

  const backdrop = celestialBackdrop({ width, height, ground, overhead: OVERHEAD, progress, branchAuras })
  const foliage = canopyFoliage({ stars: layout.stars, shoots: layout.shoots ?? [], segmentComplete })
  const wood = sculptedWood({
    branches: layout.branches,
    roots: layout.roots ?? [],
    shoots: layout.shoots ?? [],
    barkLines: layout.barkLines ?? [],
    segmentState
  })
  const veins = goldenVeins({
    trunkVein: layout.trunkVein ?? [],
    scaffoldPaths: layout.scaffoldPaths ?? [],
    branchConnectors: layout.branchConnectors ?? [],
    lines: layout.lines,
    byId,
    segmentComplete,
    segmentLit,
    stars: layout.stars
  })
  const motes = starlightMotes({ stars: layout.stars })

  // Place unit labels clear of stars, leaf clusters, and the upper-left crescent moon.
  const labelInputs = layout.labels.map(label => {
    const stats = segmentStats(label.id)
    const meta = stats.total ? (stats.state === 'lit' ? '✦ ' : '') + stats.litCount + ' / ' + stats.total : ''
    const firstTarget = stats.members.find(s => !lit(s.level)) ?? stats.members[0]
    return { ...label, meta, stats, targetStar: firstTarget?.id ?? '' }
  })
  const obstacles = [
    ...layout.stars.map(star => {
      const pad = lit(star.level) ? 18 : 12
      return [star.x - pad, star.y - pad, star.x + pad, star.y + pad]
    }),
    [36, 28, 114, 108] // crescent moon clearance
  ]
  const labelsMarkup = placeLabels(labelInputs, obstacles).map(label => {
    const box = labelBox(label)
    const moved = Math.hypot(label.x - (label.homeX ?? label.x), label.y - (label.homeY ?? label.y))
    let leader = ''
    if (moved > 16 && label.tipX != null && label.tipY != null) {
      const targetX = label.anchor === 'start' ? box[0] - 4 : label.anchor === 'end' ? box[2] + 4 : (box[0] + box[2]) / 2
      const targetY = round(label.y - 4)
      leader = '<path class="csky-leader" data-segment="' + escape(label.id) + '" data-state="' + label.stats.state +
        '" d="M' + label.tipX + ' ' + label.tipY + 'L' + round(targetX) + ' ' + targetY + '"/>'
    }
    const metaY = round(label.y + label.lines.length * 15)
    const countCaption = label.stats.total ? label.stats.litCount + ' of ' + label.stats.total + ' stars lit' : ''
    const hitX = round(box[0] - 4), hitY = round(box[1] - 2)
    const hitW = round(box[2] - box[0] + 8), hitH = round(box[3] - box[1] + 4)
    return leader + '<g class="csky-label" data-segment="' + escape(label.id) + '" data-state="' + label.stats.state + '"' +
      ' data-target-star="' + escape(label.targetStar) + '" data-title="' + escape(label.text) + '"' +
      ' data-meta="' + escape(countCaption) + '" data-x="' + label.x + '" data-y="' + label.y + '">' +
      '<rect class="csky-label-hit" x="' + hitX + '" y="' + hitY + '" width="' + hitW + '" height="' + hitH + '" rx="4"/>' +
      '<text class="csky-label-title" x="' + label.x + '" y="' + label.y + '" text-anchor="' + label.anchor + '">' +
      label.lines.map((line, i) => '<tspan x="' + label.x + '" dy="' + (i ? 15 : 0) + '">' + escape(line) + '</tspan>').join('') +
      '</text>' +
      (label.meta ? '<text class="csky-label-count" x="' + label.x + '" y="' + metaY + '" text-anchor="' + label.anchor + '">' + escape(label.meta) + '</text>' : '') +
      '</g>'
  }).join('')

  const starMarks = layout.stars.map(star => starGlyph(star, {
    isNext: star.id === next,
    isSelected: star.id === selected,
    href,
    escape
  })).join('')

  return '<svg class="csky-svg" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="xMidYMax meet" role="group" aria-label="' + escape(course + ' constellation tree') + '">' +
    treeDefs() +
    backdrop +
    '<g class="csky-canopy-back" aria-hidden="true">' + foliage.back + '</g>' +
    '<g class="csky-tree" aria-hidden="true">' + wood + '</g>' +
    '<g class="csky-lines" aria-hidden="true">' + veins + '</g>' +
    '<g class="csky-leaves" aria-hidden="true">' + foliage.front + '</g>' +
    motes +
    '<g class="csky-labels" aria-hidden="true">' + labelsMarkup + '</g>' +
    starMarks +
    tooltipLayer() +
    '</svg>'
}

const STAGE_ORDER = ['open', 'tried', 'verified', 'practised', 'recalled']
const STAGE_LABELS = { open: 'Bud', tried: 'Tried', verified: 'Verified', practised: 'Practised', recalled: 'Recalled' }

// The page around the picture: course switcher, picture, a key, the selected star and the same stars as a list.
export function courseSkyPage({ view, stars, courses, courseSummaries = new Map(), selectedId, practiceHref, escape }) {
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

  const chips = '<nav class="csky-courses" aria-label="Course constellations">' + courses.map(course => {
    const prog = courseSummaries.get(course.id)
    const state = !prog || !prog.lit ? 'none' : prog.lit >= prog.total ? 'full' : 'some'
    return '<a href="#roadmap/sky/' + escape(course.id) + '"' + (course.id === id ? ' aria-current="page"' : '') + '>' +
      '<i class="csky-course-pip" data-progress="' + state + '" aria-hidden="true"></i>' + escape(course.title) + '</a>'
  }).join('') +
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

    // 5-stage star evolution preview
    const curIndex = STAGE_ORDER.indexOf(selected.level)
    const nextGrowth = selected.resting
      ? 'Next growth: One review refreshes this star and lengthens its next rest.'
      : {
          open: 'Next growth: Answer the checkpoint to kindle a warm spark and sprout a leaf.',
          tried: 'Next growth: Verify the checkpoint to light the star and link its golden sap-vein.',
          verified: practice ? 'Next growth: Pass independent Practice to sprout 4-point rays and a third leaf.' : 'This star stays verified and lit in the canopy.',
          practised: 'Next growth: Recall on a later day to unlock an 8-point crown star and full foliage.',
          recalled: 'Full star bloom: 8-point crown star, 4 walnut leaves, and golden blossom.'
        }[selected.level]
    const stages = '<div class="csky-stages" aria-label="Star growth stages">' +
      '<ol role="list">' + STAGE_ORDER.map((stage, idx) => {
        const stepState = idx < curIndex ? 'done' : idx === curIndex ? 'current' : 'future'
        return '<li data-step="' + stage + '" data-step-state="' + stepState + '"' +
          (idx === curIndex && selected.resting ? ' data-rest' : '') + '>' +
          '<i aria-hidden="true"></i><span>' + STAGE_LABELS[stage] + '</span></li>'
      }).join('') + '</ol>' +
      '<p class="csky-next-growth">' + escape(nextGrowth) + '</p></div>'

    // Branch progress meter for the selected star's tree segment
    const segments = treeSegments(stars)
    const segIndex = segments.findIndex(seg => seg.stars.some(s => s.id === selected.id))
    const segment = segIndex >= 0 ? segments[segIndex] : null
    const branchStars = segment?.stars ?? stars.filter(s => s.unit.id === selected.unit.id)
    const branchTitle = segment?.title || (segments.length > 1 ? selected.unit.title + ' · Branch ' + (segIndex + 1) : selected.unit.title)
    const branchLit = branchStars.filter(s => lit(s.level)).length
    const branchPct = branchStars.length ? round(branchLit / branchStars.length * 100) : 0
    const branchDone = branchStars.length > 0 && branchLit === branchStars.length
    const branchMeter = '<div class="csky-branch-meter">' +
      '<div class="csky-branch-meta"><span>' + escape(branchTitle) + '</span>' +
      '<strong>' + (branchDone ? '✦ Branch in full bloom' : branchLit + ' of ' + branchStars.length + ' lit') + '</strong></div>' +
      '<svg class="csky-meter-svg" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect class="csky-meter-track" x="0" y="0" width="100" height="4" rx="2"/>' +
      (branchPct > 0 ? '<rect class="csky-meter-fill" x="0" y="0" width="' + branchPct + '" height="4" rx="2"' + (branchDone ? ' data-full' : '') + '/>' : '') +
      '</svg></div>'

    inspector = '<aside class="atlas-inspector csky-inspector" aria-labelledby="csky-selected"><p class="atlas-kicker">' + escape(selected.unit.title + ' · ' + selected.chapter.title) + '</p>' +
      '<h2 id="csky-selected" tabindex="-1">' + escape(selected.title) + '</h2>' +
      '<p class="atlas-status" data-level="' + selected.level + '"' + (selected.resting ? ' data-rest' : '') + '>' + escape(starStatus(selected)) +
      (selected.id === nextId ? ' · Next lesson' : '') + '</p>' +
      (selected.resting ? '' : '<p>' + escape(describe) + '</p>') + rest +
      stages +
      branchMeter +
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

  const coursePct = summary.total ? round(summary.lit / summary.total * 100) : 0
  const recalledCount = stars.filter(s => s.level === 'recalled').length
  const practisedCount = stars.filter(s => s.level === 'practised').length
  const breakdown = [recalledCount ? recalledCount + ' recalled' : '', practisedCount ? practisedCount + ' practised' : ''].filter(Boolean).join(' · ')
  const headerProgress = '<div class="csky-count-wrap"><p class="csky-count"><b>' + summary.lit + '</b> of ' + summary.total + ' stars lit</p>' +
    '<svg class="csky-meter-svg csky-head-meter" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true">' +
    '<rect class="csky-meter-track" x="0" y="0" width="100" height="4" rx="2"/>' +
    (coursePct > 0 ? '<rect class="csky-meter-fill" x="0" y="0" width="' + coursePct + '" height="4" rx="2"' + (coursePct >= 100 ? ' data-full' : '') + '/>' : '') +
    '</svg>' + (breakdown ? '<p class="csky-count-detail">' + escape(breakdown) + '</p>' : '') + '</div>'

  return '<header class="page-head atlas-heading csky-heading"><div><p class="atlas-kicker">Your sky · ' + escape(title) + '</p>' +
    '<h1 id="roadmap-course-title" tabindex="-1">Knowledge constellation</h1>' +
    '<p>Each lesson is a star on your course’s walnut tree. Learn it and it lights. Practise it and leaves open around it.</p></div>' +
    headerProgress + '</header>' +
    '<div class="atlas-shell csky-shell"><div class="atlas-toolbar csky-toolbar">' + chips + '</div><div class="atlas-grid csky-grid"><div class="csky-landscape">' +
    '<div class="csky-chart">' + courseSkySVG({ course: title, stars, layout, href, selected: selected?.id, next: nextId, escape }) + '</div>' + key + '</div>' +
    '<div class="csky-side">' + inspector + restingList + '</div></div>' + list + '</div>'
}

// Read-only hover tooltip & branch highlighting on the constellation SVG (CSP-safe: zero inline styles).
export function bindCourseSky(root) {
  const svg = root?.querySelector?.('.csky-svg')
  if (!svg) return
  const tip = svg.querySelector('.csky-tooltip')
  const tipBg = tip?.querySelector('.csky-tip-bg')
  const tipTitle = tip?.querySelector('.csky-tip-title')
  const tipMeta = tip?.querySelector('.csky-tip-meta')
  const container = root.querySelector('.csky')
  const courseId = container?.dataset.course ?? ''

  const clearHover = () => {
    delete svg.dataset.hovering
    svg.querySelectorAll('[data-branch-active]').forEach(el => el.removeAttribute('data-branch-active'))
    if (tip) tip.setAttribute('hidden', '')
  }

  const highlightSegment = segId => {
    svg.querySelectorAll('[data-branch-active]').forEach(el => el.removeAttribute('data-branch-active'))
    if (!segId) {
      delete svg.dataset.hovering
      return
    }
    svg.dataset.hovering = 'true'
    svg.querySelectorAll('[data-segment]').forEach(el => {
      if (el.dataset.segment === segId) el.setAttribute('data-branch-active', '')
    })
  }

  const showTip = ({ title, meta, x, y }) => {
    if (!tip || !tipBg || !tipTitle || !tipMeta) return
    const trunc = s => s.length > 42 ? s.slice(0, 41).trimEnd() + '…' : s
    const tStr = trunc(title)
    const mStr = trunc(meta)
    tipTitle.textContent = tStr
    tipMeta.textContent = mStr
    const width = Math.min(320, Math.max(176, Math.max(tStr.length * 6.9, mStr.length * 6.0) + 26))
    const height = 48
    tipBg.setAttribute('width', String(round(width)))
    const tx = Math.min(SKY.width - width - 12, Math.max(12, x - width / 2))
    const above = y > 96
    const ty = above ? y - height - 18 : y + 20
    tip.setAttribute('transform', 'translate(' + round(tx) + ' ' + round(ty) + ')')
    tip.removeAttribute('hidden')
  }

  svg.querySelectorAll('a.csky-star').forEach(star => {
    const activate = () => {
      highlightSegment(star.dataset.segment)
      showTip({
        title: star.dataset.title ?? '',
        meta: star.dataset.status ?? '',
        x: Number(star.dataset.x || 0),
        y: Number(star.dataset.y || 0)
      })
    }
    star.addEventListener('pointerenter', activate)
    star.addEventListener('focus', activate)
  })

  svg.querySelectorAll('.csky-label').forEach(label => {
    label.addEventListener('pointerenter', () => {
      highlightSegment(label.dataset.segment)
      showTip({
        title: label.dataset.title ?? '',
        meta: label.dataset.meta || 'Explore branch',
        x: Number(label.dataset.x || 0),
        y: Number(label.dataset.y || 0)
      })
    })
    label.addEventListener('click', () => {
      const target = label.dataset.targetStar
      if (target && courseId) svg.ownerDocument.defaultView.location.hash = '#roadmap/sky/' + courseId + '/' + target
    })
  })

  svg.addEventListener('pointerleave', clearHover)
  svg.addEventListener('focusout', event => {
    if (!svg.contains(event.relatedTarget)) clearHover()
  })
  svg.addEventListener('keydown', event => {
    if (event.key === 'Escape') clearHover()
  })
}
