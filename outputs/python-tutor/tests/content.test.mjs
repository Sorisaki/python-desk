import test from 'node:test'
import assert from 'node:assert/strict'
import { checkContent } from '../tools/check-content.mjs'
import { tracks } from '../public/tracks.mjs'

test('shipped subject content passes namespace and reference checks', () => {
  assert.deepEqual(checkContent(), [])
})

test('content checker rejects duplicate keys and accepts historical task versions', () => {
  const track = structuredClone({ ...tracks.python, course: undefined })
  track.course = tracks.python.course
  const original = track.bank[0]
  track.bank.push({ ...original, version: original.version + 1 })
  assert.deepEqual(checkContent({ python: track }), [])
  track.bank.push({ ...original })
  const form = track.course.quizzes.at(-1)
  const quiz = { ...form, items: [...form.items, { ...form.items[0] }] }
  track.course = { ...track.course, quizzes: [...track.course.quizzes.slice(0, -1), quiz] }
  const errors = checkContent({ python: track })
  assert.equal(errors.length, 2)
  assert.ok(errors.some(error => error.includes(`duplicate task ${original.id}@${original.version}@${original.variant}`)))
  assert.ok(errors.some(error => error.includes(`duplicate item in ${form.id}@${form.version}`)))
})

test('content checker names missing lessons, objectives, prerequisites, and tasks', () => {
  const shipped = tracks.python
  const chapter = shipped.course.chapters.at(-1)
  const unit = shipped.course.units.at(-1)
  const fake = {
    ...shipped,
    skills: [...shipped.skills.slice(0, -1), { ...shipped.skills.at(-1), requires: ['missing-skill'] }],
    bank: [...shipped.bank, { ...shipped.bank.at(-1), id: 'broken-ref-fixture', objective: 'missing-objective' }],
    course: { ...shipped.course,
      chapters: [...shipped.course.chapters.slice(0, -1), { ...chapter, practice: 'missing-task' }],
      units: [...shipped.course.units.slice(0, -1), { ...unit, members: [...unit.members, 'missing-chapter'] }]
    }
  }
  const errors = checkContent({ python: fake })
  assert.equal(errors.length, 4)
  for (const reference of ['prerequisite missing-skill', 'objective missing-objective', 'task missing-task', 'chapter missing-chapter']) {
    assert.ok(errors.some(error => error.includes(reference)), reference)
  }
})
