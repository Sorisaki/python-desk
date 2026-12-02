// Fixed synthetic workload for the shared roadmap query (packet R06).
// Measures graph construction plus one all-match search in memory. It never reads
// learner records, opens a socket, renders HTML or measures browser paint.
// Run from the app folder: node tools/bench-roadmap.mjs
import { atlasGraph, atlasSearch, roadmapCourses } from '../public/roadmap-graph.mjs'
import { makeCourse } from '../public/course.mjs'

const NODES = 25, COUNT = 1200, RETURNED = 14, FIXTURES = 8, WARMUPS = 20, MEASURED = 100

const courses = roadmapCourses()
const shipped = courses.length
for (let c = 0; c < FIXTURES; c++) {
  const units = [], chapters = []
  for (let u = 0; u < 30; u++) {
    const id = 'fixture-' + c + '-' + u
    chapters.push({ id, version: 1, title: 'Fixture chapter', blocks: Array.from({ length: 5 }, (_, b) => ({ id: id + '-' + b, objective: 'measuredlesson ' + b })) })
    units.push({ id: id + '-unit', title: 'Fixture unit', members: [id] })
  }
  courses.push({ id: 'fixture-' + c, title: 'Fixture ' + c, path: '/fixture-' + c, course: makeCourse(chapters, units), units })
}

function fail(message) {
  console.error('structural failure: ' + message)
  process.exit(1)
}

function run() {
  const graph = atlasGraph(courses)
  const result = atlasSearch(graph, courses, 'measuredlesson')
  if (graph.nodes.length !== NODES) fail('nodes=' + graph.nodes.length + ', expected ' + NODES + ' (registry has ' + shipped + ' courses)')
  if (result.count !== COUNT) fail('count=' + result.count + ', expected ' + COUNT)
  if (result.matches.length !== RETURNED) fail('returned=' + result.matches.length + ', expected ' + RETURNED)
  return { graph, result }
}

// Check structure once before trusting any timing.
const { graph, result } = run()
for (let c = 0; c < FIXTURES; c++) {
  const node = graph.byId.get('fixture-' + c)
  if (node?.kind !== 'course' || !(node.x > 1120)) fail('fixture-' + c + ' has no fallback course node')
}
const perCourse = new Map()
for (const match of atlasSearch(graph, courses, 'measuredlesson', Infinity).matches) {
  const course = match.href?.split('#')[0]
  perCourse.set(course, (perCourse.get(course) ?? 0) + 1)
}
if (perCourse.size !== FIXTURES || [...perCourse.values()].some(count => count !== 150) || result.count !== 150 * FIXTURES)
  fail('search did not return every fixture block')

for (let n = 0; n < WARMUPS; n++) run()
const times = []
for (let n = 0; n < MEASURED; n++) {
  const start = performance.now()
  run()
  times.push(performance.now() - start)
}
times.sort((a, b) => a - b)
console.log('node=' + process.version)
console.log('nodes=' + NODES + ' count=' + COUNT + ' returned=' + RETURNED + ' median_ms=' + times[49].toFixed(2) + ' p95_ms=' + times[94].toFixed(2))
