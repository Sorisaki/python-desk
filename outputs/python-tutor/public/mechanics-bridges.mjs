// A single index for both directions. Each choice is a member of physicsMathNeeds,
// with a short physical interpretation for this particular use of the maths.
import { inlineMath } from './math-typeset.mjs'
import { esc } from './physics-stage.mjs'

export const bridges = {
  'physics-measure': {
    chapter: 'physics-motion', maths: 'mp-lin-rotation', topic: 'Rotating axes',
    formula: 'x′ = x · cos θ + y · sin θ', meaning: 'Turn your ruler anticlockwise by θ. Project the displacement (x, y) onto that ruler. The prime labels the new axis.',
    steps: ['Turn the axes', 'Move the origin with time', 'Check both frames']
  },
  'physics-graphs': {
    chapter: 'physics-motion', maths: 'mp-calc-derivative-rules', topic: 'From slope to velocity',
    formula: 'v = dx/dt', meaning: 'Divide a change in metres by a change in seconds. Shrink the interval on a smooth curve to get the velocity at one instant.',
    steps: ['Zoom in on a curve', 'Connect position, velocity and acceleration']
  },
  'physics-acceleration': {
    chapter: 'physics-motion', maths: 'mp-calc-ftc-substitution', topic: 'Integrating acceleration',
    formula: 'v(t) = v₀ + ∫₀ᵗ a(s) ds', meaning: 'Start with the launch velocity. Add the signed area on the acceleration graph up to time t. The letter s tracks time inside the integral.',
    steps: ['Build the two equations', 'Give both axes one clock', 'Check the constant-acceleration assumption']
  },
  'physics-samples': {
    chapter: 'physics-motion', maths: 'mp-calc-ftc-substitution', topic: 'Signed area',
    formula: 'Δx = ∫ v(t) dt', meaning: 'A strip has height in metres per second and width in seconds. The seconds cancel. Each strip contributes metres.',
    steps: ['Check a reversal', 'Integrate twice']
  },
  'physics-system': {
    chapter: 'physics-forces', maths: 'mp-calc-derivative-rules', topic: 'Momentum as a rate problem',
    formula: 'F_ext = dP/dt', meaning: 'Keep the same particles inside the system. The net external force tells you how quickly their total momentum changes.',
    steps: ['Sum the momenta', 'Account for incoming rain']
  },
  'physics-components': {
    chapter: 'physics-forces', maths: 'mp-lin-dot-cross', topic: 'The dot product',
    formula: 'F₁ = F · ê₁', meaning: 'A unit arrow picks a direction. The dot product measures the signed pull along it, in newtons.',
    steps: ['Level the rope', 'Rotate the axes', 'Choose axes for a ramp']
  },
  'physics-contact': {
    chapter: 'physics-forces', maths: 'mp-calc-first-order-ode', topic: 'Linear drag',
    formula: 'm dv/dt = mg − kv', meaning: 'Take down as positive. When the upward drag kv matches the weight mg, the velocity stops changing.',
    steps: ['Model a falling ball', 'Check the long-time limit']
  },
  'physics-circular': {
    chapter: 'physics-forces', maths: 'mp-lin-rotation', topic: 'Differentiating a rotation',
    formula: 'a = −ω²r', meaning: 'Measure position from the centre. At constant angular speed ω the minus sign points acceleration back towards the centre.',
    steps: ['Differentiate twice', 'Change to a rotating frame']
  },
  'physics-work': {
    chapter: 'physics-conservation', maths: 'mp-calc-line-integral', topic: 'Work along a path',
    formula: 'W = ∫ F · dr', meaning: 'Break a curved track into tiny steps. The dot product counts the work on each step. The integral adds those contributions in joules.',
    steps: ['Connect work to kinetic energy', 'Compare two routes']
  },
  'physics-energy': {
    chapter: 'physics-conservation', maths: 'mp-calc-gradient', topic: 'The gradient of potential energy',
    formula: 'F = −∇U', meaning: 'The gradient points uphill on an energy map. A conservative force points downhill. Joules per metre give newtons.',
    steps: ['Read the slope of the potential', 'Test for path independence']
  },
  'physics-impulse': {
    chapter: 'physics-conservation', maths: 'mp-calc-ftc-substitution', topic: 'Impulse as signed area',
    formula: 'Δp = ∫ F dt', meaning: 'Use the same area rule as for displacement. Replace velocity with net force and the units become newton seconds, equivalent to kilograms times metres per second.',
    steps: ['Model two carts', 'Switch to the centre of mass', 'Track outgoing mass']
  }
}

export function mechanicsGuide(id) {
  if (!Object.hasOwn(bridges, id)) return
  const { maths, topic, formula, meaning, steps } = bridges[id]
  return ([answer, ...more], format = esc) => `<details class="study-disclosure predict-answer"><summary>Check your prediction</summary><p>${format(answer)}</p></details>
    <section class="mechanics-link" aria-label="Maths in this lesson">
      <div class="mechanics-header"><strong>${esc(topic)}</strong><a href="/math#learn/math-physics@1/${maths}">Open Maths →</a></div>
      ${inlineMath(formula)}<p>${format(meaning)}</p>
      <details><summary>Follow the derivation</summary>
        <ol class="guide-steps">${more.map((p, i) => `<li><strong>${esc(steps[i])}</strong><p>${format(p)}</p></li>`).join('')}</ol>
      </details>
    </section>`
}

export function mechanicsLinks(id) {
  const entries = Object.entries(bridges).filter(([, item]) => item.maths === id)
  if (!entries.length) return ''
  return `<nav class="mechanics-link" aria-label="Use this maths in Physics"><strong>Use this in Physics</strong>
    ${entries.map(([part, item]) => `<a href="/physics#learn/${item.chapter}@1/${part}">${esc(item.topic)} →</a>`).join('')}</nav>`
}
