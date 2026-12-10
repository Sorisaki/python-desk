import { codingTask } from './math-linear.mjs'
import { calcChapters, calcPracticeTasks, calcApplied, skill } from './math-book-physics-calc.mjs'
import { linearBook } from './math-book-physics-linear.mjs'
import { calcPart } from './math-physics-calculus.mjs'
import { taylor } from './math-physics-calc-a.mjs'

// Book for Mathematics for physics: one chapter per lesson (calculus, then linear algebra) and one shared supplement of applied exercises.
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

export const physicsMathPractice = [...calcPracticeTasks, ...linearBook.practice, maxAnglePractice]

const applied = {
  id: 'mp-applied', title: 'Applied exercises for physics', lesson: firstBlock, practice: maxAnglePractice.id,
  intro: 'Each exercise chooses its own tools: set up the integral or the equation from a physical description, solve it with the right method, and judge the regime of the answer. The same exercises are the stepping stones to the physics course.',
  before: 'Read the lessons first. Each exercise says which lessons it draws on.',
  parts: [...calcApplied, ...linearBook.applied]
}

export const physicsMathBook = {
  title: 'Mathematics for physics',
  introduction: 'The calculus and linear algebra a physicist uses at work: derivatives and integrals set up from a physical description, series and the exponential for solving, first-order equations for relaxation, and gradients and line integrals for forces and potentials. Each lesson ends in a physical question and an applied exercise.',
  start: 'Start with the chain rule on a mass on a spring. Every claim comes with a short Python program you can run and change.',
  chapters: [...calcChapters, ...linearBook.chapters, applied]
}
