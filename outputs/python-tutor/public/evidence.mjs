// One read-only learner-evidence stream for every course.
// Mastery and exams (mastery.mjs), spaced review (review-model.mjs) and the diagnosing tutor all read
// this stream, so they cannot disagree about what the learner has shown. It stores nothing: it only
// reshapes the logs the app already keeps (Practice events, Learn checkpoints and quiz results).
//
// Record shape:
//   id        stable id of the source record (Practice event id, checkpoint id, quiz result id + '/' + item id)
//   order     position in the source log, so replay is deterministic when timestamps tie
//   course    track id: python | cpp | c | math | physics
//   source    practice | exam | checkpoint | quiz | diagnostic
//   activity  Practice task kind (independent, delayed, transfer, ...) or the Learn item kind (choice, short, code, explain)
//   strength  independent | guided | retry | quiz | checkpoint | diagnostic
//   item      stable item key: exercise@version@variant for Practice, contentKey (id@version) for Learn items
//   objective lesson block id the item practises
//   skill     course skill id (the chapter id for Learn items)
//   at        epoch milliseconds
//   ok        true | false, or null for self-reviewed explanations
//   first     true only for the learner's first graded answer on that item
//   response  raw answer where one is kept (choice index or trimmed, lower-cased text); for a missed code task,
//             'call => value' from its first failing case; null otherwise
//   category  the grader's error category, untouched
//   session   Practice session id (exam papers use 'exam:<paper id>')
import { contentKey } from './course.mjs'
import { keyOfEvent } from './model.mjs'
import { physicsDiagnosticItems, diagnosticItemKey, STAGES } from './diagnostic-items.mjs'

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

// A missed code task keeps what its first failing case showed: the call and the value it gave back,
// as 'call => value' (lower-cased, like a short answer). Misconception tags for code mutants
// (misconceptions-python.mjs) match this text. A pass, or a miss with no case detail, keeps none.
export function wrongOutput(event) {
  const detail = event.feedback?.caseDetail
  if (event.outcome === 'pass' || typeof detail?.input !== 'string' || typeof detail?.actual !== 'string') return null
  return normalised(detail.input + ' => ' + detail.actual.split('\n')[0])
}

export function practiceEvidence(events, { course, track } = {}) {
  const tasks = new Map((track?.bank ?? []).map(task => [keyOfEvent({ exercise: task.id, version: task.version, variant: task.variant }), task]))
  return events.filter(event => event.type === 'grade').map((event, index) => {
    const item = keyOfEvent(event)
    const task = tasks.get(item)
    return {
      id: event.id, order: event.order ?? index + 1, course,
      source: isExamSession(event.session) ? 'exam' : 'practice',
      activity: event.activity, strength: event.evidence,
      item, objective: task?.objective ?? null, skill: event.skill,
      at: millis(event.at), ok: event.outcome === 'pass', first: event.evidence === 'independent',
      response: wrongOutput(event), category: event.category ?? null, session: event.session ?? null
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

// Physics chapter diagnostics (physics-diagnostic-ui.mjs) are saved apart from Learn checkpoints:
// { [diagnosticId]: { pre?: { choice, sure, at }, post?: {...}, history?: [{ stage, choice, sure, at }] } }.
// Each stage yields one row per answer kept. A retry moves the old answer into `history`, so the
// learner's first answer to that stage is the earliest of the current value and the history, and only
// that row is `first`. The rows are unscored for mastery (source 'diagnostic'); the tutor reads them.
export function diagnosticEvidence(saved, { course, items = [] } = {}) {
  const byKey = new Map(items.map(item => [contentKey(item), item]))
  const rows = []
  let order = 0
  for (const [diagId, entry] of Object.entries(saved ?? {})) {
    for (const stage of STAGES) {
      const item = byKey.get(diagnosticItemKey(diagId, stage))
      if (!item) continue
      const answers = [...(entry?.history ?? []).filter(answer => answer?.stage === stage), entry?.[stage]]
        .filter(answer => Number.isInteger(answer?.choice) && Number.isFinite(millis(answer.at)))
        .map(answer => ({ ...answer, at: millis(answer.at) }))
        .sort((a, b) => a.at - b.at)
      answers.forEach((answer, n) => rows.push({
        id: 'diagnostic:' + diagId + ':' + stage + ':' + n, order: ++order, course, source: 'diagnostic', activity: 'choice',
        strength: 'diagnostic', item: diagnosticItemKey(diagId, stage),
        objective: item.objective, skill: item.chapter, at: answer.at, ok: answer.choice === item.correct, first: n === 0,
        response: String(answer.choice), category: null, session: null
      }))
    }
  }
  return rows
}

const sourceRank = { diagnostic: 0, checkpoint: 0, quiz: 1, practice: 2, exam: 2 }
export const byTime = (a, b) => a.at - b.at || sourceRank[a.source] - sourceRank[b.source] || a.order - b.order

// The whole stream for one course, oldest first.
export function evidenceFor({ course, track, events = [], checkpoints = [], quizResults = [], diagnostics = {} }) {
  const skills = skillIndex(track ?? {})
  return [
    ...(course === 'physics' ? diagnosticEvidence(diagnostics, { course, items: physicsDiagnosticItems(track?.course) }) : []),
    ...practiceEvidence(events, { course, track }),
    ...checkpointEvidence(checkpoints, { course, skills }),
    ...quizEvidence(quizResults, { course, track, skills })
  ].filter(row => Number.isFinite(row.at)).sort(byTime)
}

// Storage prefixes the app already uses, so a caller with localStorage can load any course.
export const coursePrefix = course => course === 'python' ? 'python-desk.v1.' : 'python-desk.' + course + '.v1.'

// Where a course keeps its chapter diagnostics, or null when it has none.
export const diagnosticsKey = course => course === 'physics' ? coursePrefix(course) + 'diagnostics' : null

export function readDiagnostics(storage, course) {
  const key = diagnosticsKey(course)
  if (!key) return {}
  try { return JSON.parse(storage.getItem(key) ?? 'null') ?? {} } catch { return {} }
}

export function loadEvidence(storage, course, track) {
  const read = key => JSON.parse(storage.getItem(key) ?? 'null') ?? []
  const prefix = coursePrefix(course)
  return evidenceFor({
    course, track, events: read(prefix + 'events'),
    checkpoints: read(prefix + 'learn.checkpoints'), quizResults: read(prefix + 'learn.results'),
    diagnostics: readDiagnostics(storage, course)
  })
}
