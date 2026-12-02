import test from 'node:test'
import assert from 'node:assert/strict'
import { tracks } from '../public/tracks.mjs'
import { noteSets, lessonNotes, inline, lessonProse, noteBody, notePitfall, chapterSummary } from '../public/lesson-notes.mjs'

const blocksOf = id => tracks[id].course.chapters.flatMap(chapter => chapter.blocks)
// Courses whose every main lesson block carries a key idea and a common mistake.
const complete = ['python', 'cpp', 'math', 'physics']

test('every note belongs to a main lesson block of its own course', () => {
  for (const [course, notes] of Object.entries(noteSets)) {
    const ids = new Set(blocksOf(course).map(block => block.id))
    for (const id of Object.keys(notes)) assert.ok(ids.has(id), `${course} note ${id} has no lesson block`)
  }
})

test('finished courses give every block a key idea and a common mistake', () => {
  for (const course of complete) for (const block of blocksOf(course)) {
    const note = noteSets[course][block.id]
    assert.ok(note, `${course} block ${block.id} has no note`)
    assert.ok(note.key?.length > 40, `${block.id} key idea is missing or too short`)
    assert.ok(note.pitfall?.length > 40, `${block.id} common mistake is missing or too short`)
  }
})

test('note text is well formed: paired backticks and bold markers, terms as pairs', () => {
  for (const [id, note] of Object.entries(lessonNotes)) {
    const texts = [note.key, note.pitfall, ...(note.more ?? []), ...(note.terms ?? []).flat()].filter(Boolean)
    for (const text of texts) {
      assert.equal((text.match(/`/g) ?? []).length % 2, 0, `${id}: unpaired backtick in "${text}"`)
      assert.equal((text.replace(/`[^`]*`/g, '').match(/\*\*/g) ?? []).length % 2, 0, `${id}: unpaired ** in "${text}"`)
    }
    for (const pair of note.terms ?? []) assert.equal(pair.length, 2, `${id}: a term needs a word and a meaning`)
    assert.deepEqual(Object.keys(note).filter(key => !['key', 'more', 'terms', 'pitfall'].includes(key)), [], `${id}: unknown field`)
  }
})

test('inline markup escapes HTML before adding code and strong elements', () => {
  assert.equal(inline('Use `a < b` and **not** <script>'), 'Use <code>a &lt; b</code> and <strong>not</strong> &lt;script&gt;')
  assert.equal(inline('`"x"`'), '<code>&quot;x&quot;</code>')
  assert.equal(inline('`**` first, then **this**'), '<code>**</code> first, then <strong>this</strong>')
})

test('renderers place the key idea, terms and mistake, and stay empty without a note', () => {
  const body = noteBody('expressions-values')
  assert.match(body, /class="lesson-note key-idea" aria-label="Key idea"/)
  assert.match(body, /<dl class="note-terms">/)
  assert.match(notePitfall('expressions-values'), /<aside class="lesson-note pitfall"/)
  assert.match(notePitfall('expressions-values', false), /^<details class="lesson-note pitfall"><summary/)
  assert.equal(noteBody('no-such-block'), '')
  assert.equal(notePitfall('no-such-block'), '')
})

test('a chapter summary lists every block key idea in order with a link', () => {
  const chapter = tracks.python.course.chapters.find(entry => entry.id === 'expressions')
  const html = chapterSummary(chapter, block => '#learn/x/' + block.id)
  assert.equal((html.match(/<li>/g) ?? []).length, chapter.blocks.length)
  assert.ok(html.indexOf('expressions-values') < html.indexOf('expressions-update'))
  assert.equal(chapterSummary({ blocks: [{ id: 'only-one', objective: 'x' }] }, () => '#'), '')
})

test('a predict paragraph becomes a prompt and the worked reasoning folds behind it', () => {
  const html = lessonProse(['Opener <b>.', 'Predict before reading on. Which is faster?', 'A is faster.', 'Because slope.'])
  assert.match(html, /^<p>Opener &lt;b&gt;\.<\/p><p class="study-prediction predict-prompt"><strong>Predict before reading on\.<\/strong> Which is faster\?<\/p>/)
  assert.match(html, /<details class="study-disclosure predict-answer"><summary>Check your prediction<\/summary><p>A is faster\.<\/p><p>Because slope\.<\/p><\/details>$/)
  assert.equal(lessonProse(['One.', 'Two.']), '<p>One.</p><p>Two.</p>')
  assert.equal(lessonProse(['Predict before reading on. Nothing follows.']), '<p>Predict before reading on. Nothing follows.</p>')
})
