import { bank, skills, checkTypes, tasksFor, findTask, getRefresher, errorNames } from './bank.mjs'

export const DAY = 86400000
export const DEFAULTS = Object.freeze({ windowDays: 30, minComparable: 5, intervals: [1, 3, 7], missFactor: 0.5 })
const time = event => Date.parse(event.at)
const same = (event, task) => event.exercise === task.id && event.variant === task.variant
const ordered = events => [...events].sort((a, b) => time(a) - time(b) || (a.order ?? 0) - (b.order ?? 0))
const valid = event => event.type === 'grade'
const independent = event => valid(event) && event.evidence === 'independent'
const exposureTypes = new Set(['coached', 'hint', 'reveal', 'skip', 'related-example'])
export const keyOfEvent = event => [event.exercise, event.version, event.variant].join('@')

export function record(events, task, session, details, now = new Date()) {
  const attempt = events.filter(event => same(event, task) && valid(event)).length + 1
  const exposure = itemExposure(events, task)
  const event = {
    id: details.id ?? crypto.randomUUID(), at: new Date(now).toISOString(), order: events.length + 1,
    session, skill: task.skill, exercise: task.id, version: task.version, variant: task.variant,
    activity: task.kind, difficulty: task.difficulty, attempt,
    assistance: exposure.assistance, revealed: exposure.revealed, ...details
  }
  if (events.some(previous => previous.id === event.id)) return events
  return [...events, event]
}

export function itemExposure(events, task) {
  const history = events.filter(event => same(event, task))
  return {
    assistance: [...new Set(history.filter(event => exposureTypes.has(event.type)).map(event => event.type))],
    revealed: history.some(event => event.type === 'reveal'),
    grades: history.filter(valid)
  }
}

export function isFresh(events, task) {
  const { assistance, grades } = itemExposure(events, task)
  return checkTypes.has(task.kind) && assistance.length === 0 && grades.length === 0
}

export function isGradeResult(result) {
  return Array.isArray(result?.results) && result.results.length > 0 &&
    result.results.every(row => typeof row?.ok === 'boolean')
}

export function isUnfinishedDraft(events, task, draft) {
  if (!draft || draft.dismissed || (task.kind === 'worked' && draft.reasoning)) return false
  const sameInput = saved => saved && saved.code === draft.code && saved.answer === draft.answer
  if (sameInput(draft.lastSubmission) ||
    (sameInput(draft.pending) && events.some(event => event.id === draft.pending.id && valid(event)))) return false
  // Older drafts did not record when an edit superseded a skip.
  if (!draft.editedAt && events.some(event => same(event, task) && event.type === 'skip')) return false
  const nonblank = value => typeof value === 'string' && value.trim() !== ''
  let hasAnswer = nonblank(draft.answer)
  if (task.refs && hasAnswer) {
    try { hasAnswer = Object.values(JSON.parse(draft.answer) ?? {}).some(nonblank) }
    catch { hasAnswer = false }
  }
  return (nonblank(draft.code) && draft.code.trim() !== (task.starter ?? '').trim()) ||
    hasAnswer || nonblank(draft.why)
}

export function recordGrade(events, task, session, id, result, now) {
  if (!isGradeResult(result) || events.some(event => event.id === id)) return events
  const { grades } = itemExposure(events, task)
  const evidence = grades.length ? 'retry' : isFresh(events, task) ? 'independent' : 'guided'
  const failed = result.results?.find(test => !test.ok)
  return record(events, task, session, {
    id, type: 'grade', evidence, outcome: failed ? 'miss' : 'pass',
    category: failed?.category ?? result.category ?? null,
    feedback: result
  }, now)
}

const count = events => ({ passes: events.filter(event => event.outcome === 'pass').length, attempts: events.length })
export function summarize(events, skill, now = Date.now(), config = DEFAULTS) {
  const end = Number(now)
  const start = end - config.windowDays * DAY
  const all = ordered(events.filter(event => event.skill === skill && valid(event) && time(event) <= end))
  const recent = all.filter(event => time(event) > start)
  const own = recent.filter(independent)
  const lastPass = own.findLastIndex(event => event.outcome === 'pass')
  const misses = own.slice(lastPass + 1).filter(event => event.outcome === 'miss')
  const distinctMisses = new Set(misses.map(event => event.exercise)).size
  const passes = own.filter(event => event.outcome === 'pass')
  const holding = own.at(-1)?.outcome === 'pass' && passes.some(delayed =>
    delayed.activity === 'delayed' && passes.some(other =>
      other.exercise !== delayed.exercise && other.at.slice(0, 10) !== delayed.at.slice(0, 10)
    )
  )
  const groups = new Map()
  for (const event of own.filter(event => event.outcome === 'miss' && event.category)) {
    const group = groups.get(event.category) ?? new Set()
    group.add(event.exercise)
    groups.set(event.category, group)
  }
  const recurring = [...groups].filter(([, tasks]) => tasks.size >= 2)
    .map(([category, tasks]) => ({ category, tasks: tasks.size }))
    .sort((a, b) => b.tasks - a.tasks)
  return {
    all, recent, misses, recurring, distinctMisses,
    status: distinctMisses >= 2 ? 'Focused practice' : distinctMisses === 1 ? 'Recheck suggested' :
      holding ? 'Holding up in recent checks' : 'Too early to tell',
    independent: count(own),
    guided: count(recent.filter(event => event.evidence === 'guided')),
    retries: count(recent.filter(event => event.evidence === 'retry')),
    delayed: count(own.filter(event => event.activity === 'delayed')),
    transfer: count(own.filter(event => event.activity === 'transfer'))
  }
}

export function comparison(events, skill, now = Date.now(), config = DEFAULTS) {
  // Comparison periods are always 30 days. The evidence window is independently configurable.
  const end = Number(now)
  const midpoint = end - DEFAULTS.windowDays * DAY
  const start = midpoint - DEFAULTS.windowDays * DAY
  const groups = new Map()
  for (const event of events) {
    const at = time(event)
    if (event.skill !== skill || !independent(event) || at <= start || at > end) continue
    const key = event.activity + '/' + event.difficulty
    const group = groups.get(key) ?? { activity: event.activity, difficulty: event.difficulty, previous: [], current: [] }
    group[at > midpoint ? 'current' : 'previous'].push(event)
    groups.set(key, group)
  }
  return [...groups.values()]
    .filter(group => group.previous.length >= config.minComparable && group.current.length >= config.minComparable)
    .map(group => ({ ...group, previous: count(group.previous), current: count(group.current) }))
}

// When a skill's next delayed check is due. Pass `states` (review-model.mjs reviewState) to time it by the
// spaced-review schedule of the skill's lessons, so Practice, Review and the constellation agree. Without
// states, or for a skill whose tasks name no lesson, the older fixed gaps in `config.intervals` apply.
export function schedule(events, skill, now = Date.now(), config = DEFAULTS, items = bank, states = null) {
  const own = ordered(events.filter(event => event.skill === skill && independent(event) && time(event) <= Number(now)))
  const first = own.findIndex(event => event.outcome === 'pass')
  if (first < 0) return null
  let tier = 0
  let last = own[first]
  let shortened = false
  for (const event of own.slice(first + 1)) {
    if (event.activity !== 'delayed') continue
    if (event.outcome === 'pass') tier += 1
    shortened = event.outcome === 'miss'
    last = event
  }
  const reviews = tasksFor(skill, 'delayed', items)
  if (!reviews.length) return null
  const fresh = reviews.find(task => isFresh(events, task))
  if (!fresh) {
    const refreshed = ordered(events.filter(event => event.skill === skill && event.activity === 'refresher' &&
      (valid(event) || event.type === 'skip') && time(event) >= time(last) && time(event) <= Number(now))).at(-1)
    if (refreshed) {
      last = refreshed
      shortened = refreshed.outcome === 'miss'
    }
  }
  const interval = config.intervals[Math.min(tier, config.intervals.length - 1)]
  let due = time(last) + interval * DAY * (shortened ? config.missFactor : 1)
  let task = fresh ?? getRefresher(skill, items)
  const lessons = states && [...new Set(items.filter(item => item.skill === skill && item.objective).map(item => item.objective))]
    .map(objective => states.get(objective)).filter(state => state?.due != null)
  if (lessons?.length) {
    // The most overdue lesson sets the date; its own fresh delayed check is offered when it has one.
    lessons.sort((a, b) => a.due - b.due)
    const offer = fresh && lessons.map(lesson => ({ lesson, item: reviews.find(item => item.objective === lesson.objective && isFresh(events, item)) }))
      .find(entry => entry.item)
    const lesson = lessons[0]
    if (offer) {
      // The earliest lesson that still has a fresh delayed check sets the date, and that check is offered.
      // A lesson with no delayed check of its own is reviewed on the Review page instead, so it cannot hurry
      // another lesson's check.
      due = offer.lesson.due
      shortened = offer.lesson.lastOk === false
      task = offer.item
    } else if (!fresh && lesson.due > due) {
      // With the fresh checks used up only the refresher is offered. Its grade is not independent recall, so
      // it cannot move the lesson's date; the refresher's own cooldown above still applies after it.
      due = lesson.due
      shortened = lesson.lastOk === false
    }
  }
  return { due, tier, shortened, exhausted: !fresh, task, ready: due <= Number(now) }
}

export function recommend(events, now = Date.now(), config = DEFAULTS, items = bank, trackSkills = skills, states = null) {
  const map = trackSkills.filter(skill => !skill.optional).map(skill => ({
    skill, report: summarize(events, skill.id, now, config), review: schedule(events, skill.id, now, config, items, states)
  }))
  const due = map.filter(entry => entry.review?.ready && entry.review.task)
    .sort((a, b) => Number(a.review.exhausted) - Number(b.review.exhausted) || a.review.due - b.review.due)[0]
  if (due) return {
    task: due.review.task,
    due: due.review.due,
    reason: due.review.exhausted ? 'You’ve used the fresh review items for this skill. Revisit a previous problem to refresh it.' :
      due.review.shortened ? 'Your last delayed check missed. A shorter gap gives you another fresh try.' :
        'This review is due. Recall the skill from memory on a fresh problem.'
  }

  const entryFor = id => map.find(entry => entry.skill.id === id)
  const available = map.filter(({ skill }) => skill.requires.every(id => entryFor(id)?.report.independent.passes > 0))
  const nextCheck = id => ['independent', 'transfer'].flatMap(kind => tasksFor(id, kind, items))
    .find(task => !task.optional && isFresh(events, task))
  const started = (task, types) => events.some(event => same(event, task) && types.includes(event.type))
  const guide = id => tasksFor(id, 'guided', items)[0]
  for (const { skill, report } of available) {
    if (report.distinctMisses >= 2 && guide(skill.id)) {
      const lastMiss = report.misses.at(-1)
      const category = lastMiss.category
      const repeated = new Set(report.misses.filter(event => event.category === category).map(event => event.exercise)).size
      const focused = (repeated >= 2 && findTask(keyOfEvent(lastMiss), items)) || guide(skill.id)
      if (events.some(event => same(event, focused) && (valid(event) || event.type === 'skip') && event.order > lastMiss.order)) continue
      return { task: focused, reason: repeated >= 2 ?
        `Two fresh checks missed on ${(errorNames[category] ?? category).toLowerCase()}. Revisit that case with help available.` :
        'Fresh checks on two different tasks missed. Rebuild the skill with help available.' }
    }
    if (report.distinctMisses === 1 && nextCheck(skill.id)) {
      return { task: nextCheck(skill.id), reason: 'One recent fresh check missed. Try another problem to see whether the difficulty repeats.' }
    }
  }

  for (const { skill, report } of available) {
    if (report.independent.passes) continue
    const example = tasksFor(skill.id, 'worked', items)[0]
    const guided = guide(skill.id)
    if (report.independent.attempts === 0) {
      if (example && !started(example, ['example', 'skip'])) return { task: example, reason:
        skill.requires.length ? `Your recent checks support the prerequisites for ${skill.title.toLowerCase()}. Start with a worked example.` :
          'Start with a short example and explain why the code works.' }
      if (guided && !started(guided, ['grade', 'skip', 'reveal'])) return { task: guided, reason: 'Fill in part of a program while the example is fresh.' }
    }
    const check = nextCheck(skill.id)
    if (check) return { task: check, reason: 'A fresh check will show what you can do independently and open review scheduling.' }
  }
  for (const { skill } of available) {
    const task = nextCheck(skill.id)
    if (task) return { task, reason: 'Try a fresh problem while your next delayed review is still ahead.' }
  }
  const future = map.filter(entry => entry.review?.task).sort((a, b) => a.review.due - b.review.due)[0]
  if (future) return { wait: future.review.due, reason: 'Your next review is scheduled. Giving it some time makes it a better test of recall.' }
  const fallback = available.find(entry => guide(entry.skill.id))
  return fallback ? { task: guide(fallback.skill.id), reason: 'Revisit this prerequisite with help available.' } : { reason: 'Choose a skill in Progress.' }
}

