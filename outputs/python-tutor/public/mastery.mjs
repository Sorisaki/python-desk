// Mastery and exam mode for every course. It reads the shared evidence stream (evidence.mjs) and the
// Practice log; it stores nothing new. Exam answers are graded through the normal recordGrade path with
// the session 'exam:<paper id>', so an exam is ordinary evidence for Practice, spaced review and the tutor.
//
// Why these rules (full notes in handoff-notes/2026-12-09-mastery-exam-mode.md):
// - Mastery needs unaided success on several different items, not one: retrieval practice
//   (Roediger & Karpicke 2006) and the mastery-learning criterion of about 80-90% (Bloom 1968; Guskey 2010).
// - The successes must be spread over separate sessions at least a day apart. Successive relearning
//   (Rawson & Dunlosky 2011; Dunlosky et al. 2022) shows that correct recall in one sitting says little about
//   retention, so 23:59 and 00:01 do not count as two days here.
// - Where a skill has a transfer or application problem, one must be passed: "proven" means applied to a new
//   situation, not only the taught case (Barnett & Ceci 2002).
// - A mastered skill that spaced review says is fading drops back out of "ready" (Cepeda et al. 2006).
// - Exams interleave skills (Rohrer & Taylor 2007) and lead with the weakest ones. One short paper is a noisy
//   measure, so the score carries a 90% Wilson interval and readiness also needs the per-skill evidence.
// - Jordan's rule (2026-12-09): fresh exam items count as normal evidence. When they run out, items last seen
//   at least three weeks ago, with the solution never revealed, fill the paper. Those cold items are memory
//   checks: they count toward spacing and the pass rate but never as a new item.
// - Exams never draw delayed checks. Those belong to spaced review.
import { checkTypes } from './bank.mjs'
import { DAY, isFresh, itemExposure } from './model.mjs'
import { isExamSession, EXAM_SESSION } from './evidence.mjs'

const HOUR = 3600000
export const EXAM_KINDS = Object.freeze(['independent', 'transfer', 'diagnostic', 'application'])
const TRANSFER_KINDS = new Set(['transfer', 'application'])
export const MASTERY = Object.freeze({
  windowDays: 120,     // evidence older than this no longer counts toward current mastery
  passShare: 0.8,      // share of counted attempts that must pass
  minItems: 3,         // distinct items passed unaided (fewer if the skill has fewer checks)
  spacingHours: 20,    // passes must include two at least this far apart
  retention: 0.8,      // lowest spaced-review retrievability still counted as held
  coldDays: 21,        // an exam may reuse an item last seen at least this long ago
  examLength: 12,
  examPass: 0.8,
  examValidDays: 45,   // a passed exam counts toward readiness for this long
  minutesPerItem: 4    // a guide for pacing; the paper is never cut off
})

export const STATUS = Object.freeze({
  'not-started': 'Not started',
  learning: 'Building evidence',
  'needs-practice': 'Needs practice',
  recheck: 'Passed; recheck on another day',
  mastered: 'Mastered',
  fading: 'Mastered, now fading'
})
const priority = ['needs-practice', 'fading', 'learning', 'recheck', 'not-started', 'mastered']

const examKinds = new Set(EXAM_KINDS)
export const checksFor = (skill, items) => items.filter(task => task.skill === skill && checkTypes.has(task.kind) && !task.optional)
const examItemsFor = (skill, items) => checksFor(skill, items).filter(task => examKinds.has(task.kind))

// A cold exam retest is an exam grade on an item graded before, with at least coldDays since its previous grade.
function countedEvidence(evidence, now, config) {
  const start = now - config.windowDays * DAY
  const previous = new Map()
  const counted = []
  for (const row of evidence) {
    if (row.source !== 'practice' && row.source !== 'exam') continue
    if (row.at > now) continue
    const last = previous.get(row.item)
    previous.set(row.item, row.at)
    if (row.at <= start) continue
    if (row.strength === 'independent') counted.push({ ...row, cold: false })
    else if (row.source === 'exam' && last !== undefined && row.at - last >= config.coldDays * DAY) counted.push({ ...row, cold: true })
  }
  return counted
}

function spread(passes, config) {
  if (passes.length < 2) return false
  const times = passes.map(row => row.at)
  return Math.max(...times) - Math.min(...times) >= config.spacingHours * HOUR
}

// review: optional Map(objective -> { retrievability }) from spaced review (review-model.mjs).
export function masteryReport(evidence, { now = Date.now(), items = [], skills = [], review = null, config = MASTERY } = {}) {
  const end = Number(now)
  const counted = countedEvidence(evidence, end, config)
  const rows = skills.filter(skill => !skill.optional).map(skill => {
    const checks = checksFor(skill.id, items)
    const own = counted.filter(row => row.skill === skill.id)
    const passes = own.filter(row => row.ok)
    const passedItems = new Set(passes.filter(row => !row.cold).map(row => row.item))
    const required = Math.max(1, Math.min(config.minItems, checks.length))
    const transferNeeded = checks.some(task => TRANSFER_KINDS.has(task.kind))
    const transferPassed = passes.some(row => TRANSFER_KINDS.has(row.activity))
    const share = own.length ? passes.length / own.length : 0
    const objectives = [...new Set(checks.map(task => task.objective).filter(Boolean))]
    const held = objectives.map(id => review?.get?.(id)?.retrievability).filter(value => typeof value === 'number')
    const retention = held.length ? Math.min(...held) : null
    const met = passedItems.size >= required && share >= config.passShare && (!transferNeeded || transferPassed)
    const spaced = spread(passes, config)
    const status = !own.length ? 'not-started' :
      met && spaced ? (retention !== null && retention < config.retention ? 'fading' : 'mastered') :
      met ? 'recheck' :
      own.length - passes.length >= 2 && share < config.passShare ? 'needs-practice' : 'learning'
    const missing = []
    if (passedItems.size < required) missing.push(`pass ${required - passedItems.size} more fresh check${required - passedItems.size === 1 ? '' : 's'}`)
    if (transferNeeded && !transferPassed) missing.push('pass a transfer problem')
    if (own.length && share < config.passShare) missing.push(`raise the pass rate to ${Math.round(100 * config.passShare)}%`)
    if (met && !spaced) missing.push('pass again in a session at least a day later')
    if (status === 'fading') missing.push('do the spaced review that is due')
    return {
      id: skill.id, title: skill.title, status, label: STATUS[status],
      passes: passes.length, attempts: own.length, items: passedItems.size, required,
      transfer: { needed: transferNeeded, passed: transferPassed }, spaced, retention,
      lastPass: passes.at(-1)?.at ?? null, missing
    }
  })
  const mastered = rows.filter(row => row.status === 'mastered').length
  return { skills: rows, mastered, total: rows.length }
}

// ---- Exams -----------------------------------------------------------------------------------------

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const shuffle = (list, rng) => {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export const paperId = (seed, startedAt) => `${seed >>> 0}-${Number(startedAt)}`
export function parsePaperId(id) {
  const match = /^(\d+)-(\d+)(?:-(\d+))?$/.exec(id ?? '')
  return match ? { seed: Number(match[1]), startedAt: Number(match[2]), items: match[3] === undefined ? null : Number(match[3]) } : null
}

// An item is cold when it was graded before, its solution was never revealed, and nothing has touched it
// for coldDays.
export function isCold(events, task, now, config = MASTERY) {
  const { revealed, grades } = itemExposure(events, task)
  if (!grades.length || revealed) return false
  const touched = events.filter(event => event.exercise === task.id && event.variant === task.variant).map(event => Date.parse(event.at))
  return Number(now) - Math.max(...touched) >= config.coldDays * DAY
}

// events: the course's Practice log. The paper is rebuilt from (seed, startedAt) using only events before
// startedAt, so a reload or a second tab shows the same paper without storing it.
export function buildExam(events, evidence, {
  seed = 1, startedAt = Date.now(), items = [], skills = [], review = null, length = MASTERY.examLength, config = MASTERY
} = {}) {
  const start = Number(startedAt)
  const before = events.filter(event => Date.parse(event.at) < start)
  const past = evidence.filter(row => row.at < start)
  const report = masteryReport(past, { now: start, items, skills, review, config })
  const studied = new Set(past.map(row => row.skill))
  const rng = mulberry32(seed)
  const rows = report.skills.filter(row => studied.size === 0 || studied.has(row.id))
  const pools = shuffle(rows, rng)
    .sort((a, b) => priority.indexOf(a.status) - priority.indexOf(b.status))
    .map(row => {
      const tasks = examItemsFor(row.id, items)
      return {
        skill: row.id, status: row.status,
        fresh: shuffle(tasks.filter(task => isFresh(before, task)), rng),
        cold: shuffle(tasks.filter(task => isCold(before, task, start, config)), rng)
      }
    })
  const picked = []
  const take = list => {
    while (picked.length < length && pools.some(pool => pool[list].length)) {
      for (const pool of pools) {
        if (picked.length >= length) break
        const task = pool[list].shift()
        if (task) picked.push({ task, cold: list === 'cold' })
      }
    }
  }
  take('fresh')
  take('cold')
  const ordered = interleave(picked)
  const fresh = ordered.filter(entry => !entry.cold).length
  const shortfall = length - ordered.length
  return {
    // The session names how many items the paper holds, so a paper cut short by a runner failure is never
    // scored as finished, without storing the paper anywhere.
    id: paperId(seed, start), seed, startedAt: start, session: EXAM_SESSION + paperId(seed, start) + '-' + ordered.length,
    entries: ordered, tasks: ordered.map(entry => entry.task), length: ordered.length, requested: length,
    fresh, cold: ordered.length - fresh, shortfall,
    skills: [...new Set(ordered.map(entry => entry.task.skill))],
    minutes: ordered.length * config.minutesPerItem,
    note: !ordered.length ? 'No exam items are available yet. Study a lesson and its Practice first, or come back once older items have rested for three weeks.' :
      shortfall > 0 ? `Only ${ordered.length} items are available, so this paper is shorter than ${length}. More open up as older items rest for three weeks.` : ''
  }
}

// Reorder so no two neighbours share a skill where that is possible (greedy, keeps the weakest-first order).
function interleave(entries) {
  const left = [...entries]
  const out = []
  while (left.length) {
    const last = out.at(-1)?.task.skill
    const index = left.findIndex(entry => entry.task.skill !== last)
    out.push(...left.splice(index < 0 ? 0 : index, 1))
  }
  return out
}

// 90% Wilson score interval for a binomial proportion.
export function wilson(passed, total, z = 1.645) {
  if (!total) return { low: 0, high: 0 }
  const p = passed / total
  const denominator = 1 + z * z / total
  const centre = (p + z * z / (2 * total)) / denominator
  const margin = z * Math.sqrt(p * (1 - p) / total + z * z / (4 * total * total)) / denominator
  return { low: Math.max(0, centre - margin), high: Math.min(1, centre + margin) }
}

// rows: evidence records of one paper (source 'exam', same session).
export function scoreExam(rows, config = MASTERY) {
  const total = rows.length
  const passed = rows.filter(row => row.ok).length
  const bySkill = {}
  for (const row of rows) {
    const entry = bySkill[row.skill] ?? (bySkill[row.skill] = { passed: 0, total: 0 })
    entry.total += 1
    if (row.ok) entry.passed += 1
  }
  const interval = wilson(passed, total)
  return {
    passed, total, percent: total ? Math.round(100 * passed / total) : 0,
    low: Math.round(100 * interval.low), high: Math.round(100 * interval.high),
    passedPaper: total > 0 && passed / total >= config.examPass,
    bySkill, misses: rows.filter(row => !row.ok)
  }
}

// Every exam paper found in the evidence, newest first.
export function examHistory(evidence, config = MASTERY) {
  const papers = new Map()
  for (const row of evidence) {
    if (row.source !== 'exam' || !isExamSession(row.session)) continue
    const list = papers.get(row.session) ?? []
    if (list.some(other => other.item === row.item)) continue  // only an item's first grade on a paper counts
    list.push(row)
    papers.set(row.session, list)
  }
  return [...papers].map(([session, rows]) => {
    const parsed = parsePaperId(session.slice(EXAM_SESSION.length))
    const expected = parsed?.items ?? rows.length
    const complete = rows.length >= expected
    const score = scoreExam(rows, config)
    return {
      id: parsed ? paperId(parsed.seed, parsed.startedAt) : session.slice(EXAM_SESSION.length), session,
      at: Math.max(...rows.map(row => row.at)), startedAt: parsed?.startedAt ?? null, expected, complete,
      ...score, passedPaper: complete && score.passedPaper
    }
  }).sort((a, b) => b.at - a.at)
}

// Course readiness: every core skill mastered and a passed exam within examValidDays.
export function readiness(evidence, { now = Date.now(), items = [], skills = [], review = null, config = MASTERY } = {}) {
  const report = masteryReport(evidence, { now, items, skills, review, config })
  const exams = examHistory(evidence, config)
  const recent = exams.find(exam => exam.complete && Number(now) - exam.at <= config.examValidDays * DAY)
  const skillsReady = report.total > 0 && report.mastered === report.total
  const examReady = Boolean(recent?.passedPaper)
  return {
    ...report, exams, lastExam: exams.find(exam => exam.complete) ?? null, examReady, skillsReady,
    ready: skillsReady && examReady,
    summary: skillsReady && examReady ? 'Ready: every skill is mastered and a recent exam was passed.' :
      skillsReady ? 'Every skill is mastered. Pass an exam to confirm it under mixed conditions.' :
      `${report.mastered} of ${report.total} skills mastered.`
  }
}
