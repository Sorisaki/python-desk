// Studio editorial illustrations matching the midnight-navy and burnished-brass aesthetic of study-desk.webp.
// Every artwork is served locally with no inline styles or external requests.

export const ART_FILES = [
  '/art/art-code-foundations.webp',
  '/art/art-code-architecture.webp',
  '/art/art-code-records.webp',
  '/art/art-code-workshop.webp',
  '/art/art-code-combine.webp',
  '/art/art-code-algorithms.webp',
  '/art/art-code-graphs.webp',
  '/art/art-code-streams.webp',
  '/art/art-math-linear.webp',
  '/art/art-math-calculus.webp',
  '/art/art-math-dynamics.webp',
  '/art/art-physics-forces.webp'
]

const keys = {
  // Python (8 units + capstone)
  fundamentals: 'code-foundations',
  programs: 'code-architecture',
  'python-bridge-unit': 'code-records',
  'python-practical-unit': 'code-workshop',
  'python-combine-unit': 'code-combine',
  'python-algorithms-unit': 'code-algorithms',
  'python-structures-unit': 'code-graphs',
  'python-streams-unit': 'code-streams',
  'python-capstone': 'study-desk',
  'python-event-registration': 'study-desk',

  // C++ (4 units)
  'cpp-fundamentals': 'code-workshop',
  'cpp-programs': 'code-architecture',
  'cpp-bridge-unit': 'code-records',
  'cpp-practical-unit': 'code-algorithms',

  // C (1 unit, 3 chapters + CRC capstone)
  'c-unit-foundations': 'code-architecture',
  'c-values-arrays': 'code-architecture',
  'c-pointers-memory': 'code-graphs',
  'c-strings-records': 'code-records',
  'c-capstone-crc': 'code-workshop',
  'capstone-crc32': 'code-workshop',

  // Maths strands and units
  linear: 'math-linear',
  'math-unit-linear': 'math-linear',
  calculus: 'math-calculus',
  'math-unit-calculus': 'math-calculus',
  discrete: 'code-graphs',
  'math-unit-discrete': 'code-graphs',
  'number-theory': 'code-records',
  'math-unit-number-theory': 'code-records',
  'physics-maths': 'math-dynamics',
  'math-unit-physics-maths': 'math-dynamics',

  // Maths for physics pillars and topic groups (varied studio art matched to subject matter)
  'mp-pillar-calculus': 'math-calculus',
  'mp-pillar-linear': 'math-linear',
  'mp-pillar-fields': 'code-graphs',
  'mp-pillar-dynamics': 'math-dynamics',
  'Rates, totals and approximations': 'math-calculus',
  'Energy and work': 'physics-forces',
  'Integration and flux': 'code-streams',
  'Vectors and reference frames': 'math-linear',
  'Constraints and eigenvectors': 'code-workshop',
  'Circulation and curl': 'code-graphs',
  'Differential equations': 'code-architecture',
  'Dynamics and response': 'study-desk',
  'First-order equations': 'code-foundations',
  'Second-order equations': 'code-combine',
  'Systems and the phase plane': 'math-dynamics',
  'Fourier modes and partial differential equations': 'code-algorithms',
  'Mixed problems': 'code-records',

  // Maths Practice card accents
  'math-labs': 'code-workshop',
  'math-applications': 'study-desk',

  // Physics domains, 12 units, fieldwork & circuit capstone
  'physics-mechanics': 'physics-forces',
  'physics-waves': 'math-dynamics',
  'physics-em': 'study-desk',
  'physics-fieldwork': 'code-records',
  'physics-motion-unit': 'math-calculus',
  'physics-motion': 'math-calculus',
  'physics-forces-unit': 'physics-forces',
  'physics-forces': 'physics-forces',
  'physics-conservation-unit': 'code-combine',
  'physics-conservation': 'code-combine',
  'physics-equilibrium-unit': 'code-architecture',
  'physics-equilibrium': 'code-architecture',
  'physics-rigid-bodies-unit': 'math-linear',
  'physics-rigid-bodies': 'math-linear',
  'physics-wave-motion-unit': 'code-streams',
  'physics-wave-motion': 'code-streams',
  'physics-oscillators-unit': 'math-dynamics',
  'physics-oscillators': 'math-dynamics',
  'physics-coupled-oscillators-unit': 'math-linear',
  'physics-coupled-oscillators': 'math-linear',
  'physics-wave-interference-unit': 'code-algorithms',
  'physics-wave-interference': 'code-algorithms',
  'physics-electric-fields-unit': 'code-graphs',
  'physics-electric-fields': 'code-graphs',
  'physics-circuits-unit': 'code-workshop',
  'physics-circuits': 'code-workshop',
  'capstone-circuit': 'code-workshop',
  'physics-magnetic-fields-unit': 'code-foundations',
  'physics-magnetic-fields': 'code-foundations',
  'physics-induction-unit': 'study-desk',
  'physics-induction': 'study-desk'
}

export function artKey(id) {
  return keys[id] ?? 'code-foundations'
}

export function artSrc(id) {
  const key = artKey(id)
  return key === 'study-desk' ? '/study-desk.webp' : '/art/art-' + key + '.webp'
}

export function courseArt(unitId, { eager = false, className = '' } = {}) {
  const key = artKey(unitId)
  const cls = className ? ' ' + className : ''
  return `<span class="course-art art-${key}${cls}" aria-hidden="true"><img src="${artSrc(unitId)}" alt="" width="640" height="360" loading="${eager ? 'eager' : 'lazy'}" decoding="async"></span>`
}
