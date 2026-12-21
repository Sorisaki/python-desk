import { dynamicsApplied } from './math-book-physics-dynamics.mjs'
import { dynamicsBook } from './math-physics-dynamics.mjs'
import { systemsBook } from './math-book-physics-systems.mjs'
import { fieldBook } from './math-physics-fields.mjs'
import { de1Book } from './math-book-physics-de1.mjs'
import { de2Book } from './math-book-physics-de2.mjs'
import { codingTask } from './math-linear.mjs'
import { calcChapters, calcPracticeTasks, calcApplied, skill } from './math-book-physics-calc.mjs'
import { linearBook } from './math-book-physics-linear.mjs'
import { fourierBook } from './math-book-physics-fourier.mjs'
import { calcPart } from './math-physics-calculus.mjs'
import { taylor } from './math-physics-calc-a.mjs'

// Book for Mathematics for physics: one chapter per lesson (calculus, linear algebra, vector fields and dynamics) and one shared supplement of applied exercises.
const pair = (fn, args, want, label, next) => [fn, args, want, label, next]
const firstBlock = calcPart.blocks[0].id

export const maxAnglePractice = { ...codingTask('math-book-mp-small-angle-limit', skill, taylor, 'independent',
  'Find the largest angle the small-angle period can handle',
  'A pendulum released from angle θ₀ (radians) has the exact period ratio T/T₀ = 1 / AGM(1, cos(θ₀/2)), where AGM(a, b) repeats a, b = (a + b) / 2, √(a·b) until the two agree (30 passes is plenty). The small-angle model says T/T₀ ≈ 1 + θ₀²/16. Implement max_angle(tol): try θ₀ = 0.01, 0.02, 0.03, … (k / 100 for k = 1, 2, …, 299), and return the last angle before the relative error |model − exact| / exact first exceeds tol. Return 0.0 if even 0.01 fails.',
  'import math\n\ndef max_angle(tol):\n    pass',
  'import math\n\ndef agm(a, b):\n    for _ in range(30):\n        a, b = (a + b) / 2, math.sqrt(a * b)\n    return a\n\ndef max_angle(tol):\n    best = 0.0\n    for k in range(1, 300):\n        theta = k / 100\n        exact = 1 / agm(1, math.cos(theta / 2))\n        model = 1 + theta ** 2 / 16\n        if abs(model - exact) / exact > tol:\n            break\n        best = theta\n    return best',
  [
    pair('max_angle', [0.01], 1.29, 'One percent', 'The error grows like θ₀⁴, so one percent is reached near 1.3 rad, about 74°.'),
    pair('max_angle', [0.001], 0.72, 'A tenth of a percent', 'The limit moves by a factor of only 1.8, because the error grows like θ₀⁴: ten times less error buys only 10^(1/4) ≈ 1.8 times less angle.'),
    pair('max_angle', [0.05], 1.91, 'Five percent', 'The error is still below 5 % near 1.9 rad.'),
    pair('max_angle', [0.0001], 0.4, 'A hundredth of a percent', 'At 0.4 rad the error is about 10⁻⁴.'),
    pair('max_angle', [1e-12], 0.0, 'An impossible tolerance', 'Even θ₀ = 0.01 has error near 4 × 10⁻¹¹ here, so no angle on the grid passes.')
  ],
  ['Write agm(a, b) first and test it: AGM(1, 1) = 1.', 'Inside the scan, compute the exact ratio, the model, and the relative error. Stop at the first failure with break, and keep the angle before it.'],
  'The limit of a Taylor model grows slowly with accuracy: because the first neglected term is of order θ⁴, the angle you can trust scales like tol^(1/4).'), optional: true }

export const physicsMathPractice = [...calcPracticeTasks, ...linearBook.practice, ...fieldBook.practice, ...dynamicsBook.practice, ...de1Book.practice, de1Book.application, ...de2Book.practice, de2Book.application, ...systemsBook.practice, ...fourierBook.practice, maxAnglePractice]

// Mixed applications revisit M1 and M2 after the field sequence. Leave the
// method out of the question so choosing it is part of the exercise.
const fieldApplied = [
  {
    id: 'field-flywheel', title: 'Where should the material go?',
    prose: ['Two thin flywheels have equal mass M and outer radius R. One has uniform surface density. The other has surface density cr, where r is distance from the axle. Both spin at angular speed ω about the central perpendicular axis. Which stores more kinetic energy?'],
    check: {
      prompt: 'What must you determine before comparing their energies at fixed M?',
      choices: ['The value of c from the mass constraint', 'The value of c from equal rim density', 'The torque needed to start the motor'],
      correct: 0, explain: 'Equal masses fix the integral of density over each disk.',
      mistakes: { 1: 'Matching the rim leaves every inner band of the graded disk lighter.', 2: 'The final angular speed is supplied. Compare the mass distributions first.' }
    },
    questions: [
      ['Set up one band and solve for c.', 'A band carries dm = 2πcr² dr. Integrating gives M = 2πcR³/3, so c = 3M/(2πR³).'],
      ['Compute the energy ratio and test a bound.', 'Each band contributes r² dm to inertia. The graded disk gives 2πcR⁵/5 = 3MR²/5. A uniform disk gives MR²/2. The ratio of ½Iω² values is 6/5. Both inertias lie below the thin hoop value MR².'],
      ['Generalise to density crᵖ. How far can you push p?', 'The mass integral converges for p > −2. Dividing the two integrals gives I/(MR²) = (p + 2)/(p + 4). It approaches 1 as mass concentrates near the rim.']
    ]
  },
  {
    id: 'field-mystery', title: 'Which flows look the same to two meters?',
    prose: ['A two-dimensional velocity is linear in position and vanishes at the origin. On a circle of radius 2 m you measure outward flux per unit depth 8π m²/s and counterclockwise circulation −16π m²/s. An engineer claims these readings determine the entire velocity matrix.'],
    check: {
      prompt: 'Which matrix could escape both measurements if added to the flow?',
      choices: ['[[2, 1], [1, 2]]', '[[2, −1], [1, −2]]', '[[2, 1], [1, −2]]'],
      correct: 2, explain: 'Stretch along one axis cancels contraction along the other, and the equal cross derivatives (both 1) cancel in the curl, leaving zero net circulation.',
      mistakes: { 0: 'Both diagonal entries increase the outward rate. Try a matrix of trace zero.', 1: 'The trace vanishes. Now subtract the off-diagonal entries to test for curl.' }
    },
    questions: [
      ['Recover what the two measurements do fix.', 'For F = (px + qy, sx + ty), divide each reading by 4π. The divergence gives p + t = 2 and the curl gives s − q = −4, both in s⁻¹.'],
      ['Describe every matrix that fits.', 'Choose p and s freely. The second column must be (s + 4, 2 − p) in SI units. Thus a whole two-parameter family shares both readings.'],
      ['Find one additional velocity measurement that resolves all four entries.', 'Measure both components at (1, 0) m. They determine p and s in SI units. Then t = 2 − p and q = s + 4.']
    ]
  },
  {
    id: 'field-induction', title: 'A search coil in a nonuniform field',
    prose: ['A fixed circular wire of radius R lies in the xy plane. An axial magnetic field points along +z with signed component B₀(1 − r²/R²) cos(ωt). A student samples the field only at the wire and predicts zero induced emf. Test this claim. Use counterclockwise traversal seen from +z.'],
    check: {
      prompt: 'When is the magnitude of the emf greatest for positive B₀ and ω?',
      choices: ['At t = 0', 'At a quarter period', 'Never, because the rim field vanishes'],
      correct: 1, explain: 'The total flux is proportional to cosine. Its rate has maximum magnitude when cosine crosses zero.',
      mistakes: { 0: 'At the flux maximum, its graph is momentarily flat. Sketch the derivative.', 2: 'The rim is where you integrate electric field. Magnetic flux samples the full disk.' }
    },
    questions: [
      ['Find the signed flux without assuming a uniform field.', 'Integrate B times 2πr dr. The r integral gives R²/2 − R²/4, so Φ = πR²B₀ cos(ωt)/2.'],
      ['Find the emf and check its dimensions.', 'Taking −dΦ/dt gives πR²B₀ω sin(ωt)/2. A tesla times a square metre per second is a volt.'],
      ['What can you say about the tangential electric field without assuming symmetry?', 'Its mean around the rim is emf divided by 2πR, or RB₀ω sin(ωt)/4. A pointwise value requires further information, such as rotational symmetry.']
    ]
  }
]

const applied = {
  id: 'mp-applied', title: 'Applied exercises for physics', lesson: firstBlock, practice: maxAnglePractice.id,
  intro: 'Eighteen mixed problems on motion, circuits, orbits, rotors, fields, heat, differential equations, vibrating strings and sampled signals. Decide which measurements matter before choosing a method.',
  before: 'Sketch the system and predict a reading before opening the steps. Try changing one setting in the capacitor, spin, flow and thermometer experiments. Use Related reading to revisit a method and follow the matching link back. These checks are ungraded.',
  parts: [...calcApplied, ...linearBook.applied, ...fieldApplied, ...dynamicsApplied, ...de1Book.applied, ...de2Book.applied, ...fourierBook.applied]
}

const chapters = [...calcChapters, ...linearBook.chapters, ...fieldBook.chapters, ...dynamicsBook.chapters, ...de1Book.chapters, ...de2Book.chapters, ...systemsBook.chapters, ...fourierBook.chapters]

// Pair each challenge with the argument that repairs a missing skill.
// Resolve both titles from the published parts so links stay in sync with the outline.
const methods = {
  'calc-pendulum-period': 'regime-and-error',
  'calc-rc-charging': 'relaxing-to-equilibrium',
  'calc-orbit-potential': 'conservative-forces',
  'lin-choose-the-tool': 'dot-as-projection',
  'lin-moment-about-an-axis': 'cross-as-area-and-torque',
  'lin-intermediate-axis': 'free-spin',
  'field-flywheel': 'field-rings',
  'field-mystery': 'field-spin',
  'field-induction': 'mp-field-gate-model',
  'dyn-thermal-pair': 'mass-weight',
  'dyn-radio': 'power-peak',
  'de1-choose-the-tool': 'linearise-at-equilibrium',
  'de1-quadratic-fall': 'order-of-a-method',
  'de2-choose-the-form': 'settling-and-ringing',
  'de2-rlc-ringdown': 'log-decrement-to-q',
  'de2-lock-in': 'phase-lag-quadrant',
  'fou-one-basis-three-equations': 'decay-rates',
  'fou-bandwidth-and-sampling': 'dft-aliasing'
}
for (const problem of applied.parts) {
  const anchor = methods[problem.id]
  const chapter = chapters.find(c => c.parts.some(p => p.id === anchor))
  const method = chapter.parts.find(p => p.id === anchor)
  problem.related = [[chapter.id, method.id, method.title]]
  method.related = [...(method.related ?? []), [applied.id, problem.id, problem.title]]
}

// The differential-equations chapters teach solution techniques; the dynamics chapters teach reading
// the same equations from measured traces. Link each pair of sections both ways, with no change to either text.
const sectionLinks = [
  ['de-equilibria', 'linearise-at-equilibrium', 'mp-dyn-stability', 'local-clock'],
  ['de-equilibria', 'watershed', 'mp-dyn-stability', 'flat-rate'],
  ['de-damping', 'settling-and-ringing', 'mp-dyn-damping', 'critical-launch'],
  ['de-damping', 'log-decrement-to-q', 'mp-dyn-damping', 'fit-release'],
  ['de-resonance', 'peak-and-width', 'mp-dyn-resonance', 'bandwidth'],
  ['de-resonance', 'growth-on-resonance', 'mp-dyn-resonance', 'power-peak']
]
for (const [fromChapter, fromPart, toChapter, toPart] of sectionLinks) {
  const a = chapters.find(c => c.id === fromChapter).parts.find(p => p.id === fromPart)
  const b = chapters.find(c => c.id === toChapter).parts.find(p => p.id === toPart)
  a.related = [...(a.related ?? []), [toChapter, b.id, b.title]]
  b.related = [...(b.related ?? []), [fromChapter, a.id, a.title]]
}

export const physicsMathBook = {
  title: 'Mathematics for physics',
  mixedReview: true,
  groups: [
    { title: 'Rates, totals and approximations', chapters: ['mp-calc-derivative-rules', 'mp-calc-ftc-substitution', 'mp-calc-taylor'] },
    { title: 'Growth, decay and oscillation', chapters: ['mp-calc-exp-trig', 'mp-calc-first-order-ode'] },
    { title: 'Energy and work', chapters: ['mp-calc-gradient', 'mp-calc-line-integral'] },
    { title: 'Vectors and reference frames', chapters: ['mp-lin-dot-cross', 'mp-lin-orthonormal', 'mp-lin-rotation', 'mp-lin-gram-schmidt'] },
    { title: 'Constraints and eigenvectors', chapters: ['mp-lin-elimination', 'mp-lin-symmetric', 'mp-lin-principal-axes'] },
    { title: 'Integration and flux', chapters: ['mp-field-rings', 'mp-field-gate', 'mp-field-source'] },
    { title: 'Circulation and curl', chapters: ['mp-field-spin', 'mp-field-hole'] },
    { title: 'Equilibrium, damping and resonance', chapters: dynamicsBook.chapters.map(c => c.id) },
    { title: 'First-order equations', chapters: de1Book.chapters.map(c => c.id) },
    { title: 'Second-order equations', chapters: de2Book.chapters.map(c => c.id) },
    { title: 'Systems and the phase plane', chapters: systemsBook.chapters.map(c => c.id) },
    { title: 'Fourier modes and partial differential equations', chapters: fourierBook.chapters.map(c => c.id) },
    { title: 'Mixed problems', chapters: [applied.id] }
  ],
  companions: [
    ['R. Shankar, Basic Training in Mathematics', 'https://link.springer.com/book/10.1007/978-1-4899-6798-5',
      'For a short refresher, pair our first three chapters with Differential Calculus of One Variable, Integral Calculus and Infinite Series. Use Differential Equations for the boat and spring models.'],
    ['Sadri Hassani, Mathematical Methods, 2nd ed.', 'https://link.springer.com/book/10.1007/978-0-387-09504-2',
      'Read Finite-Dimensional Vector Spaces alongside the sensor frames. For the five chapters on fields, compare Integration: Applications, Flux and Divergence, and Line Integral and Curl.'],
    ['Riley, Hobson & Bence, Mathematical Methods for Physics and Engineering, 3rd ed.', 'https://assets.cambridge.org/97805218/61533/frontmatter/9780521861533_frontmatter.pdf',
      'Use chapters 7–9 for vectors, matrices and normal modes, 10–11 for vector calculus and field integrals, and 14–15 for first- and higher-order differential equations. The link opens the contents and prefaces.']
  ],
  introduction: 'How can a motor pull hardest when it delivers the least power? How can a field have zero curl everywhere outside a wire and still have circulation around it? Start with a physical puzzle and decide what to measure, what to hold fixed and which calculation will settle it.',
  start: 'Choose a question below. Make a prediction, follow the worked model, then try the changed case on paper. The figures, Python experiments and worked answers are available as you go.',
  chapters: [...chapters, applied]
}
