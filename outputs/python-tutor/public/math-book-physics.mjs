import { fieldBook } from './math-physics-fields.mjs'
import { codingTask } from './math-linear.mjs'
import { calcChapters, calcPracticeTasks, calcApplied, skill } from './math-book-physics-calc.mjs'
import { linearBook } from './math-book-physics-linear.mjs'
import { calcPart } from './math-physics-calculus.mjs'
import { taylor } from './math-physics-calc-a.mjs'

// Book for Mathematics for physics: one chapter per lesson (calculus, linear algebra and vector fields) and one shared supplement of applied exercises.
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

export const physicsMathPractice = [...calcPracticeTasks, ...linearBook.practice, ...fieldBook.practice, maxAnglePractice]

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
    id: 'field-mystery', title: 'Identify a hidden current',
    prose: ['A two-dimensional velocity is linear in position and vanishes at the origin. On a circle of radius 2 m you measure outward flux per unit depth 8π m²/s and counterclockwise circulation −16π m²/s. An engineer claims these readings determine the entire velocity matrix.'],
    check: {
      prompt: 'Which matrix could escape both measurements if added to the flow?',
      choices: ['[[1, 0], [0, 1]]', '[[0, −1], [1, 0]]', '[[1, 0], [0, −1]]'],
      correct: 2, explain: 'Stretch along one axis cancels contraction along the other. There is no cross derivative.',
      mistakes: { 0: 'Both diagonal entries increase the outward rate. Try a matrix of trace zero.', 1: 'This field rotates the fluid. Compare its two off-diagonal entries in the curl.' }
    },
    questions: [
      ['Recover what the two measurements do fix.', 'For F = (px + qy, sx + ty), divide each reading by 4π. The divergence gives p + t = 2 and the curl gives s − q = −4, both in s⁻¹.'],
      ['Construct two different matrices that fit.', 'Choose [[1, 2], [−2, 1]] and [[2, 2], [−2, 0]]. They have the same trace and the same difference of off-diagonal entries.'],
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
  intro: 'Each exercise chooses its own tools: set up the integral or the equation from a physical description, solve it with the right method, and judge the regime of the answer. The same exercises are the stepping stones to the physics course.',
  before: 'Read the lessons first. Each exercise says which lessons it draws on.',
  parts: [...calcApplied, ...linearBook.applied, ...fieldApplied]
}

export const physicsMathBook = {
  title: 'Mathematics for physics',
  mixedReview: true,
  groups: [
    { title: 'Calculus', chapters: calcChapters.map(c => c.id) },
    { title: 'Linear algebra', chapters: linearBook.chapters.map(c => c.id) },
    { title: 'Vector fields', chapters: fieldBook.chapters.map(c => c.id) },
    { title: 'Applications', chapters: [applied.id] }
  ],
  introduction: 'The calculus and linear algebra a physicist uses at work: derivatives and integrals set up from a physical description, series and the exponential for solving, first-order equations for relaxation, and gradients and line integrals for forces and potentials. Then use vectors and matrices to study rotations and inertia. In the final five chapters, measure flux and circulation and test when a field can have a potential.',
  start: 'Start with the chain rule on a mass on a spring. Every claim comes with a short Python program you can run and change.',
  chapters: [...calcChapters, ...linearBook.chapters, ...fieldBook.chapters, applied]
}
