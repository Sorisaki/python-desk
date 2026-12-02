import assert from 'node:assert/strict'
import test from 'node:test'
import { makeCourse } from '../public/course.mjs'
import { atlasLessonMap } from '../public/roadmap-atlas.mjs'
import { roadmapEvidence } from '../public/roadmap.mjs'
import { atlasGraph, atlasSearch, roadmapCourses, unitLocation } from '../public/roadmap-graph.mjs'
import { tracks } from '../public/tracks.mjs'
import { roadmapInventory } from '../tools/roadmap-inventory.mjs'

test('a unit locator disambiguates Maths and declines absent or duplicate membership', () => {
  const courses = roadmapCourses()
  const course = tracks.math.course
  for (const id of ['linear', 'calculus', 'discrete']) {
    const unitId = 'math-unit-' + id
    assert.deepEqual(unitLocation(courses, course, unitId), { courseId: id, unitId, href: '#roadmap/' + id + '/' + unitId })
  }
  const linear = courses.find(entry => entry.id === 'linear')
  assert.equal(unitLocation(courses, course, 'missing'), undefined)
  assert.equal(unitLocation([...courses, linear], course, linear.units[0].id), undefined)
  assert.equal(unitLocation([{ ...linear, units: [...linear.units, ...linear.units] }], course, linear.units[0].id), undefined)
})

test('an added main lesson enters search, unit inventory and exact Practice mapping before any artwork', () => {
  const python = roadmapCourses().find(entry => entry.id === 'python')
  const original = python.course.findChapter('python-search')
  const id = 'fixture-search-audit'
  const newBlock = { ...original.blocks[0], id, objective: 'Audit a search fixture',
    checkpoint: { ...original.blocks[0].checkpoint, id: 'fixture-check', objective: id } }
  const chapter = { ...original, version: 9, blocks: [...original.blocks, newBlock] }
  const chapters = python.course.chapters.map(entry => entry === original ? chapter : entry)
  const course = makeCourse(chapters, python.units)
  const courses = [{ ...python, course }]
  const task = { id: 'fixture-practice', version: 3, variant: 'alternate', objective: id, kind: 'extra' }
  const scopes = { python: { course, bank: [task, { ...task, id: 'no-objective', objective: undefined }] } }
  const data = roadmapInventory(courses, scopes)
  const unit = data.units.find(entry => entry.topic === 'algorithms')
  const href = '/#learn/python-search@9/' + id
  assert.equal(unit.presentation, 'lesson-list')
  assert.equal(unit.lessons.find(entry => entry.id === id).href, href)
  assert.equal(new Set(unit.lessons.map(entry => entry.href)).size, 7)
  const [row] = roadmapEvidence(course, [python.units.find(entry => entry.id === unit.unitId)], [], [])
  assert.ok(atlasLessonMap(row, courses[0], value => value).includes('href="' + href + '"'))
  assert.equal(atlasSearch(atlasGraph(courses), courses, newBlock.objective).matches[0].href, href)
  assert.equal(data.practice[0].href, '/#practice/fixture-practice@3@alternate')
  assert.equal(data.practice[0].lesson, href)
  assert.equal(data.practice[1].lesson, null)

  const orphaned = [{ ...courses[0], units: python.units.filter(item => item.id !== unit.unitId) }]
  assert.throws(() => roadmapInventory(orphaned, scopes), /Unplaced chapter/)
  const duplicate = { ...python.units[0], id: 'fixture-duplicate' }
  assert.throws(() => roadmapInventory([{ ...courses[0], units: [...python.units, duplicate] }], scopes), /Repeated chapter/)
})

test('the author inventory keeps companion readings, field detours and unit projects in their authored scope', () => {
  const data = roadmapInventory()
  const algorithms = data.units.find(unit => unit.topic === 'algorithms')
  const lesson = algorithms.lessons.find(block => block.id === 'py-sort-prefix')
  assert.deepEqual(lesson.readings, ['/#textbook/grow-a-sorted-prefix/py-sort-prefix'])
  assert.ok(algorithms.projects.length)
  const slope = data.units.flatMap(unit => unit.lessons).find(block => block.id === 'math-average-rate')
  assert.ok(slope.readings.includes('/math#math-reading/calculus/math-average-rate'))
  const machine = data.units.find(unit => unit.unitId === 'math-unit-discrete').lessons.find(block => block.id === 'math-state-machine')
  assert.deepEqual(machine.readings, ['/math#math-reading/discrete/math-state-machine'])
  const gate = data.units.flatMap(unit => unit.lessons).find(block => block.id === 'cpp-values-divide')
  assert.deepEqual(gate.fieldStudies, ['/cpp#field-study/gates/' + encodeURIComponent(gate.href)])
  assert.deepEqual(gate.readings, [])
})
