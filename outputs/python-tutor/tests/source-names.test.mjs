import assert from 'node:assert/strict'
import test from 'node:test'
import { lessonNotes, noteBody } from '../public/lesson-notes.mjs'
import { sourceLabel, sourceNames, teachingResearch } from '../public/source-names.mjs'

test('every cited work is shown by name, and author bookkeeping stays out of the lesson', () => {
  const used = new Set()
  for (const [id, note] of Object.entries(lessonNotes)) {
    for (const source of note.sources ?? []) {
      const key = source.match(/^`([^`]+)`/)?.[1]
      if (!key) continue
      used.add(key)
      assert.ok(Object.hasOwn(sourceNames, key) !== teachingResearch.has(key), id + ' cites ' + key + ': name it in source-names.mjs')
    }
    const line = noteBody(id).match(/<p class="lesson-sources">.*?<\/p>/s)?.[0] ?? ''
    assert.doesNotMatch(line, /`|wishlist|not yet inspected|local library|to check|: <\/p>/i, id)
  }
  assert.deepEqual([...Object.keys(sourceNames), ...teachingResearch].filter(key => !used.has(key)), [], 'no unused names')
})

test('a place in a work is kept', () => {
  assert.equal(sourceLabel('`book-of-proof` (Ch. 6)'), 'Hammack, Book of Proof (Ch. 6)')
  assert.equal(sourceLabel('Howard Georgi, The Physics of Waves · chapter 3, normal modes'), 'Howard Georgi, The Physics of Waves · chapter 3, normal modes')
  assert.equal(sourceLabel('MIT 18.03 (resonance; wishlist, not yet inspected)'), '')
  assert.equal(sourceLabel('`xie-2019-theory-of-instruction` (S2 contrast)'), '')
})
