// How bright each lesson star is in a course constellation.
// Brightness is earned and never taken away. A star only rests (dims a little) when it was practised and
// has not been recalled for a long time. The spaced-review schedule decides when: a star rests once its
// lesson's predicted recall falls below 80 percent, which comes later after every successful recall. Everything is
// derived from records the app already keeps: Learn checkpoint answers and Practice grade events.
// Nothing here writes to storage.

export const DAY = 864e5
// Days a practised star holds its full light, by how many times it has been recalled on a later day.
export const HOLDS = Object.freeze([14, 42, 120, 365])
// Days between passes for the later one to count as a recall, by how many recalls came before it.
export const GAPS = Object.freeze([1, 7, 21])
// Days a resting star takes to fade from full light to its floor, and the floor it never drops below.
export const FADE_DAYS = 30
export const FLOOR = 0.6
// At most this many resting stars are pointed out in one course at a time.
export const RESTING_SHOWN = 3

export const levels = Object.freeze(['open', 'tried', 'verified', 'practised', 'recalled'])
export const levelName = Object.freeze({
  open: 'Not started', tried: 'Tried', verified: 'Verified correct', practised: 'Practised', recalled: 'Recalled after a break'
})

const time = event => Date.parse(event.at)
const independentPass = event => event.type === 'grade' && event.evidence === 'independent' && event.outcome === 'pass'

// The Practice grade events that count for one lesson: independent passes on tasks whose objective is the lesson.
export function lessonPasses(events, taskIds, now = Date.now()) {
  return events.filter(event => taskIds.has(event.exercise) && independentPass(event) && time(event) <= Number(now))
    .sort((a, b) => time(a) - time(b))
}

// One star's state from its checkpoint record and its Practice passes. `restsFrom` is when the lesson's
// spaced-review schedule (review-model.mjs) predicts recall has fallen below 80 percent; without it the fixed
// HOLDS table applies.
export function starState({ tried = false, correct = false } = {}, passes = [], now = Date.now(), restsFrom = null) {
  if (!passes.length) return { level: correct ? 'verified' : tried ? 'tried' : 'open', glow: 1, resting: false, recalls: 0 }
  // A recall is a pass after a real gap. The gap needed grows with each recall, so a week of daily practice
  // counts once, not seven times.
  let recalls = 0
  let counted = time(passes[0])
  for (const event of passes.slice(1)) {
    if (time(event) - counted < GAPS[Math.min(recalls, GAPS.length - 1)] * DAY) continue
    recalls += 1
    counted = time(event)
  }
  const level = recalls ? 'recalled' : 'practised'
  const last = time(passes.at(-1))
  const restsOn = restsFrom ?? last + HOLDS[Math.min(recalls, HOLDS.length - 1)] * DAY
  const idle = (Number(now) - restsOn) / DAY
  const glow = idle <= 0 ? 1 : Math.max(FLOOR, 1 - (1 - FLOOR) * idle / FADE_DAYS)
  return { level, glow: Math.round(glow * 1000) / 1000, resting: glow < 1, recalls, last, restsOn }
}

// Map each lesson block id to the Practice task ids that teach it (task.objective is the block id).
export function tasksByLesson(bank = []) {
  const map = new Map()
  for (const task of bank) {
    if (!task.objective) continue
    if (!map.has(task.objective)) map.set(task.objective, new Set())
    map.get(task.objective).add(task.id)
  }
  return map
}

// Every star in a course, in course order, from the roadmap evidence rows. `fresh(task)` says whether a task
// can still give independent evidence. A star only rests while one of its tasks can: a review that could not
// count would brighten nothing, so a lesson with no fresh tasks left keeps its full light.
// `states` (review-model.mjs reviewState) times each star's rest by its lesson's review schedule.
export function courseStars(evidence, events = [], bank = [], now = Date.now(), fresh = () => true, states = null) {
  const byLesson = tasksByLesson(bank)
  const tasks = new Map(bank.map(task => [task.id, task]))
  return evidence.flatMap(row => row.chapters.flatMap(chapter => chapter.blocks.map(entry => {
    const ids = byLesson.get(entry.block.id) ?? new Set()
    const state = starState(entry, lessonPasses(events, ids, now), now, states?.get(entry.block.id)?.restsFrom ?? null)
    const refreshable = [...ids].some(id => fresh(tasks.get(id)))
    return { id: entry.block.id, title: entry.block.objective, unit: row.unit, chapter: chapter.chapter, block: entry.block,
      ...state, ...(state.resting && !refreshable ? { glow: 1, resting: false } : {}) }
  })))
}

// The few resting stars worth a gentle mention: the most faded first, then the longest resting.
export function restingToShow(stars, limit = RESTING_SHOWN) {
  return stars.filter(star => star.resting).sort((a, b) => a.glow - b.glow || a.restsOn - b.restsOn).slice(0, limit)
}

export function skySummary(stars) {
  const lit = stars.filter(star => !['open', 'tried'].includes(star.level)).length
  return { lit, total: stars.length, resting: stars.filter(star => star.resting).length }
}
