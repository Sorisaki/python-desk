// One read-only learner-evidence stream for every course.
// Mastery and exams (mastery.mjs), spaced review (review-model.mjs) and the diagnosing tutor all read
// this stream, so they cannot disagree about what the learner has shown. It stores nothing: it only
// reshapes the logs the app already keeps (Practice events, Learn checkpoints and quiz results).
//
// Record shape:
//   id        stable id of the source record (Practice event id, checkpoint id, quiz result id + '/' + item id)
//   order     position in the source log, so replay is deterministic when timestamps tie
//   course    track id: python | cpp | c | math | physics
//   source    practice | exam | checkpoint | quiz | review
//   activity  Practice task kind (independent, delayed, transfer, ...) or the Learn item kind (choice, short, code, explain)
//   strength  independent | guided | retry | quiz | checkpoint | review
//             'retry' also marks a checkpoint or quiz answer given again within a day of its counted answer
//             for the same item (the answer was on screen); 'first' is not changed by it.
//   item      stable item key: exercise@version@variant for Practice, contentKey (id@version) for Learn items
//   objective lesson block id the item practises
//   skill     course skill id (the chapter id for Learn items)
//   at        epoch milliseconds
//   ok        true | false, or null for self-reviewed explanations
//   first     true only for the learner's first graded answer on that item
//   response  raw answer where one is kept (choice index or trimmed, lower-cased text); null for code
//   category  the grader's error category, untouched
//   session   Practice session id (exam papers use 'exam:<paper id>')
import { contentKey } from './course.mjs'
import { keyOfEvent } from './model.mjs'
import { DAY } from './fsrs.mjs'

export const EXAM_SESSION = 'exam:'
export const isExamSession = session => typeof session === 'string' && session.startsWith(EXAM_SESSION)

const millis = value => typeof value === 'number' ? value : Date.parse(value)
const normalised = answer => typeof answer === 'string' ? answer.trim().toLowerCase() : answer ?? null

// Objective -> skill, from the bank first and then from the chapter that holds the lesson block.
export function skillIndex(track) {
  const index = new Map()
  for (const chapter of track.course?.chapters ?? []) {
    for (const block of chapter.blocks ?? []) index.set(block.id, chapter.id)
  }
  for (const task of track.bank ?? []) if (task.objective) index.set(task.objective, task.skill)
  return index
}

export function practiceEvidence(events, { course, track } = {}) {
  const tasks = new Map((track?.bank ?? []).map(task => [keyOfEvent({ exercise: task.id, version: task.version, variant: task.variant }), task]))
  // A grade of an older version of a task still practised the same lesson, so fall back to the task id.
  const byId = new Map()
  for (const task of track?.bank ?? []) if (task.objective && !byId.has(task.id)) byId.set(task.id, task)
  return events.filter(event => event.type === 'grade').map((event, index) => {
    const item = keyOfEvent(event)
    const task = tasks.get(item) ?? byId.get(event.exercise)
    return {
      id: event.id, order: event.order ?? index + 1, course,
      source: isExamSession(event.session) ? 'exam' : 'practice',
      activity: event.activity, strength: event.evidence,
      item, objective: task?.objective ?? null, skill: event.skill,
      at: millis(event.at), ok: event.outcome === 'pass', first: event.evidence === 'independent',
      response: null, category: event.category ?? null, session: event.session ?? null
    }
  })
}

export function checkpointEvidence(checkpoints, { course, skills = new Map() } = {}) {
  const seen = new Set()
  return checkpoints.map((event, index) => ({ event, index }))
    .filter(({ event }) => event.action === 'response' && event.grade && !event.grade.infrastructure)
    .map(({ event, index }) => {
      const first = !seen.has(event.item)
      seen.add(event.item)
      const ok = typeof event.grade.ok === 'boolean' ? event.grade.ok : null
      return {
        id: event.id, order: index + 1, course, source: 'checkpoint', activity: event.kind ?? null,
        strength: 'checkpoint', item: event.item, objective: event.objective ?? null,
        skill: skills.get(event.objective) ?? null, at: millis(event.at), ok, first,
        response: typeof event.answer === 'string' ? normalised(event.answer) : null,
        category: event.grade.category ?? null, session: null
      }
    })
}

export function quizEvidence(results, { course, track, skills = new Map() } = {}) {
  const quizzes = new Map((track?.course?.quizzes ?? []).map(quiz => [contentKey(quiz), quiz]))
  return results.flatMap((result, index) => {
    const quiz = quizzes.get(contentKey({ id: result.quiz, version: result.version }))
    return (result.items ?? []).map(row => {
      const item = quiz?.items.find(entry => entry.id === row.id)
      const raw = result.answers?.[row.id]
      return {
        id: result.id + '/' + row.id, order: index + 1, course, source: 'quiz', activity: item?.kind ?? null,
        strength: 'quiz', item: contentKey(row), objective: row.objective ?? null,
        skill: skills.get(row.objective) ?? quiz?.chapter ?? null, at: millis(result.at),
        ok: typeof row.ok === 'boolean' ? row.ok : null, first: result.kind === 'first',
        response: item?.kind === 'code' ? null : normalised(raw), category: row.category ?? null, session: null
      }
    })
  })
}

// Review answers (public/review-session.mjs, key `<prefix>learn.reviews`): memory evidence only. Fields:
// id, at, item, objective, kind, answer, ok.
export function reviewEvidence(reviews, { course, skills = new Map() } = {}) {
  return reviews.map((entry, index) => ({
    id: entry.id, order: index + 1, course, source: 'review', activity: entry.kind ?? null,
    strength: 'review', item: entry.item, objective: entry.objective ?? null,
    skill: skills.get(entry.objective) ?? null, at: millis(entry.at),
    ok: typeof entry.ok === 'boolean' ? entry.ok : null, first: false,
    response: typeof entry.answer === 'string' ? normalised(entry.answer) : null,
    category: null, session: null
  }))
}

// A checkpoint or quiz question answered again within a day of its counted answer (a retry after seeing the
// feedback, or a quiz retaken at once) was answered with the answer on screen, so it is 'retry', not recall.
// A review is only offered when the schedule says it is due, so a review answer always counts. Self-reviewed
// rows (ok null) never count and never start the window. Pure: returns new rows, oldest first in, same order out.
export function markRetries(rows) {
  const counted = new Map()
  return rows.map(row => {
    if (row.ok === null || !['checkpoint', 'quiz', 'review'].includes(row.source)) return row
    const previous = counted.get(row.item)
    if (row.source !== 'review' && previous !== undefined && row.at - previous < DAY) return { ...row, strength: 'retry' }
    counted.set(row.item, row.at)
    return row
  })
}

const sourceRank = { checkpoint: 0, quiz: 1, practice: 2, exam: 2, review: 3 }
export const byTime = (a, b) => a.at - b.at || sourceRank[a.source] - sourceRank[b.source] || a.order - b.order

// The whole stream for one course, oldest first.
export function evidenceFor({ course, track, events = [], checkpoints = [], quizResults = [], reviews = [] }) {
  const skills = skillIndex(track ?? {})
  return markRetries([
    ...practiceEvidence(events, { course, track }),
    ...checkpointEvidence(checkpoints, { course, skills }),
    ...quizEvidence(quizResults, { course, track, skills }),
    ...reviewEvidence(reviews, { course, skills })
  ].filter(row => Number.isFinite(row.at)).sort(byTime))
}

// Storage prefixes the app already uses, so a caller with localStorage can load any course.
export const coursePrefix = course => course === 'python' ? 'python-desk.v1.' : 'python-desk.' + course + '.v1.'

// `prefix` overrides the course's own prefix for courses that share one store (the Maths strands).
// A damaged or missing log reads as empty, so one bad key cannot hide the rest of the learner's evidence.
export function loadEvidence(storage, course, track, prefix = coursePrefix(course)) {
  const read = suffix => {
    try {
      const value = JSON.parse(storage.getItem(prefix + suffix) ?? 'null')
      return Array.isArray(value) ? value : []
    } catch {
      return []
    }
  }
  return evidenceFor({
    course, track, events: read('events'), checkpoints: read('learn.checkpoints'),
    quizResults: read('learn.results'), reviews: read('learn.reviews')
  })
}
