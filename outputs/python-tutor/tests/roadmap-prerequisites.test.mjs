import test from 'node:test'
import assert from 'node:assert/strict'
import { editorialDeclarations } from '../public/roadmap-graph.mjs'
import { areaPrerequisites, plannedBlocks, prerequisiteCoverage } from '../public/roadmap-prerequisites.mjs'
import { liveCoverage } from '../tools/prerequisite-coverage.mjs'

test('every planned roadmap area declares its entry needs, and the live course map has no problems', () => {
  const report = liveCoverage()
  assert.deepEqual(report.problems, [])
  const { planned } = editorialDeclarations()
  const live = new Set(report.areas.map(area => area.id))
  const plannedIds = planned.map(([id]) => id).filter(id => id !== 'discrete')
  assert.deepEqual([...live].sort(), plannedIds.sort())
  for (const area of areaPrerequisites) {
    assert.ok(area.runtime?.length > 20, area.id + ' should say how its lessons would run in the app')
    assert.ok(area.needs.length >= 3, area.id + ' needs at least three entry needs')
    for (const entry of area.needs) assert.equal([entry.lessons, entry.area, entry.gap].filter(Boolean).length, 1, area.id + ': ' + entry.need)
  }
})

test('met needs link to real lesson addresses', () => {
  const report = liveCoverage()
  const c = report.areas.find(area => area.id === 'c')
  const division = c.needs.find(entry => entry.lessons?.includes('cpp-values-divide'))
  assert.equal(division.status, 'met')
  assert.match(division.links[0], /^\/cpp#learn\/cpp-values@\d+\/cpp-values-divide$/)
})

test('the coverage check catches a broken ID, a filled gap, a live course with gaps or unmet areas, and an out-of-order area', () => {
  const blocks = new Set(areaPrerequisites.flatMap(area => area.needs.flatMap(entry => entry.lessons ?? [])))
  assert.deepEqual(prerequisiteCoverage(blocks).problems, [])
  const missing = new Set(blocks)
  missing.delete('cpp-values-divide')
  assert.ok(prerequisiteCoverage(missing).problems.some(problem => problem.includes('cpp-values-divide does not exist')))
  // Every planned block may already be live, so reopen the last one as a gap while checking gap handling.
  const gap = Object.keys(plannedBlocks).at(-1)
  const reopened = areaPrerequisites.flatMap(area => area.needs.filter(entry => entry.lessons?.includes(gap)))
  for (const entry of reopened) { entry.gap = gap; delete entry.lessons }
  try {
    const open = new Set([...blocks].filter(id => id !== gap))
    assert.deepEqual(prerequisiteCoverage(open).problems, [])
    assert.equal(prerequisiteCoverage(open).next.id, gap)
    assert.ok(prerequisiteCoverage(new Set([...open, gap])).problems.some(problem => problem.includes('Move it from gap to lessons')))
    const gapped = prerequisiteCoverage(open).areas.find(area => area.gaps.length)
    assert.ok(prerequisiteCoverage(open, [gapped.id]).problems.some(problem => problem.startsWith(gapped.id + ' is live but still has gaps')))
  } finally {
    for (const entry of reopened) { entry.lessons = [gap]; delete entry.gap }
  }
  // Systems needs Shell and C, so it cannot go live before them.
  assert.ok(prerequisiteCoverage(blocks, ['systems']).problems.some(problem => problem === 'systems is live before the areas it needs: shell, c'))
  assert.ok(!prerequisiteCoverage(blocks, ['shell', 'systems']).problems.some(problem => problem.includes('needs: shell')))
  const c = areaPrerequisites.findIndex(area => area.id === 'c')
  const [moved] = areaPrerequisites.splice(c, 1)
  try {
    assert.ok(prerequisiteCoverage(blocks).problems.some(problem => problem.includes('needs c, which must be listed before it')))
  } finally {
    areaPrerequisites.splice(c, 0, moved)
  }
})

test('the next block to build is the first unfilled planned block', () => {
  const report = liveCoverage()
  const first = Object.keys(plannedBlocks).find(id => report.areas.some(area => area.gaps.includes(id)))
  // Once every planned block is live there is nothing left to build, and the report says so.
  assert.equal(report.next?.id, first)
})
