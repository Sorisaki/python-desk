// The Review session: re-ask a lesson's own checkpoint and quiz questions when its spaced-review schedule
// (review-model.mjs) says the lesson is due. Answers are saved to one new append-only key,
// `<prefix>learn.reviews`. No other key is written, and Review answers are memory evidence only: they never
// count as independent Practice evidence or as a quiz score.
import { contentKey } from './course.mjs'
import { reviewState } from './review-model.mjs'

export const REVIEW_KEY = 'learn.reviews'
export const SESSION_SIZE = 10
// Item kinds a Review session can grade on the spot without the runner or self-assessment. A lesson whose
// only items are code or explanations is reviewed through a fresh Practice check instead.
export const REVIEWABLE = new Set(['choice', 'short'])

export function createReviewLog(storage, prefix, { now = () => new Date(), uuid = () => crypto.randomUUID() } = {}) {
  const key = prefix + REVIEW_KEY
  const entries = () => {
    try {
      const value = JSON.parse(storage.getItem(key) ?? '[]')
      return Array.isArray(value) ? value : []
    } catch {
      return []
    }
  }
  function add(item, answer, grade) {
    const entry = {
      id: uuid(), at: now().toISOString(), item: contentKey(item), objective: item.objective,
      kind: item.kind, answer, ok: grade.ok
    }
    storage.setItem(key, JSON.stringify([...entries(), entry]))
    return entry
  }
  return { key, entries, add }
}

// The learner's evidence for one course comes from the shared stream (evidence.mjs: evidenceFor / loadEvidence),
// which this module no longer reshapes itself. Review answers join it as source 'review' and always count,
// because a review is only offered when the schedule asks for it. A checkpoint or quiz question answered again
// within a day of its counted answer is marked 'retry' there, and the schedule skips retries and guided grades.

// Every reviewable question for each lesson objective in a course. Questions only Review asks
// (course.reviewItems) alternate with the ones the learner has already met: the first of them, then the
// checkpoint and quiz items, then the rest.
export function reviewPool(course) {
  const pool = new Map()
  const add = item => {
    if (!item?.objective || !REVIEWABLE.has(item.kind)) return
    if (!pool.has(item.objective)) pool.set(item.objective, [])
    if (!pool.get(item.objective).some(other => contentKey(other) === contentKey(item))) pool.get(item.objective).push(item)
  }
  const fresh = course.reviewItems ?? []
  for (const item of fresh) if (!pool.has(item.objective)) add(item)
  for (const chapter of course.chapters) for (const block of chapter.blocks) add(block.checkpoint)
  for (const quiz of course.quizzes ?? []) for (const item of quiz.items) add(item)
  for (const item of fresh) add(item)
  return pool
}

// The question to ask for one objective: the one asked longest ago (never asked first), so repeated reviews
// rotate through the lesson's questions instead of repeating one.
export function pickItem(items, reviews = []) {
  const lastAsked = new Map()
  for (const entry of reviews) lastAsked.set(entry.item, Math.max(lastAsked.get(entry.item) ?? 0, Date.parse(entry.at)))
  return [...items].sort((a, b) => (lastAsked.get(contentKey(a)) ?? 0) - (lastAsked.get(contentKey(b)) ?? 0))[0]
}

// Where a course's review stands: the due lessons that have a question to ask, most faded first, and the
// next due date among the rest.
export function reviewPlan({ course, evidence, reviews = [], now = Date.now(), limit = SESSION_SIZE }) {
  const pool = reviewPool(course)
  const states = reviewState(evidence, now)
  const inCourse = [...states.values()].filter(state => pool.has(state.objective))
  const due = inCourse.filter(state => state.due <= Number(now))
    .sort((a, b) => a.retrievability - b.retrievability || a.due - b.due)
  const next = inCourse.filter(state => state.due > Number(now)).sort((a, b) => a.due - b.due)[0]
  return {
    states,
    due: due.length,
    queue: due.slice(0, limit).map(state => ({ state, item: pickItem(pool.get(state.objective), reviews) })),
    next: next ? { objective: next.objective, due: next.due } : null
  }
}

// A stable shuffle of a choice item's options, so a remembered position does not pass for recall. It returns
// display order as original option indexes; answers are always saved as the original index.
export function optionOrder(item, seed = '') {
  const order = item.options.map((_, index) => index)
  let hash = 2166136261
  for (const character of contentKey(item) + '|' + seed) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0
  for (let index = order.length - 1; index > 0; index -= 1) {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507) >>> 0
    const swap = hash % (index + 1);
    [order[index], order[swap]] = [order[swap], order[index]]
  }
  return order
}
