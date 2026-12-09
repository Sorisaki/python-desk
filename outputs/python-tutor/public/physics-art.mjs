// Illustration kit for Physics stages: layered vector drawings of real situations (wood, cardboard, rope,
// asphalt, felt) that a stage can "take apart" into a free-body diagram. Colours come from CSS classes
// (art-*) and gradient stops (art-stop-*), so the app CSP holds and light and dark themes both work.
// Every function returns an SVG fragment string; nothing here touches the DOM.
const r = value => Math.round(value * 10) / 10

// Gradients and patterns, prefixed so two drawings on one page never share an id.
export function artDefs(p) {
  const linear = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) => `<linearGradient id="${p}-${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([offset, cls]) =>
    `<stop offset="${offset}" class="art-stop-${cls}"/>`).join('')}</linearGradient>`
  return `<defs>
    ${linear('wood', [[0, 'wood-hi'], [0.55, 'wood'], [1, 'wood-lo']])}
    ${linear('top', [[0, 'wood-hi'], [1, 'wood']], [0, 0, 1, 0])}
    ${linear('card', [[0, 'card-hi'], [1, 'card-lo']])}
    ${linear('cloth', [[0, 'cloth-hi'], [1, 'cloth-lo']])}
    ${linear('floor', [[0, 'floor-hi'], [1, 'floor-lo']])}
    ${linear('metal', [[0, 'metal-hi'], [0.5, 'metal'], [1, 'metal-lo']])}
    ${linear('road', [[0, 'road-hi'], [1, 'road-lo']], [0, 0, 1, 1])}
    ${linear('felt', [[0, 'felt-hi'], [1, 'felt-lo']], [0, 0, 1, 1])}
    ${linear('wash', [[0, 'wash-hi'], [1, 'wash-lo']])}
    <radialGradient id="${p}-shadow"><stop offset="0" class="art-stop-shadow"/><stop offset="1" class="art-stop-clear"/></radialGradient>
    <radialGradient id="${p}-puck" cx=".35" cy=".3"><stop offset="0" class="art-stop-metal-hi"/><stop offset=".6" class="art-stop-rubber"/><stop offset="1" class="art-stop-rubber-lo"/></radialGradient>
    <pattern id="${p}-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="art-hatch" d="M0,0V8"/></pattern>
    <pattern id="${p}-grain" width="60" height="6" patternUnits="userSpaceOnUse"><path class="art-grain" d="M0,3C15,1 30,5 60,3"/></pattern>
  </defs>`
}
const fill = (p, id) => `fill="url(#${p}-${id})"`

export const shadow = (p, x, y, w, h = 8) => `<ellipse ${fill(p, 'shadow')} cx="${r(x)}" cy="${r(y)}" rx="${r(w / 2)}" ry="${h}"/>`
export const wash = (p, w, h) => `<rect ${fill(p, 'wash')} x="0" y="0" width="${w}" height="${h}" rx="10"/>`

// A floor seen side-on: a lit edge, a soft gradient and hatching below the surface line.
export function floor(p, x0, x1, y, depth = 22) {
  return `<rect ${fill(p, 'floor')} x="${r(x0)}" y="${r(y)}" width="${r(x1 - x0)}" height="${depth}"/>` +
    `<rect fill="url(#${p}-hatch)" class="art-hatch-fill" x="${r(x0)}" y="${r(y + 3)}" width="${r(x1 - x0)}" height="${depth - 3}"/>` +
    `<path class="art-edge" d="M${r(x0)},${r(y)}H${r(x1)}"/>`
}

// A wooden table with a thick top, grain, legs and a shadow.
export function table(p, x, y, w, h = 70) {
  const leg = (lx) => `<rect ${fill(p, 'wood')} class="art-outline" x="${r(lx)}" y="${r(y + 12)}" width="12" height="${h - 12}" rx="2"/>`
  return shadow(p, x + w / 2, y + h + 2, w * 1.05, 6) + leg(x + 14) + leg(x + w - 26) +
    `<rect ${fill(p, 'top')} class="art-outline" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="14" rx="3"/>` +
    `<rect fill="url(#${p}-grain)" class="art-grain-fill" x="${r(x + 2)}" y="${r(y + 2)}" width="${r(w - 4)}" height="10"/>` +
    `<path class="art-highlight" d="M${r(x + 4)},${r(y + 2)}H${r(x + w - 4)}"/>`
}

// A cardboard box with flaps, tape and a printed "this way up" mark.
export function box(p, x, y, w, h, label = '') {
  const cx = x + w / 2
  return `<rect ${fill(p, 'card')} class="art-outline" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="3"/>` +
    `<path class="art-seam" d="M${r(x + 3)},${r(y + h * 0.22)}H${r(x + w - 3)}"/>` +
    `<rect class="art-tape" x="${r(cx - 7)}" y="${r(y)}" width="14" height="${r(h * 0.5)}"/>` +
    `<path class="art-print" d="M${r(x + w - 22)},${r(y + h - 10)}v-12m-5,5l5,-5l5,5m4,7v-12m-5,5l5,-5l5,5"/>` +
    (label ? `<text class="art-label" x="${r(cx)}" y="${r(y + h * 0.68)}" text-anchor="middle">${label}</text>` : '')
}

// A closed hardback book lying flat: cover, page block, spine band.
export function book(p, x, y, w, h = 16) {
  return `<rect ${fill(p, 'cloth')} class="art-outline" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${h}" rx="2"/>` +
    `<rect class="art-pages" x="${r(x + 4)}" y="${r(y + 3)}" width="${r(w - 8)}" height="${h - 6}" rx="1"/>` +
    `<path class="art-page-lines" d="M${r(x + 6)},${r(y + 6)}H${r(x + w - 6)}M${r(x + 6)},${r(y + 9)}H${r(x + w - 6)}M${r(x + 6)},${r(y + 12)}H${r(x + w - 6)}"/>` +
    `<rect class="art-band" x="${r(x)}" y="${r(y)}" width="10" height="${h}" rx="2"/>`
}

// A wooden crate: planks, cross brace and nail heads.
export function crate(p, x, y, s) {
  const plank = (i) => `<path class="art-seam" d="M${r(x + 3)},${r(y + s * i / 4)}H${r(x + s - 3)}"/>`
  const nail = (nx, ny) => `<circle class="art-nail" cx="${r(nx)}" cy="${r(ny)}" r="1.6"/>`
  return `<rect ${fill(p, 'wood')} class="art-outline" x="${r(x)}" y="${r(y)}" width="${r(s)}" height="${r(s)}" rx="3"/>` +
    `<rect fill="url(#${p}-grain)" class="art-grain-fill" x="${r(x + 2)}" y="${r(y + 2)}" width="${r(s - 4)}" height="${r(s - 4)}"/>` +
    plank(1) + plank(2) + plank(3) +
    `<path class="art-brace" d="M${r(x + 6)},${r(y + s - 6)}L${r(x + s - 6)},${r(y + 6)}"/>` +
    `<rect class="art-frame" x="${r(x + 1.5)}" y="${r(y + 1.5)}" width="${r(s - 3)}" height="${r(s - 3)}" rx="2"/>` +
    nail(x + 6, y + 6) + nail(x + s - 6, y + 6) + nail(x + 6, y + s - 6) + nail(x + s - 6, y + s - 6)
}

// A rope from (x1,y1) to (x2,y2): a dark core under a twisted highlight.
export function rope(x1, y1, x2, y2) {
  const d = `M${r(x1)},${r(y1)}L${r(x2)},${r(y2)}`
  return `<path class="art-rope" d="${d}"/><path class="art-rope-twist" d="${d}"/>`
}

// A gloved hand seen from the side, palm facing +x (dir 1) or −x (dir −1), heel of the palm at (x, y).
export function hand(x, y, dir = 1, { arm = 70 } = {}) {
  const s = dir
  const X = dx => r(x + s * dx)
  return `<path class="art-sleeve" d="M${X(-arm)},${r(y - 12)}L${X(-14)},${r(y - 10)}L${X(-14)},${r(y + 12)}L${X(-arm)},${r(y + 14)}Z"/>` +
    `<path class="art-glove art-outline" d="M${X(-16)},${r(y - 12)}C${X(-6)},${r(y - 16)} ${X(0)},${r(y - 14)} ${X(0)},${r(y - 8)}L${X(0)},${r(y + 10)}` +
    `C${X(0)},${r(y + 15)} ${X(-8)},${r(y + 16)} ${X(-16)},${r(y + 13)}Z"/>` +
    `<path class="art-glove-line" d="M${X(-4)},${r(y - 6)}v14M${X(-8)},${r(y - 7)}v15"/>`
}

// A worker figure pushing at a height: stylised, faceless, leaning into the push.
export function worker(x, y, dir = 1, effort = 0) {
  const s = dir, lean = 10 + effort * 14
  const X = dx => r(x + s * dx)
  return `<g class="art-figure">` +
    `<circle class="art-skin art-outline" cx="${X(-46 - lean * 0.2)}" cy="${r(y - 74)}" r="11"/>` +
    `<path class="art-shirt art-outline" d="M${X(-58)},${r(y - 60)}L${X(-34)},${r(y - 62)}L${X(-26 + lean * 0.1)},${r(y - 14)}L${X(-56)},${r(y - 12)}Z"/>` +
    `<path class="art-limb" d="M${X(-34)},${r(y - 56)}L${X(-6)},${r(y - 30)}"/>` +
    `<path class="art-trousers" d="M${X(-54)},${r(y - 14)}L${X(-70 - lean)},${r(y + 40)}M${X(-30)},${r(y - 14)}L${X(-50 - lean * 0.6)},${r(y + 40)}"/>` +
    `<path class="art-shoe" d="M${X(-78 - lean)},${r(y + 40)}h14M${X(-58 - lean * 0.6)},${r(y + 40)}h14"/></g>`
}

// A small cart side-on: body, wheels with hubs.
export function cart(p, x, y, w = 70, h = 30) {
  const wheel = wx => `<circle class="art-tyre" cx="${r(wx)}" cy="${r(y + h + 6)}" r="8"/><circle class="art-hub" cx="${r(wx)}" cy="${r(y + h + 6)}" r="3"/>`
  return shadow(p, x + w / 2, y + h + 14, w, 4) + `<rect ${fill(p, 'metal')} class="art-outline" x="${r(x)}" y="${r(y)}" width="${w}" height="${h}" rx="5"/>` +
    wheel(x + 15) + wheel(x + w - 15)
}

// ---- Top-down drawings (circular motion) ------------------------------------------------------------------
// A level road curving around a centre (cx, cy): asphalt band, kerbs and a dashed centre line.
export function roadArc(p, cx, cy, radius, from, to, width = 46) {
  const pt = (rad, a) => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]
  const arc = (rad, a0, a1) => { const [x0, y0] = pt(rad, a0), [x1, y1] = pt(rad, a1); return `M${r(x0)},${r(y0)}A${r(rad)},${r(rad)} 0 ${Math.abs(a1 - a0) > Math.PI ? 1 : 0} ${a1 > a0 ? 1 : 0} ${r(x1)},${r(y1)}` }
  const [ox, oy] = pt(radius + width / 2, to), [ix, iy] = pt(radius - width / 2, to)
  return `<path ${fill(p, 'road')} class="art-road" d="${arc(radius + width / 2, from, to)}L${r(ix)},${r(iy)}${arc(radius - width / 2, to, from).replace(/^M[^A]+/, '')}Z"/>` +
    `<path class="art-kerb" d="${arc(radius + width / 2, from, to)}"/><path class="art-kerb" d="${arc(radius - width / 2, from, to)}"/>` +
    `<path class="art-lane" d="${arc(radius, from, to)}"/>` + `<!--${r(ox)},${r(oy)}-->`
}

// A car seen from above, centred at (x, y), facing angle (radians, 0 = +x, screen coordinates).
export function carTop(x, y, angle, scale = 1) {
  const deg = r(angle * 180 / Math.PI)
  return `<g transform="translate(${r(x)} ${r(y)}) rotate(${deg}) scale(${scale})">` +
    `<rect class="art-tyre" x="-17" y="-13" width="9" height="4" rx="1"/><rect class="art-tyre" x="8" y="-13" width="9" height="4" rx="1"/>` +
    `<rect class="art-tyre" x="-17" y="9" width="9" height="4" rx="1"/><rect class="art-tyre" x="8" y="9" width="9" height="4" rx="1"/>` +
    `<rect class="art-car art-outline" x="-22" y="-10" width="44" height="20" rx="7"/>` +
    `<path class="art-glass" d="M4,-7L12,-6L12,6L4,7Z"/><path class="art-glass" d="M-14,-6L-9,-7L-9,7L-14,6Z"/>` +
    `<rect class="art-roof" x="-8" y="-7" width="11" height="14" rx="2"/></g>`
}

// A felt table seen from above, with a pin at the centre.
export function feltTable(p, x, y, w, h) {
  return `<rect ${fill(p, 'felt')} class="art-outline" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="14"/>` +
    `<rect class="art-rail" x="${r(x + 5)}" y="${r(y + 5)}" width="${r(w - 10)}" height="${r(h - 10)}" rx="10"/>`
}
export const pin = (x, y) => `<circle class="art-pin" cx="${r(x)}" cy="${r(y)}" r="5"/><circle class="art-pin-top" cx="${r(x - 1)}" cy="${r(y - 1)}" r="2"/>`
export const puck = (p, x, y, radius = 11) => `<circle ${fill(p, 'puck')} class="art-outline" cx="${r(x)}" cy="${r(y)}" r="${radius}"/>`

// The dashed "system" lasso drawn around whatever the learner chose to analyse.
export const lasso = (x, y, w, h, label) => `<rect class="art-lasso" x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="10"/>` +
  (label ? `<text class="art-lasso-label" x="${r(x + 8)}" y="${r(y - 6)}">${label}</text>` : '')

// A magnified inset: a circle at (x, y) showing the microscopic contact between two rough surfaces.
// load 0..1 flattens the peaks; shear (−1..1) leans them; slip true opens gaps between them.
export function contactInset(x, y, radius, { load = 0.5, shear = 0, slip = false, p }) {
  const n = 9, top = [], bottom = []
  for (let i = 0; i <= n * 2; i++) {
    const u = -radius + i * radius / n
    const peak = i % 2 ? 1 : 0
    const squash = 4 + 6 * (1 - load)
    top.push([x + u + shear * 4 * peak, y - 2 + peak * squash * 0.9 - (slip ? 3 : 0)])
    bottom.push([x + u - shear * 3 * (1 - peak), y + 2 - (1 - peak) * squash])
  }
  const path = points => points.map(([a, b], i) => (i ? 'L' : 'M') + r(a) + ',' + r(b)).join('')
  const clip = `${p}-inset`
  return `<clipPath id="${clip}"><circle cx="${r(x)}" cy="${r(y)}" r="${radius}"/></clipPath>` +
    `<g clip-path="url(#${clip})"><rect ${fill(p, 'card')} x="${r(x - radius)}" y="${r(y - radius)}" width="${2 * radius}" height="${radius}"/>` +
    `<path ${fill(p, 'card')} class="art-surface" d="${path(top)}L${r(x + radius)},${r(y - radius)}L${r(x - radius)},${r(y - radius)}Z"/>` +
    `<path ${fill(p, 'floor')} class="art-surface" d="${path(bottom)}L${r(x + radius)},${r(y + radius)}L${r(x - radius)},${r(y + radius)}Z"/></g>` +
    `<circle class="art-lens" cx="${r(x)}" cy="${r(y)}" r="${radius}"/>`
}
