import assert from 'node:assert/strict'
import test from 'node:test'
import { atlasGraph, roadmapCourses } from '../public/roadmap-graph.mjs'

// Reviewed oracle: research/roadmap-plan/evidence/layout.md, transcribed as literals.
// These values are an independent expectation and are never read from the module under test.
const reviewed = {
  linear: [111, 139, 'n', 'models'], calculus: [116, 250, 's', 'models'], physics: [280, 108, 'e', 'models'],
  discrete: [347, 213, 'e', 'theory'], python: [263, 350, 'w', 'code'], cpp: [112, 453, 's', 'code'],
  algorithms: [433, 319, 'n', 'theory'], structures: [437, 452, 'se', 'theory'], shell: [282, 530, 's', 'code'],
  c: [575, 365, 'n', 'systems'], architecture: [619, 173, 'n', 'systems'], systems: [631, 523, 's', 'systems'],
  os: [749, 336, 's', 'systems'], concurrency: [823, 178, 'n', 'systems'], kernel: [960, 299, 'e', 'systems'],
  performance: [838, 452, 'se', 'systems'], distributed: [979, 535, 's', 'systems']
}

const pose = node => [node.x, node.y, node.side, node.family]

function assertReviewedPoses(graph) {
  for (const [id, expected] of Object.entries(reviewed)) {
    const node = graph.nodes.find(candidate => candidate.id === id)
    assert.ok(node, 'missing map node ' + id)
    assert.deepEqual(pose(node), expected, 'map position for ' + id)
  }
}

test('the 17 reviewed map positions stay pinned to their editorial anchors', () => {
  assert.equal(Object.keys(reviewed).length, 17)
  assertReviewedPoses(atlasGraph(roadmapCourses()))
})

test('a new course without an anchor is appended to the right and leaves every reviewed position fixed', () => {
  const courses = roadmapCourses()
  const python = courses.find(course => course.id === 'python')
  const grown = atlasGraph([...courses, { ...python, id: 'layout-fixture', title: 'Layout fixture', path: '/layout-fixture' }])
  assertReviewedPoses(grown)
  const appended = grown.byId.get('layout-fixture')
  assert.equal(appended.kind, 'course')
  assert.ok(appended.x > 1120, 'fallback x ' + appended.x + ' should be right of the 1120 map edge')
  assert.ok(Number.isFinite(appended.y))
})
