import test from 'node:test'
import assert from 'node:assert/strict'
import { tracks } from '../public/tracks.mjs'
import { resources } from '../../../library/catalog.mjs'
import { RULE, indexItems, diagnose, posterior, routeFor, explainMisses, normaliseResponse } from '../public/diagnose.mjs'
import { buildIndex, buildRegistry, diagnosticItems, registrySets, tagSets, probeSets } from '../public/misconceptions.mjs'

const index = buildIndex(tracks)
const registry = buildRegistry(index)
const allItems = new Map(diagnosticItems(tracks).map(item => [item.id + '@' + item.version, item]))
const blockIds = new Set(Object.values(tracks).flatMap(track => track.course?.chapters ?? [])
  .flatMap(chapter => chapter.blocks.map(block => block.id)))
const catalogIds = new Set(resources.map(resource => resource.id))

const day = n => new Date(Date.UTC(2026, 11, 1 + n)).toISOString()
const answer = (item, response, n, extra = {}) => ({ item, response: String(response), at: day(n), first: true, ...extra })

// --- Registry and tags -------------------------------------------------------

test('every registry entry is complete and cites catalog sources', () => {
  for (const [course, entries] of Object.entries(registrySets)) for (const [id, entry] of Object.entries(entries)) {
    assert.match(id, /^(py|c|cpp|math|phys)\.[a-z0-9]+(-[a-z0-9]+)*$/, `${course}: bad id ${id}`)
    assert.ok(entry.belief?.length > 30, `${id}: belief missing or too short`)
    assert.ok(entry.model?.length > 30, `${id}: model missing or too short`)
    // Physics owns its entry shape (tests/physics-diagnostics.test.mjs) and has no basis; buildRegistry defaults kind to belief.
    if (course !== 'physics') assert.ok(['research', 'reference'].includes(entry.basis), `${id}: basis must be research or reference`)
    if (course !== 'physics' || entry.kind) assert.ok(['belief', 'gap'].includes(entry.kind), `${id}: kind must be belief or gap`)
    assert.ok(entry.sources?.length, `${id}: no sources`)
    for (const source of entry.sources) assert.ok(catalogIds.has(source), `${id}: source ${source} is not in library/catalog.mjs`)
    assert.ok(blockIds.has(entry.confront), `${id}: confront block ${entry.confront} does not exist`)
    for (const block of entry.prereq) assert.ok(blockIds.has(block), `${id}: prerequisite ${block} does not exist`)
    if (entry.kind === 'gap') assert.ok(entry.prereq.length, `${id}: a gap needs a prerequisite to route to`)
  }
})

test('every tag names a live item, a wrong answer and a registry entry', () => {
  for (const [course, tags] of Object.entries(tagSets)) for (const [key, map] of Object.entries(tags)) {
    const item = allItems.get(key)
    assert.ok(item, `${course}: tagged item ${key} is not a Learn checkpoint or quiz item`)
    for (const [response, id] of Object.entries(map)) {
      assert.ok(registry[id], `${key}: unknown misconception ${id}`)
      const normal = normaliseResponse(item, response)
      if (item.kind === 'choice') {
        assert.ok(Number(normal) < item.options.length, `${key}: option ${response} does not exist`)
        assert.notEqual(Number(normal), item.correct, `${key}: tags the correct option`)
      } else {
        assert.ok(!item.accepted.includes(normal), `${key}: tags an accepted answer`)
      }
    }
  }
})

test('every probe is a well-formed choice item that tags one wrong option of a ready belief', () => {
  const keys = new Set()
  for (const [course, probes] of Object.entries(probeSets)) for (const item of probes) {
    const key = item.id + '@' + item.version
    assert.ok(!keys.has(key), `${course}: duplicate probe ${key}`)
    keys.add(key)
    assert.equal(item.kind, 'choice', key)
    assert.ok(blockIds.has(item.objective), `${key}: objective ${item.objective} is not a lesson block`)
    assert.ok(item.options.length >= 3 && item.correct < item.options.length, `${key}: options`)
    assert.ok(item.explanation?.length > 30, `${key}: explanation`)
    const tags = Object.entries(item.misconceptions)
    assert.equal(tags.length, 1, `${key}: tag exactly one option`)
    const [option, id] = tags[0]
    assert.notEqual(Number(option), item.correct, `${key}: tags the correct option`)
    assert.ok(registry[id] && !registry[id].draft, `${key}: ${id} is not a ready belief`)
    for (const index of Object.keys(item.mistakes)) assert.notEqual(Number(index), item.correct, `${key}: feedback on the correct option`)
    assert.ok([...allItems.values()].filter(other => other.id === item.id).length === 1, `${key}: id clashes with a course item`)
  }
})

test('item-level tags are read as well as the tag table', () => {
  const items = [{ id: 'x', version: 1, kind: 'choice', objective: 'a', options: ['p', 'q'], correct: 0, misconceptions: { 1: 'py.test' } }]
  assert.equal(indexItems(items).get('x@1').tags.get('1'), 'py.test')
})

test('ready entries have enough chances in enough blocks; the rest are drafts', () => {
  for (const entry of Object.values(registry)) {
    assert.equal(entry.draft, entry.items < 3 || entry.objectives < 2 || entry.ceiling < RULE.name, entry.id)
  }
  // Four items each offering two tagged options cannot pass 0.9 even if every one is picked.
  assert.equal(registry['py.interior-tests-find-boundary'].draft, true)
  assert.ok(Object.values(registry).filter(entry => !entry.draft).length >= 5, 'at least five Python beliefs are ready')
})

// --- The rule ----------------------------------------------------------------

const fixtureItems = ['a', 'b', 'c', 'd', 'e', 'f'].map((id, n) => ({
  id, version: 1, kind: 'choice', objective: 'block-' + (n % 3), options: ['right', 'belief', 'other'], correct: 0,
  misconceptions: { 1: 'py.fixture' }
}))
const fixtureIndex = indexItems(fixtureItems)
const fixtureRegistry = { 'py.fixture': { kind: 'belief', confront: 'block-0', prereq: [] } }
const run = (evidence, extra = {}) => diagnose(evidence, { index: fixtureIndex, registry: fixtureRegistry, ...extra })[0]

test('one hit is a suspicion, never a diagnosis', () => {
  const row = run([answer('a@1', 1, 0)])
  assert.equal(row.status, 'suspected')
  assert.equal(row.hits.length, 1)
})

test('two hits in two chances stay below the naming threshold', () => {
  const row = run([answer('a@1', 1, 0), answer('b@1', 1, 1)])
  assert.ok(row.posterior < RULE.name, `posterior ${row.posterior}`)
  assert.equal(row.status, 'suspected')
})

test('three hits on three different items name the belief', () => {
  const row = run([answer('a@1', 1, 0), answer('b@1', 1, 1), answer('c@1', 1, 2)])
  assert.equal(row.status, 'named')
  assert.equal(row.namedAt, day(2))
  assert.deepEqual(row.hits.map(hit => hit.item), ['a@1', 'b@1', 'c@1'])
})

test('correct answers on the same chances count against the belief', () => {
  const row = run([answer('a@1', 1, 0), answer('b@1', 0, 1, { ok: true }), answer('c@1', 1, 2),
    answer('d@1', 0, 3, { ok: true }), answer('e@1', 0, 4, { ok: true })])
  assert.equal(row.status, 'suspected')
  assert.ok(row.posterior < 0.5)
})

test('only first answers count, and only the earliest on each item', () => {
  const row = run([answer('a@1', 1, 0), answer('a@1', 1, 1), answer('a@1', 1, 2),
    { ...answer('b@1', 1, 3), first: false }, { ...answer('c@1', 1, 4), first: false }])
  assert.equal(row.chances, 1)
  assert.equal(row.status, 'suspected')
})

test('times in milliseconds, as evidence.mjs gives them, order the same way', () => {
  const millis = [answer('a@1', 1, 0), answer('b@1', 1, 1), answer('c@1', 1, 2)].map(record => ({ ...record, at: Date.parse(record.at) }))
  const row = run(millis)
  assert.equal(row.status, 'named')
  assert.equal(row.namedAt, Date.parse(day(2)))
})

test('a draft entry is never named', () => {
  const evidence = [answer('a@1', 1, 0), answer('b@1', 1, 1), answer('c@1', 1, 2)]
  const row = run(evidence, { registry: { 'py.fixture': { ...fixtureRegistry['py.fixture'], draft: true } } })
  assert.equal(row.status, 'suspected')
})

test('two correct answers in other blocks clear a named belief', () => {
  const named = [answer('a@1', 1, 0), answer('b@1', 1, 1), answer('c@1', 1, 2)]
  // a@1 is block-0, b@1 block-1, c@1 block-2: hits cover all three blocks, so
  // clearing needs items in blocks not hit. Use a fresh index with a fourth block.
  const items = [...fixtureItems, { ...fixtureItems[0], id: 'g', objective: 'block-9' }, { ...fixtureItems[0], id: 'h', objective: 'block-8' }]
  const options = { index: indexItems(items), registry: fixtureRegistry }
  const still = diagnose([...named, answer('d@1', 0, 3, { ok: true })], options)[0]
  assert.equal(still.status, 'named', 'a correct answer in a block already hit does not clear')
  const cleared = diagnose([...named, answer('g@1', 0, 3, { ok: true }), answer('h@1', 0, 4, { ok: true })], options)[0]
  assert.equal(cleared.status, 'cleared')
  assert.equal(cleared.clearedAt, day(4))
})

test('a dismissal ignores earlier answers; later ones can name again', () => {
  const named = [answer('a@1', 1, 0), answer('b@1', 1, 1), answer('c@1', 1, 2)]
  const dismissals = [{ misconception: 'py.fixture', at: day(2) }]
  assert.equal(run(named, { dismissals }), undefined, 'no chances remain after the dismissal')
  const again = run([...named, answer('d@1', 1, 3), answer('e@1', 1, 4), answer('f@1', 1, 5)], { dismissals })
  assert.equal(again.status, 'named')
  assert.equal(again.chances, 3)
})

test('several tagged options on one item raise the chance rate', () => {
  const one = posterior([{ hit: true, offered: 1 }, { hit: true, offered: 1 }, { hit: true, offered: 1 }])
  const two = posterior([{ hit: true, offered: 2 }, { hit: true, offered: 2 }, { hit: true, offered: 2 }])
  assert.ok(two < one)
})

test('a gap routes to its first unpassed prerequisite, a belief to its lesson', () => {
  const row = { kind: 'gap', confront: 'later', prereq: ['first', 'second'] }
  assert.equal(routeFor(row, [{ objective: 'first', ok: true, first: true }]), 'second')
  assert.equal(routeFor(row, [{ objective: 'first', ok: true, first: true }, { objective: 'second', ok: true, first: true }]), 'later')
  assert.equal(routeFor({ kind: 'belief', confront: 'here', prereq: ['first'] }, []), 'here')
})

test('explainMisses names the tagged belief behind each exam miss with its status', () => {
  const rows = diagnose([answer('a@1', 1, 0)], { index: fixtureIndex, registry: fixtureRegistry })
  assert.deepEqual(explainMisses([answer('b@1', 1, 1), answer('c@1', 2, 1)], { index: fixtureIndex, rows }), [
    { item: 'b@1', misconception: 'py.fixture', status: 'suspected' },
    { item: 'c@1', misconception: null, status: null }
  ])
})

// --- False positives ---------------------------------------------------------

// Mulberry32: a small seeded generator, so the bound is reproducible.
const seeded = seed => () => {
  seed |= 0; seed = seed + 0x6D2B79F5 | 0
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
  return ((t ^ t >>> 14) >>> 0) / 4294967296
}

function namedRate(pick, learners, random) {
  let named = 0
  for (let learner = 0; learner < learners; learner++) {
    const evidence = fixtureItems.map((item, n) => answer(item.id + '@1', random() < pick ? 1 : 0, n, { ok: undefined }))
    if (run(evidence)?.namedAt) named++ // ever named, checked after every answer
  }
  return named / learners
}

test('a learner without the belief is rarely named; a holder usually is', () => {
  const random = seeded(20261209)
  const falseRate = namedRate(0.2, 4000, random)
  const trueRate = namedRate(RULE.hold, 4000, random)
  assert.ok(falseRate < 0.03, `named ${(falseRate * 100).toFixed(1)}% of non-holders`)
  assert.ok(trueRate > 0.5, `named only ${(trueRate * 100).toFixed(1)}% of holders`)
})

test('on the real course, a learner who answers everything correctly is never diagnosed', () => {
  const evidence = [...index.keys()].map((key, n) => {
    const item = allItems.get(key)
    // A passing code task keeps no response (evidence.mjs), so a mutant item is answered with none.
    if (item.mutant) return { item: key, response: null, at: day(n), first: true, ok: true }
    return answer(key, item.kind === 'choice' ? item.correct : item.accepted[0], n, { ok: true })
  })
  const rows = diagnose(evidence, { index, registry })
  assert.ok(rows.every(row => row.status === 'none'), JSON.stringify(rows.filter(row => row.status !== 'none')))
})

test('on the real course, consistent range answers name the range belief', () => {
  const tagged = [...index.values()].filter(entry => [...entry.tags.values()].includes('py.range-includes-stop'))
  const evidence = tagged.map((entry, n) => {
    const [response] = [...entry.tags].find(([, id]) => id === 'py.range-includes-stop')
    return answer(entry.key, response, n, { ok: false, objective: entry.objective })
  })
  const row = diagnose(evidence, { index, registry }).find(row => row.misconception === 'py.range-includes-stop')
  assert.equal(row.status, 'named')
  assert.equal(routeFor(row, evidence), 'loops-range')
})
