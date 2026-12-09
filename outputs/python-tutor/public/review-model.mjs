// One spaced-review schedule for every course, per lesson objective (the lesson block id).
// It replays the shared evidence stream (public/evidence.mjs: Practice grades, Learn checkpoints, quiz
// results and Review answers) through FSRS. The state is derived on each call and never stored, so it can
// always be rebuilt from the learner's own records and nothing here can lose or rewrite history.
import { AGAIN, DAY, GOOD, daysUntil, rate, retrievability } from './fsrs.mjs'

// Recall the schedule aims to keep: a lesson is due when its predicted recall falls to this.
export const RETENTION = 0.9
// Below this predicted recall a practised star may start to rest in the constellation.
export const REST_BELOW = 0.8
// Strengths that are not a recall from memory: help was on screen, or the learner had seen the answer.
const NOT_RECALL = new Set(['guided', 'retry'])
// Chapter diagnostics are pre- and post-tests of a belief, not recall of a lesson: they never start or move a schedule.
const NOT_REVIEWED = new Set(['diagnostic'])

const ms = at => typeof at === 'number' ? at : Date.parse(at)

// The records that rate memory for an objective, oldest first. Only a graded, unassisted answer counts.
export function ratedEvidence(evidence, now = Date.now()) {
  const end = Number(now)
  return evidence
    .map((record, index) => ({ record, index, at: ms(record.at) }))
    .filter(({ record, at }) => record.objective && typeof record.ok === 'boolean' &&
      !NOT_RECALL.has(record.strength) && !NOT_REVIEWED.has(record.source) && Number.isFinite(at) && at <= end)
    .sort((a, b) => a.at - b.at || (a.record.order ?? a.index) - (b.record.order ?? b.index) || a.index - b.index)
    .map(({ record, at }) => ({ ...record, at }))
}

// One objective's memory state from its rated records (oldest first).
export function objectiveState(records, now = Date.now(), { retention = RETENTION } = {}) {
  let card = null
  let last = null
  let lapses = 0
  let lastOk = null
  for (const record of records) {
    lastOk = record.ok
    const rating = record.ok ? GOOD : AGAIN
    if (card && !record.ok) lapses += 1
    card = rate(card, rating, last === null ? 0 : (record.at - last) / DAY)
    last = record.at
  }
  if (!card) return { reviews: 0, lapses: 0, lastOk: null, stability: null, difficulty: null, last: null, due: null, restsFrom: null, retrievability: null }
  const days = (Number(now) - last) / DAY
  return {
    reviews: records.length, lapses, last, lastOk,
    stability: card.stability, difficulty: card.difficulty,
    retrievability: retrievability(days, card.stability),
    due: last + daysUntil(card.stability, retention) * DAY,
    restsFrom: last + daysUntil(card.stability, Math.min(retention, REST_BELOW)) * DAY
  }
}

// Every objective's state: Map(objective -> state). Pure: the same evidence and time give the same answer.
export function reviewState(evidence, now = Date.now(), options = {}) {
  const groups = new Map()
  for (const record of ratedEvidence(evidence, now)) {
    if (!groups.has(record.objective)) groups.set(record.objective, [])
    groups.get(record.objective).push(record)
  }
  const states = new Map()
  for (const [objective, records] of groups) states.set(objective, { objective, ...objectiveState(records, now, options) })
  return states
}

// Objectives due by `now`, most overdue first (lowest predicted recall), each once.
export function dueObjectives(states, now = Date.now()) {
  return [...states.values()].filter(state => state.due !== null && state.due <= Number(now))
    .sort((a, b) => a.retrievability - b.retrievability || a.due - b.due)
}
