import test from 'node:test'
import assert from 'node:assert/strict'
import { answerFeedback } from '../public/answer-feedback.mjs'
import { contentKey } from '../public/course.mjs'
import { normalizeAnswer } from '../public/bank.mjs'
import { evaluateItem, wrongAnswerDetail } from '../public/learn-model.mjs'
import { tracks } from '../public/tracks.mjs'

const typed = id => {
  const { course } = tracks[id]
  return [...course.chapters.flatMap(chapter => chapter.blocks.map(block => block.checkpoint)),
    ...(course.quizzes ?? []).flatMap(quiz => quiz.items)].filter(item => item.kind === 'short')
}

test('every typed Python, C++ and C question says something about a wrong answer', () => {
  for (const id of ['python', 'cpp', 'c']) {
    for (const item of typed(id)) {
      const entries = { ...answerFeedback[id][contentKey(item)], ...item.mistakes }
      assert.ok(Object.keys(entries).length, `${contentKey(item)} has no feedback for a wrong answer`)
    }
  }
})

test('feedback entries name a current question and an answer a learner can actually be marked wrong for', () => {
  for (const [id, entries] of Object.entries(answerFeedback)) {
    const items = new Map(typed(id).map(item => [contentKey(item), item]))
    for (const [key, slips] of Object.entries(entries)) {
      const item = items.get(key)
      assert.ok(item, `${key} is not a current ${id} question`)
      for (const answer of Object.keys(slips)) {
        assert.equal(normalizeAnswer(answer, item.format), answer, `${key}: "${answer}" can never be looked up`)
        assert.ok(!item.accepted.includes(answer), `${key}: "${answer}" is a correct answer`)
      }
    }
  }
})

test('a wrong answer is explained, a format slip is named, and grading does not change', async () => {
  const scan = typed('python').find(item => item.id === 'cp-py-search-scan')
  assert.match((await evaluateItem(scan, ' 04 ', null)).detail, /first match/)
  assert.deepEqual(await evaluateItem(scan, '3', null), { ok: true, detail: undefined })
  assert.equal((await evaluateItem(scan, '99', null)).detail, undefined)
  const text = typed('python').find(item => item.id === 'cp-text-normalize')
  const quoted = await evaluateItem(text, "'green tea'", null)
  assert.equal(quoted.ok, false)
  assert.match(quoted.detail, /written differs/)
  assert.equal(wrongAnswerDetail(scan, '-3'), undefined)
})
