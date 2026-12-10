// Physics history strips: every strip is sourced (a primary text and scholarship), quotes nothing it cannot point
// to, adds to the textbook margin instead of repeating it, and renders accessibly.
import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsBook } from '../public/physics-course.mjs'
import { physicsStages } from '../public/physics-stages.mjs'
import { historyMarkup, physicsHistory } from '../public/physics-history.mjs'

const parts = new Map(physicsBook.chapters.flatMap(chapter => chapter.parts.map(part => [part.id, part])))
const sentences = text => text.split(/(?<=[.!?”])\s+/).map(s => s.trim().toLowerCase()).filter(s => s.length > 20)
const url = value => /^https:\/\/[^\s"<>]+$/.test(value)

test('every strip belongs to a real lesson part, and every staged part has a strip', () => {
  for (const id of Object.keys(physicsHistory)) assert.ok(parts.has(id), `${id} is not a Physics part`)
  for (const id of Object.keys(physicsStages)) assert.ok(physicsHistory[id], `staged part ${id} has no history strip`)
})

test('every strip names a primary source and at least one scholarly secondary source', () => {
  for (const [id, entry] of Object.entries(physicsHistory)) {
    const [label, link] = entry.primary
    assert.ok(label.length > 10 && url(link), `${id}: primary source needs a label and an https URL`)
    assert.ok(entry.secondary.length >= 1, `${id}: needs a secondary source`)
    for (const [text, href] of entry.secondary) assert.ok(text.length > 10 && url(href), `${id}: secondary ${text}`)
    assert.ok(!entry.secondary.some(([, href]) => href === link), `${id}: primary and secondary must differ`)
    assert.ok(Number.isInteger(entry.year) && entry.year >= 1300 && entry.year <= 1900, `${id}: year on the timeline`)
    for (const key of ['when', 'who', 'title', 'puzzle']) assert.ok(entry[key], `${id}: missing ${key}`)
    assert.ok(entry.story.length >= 2 && entry.story.length <= 4, `${id}: two to four story paragraphs`)
  }
})

test('no strip repeats a sentence from its part’s textbook margin', () => {
  for (const [id, entry] of Object.entries(physicsHistory)) {
    const margin = parts.get(id).margin
    if (!margin) continue
    const marginSentences = new Set(sentences(margin.text))
    for (const sentence of sentences([...entry.story, entry.puzzle, entry.bench ?? '', entry.contested ?? ''].join(' ')))
      assert.ok(!marginSentences.has(sentence), `${id} repeats the margin: ${sentence}`)
    assert.notEqual(entry.title.toLowerCase(), margin.title.toLowerCase(), `${id}: same title as the margin`)
  }
})

test('quotation marks are balanced, and contested stories say so in the strip', () => {
  for (const [id, entry] of Object.entries(physicsHistory)) {
    const text = [...entry.story, entry.contested ?? ''].join(' ')
    assert.equal((text.match(/“/g) ?? []).length, (text.match(/”/g) ?? []).length, `${id}: unbalanced quotes`)
  }
  assert.match(physicsHistory['physics-acceleration'].contested, /Leaning Tower.*legend/)
  assert.ok(physicsHistory['physics-samples'].contested)
  assert.ok(physicsHistory['physics-circular'].contested)
})

test('a strip renders as a labelled aside with its sources and a decorative timeline', () => {
  const html = historyMarkup('physics-circular')
  assert.match(html, /<aside class="physics-story" aria-labelledby="story-physics-circular"/)
  assert.match(html, /<h3 id="story-physics-circular">/)
  assert.match(html, /<svg class="story-timeline"[^>]*aria-hidden="true"/)
  assert.equal((html.match(/class="story-dot"/g) ?? []).length, Object.keys(physicsHistory).length - 1)
  assert.match(html, /Contested\./)
  assert.match(html, /<span class="story-source-kind">Primary source<\/span> <a href="https:\/\/www\.dbnl\.org/)
  assert.doesNotMatch(html, /style=/, 'the CSP forbids inline styles')
  assert.equal(historyMarkup('no-such-part'), '')
})
