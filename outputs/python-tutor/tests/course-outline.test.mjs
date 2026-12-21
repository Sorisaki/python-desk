import assert from 'node:assert/strict'
import test from 'node:test'
import { contentKey, lessonLink, quizLink } from '../public/course.mjs'
import { activityEntries, currentSection, firstMoments, outlineContents, outlineSections,
  sectionProgress, weekDays, weekStart, weekTally } from '../public/course-outline.mjs'
import { createRoadmap, nextRoadmapStep, readCourseView, roadmapEvidence } from '../public/roadmap.mjs'
import { roadmapCourses } from '../public/roadmap-graph.mjs'
import { bookChapter, mathBooks, mathPracticeURL, mathReadingURL, mathTrack, strands } from '../public/math-model.mjs'

const escape = value => String(value).replace(/[&<>"']/g, char => '&#' + char.charCodeAt(0) + ';')
const courses = roadmapCourses()
const python = courses.find(course => course.id === 'python')
const calculus = courses.find(course => course.id === 'calculus')
const blocksOf = descriptor => descriptor.units.flatMap(unit => unit.members.map(descriptor.course.findChapter).filter(Boolean))
  .flatMap(chapter => chapter.blocks.map(block => ({ chapter, block })))
const response = (block, ok, at, extra = {}) => ({ item: contentKey(block.checkpoint), action: 'response', grade: { ok, ...extra }, at })
// The outline reads records and must never write one.
const readOnly = entries => ({ getItem: key => entries[key] ?? null, setItem() { throw Error('The outline wrote to storage') }, removeItem() { throw Error('removed') } })

test('every Maths reading and practice shortcut leads back to the same lesson objective', () => {
  for (const strand of strands) {
    const view = readCourseView(courses.find(course => course.id === strand.id), readOnly({}))
    const html = outlineContents(view, null, escape)
    const tasks = []
    for (const block of strand.blocks) {
      const reading = bookChapter(strand, block.id)
      assert.ok(html.includes('href="' + mathReadingURL(strand, block.id, block.id) + '"'))
      const task = mathTrack.bank.find(entry => entry.id === reading.practice)
      if (task?.objective === block.id) tasks.push(mathPracticeURL(task, block.id))
    }
    assert.deepEqual([...html.matchAll(/href="(\/math#practice\/[^"]+)"/g)].map(match => match[1]), tasks)
  }
})

test('topic bookmarks partition the strand in order and count tried checkpoints once', () => {
  const course = courses.find(entry => entry.id === 'physics-maths')
  const blocks = blocksOf(course)
  const attempts = [true, false].map(ok => response(blocks[0].block, ok, '2026-12-01T10:00:00Z'))
  const view = readCourseView(course, readOnly({ [course.prefix + 'learn.checkpoints']: JSON.stringify(attempts) }))
  const all = outlineContents(view, null, escape)
  assert.match(all, /<small>1\/3<span class="visually-hidden"> tried, next step/)
  const links = html => [...html.matchAll(/href="(\/math#learn\/[^"]+)"/g)].map(match => match[1])
  const topics = mathBooks[course.id].groups.map(group =>
    blocks.filter(({ block }) => group.chapters.includes(block.id))).filter(group => group.length)
  const selected = topics.flatMap(rows => {
    const html = outlineContents(view, rows.at(-1).block.id, escape)
    assert.equal((html.match(/aria-current="true"/g) ?? []).length, 1)
    assert.equal((html.match(/href="\/math#quiz\//g) ?? []).length, 1)
    assert.deepEqual(links(html), rows.map(({ chapter, block }) => '/math' + lessonLink(chapter, block)))
    return links(html)
  })
  assert.deepEqual(selected, links(all))
  assert.deepEqual(links(outlineContents(view, 'obsolete', escape)), links(all))
})

test('the outline lists units or, inside a single unit, its chapters and checkpoints', () => {
  const sections = outlineSections(roadmapEvidence(python.course, python.units, [], []))
  assert.deepEqual(sections.map(section => section.id), python.units.map(unit => unit.id))
  for (const descriptor of [calculus, courses.find(course => course.id === 'c')]) {
    const view = readCourseView(descriptor, readOnly({}))
    const chapters = outlineSections(view.evidence)
    const [unit] = descriptor.units
    assert.deepEqual(chapters.map(section => section.id), unit.members)
    const outline = outlineContents(view, unit.id, escape)
    assert.equal(outline.includes('class="outline-menu"'), chapters.length > 1, 'a single chapter needs no menu')
    assert.equal((outline.match(/href="[^"]+#learn\//g) ?? []).length, chapters[0].total)
  }
})

test('counts follow distinct checkpoint evidence, and a self-reviewed answer counts as tried only', () => {
  const [first, second, third] = blocksOf(python)
  const events = [response(first.block, false, '2026-12-01T10:00:00Z'), response(first.block, true, '2026-12-02T10:00:00Z'),
    response(second.block, true, '2026-12-02T11:00:00Z', { selfReview: true }), response(third.block, false, '2026-12-02T12:00:00Z')]
  const [section] = outlineSections(roadmapEvidence(python.course, python.units, events, []))
  assert.equal(section.tried, 3)
  assert.equal(section.correct, 1)
  const moments = firstMoments(events)
  assert.equal(moments.get(contentKey(first.block.checkpoint)).tried.at, '2026-12-01T10:00:00Z')
  assert.equal(moments.get(contentKey(first.block.checkpoint)).correct.at, '2026-12-02T10:00:00Z')
  assert.equal(moments.get(contentKey(second.block.checkpoint)).correct, undefined)
})

test('section counts distinguish attempted checkpoints from pending quizzes and completion', () => {
  assert.equal(sectionProgress({ tried: 2, total: 9 }), '2/9')
  assert.equal(sectionProgress({ tried: 5, total: 9 }), '5/9')
  assert.equal(sectionProgress({ tried: 9, total: 9 }), 'Quiz left')
  assert.equal(sectionProgress({ tried: 9, total: 9, complete: true }), 'Complete')
  assert.equal(sectionProgress({ tried: 0, total: 0 }), 'No checkpoints')
})

test('the current section is the one holding the next step in course order', () => {
  const blocks = blocksOf(python)
  const firstUnitBlocks = python.units[0].members.map(python.course.findChapter).flatMap(chapter => chapter.blocks)
  const events = firstUnitBlocks.map((block, index) => response(block, true, '2026-12-02T10:0' + (index % 10) + ':00Z'))
  const evidence = roadmapEvidence(python.course, python.units, events, [])
  const sections = outlineSections(evidence)
  const current = currentSection(sections, nextRoadmapStep(evidence))
  // Every checkpoint in unit one is tried, so its first chapter quiz is next and unit one is still current.
  assert.equal(current, sections[0])
  assert.equal(sectionProgress(current), 'Quiz left')
  const fresh = outlineSections(roadmapEvidence(python.course, python.units, [], []))
  assert.equal(currentSection(fresh, nextRoadmapStep(roadmapEvidence(python.course, python.units, [], []))), fresh[0])
  assert.ok(blocks.length > firstUnitBlocks.length)
})

test('days studied this week never reach across weeks, so a missed day takes nothing away', () => {
  // Thursday 3 December 2026, local noon. The week began on Monday 30 November.
  const now = new Date(2026, 11, 3, 12).getTime()
  assert.equal(weekStart(now).getDay(), 1, 'weeks start on Monday')
  const stamp = (day, hour = 10) => new Date(2026, 11, day, hour).toISOString()
  const days = weekDays([stamp(1), stamp(1, 18), stamp(3), stamp(5), new Date(2026, 10, 29, 23).toISOString()], now)
  // Tuesday and Thursday; Saturday's stamp is in the future and Sunday 29 November belongs to last week.
  assert.deepEqual(days, [false, true, false, true, false, false, false])
  assert.deepEqual(weekDays([], now), Array(7).fill(false))
  const [block] = blocksOf(python)
  const moments = firstMoments([response(block.block, false, new Date(2026, 10, 29).toISOString()), response(block.block, true, stamp(2))])
  assert.deepEqual(weekTally([moments], now), { tried: 0, correct: 1 }, 'first tried last week, first verified this week')
})

test('recent activity lists first attempts and first quiz scores, newest first, with links', () => {
  const view = readCourseView(python, readOnly({}))
  const [first, second] = blocksOf(python)
  const quiz = first.chapter.quiz
  const events = [response(first.block, false, '2026-12-01T10:00:00Z'), response(first.block, true, '2026-12-02T10:00:00Z'),
    response(second.block, false, '2026-12-02T09:00:00Z')]
  const results = quiz ? [{ id: 'q1', quiz: quiz.id, version: quiz.version, kind: 'first', score: 4, total: 5, at: '2026-12-02T11:00:00Z' },
    { id: 'q2', quiz: quiz.id, version: quiz.version, kind: 'practice', score: 5, total: 5, at: '2026-12-02T12:00:00Z' }] : []
  const entries = activityEntries(view, events, results)
  assert.deepEqual(entries.map(entry => entry.kind), quiz ? ['quiz', 'correct', 'tried'] : ['correct', 'tried'])
  assert.match(entries.find(entry => entry.kind === 'correct').href, /^\/#learn\//)
  if (quiz) assert.match(entries[0].title, /4 of 5$/)
})

test('each course lists accessible full unit names and progress, with exactly one current section', () => {
  for (const descriptor of courses) {
    const view = readCourseView(descriptor, readOnly({}))
    const sections = outlineSections(view.evidence)
    const outline = outlineContents(view, null, escape)
    assert.doesNotMatch(outline, /style=/, 'the app CSP forbids inline styles')
    if (sections.length < 2) continue
    assert.equal((outline.match(/href="#roadmap\//g) ?? []).length, sections.length)
    assert.match(outline, /aria-label="(Unit|Chapter) 1, [^"]*, 0 of \d+ checkpoints tried, 0 verified, next step"/)
    assert.equal((outline.match(/aria-current="true"/g) ?? []).length, 1)
    for (const section of sections) {
      assert.ok(outline.includes(escape(section.title)), section.title)
      assert.ok(outline.includes('href="#roadmap/' + descriptor.id + '/' + section.id + '"'))
    }
  }
})

test('every address exposes the selected section’s lessons and quizzes without shortening their titles', () => {
  for (const descriptor of courses) {
    const view = readCourseView(descriptor, readOnly({}))
    for (const section of outlineSections(view.evidence)) {
      const outline = outlineContents(view, section.id, escape)
      assert.ok(outline.includes('id="outline-unit-title" tabindex="-1">' + escape(section.title)))
      for (const { chapter, blocks } of section.chapters) {
        for (const { block } of blocks) {
          assert.ok(outline.includes('href="' + view.path + lessonLink(chapter, block) + '">' + escape(block.objective)), block.id)
        }
        if (chapter.quiz) assert.ok(outline.includes('href="' + view.path + quizLink(chapter.quiz) + '"'))
      }
    }
  }
})

test('rendering an outline writes nothing, exposes its map and index, and offers one primary action', () => {
  const main = {}
  const roadmap = createRoadmap({ main, escape, storage: readOnly({}) })
  for (const course of courses) {
    roadmap.render(course.id)
    assert.ok(main.innerHTML.includes('href="#roadmap/map/' + course.id + '"'))
    assert.ok(main.innerHTML.includes('href="#roadmap/index/' + course.id + '"'))
    assert.equal((main.innerHTML.match(/class="button primary"/g) ?? []).length, 1)
    assert.doesNotMatch(main.innerHTML, /undefined|NaN/)
  }
})
