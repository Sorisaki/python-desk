// What a learner should already know before each planned roadmap area starts.
//
// Each planned area in roadmap-graph.mjs lists its entry needs. A need is met by live lesson blocks
// (`lessons`, block IDs from any course), by another area (`area`), or it is a known gap (`gap`)
// that names the block or course that would fill it. tests/roadmap-prerequisites.test.mjs checks
// that every block ID resolves, that a filled gap moves to `lessons`, that the areas are listed in
// prerequisite order, and that no area becomes a live course while one of its needs is still a gap
// or an area that is not live yet.
// `node tools/prerequisite-coverage.mjs` prints the report and the next gap to fill.
//
// Sources: research/python-desk-systems-knowledge-map.md (stage entry skills and questions).
// Pure data and functions: no DOM, so the roadmap can show these needs to learners later.

// Gaps that existing courses can fill, in the order they should be built.
export const plannedBlocks = {
  'math-binary-representation': { course: 'math', chapter: 'math-discrete', title: 'Write numbers in binary and in a fixed number of bits',
    teaches: 'Place value in base 2 and 16, bytes, unsigned range 0 to 2ⁿ − 1, two’s complement as arithmetic modulo 2ⁿ, and overflow that wraps.' },
  'math-bitwise': { course: 'math', chapter: 'math-discrete', title: 'Test and set bits with masks and shifts',
    teaches: 'Bitwise and, or, xor and not as a truth table applied to each bit, masks that test and set flags, and shifts as multiplying or dividing by 2.' },
  'math-measurement-spread': { course: 'math', chapter: 'math-discrete', title: 'Summarise repeated measurements',
    teaches: 'Median, spread and outliers of repeated timings, and why one run cannot support a claim that one version is faster.' }
}

// Areas in the order to build them. Every area an area needs comes earlier in this list.
export const areaPrerequisites = [
  { id: 'shell', runtime: 'Needs a shell sandbox. The app has none yet, so lessons would simulate pipelines and diffs on recorded output.',
    needs: [
      { need: 'Trace a loop and say what each name holds after it', lessons: ['loops-total', 'debugging-trace'] },
      { need: 'Write a function that returns a result', lessons: ['functions-return'] },
      { need: 'Choose a boundary case for a test', lessons: ['conditionals-boundary', 'py-test-boundary'] },
      { need: 'Read a text stream to its end and report on each line', lessons: ['py-stream-exhaustion', 'py-stream-report'] }
    ] },
  { id: 'c', runtime: 'The bundled Clang compiles C17 to WASI (checked 2026-12-02 with clang -std=c17 -x c), so lessons can run in the browser.',
    needs: [
      { need: 'Write functions with parameters and a return value', lessons: ['functions-inputs', 'functions-return', 'cpp-functions-parameters'] },
      { need: 'Loop over index ranges and stay inside the bounds', lessons: ['loops-range', 'lists-index', 'cpp-loops-bounds', 'cpp-vectors-index'] },
      { need: 'Tell a name, a value and a shared object apart', lessons: ['lists-shared-state', 'cpp-param-value', 'cpp-param-mutate'] },
      { need: 'Predict integer division and the type of an expression', lessons: ['cpp-values-divide'] },
      { need: 'Parse text records and handle end of input and malformed lines', lessons: ['py-stream-exhaustion', 'py-stream-parse', 'py-stream-recover', 'records-split'] },
      { need: 'Write an integer in binary and predict where a fixed-width integer wraps', lessons: ['math-binary-representation'] }
    ] },
  { id: 'architecture', runtime: 'Gates, state machines and bit patterns run as Python or figures. Instruction traces need an emulator or recorded traces.',
    needs: [
      { need: 'Evaluate Boolean expressions with a truth table', lessons: ['math-logic-truth-tables'] },
      { need: 'Run a finite-state machine from a transition table', lessons: ['math-state-machine'] },
      { need: 'Do arithmetic modulo m', lessons: ['math-modular'] },
      { need: 'Write an integer in binary and predict where a fixed-width integer wraps', lessons: ['math-binary-representation'] },
      { need: 'Test and set bits with masks and shifts', lessons: ['math-bitwise'] },
      { need: 'Read a C function with arrays and a call', area: 'c' }
    ] },
  { id: 'systems', runtime: 'Needs processes and file descriptors, which WASI only partly provides. Start from recorded traces.',
    needs: [
      { need: 'Compose programs with pipes and read exit status', area: 'shell' },
      { need: 'Own a buffer and its bounds in C', area: 'c' },
      { need: 'Recover from a malformed line without losing the report', lessons: ['py-stream-recover', 'py-stream-report'] }
    ] },
  { id: 'os', runtime: 'xv6 needs a RISC-V emulator. Until one is bundled, trace recorded system calls and read source.',
    needs: [
      { need: 'Use processes and file descriptors from userspace', area: 'systems' },
      { need: 'Follow instructions, privilege levels and a trap', area: 'architecture' },
      { need: 'Use C pointers and structs', area: 'c' }
    ] },
  { id: 'concurrency', runtime: 'Interleavings can be stepped deterministically in Python before any real threads.',
    needs: [
      { need: 'Explain how two names can change one shared object', lessons: ['lists-shared-state'] },
      { need: 'Keep a queue’s order while items arrive and leave', lessons: ['py-structure-serve'] },
      { need: 'Read “must happen before” as a partial order and spot a cycle', lessons: ['math-topological-order'] },
      { need: 'State a loop invariant and check it holds', lessons: ['math-loop-invariant'] },
      { need: 'Have one model of how a scheduler switches between processes', area: 'os' }
    ] },
  { id: 'performance', runtime: 'Python timings in the browser vary a lot. Teach counting work first and measuring with repeated runs second.',
    needs: [
      { need: 'Count the work an algorithm does as the input grows', lessons: ['py-search-cost', 'py-sort-work', 'math-recurrence'] },
      { need: 'Summarise repeated measurements with a median and spread', lessons: ['math-measurement-spread'] },
      { need: 'Explain what a cache and memory layout change', area: 'architecture' }
    ] },
  { id: 'kernel', runtime: 'Source reading and documentation work only. Runtime changes need an isolated VM, never the learner’s host.',
    needs: [
      { need: 'Review a focused change with Git', area: 'shell' },
      { need: 'Follow system calls, memory and I/O through a kernel', area: 'os' },
      { need: 'Explain which operations can wait and what a lock protects', area: 'concurrency' }
    ] },
  { id: 'distributed', runtime: 'Lost replies and retries can be simulated deterministically in Python.',
    needs: [
      { need: 'Use process and socket vocabulary', area: 'os' },
      { need: 'Summarise repeated measurements with a median and spread', lessons: ['math-measurement-spread'] },
      { need: 'Search a graph of connected machines', lessons: ['math-graphs'] }
    ] }
]

// Resolve every need against the live block IDs and the list of live course IDs.
export function prerequisiteCoverage(liveBlocks, liveCourses = []) {
  const blocks = liveBlocks instanceof Map ? liveBlocks : new Map([...liveBlocks].map(id => [id, id]))
  const problems = []
  const seen = new Set()
  const areas = areaPrerequisites.map(area => {
    const needs = area.needs.map(entry => {
      if (entry.lessons) {
        const missing = entry.lessons.filter(id => !blocks.has(id))
        for (const id of missing) problems.push(area.id + ': lesson ' + id + ' does not exist')
        return { ...entry, status: missing.length ? 'broken' : 'met', links: entry.lessons.filter(id => blocks.has(id)).map(id => blocks.get(id)) }
      }
      if (entry.area) {
        if (!seen.has(entry.area)) problems.push(area.id + ': needs ' + entry.area + ', which must be listed before it')
        return { ...entry, status: liveCourses.includes(entry.area) ? 'met' : 'planned' }
      }
      if (!plannedBlocks[entry.gap]) problems.push(area.id + ': gap ' + entry.gap + ' has no entry in plannedBlocks')
      if (blocks.has(entry.gap)) problems.push(area.id + ': ' + entry.gap + ' is now a live lesson. Move it from gap to lessons')
      return { ...entry, status: 'gap' }
    })
    seen.add(area.id)
    const gaps = needs.filter(entry => entry.status === 'gap').map(entry => entry.gap)
    if (liveCourses.includes(area.id) && gaps.length) problems.push(area.id + ' is live but still has gaps: ' + gaps.join(', '))
    const waiting = needs.filter(entry => entry.status === 'planned').map(entry => entry.area)
    if (liveCourses.includes(area.id) && waiting.length) problems.push(area.id + ' is live before the areas it needs: ' + waiting.join(', '))
    return { id: area.id, runtime: area.runtime, needs, gaps, live: liveCourses.includes(area.id),
      ready: needs.every(entry => entry.status === 'met') }
  })
  for (const id of Object.keys(plannedBlocks)) {
    if (!areaPrerequisites.some(area => area.needs.some(entry => entry.gap === id)) && !blocks.has(id))
      problems.push('planned block ' + id + ' fills no gap')
  }
  const next = Object.keys(plannedBlocks).find(id => !blocks.has(id))
  return { areas, problems, next: next && { id: next, ...plannedBlocks[next] } }
}

// Which Mathematics for physics lessons each Physics lesson draws on (strand physics-maths, tranche M1: calculus).
// Physics lessons link back to these as prerequisites and refreshers. This is a separate list on purpose: areaPrerequisites
// above describes planned areas only, and its test requires the list to equal the planned map nodes.
// tests/physics-maths.test.mjs checks that every key is a Physics lesson and every value a Mathematics for physics lesson.
export const physicsMathNeeds = {
  'physics-measure': ['mp-lin-orthonormal', 'mp-lin-rotation'],
  'physics-graphs': ['mp-calc-derivative-rules'],
  'physics-acceleration': ['mp-calc-derivative-rules', 'mp-calc-ftc-substitution', 'mp-lin-rotation'],
  'physics-samples': ['mp-calc-ftc-substitution'],
  'physics-system': ['mp-calc-derivative-rules'],
  'physics-components': ['mp-lin-dot-cross', 'mp-lin-orthonormal', 'mp-lin-rotation'],
  'physics-contact': ['mp-calc-first-order-ode', 'mp-calc-exp-trig'],
  'physics-circular': ['mp-calc-derivative-rules', 'mp-calc-exp-trig', 'mp-lin-rotation'],
  'physics-work': ['mp-calc-ftc-substitution', 'mp-calc-line-integral', 'mp-lin-dot-cross'],
  'physics-energy': ['mp-calc-gradient', 'mp-calc-line-integral', 'mp-calc-taylor'],
  'physics-impulse': ['mp-calc-ftc-substitution', 'mp-calc-first-order-ode', 'mp-lin-orthonormal', 'mp-lin-symmetric'],
  'physics-moments': ['mp-calc-ftc-substitution'],
  'physics-repeat-motion': ['mp-calc-exp-trig', 'mp-calc-taylor'],
  'physics-spring-motion': ['mp-calc-exp-trig', 'mp-calc-first-order-ode'],
  'physics-wave-travel': ['mp-calc-derivative-rules'],
  'physics-electric-field': ['mp-calc-ftc-substitution', 'mp-calc-gradient', 'mp-field-source'],
  'physics-electric-potential': ['mp-calc-gradient', 'mp-calc-line-integral', 'mp-field-hole'],
  'physics-capacitor-time': ['mp-calc-first-order-ode', 'mp-calc-exp-trig'],
  'physics-faraday-lenz': ['mp-calc-derivative-rules', 'mp-field-gate', 'mp-field-spin'],
  'physics-rotation': ['mp-calc-derivative-rules', 'mp-lin-dot-cross'],
  'physics-inertia': ['mp-calc-ftc-substitution', 'mp-field-rings'],
  'physics-angular-momentum': ['mp-calc-derivative-rules', 'mp-lin-dot-cross'],
  'physics-spin-axes': ['mp-lin-symmetric', 'mp-lin-principal-axes'],
  'physics-shm-ode': ['mp-calc-derivative-rules', 'mp-calc-exp-trig'],
  'physics-damped-motion': ['mp-calc-exp-trig', 'mp-calc-first-order-ode'],
  'physics-driven-resonance': ['mp-calc-exp-trig'],
  'physics-pendulum-limits': ['mp-calc-taylor']
}
