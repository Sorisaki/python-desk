// The topics each Maths strand is divided into, in study order. Contents, the strand page, the lesson
// margin and Previous/Next all follow this list. Lesson IDs stay the same when a topic moves, so saved
// checkpoints and links keep working.
export const strandTopics = {
  linear: [
    { title: 'Vectors and matrix rules', lessons: ['math-vector-arithmetic', 'math-matrix-rows', 'math-compose-order'] },
    { title: 'Area, inverses and systems', lessons: ['math-determinant-area', 'math-inverse-undo', 'math-elimination'] },
    { title: 'Eigenvectors and best fit', lessons: ['math-eigen-directions', 'math-least-squares'] }
  ],
  calculus: [
    { title: 'Rates and slopes', lessons: ['math-average-rate', 'math-secant-refinement'] },
    { title: 'Running totals', lessons: ['math-signed-accumulation', 'math-accumulation-rate'] },
    { title: 'Prediction and root finding', lessons: ['math-tangent-line', 'math-euler-steps', 'math-newton-roots'] }
  ],
  discrete: [
    { title: 'Logic and proof', lessons: ['math-logic-truth-tables', 'math-loop-invariant', 'math-induction', 'math-proof-contradiction'] },
    { title: 'Counting and recurrences', lessons: ['math-product-rule', 'math-combinations', 'math-recurrence'] },
    { title: 'Remainders and binary', lessons: ['math-modular', 'math-binary-representation', 'math-bitwise'] },
    { title: 'State machines and graphs', lessons: ['math-state-machine', 'math-graphs', 'math-topological-order'] },
    { title: 'Measurement data', lessons: ['math-measurement-spread'] }
  ],
  'number-theory': [
    { title: 'Divisibility and the gcd', lessons: ['nt-divisibility', 'nt-gcd-euclid', 'nt-bezout'] },
    { title: 'Primes and factorisation', lessons: ['nt-primes', 'nt-factorization'] },
    { title: 'Modular arithmetic', lessons: ['nt-residues', 'nt-inverse', 'nt-crt'] },
    { title: 'Powers and primality tests', lessons: ['nt-fast-power', 'nt-fermat-euler', 'nt-primality'] }
  ]
}

// Mathematics for physics takes its topics from the textbook groups. These parts gather those groups by
// branch of mathematics. Each lists consecutive groups, so the study order stays the same.
export const physicsMathParts = [
  ['Calculus', ['Rates, totals and approximations', 'Growth, decay and oscillation', 'Energy and work']],
  ['Linear algebra', ['Vectors and reference frames', 'Constraints and eigenvectors']],
  ['Vector calculus', ['Integration and flux', 'Circulation and curl']],
  ['Differential equations', ['Equilibrium, damping and resonance', 'First-order equations', 'Second-order equations', 'Systems and the phase plane']],
  ['Fourier methods', ['Fourier modes and partial differential equations']],
  ['Review', ['Mixed problems']]
]
export const partOf = title => physicsMathParts.find(([, topics]) => topics.includes(title))?.[0]

export function inTopicOrder(strand, blocks) {
  const order = strandTopics[strand].flatMap(topic => topic.lessons)
  const found = new Map(blocks.map(block => [block.id, block]))
  if (order.length !== blocks.length || new Set(order).size !== order.length || !order.every(id => found.has(id))) {
    throw new Error('Every ' + strand + ' lesson belongs to one topic in lesson-topics.mjs')
  }
  return order.map(id => found.get(id))
}
