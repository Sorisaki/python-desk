// Adaptive diagnosis: a pure, read-only layer over the shared learner evidence.
//
// It names a likely misconception only when a learner's first answers picked
// that belief's distractors often enough, given every chance they had to pick
// them, that the belief is far more likely than chance. Nothing here writes to
// storage; every result is recomputed from the evidence on each call.
//
// Evidence records follow the shared stream in evidence.mjs. Only four fields
// are read: `item` (stable item key, id@version), `response` (the raw answer:
// a choice index or a short-answer string), `first` (true for a learner's
// first graded answer on that item) and `at` (milliseconds or ISO time). `ok` and `objective`
// are read when present.
//
// The rule is a small Bayes update with published constants (RULE). A holder
// of the belief picks one of its tagged options with probability `hold`; a
// non-holder picks each tagged option with probability `base`. With several
// tagged options on one item the non-holder rate is `base` times their number.
// See the design: "Adaptive diagnosing tutor: revised design" (2026-12-09).

export const RULE = Object.freeze({ hold: 0.65, base: 0.15, prior: 0.2, name: 0.9, minHits: 2, clearAfter: 2 })

// Short answers are matched the way Learn grades them: trimmed and lowercased.
export function normaliseResponse(item, response) {
  if (response === null || response === undefined) return null
  if (item.kind === 'choice') {
    const text = String(response).trim()
    return /^(0|[1-9]\d*)$/.test(text) ? text : null
  }
  return String(response).trim().toLowerCase()
}

// items: Learn items ({ id, version, kind, objective, options?, misconceptions? }).
// tags: { 'id@version': { response: misconceptionId } } from the registry.
// Returns Map(itemKey -> { key, kind, objective, tags: Map(response -> id), options })
export function indexItems(items, tags = {}) {
  const index = new Map()
  for (const item of items) {
    if (!item || !['choice', 'short'].includes(item.kind)) continue
    const key = item.id + '@' + item.version
    const merged = { ...(item.misconceptions ?? {}), ...(tags[key] ?? {}) }
    const entries = Object.entries(merged)
      .map(([response, id]) => [normaliseResponse(item, response), id])
      .filter(([response]) => response !== null)
    if (!entries.length) continue
    index.set(key, { key, kind: item.kind, objective: item.objective, options: item.options?.length ?? null, tags: new Map(entries) })
  }
  return index
}

// Every misconception that an indexed item can reveal, with the items that offer it.
export function chancesByMisconception(index) {
  const offered = new Map()
  for (const entry of index.values()) for (const id of new Set(entry.tags.values())) {
    const list = offered.get(id) ?? []
    list.push(entry)
    offered.set(id, list)
  }
  return offered
}

// evidence.mjs gives `at` in milliseconds; older fixtures and dismissals use ISO text.
const time = record => typeof record.at === 'number' ? record.at : Date.parse(record.at)

// First answers only, one per item (the earliest), in time order.
export function firstAnswers(evidence, index) {
  const seen = new Map()
  for (const record of evidence) {
    if (!record?.first || !index.has(record.item) || Number.isNaN(time(record))) continue
    const previous = seen.get(record.item)
    if (!previous || time(record) < time(previous)) seen.set(record.item, record)
  }
  return [...seen.values()].sort((a, b) => time(a) - time(b))
}

export function posterior(observations, rule = RULE, prior = rule.prior) {
  let holder = Math.log(prior)
  let other = Math.log(1 - prior)
  for (const { hit, offered } of observations) {
    const chance = Math.min(0.9, rule.base * offered)
    holder += Math.log(hit ? rule.hold : 1 - rule.hold)
    other += Math.log(hit ? chance : 1 - chance)
  }
  return 1 / (1 + Math.exp(other - holder))
}

// Replays one misconception's chances in time order.
// States: none -> named (posterior >= name with >= minHits hits) -> cleared
// (clearAfter correct first answers on its items in objectives other than
// those where it was hit). A dismissal ("That's not it") restarts the count
// from that moment, so only later answers can name the belief again.
function replay(id, answers, index, rule, dismissals) {
  const lastDismissal = Math.max(-Infinity, ...dismissals.filter(entry => entry.misconception === id).map(time))
  let window = []
  let status = 'none'
  let namedAt = null
  let clearedAt = null
  let clearing = new Set()
  for (const record of answers) {
    const entry = index.get(record.item)
    const offered = [...entry.tags.values()].filter(tag => tag === id).length
    if (!offered) continue
    if (time(record) <= lastDismissal) continue
    const picked = entry.tags.get(normaliseResponse(entry, record.response))
    const hit = picked === id
    const observation = { hit, offered, item: record.item, objective: record.objective ?? entry.objective, at: record.at, response: record.response, ok: record.ok }
    if (status === 'named') {
      const hitObjectives = new Set(window.filter(item => item.hit).map(item => item.objective))
      if (hit) { clearing = new Set(); window.push(observation); continue }
      if (record.ok === true && !hitObjectives.has(observation.objective)) clearing.add(record.item)
      window.push(observation)
      if (clearing.size >= rule.clearAfter) {
        status = 'cleared'
        clearedAt = record.at
        window = []
        clearing = new Set()
      }
      continue
    }
    if (status === 'cleared' && hit) status = 'none'
    window.push(observation)
    const hits = window.filter(item => item.hit)
    if (hits.length >= rule.minHits && posterior(window, rule) >= rule.name) {
      status = 'named'
      namedAt = record.at
      clearedAt = null
    }
  }
  const hits = window.filter(item => item.hit)
  return {
    misconception: id,
    status: status === 'none' && hits.length ? 'suspected' : status,
    posterior: posterior(window, rule),
    hits: hits.map(({ item, objective, at, response }) => ({ item, objective, at, response })),
    chances: window.length,
    namedAt, clearedAt
  }
}

// evidence: shared stream records. index: from indexItems. registry: id -> entry.
// Returns one row per misconception with any chance taken, strongest first.
// Draft entries (too few items to ever be confident) are reported but never named.
export function diagnose(evidence, { index, registry = {}, dismissals = [], rule = RULE } = {}) {
  const answers = firstAnswers(evidence, index)
  const ids = [...chancesByMisconception(index).keys()]
  return ids.map(id => {
    const row = replay(id, answers, index, rule, dismissals)
    const entry = registry[id]
    if (entry?.draft && row.status === 'named') row.status = 'suspected'
    return { ...row, kind: entry?.kind ?? 'belief', confront: entry?.confront ?? null, prereq: entry?.prereq ?? [] }
  }).filter(row => row.chances > 0 || row.status === 'cleared')
    .sort((a, b) => rank(b) - rank(a) || b.posterior - a.posterior)
}

const rank = row => ({ named: 3, suspected: 2, cleared: 1, none: 0 })[row.status]

// The lesson to send a learner to: for a gap, the earliest prerequisite block
// with no correct first answer yet; otherwise (or when all are passed) the
// block that confronts the belief.
export function routeFor(row, evidence) {
  if (row.kind === 'gap') {
    const passed = new Set(evidence.filter(record => record?.ok === true && record.first).map(record => record.objective))
    const missing = row.prereq.find(objective => !passed.has(objective))
    if (missing) return missing
  }
  return row.confront
}

// For the exam report: which tagged belief each missed answer fits, with that
// belief's current status. A single miss is never a diagnosis on its own, so
// callers should show the status, not claim the belief.
export function explainMisses(misses, { index, rows = [] } = {}) {
  const byId = new Map(rows.map(row => [row.misconception, row]))
  return misses.map(record => {
    const entry = index.get(record.item)
    const id = entry?.tags.get(normaliseResponse(entry, record.response)) ?? null
    return { item: record.item, misconception: id, status: id ? byId.get(id)?.status ?? 'suspected' : null }
  })
}
