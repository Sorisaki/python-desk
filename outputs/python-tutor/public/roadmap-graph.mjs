import { lessonLink } from './course.mjs'
import { MATH_PREFIX, PYTHON_PREFIX, strands } from './math-model.mjs'
import { tracks } from './tracks.mjs'

export const families = {
  models: 'Mathematical models', code: 'Programming', theory: 'Algorithmic reasoning', systems: 'Computer systems'
}

export const relationships = {
  contains: { name: 'Part of a course', explanation: 'Groups a taught unit within its course.' },
  related: { name: 'Shared idea', explanation: 'Connects ideas used in both areas.' },
  preparation: { name: 'Suggested preparation', explanation: 'Points from helpful background toward a next area.' },
  specialization: { name: 'Future branch', explanation: 'Points toward an optional specialization.' }
}

// Editorial anchors are independent of curriculum and progress. The right-hand
// extension is appended only when a new course has no editorial anchor yet.
const anchors = {
  linear: [111, 139, 'n', 'models'], calculus: [116, 250, 's', 'models'], physics: [280, 108, 'e', 'models'],
  discrete: [347, 213, 'n', 'theory'], 'number-theory': [545, 225, 'e', 'theory'], 'physics-maths': [208, 188, 'n', 'models'], python: [263, 350, 'w', 'code'], cpp: [112, 453, 's', 'code'],
  algorithms: [433, 319, 'n', 'theory'], structures: [437, 452, 'se', 'theory'], shell: [282, 530, 's', 'code'],
  c: [575, 365, 'n', 'systems'], architecture: [619, 173, 'n', 'systems'], systems: [631, 523, 's', 'systems'],
  os: [749, 336, 's', 'systems'], concurrency: [823, 178, 'n', 'systems'], kernel: [960, 299, 'e', 'systems'],
  performance: [838, 452, 'se', 'systems'], distributed: [979, 535, 's', 'systems']
}

const courseNotes = {
  python: 'Start with expressions and loops, then build programs that test, search, group, and report on data.',
  cpp: 'Work with types, references, containers, and ownership in the C++ course. Compare how different languages express the same computation.',
  c: 'Declare values with explicit types and sizes, store them in fixed arrays, and keep every index in bounds. Programs compile as C17 on this computer.',
  linear: 'Use vectors and linear transformations to describe forces, coordinates, and the way a display changes.',
  calculus: 'Estimate rates and recover accumulated change from samples of a moving system.',
  discrete: 'Use truth tables, loop invariants, and finite-state machines to reason about conditions, searches, and machines.',
  'number-theory': 'Build from divisibility and Euclid’s algorithm towards the public-key ideas behind Diffie–Hellman and RSA, then break small keys in Python.',
  'physics-maths': 'Set up derivatives, integrals, series, and first-order equations from a physical description, and use gradients and line integrals for forces and potentials. Explore rotations, flux, circulation and the limits of Stokes’ theorem.',
  physics: 'Model motion, forces, waves, and circuits. Use diagrams, measurements, and programs to test predictions.'
}

// The planned areas and suggested preparations follow the repository's systems
// knowledge map. Each cross-course connection has its own teaching rationale.
const planned = [
  ['discrete', 'Discrete mathematics', 'Use Boolean logic, invariants, and finite-state models as tools for reasoning about programs and machines.'],
  ['shell', 'Shell & Git', 'Compose small programs through standard streams, interpret exit status, and review changes with Git. This path can start alongside Python.'],
  ['c', 'C', 'Study explicit representation and lifetime through arrays, pointers, bounds, and multi-file builds. A planned project ports a Python text report to C.'],
  ['architecture', 'Computer architecture', 'Trace a compiled function through registers, instructions, a call, and a return. Build toward memory hierarchy, privilege, and page tables.'],
  ['systems', 'Systems programming', 'Build and debug userspace programs that manage buffers, parse streams, and use processes and file descriptors.'],
  ['os', 'Operating systems', 'Follow a system call from userspace into xv6 and back. Investigate processes, memory, and how the kernel enforces boundaries.'],
  ['concurrency', 'Concurrency', 'Trace a failing interleaving, explain the invariant of a bounded queue, and study how shared state is synchronized.'],
  ['kernel', 'Linux kernel development', 'Start with Git and source reading to check documentation at a pinned revision. Later runtime work builds on C, operating systems, and an isolated lab.'],
  ['performance', 'Performance engineering', 'Ask a measurable cost question, compare the results over several input sizes, and explain where an optimization stops helping.'],
  ['distributed', 'Distributed systems', 'Reason about timeouts, lost replies, and retries, then define what a service promises and how to measure it.']
]

const featuredUnits = [
  ['algorithms', 'python', 'python-algorithms-unit', 'Algorithms', 'Compare search and sorting strategies. Use a shrinking interval and counts of work to explain what each algorithm guarantees.'],
  ['structures', 'python', 'python-structures-unit', 'Data structures', 'Choose stacks, queues, sets, and adjacency lists according to the work a program needs to do. Trace how a queue explores a graph.']
]

const connections = [
  ['linear', 'physics', 'related', 'Vector addition gives the components used in the force-balance investigation.'],
  ['calculus', 'physics', 'related', 'Rates and signed accumulation connect position and velocity in the motion studies.'],
  ['linear', 'python', 'related', 'Reading nested rows in Python supports composing display-grid transforms.'],
  ['calculus', 'python', 'related', 'Loops and running totals implement accumulation over sampled intervals.'],
  ['physics', 'cpp', 'related', 'The timing gate compares fractional velocity with C++ integer division.', 'top'],
  ['python', 'algorithms', 'contains', 'Search, sorting, and the cost of work are taught within Python.'],
  ['python', 'structures', 'contains', 'Stacks, queues, and graph exploration are taught within Python.'],
  ['discrete', 'algorithms', 'related', 'Invariants explain why search is correct, and growth rates describe how much work it does.'],
  ['discrete', 'python', 'related', 'Python dictionary lookups run a state machine’s transition table, and truth tables explain and, or, and not.'],
  ['calculus', 'physics-maths', 'preparation', 'Rates, accumulation and Euler steps from Numerical Calculus become derivative rules, the fundamental theorem and first-order equations solved exactly.'],
  ['linear', 'physics-maths', 'preparation', 'Vectors and linear maps from Linear Algebra are extended to three dimensions, bases and eigenvectors in the physics mathematics.'],
  ['physics-maths', 'physics', 'preparation', 'Physics lessons on energy, oscillation and conservation use these tools, and each links back to the lesson that teaches them.'],
  ['discrete', 'number-theory', 'preparation', 'Remainders, loop invariants and induction from Discrete Mathematics carry Euclid’s algorithm and the proofs in Number Theory.'],
  ['number-theory', 'algorithms', 'related', 'Euclid’s algorithm was the first algorithm whose worst case was proved, and its bound is a halving argument like the search’s.'],
  ['discrete', 'architecture', 'related', 'Boolean algebra and finite-state models help describe logic and registers.'],
  ['structures', 'concurrency', 'related', 'Queue behavior carries over to the planned bounded-queue exercise on shared state.', 'arc'],
  ['python', 'c', 'preparation', 'Functions, conditionals, loops, and boundary tests prepare you for C while you continue Python.'],
  ['python', 'shell', 'related', 'A Python report can become one step in a shell pipeline.', 'short'],
  ['shell', 'systems', 'preparation', 'Pipelines and exit status give you a concrete view of process boundaries and file streams.'],
  ['c', 'architecture', 'related', 'Read generated instructions to connect C expressions and calls to machine behavior.'],
  ['c', 'systems', 'preparation', 'Pointers, arrays, and lifetime prepare you to trace buffers across a multi-file program.'],
  ['systems', 'os', 'preparation', 'Userspace processes and descriptors give system calls a concrete purpose.'],
  ['architecture', 'os', 'preparation', 'Instructions, privilege levels, and page tables prepare you to follow xv6 traps.'],
  ['os', 'concurrency', 'related', 'Scheduling gives a concrete model for tracing interleavings and explaining what locks protect.'],
  ['os', 'kernel', 'specialization', 'The kernel plan builds on process, memory, and I/O mechanisms studied in xv6.'],
  ['concurrency', 'kernel', 'preparation', 'Context and locking help explain which kernel operations can wait.'],
  ['os', 'distributed', 'specialization', 'Process and socket concepts carry over to distributed systems, a separate route from kernel development.'],
  ['algorithms', 'performance', 'related', 'Counting operations gives a cost model to compare with measured behavior.', 'lower'],
  ['architecture', 'performance', 'related', 'The memory hierarchy offers a mechanism to test when timing changes with data layout.']
]

export const pathways = {
  modeling: { title: 'Model the physical world', nodes: ['linear', 'calculus', 'physics', 'python', 'cpp'] },
  algorithms: { title: 'Reason about algorithms', nodes: ['python', 'discrete', 'algorithms', 'structures', 'performance'] },
  kernel: { title: 'From Python to the kernel', nodes: ['python', 'shell', 'c', 'architecture', 'systems', 'os', 'concurrency', 'kernel'] }
}

export function roadmapCourses() {
  return Object.entries(tracks).flatMap(([id, track]) => {
    if (id === 'math') return strands.map(strand => ({ id: strand.id, title: strand.title, path: '/math', prefix: MATH_PREFIX,
      course: track.course, units: track.course.units.filter(unit => unit.id === 'math-unit-' + strand.id) }))
    const path = id === 'python' ? '/' : '/' + id
    const prefix = id === 'python' ? PYTHON_PREFIX : 'python-desk.' + id + '.v1.'
    return [{ id, title: track.language, path, prefix, course: track.course, units: track.course.units }]
  })
}

// Maths shares one course object across one atlas descriptor per strand. Resolve the unit within that scope.
export function unitLocation(candidates, course, unitId) {
  if (!unitId) return
  let location
  for (const descriptor of candidates) {
    if (descriptor.course !== course) continue
    for (const unit of descriptor.units) {
      if (unit.id !== unitId) continue
      if (location) return
      location = { courseId: descriptor.id, unitId, href: '#roadmap/' + descriptor.id + '/' + unitId }
    }
  }
  return location
}

export function atlasGraph(courses) {
  const active = courses.map(({ id, title }) => ({ id, title, kind: 'course', description: courseNotes[id] ?? 'Explore the units and lessons in this course.' }))
  const units = featuredUnits.flatMap(([id, courseId, unitId, title, description]) => courses
    .find(course => course.id === courseId)?.units.some(unit => unit.id === unitId) ? [{ id, courseId, unitId, title, description, kind: 'unit' }] : [])
  const future = planned.filter(([id]) => !active.some(node => node.id === id)).map(([id, title, description]) => ({ id, title, description, kind: 'planned' }))
  let appended = 0
  const nodes = [...active, ...units, ...future].map(node => {
    const [x, y, side, family] = anchors[node.id] ?? [1220 + 235 * Math.floor(appended / 4), 125 + 120 * (appended++ % 4), 'e', 'code']
    return { ...node, x, y, side, family }
  })
  const byId = new Map(nodes.map(node => [node.id, node]))
  const edges = connections.filter(([from, to]) => byId.has(from) && byId.has(to))
    .map(([from, to, kind, explanation, bend]) => ({ from, to, kind, explanation, bend }))
  return { nodes, byId, edges, width: Math.max(1120, ...nodes.filter(node => node.x > 1120).map(node => node.x + 225)), height: 608 }
}

export function unitProgress(row, current) {
  if (!row?.total) return 'available'
  if (row.chapters.length === row.unit.members.length && row.tried === row.total && (!row.unit.quiz || row.submission) &&
    row.chapters.every(({ chapter, submission }) => !chapter.quiz || submission)) return 'complete'
  return row.tried || row.submission || row.chapters.some(chapter => chapter.submission) || current ? 'studying' : 'available'
}

export function atlasProgress(rows, node, activeUnit) {
  if (node.kind === 'planned') return { status: 'planned' }
  const evidence = node.unitId ? rows.filter(row => row.unit.id === node.unitId) : rows
  const completed = evidence.filter(row => unitProgress(row) === 'complete').length
  const total = evidence.reduce((sum, row) => sum + row.total, 0)
  const tried = evidence.reduce((sum, row) => sum + row.tried, 0)
  const correct = evidence.reduce((sum, row) => sum + row.correct, 0)
  const status = completed && completed === evidence.length ? 'complete' :
    evidence.some(row => unitProgress(row, row.unit.id === activeUnit) !== 'available') ? 'studying' : 'available'
  return { completed, total, tried, correct, units: evidence.length, status }
}

export function atlasSearch(graph, courses, query, limit = 14) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return { matches: [], count: 0 }
  const matches = (title, context = '') => words.every(word => (title + ' ' + context).toLowerCase().includes(word))
  const results = graph.nodes.filter(node => matches(node.title)).map(node => ({
    title: node.title, context: node.kind === 'planned' ? 'Planned area' : node.kind === 'unit' ? 'Topic in Python' : 'Course', node: node.id
  }))
  for (const descriptor of courses) {
    const { title, path, course, units } = descriptor
    for (const unit of units) {
      if (matches(unit.title, title)) {
        const location = unitLocation([descriptor], course, unit.id)
        if (location) results.push({ title: unit.title, context: title + ' · Unit', href: location.href })
      }
      for (const chapterId of unit.members) {
        const chapter = course.findChapter(chapterId)
        if (!chapter) continue
        for (const block of chapter.blocks) {
          if (matches(block.objective, [chapter.title, unit.title, title, block.id.replaceAll('-', ' ')].join(' '))) results.push({
            title: block.objective, context: title + ' · ' + chapter.title, href: path + lessonLink(chapter, block)
          })
        }
      }
    }
  }
  return { matches: results.slice(0, limit), count: results.length }
}

// Label placements drawn by roadmap-atlas.mjs (its `sides` table). Kept here so the
// declaration check needs no rendering module.
export const labelSides = ['n', 's', 'e', 'w', 'se']

// Fresh copies of the editorial tables, for single-defect fixtures. Editing a copy never
// changes the map.
export const editorialDeclarations = () => structuredClone({ anchors, planned, featuredUnits, connections, pathways })

// Checks the editorial declarations against the live course registry before atlasGraph
// filters anything out. Returns one message per defect; an empty list means valid.
// Fixtures may replace any declaration table with a copy. Production tables stay private.
export function graphDiagnostics(courses = roadmapCourses(), declarations = {}) {
  const {
    anchors: poses = anchors, planned: placeholders = planned, featuredUnits: aliases = featuredUnits,
    connections: lines = connections, pathways: routes = pathways
  } = declarations
  const errors = []
  const fail = message => errors.push('roadmap: ' + message)
  const repeated = (ids, namespace) => {
    const seen = new Set()
    for (const id of ids) {
      if (seen.has(id)) fail('duplicate ' + namespace + ' ID ' + id)
      seen.add(id)
    }
    return seen
  }
  const active = repeated(courses.map(course => course.id), 'course')
  const aliasIds = repeated(aliases.map(([id]) => id), 'featured unit')
  const placeholderIds = repeated(placeholders.map(([id]) => id), 'planned area')
  // A live course may replace a planned area with the same ID; that is the promotion convention.
  for (const id of aliasIds) {
    if (active.has(id)) fail('featured unit ' + id + ' collides with course ' + id)
    if (placeholderIds.has(id)) fail('featured unit ' + id + ' collides with planned area ' + id)
  }
  for (const [id, courseId, unitId, title, description] of aliases) {
    const course = courses.find(entry => entry.id === courseId)
    if (!course) fail('featured unit ' + id + ' references missing course ' + courseId)
    else if (!course.units.some(unit => unit.id === unitId)) fail('featured unit ' + id + ' references missing unit ' + unitId + ' in ' + courseId)
    if (!title?.trim() || !description?.trim()) fail('featured unit ' + id + ' has no title or description')
  }
  for (const [id, title, description] of placeholders)
    if (!title?.trim() || !description?.trim()) fail('planned area ' + id + ' has no title or description')
  const known = new Set([...active, ...aliasIds, ...placeholderIds])
  const connected = new Set()
  for (const [from, to, kind, explanation] of lines) {
    const label = 'connection ' + from + ' -> ' + to
    for (const end of [from, to]) if (!known.has(end)) fail(label + ' references unknown topic ' + end)
    if (!Object.hasOwn(relationships, kind)) fail(label + ' has unsupported kind ' + kind)
    if (typeof explanation !== 'string' || !explanation.trim()) fail(label + ' has no teaching rationale')
    if (known.has(from) && known.has(to)) connected.add(from).add(to)
  }
  for (const [pathId, route] of Object.entries(routes))
    for (const id of route.nodes) if (!known.has(id)) fail('pathway ' + pathId + ' references unknown topic ' + id)
  // Featured and planned topics, and live courses placed by an editorial anchor, need a valid
  // pose and at least one connection. A new course without an anchor uses the fallback column.
  const editorial = [...aliasIds, ...placeholderIds, ...[...active].filter(id => Object.hasOwn(poses, id))]
  for (const id of new Set(editorial)) {
    const pose = poses[id]
    if (!pose) fail('topic ' + id + ' has no map position')
    else {
      const [x, y, side, family] = pose
      if (!Number.isFinite(x) || !Number.isFinite(y)) fail('topic ' + id + ' has non-finite map coordinates')
      if (!labelSides.includes(side)) fail('topic ' + id + ' has unsupported label side ' + side)
      if (!Object.hasOwn(families, family)) fail('topic ' + id + ' has unsupported family ' + family)
    }
    if (!connected.has(id)) fail('topic ' + id + ' has no connection')
  }
  return errors
}
