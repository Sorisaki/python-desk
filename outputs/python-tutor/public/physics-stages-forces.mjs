// Stages for the Forces and Newton's laws chapter. Each scene is an illustration the learner can take apart
// into a free-body diagram, and every number comes from its lesson block (tests check them).
import { arrow, dot, fmt, mml, niceRange, plot, poly, seg, signed, svg, text, ticks, area } from './physics-stage.mjs'
import { artDefs, book, box, contactInset, crate, floor, hand, lasso, pin, puck, rope, shadow, table, wash, worker, carTop } from './physics-art.mjs'
import './physics-stage-labs-forces.mjs'

const g = 10
const deg = Math.PI / 180
const halo = { cls: 'st-halo' }

// ---- Models ------------------------------------------------------------------------------------------------
// Book (1 kg) on box (2 kg) on table. Each force names who exerts it and who receives it.
export const stack = { book: 1, box: 2 }
export function systemForces(system) {
  const wBook = stack.book * g, wBox = stack.box * g
  if (system === 'book') return [
    { by: 'Earth', on: 'book', fy: -wBook, at: 'centre' },
    { by: 'box', on: 'book', fy: wBook, at: 'bottom' }]
  if (system === 'both') return [
    { by: 'Earth', on: 'book and box', fy: -(wBook + wBox), at: 'centre' },
    { by: 'table', on: 'book and box', fy: wBook + wBox, at: 'bottom' }]
  return [
    { by: 'Earth', on: 'box', fy: -wBox, at: 'centre' },
    { by: 'book', on: 'box', fy: -wBook, at: 'top' },
    { by: 'table', on: 'box', fy: wBook + wBox, at: 'bottom' }]
}
export const partnerOf = force => ({ ...force, by: force.on, on: force.by, fy: -force.fy })

// A rope pulling a 4 kg crate on a level floor. With the lesson's 13 N at atan(5/12) the rope is (12, 5) N and
// friction is 4 N, so μ_k = 4/35. Tilted axes (tilt, degrees) re-express the same vectors.
export const crateLesson = { m: 4, T: 13, angle: Math.atan2(5, 12) / deg, mu: 4 / 35 }
export function pullModel({ m = 4, T, angle, mu }) {
  const tx = T * Math.cos(angle * deg), ty = T * Math.sin(angle * deg)
  const N = Math.max(0, m * g - ty)
  const f = mu * N
  const ax = (tx - f) / m, ay = N > 0 ? 0 : (ty - m * g) / m
  return { tx, ty, N, f, ax, ay, lifts: ty > m * g + 1e-9, best: Math.atan(mu) / deg }
}
export function components([fx, fy], tilt) {
  const c = Math.cos(tilt * deg), s = Math.sin(tilt * deg)
  return [fx * c + fy * s, -fx * s + fy * c]
}

// A 5 kg box pushed on a level floor from rest: μ_s = 0.50, μ_k = 0.30.
export const boxLesson = { m: 5, muS: 0.5, muK: 0.3 }
export function pushModel(P, { m, muS, muK } = boxLesson) {
  const N = m * g, limit = muS * N, kinetic = muK * N
  const slides = P > limit + 1e-9
  const f = slides ? kinetic : P
  return { N, limit, kinetic, slides, f, a: slides ? (P - kinetic) / m : 0 }
}

// A 1000 kg car on a level curve of radius 50 m. The road can grip up to μ_s m g (μ_s = 0.7 here); past that
// the car follows the widest circle the grip allows, r = m v² / f_max, and runs wide.
export const curveLesson = { m: 1000, r: 50, muS: 0.7, roadHalf: 5 }
export function curveModel(v, { m, r, muS } = curveLesson) {
  const need = m * v * v / r, grip = muS * m * g
  return { a: v * v / r, need, grip, holds: need <= grip + 1e-9, path: need <= grip ? r : m * v * v / grip }
}
// Position (metres, centre of the curve at the origin) at time t. The car starts at (r, 0) heading +y.
export function carAt(v, t, model = curveLesson) {
  const { r } = model, { path } = curveModel(v, model)
  const beta = v * t / path
  return { x: r - path + path * Math.cos(beta), y: path * Math.sin(beta), heading: beta + Math.PI / 2, beta }
}
export function leavesRoad(v, model = curveLesson) {
  const { path } = curveModel(v, model)
  if (path === model.r) return Infinity
  for (let t = 0; t < 60; t += 0.02) {
    const { x, y } = carAt(v, t, model)
    if (Math.hypot(x, y) > model.r + model.roadHalf) return Number(t.toFixed(2))
  }
  return Infinity
}
// The change in velocity over Δt, and how far its direction is from the centre at the midpoint.
export function deltaV(v, t, dt, r = 50) {
  const a1 = v * t / r, a2 = v * (t + dt) / r
  const v1 = [-v * Math.sin(a1), v * Math.cos(a1)], v2 = [-v * Math.sin(a2), v * Math.cos(a2)]
  const d = [v2[0] - v1[0], v2[1] - v1[1]]
  // Compare with the inward direction at time t: the gap is half the angle turned, so it closes as Δt shrinks.
  const inward = [-Math.cos(a1), -Math.sin(a1)]
  const size = Math.hypot(...d)
  const off = Math.acos(Math.min(1, (d[0] * inward[0] + d[1] * inward[1]) / size)) / deg
  return { v1, v2, d, size, rate: size / dt, off }
}

// ---- 1. Choose the system ----------------------------------------------------------------------------------
const hiddenNumber = (value, hide) => hide ? '?' : fmt(Math.abs(value))
const system = {
  id: 'physics-system', title: 'Book, box and table', legend: ['force'],
  initial: { system: 'box', show: 'picture', pairs: false },
  controls: [
    { key: 'system', kind: 'select', label: 'System', options: [['box', 'the box'], ['book', 'the book'], ['both', 'book and box together']] },
    { key: 'show', kind: 'select', label: 'Show', options: [['picture', 'the picture'], ['diagram', 'the forces']] },
    { key: 'pairs', kind: 'toggle', label: 'Third-law partners' }],
  steps: [
    { title: 'Circle what you are explaining', text: 'Choose a system before drawing anything. Here it is the box: the dashed loop says “these arrows act on this, and only this”.', set: { system: 'box', show: 'picture', pairs: false } },
    { title: 'Name who pushes or pulls', text: 'Three outside things act on the box: Earth pulls it down 20 N, the book presses down 10 N, and the table pushes up. Predict the table’s push before it is revealed.', set: { system: 'box', show: 'diagram', pairs: false } },
    { title: 'The book’s weight is not here', text: 'Earth pulls on the book, not on the box. The book affects the box only through its contact [[force:push]] of 10 N. Every arrow belongs to the object that receives it.', set: { system: 'box', show: 'diagram', pairs: false, revealed: true } },
    { title: 'Partners live on other objects', text: 'Each [[force:force]] has a third-law partner of equal size acting on the other object: the box pushes up on the book, down on the table, and pulls up on Earth. None of them belongs on the box’s diagram.', set: { system: 'box', show: 'diagram', pairs: true, revealed: true } },
    { title: 'Change the system, not the physics', text: 'Loop the book and box together. Their contact pair is now internal and cancels, leaving 30 N down from Earth and 30 N up from the table.', set: { system: 'both', show: 'diagram', pairs: false, revealed: true } }
  ],
  predict: {
    title: 'Predict the table’s push',
    prompt: 'How hard must the table push up on the box? Set your answer, then compare.',
    when: state => state._step === 1 && state.system === 'box' && state.show === 'diagram',
    levels: () => [{ label: 'Table on box (N)', min: 0, max: 40, step: 5 }],
    verdict(state, [guess]) {
      if (guess === 30) return 'Right: 30 N. The table holds up the box’s own 20 N and the 10 N the book presses down with.'
      if (guess === 20) return '20 N is the box’s weight alone. The book also presses down on the box with 10 N, so the table must push 30 N. A support does not always equal the weight of the thing it touches.'
      if (guess === 10) return '10 N is only the book’s push. The box’s own 20 N weight also acts, so the table pushes 30 N.'
      return `You set ${fmt(guess)} N. Nothing accelerates, so the table’s push must cancel 20 N + 10 N down: 30 N.`
    }
  },
  explain: {
    prompt: 'Why does the book’s weight not belong on the box’s diagram, even though the book sits on the box?',
    expert: 'The book’s weight is Earth pulling on the book, so it belongs on the book’s diagram. The book acts on the box only through the contact [[force:force]] where they touch, which happens to be 10 N because the book is at rest. Each arrow goes on the diagram of the object that receives it.',
    ideas: [
      { text: 'The book’s weight is Earth pulling on the book, not on the box.', words: ['earth', 'gravity (pulls|acts) on the book', 'on the book'] },
      { text: 'The book acts on the box through a contact (normal) force.', words: ['contact', 'normal', 'press', 'touch'] },
      { text: 'Each force belongs to the object that receives it.', words: ['receiv', 'acts on', 'belongs'] }
    ]
  },
  labs: [{ kind: 'fbd', title: 'Build the diagram', brief: 'Your turn: choose the arrows that belong on the chosen system and set the table’s push. Each wrong arrow gets a reason.' }],
  view(state, { w }) {
    const phone = w < 400, h = 280, cx = phone ? 160 : 250, p = 'sys'
    const hide = this.predict.when(state) && !state.revealed
    const top = phone ? { table: 176, box: 96, book: 78 } : { table: 182, box: 88, book: 66 }
    const boxW = phone ? 110 : 150, bookW = phone ? 90 : 122, boxH = top.table - top.box, bookH = top.box - top.book
    const geometry = {
      book: { x: cx - bookW / 2, y: top.book, w: bookW, h: bookH },
      box: { x: cx - boxW / 2, y: top.box, w: boxW, h: boxH }
    }
    let picture = wash(p, w, h) + floor(p, 0, w, h - 24, 24) + table(p, cx - (phone ? 140 : 170), top.table, phone ? 280 : 340, h - 24 - top.table) +
      shadow(p, cx, top.table + 1, boxW + 10, 4) + box(p, geometry.box.x, geometry.box.y, boxW, boxH, '2 kg box') + book(p, geometry.book.x, geometry.book.y, bookW, bookH) +
      (state.show === 'diagram' ? '' : text(cx + bookW / 2 + 8, top.book + 14, '1 kg book', { cls: 'st-tick st-halo' }))
    const loop = state.system === 'book' ? [geometry.book.x - 8, top.book - 8, bookW + 16, bookH + 14] :
      state.system === 'both' ? [geometry.box.x - 8, top.book - 10, boxW + 16, top.table - top.book + 14] : [geometry.box.x - 8, top.box - 5, boxW + 16, boxH + 10]
    const name = { box: 'the box', book: 'the book', both: 'book and box' }[state.system]
    const k = phone ? 2 : 2.3
    const forces = systemForces(state.system)
    const anchor = force => {
      const body = state.system === 'book' ? geometry.book : state.system === 'both' ? { x: geometry.box.x, y: top.book, w: boxW, h: top.table - top.book } : geometry.box
      if (force.at === 'centre') return [body.x + body.w / 2, body.y + body.h / 2]
      if (force.at === 'top') return [body.x + body.w / 2 + 30, body.y]
      return [body.x + body.w / 2 - 30, body.y + body.h]
    }
    let arrows = ''
    if (state.show === 'diagram') {
      for (const force of forces) {
        const [ax, ay] = anchor(force)
        const tableHidden = hide && force.by === 'table'
        arrows += arrow(ax, ay, ax, ay - force.fy * k, 'force', { width: 3 })
        // Labels sit outside the system, joined to their arrow by a faint leader, so none crosses the art or another arrow.
        const body = loop, side = force.at === 'bottom' ? -1 : 1, my = ay - force.fy * k / 2
        const lx = side < 0 ? body[0] - 10 : body[0] + body[2] + 10
        arrows += `<line class="st-leader q-force" x1="${ax + side * 4}" y1="${my}" x2="${lx - side * 3}" y2="${my}"/>` +
          (phone
            ? text(lx, my - 3, (state.system === 'both' ? `from ${force.by}:` : `${force.by} on ${force.on}:`), { anchor: side < 0 ? 'end' : 'start', q: 'force', ...halo }) + text(lx, my + 12, `${tableHidden ? '?' : fmt(Math.abs(force.fy))} N`, { anchor: side < 0 ? 'end' : 'start', q: 'force', ...halo })
            : text(lx, my + 4, `${force.by} on ${force.on}: ${tableHidden ? '?' : fmt(Math.abs(force.fy))} N`, { anchor: side < 0 ? 'end' : 'start', q: 'force', ...halo }))
      }
      if (state.system === 'both') arrows += text(cx, top.box + 4, 'book–box contact pair: internal, cancels', { anchor: 'middle', cls: 'st-tick st-halo' })
      if (state.pairs && state.system !== 'both') {
        for (const force of forces) {
          const partner = partnerOf(force)
          if (partner.on === 'Earth') {
            arrows += arrow(28, 236, 28, 236 - partner.fy * k * 0.6, 'force', { width: 2 }) + text(36, 244 - partner.fy * k * 0.3, `${partner.by} on Earth ${fmt(Math.abs(partner.fy))} N`, { q: 'force', cls: 'st-dashed st-halo' })
            continue
          }
          const [ax, ay] = anchor(force)
          const y0 = force.at === 'top' ? ay - 2 : ay + 2
          const tip = y0 - partner.fy * k * 0.6
          arrows += `<g class="st-dashed">${arrow(ax + 16, y0, ax + 16, tip, 'force', { width: 2 })}</g>` +
            (force.at === 'top' ? text(loop[0] + loop[2] + 10, tip - 2, `${partner.by} on ${partner.on}${phone ? '' : ' (partner)'}`, { q: 'force', cls: 'st-halo' })
              : text(ax + 24, tip + 12, `${partner.by} on ${partner.on}${phone ? '' : ' (partner)'}`, { q: 'force', cls: 'st-halo' }))
        }
      }
    }
    const scene = `<g class="${state.show === 'diagram' ? 'art-ghost' : ''}">${artDefs(p)}${picture}</g>` + lasso(...loop) +
      text(loop[0], loop[1] - 7, 'system: ' + name, { cls: 'art-lasso-label st-halo' }) + arrows

    // Free-body diagram: a dot and its arrows, plus a tally of who acts.
    const fh = 210, fx = phone ? 80 : 110, fy = 105
    let fbd = dot(fx, fy, 'st-fill q-neutral', 6) + text(fx - 12, fy + 4, name, { anchor: 'end', cls: 'st-tick' })
    let y = 40
    for (const force of forces) {
      const ox = force.at === 'top' ? 12 : force.at === 'bottom' ? -12 : 0, tip = fy - force.fy * k * 1.15
      fbd += arrow(fx + ox, fy, fx + ox, tip, 'force', { width: 3 }) +
        text(fx + ox + (ox < 0 ? -6 : 6), tip + (force.fy > 0 ? 10 : -2), hiddenNumber(force.fy, hide && force.by === 'table') + ' N', { anchor: ox < 0 ? 'end' : 'start', q: 'force', cls: 'st-halo' })
      fbd += text(phone ? 170 : 240, y, `${force.by} on ${force.on}`, { q: 'force' }) +
        text(w - 14, y, `${force.fy > 0 ? 'up' : 'down'} ${hiddenNumber(force.fy, hide && force.by === 'table')} N`, { anchor: 'end', cls: 'st-strong' })
      y += 24
    }
    const net = forces.reduce((sum, force) => sum + force.fy, 0)
    fbd += seg(phone ? 170 : 240, y - 12, w - 14, y - 12, 'st-axis') + text(phone ? 170 : 240, y + 6, 'net force', { cls: 'st-strong' }) +
      text(w - 14, y + 6, hide ? '?' : fmt(net) + ' N', { anchor: 'end', cls: 'st-strong' })

    const terms = forces.flatMap((force, i) => [...(i ? [mml.o(force.fy < 0 ? '−' : '+')] : force.fy < 0 ? [mml.o('−')] : []), mml.n(hide && force.by === 'table' ? '?' : Math.abs(force.fy), 'force')])
    const equation = mml.math(mml.row(mml.o('Σ'), mml.sub(mml.v('F', 'force'), mml.v('y')), mml.o('='), ...terms, mml.o('='), mml.v('m'), mml.sub(mml.v('a'), mml.v('y')), mml.o('='), mml.n(0), mml.u('N')))
    const list = forces.map(force => `${force.by} on ${force.on} ${force.fy > 0 ? 'up' : 'down'} ${hide && force.by === 'table' ? 'an unknown amount' : fmt(Math.abs(force.fy)) + ' N'}`).join('; ')
    const summary = `System: ${name}. ${state.show === 'diagram' ? 'Forces on it: ' + list + '.' : 'Showing the picture; choose “the forces” to take it apart.'}` +
      (state.pairs && state.system !== 'both' ? ' Their third-law partners act on the other objects.' : '')
    return {
      panels: [
        { id: 'scene', label: 'The stack', svg: svg(w, h, 'A book on a box on a table. ' + summary, scene) },
        { id: 'fbd', label: 'Free-body diagram', svg: svg(w, fh, 'Free-body diagram. ' + summary, fbd) }
      ], equation, summary
    }
  }
}

// A long equation stays on one row on a desktop and breaks after its first half on a phone.
const rotRows = (phone, first, rest) => phone ? [mml.row(...first), mml.row(...rest)] : [mml.row(...first, ...rest)]

// ---- 2. Components ------------------------------------------------------------------------------------------
const pull = {
  id: 'physics-components', title: 'Pull a crate with a tilted rope', legend: ['force', 'acceleration'],
  initial: { ...crateLesson, tilt: 0, show: 'diagram' },
  clock: () => ({ key: 'angle', min: 0, max: 70, step: 0.5, unit: '°', label: 'θ (rope angle above level)', speed: 8 }),
  controls: [
    { key: 'T', kind: 'select', label: 'Rope tension', options: [['13', '13 N (lesson)'], ['50', '50 N (steep pull)']] },
    { key: 'tilt', kind: 'range', label: 'Tilt the axes', min: 0, max: 60, step: 0.5, unit: '°' },
    { key: 'show', kind: 'select', label: 'Show', options: [['diagram', 'the forces'], ['picture', 'the picture']] }],
  normalize: state => ({ ...state, T: Number(state.T) }),
  steps: [
    { title: 'Sort every arrow into two columns', text: 'Weight, normal and friction each lie along one axis. Only the diagonal rope appears in both columns: (12, 5) N.', set: { angle: crateLesson.angle, tilt: 0, T: 13, show: 'diagram' } },
    { title: 'The vertical column', text: 'The crate stays on the floor, so its vertical acceleration is zero even as it speeds up. Predict the [[force:normal force]] for three rope angles before it is shown.', set: { angle: crateLesson.angle, tilt: 0, T: 13 } },
    { title: 'Flatten the rope', text: 'Pulled level, the full 13 N goes forward, but the floor now holds all 40 N and friction grows to about 4.6 N. The [[acceleration:acceleration]] is about 2.1 m/s².', set: { angle: 0, tilt: 0, T: 13, revealed: true } },
    { title: 'There is a best angle', text: 'Steeper pulls lose forward pull but save friction. On the floor $a(θ) = [T(cos θ + μ sin θ) − μmg]/m$, so $da/dθ = T/m (μ cos θ − sin θ)$, which is zero where $tan θ = μ$, near 6.5°. Scrub θ and watch the tangent to the [[acceleration:acceleration]] curve turn level.', set: { angle: 6.5, tilt: 0, T: 13, revealed: true } },
    { title: 'Tilt the axes, keep the physics', text: 'Turn the axes to lie along the rope. Now the rope sits in one column while weight, normal and friction each split. The net force is still 8 N forward, now shared as 7.4 N along $x′$ and −3.1 N along $y′$. Any axes work; level ones simply make $a_y = 0$. The new components are $Rᵀ(φ) F$ for the rotation $R(φ)$: an orthonormal change of basis, so $RᵀR = I$ and every length, the net force’s included, survives.', set: { angle: crateLesson.angle, tilt: crateLesson.angle, T: 13, revealed: true } }
  ],
  predict: {
    title: 'Predict the normal force',
    prompt: 'Set the floor’s push on the crate for each rope angle (13 N rope, 40 N weight).',
    when: state => state._step === 1,
    levels: () => [{ label: 'at 0°', min: 0, max: 50, step: 1 }, { label: 'at 22.6°', min: 0, max: 50, step: 1 }, { label: 'at 60°', min: 0, max: 50, step: 1 }],
    verdict(state, guesses) {
      const actual = [0, crateLesson.angle, 60].map(angle => pullModel({ ...state, angle }).N)
      const close = guesses.every((guess, i) => Math.abs(guess - actual[i]) <= 1.5)
      const flat = guesses.every(guess => guess === 40)
      return (close ? 'Well predicted. ' : flat ? 'The floor does not always hold the full weight. ' : '') +
        `The floor pushes ${actual.map(n => fmt(n, 1) + ' N').join(', ')}: N = 40 − ${fmt(state.T)} sin θ. As the rope tilts up it carries more of the weight, so the floor pushes less.`
    }
  },
  explain: {
    prompt: 'Why is the normal force less than the crate’s 40 N weight when the rope is tilted?',
    expert: 'The crate does not accelerate vertically, so the vertical forces balance. The rope’s upward component (5 N) shares the job of holding the crate up with the floor, leaving the floor to supply 40 − 5 = 35 N.',
    ideas: [
      { text: 'Vertical acceleration is zero, so vertical forces balance.', words: ['zero', 'balance', 'cancel', 'no vertical'] },
      { text: 'The rope has an upward component.', words: ['upward component', 'vertical component', 'pulls up', 'lift', 'sin'] },
      { text: 'So the floor needs to push less: $N = mg − T sin θ$.', words: ['less', 'smaller', 'reduce', '35'] }
    ]
  },
  python: {
    names: ['T', 'angle', 'mu'],
    code: state => `from math import cos, sin, radians\n# Rope tension (N), angle above level (degrees), sliding friction coefficient.\nT = ${state.T}\nangle = ${fmt(state.angle, 2)}\nmu = ${fmt(state.mu, 4)}\n\nN = max(0, 40 - T * sin(radians(angle)))\nprint("N =", round(N, 2), "a =", round((T * cos(radians(angle)) - mu * N) / 4, 2))`,
    read({ T, angle, mu }) {
      if (![T, angle, mu].every(Number.isFinite) || T <= 0 || T > 60 || angle < 0 || angle > 70 || mu < 0 || mu > 1) return 'Keep T between 0 and 60 N, the angle between 0° and 70°, and mu between 0 and 1.'
      return { T, angle, mu }
    }
  },
  view(state, { w }) {
    const phone = w < 400, h = 250, p = 'pull'
    const { T, angle, mu, tilt } = state
    const model = pullModel(state)
    const hide = this.predict.when(state) && !state.revealed
    const ground = 196, s = 84, cx = phone ? 140 : 190, cy = ground - s / 2
    const k = T > 20 ? 1.4 : 2.2
    const ropeLength = phone ? 120 : 170
    const rx = cx + s / 2, ry = cy - 6
    const ex = rx + ropeLength * Math.cos(angle * deg), ey = ry - ropeLength * Math.sin(angle * deg)
    let picture = wash(p, w, h) + floor(p, 0, w, ground, 30) + shadow(p, cx, ground + 1, s + 14, 5) + crate(p, cx - s / 2, ground - s, s) + rope(rx, ry, ex, ey) + `<circle class="art-rope" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="4"/>` +
      text(ex + 8, ey + 4, 'to the puller', { cls: 'st-tick st-halo' })
    let arrows = ''
    if (state.show === 'diagram') {
      const vec = (x0, y0, [fx, fy], label, dx = 8, dy = 4, anchor = 'start') => arrow(x0, y0, x0 + fx * k, y0 - fy * k, 'force', { width: 3 }) + text(x0 + fx * k + dx, y0 - fy * k + dy, label, { anchor, q: 'force', ...halo })
      arrows += vec(cx, cy, [0, -40], 'weight 40 N', 8, -6)
      arrows += vec(cx - 18, ground, [0, model.N], 'normal ' + (hide ? '?' : fmt(model.N, 1)) + ' N', -8, 12, 'end')
      arrows += vec(cx - s / 2 + 4, ground - 3, [-model.f, 0], 'friction ' + (hide ? '?' : fmt(model.f, 1)) + ' N', -4, -8, 'end')
      arrows += vec(rx, ry, [model.tx, model.ty], 'rope ' + fmt(T) + ' N', 6, -6)
      // Rope components along the chosen axes, dashed.
      const [cxp, cyp] = components([model.tx, model.ty], tilt)
      const ux = [Math.cos(tilt * deg), Math.sin(tilt * deg)], uy = [-Math.sin(tilt * deg), Math.cos(tilt * deg)]
      const px = rx + cxp * ux[0] * k, py = ry - cxp * ux[1] * k
      arrows += `<g class="st-dashed st-faint">${arrow(rx, ry, px, py, 'force', { width: 2 })}${arrow(px, py, px + cyp * uy[0] * k, py - cyp * uy[1] * k, 'force', { width: 2 })}</g>`
      // The axes themselves, centred on the crate.
      const L = 46
      arrows += `<g class="st-axes">${arrow(cx, cy, cx + L * ux[0], cy - L * ux[1], 'time', { width: 1.5, head: 7 })}${arrow(cx, cy, cx + L * uy[0], cy - L * uy[1], 'time', { width: 1.5, head: 7 })}</g>` +
        text(cx + (L + 8) * ux[0], cy - (L + 8) * ux[1] + 4, tilt ? 'x′' : 'x', { cls: 'st-tick st-halo' }) + text(cx + (L + 6) * uy[0] - 4, cy - (L + 6) * uy[1], tilt ? 'y′' : 'y', { cls: 'st-tick st-halo' })
      if (model.lifts) arrows += text(cx, 26, 'The rope lifts more than the weight: the crate leaves the floor.', { anchor: 'middle', cls: 'st-strong st-halo' })
    }
    const scene = `<g class="${state.show === 'diagram' ? 'art-ghost' : ''}">${artDefs(p)}${picture}</g>` + arrows

    // Columns: every force's component along x and y (or x′ and y′), as bars from a shared zero.
    const rows = [['rope', [model.tx, model.ty]], ['friction', [-model.f, 0]], ['weight', [0, -40]], ['normal', [0, model.N]]]
      .map(([label, vector]) => [label, components(vector, tilt), label === 'normal' || label === 'friction'])
    const netVec = components([model.tx - model.f, model.ty + model.N - 40], tilt)
    const ch = 236, colW = (w - 100) / 2, scale = (colW / 2 - 36) / (T > 20 ? 55 : 42)
    let cols = text(100 + colW / 2, 36, tilt ? 'along x′' : 'horizontal (x)', { anchor: 'middle', cls: 'st-strong' }) + text(100 + colW * 1.5, 36, tilt ? 'along y′' : 'vertical (y)', { anchor: 'middle', cls: 'st-strong' })
    const zero = [100 + colW / 2, 100 + colW * 1.5]
    cols += seg(zero[0], 44, zero[0], ch - 8, 'st-axis') + seg(zero[1], 44, zero[1], ch - 8, 'st-axis')
    const all = [...rows, ['net', netVec, false]]
    all.forEach(([label, [a, b], hideable], i) => {
      const y = 62 + i * 34
      cols += text(8, y + 5, label, { q: label === 'net' ? 'acceleration' : 'force', cls: label === 'net' ? 'st-strong' : '' })
      for (const [col, value] of [[0, a], [1, b]]) {
        const masked = hide && hideable
        if (Math.abs(value) > 0.05 && !masked) cols += `<rect class="st-bar q-${label === 'net' ? 'acceleration' : 'force'}" x="${(Math.min(zero[col], zero[col] + value * scale)).toFixed(1)}" y="${y - 7}" width="${Math.abs(value * scale).toFixed(1)}" height="14" rx="3"/>`
        cols += text(zero[col] + (value >= 0 ? 6 : -6) + (value >= 0 ? Math.abs(value) * scale : -Math.abs(value) * scale) * (masked ? 0 : 1), y + 5, masked ? '?' : Math.abs(value) < 0.05 ? '0' : signed(value, 1), { anchor: value >= 0 ? 'start' : 'end', cls: 'st-tick' })
      }
    })

    // Sweep: acceleration and normal force against rope angle.
    const angles = ticks(0, 70, 1)
    const curve = angles.map(a => pullModel({ ...state, angle: a }))
    const ar = niceRange(curve.map(c => c.ax), 0.1)
    const A = plot({ w, h: 140, x: [0, 70], y: [Math.min(0, ar.min), ar.max], xTicks: ticks(0, 70, 10), yTicks: ticks(Math.min(0, ar.min), ar.max, ar.step), xLabel: 'θ (°)', yLabel: 'forward a (m/s²)' })
    let sweep = A.frame + poly(angles.map((a, i) => [A.X(a), A.Y(curve[i].ax)]), 'st-line q-acceleration') + dot(A.X(angle), A.Y(model.ax), 'st-fill q-acceleration') + A.cursor(angle)
    // Tangent to a(θ) while the crate stays on the floor: its slope is da/dθ, zero at the best angle.
    const slope = model.N > 0 ? T * (mu * Math.cos(angle * deg) - Math.sin(angle * deg)) / 4 : null
    if (slope !== null && !hide) {
      const perDeg = slope * deg, a0 = Math.max(0, angle - 12), a1 = Math.min(70, angle + 12)
      sweep += seg(A.X(a0), A.Y(model.ax + perDeg * (a0 - angle)), A.X(a1), A.Y(model.ax + perDeg * (a1 - angle)), 'st-line q-acceleration st-thin st-faint')
    }
    if (model.best < 70 && T <= 20) sweep += seg(A.X(model.best), A.Y(ar.max), A.X(model.best), A.Y(Math.min(0, ar.min)), 'st-guide') + text(A.X(model.best) + 4, 30, 'best: tan θ = μ', { cls: 'st-tick' })
    const nr = niceRange([40], 0.15)
    const Nn = plot({ w, h: 120, x: [0, 70], y: [0, nr.max], xTicks: ticks(0, 70, 10), yTicks: ticks(0, nr.max, 20), xLabel: 'θ (°)', yLabel: 'normal force (N)' })
    const nPlot = hide ? Nn.frame + text(w / 2, 70, 'Hidden until you predict', { anchor: 'middle', cls: 'st-tick' }) :
      Nn.frame + poly(angles.map((a, i) => [Nn.X(a), Nn.Y(curve[i].N)]), 'st-line q-force') + dot(Nn.X(angle), Nn.Y(model.N), 'st-fill q-force') + Nn.cursor(angle)
    sweep += `<g transform="translate(0 140)">${nPlot}</g>`

    const n = v => mml.n(v, 'force'), hideN = hide ? mml.n('?', 'force') : n(fmt(model.N, 1))
    const rows2 = tilt ? [
      mml.row(mml.o('Σ'), mml.sub(mml.v('F', 'force'), mml.v('x′')), mml.o('='), ...rows.flatMap(([, [a]], i) => [...(i ? [mml.o(a < 0 ? '−' : '+')] : a < 0 ? [mml.o('−')] : []), hide && i > 0 && i !== 2 ? mml.n('?') : n(fmt(Math.abs(a), 1))]), mml.o('='), mml.n(signed(netVec[0], 1), 'acceleration'), mml.u('N')),
      mml.row(mml.o('Σ'), mml.sub(mml.v('F', 'force'), mml.v('y′')), mml.o('='), ...rows.flatMap(([, [, b]], i) => [...(i ? [mml.o(b < 0 ? '−' : '+')] : b < 0 ? [mml.o('−')] : []), hide && i > 0 && i !== 2 ? mml.n('?') : n(fmt(Math.abs(b), 1))]), mml.o('='), mml.n(signed(netVec[1], 1), 'acceleration'), mml.u('N')),
      ...rotRows(phone, [mml.col([mml.sub(mml.v('F', 'force'), mml.v('x′')), mml.sub(mml.v('F', 'force'), mml.v('y′'))]), mml.o('='), mml.sup(mml.v('R'), mml.up('T')), mml.paren(mml.v('φ')), mml.vec('F', 'force')], [mml.o('='),
        mml.matrix([[fmt(Math.cos(tilt * deg), 3), fmt(Math.sin(tilt * deg), 3)], [fmt(-Math.sin(tilt * deg), 3), fmt(Math.cos(tilt * deg), 3)]].map(row => row.map(x => mml.n(x)))),
        mml.col([signed(model.tx - model.f, 1), signed(model.ty + model.N - 40, 1)], 'acceleration'), mml.o('='), mml.col([signed(netVec[0], 1), signed(netVec[1], 1)], 'acceleration')]),
      mml.row(mml.sup(mml.v('R'), mml.up('T')), mml.v('R'), mml.o('='), mml.v('I'), mml.gap, mml.o('⇒'), mml.o('|'), mml.vec('F', 'force'), mml.o('|'), mml.o('='), mml.n(fmt(Math.hypot(...netVec), 2), 'acceleration'), mml.u('N'), mml.sp, mml.t('in both bases'))
    ] : [
      mml.row(n(fmt(model.tx, 1)), mml.o('−'), hide ? mml.n('?', 'force') : n(fmt(model.f, 1)), mml.o('='), mml.n(4), mml.sub(mml.v('a', 'acceleration'), mml.v('x')), mml.gap, mml.sub(mml.v('a', 'acceleration'), mml.v('x')), mml.o('='), mml.n(hide ? '?' : fmt(model.ax, 2), 'acceleration'), mml.u('m/s²')),
      mml.row(hideN, mml.o('+'), n(fmt(model.ty, 1)), mml.o('−'), n(40), mml.o('='), mml.n(4), mml.paren(mml.n(model.lifts ? fmt(model.ay, 2) : 0, 'acceleration'))),
      ...(slope !== null && !hide ? [mml.row(mml.frac(mml.row(mml.d(mml.v('a', 'acceleration'))), mml.row(mml.d(mml.v('θ')))), mml.o('='), mml.frac(mml.v('T'), mml.v('m')), mml.paren(mml.row(mml.v('μ'), mml.up('cos'), mml.v('θ'), mml.o('−'), mml.up('sin'), mml.v('θ'))),
        mml.o('='), mml.n(signed(slope, 2), 'acceleration'), mml.u('m/s² per rad'), mml.gap, mml.t(Math.abs(slope) < 0.03 ? 'level: the best angle' : slope > 0 ? 'still rising' : 'past the peak'))] : [])
    ]
    const equation = mml.math(...rows2)
    const summary = `Rope ${fmt(T)} N at ${fmt(angle, 1)}° pulls ${fmt(model.tx, 1)} N forward and ${fmt(model.ty, 1)} N up. ` +
      (hide ? 'The normal force and friction are hidden until you predict.' : model.lifts ? 'It lifts the crate off the floor.' :
        `The floor pushes ${fmt(model.N, 1)} N, friction is ${fmt(model.f, 1)} N, and the crate accelerates at ${fmt(model.ax, 2)} m/s².`) +
      (tilt ? ` Axes tilted ${fmt(tilt, 1)}°: the same forces, re-expressed.` : '')
    return {
      panels: [
        { id: 'scene', label: 'The crate', svg: svg(w, h, 'A crate pulled by a tilted rope. ' + summary, scene) },
        { id: 'columns', label: 'Two columns', svg: svg(w, ch, 'Each force split into components along the two axes. ' + summary, cols) },
        { id: 'sweep', label: 'Angle sweep', svg: svg(w, 260, `Forward acceleration and normal force against rope angle, now at ${fmt(angle, 1)}°.`, sweep) }
      ], equation, summary
    }
  }
}

// ---- 3. Static or sliding? ----------------------------------------------------------------------------------
const contact = {
  id: 'physics-contact', title: 'Push until it slips', legend: ['force', 'acceleration'],
  initial: { P: 7, ...boxLesson },
  clock: () => ({ key: 'P', min: 0, max: 40, step: 0.5, unit: 'N', label: 'P (push)', speed: 6 }),
  steps: [
    { title: 'A small push, a small friction', text: 'Push with 7 N and the box stays put. Static [[force:friction]] supplies exactly 7 N, no more. The magnified contact shows the surface bumps just beginning to strain.', set: { P: 7 } },
    { title: 'Friction matches the push', text: 'At 20 N the box still rests. Predict the friction for a 20 N and a 30 N push before the stage reveals it.', set: { P: 20 } },
    { title: 'The limit', text: 'Static friction can grow only to $μ_s N = 0.5 × 50$ = 25 N. That is a ceiling, not the value it always has.', set: { P: 25, revealed: true } },
    { title: 'Past the limit, it slides', text: 'At 30 N the contact gives way. Kinetic [[force:friction]] is $μ_k N$ = 15 N, so the net force is 15 N and the [[acceleration:acceleration]] 3 m/s².', set: { P: 30, revealed: true } },
    { title: 'Why heavy boxes lurch', text: 'Just before slipping friction is 25 N; just after it is 15 N. The sudden 10 N drop is the lurch you feel. Try the lab: it takes 25 N to start the box but only 15 N to keep it going.', set: { P: 25.5, revealed: true } }
  ],
  predict: {
    title: 'Predict the friction',
    prompt: 'How large is the friction force for each push?',
    when: state => state._step === 1,
    levels: () => [{ label: '20 N push', min: 0, max: 30, step: 1 }, { label: '30 N push', min: 0, max: 30, step: 1 }],
    // Judged against the stage's current model, so a Python edit to m or μ changes the right answers too.
    verdict(state, guesses) {
      return [20, 30].map((P, i) => {
        const model = pushModel(P, state), guess = guesses[i], right = Math.abs(guess - model.f) < 0.5
        if (model.slides) return right ? `Right for ${P} N: past the ${fmt(model.limit)} N limit the box slides and kinetic friction is ${fmt(model.kinetic)} N.` :
          `At ${P} N the box slips (${P} > ${fmt(model.limit)}), so kinetic friction applies: ${fmt(state.muK)} × ${fmt(model.N)} = ${fmt(model.kinetic)} N, not ${fmt(guess)} N.`
        if (right) return `Right for ${P} N: the box stays at rest and static friction matches the push.`
        if (Math.abs(guess - model.limit) < 0.5) return `At ${P} N friction is not ${fmt(model.limit)} N: that is only the most static friction can give. Use it here and the box would accelerate backwards.`
        return `At ${P} N friction is exactly ${P} N, not ${fmt(guess)} N, because the box stays at rest (the limit is ${fmt(model.limit)} N).`
      }).join(' ')
    }
  },
  explain: {
    prompt: 'Why is the friction 20 N, not 25 N, when a 20 N push leaves the box at rest?',
    expert: 'The box stays at rest, so the net horizontal force is zero and static friction must exactly cancel the 20 N push. Static friction adjusts to whatever is needed, up to its limit $μ_s N$ = 25 N; the limit is a ceiling, not its value.',
    ideas: [
      { text: 'At rest, the net force is zero, so friction cancels the push.', words: ['rest', 'zero', 'cancel', 'balance', 'equal'] },
      { text: 'Static friction only supplies as much as needed.', words: ['need', 'adjust', 'match', 'only as much'] },
      { text: '25 N ($μ_s N$) is the maximum, not the value.', words: ['max', 'limit', 'up to', 'ceiling', 'most'] }
    ]
  },
  labs: [{ kind: 'slip', title: 'Keep it sliding', brief: 'Push the box with the slider. Break it free, then find the push that keeps it sliding at a steady speed. Watch the friction line.' }],
  python: {
    names: ['m', 'mu_s', 'mu_k'],
    code: state => `# Box mass (kg) and friction coefficients.\nm = ${state.m}\nmu_s = ${state.muS}\nmu_k = ${state.muK}\n\nN = m * 10\nprint("starts sliding above", mu_s * N, "N; slides against", mu_k * N, "N")`,
    read({ m, mu_s, mu_k }) {
      if (![m, mu_s, mu_k].every(Number.isFinite) || m < 0.5 || m > 15 || mu_s < 0 || mu_s > 1 || mu_k < 0 || mu_k > mu_s) return 'Keep m between 0.5 and 15 kg and 0 ≤ mu_k ≤ mu_s ≤ 1.'
      return { m, muS: mu_s, muK: mu_k }
    }
  },
  view(state, { w }) {
    const phone = w < 400, h = 250, p = 'push'
    const { P } = state
    const model = pushModel(P, state)
    const hide = this.predict.when(state) && !state.revealed
    const ground = 200, s = 92, cx = phone ? 168 : 250, cy = ground - s / 2
    const k = phone ? 1.4 : 1.8
    let picture = wash(p, w, h) + floor(p, 0, w, ground, 50) + shadow(p, cx, ground + 1, s + 10, 5) + box(p, cx - s / 2, ground - s, s, s, fmt(state.m) + ' kg') +
      worker(cx - s / 2 - 2, cy - 2, 1, Math.min(1, P / 30)) + hand(cx - s / 2, cy - 4, 1, { arm: 28 })
    if (model.slides) picture += `<path class="st-guide" d="M${cx - s / 2 - 70},${ground - 20}h-40M${cx - s / 2 - 76},${ground - 40}h-30M${cx - s / 2 - 72},${ground - 60}h-36"/>`
    const inset = phone ? [w - 56, 58, 42] : [w - 84, 70, 56]
    const shear = model.limit > 0 ? Math.min(1, model.f / model.limit) : 0
    picture += seg(cx + 10, ground - 2, inset[0] - inset[2] * 0.7, inset[1] + inset[2] * 0.7, 'st-guide') +
      contactInset(inset[0], inset[1], inset[2], { load: 0.6, shear, slip: model.slides, p }) +
      text(inset[0], inset[1] + inset[2] + 16, model.slides ? 'bumps skip past' : P > 0 ? 'bumps strain' : 'at rest', { anchor: 'middle', cls: 'st-tick st-halo' })
    let arrows = arrow(cx - s / 2 - P * k - 2, cy + 22, cx - s / 2 - 2, cy + 22, 'force', { width: 3.5 }) + text(cx - s / 2 - 8, ground + 38, 'push ' + fmt(P) + ' N →', { anchor: 'end', q: 'force', ...halo })
    arrows += arrow(cx, ground - 2, cx - model.f * k, ground - 2, 'force', { width: 3 }) +
      text(cx - model.f * k / 2, ground + 18, 'friction ' + (hide ? '?' : fmt(model.f, 1) + ' N'), { anchor: 'middle', q: 'force', ...halo })
    if (model.slides) arrows += arrow(cx, cy - s / 2 - 12, cx + model.a * 14, cy - s / 2 - 12, 'acceleration', { width: 3 }) + text(cx + model.a * 14 + 6, cy - s / 2 - 8, 'a = ' + fmt(model.a, 1) + ' m/s²', { q: 'acceleration', ...halo })
    const scene = artDefs(p) + picture + arrows

    // Friction against push, as you push harder from rest.
    const top = Math.max(30, Math.ceil(model.limit / 5) * 5 + 5), maxP = Math.max(40, Math.ceil(model.limit * 1.6 / 5) * 5)
    const G = plot({ w, h: 220, x: [0, maxP], y: [0, top], xTicks: ticks(0, maxP, 5), yTicks: ticks(0, top, 5), xLabel: 'push P (N)', yLabel: 'friction (N)' })
    let graph = G.frame
    graph += area([[G.X(0), G.Y(0)], [G.X(model.limit), G.Y(model.limit)], [G.X(model.limit), G.Y(0)]], 'st-area q-force')
    graph += seg(G.X(0), G.Y(model.limit), G.X(maxP), G.Y(model.limit), 'st-guide') + text(G.X(maxP) - 2, G.Y(model.limit) - 6, 'static limit μ_s N', { anchor: 'end', cls: 'st-tick' })
    if (!hide) {
      graph += seg(G.X(0), G.Y(0), G.X(model.limit), G.Y(model.limit), 'st-line q-force') + seg(G.X(model.limit), G.Y(model.kinetic), G.X(maxP), G.Y(model.kinetic), 'st-line q-force')
      graph += seg(G.X(model.limit), G.Y(model.limit), G.X(model.limit), G.Y(model.kinetic), 'st-line st-thin q-force') + text(G.X(model.limit) + 6, G.Y((model.limit + model.kinetic) / 2) + 4, 'the lurch', { q: 'force' })
      graph += text(G.X(model.limit / 2) + 6, G.Y(model.limit / 2) - 8, 'static: matches the push', { cls: 'st-tick' }) + text(G.X(maxP) - 2, G.Y(model.kinetic) + 16, 'kinetic μ_k N', { anchor: 'end', cls: 'st-tick' })
      graph += dot(G.X(P), G.Y(model.f), 'st-fill q-force')
    } else graph += text(G.X(maxP / 2), G.Y(top / 2), 'Hidden until you predict', { anchor: 'middle', cls: 'st-tick' })
    graph += G.cursor(P)

    const F = v => mml.n(v, 'force')
    const equation = model.slides ?
      mml.math(mml.row(mml.sub(mml.v('f', 'force'), mml.v('k')), mml.o('='), mml.sub(mml.v('μ'), mml.v('k')), mml.v('N'), mml.o('='), mml.n(state.muK), mml.o('×'), mml.n(model.N), mml.o('='), F(model.kinetic), mml.u('N')),
        mml.row(mml.v('a', 'acceleration'), mml.o('='), mml.frac(mml.row(F(P), mml.o('−'), F(model.kinetic)), mml.n(state.m)), mml.o('='), mml.n(fmt(model.a, 2), 'acceleration'), mml.u('m/s²'))) :
      mml.math(mml.row(mml.sub(mml.v('f', 'force'), mml.v('s')), mml.o('='), hide ? F('?') : F(fmt(P, 1)), mml.u('N'), mml.o('≤'), mml.sub(mml.v('μ'), mml.v('s')), mml.v('N'), mml.o('='), F(model.limit), mml.u('N')),
        mml.row(mml.v('a', 'acceleration'), mml.o('='), mml.n(0, 'acceleration'), mml.t('  (static: friction cancels the push)')))
    const summary = `Push ${fmt(P)} N. ` + (hide ? 'Friction is hidden until you predict.' : model.slides ?
      `That is past the ${fmt(model.limit)} N limit: the box slides against ${fmt(model.kinetic)} N of kinetic friction and accelerates at ${fmt(model.a, 2)} m/s².` :
      `The box stays at rest; static friction is ${fmt(P)} N, within its ${fmt(model.limit)} N limit.`)
    return {
      panels: [
        { id: 'scene', label: 'The push', svg: svg(w, h, 'A worker pushes a box; a magnified circle shows the contact. ' + summary, scene) },
        { id: 'graph', label: 'Friction graph', svg: svg(w, 220, `Friction against push: rises with the push up to ${fmt(model.limit)} N, then drops to ${fmt(model.kinetic)} N once sliding.`, graph) }
      ], equation, summary
    }
  }
}

// ---- 4. Round the curve -------------------------------------------------------------------------------------
const circular = {
  id: 'physics-circular', title: 'A car on a level curve', legend: ['velocity', 'acceleration', 'force'],
  initial: { v: 10, t: 2, dt: 3 },
  clock: state => ({ key: 't', min: 0, max: Math.min(2 * Math.PI * curveLesson.r / Number(state.v), leavesRoad(Number(state.v))), step: 0.05, unit: 's', label: 't (time)', speed: 3 }),
  normalize: state => ({ ...state, v: Number(state.v) }),
  controls: [
    { key: 'v', kind: 'select', label: 'Speed', options: [['10', '10 m/s'], ['20', '20 m/s']] },
    { key: 'dt', kind: 'range', label: 'Δt for Δv', min: 0.25, max: 6, step: 0.25, unit: ' s' }],
  steps: [
    { title: 'Velocity is tangent', text: 'At every instant the [[velocity:velocity]] points along the road, at a steady 10 m/s. Its size never changes; its direction always does.', set: { v: 10, t: 2, dt: 3, _tab: 'scene' } },
    { title: 'Compare two velocities', text: 'Put the velocities at t and t + Δt tail to tail. The [[acceleration:change Δv]] between them points roughly toward the centre.', set: { v: 10, t: 2, dt: 3, _tab: 'dv' } },
    { title: 'Shrink the interval', text: 'Make $Δt$ small and $Δv$ points straight at the centre. Its rate, $Δv/Δt$, settles on $v²/r$ = 2 m/s²: the [[acceleration:inward acceleration]].', set: { v: 10, t: 2, dt: 0.25, _tab: 'dv' } },
    { title: 'Friction points in; nothing points out', text: 'Predict how hard the road must push sideways at 10 and at 20 m/s before it is shown. The only horizontal [[force:force]] on the car is the road’s friction on the tyres.', set: { v: 10, t: 4, dt: 1, _tab: 'need' } },
    { title: 'Twice the speed, four times the grip', text: 'At 20 m/s the car needs 8000 N, but these tyres grip up to about 7000 N ($μ_s ≈ 0.7$). It follows the tightest circle the grip allows, 57 m, and runs off the road.', set: { v: 20, t: 1.2, dt: 1, revealed: true, _tab: 'scene' } }
  ],
  predict: {
    title: 'Predict the grip',
    prompt: 'How large must the inward force on the 1000 kg car be?',
    when: state => state._step === 3,
    levels: () => [{ label: 'at 10 m/s (N)', min: 0, max: 10000, step: 500 }, { label: 'at 20 m/s (N)', min: 0, max: 10000, step: 500 }],
    verdict(state, [low, high]) {
      const doubled = Math.abs(high - 2 * low) < 1 && low > 0
      return (low === 2000 && high === 8000 ? 'Exactly: 2000 N and 8000 N. ' : '') +
        'F = m v² / r: 1000 × 10² / 50 = 2000 N, and 1000 × 20² / 50 = 8000 N. ' +
        (doubled ? 'You doubled it, but speed is squared: twice the speed needs four times the force.' : 'Doubling the speed quadruples the force.')
    }
  },
  explain: {
    prompt: 'The car’s speed never changes. Why does it still need a force, and which way does it point?',
    expert: 'Velocity includes direction, and the car’s direction changes all the time, so it accelerates toward the centre at $v²/r$. By Newton’s second law something must supply an inward net force; on a level road that is static friction from the road on the tyres. No outward force acts: the outward “throw” you feel is your body continuing straight.',
    ideas: [
      { text: 'Velocity changes direction, so the car accelerates.', words: ['direction', 'changing velocity', 'velocity changes'] },
      { text: 'The acceleration points toward the centre, size $v²/r$.', words: ['centre', 'center', 'inward', 'v²/r', 'v\\^2'] },
      { text: 'Friction from the road supplies the inward force.', words: ['friction', 'tyre', 'tire', 'grip', 'road'] },
      { text: 'There is no outward force.', words: ['no outward', 'not outward', 'centrifugal', 'straight line', 'inertia'] }
    ]
  },
  sonify: state => state.v,
  labs: [{ kind: 'cut', title: 'Cut the string', brief: 'A 0.5 kg puck whirls at 4 m/s on a 2 m string. Predict its path when the string is cut, then cut it whenever you like.' }],
  python: {
    names: ['m', 'r', 'v', 'mu_s'],
    code: state => `# Car mass (kg), curve radius (m), speed (m/s), grip coefficient.\nm = 1000\nr = 50\nv = ${state.v}\nmu_s = 0.7\n\nneed = m * v**2 / r\nprint("needs", need, "N; grip up to", mu_s * m * 10, "N")`,
    read({ m, r, v, mu_s }) {
      if (m !== 1000 || r !== 50 || mu_s !== 0.7) return 'This stage draws the lesson’s car and road (m = 1000, r = 50, mu_s = 0.7); change v to 10 or 20.'
      if (v !== 10 && v !== 20) return 'Choose v = 10 or v = 20 m/s.'
      return { v, t: 0 }
    }
  },
  view(state, { w }) {
    const phone = w < 400, p = 'curve', h = phone ? 300 : 300
    const { v, t, dt } = state
    const hide = this.predict.when(state) && !state.revealed
    const model = curveModel(v)
    const R = phone ? 100 : 112, cx = phone ? 150 : 190, cy = 150, sc = R / curveLesson.r
    const X = x => cx + x * sc, Y = y => cy - y * sc
    const pos = carAt(v, t)
    const roadW = curveLesson.roadHalf * 2 * sc
    let picture = wash(p, w, h) + artDefs(p) +
      `<circle cx="${cx}" cy="${cy}" r="${R}" class="art-road-ring" stroke="url(#${p}-road)" stroke-width="${roadW.toFixed(1)}" fill="none"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${(R + roadW / 2).toFixed(1)}" class="art-kerb"/><circle cx="${cx}" cy="${cy}" r="${(R - roadW / 2).toFixed(1)}" class="art-kerb"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${R}" class="art-lane"/>` + pin(cx, cy) + text(cx + 8, cy - 8, 'centre', { cls: 'st-tick st-halo' })
    if (!model.holds) {
      const centre = curveLesson.r - model.path
      picture += `<circle class="st-guide" cx="${X(centre).toFixed(1)}" cy="${cy}" r="${(model.path * sc).toFixed(1)}" fill="none"/>`
    }
    // Trail of where the car has been, every half second.
    for (let s = 0; s < t; s += 0.5) { const q = carAt(v, s); picture += dot(X(q.x), Y(q.y), 'st-fill q-velocity st-faint', 2.2) }
    const heading = -pos.heading
    picture += carTop(X(pos.x), Y(pos.y), heading, phone ? 0.9 : 1)
    const ux = Math.cos(pos.heading), uy = Math.sin(pos.heading)
    const vs = phone ? 4.5 : 5.5
    let arrows = `<g class="st-dashed st-faint">${seg(X(pos.x), Y(pos.y), X(pos.x + ux * 60), Y(pos.y + uy * 60), 'st-line q-velocity st-thin')}</g>`
    arrows += arrow(X(pos.x), Y(pos.y), X(pos.x) + ux * v * vs, Y(pos.y) - uy * v * vs, 'velocity', { width: 3 }) +
      text(X(pos.x) + ux * v * vs + 6, Y(pos.y) - uy * v * vs, 'v = ' + fmt(v) + ' m/s', { q: 'velocity', ...halo })
    const centreOfPath = [curveLesson.r - model.path, 0]
    const inx = centreOfPath[0] - pos.x, iny = centreOfPath[1] - pos.y, inl = Math.hypot(inx, iny)
    const fLen = Math.min(model.need, model.grip) / (phone ? 75 : 60)
    arrows += arrow(X(pos.x), Y(pos.y), X(pos.x) + inx / inl * fLen, Y(pos.y) - iny / inl * fLen, 'force', { width: 3 }) +
      text(X(pos.x) + inx / inl * fLen * 0.5 + 6, Y(pos.y) - iny / inl * fLen * 0.5 + 14, 'friction ' + (hide ? '?' : fmt(Math.min(model.need, model.grip)) + ' N'), { q: 'force', ...halo })
    if (!model.holds) arrows += text(phone ? 8 : w - 12, h - 14, t >= leavesRoad(v) - 0.05 ? 'Off the road: the grip ran out.' : 'Needs 8000 N, grip gives 7000 N: running wide', { anchor: phone ? 'start' : 'end', cls: 'st-strong st-halo' })
    const scene = picture + arrows

    // Δv construction: v(t) and v(t+Δt) tail to tail, and the arrow between their tips.
    const d = deltaV(v, t, dt, model.path)
    const dvh = phone ? 350 : 240, ox = phone ? 190 : 170, oy = phone ? 120 : 150, ds = (phone ? 75 : 110) / v
    let dv = dot(ox, oy, 'st-fill q-neutral', 3)
    dv += arrow(ox, oy, ox + d.v1[0] * ds, oy - d.v1[1] * ds, 'velocity', { width: 2.5 }) + text(ox + d.v1[0] * ds - 8, oy - d.v1[1] * ds - 6, 'v(t)', { anchor: 'end', q: 'velocity' })
    dv += `<g class="st-faint">${arrow(ox, oy, ox + d.v2[0] * ds, oy - d.v2[1] * ds, 'velocity', { width: 2.5 })}</g>` + text(ox + d.v2[0] * ds - 8, oy - d.v2[1] * ds + 14, 'v(t+Δt)', { anchor: 'end', q: 'velocity' })
    dv += arrow(ox + d.v1[0] * ds, oy - d.v1[1] * ds, ox + d.v2[0] * ds, oy - d.v2[1] * ds, 'acceleration', { width: 3 })
    const mid = v * t / model.path
    dv += `<g class="st-dashed">${seg(ox + d.v1[0] * ds, oy - d.v1[1] * ds, ox + d.v1[0] * ds - Math.cos(mid) * 50, oy - d.v1[1] * ds + Math.sin(mid) * 50, 'st-guide')}</g>`
    const tx0 = phone ? 16 : 330, ty = phone ? 170 : 0
    dv += text(tx0, ty + 50, 'Δv = ' + fmt(d.size, 2) + ' m/s', { q: 'acceleration', cls: 'st-strong' }) + text(tx0, ty + 74, 'over Δt = ' + fmt(dt) + ' s', { cls: 'st-tick' }) +
      text(tx0, ty + 102, 'Δv/Δt = ' + fmt(d.rate, 2) + ' m/s²', { q: 'acceleration' }) + text(tx0, ty + 126, 'v²/r = ' + fmt(model.holds ? v * v / curveLesson.r : model.grip / curveLesson.m, 2) + ' m/s²', { cls: 'st-tick' }) +
      text(tx0, ty + 154, fmt(d.off, 1) + '° from the centre at t', { cls: 'st-tick' }) + text(tx0, ty + 172, '(dashed: toward the centre at t)', { cls: 'st-tick' })

    // How much grip each speed needs.
    const N = plot({ w, h: 200, x: [0, 25], y: [0, 12000], xTicks: ticks(0, 25, 5), yTicks: ticks(0, 12000, 4000), xLabel: 'speed (m/s)', yLabel: 'inward force needed (N)' })
    const speeds = ticks(0, 25, 0.5)
    let need = N.frame + seg(N.X(0), N.Y(model.grip), N.X(25), N.Y(model.grip), 'st-guide') + text(N.X(1), N.Y(model.grip) - 6, 'tyres grip up to ' + fmt(model.grip) + ' N', { cls: 'st-tick' })
    need += hide ? text(N.X(12.5), N.Y(5000), 'Hidden until you predict', { anchor: 'middle', cls: 'st-tick' }) :
      poly(speeds.map(s => [N.X(s), N.Y(curveLesson.m * s * s / curveLesson.r)]), 'st-line q-force') + dot(N.X(v), N.Y(model.need), 'st-fill q-force')

    // Needed (to follow the road) and actual (what the grip delivers) differ only when the grip runs out.
    const tag = words => model.holds ? [] : [mml.t(words)]
    const rows = [
      mml.row(...tag('needed: '), mml.v('a', 'acceleration'), mml.o('='), mml.frac(mml.sup(mml.v('v', 'velocity'), mml.n(2)), mml.v('r')), mml.o('='),
        mml.frac(mml.sup(mml.n(v, 'velocity'), mml.n(2)), mml.n(curveLesson.r)), mml.o('='), mml.n(fmt(model.a, 2), 'acceleration'), mml.u('m/s²')),
      mml.row(...tag('needed: '), mml.v('F', 'force'), mml.o('='), mml.v('m'), mml.v('a', 'acceleration'), mml.o('='), mml.n(hide ? '?' : fmt(model.need), 'force'), mml.u('N'),
        mml.o(model.holds ? '≤' : '>'), mml.n(fmt(model.grip)), mml.u('N grip'))]
    // The same result without a picture: position is a rotated vector, and differentiating a rotation is
    // multiplying by J (a quarter turn), so two derivatives give J² = −I: acceleration is −ω² r, inward.
    if (model.holds) rows.splice(1, 0,
      mml.row(mml.vec('r', 'position'), mml.paren(mml.v('t')), mml.o('='), mml.v('R'), mml.paren(mml.row(mml.v('ω'), mml.v('t'))), mml.sub(mml.vec('r', 'position'), mml.n(0)), mml.gap,
        mml.dot(mml.vec('r', 'position')), mml.o('='), mml.v('ω'), mml.v('J'), mml.vec('r', 'position'), mml.gap, mml.v('J'), mml.o('='), mml.matrix([[mml.n(0), mml.n(-1)], [mml.n(1), mml.n(0)]])),
      mml.row(mml.vec('a', 'acceleration'), mml.o('='), mml.sup(mml.v('ω'), mml.n(2)), mml.sup(mml.v('J'), mml.n(2)), mml.vec('r', 'position'), mml.o('='), mml.o('−'), mml.sup(mml.v('ω'), mml.n(2)), mml.vec('r', 'position'), mml.gap,
        mml.v('ω'), mml.o('='), mml.frac(mml.v('v', 'velocity'), mml.v('r')), mml.o('='), mml.n(fmt(v / curveLesson.r, 2)), mml.u('rad/s')))
    if (!model.holds) rows.push(
      mml.row(mml.t('actual: '), mml.v('a', 'acceleration'), mml.o('='), mml.frac(mml.n(fmt(model.grip), 'force'), mml.n(curveLesson.m)), mml.o('='), mml.n(fmt(model.grip / curveLesson.m, 2), 'acceleration'), mml.u('m/s²')),
      mml.row(mml.t('actual: '), mml.v('r'), mml.o('='), mml.frac(mml.sup(mml.v('v', 'velocity'), mml.n(2)), mml.v('a', 'acceleration')), mml.o('='), mml.n(fmt(model.path, 1)), mml.u('m')))
    const equation = mml.math(...rows)
    const summary = `At ${fmt(v)} m/s on a ${curveLesson.r} m curve the car needs ${hide ? 'an inward force you are predicting' : fmt(model.need) + ' N of inward friction'}. ` +
      (model.holds ? 'The tyres can supply it, so the car follows the road.' : `The tyres give at most ${fmt(model.grip)} N, so its actual acceleration is ${fmt(model.grip / curveLesson.m, 2)} m/s², not the ${fmt(model.a, 2)} m/s² the road needs: it follows a ${fmt(model.path, 0)} m circle and runs wide.`)
    return {
      panels: [
        { id: 'scene', label: 'From above', svg: svg(w, h, 'A car on a circular road seen from above. ' + summary, scene) },
        { id: 'dv', label: 'Δv', svg: svg(w, dvh, `Velocity at t and at t plus ${fmt(dt)} s drawn tail to tail; their difference points ${fmt(d.off, 1)} degrees from the centre.`, dv) },
        { id: 'need', label: 'Grip needed', svg: svg(w, 200, 'Inward force needed against speed: a parabola crossing the tyre grip line near 18.7 m/s.', need) }
      ], equation, summary
    }
  }
}

export const forcesStages = { [system.id]: system, [pull.id]: pull, [contact.id]: contact, [circular.id]: circular }
