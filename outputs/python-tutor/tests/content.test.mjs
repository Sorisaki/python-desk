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

test('content checker requires every lesson chapter to belong to exactly one unit', () => {
  const shipped = tracks.python
  const [first, second] = shipped.course.units
  const withUnits = change => {
    const units = shipped.course.units.map(unit => ({ ...unit, members: [...unit.members] }))
    change(units)
    return checkContent({ python: { ...shipped, course: { ...shipped.course, units } } })
  }
  assert.deepEqual(withUnits(() => {}), [])
  const orphan = first.members[0]
  assert.deepEqual(withUnits(units => { units[0].members.shift() }), [`python: lesson chapter ${orphan} belongs to no unit`])
  assert.deepEqual(withUnits(units => { units[1].members.push(orphan) }),
    [`python: lesson chapter ${orphan} belongs to several units: ${first.id}, ${second.id}`])
  assert.deepEqual(withUnits(units => { units[0].members.push(orphan) }),
    [`python: ${first.id} lists lesson chapter ${orphan} more than once`])
  assert.deepEqual(checkContent({ math: tracks.math, cpp: tracks.cpp }), [])
})

test('content checker reports a closed path for each skill requirement cycle', () => {
  const shipped = tracks.python
  const withRequires = changes => checkContent({ python: { ...shipped,
    skills: shipped.skills.map(skill => Object.hasOwn(changes, skill.id) ? { ...skill, requires: changes[skill.id] } : skill) } })
  const ids = shipped.skills.map(skill => skill.id)
  assert.deepEqual(ids.slice(0, 4), ['expressions', 'conditionals', 'loops', 'functions'])
  assert.deepEqual(withRequires({ expressions: ['expressions'] }), ['python: skill requirement cycle expressions -> expressions'])
  assert.deepEqual(withRequires({ expressions: ['loops'] }), ['python: skill requirement cycle expressions -> loops -> conditionals -> expressions'])
  // loops and functions both require conditionals: a shared ancestor is not a cycle.
  assert.deepEqual(withRequires({ [ids[4]]: ['loops', 'functions'] }), [])
  assert.deepEqual(withRequires({ expressions: ['missing-skill'] }), ['python: expressions references missing prerequisite missing-skill'])
})
