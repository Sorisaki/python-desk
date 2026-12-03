import assert from 'node:assert/strict'
import test from 'node:test'
import { contentKey } from '../public/course.mjs'
import { courseRing, currentStation, firstMoments, journeyStations, logbookEntries, miniRing, nearestGoal, routeMap, routeStops,
  stationLabel, weekDays, weekStart, weekTally, wrapLabel } from '../public/journey.mjs'
import { nextRoadmapStep, readCourseView, roadmapEvidence } from '../public/roadmap.mjs'
import { roadmapCourses } from '../public/roadmap-graph.mjs'

const escape = value => String(value).replace(/[&<>"']/g, char => '&#' + char.charCodeAt(0) + ';')
const courses = roadmapCourses()
const python = courses.find(course => course.id === 'python')
const calculus = courses.find(course => course.id === 'calculus')
const blocksOf = descriptor => descriptor.units.flatMap(unit => unit.members.map(descriptor.course.findChapter).filter(Boolean))
  .flatMap(chapter => chapter.blocks.map(block => ({ chapter, block })))
const response = (block, ok, at, extra = {}) => ({ item: contentKey(block.checkpoint), action: 'response', grade: { ok, ...extra }, at })
// Journey reads records and must never write one.
const readOnly = entries => ({ getItem: key => entries[key] ?? null, setItem() { throw Error('Journey wrote to storage') }, removeItem() { throw Error('removed') } })

test('a multi-unit course walks its units; a one-unit course walks its chapters, then its checkpoints', () => {
  const stations = journeyStations(roadmapEvidence(python.course, python.units, [], []))
  assert.equal(stations.length, python.units.length)
  assert.deepEqual(stations.map(station => station.id), python.units.map(unit => unit.id))
  assert.equal(routeStops(stations), stations, 'several stops stay as they are')
  const maths = journeyStations(roadmapEvidence(calculus.course, calculus.units, [], []))
  assert.equal(calculus.units.length, 1)
  const chapters = calculus.units[0].members.map(calculus.course.findChapter).filter(Boolean)
  assert.equal(maths.length, chapters.length)
  if (maths.length === 1) {
    const stops = routeStops(maths)
    assert.equal(stops.length, chapters[0].blocks.length)
    assert.ok(stops.every(stop => stop.total === 1 && stop.block))
  }
})

test('counts follow distinct checkpoint evidence, and a self-reviewed answer counts as tried only', () => {
  const [first, second, third] = blocksOf(python)
  const events = [response(first.block, false, '2026-12-01T10:00:00Z'), response(first.block, true, '2026-12-02T10:00:00Z'),
    response(second.block, true, '2026-12-02T11:00:00Z', { selfReview: true }), response(third.block, false, '2026-12-02T12:00:00Z')]
  const [station] = journeyStations(roadmapEvidence(python.course, python.units, events, []))
  assert.equal(station.tried, 3)
  assert.equal(station.correct, 1)
  const moments = firstMoments(events)
  assert.equal(moments.get(contentKey(first.block.checkpoint)).tried.at, '2026-12-01T10:00:00Z')
  assert.equal(moments.get(contentKey(first.block.checkpoint)).correct.at, '2026-12-02T10:00:00Z')
  assert.equal(moments.get(contentKey(second.block.checkpoint)).correct, undefined)
})

test('labels count what is done while it is the smaller part, then what is left', () => {
  const station = (tried, total, complete = false) => ({ tried, total, correct: 0, complete })
  assert.equal(stationLabel(station(2, 9)), '2 of 9 tried')
  assert.equal(stationLabel(station(5, 9)), '4 to go')
  assert.equal(stationLabel(station(9, 9)), 'Quiz to go')
  assert.equal(stationLabel(station(9, 9, true)), 'Complete')
  assert.equal(stationLabel({ block: {}, tried: 1, correct: 1, total: 1 }), 'Verified')
  assert.deepEqual(nearestGoal(station(8, 10), 'unit'), { count: 2, text: '2 checkpoints to finish this unit' })
  assert.deepEqual(nearestGoal(station(9, 10), 'chapter'), { count: 1, text: '1 checkpoint to finish this chapter' })
  assert.equal(nearestGoal(station(10, 10), 'unit').text, 'A quiz finishes this unit')
})

test('the current stop is the one holding the next step in course order', () => {
  const blocks = blocksOf(python)
  const firstUnitBlocks = python.units[0].members.map(python.course.findChapter).flatMap(chapter => chapter.blocks)
  const events = firstUnitBlocks.map((block, index) => response(block, true, '2026-12-02T10:0' + (index % 10) + ':00Z'))
  const evidence = roadmapEvidence(python.course, python.units, events, [])
  const stations = journeyStations(evidence)
  const current = currentStation(stations, nextRoadmapStep(evidence))
  // Every checkpoint in unit one is tried, so its first chapter quiz is next and unit one is still current.
  assert.equal(current, stations[0])
  assert.equal(nearestGoal(current, 'unit').text, 'A quiz finishes this unit')
  const fresh = journeyStations(roadmapEvidence(python.course, python.units, [], []))
  assert.equal(currentStation(fresh, nextRoadmapStep(roadmapEvidence(python.course, python.units, [], []))), fresh[0])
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

test('the logbook lists first wins and first quiz scores, newest first, with links', () => {
  const view = readCourseView(python, readOnly({}))
  const [first, second] = blocksOf(python)
  const quiz = first.chapter.quiz
  const events = [response(first.block, false, '2026-12-01T10:00:00Z'), response(first.block, true, '2026-12-02T10:00:00Z'),
    response(second.block, false, '2026-12-02T09:00:00Z')]
  const results = quiz ? [{ id: 'q1', quiz: quiz.id, version: quiz.version, kind: 'first', score: 4, total: 5, at: '2026-12-02T11:00:00Z' },
    { id: 'q2', quiz: quiz.id, version: quiz.version, kind: 'practice', score: 5, total: 5, at: '2026-12-02T12:00:00Z' }] : []
  const entries = logbookEntries(view, events, results)
  assert.deepEqual(entries.map(entry => entry.kind), quiz ? ['quiz', 'correct', 'tried'] : ['correct', 'tried'])
  assert.match(entries.find(entry => entry.kind === 'correct').href, /^\/#learn\//)
  if (quiz) assert.match(entries[0].title, /4 of 5$/)
})

test('rings and routes are SVG without inline styles, and name their progress for screen readers', () => {
  const evidence = roadmapEvidence(python.course, python.units, [], [])
  const stations = journeyStations(evidence)
  const ring = courseRing(stations, escape, 'Python: 0 of 51 checkpoints tried')
  assert.match(ring, /role="img" aria-label="Python: 0 of 51/)
  assert.doesNotMatch(ring, /journey-arc-tried/)
  for (const vertical of [false, true]) {
    const route = routeMap(stations, { current: stations[0], selected: stations[0], href: station => '#roadmap/python/' + station.id, escape, unitWord: 'unit', vertical })
    assert.equal((route.match(/<a class="route-stop"/g) ?? []).length, stations.length)
    assert.match(route, /aria-label="Unit 1, [^"]*: 0 of \d+ checkpoints tried, 0 verified, next step"/)
    assert.equal((route.match(/aria-current="true"/g) ?? []).length, 1)
    assert.doesNotMatch(route, /style=/, 'the app CSP forbids inline styles')
  }
  assert.doesNotMatch(miniRing(0, 10, 0), /mini-ring-tried/)
  assert.match(miniRing(1, 51, 0), /mini-ring-tried/, 'one checkpoint still shows')
})

test('labels wrap to two lines and shorten the rest', () => {
  assert.deepEqual(wrapLabel('Python fundamentals', 20), ['Python fundamentals'])
  assert.deepEqual(wrapLabel('Combine records without double-counting', 16), ['Combine records', 'without double-…'])
})

test('reading a course view for Journey writes nothing', () => {
  for (const course of courses) assert.doesNotThrow(() => readCourseView(course, readOnly({})))
})
