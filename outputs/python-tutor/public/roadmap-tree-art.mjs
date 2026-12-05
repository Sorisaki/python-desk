// Botanical and celestial SVG artwork for the per-course Knowledge constellation tree (#roadmap/sky).
// Pure, deterministic, zero-DOM, zero-storage, and CSP-safe (no inline style attributes).
import { levelName } from './roadmap-stars.mjs'

export const round = value => Math.round(value * 10) / 10

export function hashOf(text) {
  let h = 2166136261
  for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return (h >>> 0) / 4294967296
}

function makeRng(seedStart = 7) {
  let seed = seedStart | 0
  return () => {
    seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t)
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

const lit = level => level === 'verified' || level === 'practised' || level === 'recalled'

// Shared <defs> gradients for nocturnal sky, aurora, moon, walnut earth, rim-lit bark, and shaded foliage.
export function treeDefs() {
  return '<defs>' +
    '<linearGradient id="csky-sky-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#060d17"/><stop offset=".45" stop-color="#0b1625"/>' +
      '<stop offset=".84" stop-color="#112233"/><stop offset="1" stop-color="#172b3a"/>' +
    '</linearGradient>' +
    '<radialGradient id="csky-mw-puff" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#3c5e82" stop-opacity=".22"/>' +
      '<stop offset=".45" stop-color="#2c4866" stop-opacity=".1"/>' +
      '<stop offset="1" stop-color="#192b40" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="csky-nebula" cx=".5" cy=".48" r=".62">' +
      '<stop offset="0" stop-color="#223656" stop-opacity=".46"/><stop offset=".6" stop-color="#143235" stop-opacity=".18"/>' +
      '<stop offset="1" stop-color="#0c1522" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="csky-aurora-emerald" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#2f9a71" stop-opacity=".62"/>' +
      '<stop offset=".48" stop-color="#1a5847" stop-opacity=".26"/>' +
      '<stop offset="1" stop-color="#112b2a" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="csky-aurora-gold" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#eec17d" stop-opacity=".46"/>' +
      '<stop offset=".48" stop-color="#8b6232" stop-opacity=".16"/>' +
      '<stop offset="1" stop-color="#2a2117" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="csky-moon-glow" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#e5f0fb" stop-opacity=".42"/>' +
      '<stop offset=".35" stop-color="#9db8d8" stop-opacity=".15"/>' +
      '<stop offset="1" stop-color="#6b89ab" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="csky-hill-far" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#132333"/><stop offset="1" stop-color="#0b1520"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-wood" x1=".25" y1="0" x2=".75" y2="1">' +
      '<stop offset="0" stop-color="#482f1f"/><stop offset=".42" stop-color="#301e13"/><stop offset="1" stop-color="#170e09"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-wood-body" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#4a3121"/><stop offset=".5" stop-color="#321f14"/><stop offset="1" stop-color="#1c110b"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-wood-lit" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#583a26"/><stop offset=".52" stop-color="#3b2417"/><stop offset="1" stop-color="#22140d"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-bark" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#28180f"/><stop offset=".35" stop-color="#543825"/><stop offset=".68" stop-color="#382316"/><stop offset="1" stop-color="#1a0f09"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-leaf-shadow" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#194b39"/><stop offset="1" stop-color="#0f3024"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-leaf-0" x1="0" y1="0" x2="1" y2=".5">' +
      '<stop offset="0" stop-color="#194e3b"/><stop offset="1" stop-color="#276e53"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-leaf-1" x1="0" y1="0" x2="1" y2=".5">' +
      '<stop offset="0" stop-color="#23664c"/><stop offset="1" stop-color="#368d6b"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-leaf-2" x1="0" y1="0" x2="1" y2=".5">' +
      '<stop offset="0" stop-color="#2d7d5e"/><stop offset="1" stop-color="#48aa80"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-leaf-3" x1="0" y1="0" x2="1" y2=".5">' +
      '<stop offset="0" stop-color="#3a926e"/><stop offset="1" stop-color="#69c89d"/>' +
    '</linearGradient>' +
    '<linearGradient id="csky-leaf-amber" x1="0" y1="0" x2="1" y2=".5">' +
      '<stop offset="0" stop-color="#8b662e"/><stop offset="1" stop-color="#d4ad5d"/>' +
    '</linearGradient>' +
    '<radialGradient id="csky-glow">' +
      '<stop offset="0" stop-color="#fff4da" stop-opacity=".95"/><stop offset=".28" stop-color="#f5cd92" stop-opacity=".48"/>' +
      '<stop offset=".62" stop-color="#3c9d75" stop-opacity=".15"/><stop offset="1" stop-color="#3c9d75" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="csky-glow-rest">' +
      '<stop offset="0" stop-color="#f2dfb8" stop-opacity=".82"/><stop offset=".36" stop-color="#c9a456" stop-opacity=".34"/>' +
      '<stop offset="1" stop-color="#c9a456" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="csky-next-glow">' +
      '<stop offset="0" stop-color="#f7d59c" stop-opacity=".42"/><stop offset="1" stop-color="#f3c996" stop-opacity="0"/>' +
    '</radialGradient>' +
    '</defs>'
}

// Celestial night sky, progressive canopy aurora, 3-tier spectral starfield, crescent moon, and contoured walnut earth.
export function celestialBackdrop({ width, height, ground, overhead, progress = 0, branchAuras = [] }) {
  const rand = makeRng(19)
  const skyTop = -overhead
  const skySpan = ground - 16 - skyTop

  // Organic diagonal Milky Way stardust cloud puffs (no hard stripe edges)
  const milkyWay = '<g class="csky-milkyway" opacity="' + round(.45 + progress * .25) + '">' +
    '<ellipse cx="220" cy="430" rx="260" ry="150" transform="rotate(-24 220 430)" fill="url(#csky-mw-puff)"/>' +
    '<ellipse cx="470" cy="275" rx="340" ry="185" transform="rotate(-24 470 275)" fill="url(#csky-mw-puff)"/>' +
    '<ellipse cx="750" cy="110" rx="310" ry="170" transform="rotate(-24 750 110)" fill="url(#csky-mw-puff)"/>' +
    '<ellipse cx="890" cy="-60" rx="250" ry="145" transform="rotate(-24 890 -60)" fill="url(#csky-mw-puff)"/>' +
    '</g>'

  // Fine Milky Way stardust pinpoints concentrated softly along the diagonal
  const mwDust = Array.from({ length: 140 }, () => {
    const t = rand()
    const x = round(40 + t * (width - 60) + (rand() - .5) * 180)
    const yBase = 500 - t * 560
    const y = round(yBase + (rand() - .5) * 165)
    if (y < skyTop + 8 || y > ground - 24) return ''
    return '<circle cx="' + x + '" cy="' + y + '" r="' + round(.32 + rand() * .55) + '" opacity="' + round(.14 + rand() * .34) + '"/>'
  }).join('')

  // Progressive canopy aurora that awakens as lessons light up
  const baseAura = round(.09 + progress * .48)
  const aurora = '<g class="csky-aurora" opacity="' + baseAura + '">' +
    '<ellipse cx="475" cy="255" rx="380" ry="230" fill="url(#csky-aurora-emerald)"/>' +
    '<ellipse cx="330" cy="245" rx="220" ry="95" transform="rotate(-18 330 245)" fill="url(#csky-aurora-emerald)" opacity="' + round(.4 + progress * .45) + '"/>' +
    '<ellipse cx="640" cy="205" rx="240" ry="105" transform="rotate(14 640 205)" fill="url(#csky-aurora-gold)" opacity="' + round(.4 + progress * .45) + '"/>' +
    branchAuras.map(aura =>
      '<circle cx="' + round(aura.x) + '" cy="' + round(aura.y) + '" r="' + round(aura.r) + '" fill="url(#csky-aurora-' + aura.tone + ')" opacity="' + round(aura.opacity) + '"/>'
    ).join('') +
    '</g>'

  // 3-tier spectral starfield across full sky (including overhead zenith)
  const distant = Array.from({ length: 195 }, () => {
    const x = round(rand() * width)
    const y = round(skyTop + 6 + rand() * skySpan)
    return '<circle cx="' + x + '" cy="' + y + '" r="' + round(.32 + rand() * .48) + '" opacity="' + round(.14 + rand() * .42) + '"/>'
  }).join('')

  const tints = ['#d8e6f8', '#f7e6c4', '#eed4be', '#cdece0', '#c4d8f6']
  const midStars = Array.from({ length: 48 }, (_, i) => {
    const x = round(14 + rand() * (width - 28))
    const y = round(skyTop + 14 + rand() * (skySpan - 12))
    const r = round(.72 + rand() * .68)
    const color = tints[i % tints.length]
    const op = round(.38 + rand() * .46)
    const halo = i % 3 === 0 ? '<circle cx="' + x + '" cy="' + y + '" r="' + round(r * 4.2) + '" fill="' + color + '" opacity=".1"/>' : ''
    return halo + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '" opacity="' + op + '"/>'
  }).join('')

  // Delicate 4-point accent stars that gently twinkle when motion is allowed
  const twinkleCoords = [
    [186, 86], [295, 58], [748, 72], [872, 118], [932, 232], [118, 224],
    [164, 386], [898, 412], [652, 54], [412, 46], [420, -120], [790, -165]
  ]
  const twinkles = twinkleCoords.map(([x, y], idx) => {
    const s = round(3.4 + (idx % 3) * 1.1)
    const w = round(s * .22)
    return '<g class="csky-twinkle" data-twinkle="' + (idx % 4) + '" transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M0 -' + s + ' Q' + w + ' -' + w + ' ' + s + ' 0 Q' + w + ' ' + w + ' 0 ' + s + ' Q-' + w + ' ' + w + ' -' + s + ' 0 Q-' + w + ' -' + w + ' 0 -' + s + 'Z"/>' +
      '</g>'
  }).join('')

  // Quiet crescent moon in the upper-left corner, justifying upper-left moonlight rim on the tree
  const mx = 74, my = 66
  const moon = '<g class="csky-moon">' +
    '<circle cx="' + mx + '" cy="' + my + '" r="68" fill="url(#csky-moon-glow)"/>' +
    '<circle cx="' + mx + '" cy="' + my + '" r="24" fill="url(#csky-moon-glow)" opacity=".55"/>' +
    '<path class="csky-moon-disc" d="M' + (mx + 5) + ' ' + (my - 13) +
      ' A13.5 13.5 0 1 0 ' + (mx + 12) + ' ' + (my + 8) +
      ' A10.6 10.6 0 1 1 ' + (mx + 5) + ' ' + (my - 13) + 'Z"/>' +
    '</g>'

  // Far misty nocturnal ridge + contoured moonlit walnut hill mound (no grass)
  const farHill = 'M0 ' + (ground - 6) + ' Q 180 ' + (ground - 40) + ', 360 ' + (ground - 22) +
    ' T 700 ' + (ground - 28) + ' T ' + width + ' ' + (ground - 10) + ' V ' + height + ' H 0 Z'
  const horizon = 'M0 ' + (ground + 12) + ' C 180 ' + (ground + 2) + ', 330 ' + (ground - 12) + ', 500 ' + (ground - 12) +
    ' C 670 ' + (ground - 12) + ', 820 ' + (ground + 2) + ', ' + width + ' ' + (ground + 10)

  return '<g class="csky-backdrop" aria-hidden="true">' +
    '<rect class="csky-night" y="' + skyTop + '" width="' + width + '" height="' + (height + overhead) + '" fill="url(#csky-sky-grad)"/>' +
    '<rect y="' + skyTop + '" width="' + width + '" height="' + (height + overhead) + '" fill="url(#csky-nebula)"/>' +
    milkyWay +
    aurora +
    '<g class="csky-specks">' + distant + mwDust + '</g>' +
    '<g class="csky-midstars">' + midStars + twinkles + '</g>' +
    moon +
    '<path class="csky-far-hill" d="' + farHill + '" fill="url(#csky-hill-far)"/>' +
    '<path class="csky-ground" d="' + horizon + ' V ' + height + ' H 0 Z"/>' +
    '<ellipse class="csky-root-sheen" cx="' + (width / 2) + '" cy="' + (ground - 4) + '" rx="170" ry="20" fill="url(#csky-aurora-gold)" opacity="' + round(.08 + progress * .2) + '"/>' +
    '<path class="csky-horizon" d="' + horizon + '"/>' +
    '</g>'
}

// Smooth tapered wood silhouette from sampled [x, y, width] points.
export function branchPath(points) {
  const side = sign => points.map(([x, y, w], i) => {
    const [px, py] = points[Math.max(0, i - 1)], [nx, ny] = points[Math.min(points.length - 1, i + 1)]
    const dx = nx - px, dy = ny - py, len = Math.hypot(dx, dy) || 1
    return [round(x - dy / len * sign * w / 2), round(y + dx / len * sign * w / 2)]
  })
  const smooth = list => list.slice(1, -1).map((p, i) => 'Q' + p.join(' ') + ' ' + round((p[0] + list[i + 2][0]) / 2) + ' ' + round((p[1] + list[i + 2][1]) / 2)).join('') + 'L' + list.at(-1).join(' ')
  const left = side(1), right = side(-1).reverse()
  const tip = points.at(-1), prev = points.at(-2)
  return 'M' + left[0].join(' ') + smooth(left) + 'Q' + round(tip[0] + (tip[0] - prev[0]) * .42) + ' ' + round(tip[1] + (tip[1] - prev[1]) * .42) + ' ' +
    right[0].join(' ') + smooth(right) + 'Z'
}

// Directional rim-light or shadow ribbon along the moonlit/shadow edge of a sampled branch.
function edgeRibbon(points, sideSign, innerRatio = .52) {
  const outer = []
  const inner = []
  const lastIdx = points.length - 1
  for (let i = 0; i <= lastIdx; i++) {
    const [x, y, w] = points[i]
    const [px, py] = points[Math.max(0, i - 1)], [nx, ny] = points[Math.min(lastIdx, i + 1)]
    const dx = nx - px, dy = ny - py, len = Math.hypot(dx, dy) || 1
    const ox = -dy / len * sideSign, oy = dx / len * sideSign
    // Taper smoothly at root & tip so rim highlight fades naturally
    const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, i / lastIdx)))
    const rOut = w * .49
    const rIn = w * (.49 - innerRatio * (.35 + .65 * fade))
    outer.push([round(x + ox * rOut), round(y + oy * rOut)])
    inner.push([round(x + ox * rIn), round(y + oy * rIn)])
  }
  const rev = inner.reverse()
  const poly = [...outer, ...rev]
  return 'M' + poly.map(p => p.join(' ')).join('L') + 'Z'
}

// Light direction comes from the crescent moon at the upper left (-0.72, -0.69).
function moonSideSign(points) {
  const [x0, y0] = points[0], [x1, y1] = points.at(-1)
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1
  const nx = -dy / len, ny = dx / len
  return (nx * (-0.72) + ny * (-0.69)) >= 0 ? 1 : -1
}

// Sculptural 3-pass wood: roots, fine outer shoots, body + moonlight rim + shadow edge + engraved bark fissures.
export function sculptedWood({ branches, roots, shoots, barkLines, segmentState }) {
  const rootMarkup = roots.map(root => {
    const d = branchPath(root.points)
    const rim = edgeRibbon(root.points, moonSideSign(root.points), .38)
    return '<path class="csky-root" d="' + d + '"/><path class="csky-root-rim" d="' + rim + '"/>'
  }).join('')

  const shootMarkup = shoots.map(shoot => {
    const d = branchPath(shoot.points)
    const state = shoot.segmentId ? segmentState(shoot.segmentId) : 'off'
    return '<path class="csky-shoot" data-kind="shoot"' +
      (shoot.segmentId ? ' data-segment="' + shoot.segmentId + '"' : '') +
      ' data-state="' + state + '" d="' + d + '"/>'
  }).join('')

  const branchMarkup = branches.map(branch => {
    const segAttr = branch.segmentId ? ' data-segment="' + branch.segmentId + '"' : ''
    const state = branch.segmentId ? segmentState(branch.segmentId) : 'off'
    const sign = moonSideSign(branch.points)
    const body = branchPath(branch.points)
    const rim = edgeRibbon(branch.points, sign, branch.kind === 'trunk' ? .46 : .42)
    const shadow = edgeRibbon(branch.points, -sign, .34)
    return '<g class="csky-wood-piece" data-kind="' + branch.kind + '"' + segAttr + ' data-state="' + state + '">' +
      '<path class="csky-branch" data-kind="' + branch.kind + '" data-state="' + state + '" d="' + body + '"/>' +
      '<path class="csky-wood-shadow" d="' + shadow + '"/>' +
      '<path class="csky-wood-rim" d="' + rim + '"/>' +
      '</g>'
  }).join('')

  const barkMarkup = '<g class="csky-bark-detail">' + barkLines.map(line =>
    '<path class="' + (line.ridge ? 'csky-bark-ridge' : 'csky-bark-groove') + '"' +
    (line.segmentId ? ' data-segment="' + line.segmentId + '"' : '') +
    ' d="' + line.d + '"/>'
  ).join('') + '</g>'

  return '<g class="csky-roots">' + rootMarkup + '</g>' +
    '<g class="csky-shoots">' + shootMarkup + '</g>' +
    branchMarkup + barkMarkup
}

// Continuous non-overlapping golden sap-veins flowing up from the trunk heart, splitting cleanly along scaffolds and lit branches.
export function goldenVeins({ trunkVein = [], scaffoldPaths = [], branchConnectors = [], lines, byId, segmentComplete, segmentLit, stars = [] }) {
  const auras = []
  const cores = []

  const emit = (points, { segmentId = '', complete = false, resting = false, trunk = false }) => {
    if (!points || points.length < 2) return
    const pts = points.map(p => p.join(',')).join(' ')
    const attrs = (segmentId ? ' data-segment="' + segmentId + '"' : '') +
      (complete ? ' data-complete' : '') + (resting ? ' data-rest' : '') + (trunk ? ' data-trunk' : '')
    auras.push('<polyline class="csky-vein-glow"' + attrs + ' points="' + pts + '"/>')
    cores.push('<polyline class="csky-vein-core"' + attrs + ' points="' + pts + '"/>')
  }

  const litStars = stars.filter(s => lit(s.level))
  if (litStars.length && trunkVein.length > 1) {
    const allComplete = stars.length > 0 && litStars.length === stars.length
    const allResting = litStars.every(s => s.resting)
    emit(trunkVein, { complete: allComplete, resting: allResting, trunk: true })
  }

  // Draw each scaffold limb once up to its furthest active branch fork
  const byScaffold = new Map()
  for (const sp of scaffoldPaths) {
    if (!segmentLit.has(sp.segmentId)) continue
    const prev = byScaffold.get(sp.scaffold)
    if (!prev || sp.at > prev.at) byScaffold.set(sp.scaffold, sp)
  }
  for (const sp of byScaffold.values()) {
    const members = stars.filter(s => s.scaffold === sp.scaffold && lit(s.level))
    const complete = members.length > 0 && stars.filter(s => s.scaffold === sp.scaffold).every(s => lit(s.level))
    const resting = members.length > 0 && members.every(s => s.resting)
    emit(sp.points, { complete, resting, trunk: true })
  }

  // Draw each active branch connector from scaffold fork to its first star
  for (const bc of branchConnectors) {
    if (!segmentLit.has(bc.segmentId)) continue
    const members = [...byId.values()].filter(s => s.segmentId === bc.segmentId)
    const litMembers = members.filter(s => lit(s.level))
    const resting = litMembers.length > 0 && litMembers.every(s => s.resting)
    emit(bc.points, { segmentId: bc.segmentId, complete: segmentComplete.has(bc.segmentId), resting })
  }

  for (const [from, to, points] of lines) {
    const a = byId.get(from), b = byId.get(to)
    if (!lit(a.level) || !lit(b.level)) continue
    const segId = a.segmentId ?? b.segmentId ?? ''
    emit(points, { segmentId: segId, complete: segmentComplete.has(segId), resting: Boolean(a.resting || b.resting) })
  }

  return '<g class="csky-vein-auras">' + auras.join('') + '</g><g class="csky-vein-cores">' + cores.join('') + '</g>'
}

// Botanical pinnate walnut leaf with arched rachis, 2 pairs of leaflets, terminal blade, and fine midribs.
function walnutLeaf(angle, size, tone, shadow = false) {
  const blade = (at, scale, dir) => {
    const tip = round(scale), ctrl1x = round(scale * .28), ctrl1y = round(-scale * .33)
    const ctrl2x = round(scale * .78), ctrl2y = round(-scale * .22)
    return '<g transform="translate(' + round(at) + ' 0)rotate(' + dir + ')">' +
      '<path d="M0 0C' + ctrl1x + ' ' + ctrl1y + ' ' + ctrl2x + ' ' + ctrl2y + ' ' + tip + ' 0C' +
      ctrl2x + ' ' + (-ctrl2y) + ' ' + ctrl1x + ' ' + (-ctrl1y) + ' 0 0Z"/>' +
      (shadow ? '' : '<path class="csky-midrib" d="M' + round(scale * .12) + ' 0L' + round(scale * .82) + ' 0"/>') +
      '</g>'
  }
  const fillClass = shadow ? 'csky-leaf csky-leaf-back' : 'csky-leaf'
  return '<g class="' + fillClass + '" data-tone="' + tone + '" transform="rotate(' + round(angle) + ')">' +
    (shadow ? '' : '<path class="csky-rachis" d="M0 0Q' + round(size * .5) + ' ' + round(size * .05) + ' ' + round(size * .92) + ' 0"/>') +
    blade(size * .38, size * .4, -52) + blade(size * .38, size * .4, 52) +
    blade(size * .66, size * .42, -46) + blade(size * .66, size * .42, 46) +
    blade(size * .9, size * .54, 0) + '</g>'
}

function blossom(x, y, size = 3.2) {
  const s = round(size), w = round(size * .35)
  return '<g class="csky-blossom" transform="translate(' + round(x) + ' ' + round(y) + ')">' +
    '<path d="M0 -' + s + 'Q' + w + ' -' + w + ' ' + s + ' 0Q' + w + ' ' + w + ' 0 ' + s + 'Q-' + w + ' ' + w + ' -' + s + ' 0Q-' + w + ' -' + w + ' 0 -' + s + 'Z"/>' +
    '<circle r="' + round(size * .28) + '"/></g>'
}

// Growth progression: leaves open as stars light, backed by shadow canopy depth and golden star-blossoms.
const look = {
  open:      { r: 3.1, glow: 0,   ray: 0,    leaves: 0 },
  tried:     { r: 3.4, glow: .22, ray: 0,    leaves: 1 },
  verified:  { r: 4.0, glow: .42, ray: 5.5,  leaves: 2 },
  practised: { r: 4.5, glow: .65, ray: 10.5, leaves: 3 },
  recalled:  { r: 5.0, glow: .88, ray: 15.0, leaves: 4 }
}
const leafTone = { tried: 0, verified: 1, practised: 2, recalled: 3 }

export function canopyFoliage({ stars, shoots, segmentComplete }) {
  const back = []
  const front = []

  for (const star of stars) {
    const count = look[star.level].leaves
    if (!count) continue
    const segAttr = star.segmentId ? ' data-segment="' + star.segmentId + '"' : ''
    const tone = star.resting && star.glow < .9 ? 'amber' : leafTone[star.level]

    // Deep shadow canopy layer behind wood for verified/practised/recalled stars
    if (count >= 2) {
      const shadowCount = count >= 4 ? 3 : count >= 3 ? 2 : 1
      const shadowLeaves = Array.from({ length: shadowCount }, (_, i) => {
        const side = (i % 2 ? 1 : -1) * star.side
        const angle = star.angle + side * (72 - i * 16 + hashOf(star.id + 'sb' + i) * 18)
        const size = 29 + count * 4 + hashOf(star.id + 'sz' + i) * 5.5
        return walnutLeaf(angle, size, 'shadow', true)
      }).join('')
      back.push('<g' + segAttr + ' transform="translate(' + star.x + ' ' + star.y + ')">' + shadowLeaves + '</g>')
    }

    // Foreground pinnate leaves
    const fgLeaves = Array.from({ length: count }, (_, i) => {
      const side = (i % 2 ? -1 : 1) * star.side
      const lean = i < 2 ? 56 : 28
      const size = (i < 2 ? 31 : 24) + 4.5 * (count / 4) + hashOf(star.id + i) * 5
      return walnutLeaf(star.angle + side * (lean + hashOf(star.id + 'a' + i) * 14), size, tone, false)
    })

    // Subtle botanical star-blossom flourishes beside recalled stars
    if (star.level === 'recalled' && !star.resting) {
      const bx = Math.cos((star.angle + star.side * 40) * Math.PI / 180) * 14
      const by = Math.sin((star.angle + star.side * 40) * Math.PI / 180) * 14
      fgLeaves.push(blossom(bx, by, 3.4))
    }

    front.push('<g' + segAttr + ' transform="translate(' + star.x + ' ' + star.y + ')">' + fgLeaves.join('') + '</g>')
  }

  // Lush canopy spray on outer shoots of completed segments (including 1-unit courses)
  for (const shoot of shoots) {
    if (!shoot.segmentId || !segmentComplete.has(shoot.segmentId)) continue
    const tip = shoot.points.at(-1), prev = shoot.points.at(-2)
    const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]) * 180 / Math.PI
    const segAttr = ' data-segment="' + shoot.segmentId + '"'
    back.push('<g' + segAttr + ' transform="translate(' + round(tip[0]) + ' ' + round(tip[1]) + ')">' +
      walnutLeaf(ang - 36, 28, 'shadow', true) + walnutLeaf(ang + 36, 28, 'shadow', true) + '</g>')
    front.push('<g' + segAttr + ' transform="translate(' + round(tip[0]) + ' ' + round(tip[1]) + ')">' +
      walnutLeaf(ang - 24, 26, 2, false) + walnutLeaf(ang + 24, 26, 2, false) + blossom(0, 0, 3.0) + '</g>')
  }

  return { back: back.join(''), front: front.join('') }
}

function concaveStarPath(radius, waist) {
  const r = round(radius), w = round(waist)
  return 'M0 -' + r + ' Q' + w + ' -' + w + ' ' + r + ' 0 Q' + w + ' ' + w + ' 0 ' + r +
    ' Q-' + w + ' ' + w + ' -' + r + ' 0 Q-' + w + ' -' + w + ' 0 -' + r + 'Z'
}

export function starStatus(star) {
  return levelName[star.level] + (star.resting ? ' · resting' : '')
}

// Jewel-like sculpted 5-stage star link with zero inline styles and data-* attributes for CSP-safe tooltip.
export function starGlyph(star, { isNext, isSelected, href, escape }) {
  const spec = look[star.level]
  const soft = star.resting ? star.glow : 1
  const radius = round(spec.r * (star.resting ? .85 + .15 * soft : 1))
  const glowOp = round(spec.glow * (star.resting ? soft * .75 : 1))
  const ray = round(spec.ray * (star.resting ? Math.max(.55, soft) : 1))
  const statusText = starStatus(star) + (isNext ? ' · Next lesson' : '')
  const label = star.title + ' · ' + star.unit.title + ' · ' + statusText

  const glowEl = glowOp ? '<circle class="csky-glow" r="' + round(radius * (star.level === 'recalled' ? 7 : 5.6)) + '" opacity="' + glowOp + '"/>' : ''
  const nextBeacon = isNext ?
    '<circle class="csky-next-halo" r="16" fill="url(#csky-next-glow)"/>' +
    '<circle class="csky-next-pulse" r="10"/>' +
    '<circle class="csky-next" r="10.5" pathLength="100"/>' : ''

  let starFace = ''
  if (star.level === 'open') {
    starFace = '<circle class="csky-core" r="' + radius + '"/><circle class="csky-bud-spark" r=".9"/>'
  } else if (star.level === 'tried') {
    starFace = '<circle class="csky-core" r="' + radius + '"/><circle class="csky-ember-heart" r="1.4"/>'
  } else if (star.level === 'verified') {
    starFace = '<path class="csky-flare" d="' + concaveStarPath(ray, 1.35) + '"/>' +
      '<circle class="csky-core" r="' + round(radius * .78) + '"/>'
  } else if (star.level === 'practised') {
    starFace = '<path class="csky-flare" d="' + concaveStarPath(ray, 1.75) + '"/>' +
      '<circle class="csky-core" r="' + round(radius * .62) + '"/>'
  } else {
    // recalled: 8-point crown star (primary concave diamond + 45deg secondary rays)
    const sec = round(ray * .58)
    starFace = '<g class="csky-recalled-rays">' +
      '<path class="csky-flare-sub" transform="rotate(45)" d="' + concaveStarPath(sec, 1.3) + '"/>' +
      '<path class="csky-flare" d="' + concaveStarPath(ray, 2.0) + '"/>' +
      '</g><circle class="csky-core" r="' + round(radius * .58) + '"/>'
  }

  return '<a class="csky-star" href="' + escape(href(star)) + '" data-star="' + escape(star.id) + '"' +
    (star.segmentId ? ' data-segment="' + escape(star.segmentId) + '"' : '') +
    ' data-level="' + star.level + '"' +
    ' data-title="' + escape(star.title) + '"' +
    ' data-unit="' + escape(star.unit.title) + '"' +
    ' data-status="' + escape(statusText) + '"' +
    ' data-x="' + star.x + '" data-y="' + star.y + '"' +
    (star.resting ? ' data-rest' : '') + (isNext ? ' data-next' : '') + (isSelected ? ' aria-current="location"' : '') +
    ' aria-label="' + escape(label) + '" transform="translate(' + star.x + ' ' + star.y + ')">' +
    '<circle class="csky-hit" r="9"/>' +
    glowEl + nextBeacon + starFace +
    '<circle class="csky-ring" r="12" pathLength="100"/></a>'
}

// Gentle drifting starlight motes above lit stars (0 when dormant, up to 16 as canopy awakens).
export function starlightMotes({ stars }) {
  const active = stars.filter(star => lit(star.level))
  if (!active.length) return ''
  const count = Math.min(16, Math.ceil(active.length / 2) + 2)
  const motes = []
  for (let i = 0; i < count; i++) {
    const star = active[Math.floor((i * active.length) / count)]
    const dx = round((hashOf(star.id + 'mx' + i) - .5) * 34)
    const dy = round(-14 - hashOf(star.id + 'my' + i) * 34)
    const r = round(.9 + hashOf(star.id + 'mr' + i) * 1.1)
    const tone = i % 3 === 0 ? 'emerald' : 'gold'
    motes.push('<circle class="csky-mote" data-tone="' + tone + '" data-phase="' + (i % 6) + '"' +
      (star.segmentId ? ' data-segment="' + star.segmentId + '"' : '') +
      ' cx="' + round(star.x + dx) + '" cy="' + round(star.y + dy) + '" r="' + r + '"/>')
  }
  return '<g class="csky-motes" aria-hidden="true">' + motes.join('') + '</g>'
}

// Top-level SVG tooltip layer updated purely via SVG presentation attributes (zero inline styles).
export function tooltipLayer() {
  return '<g class="csky-tooltip" aria-hidden="true" hidden>' +
    '<rect class="csky-tip-bg" x="0" y="0" width="220" height="48" rx="7"/>' +
    '<text class="csky-tip-title" x="12" y="19"></text>' +
    '<text class="csky-tip-meta" x="12" y="36"></text>' +
    '</g>'
}
