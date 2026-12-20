import { arrow, dot, label, line, number, path, svg } from './figure-kit.mjs'
import { harmonicMotion, plates, pushChallenge, pushTransfer, releaseMark, statePlane } from './study-planes.mjs'

const mass = 0.5, stiffness = 200
const w = Math.sqrt(stiffness / mass), T = 2 * Math.PI / w
const fmt = (n, digits = 4) => String(Number(n.toFixed(digits))).replace('-', '−')
const tau = 2 * Math.PI

// Keep the release-from-rest cases available to callers of springModel.
export const springAmplitudes = [0.01, 0.02, 0.04]
export const springModel = index => springState(springAmplitudes[index], 0, 0)

export function springState(x0, v0, fraction) {
  const { a, b, A, phase: lag } = harmonicMotion(x0, v0, w)
  const phase = A ? -lag : null
  const theta = tau * fraction
  const x = a * Math.cos(theta) + b * Math.sin(theta)
  const v = w * (b * Math.cos(theta) - a * Math.sin(theta))
  const potential = stiffness * x ** 2 / 2, kinetic = mass * v ** 2 / 2
  // At an initial extremum the first turning point is the release itself.
  const turn = A ? ((-phase % Math.PI + Math.PI) % Math.PI) / w : null
  const elapsed = A ? ((phase + Math.PI / 2 + tau) % tau) / tau : null
  return { a, b, A, w, T, x, v, v0, phase, turn, elapsed, fraction, t: fraction * T,
    vmax: w * A, kinetic, potential, energy: stiffness * A ** 2 / 2 }
}

function springRail(x, y) {
  const left = x - 12
  // Even at −5 cm the coils must fit between wall and block.
  const turns = 9
  const coils = Array.from({ length: 2 * turns + 1 }, (_, i) => [13 + (left - 16) * i / (2 * turns), y + (i % 2 ? 6 : -6)])
  return line(10, y - 15, 10, y + 13, 'study-curve') + line(10, y + 13, 270, y + 13, 'study-axis') +
    path([[10, y], [12, y], ...coils, [left - 2, y], [left, y]], 'study-curve') +
    `<rect class="study-carried" x="${left}" y="${y - 12}" width="24" height="24" rx="3"/>` +
    dot(x, y, 'study-dot', 3)
}

function phaseCircle(m, first) {
  const { to, axes } = statePlane(0.05, 0.05, 'v / ω₀ (m)')
  const [x, y] = to(m.x, m.v / w), [x0, y0] = to(m.a, m.b)
  const R = 104 * m.A / 0.05
  const body = axes + label(151, 35, '0.05', 'start') +
    (R ? dot(140, 136, 'phase-orbit', R) +
      `<path class="plate-tint" d="M140 136V${136 - R}A${R} ${R} 0 ${m.elapsed > 0.5 ? 1 : 0} 1 ${x0} ${y0}Z"/>` +
      line(140, 136, x0, y0, 'mode-guide') + line(x0, y0, x0, 136, 'mode-guide') +
      arrow([140 - 8, 136 - R], [140 + 8, 136 - R], 'study-first') +
      dot(x0, y0, 'plate-ghost', 6) : '') +
    (first ? releaseMark(to, first) : '') +
    line(x, y, x, 136, 'study-now') + dot(x, 136, 'study-dot', 3) +
    dot(x, y, 'plate-marker', 4) +
    springRail(x, 288) + label(140, 322, 'Projection P = ' + fmt(m.x * 100, 2) + ' cm')
  return svg(280, 334, `The state is at (${fmt(m.x)}, ${fmt(m.v / w)}) m. Its foot P is at ${fmt(m.x)} m.` +
    (R ? ' A clockwise circle of radius ' + fmt(m.A) + ' m.' : ' The block stays at rest.'), body)
}

function motion(m, first) {
  const X = f => 36 + f * 226, Y = x => 124 - 1540 * x
  const trace = (f, cls) => path(Array.from({ length: 101 }, (_, i) => [X(i / 100), Y(f(tau * i / 100))]), cls)
  const tick = (f, s) => line(X(f), 201, X(f), 206, 'study-axis') + label(X(f), 222, s)
  const share = m.energy ? 240 * m.potential / m.energy : 0
  const t = m.turn / T
  const body = label(140, 15, 'Displacement x (cm)', 'middle', 'plate-title') +
    line(36, 47, 36, 201, 'study-axis') + line(36, 201, 262, 201, 'study-axis') +
    line(36, 124, 262, 124, 'study-grid') + [5, 0, -5].map(n => label(26, Y(n / 100) + 4, number(n), 'end')).join('') +
    tick(0, '0') + tick(0.5, 'T/2') + tick(1, 'T') +
    (m.A ? line(36, Y(m.A), 262, Y(m.A), 'study-leg') + line(36, Y(-m.A), 262, Y(-m.A), 'study-leg') +
      (first ? '' : trace(u => m.a * Math.cos(u), 'study-tangent') + trace(u => m.b * Math.sin(u), 'mode-guide')) +
      trace(u => m.a * Math.cos(u) + m.b * Math.sin(u), 'study-curve') +
      line(36, Y(m.a), X(0.1), Y(m.a + m.v0 * T * 0.1), 'spring-slope') +
      dot(X(t), Y(m.a * Math.cos(tau * t) + m.b * Math.sin(tau * t)), 'plate-ghost', 5) : '') +
    (first ? trace(u => first.a * Math.cos(u) + first.b * Math.sin(u), 'motion-first') +
      dot(X(m.fraction), Y(first.x), 'plate-ghost', 6) : '') +
    line(X(m.fraction), 45, X(m.fraction), 201, 'study-leg') + dot(X(m.fraction), Y(m.x), 'plate-marker', 5) +
    label(140, 248, 't = ' + fmt(m.t, 3) + ' s', 'middle', 'plate-value') +
    label(20, 274, 'Spring', 'start') + label(260, 274, 'Motion', 'end') +
    (m.energy ? `<rect x="20" y="282" width="${share}" height="11" class="plate-primary"/>
      <rect x="${20 + share}" y="282" width="${240 - share}" height="11" class="plate-alternate"/>` : '') +
    label(20, 316, fmt(m.potential, 5) + ' J', 'start') + label(260, 316, fmt(m.kinetic, 5) + ' J', 'end')
  const key = first ? 'The dashed first motion is at ' + fmt(first.x) + ' m.' : 'Dashed cosine plus dotted sine gives the solid trace.'
  return svg(280, 334, 'One period. ' + key + ' The two energy shares add to ' + fmt(m.energy) + ' J.', body)
}

function draw(s) {
  if (!s.revealed) {
    const body = springRail(190, 63) + line(140, 34, 140, 90, 'study-leg') +
      arrow([190, 33], [239, 33], 'study-vector') + label(214, 17, '0.3 m/s') +
      label(140, 105, '0') + label(190, 105, '2 cm')
    return { plot: svg(280, 117, 'Block 2 cm to the right of equilibrium, pushed right at 0.3 m/s.', body),
      result: 'A 0.5 kg block on a 200 N/m spring starts at +2 cm with a push of +0.3 m/s.' }
  }
  const m = springState(s.cm / 100, s.speed, s.cycle / 100)
  const first = s.reference && springState(s.reference.cm / 100, s.reference.speed, m.fraction)
  const feedback = s.cm === 2 && s.speed === 0.3 ? ['At release the block is still moving right.', 'Yes. The push adds kinetic energy.', 'At the first turn the block still has all its energy, stored in the spring.'][s.prediction] + ' ' : ''
  const result = feedback + (m.A
    ? `Amplitude ${fmt(m.A * 100, 3)} cm. First turn at ${fmt(m.turn)} s. Period ${fmt(T, 3)} s. Maximum speed ${fmt(m.vmax)} m/s.`
    : 'The block stays at equilibrium. There is no turn or defined phase.') +
    ` At ${fmt(m.t, 3)} s, x = ${fmt(m.x)} m and v = ${fmt(m.v)} m/s. Spring ${fmt(m.potential, 5)} J plus motion ${fmt(m.kinetic, 5)} J gives ${fmt(m.energy, 5)} J.`
  const detail = m.A ? `<p>The starting triangle has signed legs x₀ = ${fmt(m.a)} m and v₀/ω₀ = ${fmt(m.b)} m. Its radius is ${fmt(m.A)} m. The short bronze tangent starts with slope ${fmt(m.v0)} m/s.</p>
    <p>Physics uses cos(ω₀t + φ) with φ = ${fmt(m.phase, 3)} rad. Maths uses cos(ω₀t − φ) with φ = ${fmt(-m.phase, 3)} rad. Both give the same motion.</p>
    <details class="study-disclosure"><summary>Where did Thomson and Tait start the clock?</summary>
    <p>In 1867 they described a point circling at constant speed and its shadow P on a diameter. They counted phase from the instant P crosses the centre going right. That puts their zero at the top of this circle.</p>
    <p>The shaded sector runs clockwise from there to release, ${fmt(m.elapsed * 360, 1)}° or ${fmt(m.elapsed, 3)} of a turn. One turn takes ${fmt(T, 3)} s.</p>
    <a href="https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Harmonic_Analysis">Thomson and Tait, §53 · quoted in Harmonic Analysis</a></details>` : ''
  const comparison = first ? ` The square marks the first release at (${fmt(first.a)}, ${fmt(first.b)}) m. Its dashed trace has amplitude ${fmt(first.A * 100, 3)} cm and is now at ${fmt(first.x)} m.` : ''
  const reversed = first && first.v0 && first.v0 === -m.v0 && first.a === m.a
  const reason = reversed ? '<p>Reversing the push reflects the release across the x-axis. The length stays the same because (v₀/ω₀)² is unchanged.</p>' : ''
  return { plot: plates(phaseCircle(m, first), motion(m, first)), result: result + comparison, detail: reason + detail }
}

const release = { cm: 2, speed: 0.3, cycle: 0 }
export const springFigure = {
  title: 'How far does the push carry the block?',
  prompt: 'Pick the first turning point. Then move through one cycle and watch the spring store and return energy.',
  predict: { kind: 'choice', explore: true, options: ['At 2 cm', 'Beyond 2 cm', 'Short of 2 cm'], button: 'Check the turn' },
  presets: [{ label: 'Lesson start', values: release }, { label: 'Release from rest', values: { ...release, speed: 0 } },
    { label: 'Double both', values: { ...release, cm: 4, speed: 0.6 } }],
  controls: [
    { type: 'range', key: 'cm', name: 'Starting position (cm)', min: -4, max: 4, value: release.cm },
    { type: 'range', key: 'speed', name: 'Starting velocity (m/s)', min: -0.6, max: 0.6, step: 0.15, value: release.speed },
    { type: 'range', key: 'cycle', name: 'Cycle elapsed (%)', min: 0, max: 100, step: 2, value: 0 }
  ],
  draw, afterProse: true,
  followUp: s => pushChallenge('speed', s.speed), transfer: pushTransfer,
  scrub: { index: 1, values: x => ({ cycle: 2 * Math.max(0, Math.min(50, Math.round((x - 36) * 50 / 226))) }) },
  key: 'Drag across the displacement graph or use the cycle slider. The moving dot projects onto P. The two rings mark release and the first turn. During comparison the dashed curve follows the first release.',
  places: { lesson: ['physics-shm-ode'], parts: ['physics-shm-ode'] }
}
