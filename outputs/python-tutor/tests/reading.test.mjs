import test from 'node:test'
import assert from 'node:assert/strict'
import { lessonProse, inline, noteBody, programText } from '../public/lesson-notes.mjs'
import { studyText, equationLine } from '../public/math-typeset.mjs'
import { mathBooks, mathTrack } from '../public/math-model.mjs'
import { physicsTrack } from '../public/physics-course.mjs'

test('mixed prose typesets complete expressions and preserves surrounding text', () => {
  const html = studyText('At t = 0, compare v = dx/dt with (x(t + h) − x(t − h)) / 2h in m/s.')
  assert.equal(html.match(/<mfrac>/g).length, 2)
  assert.equal(html.replace(/<span .*?<\/span>/g, '…'), 'At …, compare … with … in m/s.')
  assert.match(studyText('μ_s = 0.2 and x₀² = 9'), /<msub><mi>μ<\/mi>.*<msubsup><mi>x<\/mi>/)
  assert.match(studyText('The period is $2π√(L/g)$.'), /<msqrt><mfrac>/)
  assert.match(studyText('Euler gives e^{iωt} = cos ωt + i sin ωt.'), /<msup><mi>e<\/mi>.*>cos<\/mi>.*>sin<\/mi>/)
  assert.match(noteBody('math-vector-arithmetic'), /<strong>change<\/strong>.*<math .*<msub>/)
})

test('protect code, units, comparisons, HTML escapes and prediction boundaries', () => {
  assert.equal(studyText('3D in 10 min at 4 m/s².'), '3D in 10 min at 4 m/s².')
  assert.equal(studyText('Use a ^ b or n // 2.'), 'Use <code>a ^ b</code> or <code>n // 2</code>.')
  assert.equal(programText('Set total = base + extra.'), 'Set <code>total = base + extra</code>.')
  assert.equal(programText('A single = never tests equality.'), 'A single <code>=</code> never tests equality.')
  assert.equal(programText('if stock < 12: <b>'), 'if <code>stock &lt; 12</code>: &lt;b&gt;')
  assert.equal(inline('\x60a < b\x60 and **not** <img>', studyText), '<code>a &lt; b</code> and <strong>not</strong> &lt;img&gt;')
  const html = lessonProse(['Predict before reading on. Is x < 2?', 'It is √(1/2).'], undefined, studyText)
  const [prompt, solution] = html.split('<details')
  assert.match(prompt, /<mo>&lt;<\/mo>/)
  assert.doesNotMatch(prompt, /<msqrt>/)
  assert.match(solution, /<msqrt>/)
})

test('a derivation can wrap between expressions without splitting a matrix', () => {
  const html = equationLine('[[2, 1 | 3], [4, 3 | 7]] → [[2, 1 | 3], [0, 1 | 1]]')
  assert.equal(html.match(/<math /g).length, 2)
  assert.equal(html.match(/<mtable>/g).length, 2)
  assert.equal(html.match(/<mo>\|<\/mo>/g).length, 4)
})

test('all Maths and Physics lessons and assessments render without broken markup', () => {
  for (const track of [mathTrack, physicsTrack]) {
    const blocks = track.course.chapters.flatMap(chapter => chapter.blocks)
    const questions = [...blocks.map(block => block.checkpoint), ...track.course.quizzes.flatMap(quiz => quiz.items), ...track.bank]
    for (const source of [...blocks.flatMap(b => b.prose), ...questions.flatMap(q => [q.prompt, q.explanation, ...q.options ?? []])]) {
      const html = studyText(source)
      assert.doesNotMatch(html, /<script|<mi><\/mi>|<mrow\/><mrow\/>|<mn>NaN<\/mn>/, source)
    }
  }
  for (const book of Object.values(mathBooks)) for (const chapter of book.chapters) {
    for (const part of chapter.parts) for (const line of part.math ?? []) {
      assert.doesNotMatch(equationLine(line), /<mi><\/mi>|undefined|NaN/, line)
    }
  }
})
