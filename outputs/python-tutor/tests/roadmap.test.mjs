import assert from 'node:assert/strict'
import test from 'node:test'
import { tracks } from '../public/tracks.mjs'
import { contentKey } from '../public/course.mjs'
import { nextRoadmapStep, roadmapEvidence } from '../public/roadmap.mjs'
import { comparisons, projects } from '../public/python-course-book.mjs'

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

