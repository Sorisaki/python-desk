import test from 'node:test'
import assert from 'node:assert/strict'
import { tracks } from '../public/tracks.mjs'
import { diagnose, firstAnswers } from '../public/diagnose.mjs'
import { buildIndex, buildRegistry, probeSets, registrySets } from '../public/misconceptions.mjs'
import { executeCpp } from '../runtime/cpp/engine.mjs'

const index = buildIndex(tracks)
const registry = buildRegistry(index)
const fresh = course => Object.entries(registry).filter(([id]) => id.startsWith({ c: 'c.', cpp: 'cpp.', math: 'math.' }[course]))

test('every C, C++ and maths belief is ready: 3+ tagged items in 2+ blocks, reachable naming threshold', () => {
  for (const course of ['c', 'cpp', 'math']) {
    assert.ok(fresh(course).length >= 8, `${course}: expected at least 8 beliefs`)
    for (const [id, entry] of fresh(course)) assert.equal(entry.draft, false, `${id}: draft (items ${entry.items}, blocks ${entry.objectives}, ceiling ${entry.ceiling.toFixed(3)})`)
  }
})

test('every belief has appeal and breaker text, and at least one probe', () => {
  for (const course of ['c', 'cpp', 'math']) for (const [id, entry] of Object.entries(registrySets[course])) {
    assert.ok(entry.appeal?.length > 30, `${id}: appeal`)
    assert.ok(entry.breaker?.length > 30, `${id}: breaker`)
    const tagged = probeSets[course].filter(probe => Object.values(probe.misconceptions).includes(id))
    assert.ok(tagged.length >= 1, `${id}: no probe`)
  }
})

test('a learner who picks one belief\'s distractor on three tagged items is named; a correct learner is not', () => {
  for (const [id] of [...fresh('c'), ...fresh('cpp'), ...fresh('math')]) {
    const items = [...index.values()].filter(item => [...item.tags.values()].includes(id))
    const day = n => new Date(Date.UTC(2026, 11, 1 + n)).toISOString()
    const picks = items.map((item, n) => ({ item: item.key, response: [...item.tags].find(([, tag]) => tag === id)[0], at: day(n), first: true }))
    const rows = diagnose(picks, { index, registry, dismissals: [] })
    assert.equal(rows.find(row => row.misconception === id)?.status, 'named', id)
    const right = items.map((item, n) => ({ item: item.key, response: '__correct__', at: day(n), first: true }))
    assert.ok(['none', undefined].includes(diagnose(right, { index, registry, dismissals: [] }).find(row => row.misconception === id)?.status), id)
  }
})

test('probes with a check program print the keyed answer (or fail to compile) in the bundled Clang', { timeout: 280000 }, async () => {
  let ran = 0
  for (const course of ['c', 'cpp']) for (const probe of probeSets[course].filter(item => item.check)) {
    const result = await executeCpp(probe.check.program, null, { language: course })
    if (probe.check.compileError) {
      assert.equal(result.category, 'compile', `${probe.id}: should fail to compile`)
    } else {
      assert.ok(!result.error, `${probe.id}: ${result.error}`)
      assert.equal(String(result.stdout).trim().replace(/\s+/g, ' '), probe.check.output, probe.id)
    }
    ran++
  }
  assert.ok(ran >= 12, `ran ${ran} probe programs`)
})

test('maths probe arithmetic', () => {
  assert.equal(510511, 19 * 97 * 277)
  assert.equal(30031, 59 * 509)
  assert.equal(2 * 3 * 5 * 7 * 11 * 13 * 17 + 1, 510511)
  assert.equal((200 + 100) % 256, 44)
  assert.equal((0b10000001 << 1) & 0xff, 0b10)
  assert.equal(315 % 63, 0)
  assert.equal(168 % 14, 0)
  assert.equal(2 * 2 - 4 * 1, 0)
  assert.equal(7 * 6 * 5 / 6, 35)
  assert.equal((18 - 12) / (5 - 2), 2)
  assert.equal(4 * 3 - 2 * 2, 8)
})
