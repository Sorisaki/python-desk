import assert from 'node:assert/strict'
import test from 'node:test'
import { tracks } from '../public/tracks.mjs'
import { contentKey } from '../public/course.mjs'
import { nextRoadmapStep, roadmapEvidence } from '../public/roadmap.mjs'
import { comparisons, projects } from '../public/python-course-book.mjs'
import { atlasGraph, atlasProgress, atlasSearch, pathways, roadmapCourses, unitProgress } from '../public/roadmap-graph.mjs'

test('roadmap counts distinct current checkpoint responses and retains first quiz evidence', () => {
  const course = tracks.python.course
  const [unit] = course.units
  const [chapter] = unit.members.map(course.findChapter)
  const [first, second, third] = chapter.blocks.map(block => block.checkpoint)
  const events = [
    { item: contentKey(first), action: 'skip' },
    { item: contentKey(first), action: 'response', grade: { ok: false } },
    { item: contentKey(first), action: 'response', grade: { ok: true } },
    { item: contentKey(second), action: 'response', grade: { ok: true, selfReview: true } },
    { item: third.id + '@999', action: 'response', grade: { ok: true } }
  ]
  const original = { quiz: unit.quiz.id, version: unit.quiz.version, kind: 'first', score: 4, total: 9 }
  const [row] = roadmapEvidence(course, [unit], events, [original, { ...original, score: 9, kind: 'practice' }])
  assert.equal(row.total, 9)
  assert.equal(row.tried, 2)
  assert.equal(row.correct, 1)
  assert.equal(row.quiz, original)
  assert.deepEqual(row.chapters[0].blocks.map(b => [b.tried, b.correct]), [[true,true],[true,false],[false,false]])
})

test('the roadmap moves from a checkpoint to its quiz and then the next chapter', () => {
  const course = tracks.python.course
  const [unit] = course.units
  const chapter = course.findChapter(unit.members[0])
  const evidence = (events, results) => roadmapEvidence(course, [unit], events, results)
  const events = chapter.blocks.map(block => ({ item: contentKey(block.checkpoint), action: 'response', grade: { ok: true } }))
  assert.match(nextRoadmapStep(evidence([], [])).href, /expressions-values$/)
  assert.match(nextRoadmapStep(evidence(events, [])).href, /^#quiz\/expressions-quiz@1$/)
  const submitted = { quiz: chapter.quiz.id, version: chapter.quiz.version, kind: 'first', score: 2, total: 5 }
  assert.match(nextRoadmapStep(evidence(events, [submitted])).href, /conditionals-boundary$/)
})

test('course book places one new comparison in every Python chapter and a project in every unit', () => {
  const { chapters, units, objectiveFor } = tracks.python.course
  assert.equal(Object.keys(comparisons).length, chapters.length)
  for (const chapter of chapters) assert.equal(chapter.blocks.filter(b => comparisons[b.id]).length, 1, chapter.id)
  for (const id of Object.keys(comparisons)) assert.ok(objectiveFor(id))
  assert.deepEqual(Object.keys(projects), units.map(unit => unit.id))
})

test('the atlas uses assembled courses and real featured units, with preparation distinct from access', () => {
  const courses = roadmapCourses()
  const graph = atlasGraph(courses)
  assert.deepEqual(graph.nodes.filter(node => node.kind === 'course').map(node => node.id), courses.map(course => course.id))
  assert.equal(new Set(graph.nodes.map(node => node.id)).size, graph.nodes.length)
  assert.ok(graph.edges.every(edge => graph.byId.has(edge.from) && graph.byId.has(edge.to) && edge.explanation))
  assert.ok(graph.edges.some(edge => edge.from === 'python' && edge.to === 'c' && edge.kind === 'preparation'))
  assert.ok(graph.edges.some(edge => edge.from === 'os' && edge.to === 'kernel' && edge.kind === 'specialization'))
  assert.ok(graph.edges.some(edge => edge.from === 'linear' && edge.to === 'physics' && edge.kind === 'related'))
  for (const node of graph.nodes.filter(node => node.kind === 'unit')) {
    assert.ok(courses.find(course => course.id === node.courseId).units.some(unit => unit.id === node.unitId))
    assert.ok(graph.edges.some(edge => edge.from === node.courseId && edge.to === node.id && edge.kind === 'contains'))
  }
  assert.ok(Object.values(pathways).every(path => path.nodes.every(id => graph.byId.has(id))))
  assert.deepEqual(atlasProgress([], graph.byId.get('kernel')), { status: 'planned' })
  const cpp = courses.find(course => course.id === 'cpp')
  assert.equal(atlasProgress(roadmapEvidence(cpp.course, cpp.units, [], []), graph.byId.get('cpp')).status, 'available')
})

test('curriculum growth leaves existing anchors stable and search resolves versioned lesson routes', () => {
  const courses = roadmapCourses()
  const original = atlasGraph(courses)
  const python = courses.find(course => course.id === 'python')
  const grownCourses = [...courses, { ...python, id: 'extra', title: 'New course', path: '/extra', units: [...python.units,
    ...Array.from({ length: 70 }, (_, index) => ({ id: 'new-unit-' + index, title: 'More material ' + index, members: ['missing-chapter'] }))] }]
  const grown = atlasGraph(grownCourses)
  assert.equal(grown.nodes.length, original.nodes.length + 1)
  assert.equal(grown.byId.get('extra').kind, 'course')
  assert.ok(grown.width > original.width)
  for (const originalNode of original.nodes) assert.deepEqual(grown.byId.get(originalNode.id), originalNode)
  const lessons = atlasSearch(grown, grownCourses, 'python expressions values')
  assert.ok(lessons.matches.some(result => result.href === '/#learn/expressions@1/expressions-values'))
  assert.equal(atlasSearch(grown, grownCourses, 'more material', 8).count, 70)
  assert.equal(atlasSearch(grown, grownCourses, 'more material', 8).matches.length, 8)
  assert.equal(atlasSearch(grown, grownCourses, 'linux kernel development').matches[0].node, 'kernel')
  assert.equal(atlasSearch(grown, grownCourses, 'unlisted-subject').count, 0)
})

test('a unit illuminates for sequence completion, with quiz scores and verified answers separate', () => {
  const course = tracks.python.course
  const unit = course.units.find(unit => unit.id === 'python-algorithms-unit')
  const chapters = unit.members.map(course.findChapter)
  const blocks = chapters.flatMap(chapter => chapter.blocks)
  const tries = blocks.map(block => ({ item: contentKey(block.checkpoint), action: 'response', grade: { ok: false } }))
  const forms = [...chapters.map(chapter => chapter.quiz), unit.quiz]
  const results = forms.map(form => ({ quiz: form.id, version: form.version, kind: 'first', score: 0, total: form.items.length }))
  const [pending] = roadmapEvidence(course, [unit], tries, results.slice(0, -1))
  const rows = roadmapEvidence(course, [unit], [...tries, tries[0]], results)
  assert.equal(unitProgress(pending), 'studying')
  assert.equal(unitProgress(rows[0]), 'complete')
  const node = atlasGraph(roadmapCourses()).byId.get('algorithms')
  assert.deepEqual(atlasProgress(rows, node), { completed: 1, total: blocks.length, tried: blocks.length, correct: 0, units: 1, status: 'complete' })
  assert.equal(nextRoadmapStep(rows), undefined)
  const [incomplete] = roadmapEvidence(course, [{ ...unit, members: [...unit.members, 'missing-chapter'] }], tries, results)
  assert.equal(unitProgress(incomplete), 'studying')
})

test('a current revised quiz submission advances the roadmap without replacing first-attempt evidence', () => {
  const course = tracks.python.course
  const [unit] = course.units
  const chapter = course.findChapter(unit.members[0])
  const content = { ...chapter, quiz: { ...chapter.quiz, version: 2 } }
  const revised = { findChapter: id => id === content.id ? content : course.findChapter(id) }
  const events = chapter.blocks.map(block => ({ item: contentKey(block.checkpoint), action: 'response', grade: { ok: true } }))
  const first = { quiz: chapter.quiz.id, version: 1, kind: 'first', score: 2, total: 5 }
  const practice = { ...first, version: 2, kind: 'practice', score: 5 }
  const waiting = roadmapEvidence(revised, [unit], events, [first])
  assert.match(nextRoadmapStep(waiting).href, /^#quiz\/expressions-quiz@2$/)
  const submitted = roadmapEvidence(revised, [unit], events, [first, practice])
  assert.equal(submitted[0].chapters[0].quiz, undefined)
  assert.equal(submitted[0].chapters[0].submission, practice)
  assert.match(nextRoadmapStep(submitted).href, /conditionals-boundary$/)
})

