// Mastery readiness and exam assembly for the Python skill track.
// Reads and extends the existing grade events in model.mjs; it stores nothing new.
// Research basis (see tests/mastery.test.mjs and the PR body): retrieval practice
// (Roediger & Karpicke 2006), spaced practice (Cepeda et al. 2006), interleaving
// (Rohrer & Taylor 2007; Kornell & Bjork 2008), learning versus performance
// (Soderstrom & Bjork 2015) and mastery criteria (Bloom 1968).
import { bank as defaultBank, skills as defaultSkills, tasksFor } from './bank.mjs'
import { DAY, isFresh } from './model.mjs'

// Independent evidence only: delayed and transfer checks are fresh, unassisted attempts too.
export const EXAM_KINDS = Object.freeze(['independent', 'delayed', 'transfer'])
export const MASTERY = Object.freeze({
  windowDays: 60,      // evidence older than this no longer counts toward readiness
  passShare: 0.8,      // share of a skill's checks that must pass (mastery criterion)
  spacedDays: 2,       // passes must land on at least this many calendar days
  examLength: 12,
  examPass: 0.8,
  minutesPerItem: 3
})

const time = event => Date.parse(event.at)
const dayOf = event => event.at.slice(0, 10)
const fresh = event => event.type === 'grade' && event.evidence === 'independent'
const identity = task => task.id + '@' + task.variant

export function checksFor(skill, items = defaultBank) {
  return EXAM_KINDS.flatMap(kind => tasksFor(skill, kind, items))
}

// Latest fresh grade per check within the window, keyed by task identity.
function latestFreshGrade(events, now, config) {
  const end = Number(now)
  const start = end - config.windowDays * DAY
  const latest = new Map()
  const ordered = events.filter(event => fresh(event) && time(event) <= end && time(event) > start)
    .sort((a, b) => time(a) - time(b) || (a.order ?? 0) - (b.order ?? 0))
  for (const event of ordered) latest.set(event.exercise + '@' + event.variant, event)
  return latest
}

function statusOf({ total, passed, missed, days }, config) {
  if (!total) return 'No checks yet'
  if (passed / total >= config.passShare && days >= config.spacedDays) return 'Mastered'
  if (passed / total >= config.passShare) return 'Passed once; recheck on another day'
  if (missed >= 2) return 'Needs practice'
  return 'In progress'
}

export function masteryReport(events, { now = Date.now(), items = defaultBank, skills = defaultSkills, config = MASTERY } = {}) {
  const latest = latestFreshGrade(events, now, config)
  const rows = skills.map(skill => {
    const checks = checksFor(skill.id, items)
    const grades = checks.map(task => latest.get(identity(task))).filter(Boolean)
    const passedEvents = grades.filter(event => event.outcome === 'pass')
    const row = {
      id: skill.id,
      title: skill.title,
      total: checks.length,
      passed: passedEvents.length,
      missed: grades.length - passedEvents.length,
      days: new Set(passedEvents.map(dayOf)).size
    }
    return { ...row, score: row.total ? Math.round(100 * row.passed / row.total) : 0, status: statusOf(row, config) }
  })
  const total = rows.reduce((sum, row) => sum + row.total, 0)
  const passed = rows.reduce((sum, row) => sum + row.passed, 0)
  return {
    skills: rows,
    score: total ? Math.round(100 * passed / total) : 0,
    ready: rows.length > 0 && rows.every(row => row.status === 'Mastered')
  }
}

// Seeded PRNG (mulberry32) so an exam paper can be rebuilt from its seed.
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

function shuffle(list, rng) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Fresh checks only: anything Practice showed, graded or revealed is excluded, so an exam never
// re-scores old evidence. Skills are rotated so no two adjacent items share a skill when
// more than one skill still has fresh items. The weakest skills lead each round.
export function buildExam(events, { now = Date.now(), items = defaultBank, skills = defaultSkills, length = MASTERY.examLength, seed = 1, config = MASTERY } = {}) {
  const report = masteryReport(events, { now, items, skills, config })
  const rng = mulberry32(seed)
  const pools = report.skills
    .map(row => ({
      skill: row.id,
      score: row.score,
      tasks: shuffle(checksFor(row.id, items).filter(task => isFresh(events, task)), rng)
    }))
    .sort((a, b) => a.score - b.score)
  const picked = []
  while (picked.length < length && pools.some(pool => pool.tasks.length)) {
    for (const pool of pools) {
      if (picked.length >= length) break
      const task = pool.tasks.shift()
      if (task) picked.push(task)
    }
  }
  const skillCounts = Object.fromEntries(picked.reduce((counts, task) => {
    counts.set(task.skill, (counts.get(task.skill) ?? 0) + 1)
    return counts
  }, new Map()))
  const shortfall = length - picked.length
  return {
    tasks: picked,
    length: picked.length,
    requested: length,
    shortfall,
    skillCounts,
    timeLimitMinutes: picked.length * config.minutesPerItem,
    note: shortfall > 0
      ? `Only ${picked.length} fresh checks remain, so this exam is shorter than the ${length} requested. New checks are needed for longer papers.`
      : ''
  }
}

// results: [{ task, ok }] in the order the learner answered them.
export function scoreExam(results, config = MASTERY) {
  const total = results.length
  const passed = results.filter(row => row.ok).length
  const bySkill = {}
  for (const { task, ok } of results) {
    const row = bySkill[task.skill] ?? (bySkill[task.skill] = { passed: 0, total: 0 })
    row.total += 1
    if (ok) row.passed += 1
  }
  return {
    passed,
    total,
    percent: total ? Math.round(100 * passed / total) : 0,
    ready: total > 0 && passed / total >= config.examPass,
    bySkill
  }
}
