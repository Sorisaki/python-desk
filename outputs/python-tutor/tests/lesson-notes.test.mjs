import test from 'node:test'
import assert from 'node:assert/strict'
import { tracks } from '../public/tracks.mjs'
import { noteSets, lessonNotes, inline, lessonProse, programText, noteBody, notePitfall, chapterSummary } from '../public/lesson-notes.mjs'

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

const isLocalPathLeak = text => /(?:^|[\s`'"])(?:\/home\/|\/Users\/|[A-Za-z]:\\|file:\/\/|library\/(?:sources|restricted)|sources\/|\.\.\/)/.test(text)

test('note text is well formed: paired backticks and bold markers, terms as pairs', () => {
  for (const [id, note] of Object.entries(lessonNotes)) {
    const texts = [
      note.key,
      note.pitfall,
      ...(note.more ?? []),
      ...(note.terms ?? []).flat(),
      note.contrast?.why,
      ...(note.sources ?? [])
    ].filter(Boolean)
    for (const text of texts) {
      assert.equal((text.match(/`/g) ?? []).length % 2, 0, `${id}: unpaired backtick in "${text}"`)
      assert.equal((text.replace(/`[^`]*`/g, '').match(/\*\*/g) ?? []).length % 2, 0, `${id}: unpaired ** in "${text}"`)
    }
    for (const pair of note.terms ?? []) assert.equal(pair.length, 2, `${id}: a term needs a word and a meaning`)
    if (note.contrast !== undefined) {
      assert.ok(note.contrast && typeof note.contrast === 'object', `${id}: contrast must be an object`)
      assert.deepEqual(Object.keys(note.contrast).filter(key => !['bad', 'fixed', 'why'].includes(key)), [], `${id}: unknown contrast field`)
      for (const field of ['bad', 'fixed', 'why']) {
        assert.equal(typeof note.contrast[field], 'string', `${id}: contrast.${field} must be a string`)
        assert.ok(note.contrast[field].trim().length > 0, `${id}: contrast.${field} must be non-empty`)
      }
      assert.notEqual(note.contrast.bad.trim(), note.contrast.fixed.trim(), `${id}: contrast.bad and contrast.fixed must differ`)
    }
    if (note.sources !== undefined) {
      assert.ok(Array.isArray(note.sources) && note.sources.length > 0, `${id}: sources must be a non-empty array`)
      for (const entry of note.sources) {
        assert.equal(typeof entry, 'string', `${id}: source entry must be a string`)
        assert.ok(entry.trim().length > 0, `${id}: source entry must be non-empty`)
        assert.equal(isLocalPathLeak(entry), false, `${id}: source leaks local path "${entry}"`)
      }
    }
    assert.deepEqual(Object.keys(note).filter(key => !['key', 'more', 'terms', 'pitfall', 'contrast', 'sources'].includes(key)), [], `${id}: unknown field`)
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

test('contrast and sources render cleanly with HTML escaping and no inline style or event handlers', () => {
  const syntheticId = '__test-contrast-and-sources__'
  lessonNotes[syntheticId] = {
    key: 'Keep pointer arithmetic scaled by element size.',
    pitfall: 'Do not multiply an index by `sizeof *p` when adding to a pointer.',
    contrast: {
      bad: 'int *q = p + i * sizeof *p;\nif (q < end && *q < 0) {}',
      fixed: 'int *q = p + i;\nif (q < end && *q < 0) {}',
      why: 'In C, `p + i` already steps by `sizeof *p` **bytes** <script>.'
    },
    sources: ['`cpp-core-guidelines` §F.15', 'beej-c <guide>']
  }
  try {
    const body = noteBody(syntheticId)
    assert.match(body, /<p class="lesson-sources">Sources: C\+\+ Core Guidelines §F\.15 · beej-c &lt;guide&gt;<\/p>/)
    assert.doesNotMatch(body, /\sstyle=|\sonclick=/i)

    for (const attempted of [true, false]) {
      const html = notePitfall(syntheticId, attempted)
      assert.match(html, attempted ? /^<aside class="lesson-note pitfall"/ : /^<details class="lesson-note pitfall"><summary/)
      assert.match(html, /class="note-contrast"/)
      assert.match(html, /class="note-contrast-bad".*?<pre class="code"><code>int \*q = p \+ i \* sizeof \*p;\nif \(q &lt; end &amp;&amp; \*q &lt; 0\) \{\}<\/code><\/pre>/s)
      assert.match(html, /class="note-contrast-fixed".*?<pre class="code"><code>int \*q = p \+ i;\nif \(q &lt; end &amp;&amp; \*q &lt; 0\) \{\}<\/code><\/pre>/s)
      assert.match(html, /<p class="note-contrast-why">In C, <code>p \+ i<\/code> already steps by <code>sizeof \*p<\/code> <strong>bytes<\/strong> &lt;script&gt;\.<\/p>/)
      assert.doesNotMatch(html, /\sstyle=|\sonclick=/i)
    }

    assert.equal(isLocalPathLeak('/home' + '/user/library/sources/book.pdf'), true)
    assert.equal(isLocalPathLeak('sources/' + 'lister-2004-reading-tracing/paper.pdf'), true)
    assert.equal(isLocalPathLeak('C:\\' + 'Users\\demo\\book.pdf'), true)
    assert.equal(isLocalPathLeak('think-python-3e §4.2'), false)
  } finally {
    delete lessonNotes[syntheticId]
  }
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

test('starred words in programming prose are emphasis, and operators keep their stars', () => {
  assert.equal(programText('Find the *first* difference.'), 'Find the <em>first</em> difference.')
  assert.equal(inline('Run it *before* you edit.'), 'Run it <em>before</em> you edit.')
  for (const text of ['int *p and *q point here.', 'the pattern *args and *rest']) assert.doesNotMatch(inline(text), /<em>/, text)
})
