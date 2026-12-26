// Destination IDs double as asset names. Only these files can be served, even
// when a recommendation comes from an old saved lesson or an unknown skill.
const pythonUnits = [
  'fundamentals', 'programs', 'python-bridge-unit', 'python-practical-unit',
  'python-combine-unit', 'python-algorithms-unit', 'python-structures-unit', 'python-streams-unit'
]
const cppUnits = ['cpp-fundamentals', 'cpp-programs', 'cpp-bridge-unit', 'cpp-practical-unit']
const cChapters = ['c-values-arrays', 'c-pointers-memory', 'c-strings-records']
const physicsChapters = [
  'physics-motion', 'physics-forces', 'physics-conservation', 'physics-equilibrium',
  'physics-rigid-bodies', 'physics-wave-motion', 'physics-oscillators', 'physics-coupled-oscillators',
  'physics-wave-interference', 'physics-wave-equation', 'physics-electric-fields', 'physics-circuits',
  'physics-magnetic-fields', 'physics-induction'
]
const practiceStrands = ['linear', 'calculus', 'discrete', 'number-theory']
const strands = [...practiceStrands, 'physics-maths']

// The book directory identifies topic groups by title. Keep that vocabulary
// here so headings never become file paths.
const topics = new Map([
  ['Rates, totals and approximations', 'rates-totals'],
  ['Growth, decay and oscillation', 'differential-equations'],
  ['Energy and work', 'energy-work'],
  ['Vectors and reference frames', 'vectors-frames'],
  ['Constraints and eigenvectors', 'constraints-eigenvectors'],
  ['Integration and flux', 'integration-flux'],
  ['Circulation and curl', 'circulation-curl'],
  ['Equilibrium, damping and resonance', 'dynamics-response'],
  ['First-order equations', 'first-order'],
  ['Second-order equations', 'second-order'],
  ['Systems and the phase plane', 'phase-plane'],
  ['Fourier modes and partial differential equations', 'fourier-modes'],
  ['Mixed problems', 'mixed-problems']
])

const covers = new Set([
  ...pythonUnits, ...cppUnits, 'c-unit-foundations', ...cChapters,
  ...cChapters.map(id => 'learn-' + id),
  'expressions', 'conditionals', 'loops', 'functions', 'lists', 'debugging', 'python-text',
  'python-transform-records', 'python-testable-functions', 'python-repeated-pairs',
  'python-combine-totals', 'python-search', 'python-insertion-sort', 'python-stack-queue',
  'python-graph-hops', 'python-stream-cursor', 'python-stream-processing',
  'cpp-values', 'cpp-branches', 'cpp-loops', 'cpp-functions', 'cpp-vectors', 'cpp-debug',
  'cpp-records', 'cpp-record-tallies', 'cpp-parameter-modes', 'cpp-vector-algorithms',
  'python-event-registration', 'c-capstone-crc',
  ...pythonUnits.map(id => 'project-' + id),
  ...[...pythonUnits, ...cppUnits, ...cChapters, 'python-event-registration', 'c-capstone-crc']
    .map(id => 'practice-' + id),
  ...strands.map(id => 'math-unit-' + id),
  'math-linear', 'math-calculus', 'math-discrete', 'math-number-theory', 'math-physics',
  ...practiceStrands.flatMap(id => ['-labs', '-exercises', '-applications'].map(suffix => id + suffix)),
  'mp-pillar-calculus', 'mp-pillar-linear', 'mp-pillar-fields', 'mp-pillar-dynamics',
  ...topics.values(),
  ...physicsChapters, ...physicsChapters.map(id => id + '-unit'),
  'physics-mechanics', 'physics-waves', 'physics-em', 'physics-fieldwork',
  'field-pulls', 'field-gates', 'capstone-crc32', 'capstone-circuit'
])

const pathFor = key => '/art/' + key + '.webp'
export const ART_FILES = [...covers].map(pathFor)

export function artKey(id) {
  if (id === 'python-capstone') return 'python-event-registration'
  if (strands.includes(id)) return 'math-unit-' + id
  const key = topics.get(id) ?? id
  return covers.has(key) ? key : 'study-desk'
}

export function artSrc(id) {
  const key = artKey(id)
  return key === 'study-desk' ? '/study-desk.webp' : pathFor(key)
}

// A task's chapter is more specific than its Practice section. The list-state
// exercises, for example, use a separate skill but share the Lists objectives.
export function taskArt(course, task) {
  if (!task) return
  return covers.has(task.skill) ? task.skill : course.objectiveFor(task.objective)?.chapter.id ?? task.skill
}

export function artImage(id, className = '', eager = true) {
  const cls = className ? ' class="' + className + '"' : ''
  return `<img${cls} src="${artSrc(id)}" alt="" width="1774" height="887" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`
}

export function courseArt(id, { eager = false } = {}) {
  return `<span class="course-art" aria-hidden="true">${artImage(id, '', eager)}</span>`
}
