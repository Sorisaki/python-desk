import test from 'node:test'
import assert from 'node:assert/strict'
import { chapterOf, courseContents, lessonStates, locateLesson, searchLessons, topicsFor } from '../public/course-contents.mjs'
import { inTopicOrder, physicsMathParts } from '../public/lesson-topics.mjs'
import { mathNavigation } from '../public/math-guides.mjs'
import { mathBooks, strands } from '../public/math-model.mjs'
import { roadmapCourses } from '../public/roadmap-graph.mjs'
import { contentKey } from '../public/course.mjs'

const mathIds = strands.map(strand => strand.id)

test('Contents lists every course and every lesson once', () => {
  const contents = courseContents()
  assert.deepEqual(contents.map(course => course.id), roadmapCourses().map(course => course.id))
  for (const { id, units, course } of roadmapCourses()) {
    const entry = contents.find(found => found.id === id)
    const expected = mathIds.includes(id)
      ? strands.find(strand => strand.id === id).blocks.map(block => block.id)
      : units.flatMap(unit => unit.members.map(course.findChapter).filter(Boolean).flatMap(chapter => chapter.blocks.map(block => block.id)))
    const listed = entry.lessons.map(lesson => lesson.id)
    assert.equal(new Set(listed).size, listed.length, id)
    assert.deepEqual([...listed].sort(), [...expected].sort(), id)
    assert.deepEqual(entry.chapters.map(chapter => chapter.number), entry.chapters.map((_, index) => index + 1), id)
  }
})

test('each Maths strand is taught in the order Contents shows', () => {
  for (const strand of strands) {
    const order = topicsFor(strand).flatMap(topic => topic.lessons)
    assert.deepEqual(order, strand.blocks.map(block => block.id), strand.id)
    const titles = topicsFor(strand).map(topic => topic.title)
    assert.equal(new Set(titles).size, titles.length, strand.id)
  }
  assert.deepEqual(physicsMathParts.flatMap(([, topics]) => topics), mathBooks['physics-maths'].groups.map(group => group.title))
  assert.throws(() => inTopicOrder('linear', [{ id: 'math-vector-arithmetic' }]), /belongs to one topic/)
})

// `starts` is matched to lessons by position, so a reordered lesson must bring its row with it.
test('each reordered lesson keeps its own starting note', () => {
  const notes = {
    calculus: {
      'math-signed-accumulation': /signed velocity in metres per second/, 'math-accumulation-rate': /divide the next strip by its width/,
      'math-tangent-line': /predicts nearby positions/, 'math-euler-steps': /repeats the prediction step after step/, 'math-newton-roots': /halving search window/
    },
    discrete: {
      'math-induction': /Induction uses the same argument/, 'math-proof-contradiction': /showing its opposite/, 'math-product-rule': /count rows, codes and orderings/,
      'math-combinations': /order does not matter/, 'math-recurrence': /a rule defines each term/, 'math-modular': /keep only the remainder/,
      'math-binary-representation': /fixed number of bits/, 'math-bitwise': /every bit of a number/, 'math-state-machine': /next state in a table/,
      'math-graphs': /explore a graph/, 'math-topological-order': /nothing left to wait for/, 'math-measurement-spread': /noisy measurements/
    }
  }
  for (const [id, expected] of Object.entries(notes)) {
    const { blocks } = strands.find(strand => strand.id === id)
    for (const [lesson, note] of Object.entries(expected)) {
      assert.match(mathNavigation[id].starts[blocks.findIndex(block => block.id === lesson)][0], note, lesson)
    }
  }
})

test('previous and next follow the course and cross chapters', () => {
  for (const entry of courseContents()) entry.lessons.forEach((lesson, index) => {
    const place = locateLesson(entry.course, lesson.block)
    assert.equal(place.course, entry)
    assert.equal(place.lesson, lesson)
    assert.equal(place.chapter, chapterOf(entry, lesson))
    assert.equal(place.previous, entry.lessons[index - 1])
    assert.equal(place.next, entry.lessons[index + 1])
  })
})

test('an optional extension sits beside the lesson it builds on', () => {
  let checked = 0
  for (const entry of courseContents()) for (const chapter of entry.chapters) for (const lesson of chapter.optional) {
    const place = locateLesson(entry.course, lesson.block)
    if (!place) assert.fail(lesson.id)
    assert.equal(place.optional, true)
    assert.equal(place.previous.id, lesson.block.relatedObjective)
    checked++
  }
  assert.ok(checked > 0)
})

test('search puts titles first, then topics, then lessons that mention the words', () => {
  const results = searchLessons('eigen', 'linear')
  // Within each step, the course being studied comes first.
  for (const rank of [0, 1, 2]) {
    const courses = results.filter(result => result.rank === rank).map(result => result.course.id)
    if (courses.includes('linear')) assert.equal(courses[0], 'linear', 'rank ' + rank)
  }
  assert.ok(results.some(result => result.course.id === 'linear'))
  assert.deepEqual(results.map(result => result.rank), results.map(result => result.rank).toSorted())
  assert.ok(searchLessons('diagonalise SYMMETRIC', 'python')[0].lesson.id === 'mp-lin-symmetric')
  assert.deepEqual(searchLessons('   ', 'python'), [])
  assert.deepEqual(searchLessons('zzzz', 'python'), [])
  assert.ok(searchLessons('the', 'python').length <= 40)
  // Every lesson can be found by its own title.
  for (const entry of courseContents()) for (const lesson of entry.lessons) {
    assert.ok(searchLessons(lesson.title, entry.id).some(result => result.lesson === lesson), lesson.id)
  }
})

test('reading lesson states does not write to storage', () => {
  const entry = courseContents()[0]
  const [first] = entry.lessons
  const storage = { getItem: () => null, setItem: () => assert.fail('wrote to storage'), removeItem: () => assert.fail('removed from storage') }
  assert.equal(lessonStates(storage, entry.prefix)(first), 'open')
  assert.equal(first.item, contentKey(first.block.checkpoint))
})

test('the textbook teaches in the same order as the lessons', () => {
  for (const strand of strands) {
    const chapters = mathBooks[strand.id].chapters
    const lessons = strand.blocks.map(block => block.id)
    assert.deepEqual(chapters.map(chapter => chapter.id).filter(id => lessons.includes(id)), lessons, strand.id)
  }
})

test('Contents links every quiz once and marks the ones taken', () => {
  for (const { id, units, course } of roadmapCourses()) {
    const entry = courseContents().find(found => found.id === id)
    const strand = strands.find(found => found.id === id)
    const expected = strand ? [course.findChapter(strand.skill).quiz] :
      units.flatMap(unit => [...unit.members.map(member => course.findChapter(member)?.quiz), unit.quiz])
    const listed = [...entry.chapters.flatMap(chapter => chapter.quizzes), ...entry.parts.map(part => part.quiz)].filter(Boolean)
    assert.deepEqual(listed.map(quiz => quiz.id).sort(), expected.filter(Boolean).map(quiz => quiz.id).sort(), id)
    assert.equal(lessonStates({ getItem: () => null }, entry.prefix)(listed[0]), 'open', id)
  }
})

test('search reads the words of a guided lesson', () => {
  assert.equal(searchLessons('climbing wall', 'physics-maths')[0].lesson.id, 'mp-calc-first-order-ode')
})
