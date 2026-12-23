import assert from 'node:assert/strict'
import test from 'node:test'
import { contentKey, lessonLink, makeCourse } from '../public/course.mjs'
import { atlasLessonMap } from '../public/roadmap-atlas.mjs'
import { roadmapEvidence } from '../public/roadmap.mjs'
import { atlasGraph, roadmapCourses, unitLocation } from '../public/roadmap-graph.mjs'
import { coursePlace, lessonPlace, placeLink, placeName, practicePlace, studyPlace } from '../public/roadmap-locate.mjs'
import { systemLayout, systemNumbers, systemPlanets } from '../public/roadmap-solar.mjs'
import { tracks } from '../public/tracks.mjs'

// Locating a place reads saved records and must never write one.
function readOnly(entries = {}) {
  return { getItem: key => entries[key] ?? null, setItem() { throw Error('A location control wrote to storage') }, removeItem() { throw Error('removed') } }
}
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const python = tracks.python.course
const sortPrefix = python.objectiveFor('py-sort-prefix')

test('the insertion-sort lesson and its extra Practice locate planet 04 in Algorithms', () => {
  const storage = readOnly()
  const lesson = lessonPlace({ course: python, ...sortPrefix, storage })
  assert.equal(lesson.kind, 'planet')
  assert.equal(lesson.title, 'Algorithms')
  assert.equal(lesson.family, 'theory')
  assert.equal(lesson.number, '04')
  assert.equal(lesson.state, 'untried')
  assert.equal(lesson.href, '/#roadmap/map/algorithms/py-sort-prefix')
  // The number comes from the composed system, the same source as the map and its lesson list.
  const courses = roadmapCourses()
  const descriptor = courses.find(entry => entry.id === 'python')
  const node = atlasGraph(courses).byId.get('algorithms')
  const [row] = roadmapEvidence(python, [python.unitFor(sortPrefix.chapter)], [], [])
  assert.equal(systemNumbers(systemLayout(node, row, descriptor)).get('/' + lessonLink(sortPrefix.chapter, sortPrefix.block)), lesson.number)

  const extra = tracks.python.bank.find(task => task.id === 'py-extra-insert-point')
  assert.deepEqual(practicePlace({ course: python, task: extra, storage }), lesson)
})

test('an unmapped activity keeps its course-level destination', () => {
  const capstone = tracks.python.bank.find(task => task.id === 'py-capstone-registration-predict')
  assert.equal(capstone.objective, undefined)
  assert.deepEqual(practicePlace({ course: python, task: capstone, storage: readOnly() }),
    { kind: 'course', title: 'Python', family: 'code', href: '/#roadmap/map/python' })
})

test('the location state follows distinct checkpoint evidence without writing any', () => {
  const key = 'python-desk.v1.learn.checkpoints'
  const item = contentKey(sortPrefix.block.checkpoint)
  const place = events => lessonPlace({ course: python, ...sortPrefix, storage: readOnly({ [key]: JSON.stringify(events) }) })
  assert.equal(place([{ item, action: 'skip' }]).state, 'untried')
  assert.equal(place([{ item, action: 'response', grade: { ok: false } }]).state, 'tried')
  assert.equal(place([{ item, action: 'response', grade: { ok: true, selfReview: true } }]).state, 'tried')
  const verified = place([{ item, action: 'response', grade: { ok: false } }, { item, action: 'response', grade: { ok: true } }])
  assert.equal(verified.state, 'correct')
  // The mark repeats the map's shape channel: a check badge appears only for a verified answer.
  assert.match(placeLink(verified, escape), /class="orrery-badge"/)
  assert.doesNotMatch(placeLink(place([{ item, action: 'response', grade: { ok: false } }]), escape), /orrery-badge/)
})

test('every lesson block and Practice entry resolves to exactly the unit the inventory names, or its course', () => {
  const storage = readOnly()
  const courses = roadmapCourses()
  const graph = atlasGraph(courses)
  let mapped = 0, unmapped = 0
  for (const track of Object.values(tracks)) {
    const { course } = track
    for (const chapter of course.chapters) {
      const unit = course.unitFor(chapter)
      const location = unitLocation(courses, course, unit.id)
      const descriptor = courses.find(entry => entry.id === location.courseId)
      const featured = graph.nodes.find(node => node.kind === 'unit' && node.unitId === unit.id)
      for (const block of chapter.blocks) {
        const place = lessonPlace({ course, chapter, block, storage })
        assert.equal(place.href, featured ? descriptor.path + '#roadmap/map/' + featured.id + '/' + block.id : descriptor.path + location.href, block.id)
      }
    }
    for (const task of track.bank) {
      const place = practicePlace({ course, task, storage })
      if (task.objective) {
        mapped++
        assert.deepEqual(place, lessonPlace({ course, ...course.objectiveFor(task.objective), storage }), task.id)
      } else {
        unmapped++
        assert.equal(place.kind, 'course', task.id)
      }
    }
  }
  assert.equal(mapped + unmapped, 621) // 4 dynamics tasks plus 5 field tasks plus 393 plus 36 Mechanics, 18 Waves and 36 E&M coached and Python problems (Physics batch 2), plus 5 circuit capstone milestones, plus 13 Mathematics for physics tasks (M1), plus 7 linear algebra tasks (M2), plus 24 calculus-first Mechanics tasks (P1b), plus 10 Mechanics simulation tasks (P1c), plus 8 coached problems, 1 Python problem and the rod practice task for Rigid bodies (P1a), plus 8 coached problems, 1 Python problem and the damper practice task for Oscillators (P2a), plus 7 systems and phase plane tasks (D3), plus 4 Physics maths investigations, plus 13 differential-equation tasks (D1 six, D2 seven), plus 6 Fourier and PDE tasks (D4), plus 8 coached problems, 1 Python problem and the mode-amplitude practice task for Coupled oscillators (P2b), plus 8 coached problems, 1 Python problem and the junction practice task for the wave equation chapter (P2c)
  // Only the capstone prediction has no lesson block; practice-objectives.mjs links the older core tasks.
  assert.equal(unmapped, 1)
})

test('each Maths strand locates its own unit, and an ambiguous chapter falls back to nothing', () => {
  const course = tracks.math.course
  for (const id of ['linear', 'calculus', 'discrete']) {
    const unit = course.units.find(entry => entry.id === 'math-unit-' + id)
    const chapter = course.findChapter(unit.members[0])
    const place = lessonPlace({ course, chapter, block: chapter.blocks[0], storage: readOnly() })
    assert.equal(place.href, '/math#roadmap/' + id + '/math-unit-' + id)
    assert.equal(place.family, id === 'discrete' ? 'theory' : 'models')
    assert.equal(coursePlace({ course, chapter }).href, '/math#roadmap/map/' + id)
  }
  assert.equal(coursePlace({ course }), undefined)
})

test('an optional extension locates the main block it extends', () => {
  const chapter = python.chapters.find(entry => entry.extension?.relatedObjective && python.unitFor(entry))
  const main = chapter.blocks.find(block => block.id === chapter.extension.relatedObjective)
  const place = lessonPlace({ course: python, chapter, block: chapter.extension, storage: readOnly() })
  assert.equal(place.state, 'untried')
  assert.deepEqual(place, lessonPlace({ course: python, chapter, block: main, storage: readOnly() }))
})

test('a grown Algorithms unit keeps its unit destination when the planet composition is withheld', () => {
  const descriptor = roadmapCourses().find(entry => entry.id === 'python')
  const original = descriptor.course.findChapter('python-search')
  const added = { ...original.blocks[0], id: 'fixture-search-audit', objective: 'Audit a search fixture',
    checkpoint: { ...original.blocks[0].checkpoint, id: 'fixture-check', objective: 'fixture-search-audit' } }
  const chapter = { ...original, version: 9, blocks: [...original.blocks, added] }
  const course = makeCourse(descriptor.course.chapters.map(entry => entry === original ? chapter : entry), descriptor.units)
  const courses = [{ ...descriptor, course }]
  const place = lessonPlace({ course, chapter, block: added, storage: readOnly(), courses })
  assert.equal(place.kind, 'unit')
  assert.equal(place.number, undefined)
  assert.equal(place.href, '/#roadmap/map/algorithms/fixture-search-audit')
})

test('the location control is one ordinary link with a text name, and absent without a place', () => {
  const place = lessonPlace({ course: python, ...sortPrefix, storage: readOnly() })
  const html = placeLink(place, escape)
  assert.equal([...html.matchAll(/<a /g)].length, 1)
  assert.match(html, /^<a class="study-locator" href="\/#roadmap\/map\/algorithms\/py-sort-prefix" aria-label="Locate in Algorithms, lesson 04, Not tried" data-kind="planet" data-family="theory" data-state="untried">/)
  // The visible words appear in the accessible name in the same order.
  const text = html.replace(/<svg[\s\S]*<\/svg>/, '').replace(/<[^>]+>/g, '')
  assert.equal(text, 'Algorithms 04')
  assert.match(placeName(place), /Algorithms, lesson 04/)
  assert.match(html, /<svg class="planet-mark"[^>]*aria-hidden="true"/)
  assert.doesNotMatch(html, /id="orrery-/)
  const trail = '<nav class="breadcrumbs"></nav>'
  assert.equal(studyPlace(trail, undefined, escape), trail)
  assert.match(studyPlace(trail, place, escape), /^<div class="study-place"><nav class="breadcrumbs"><\/nav><span class="study-place-line" aria-hidden="true"><\/span><a class="study-locator"/)
  const course = placeLink(practicePlace({ course: python, task: tracks.python.bank.find(task => task.id === 'py-capstone-registration-predict'), storage: readOnly() }), escape)
  assert.match(course, /<svg class="place-glyph"/)
  assert.match(course, /aria-label="Locate in Python"/)
  assert.equal(course.replace(/<svg[\s\S]*<\/svg>/, '').replace(/<[^>]+>/g, ''), 'Python')
})

test('a located lesson marks only its planet and its lesson-map entry', () => {
  const courses = roadmapCourses()
  const descriptor = courses.find(entry => entry.id === 'python')
  const node = atlasGraph(courses).byId.get('algorithms')
  const [row] = roadmapEvidence(python, [python.unitFor(sortPrefix.chapter)], [], [])
  const layout = systemLayout(node, row, descriptor)
  const planets = systemPlanets(layout, escape, 'py-sort-prefix')
  assert.deepEqual([...planets.matchAll(/data-block="([^"]+)"[^>]*data-located/g)].map(match => match[1]), ['py-sort-prefix'])
  const list = atlasLessonMap(row, descriptor, escape, layout, 'py-sort-prefix')
  assert.deepEqual([...list.matchAll(/data-block="([^"]+)"[^>]*data-located/g)].map(match => match[1]), ['py-sort-prefix'])
  assert.doesNotMatch(systemPlanets(layout, escape), /data-located/)
})
