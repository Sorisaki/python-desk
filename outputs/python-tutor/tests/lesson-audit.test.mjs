import test from 'node:test'
import assert from 'node:assert/strict'
import { bars, features, lessonAudit, measure } from '../tools/lesson-audit.mjs'

const report = lessonAudit()

test('every main lesson block meets the quality bar of its course', () => {
  const below = report.lessons.filter(lesson => lesson.missing.length).map(lesson => lesson.id + ' lacks ' + lesson.missing.join(', '))
  assert.deepEqual(below, [], 'Run node tools/lesson-audit.mjs --lesson <id> for the checklist')
})

test('every course has a bar made of known features, and every block is audited once', async () => {
  for (const [scope, bar] of Object.entries(bars)) {
    assert.ok(bar.length >= 4, scope + ' bar is too thin to mean anything')
    for (const name of bar) assert.ok(features[name], scope + ' bar names unknown feature ' + name)
    assert.ok(report.lessons.some(lesson => lesson.scope === scope), 'no blocks audited for ' + scope)
  }
  const ids = report.lessons.map(lesson => lesson.scope + ':' + lesson.id)
  assert.equal(new Set(ids).size, ids.length)
  const { tracks } = await import('../public/tracks.mjs')
  const blocks = Object.values(tracks).flatMap(track => track.course.chapters.flatMap(chapter => chapter.blocks))
  assert.equal(report.lessons.length, blocks.length)
})

test('the audit notices a block that falls below its bar', async () => {
  const { tracks } = await import('../public/tracks.mjs')
  const block = tracks.math.course.chapters.flatMap(chapter => chapter.blocks).find(entry => entry.id === 'math-topological-order')
  const context = { figures: new Set(), readings: 0, practice: 0, quizzes: 0 }
  const full = measure(block, { ...context, figures: new Set([block.id]), readings: 1, practice: 1 })
  assert.deepEqual(bars.math.filter(name => !full[name]), [])
  const { teaching, ...bare } = block
  const stripped = measure({ ...bare, id: 'fixture-new-block', checkpoint: { ...block.checkpoint, mistakes: { 1: 'only one' } } }, context)
  assert.deepEqual(bars.math.filter(name => !stripped[name]), ['feedback', 'predict', 'trace', 'reflection', 'note', 'figure', 'reading', 'practice'])
})
