import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { tracks } from '../public/tracks.mjs'
import { lessonLink } from '../public/course.mjs'
import { chapters, sections, terms, sources, bookOutline, sectionHeadings, bookExamples,
  searchBook, searchSections, sectionForBlock, textbookURL, deepReadingForBlock } from '../public/python-textbook-data.mjs'
import { deepening } from '../public/python-textbook-deepening.mjs'
import { checkTextbook } from '../tools/check-content.mjs'

test('every textbook example executes in the bundled Python practice harness', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const run = python.globals.get('run_task')
  const { course, bank } = tracks.python
  const taskCodes = new Set([...bank.flatMap(task => [task.solution, task.starter, task.example?.code]),
    ...course.chapters.flatMap(chapter => [...chapter.blocks, chapter.extension, chapter.study].filter(Boolean).flatMap(block =>
      [block.example.code, block.checkpoint.solution, block.checkpoint.starter, block.checkpoint.snippet])),
    ...course.quizzes.flatMap(quiz => quiz.items.flatMap(item => [item.solution, item.starter, item.snippet]))])
  const unique = new Set()
  for (const section of sections) {
    for (const example of bookExamples(section)) {
      const label = section.id + '/' + example.id
      assert.ok(!taskCodes.has(example.code) && !unique.has(example.code), label + ' must use a separate example')
      unique.add(example.code)
      const result = JSON.parse(run(example.code, 'null'))
      assert.ok(!result.error, label + ': ' + result.error)
      assert.equal(result.output.trimEnd(), example.output, label)
    }
  }
  assert.equal(unique.size, 66)
})

test('the local table of contents covers each lesson objective and search uses glossary terms', () => {
  const { course } = tracks.python
  assert.deepEqual(checkTextbook(), [])
  assert.equal(sections.length, 34)
  const units = bookOutline(course)
  assert.deepEqual(units.map(unit => unit.id), course.units.map(unit => unit.id))
  assert.deepEqual(units.flatMap(unit => unit.chapters.map(chapter => chapter.id)), course.units.flatMap(unit => unit.members))
  assert.deepEqual(units.flatMap(unit => unit.chapters.flatMap(chapter => chapter.sections.map(section => section.id))),
    sections.map(section => section.id))
  assert.equal(units.flatMap(unit => unit.chapters).length, 17)
  assert.equal(deepening.length, course.chapters.length)
  assert.deepEqual(new Set(deepening.map(topic => course.objectiveFor(topic.lesson).chapter.id)),
    new Set(course.chapters.map(chapter => chapter.id)))
  for (const topic of deepening) {
    assert.equal(deepReadingForBlock(topic.lesson), topic)
    const section = sections.find(entry => entry.id === topic.section)
    assert.ok(sectionHeadings(section).some(heading => heading.id === topic.id))
    assert.equal(textbookURL(topic.section, topic.lesson, topic.id), '#textbook/' + topic.section + '/' + topic.lesson + '/' + topic.id)
  }
  for (const chapter of course.chapters) {
    assert.ok(sections.filter(section => section.chapter === chapter.id).length >= 2, chapter.id)
    for (const block of [...chapter.blocks, ...[chapter.extension, chapter.study].filter(Boolean)]) {
      const section = sectionForBlock(chapter.id, block.relatedObjective ?? block.id)
      assert.ok(section, block.id)
      const [view, id, origin] = textbookURL(section.id, block.id).split('/')
      assert.equal(view, '#textbook')
      assert.equal(id, section.id)
      assert.equal(lessonLink(chapter, { id: origin }), lessonLink(chapter, block))
    }
  }
  assert.deepEqual(searchSections('  InVARIANT ', course).map(entry => entry.id), ['running-state', 'maintain-a-report-prefix'])
  assert.deepEqual(searchSections('hash TABLE', course).map(entry => entry.id), ['dictionary-counts'])
  assert.deepEqual(searchSections('one-to-many repeats', course).map(entry => entry.id), ['one-to-many-pairs'])
  assert.deepEqual(searchSections('not a topic in the book', course), [])
  assert.equal(searchSections('', course).length, sections.length)
  for (const [query, expected] of [
    ['erases a total', 'trace-a-rejected-item'], ['aliasing', 'rebind-mutate-or-copy'],
    ['double-counting', 'show-both-amounts-repeat'], ['zero balance', 'verify-side-totals-before-net'],
    ['%', 'trace-units-through-division'], ['mark on enqueue', 'follow-shared-child-and-back-edge'],
    ['binary search boundaries', 'protect-the-neighbor-of-midpoint'], ['stable ordering', 'make-tie-tests-distinguish-policies'],
    ['accidental second pass', 'test-a-report-on-one-shot-input']
  ]) {
    const { topic, section, chapter, unit } = searchBook(query, course)[0]
    assert.equal(topic.id, expected)
    assert.ok(sectionHeadings(section).some(heading => heading.id === topic.id))
    assert.equal(chapter.id, section.chapter)
    assert.ok(unit.members.includes(chapter.id))
    assert.equal(textbookURL(section.id, undefined, topic.id), '#textbook/' + section.id + '/~/' + expected)
    assert.equal(textbookURL(section.id, section.blocks[0], topic.id), '#textbook/' + section.id + '/' + section.blocks[0] + '/' + expected)
  }
  assert.deepEqual(searchSections('//', course).map(section => section.id), ['arithmetic-and-division'])
})

test('the content checker reports missing chapters, broken links, and incomplete adaptation credits', () => {
  const book = structuredClone({ chapters, sections, terms, sources, deepening,
    forwardReadings: { 'bogus-objective': 'bad-section-id' } })
  book.sections = book.sections.filter(section => section.chapter !== 'expressions')
  book.chapters = book.chapters.filter(chapter => chapter.id !== 'lists')
  book.chapters.find(chapter => chapter.id === 'loops').related.push('lost-topic')
  const entry = book.sections.find(section => section.id === 'running-state')
  entry.related.push('lost-section')
  entry.terms.push('missing-term')
  entry.practice.push('missing-task')
  entry.depth.sources = ['missing-source']
  book.sections.find(section => section.id === 'test-for-a-bug').topics.at(-1).sources.push('unknown-note-source')
  const comparison = book.deepening.find(topic => topic.id === 'choose-a-mean-that-exposes-floor-division')
  comparison.lesson = 'loops-total'
  comparison.section = 'lost-link'
  entry.topics[0].comparison.output = ''
  entry.topics[1].id = entry.topics[0].id
  entry.topics[0].trace.rows[0].pop()
  entry.adapted = true
  book.terms.find(term => term.id === 'invariant').section = 'unknown-entry'
  book.terms.find(term => term.id === 'alias').subsection = 'unknown-topic'
  const errors = checkTextbook(tracks.python, book)
  for (const expected of ['missing chapter coverage expressions', 'missing lesson block coverage expressions-update',
    'references missing section lost-section', 'references missing glossary term missing-term',
    'references missing practice task missing-task', 'references missing source missing-source',
    'is marked adapted with no attribution', 'invariant links to missing section unknown-entry',
    'missing chapter overview lists', 'loops references missing section lost-topic',
    'duplicate or reserved running-state subsection', 'has incomplete comparison code or expected output',
    'has a malformed trace table', 'alias links to missing subsection positions-and-aliases/unknown-topic',
    'forward link references missing lesson block bogus-objective', 'forward link references missing section bad-section-id',
    'choose-a-mean-that-exposes-floor-division references missing textbook heading',
    'choose-a-mean-that-exposes-floor-division references missing or unrelated lesson block loops-total',
    'references missing source unknown-note-source']) {
    assert.ok(errors.some(error => error.includes(expected)), expected)
  }
  entry.adaptations = [{ material: 'code', author: 'Example author', title: 'Example title',
    edition: 'Example edition', section: 'Example section', url: 'https://example.invalid/section',
    license: 'Example prose license', changes: 'Adapted example' }]
  assert.ok(checkTextbook(tracks.python, book).includes('python textbook: running-state has incomplete attribution for adapted material'))
  entry.adaptations[0].licenseUrl = 'https://example.invalid/license'
  assert.ok(!checkTextbook(tracks.python, book).some(error => /adapted material|no attribution/.test(error)))
})
