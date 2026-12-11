import test from 'node:test'
import assert from 'node:assert/strict'
import { lessonProse } from '../public/lesson-notes.mjs'
import { lessonIllustration } from '../public/physics-lesson-illustrations.mjs'
import { physicsTopics, physicsTrack } from '../public/physics-course.mjs'

const units = physicsTopics.find(topic => topic.title === 'Electricity and magnetism').units
const blocks = units.flatMap(unit => physicsTrack.course.chapters.find(chapter => chapter.id === unit.id).blocks)
const render = block => lessonProse(block.prose, lessonIllustration(block.id))

test('all 15 assembled E&M lessons pair a question with two readings and three reasoning steps', () => {
  assert.equal(blocks.length, 15)
  for (const block of blocks) {
    const html = render(block)
    const [setup, result] = html.split('<figure class="guide-result">')
    assert.match(setup, /predict-prompt.*guide-setup/s, block.id)
    assert.ok(result?.includes('<summary>Check your prediction</summary>'), block.id)
    for (const part of [setup, result]) {
      assert.match(part, /<svg [^>]*role="img" aria-label=".{40,}?">/, block.id)
      assert.equal(part.match(/<svg /g)?.length, 1, block.id)
    }
    assert.match(result, /<math /, block.id)
    assert.equal(result.match(/<li><strong>/g)?.length, 3, block.id)
    for (const answer of block.prose.slice(2)) {
      assert.ok(!setup.includes(answer) && result.includes(answer), block.id)
    }
    assert.doesNotMatch(html, /NaN|Infinity|undefined|<script| style=|<details[^>]* open/, block.id)
  }
})

test('illustrated answers escape authored text and other lessons keep their original disclosure', () => {
  const prose = ['Set up.', 'Predict before reading on. What changes?', '<a> & b', 'Second.', 'Third.']
  const plain = lessonProse(prose)
  for (const id of ['physics-forces', 'constructor', 'toString', '__proto__']) {
    assert.equal(lessonProse(prose, lessonIllustration(id)), plain)
  }
  const illustrated = lessonProse(prose, lessonIllustration(blocks[0].id))
  assert.match(illustrated, /<p>&lt;a&gt; &amp; b<\/p>/)
  assert.doesNotMatch(illustrated, /<a>/)
})

// Read areas and lengths in the rendered drawing, independently of captions.
function areas(part, quantity) {
  const block = blocks.find(b => b.id === 'physics-' + part)
  const solved = render(block).split('class="guide-result"')[1]
  return [...solved.matchAll(/<path class="st-area q-(\w+)" d="M([^"]+)Z"/g)]
    .filter(([, q]) => q === quantity)
    .map(([, , points]) => points.split('L').map(pair => pair.split(',').map(Number)))
}
const signedArea = points => points.reduce((sum, [x, y], i) => {
  const [nextX, nextY] = points[(i + 1) % points.length]
  return sum + (x * nextY - y * nextX) / 2
}, 0)

test('the capacitor work triangle and resistor heat triangle partition the battery rectangle equally', () => {
  const [stored] = areas('capacitance', 'energy')
  const [heat] = areas('capacitance', 'thermal')
  const width = Math.abs(stored[0][0] - stored[1][0])
  const height = Math.abs(stored[0][1] - stored[1][1])
  for (const triangle of [stored, heat]) {
    const microjoules = Math.abs(signedArea(triangle)) / (width * height) * 6 * 60
    assert.equal(microjoules, 180)
  }
  assert.deepEqual(stored[0], heat[0])
  assert.deepEqual(stored[1], heat[2])
})

test('each voltage split spans the same 9 V and the gap decays by exp(−t/RC)', () => {
  const capacitor = areas('capacitor-time', 'voltage')
  const resistor = areas('capacitor-time', 'current')
  const width = resistor[0][1][0] - resistor[0][0][0]
  for (const [i, time] of [0, 1, 2, 5].entries()) {
    const [left, split] = capacitor[i], [start, right] = resistor[i]
    assert.deepEqual(start, split)
    assert.equal(right[0] - left[0], width)
    const expected = Math.exp(-time / (10000 * 100e-6))
    assert.ok(Math.abs((right[0] - start[0]) / width - expected) < 0.001)
  }
})

test('the two emf pulses are on opposite sides of zero with equal area and a 2:1 duration ratio', () => {
  const [first, second] = areas('faraday-lenz', 'voltage')
  assert.deepEqual(first[1], second[3])
  assert.ok(first[2][1] > first[1][1] && second[0][1] < second[3][1])
  assert.equal(second[1][0] - second[0][0], 2 * (first[1][0] - first[0][0]))
  assert.equal(signedArea(first), signedArea(second))
})
