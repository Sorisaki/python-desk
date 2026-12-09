// The Review session: re-ask a lesson's own checkpoint and quiz questions when its spaced-review schedule
// (review-model.mjs) says the lesson is due. Answers are saved to one new append-only key,
// `<prefix>learn.reviews`. No other key is written, and Review answers are memory evidence only: they never
// count as independent Practice evidence or as a quiz score.
import { contentKey } from './course.mjs'
import { DAY } from './fsrs.mjs'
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

// One course's records in the shared evidence shape ({ objective, at, ok, source, strength, id, order }).
// Practice grades take their objective from the task; guided and retry grades are kept but marked, so the
// scheduler can skip them. A checkpoint or quiz question answered again within a day of its counted answer
// (a retry after seeing the feedback, or a quiz retaken at once) is marked 'retry' too: the answer was on
// screen. Review answers always count, because a review is only offered when the schedule says it is due.
export function courseEvidence({ bank = [], checkpoints = [], results = [], events = [], reviews = [] }) {
  const objectives = new Map(bank.filter(task => task.objective).map(task => [task.id, task.objective]))
  const asked = []
  checkpoints.forEach((event, order) => {
    if (event.action !== 'response' || typeof event.grade?.ok !== 'boolean' || event.grade.selfReview) return
    asked.push({ key: event.item, id: event.id, objective: event.objective, at: event.at, ok: event.grade.ok, source: 'checkpoint', order })
  })
  results.forEach((result, order) => {
    for (const item of result.items ?? []) {
      if (typeof item.ok !== 'boolean') continue
      asked.push({ key: contentKey(item), id: result.id + ':' + item.id, objective: item.objective, at: result.at, ok: item.ok, source: 'quiz', order })
    }
  })
  reviews.forEach((entry, order) => {
    if (typeof entry.ok !== 'boolean') return
    asked.push({ key: entry.item, id: entry.id, objective: entry.objective, at: entry.at, ok: entry.ok, source: 'review', order })
  })
  const counted = new Map()
  const out = asked.map(record => ({ record, time: Date.parse(record.at) }))
    .sort((a, b) => a.time - b.time || a.record.order - b.record.order)
    .map(({ record: { key, ...record }, time }) => {
      const previous = counted.get(key)
      // A review is only offered when the schedule asks for it, so it always counts.
      if (record.source !== 'review' && previous !== undefined && time - previous < DAY) return { ...record, strength: 'retry' }
      counted.set(key, time)
      return { ...record, strength: record.source }
    })
  events.forEach((event, order) => {
    if (event.type !== 'grade' || !objectives.has(event.exercise)) return
    out.push({
      id: event.id, objective: objectives.get(event.exercise), at: event.at, ok: event.outcome === 'pass', source: 'practice',
      strength: event.evidence === 'independent' ? 'independent' : event.evidence, order: event.order ?? order
    })
  })
  return out
}

// One course's evidence read straight from storage, for pages that are not the course's own app.
export function storedEvidence(storage, prefix, bank = []) {
  const read = suffix => {
    try {
      const value = JSON.parse(storage.getItem(prefix + suffix) ?? '[]')
      return Array.isArray(value) ? value : []
    } catch {
      return []
    }
  }
  return courseEvidence({ bank, checkpoints: read('learn.checkpoints'), results: read('learn.results'), events: read('events'), reviews: read(REVIEW_KEY) })
}

// Every reviewable question for each lesson objective in a course: its checkpoint, then its quiz items.
export function reviewPool(course) {
  const pool = new Map()
  const add = item => {
    if (!item?.objective || !REVIEWABLE.has(item.kind)) return
    if (!pool.has(item.objective)) pool.set(item.objective, [])
    if (!pool.get(item.objective).some(other => contentKey(other) === contentKey(item))) pool.get(item.objective).push(item)
  }
  for (const chapter of course.chapters) for (const block of chapter.blocks) add(block.checkpoint)
  for (const quiz of course.quizzes ?? []) for (const item of quiz.items) add(item)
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
