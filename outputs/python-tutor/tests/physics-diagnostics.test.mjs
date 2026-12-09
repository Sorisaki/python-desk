import assert from 'node:assert/strict'
import test from 'node:test'
import { physicsCheckTags, physicsDiagnostics, physicsMisconceptions } from '../public/misconceptions-physics.mjs'
import { physicsBook, physicsTrack } from '../public/physics-course.mjs'
import { DIAGNOSTIC_KEY, createPhysicsDiagnostics, diagnosticFeedback, diagnosticStage, firstPre } from '../public/physics-diagnostic-ui.mjs'

const parts = new Set(physicsBook.chapters.flatMap(chapter => chapter.parts.map(part => part.id)))
const order = physicsBook.chapters.flatMap(chapter => chapter.parts.map(part => part.id))
const items = Object.values(physicsDiagnostics).flat()

test('every Physics chapter opens and closes with a three-item misconception diagnostic', () => {
  assert.deepEqual(Object.keys(physicsDiagnostics), physicsBook.chapters.map(chapter => chapter.id))
  for (const chapter of physicsBook.chapters) {
    assert.equal(physicsDiagnostics[chapter.id].length, 3, chapter.id)
    assert.equal(diagnosticStage(chapter, chapter.parts[0]), 'pre')
    assert.equal(diagnosticStage(chapter, chapter.parts.at(-1)), 'post')
    for (const part of chapter.parts.slice(1, -1)) assert.equal(diagnosticStage(chapter, part), undefined)
  }
  const ids = items.map(item => item.id)
  assert.equal(new Set(ids).size, ids.length, 'diagnostic IDs are unique')
  const taken = new Set([...physicsTrack.bank.map(task => task.id), ...physicsTrack.course.quizzes.flatMap(quiz => quiz.items.map(item => item.id))])
  for (const id of ids) assert.ok(!taken.has(id), id + ' collides with existing evidence identity')
})

test('every distractor names a catalogued misconception and every key is untagged', () => {
  for (const item of items) {
    assert.ok(physicsMisconceptions[item.misconception], item.id)
    for (const stage of ['pre', 'post']) {
      const question = item[stage]
      assert.equal(question.choices.length, 3, item.id + ' ' + stage)
      assert.ok(Number.isInteger(question.correct) && question.correct >= 0 && question.correct < 3)
      assert.equal(new Set(question.choices).size, 3)
      assert.ok(question.why.length > 40)
      const wrong = [0, 1, 2].filter(i => i !== question.correct)
      assert.deepEqual(Object.keys(question.misconceptions).map(Number).sort(), wrong, item.id + ' ' + stage + ' tags exactly the wrong options')
      for (const tag of Object.values(question.misconceptions)) assert.ok(physicsMisconceptions[tag], tag)
      assert.notEqual(item.pre.prompt, item.post.prompt)
    }
    // The recheck compares pre and post answers, so both must probe the item's own misconception.
    for (const stage of ['pre', 'post'])
      assert.ok(Object.values(item[stage].misconceptions).includes(item.misconception), item.id + ' ' + stage + ' probes its own misconception')
  }
  const checks = [...physicsTrack.course.quizzes.flatMap(form => form.items), ...physicsTrack.course.chapters.flatMap(chapter => chapter.blocks.map(block => block.checkpoint))]
  for (const [id, tags] of Object.entries(physicsCheckTags)) {
    const quiz = checks.find(entry => entry.id === id)
    assert.ok(quiz, id)
    assert.deepEqual(quiz.misconceptions, tags)
    for (const [index, tag] of Object.entries(tags)) {
      assert.notEqual(Number(index), quiz.correct)
      assert.ok(physicsMisconceptions[tag])
    }
  }
})

test('the catalog follows the shared tutor shape and every repair lesson precedes or matches its chapter', () => {
  const used = new Set([...items.flatMap(item => [...Object.values(item.pre.misconceptions), ...Object.values(item.post.misconceptions)]),
    ...Object.values(physicsCheckTags).flatMap(Object.values), ...physicsTrack.bank.flatMap(task => Object.values(task.misconceptions ?? {}))])
  for (const [id, entry] of Object.entries(physicsMisconceptions)) {
    assert.match(id, /^phys\.[a-z0-9]+(-[a-z0-9]+)*$/)
    for (const field of ['belief', 'appeal', 'breaker', 'model']) assert.ok(entry[field]?.length > 20, id + ' ' + field)
    assert.ok(parts.has(entry.confront), id + ' confront')
    for (const prereq of entry.prereq) {
      assert.ok(parts.has(prereq), id + ' prereq ' + prereq)
      assert.ok(order.indexOf(prereq) < order.indexOf(entry.confront), id + ' prereq comes before the repair')
    }
    assert.ok(entry.sources.length && entry.sources.every(source => /^[a-z0-9.-]+$/.test(source)))
    assert.ok(used.has(id), id + ' is probed by at least one tagged option or answer')
  }
})

test('feedback separates confident errors from guesses and compares the recheck with the first answer', () => {
  const item = physicsDiagnostics['physics-forces'][0]
  const certain = diagnosticFeedback(item, 'pre', { choice: 0, sure: 'certain' })
  assert.equal(certain.right, false)
  assert.match(certain.verdict, /certain/)
  assert.equal(certain.misconception.id, 'phys.impetus')
  assert.match(diagnosticFeedback(item, 'pre', { choice: 2, sure: 'guess' }).verdict, /gap/)
  const lucky = diagnosticFeedback(item, 'pre', { choice: 1, sure: 'guess' })
  assert.equal(lucky.right, true)
  assert.equal(lucky.misconception, undefined)
  assert.match(lucky.verdict, /recheck/)
  assert.match(diagnosticFeedback(item, 'post', { choice: 1, sure: 'certain' }, { right: false }).change, /got it now/)
  assert.match(diagnosticFeedback(item, 'post', { choice: 0, sure: 'certain' }, { right: true }).change, /tied to the first context/)
})

test('answers persist under one key and a retry keeps the earlier attempt', () => {
  const store = new Map()
  const storage = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }
  const ui = createPhysicsDiagnostics({ escape: value => String(value), storage, lessonURL: (c, p) => '/physics#learn/' + c + '@1/' + p })
  const chapter = physicsBook.chapters[0]
  assert.match(ui.markup(chapter, 'pre'), /Check my answers/)
  const saved = Object.fromEntries(physicsDiagnostics[chapter.id].map(item => [item.id, { pre: { choice: item.pre.correct, sure: 'fairly', at: 'x' } }]))
  storage.setItem(DIAGNOSTIC_KEY, JSON.stringify(saved))
  const pre = ui.markup(chapter, 'pre')
  assert.match(pre, /3 of 3 matched/)
  assert.match(pre, /Answer again/)
  assert.doesNotMatch(ui.markup(chapter, 'post'), /nothing to compare/)
  assert.ok(DIAGNOSTIC_KEY.startsWith('python-desk.physics.v1.'), 'the Physics reset clears diagnostic answers')
  store.set(DIAGNOSTIC_KEY, '{broken')
  assert.deepEqual(ui.exportData(), {})
  assert.match(ui.markup(chapter, 'post'), /nothing to compare/)
})

test('a retried opening check never replaces the baseline the post-check compares with', () => {
  const item = Object.values(physicsDiagnostics)[0][0]
  const wrong = item.pre.correct === 0 ? 1 : 0
  const record = {
    history: [{ stage: 'pre', choice: wrong, sure: 'sure', at: 't0' }],
    pre: { choice: item.pre.correct, sure: 'sure', at: 't2' },
    post: { choice: item.post.correct, sure: 'sure', at: 't1' }
  }
  const before = firstPre(record)
  assert.equal(before.choice, wrong)
  const result = diagnosticFeedback(item, 'post', record.post, { right: before.choice === item.pre.correct })
  assert.match(result.change, /missed this before the chapter and got it now/)
  assert.equal(firstPre({ pre: record.pre }).choice, item.pre.correct)
})

test('extra quiz items each offer a catalogued belief through one option, in a block of their chapter, with feedback for every wrong option', async () => {
  const { physicsQuizExtras } = await import('../public/physics-quiz-extra.mjs')
  const ids = new Set()
  for (const [chapterId, items] of Object.entries(physicsQuizExtras)) {
    const chapter = physicsTrack.course.chapters.find(entry => entry.id === chapterId)
    assert.ok(chapter, chapterId)
    const quiz = physicsTrack.course.quizzes.find(form => form.unit === chapterId + '-unit')
    for (const item of items) {
      assert.ok(!ids.has(item.id), item.id + ' is unique'); ids.add(item.id)
      assert.ok(quiz.items.some(entry => entry.id === item.id), item.id + ' is in its unit ideas check')
      assert.ok(chapter.blocks.some(block => block.id === item.objective), item.id + ' objective')
      assert.equal(item.options.length, 3)
      assert.ok(item.explanation.length > 60, item.id)
      for (let i = 0; i < 3; i++) if (i !== item.correct) assert.ok(item.mistakes[i]?.length > 20, item.id + ' mistake ' + i)
      const tags = Object.entries(item.misconceptions)
      assert.ok(tags.length > 0, item.id)
      for (const [option, id] of tags) {
        assert.ok(physicsMisconceptions[id], id)
        assert.notEqual(Number(option), item.correct, item.id + ' tags a wrong option')
      }
      assert.equal(new Set(tags.map(([, id]) => id)).size, tags.length, item.id + ' offers each belief through one option')
    }
  }
})

test('the keyed answer of the extra quiz items is spread over every slot, not always first', async () => {
  const { physicsQuizExtras } = await import('../public/physics-quiz-extra.mjs')
  const counts = [0, 0, 0]
  for (const item of Object.values(physicsQuizExtras).flat()) counts[item.correct]++
  assert.ok(counts.every(n => n >= 10), 'each slot holds at least 10 correct answers: ' + counts)
})
