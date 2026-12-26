import { gradeAnswer, isNumberAnswer, normalizeAnswer } from './bank.mjs'
import { answerFeedback } from './answer-feedback.mjs'
import { isGradeResult } from './model.mjs'
import { contentKey } from './course.mjs'

export function createLearnStore(storage, prefix, { now = () => new Date(), uuid = () => crypto.randomUUID() } = {}) {
  const base = prefix + 'learn.'
  const quizDraftBase = base + 'quiz-draft.'
  const checkpointDraftBase = base + 'checkpoint-draft.'
  const get = (suffix, fallback) => JSON.parse(storage.getItem(base + suffix) ?? 'null') ?? fallback
  const put = (suffix, value) => storage.setItem(base + suffix, JSON.stringify(value))
  const results = () => get('results', [])
  const progress = () => get('position', { last: null, chapters: {} })
  const checkpoints = () => get('checkpoints', [])
  const quizDraft = quiz => {
    const draft = get('quiz-draft.' + contentKey(quiz), null)
    return draft && !results().some(result => result.id === draft.id) ? draft : null
  }
  const checkpointDraft = item => get('checkpoint-draft.' + contentKey(item), null)
  const checkpointActivity = item => checkpoints().filter(event => event.item === contentKey(item))
  const quizResults = quiz => results().filter(result => result.quiz === quiz.id)
  const record = event => ({ ...event, at: now().toISOString() })

  function visit(chapter, block) {
    const state = progress()
    const chapterKey = contentKey(chapter)
    if (state.last === chapterKey && state.chapters[chapterKey] === block.id) return
    put('position', { last: chapterKey, chapters: { ...state.chapters, [chapterKey]: block.id } })
  }

  function checkpoint(item, action, grade) {
    const event = record({
      id: uuid(), item: contentKey(item), objective: item.objective, action,
      answer: action === 'skip' ? null : checkpointDraft(item), grade
    })
    put('checkpoints', [...checkpoints(), event])
    return event
  }

  function start(quiz) {
    const existing = quizDraft(quiz)
    if (existing) return existing
    const draft = { id: uuid(), quiz: quiz.id, version: quiz.version, position: 0, answers: {}, outputs: {}, openedAt: now().toISOString() }
    put('quiz-draft.' + contentKey(quiz), draft)
    return draft
  }

  function save(quiz, id, updates) {
    const draft = quizDraft(quiz)
    if (draft?.id !== id) return null
    const next = { ...draft, ...updates, updatedAt: now().toISOString() }
    put('quiz-draft.' + contentKey(quiz), next)
    return next
  }

  function resumableQuiz(quizzes) {
    return quizzes.map(quiz => ({ quiz, draft: quizDraft(quiz) }))
      .filter(({ quiz, draft }) => draft && (draft.paused || draft.position > 0 ||
        quiz.items.some(item => hasAnswer(item, draft.answers[item.id]))))
      .sort((a, b) => (b.draft.updatedAt ?? b.draft.openedAt).localeCompare(a.draft.updatedAt ?? a.draft.openedAt))[0]
  }

  function complete(quiz, draft, graded) {
    const history = results()
    const duplicate = history.find(result => result.id === draft.id)
    if (duplicate) return duplicate
    if (graded.infrastructure || graded.items?.length !== quiz.items.length ||
      quiz.items.some((item, index) => {
        const row = graded.items[index]
        return row?.id !== item.id || row.version !== item.version || row.objective !== item.objective || typeof row.ok !== 'boolean'
      })) return null
    const live = quizDraft(quiz)
    if (live?.id !== draft.id || quiz.items.some(item => live.answers[item.id] !== draft.answers[item.id])) return null
    const result = record({
      id: draft.id, quiz: quiz.id, version: quiz.version, answers: draft.answers,
      kind: history.some(result => result.quiz === quiz.id) ? 'practice' : 'first',
      items: graded.items, score: graded.items.filter(item => item.ok).length, total: quiz.items.length
    })
    put('results', [...history, result])
    storage.removeItem(quizDraftBase + contentKey(quiz))
    return result
  }

  function readSet(prefix) {
    return Object.fromEntries(Array.from({ length: storage.length }, (_, index) => storage.key(index))
      .filter(key => key?.startsWith(prefix)).map(key => [key.slice(prefix.length), JSON.parse(storage.getItem(key))]))
  }

  return {
    visit, checkpoint, progress, checkpoints, checkpointActivity, checkpointDraft, quizDraft, quizResults, results, start, save, complete, resumableQuiz,
    saveCheckpoint: (item, value) => put('checkpoint-draft.' + contentKey(item), value),
    exportData: () => {
      const completed = results()
      const quizDrafts = Object.fromEntries(Object.entries(readSet(quizDraftBase))
        .filter(([, draft]) => !completed.some(result => result.id === draft.id)))
      return { progress: progress(), checkpoints: checkpoints(), quizResults: completed, checkpointDrafts: readSet(checkpointDraftBase), quizDrafts }
    }
  }
}

export const initialAnswer = item => item.kind === 'code' ? item.starter : ''
export function hasAnswer(item, answer) {
  if (typeof answer !== 'string' || !answer.trim()) return false
  if (item.kind === 'choice') return /^(0|[1-9]\d*)$/.test(answer) && Number(answer) < item.options.length
  if (item.format === 'number') return isNumberAnswer(answer)
  return item.kind !== 'code' || answer.trim() !== item.starter.trim()
}

const slips = new Map(Object.values(answerFeedback).flatMap(items => Object.entries(items)))

// The same value written differently: quotes, brackets, commas or a full stop around what print would show.
const bare = value => value.replace(/["'`]/g, '').replace(/[,;()[\]{}]/g, ' ').replace(/\s+/g, ' ').replace(/\.$/, '').trim()

// What to say about one wrong typed answer: the slip it points to, or that only its format differs.
export function wrongAnswerDetail(item, answer) {
  const given = normalizeAnswer(answer, item.format)
  const known = item.mistakes?.[given] ?? slips.get(contentKey(item))?.[given]
  if (known) return known
  if (item.accepted?.some(accepted => bare(accepted) === bare(given))) {
    return 'The value is right, but the way it is written differs. Type it as the question asks: no added quotes, brackets or punctuation, and a space between separate printed values.'
  }
}

export async function evaluateItem(item, answer, execute) {
  if (item.kind === 'explain') return { ok: null, selfReview: true }
  if (item.kind === 'choice') {
    return { ok: Number(answer) === item.correct, detail: item.mistakes?.[answer] }
  }
  if (item.kind === 'short') {
    const result = gradeAnswer(item, answer)
    const { ok } = result.results[0]
    return { ok, detail: ok ? item.mistakes?.[normalizeAnswer(answer, item.format)] : wrongAnswerDetail(item, answer) }
  }
  const report = await execute(answer, item.tests, item.execution)
  if (report.infrastructure) return { infrastructure: report.infrastructure }
  if (report.error) return { ok: false, detail: report.error }
  if (!isGradeResult(report) || report.results.length !== item.tests.length) {
    return { infrastructure: 'The runner returned an incomplete grade. Try again.' }
  }
  const miss = report.results.find(row => !row.ok)
  return { ok: !miss, detail: miss?.error ?? (miss ? 'Case to revisit · ' + miss.label : undefined) }
}

export async function evaluateQuiz(quiz, draft, execute, cancelled = () => false) {
  const items = []
  for (const item of quiz.items) {
    if (cancelled()) return { infrastructure: 'Grading stopped.' }
    if (!hasAnswer(item, draft.answers[item.id])) return { infrastructure: 'Answer each question before submitting.' }
    const grade = await evaluateItem(item, draft.answers[item.id], execute)
    if (grade.infrastructure) return { infrastructure: grade.infrastructure, item: item.id }
    items.push({ id: item.id, version: item.version, objective: item.objective, ...grade })
  }
  return cancelled() ? { infrastructure: 'Grading stopped.' } : { items }
}

export function objectiveEvidence(items) {
  const counts = new Map()
  for (const { objective, ok } of items) {
    const row = counts.get(objective) ?? { objective, correct: 0, total: 0 }
    row.total += 1
    if (ok) row.correct += 1
    counts.set(objective, row)
  }
  return [...counts.values()]
}

