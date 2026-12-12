import { physicsMathBridges } from './physics-math-paths.mjs'

export const physicsBookURL = (chapter, part, origin) => '/physics#textbook' +
  (chapter ? '/' + chapter + (part ? '/' + part + (origin ? '/' + origin : '') : '') : '')

export const physicsBridges = {
  ...physicsMathBridges,
  'flux-dot': {
    chapter: 'physics-induction', part: 'physics-magnetic-flux',
    text: 'Use the dot product to select the magnetic component along the area normal. The sign tells which way the field crosses.',
    label: 'Review projections and the dot product in Linear Algebra',
    strand: 'linear', reading: 'math-vector-arithmetic', heading: 'dot-product',
    apply: 'Project a magnetic field onto a coil’s normal'
  },
  'flux-rate': {
    chapter: 'physics-induction', part: 'physics-faraday-lenz', task: 'physics-induction-emf-lab',
    text: 'Use the signed change and the actual time width for each interval. The average rate is the slope of the secant between those readings.',
    label: 'Review secant slopes in Numerical Calculus',
    strand: 'calculus', reading: 'math-secant-refinement', heading: 'secant-and-tangent', mathLesson: 'math-secant-refinement',
    apply: 'Find the signed emf on different sampling windows'
  },
  'flux-python': {
    chapter: 'physics-induction', part: 'physics-faraday-lenz', task: 'physics-induction-emf-lab',
    python: 'lists-build', codeChapter: 'lists',
    text: 'Append one signed slope per pair of neighboring readings. A list with one sample has no pair.',
    label: 'Review building results in order in Python', apply: 'Build an emf trace from a flux log'
  },
  'electric-components': {
    chapter: 'physics-electric-fields', part: 'physics-electric-field',
    text: 'Draw each field contribution at the same target, then add the horizontal and vertical components separately.',
    label: 'Review vector addition in Linear Algebra',
    strand: 'linear', reading: 'math-vector-arithmetic', heading: 'add-and-scale',
    apply: 'Add electric-field vectors before applying a test charge'
  },
  'electric-potential': {
    chapter: 'physics-electric-fields', part: 'physics-electric-potential',
    text: 'A zero reading and a zero local slope describe different features of a graph.',
    label: 'Review local slope in Numerical Calculus', strand: 'calculus', reading: 'math-secant-refinement', heading: 'secant-and-tangent',
    apply: 'Compare zero electric potential with zero electric field'
  },
  'circuit-linear': {
    chapter: 'physics-circuits', part: 'physics-kirchhoff',
    text: 'Use the resistor relations to eliminate branch currents, then substitute the voltage back into each equation.',
    label: 'Review elimination in Linear Algebra',
    strand: 'linear', reading: 'math-linear-systems', heading: 'eliminate', mathLesson: 'math-matrix-rows',
    apply: 'Solve circuit currents and check the sign of each branch'
  },
  'circuit-python': {
    chapter: 'physics-circuits', part: 'physics-resistor-network', task: 'physics-circuit-lab',
    text: 'Compute the shared voltage once and use it to calculate the current through each branch. A single-branch hand check can test the helper.',
    label: 'Review helper contracts and test cases in Python',
    python: 'py-test-compose', codeChapter: 'python-testable-functions',
    apply: 'Compute branch currents from a shared voltage'
  },
  'wave-components': {
    chapter: 'physics-wave-interference', part: 'physics-wave-superpose', task: 'physics-wave-overlap-lab',
    text: 'As when adding vector components, pair entries by their meaning. For pulse lists, the shared meaning is the measured position.',
    label: 'Review component-by-component addition in Linear Algebra',
    strand: 'linear', reading: 'math-vector-arithmetic', heading: 'add-and-scale',
    apply: 'Combine overlapping wave pulses point by point'
  },
  'wave-rate': {
    chapter: 'physics-wave-motion', part: 'physics-wave-travel',
    text: 'Track one marked crest at two times and divide its displacement by the elapsed time. Use the result to predict an arrival.',
    label: 'Review rise and run in Numerical Calculus',
    strand: 'calculus', reading: 'math-average-rate', heading: 'average-velocity', task: 'physics-wave-arrival-lab', mathLesson: 'math-average-rate',
    apply: 'Use a crest’s speed to predict when it reaches a marker'
  },
  'motion-samples': {
    chapter: 'physics-motion', part: 'physics-samples',
    text: 'Add signed changes on unequal time intervals. Use each interval’s own width and state how velocity changes between samples.',
    label: 'Review signed accumulation in Numerical Calculus',
    strand: 'calculus', reading: 'math-signed-accumulation', heading: 'choose-an-interpolation',
    task: 'physics-sampled-displacement', mathLesson: 'math-signed-accumulation',
    apply: 'Compare a sampled displacement with the exact trip'
  },
  'motion-accumulate': {
    chapter: 'physics-motion', part: 'physics-samples',
    text: 'Accumulate each interval’s signed displacement once. Keep the total outside the loop.',
    label: 'Review running totals in Python', python: 'loops-total', codeChapter: 'loops', task: 'physics-sampled-displacement',
    apply: 'Accumulate signed changes from a motion log'
  },
  'motion-cpp': {
    chapter: 'physics-motion', part: 'physics-graphs',
    text: 'A signed slope can be fractional even when both position and time are integers.',
    label: 'Compare integer and floating-point velocity in C++', cpp: 'cpp-values-divide', codeChapter: 'cpp-values',
    apply: 'Read velocity from the slope of a position graph'
  },
  'force-components': {
    chapter: 'physics-forces', part: 'physics-components',
    text: 'Keep horizontal and vertical entries in the same order, then add just the matching components.',
    label: 'Review vector components in Linear Algebra',
    strand: 'linear', reading: 'math-vector-arithmetic', heading: 'add-and-scale', mathLesson: 'math-vector-arithmetic',
    apply: 'Add horizontal and vertical forces on a crate'
  },
  'energy-work': {
    chapter: 'physics-conservation', part: 'physics-work',
    text: 'The dot product uses the component of force along the displacement and keeps its sign.',
    label: 'Review the dot product in Linear Algebra', strand: 'linear', reading: 'math-vector-arithmetic', heading: 'dot-product',
    apply: 'Predict positive, zero, or negative work'
  },
  'magnetic-radius': {
    chapter: 'physics-magnetic-fields', part: 'physics-magnetic-paths',
    text: 'In r = mv/(|q|B), group the whole denominator. Then check the units and which velocity component belongs in v.',
    label: 'Review grouping in Python expressions', python: 'expressions-order', codeChapter: 'expressions',
    apply: 'Group the denominator in a magnetic-radius calculation'
  },
  'support-reactions': {
    chapter: 'physics-equilibrium', part: 'physics-supports',
    text: 'Solve for two unknown reactions using a force equation and a moment equation. Check the result in both equations.',
    label: 'Review elimination in Linear Algebra', task: 'physics-check-support-reactions',
    strand: 'linear', reading: 'math-linear-systems', heading: 'eliminate',
    apply: 'Solve a two-support beam and check whether it can balance'
  },
  'torque-code': {
    chapter: 'physics-equilibrium', part: 'physics-moments',
    text: 'Separate one force calculation from the running total. Use a sign-changing test to check the function contract.',
    label: 'Review helper contracts and testing in Python',
    python: 'py-test-compose', codeChapter: 'python-testable-functions', task: 'physics-torque-directions',
    apply: 'Compose a signed torque helper and a total'
  }
}

const applications = Object.entries(physicsBridges).filter(([, entry]) => entry.apply)
const mathContext = /^[a-z0-9@:!~._-]+$/i

export const bridgeMathChapter = entry => entry.mathChapter ?? 'math-' + entry.strand

function applicationSource(entry, surface, context = '') {
  if (surface === 'math-book' && entry.strand && entry.reading)
    return ['/math#math-reading/' + entry.strand + '/' + entry.reading + '/' + context + '/' + entry.heading, 'Back to the Maths reading']
  if (surface === 'math-lesson' && entry.strand && entry.mathLesson)
    return ['/math#learn/' + bridgeMathChapter(entry) + '@1/' + entry.mathLesson, 'Back to the Maths lesson']
  if (surface === 'python-lesson' && entry.python && entry.codeChapter)
    return ['/#learn/' + entry.codeChapter + '@1/' + entry.python, 'Back to the Python lesson']
  if (surface === 'cpp-lesson' && entry.cpp && entry.codeChapter)
    return ['/cpp#learn/' + entry.codeChapter + '@1/' + entry.cpp, 'Back to the C++ lesson']
}

export function physicsApplicationLinks(surface, chapter, part, origin) {
  const context = surface === 'math-book' && typeof origin === 'string' && mathContext.test(origin) ?
    ':' + encodeURIComponent(origin).replaceAll('!', '%21') : ''
  return applications.filter(([, entry]) => {
    if (surface === 'math-book') return entry.strand && entry.reading === chapter && entry.heading === part
    if (surface === 'math-lesson') return entry.strand && entry.mathLesson && part === entry.mathLesson && chapter === bridgeMathChapter(entry)
    if (!entry.codeChapter || entry.codeChapter !== chapter) return false
    if (surface === 'python-lesson') return entry.python && entry.python === part
    if (surface === 'cpp-lesson') return entry.cpp && entry.cpp === part
    return false
  }).map(([key, entry]) => [
    physicsBookURL(entry.chapter, entry.part, 'via:' + key + ':' + surface + context), entry.apply
  ])
}

export function physicsSourceReturn(token, chapter, part) {
  const [prefix, key, surface, packed, ...extra] = (token ?? '').split(':')
  const entry = prefix === 'via' && !extra.length && Object.hasOwn(physicsBridges, key) && physicsBridges[key]
  if (!entry?.apply || entry.chapter !== chapter || entry.part !== part) return
  if (packed === undefined) return applicationSource(entry, surface)
  if (surface !== 'math-book') return
  try {
    const context = decodeURIComponent(packed)
    if (mathContext.test(context)) return applicationSource(entry, surface, context)
  } catch {
    return undefined
  }
}

export function physicsReturn(token, subject, objective) {
  const [prefix, key, surface, ...extra] = (token ?? '').split(':')
  const bridge = prefix === 'physics' && !extra.length && Object.hasOwn(physicsBridges, key) && physicsBridges[key]
  const target = ['python', 'cpp'].includes(subject) ? bridge?.[subject] : bridge?.strand
  if (!target || target !== (['python', 'cpp'].includes(subject) ? objective : subject)) return
  if (surface === 'book') return [physicsBookURL(bridge.chapter, bridge.part), 'Back to the Physics reading']
  if (surface === 'lesson') return ['/physics#learn/' + bridge.chapter + '@1/' + bridge.part, 'Back to the Physics lesson']
  if (surface === 'practice' && bridge.task)
    return ['/physics#practice/' + bridge.task + '@1@original', 'Back to the Physics draft']
}
