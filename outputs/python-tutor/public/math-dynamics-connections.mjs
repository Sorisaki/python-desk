import { dynamics } from './math-book-physics-dynamics.mjs'

// Each return link lands on the argument needed for this particular step.
// Keep the original chapter and problem ids intact for saved reading positions.
const connections = [
  ['mp-calc-derivative-rules', 'power-peak', {
    id: 'power-cycle', title: 'Can an alternating force supply steady power?',
    prose: [
      'Replace the upward pull of the lift cable by a motor that can push either way. It exerts 6 cos(ωt) N along the track. During a full cycle the impulse is zero. Would the electrical supply notice the load?',
      'Put the force trace above a velocity trace of 2 cos(ωt) m/s. Shade a time strip and multiply its width by both readings. That strip contributes positive work even on the return stroke. Adding strips gives the energy delivered. The mean of cos² over a cycle is one half, so this motor supplies 6 W on average.'
    ],
    questions: [['Slide the velocity trace by a quarter cycle. What would a mechanical power meter now report?', 'The product is proportional to sin(ωt) cos(ωt), with equal positive and negative areas. Mean mechanical power is zero. Electrical losses in the motor would require a separate model.']]
  }],
  ['mp-calc-ftc-substitution', 'free-centre', {
    id: 'internal-impulse', title: 'Whose momentum did the area measure?',
    prose: [
      'Put the buffer on a second cart. Draw a boundary around both carts. A force sensor in the buffer still records a large pulse, but that force now acts entirely inside the boundary. The two signed areas cancel at every stage of compression.',
      'Suppose a 1 kg cart arriving at 4 m/s compresses a spring against a stationary 3 kg cart. With no external horizontal force, the pair carries 4 kg m/s throughout. When the gap is smallest the velocities agree, so each reads 1 m/s.'
    ],
    questions: [['How much impulse has crossed the buffer by that instant? Has the encounter ended?', 'The heavy cart has received +3 N·s and the light one −3 N·s. The spring is still compressed. If the motion is lossless, the returning stroke delivers the same impulses again, giving velocities −2 and 2 m/s.']]
  }],
  ['mp-calc-taylor', 'flat-rate', {
    id: 'flat-well', title: 'A flat bottom and two different clocks',
    prose: [
      'Set the force to −bx³ with b positive. At twice the displacement the force grows eightfold. Yet the tangent at the centre predicts no force anywhere. How could you tell that the trap still works?',
      'Release the bead from rest. Without drag its initial acceleration points inward, and the stored energy eventually takes it through the centre. Now imagine motion in a viscous liquid after a short adjustment. If inertia is negligible, balancing drag against the same force gives cx′ = −bx³. As the force dies away so does the speed. There is no momentum in that reduced equation to carry the bead through.'
    ],
    questions: [['In which description does specifying position fix the subsequent motion by itself?', 'In the drag balance it fixes the velocity too. In the inertial model the same position could be visited on an inward or outward stroke. A flat tangent alone settles neither question.']]
  }],
  ['mp-calc-exp-trig', 'fit-release', {
    id: 'phase-sign', title: 'Two clocks for the same launch',
    prose: [
      'The cart at 3 cm moving at −8 cm/s has coordinates (3, −4) when the second axis is v/ω. In x = A cos(ωt − φ) this gives φ = atan2(−4, 3), about −0.927 rad. In the free-spring lesson in Physics a plus sign appears inside the cosine, so that angle is +0.927 rad.',
      'Differentiate before checking the sign. With the plus convention, −Aω sin(0.927) gives about −8 cm/s. Both choices give 3 cm initially, so a position check alone cannot catch a sign error.'
    ],
    questions: [['Multiply that undamped solution by exp(−0.5t). Does it still represent the same launch?', 'Its slope gains −0.5 times the initial position, another −1.5 cm/s. Keeping the same cosine frequency of 2 rad/s, change the sine coefficient from −4 to −3.25 cm to restore the launch.']]
  }],
  ['mp-calc-first-order-ode', 'local-clock', {
    id: 'speed-balance', title: 'Measure the return without waiting for it',
    prose: [
      'Set the throttle so the boat holds 5 m/s. A passing wave slows it briefly. How much of the earlier coasting experiment is still useful? At steady speed the total force vanishes. The slope of the force with speed need not vanish.',
      'Suppose a tow test finds that an extra 0.2 m/s requires an extra 12 N to maintain speed. With thrust fixed the net force therefore changes by about −60 N per m/s. Divide by a 120 kg mass to get a local rate slope of −0.5 per second. Small speed errors shrink on a two-second time scale even if the drag law is curved.'
    ],
    questions: [['Why repeat the tow test on the slower side too?', 'Compare slopes across the balance speed. Agreement supports using one tangent for small errors of either sign. Disagreement suggests shrinking the interval or checking for a change of regime.']]
  }],
  ['mp-lin-symmetric', 'mass-weight', {
    id: 'remove-walls', title: 'Remove the wall springs',
    prose: [
      'Slide both carts the same distance and imagine every spring in turn. Once the two wall springs are removed, none of the remaining spring lengths changes. The stiffness matrix sends (1, 1) to zero. Did one of the two motions disappear?',
      'The common coordinate now obeys q″ = 0. Setting ω to zero in a cosine keeps only a constant. Return to the launch formula and take the limit of sin(ωt)/ω as ω tends to zero. It tends to t, so the initial velocity survives as uniform drift.'
    ],
    questions: [['If both carts begin at their marks moving right at 2 cm/s, what will each sensor read after 3 s?', 'Both read +6 cm. The coupling spring stays relaxed and cannot stop this motion, even when the masses differ.']]
  }]
]

export function extensionFor(id) {
  const entry = connections.find(([from]) => id === from)
  if (!entry) return []
  const [, target, section] = entry
  const next = dynamics.find(d => d.sections.some(p => p.id === target))
  const { title } = next.sections.find(p => p.id === target)
  return [{ ...section, related: [['mp-dyn-' + next.slug, target, title]] }]
}

export function withEarlierReading(part) {
  const related = connections.filter(([, target]) => target === part.id)
    .map(([from, , section]) => [from, section.id, section.title])
  return { ...part, related }
}
