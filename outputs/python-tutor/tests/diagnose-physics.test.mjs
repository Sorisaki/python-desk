import test from 'node:test'
import assert from 'node:assert/strict'
import { tracks } from '../public/tracks.mjs'
import { diagnose } from '../public/diagnose.mjs'
import { buildIndex, buildRegistry, diagnosticItems } from '../public/misconceptions.mjs'
import { diagnosticEvidence, evidenceFor, loadEvidence, diagnosticsKey, readDiagnostics } from '../public/evidence.mjs'
import { physicsDiagnosticItems } from '../public/diagnostic-items.mjs'
import { physicsDiagnostics } from '../public/misconceptions-physics.mjs'
import { DIAGNOSTIC_KEY } from '../public/physics-diagnostic-ui.mjs'
import { masteryReport } from '../public/mastery.mjs'

const track = tracks.physics
const index = buildIndex(tracks)
const registry = buildRegistry(index)
const diagItems = physicsDiagnosticItems(track.course)
const byKey = new Map(diagnosticItems(tracks).map(item => [item.id + '@' + item.version, item]))
const stamp = n => new Date(Date.UTC(2026, 11, 1, 10, n)).toISOString()
const evidence = saved => evidenceFor({ course: 'physics', track, diagnostics: saved })
const everyAnswer = pick => Object.fromEntries(Object.values(physicsDiagnostics).flat().map((entry, n) =>
  [entry.id, Object.fromEntries(['pre', 'post'].map(stage => [stage, { choice: pick(entry[stage]), sure: 'fairly', at: stamp(n) }]))]))
const correct = question => question.correct
const wrong = question => Number(Object.keys(question.misconceptions)[0])

test('the diagnostics storage key is derived, not copied, so Reset and Export still own it', () => {
  assert.equal(diagnosticsKey('physics'), DIAGNOSTIC_KEY)
  assert.equal(diagnosticsKey('python'), null)
  assert.deepEqual(readDiagnostics({ getItem: () => '{broken' }, 'physics'), {})
})

test('every diagnostic item is a Learn-shaped choice item in a real block of its chapter', () => {
  assert.equal(diagItems.length, 2 * Object.values(physicsDiagnostics).flat().length)
  for (const item of diagItems) {
    const chapter = track.course.chapters.find(entry => entry.id === item.chapter)
    assert.ok(chapter, item.id)
    assert.equal(item.objective, item.diagnostic === 'pre' ? chapter.blocks[0].id : chapter.blocks.at(-1).id)
    assert.equal(item.kind, 'choice')
    assert.equal(item.options.length, 3)
  }
  assert.equal(new Set(diagItems.map(item => item.id + '@' + item.version)).size, diagItems.length)
})

test('every evidence row for a physics diagnostic resolves to an index key, with the right ok and objective', () => {
  for (const pick of [correct, wrong]) {
    const rows = evidence(everyAnswer(pick)).filter(row => row.source === 'diagnostic')
    assert.equal(rows.length, diagItems.length)
    for (const row of rows) {
      assert.ok(byKey.has(row.item), row.item + ' is not a known item')
      assert.ok(index.has(row.item), row.item + ' is not in the diagnosis index')
      assert.equal(row.objective, byKey.get(row.item).objective)
      assert.equal(row.ok, pick === correct)
      assert.equal(row.first, true)
      assert.equal(row.course, 'physics')
    }
  }
})

test('only the earliest answer to each stage is first, including answers kept in history', () => {
  const entry = Object.values(physicsDiagnostics).flat()[0]
  const saved = { [entry.id]: {
    // The learner answered pre wrongly at :05, retried at :20 (current value), and retried post at :30 after a first post at :10.
    pre: { choice: entry.pre.correct, sure: 'certain', at: stamp(20) },
    post: { choice: entry.post.correct, sure: 'fairly', at: stamp(30) },
    history: [{ stage: 'post', choice: wrong(entry.post), sure: 'guess', at: stamp(10) }, { stage: 'pre', choice: wrong(entry.pre), sure: 'fairly', at: stamp(5) }]
  } }
  const rows = diagnosticEvidence(saved, { course: 'physics', items: diagItems })
  const pre = rows.filter(row => row.item.endsWith('#pre@1'))
  const post = rows.filter(row => row.item.endsWith('#post@1'))
  assert.deepEqual(pre.map(row => [row.ok, row.first]), [[false, true], [true, false]])
  assert.deepEqual(post.map(row => [row.ok, row.first]), [[false, true], [true, false]])
  assert.ok(pre[0].at < pre[1].at)
  assert.equal(pre[0].response, String(wrong(entry.pre)))
})

test('malformed or unknown saved answers are ignored, and other courses get no diagnostic rows', () => {
  const entry = Object.values(physicsDiagnostics).flat()[0]
  const saved = { nope: { pre: { choice: 0, at: stamp(1) } }, [entry.id]: { pre: { choice: 'x', at: stamp(1) }, post: { choice: 0, at: 'never' } } }
  assert.deepEqual(diagnosticEvidence(saved, { course: 'physics', items: diagItems }), [])
  assert.deepEqual(diagnosticEvidence(null, { course: 'physics', items: diagItems }), [])
  assert.equal(evidenceFor({ course: 'python', track: tracks.python, diagnostics: everyAnswer(correct) }).filter(row => row.source === 'diagnostic').length, 0)
})

test('loadEvidence reads the physics diagnostics key from storage', () => {
  const store = { [DIAGNOSTIC_KEY]: JSON.stringify(everyAnswer(wrong)) }
  const rows = loadEvidence({ getItem: key => store[key] ?? null }, 'physics', track)
  assert.equal(rows.filter(row => row.source === 'diagnostic').length, diagItems.length)
})

test('diagnostic rows are unscored for mastery', () => {
  const rows = evidence(everyAnswer(correct))
  const report = masteryReport(rows, { now: Date.UTC(2026, 11, 20), items: track.bank, skills: track.skills })
  assert.ok(!JSON.stringify(report).includes('diagnostic'), 'mastery counted a diagnostic row')
  assert.equal(JSON.stringify(report), JSON.stringify(masteryReport([], { now: Date.UTC(2026, 11, 20), items: track.bank, skills: track.skills })))
})

test('physics entries join the registry; those with too few chances stay drafts', () => {
  const entries = Object.values(registry).filter(entry => entry.id.startsWith('phys.'))
  assert.equal(entries.length, 54)
  assert.ok(entries.every(entry => entry.items >= 1), 'every belief has at least one tagged item')
  const ready = entries.filter(entry => !entry.draft)
  assert.ok(ready.length >= 5, 'several physics beliefs are ready')
  for (const entry of ready) assert.ok(entry.items >= 3 && entry.objectives >= 2 && entry.ceiling >= 0.9, entry.id)
  // Every physics belief now has enough chances (tag coverage, PR #122), so check the draft rule on a
  // copy of the index that keeps only two of one belief's items.
  const target = 'phys.motion-needs-force'
  const kept = [...index.values()].filter(entry => [...entry.tags.values()].includes(target)).slice(0, 2).map(entry => entry.key)
  const thinned = new Map([...index].filter(([key, entry]) => ![...entry.tags.values()].includes(target) || kept.includes(key)))
  assert.equal(buildRegistry(thinned)[target].draft, true, 'a belief one item short stays hidden')
})

// A learner whose every first answer picks the distractor written for one belief.
function picksOnly(id) {
  const rows = []
  let n = 0
  for (const entry of index.values()) {
    const response = [...entry.tags].find(([, tag]) => tag === id)?.[0]
    if (response === undefined) continue
    rows.push({ id: 'seed-' + n, item: entry.key, objective: entry.objective, first: true, ok: false, response, at: Date.UTC(2026, 11, 1) + 3600000 * n++ })
  }
  return rows
}

test('a learner who keeps choosing a ready physics belief’s distractor is named; draft beliefs never are', () => {
  for (const entry of Object.values(registry).filter(entry => entry.id.startsWith('phys.'))) {
    const row = diagnose(picksOnly(entry.id), { index, registry }).find(found => found.misconception === entry.id)
    assert.equal(row.status, entry.draft ? 'suspected' : 'named', entry.id)
  }
})

test('through storage: chapter-check answers alone name a belief whose chances are all diagnostics', () => {
  const id = 'phys.motion-needs-force'
  const chances = [...index.values()].filter(entry => [...entry.tags.values()].includes(id))
  assert.ok(chances.length >= 3 && chances.every(entry => entry.key.includes('#')), 'this belief is probed only by chapter checks')
  const saved = {}
  for (const row of picksOnly(id)) {
    const [diagId, stage] = row.item.replace(/@1$/, '').split('#')
    saved[diagId] = { ...saved[diagId], [stage]: { choice: Number(row.response), sure: 'certain', at: new Date(row.at).toISOString() } }
  }
  const row = diagnose(evidence(saved), { index, registry }).find(found => found.misconception === id)
  assert.equal(row.status, 'named')
  assert.ok(row.hits.length >= 3)
  assert.ok(new Set(row.hits.map(hit => hit.objective)).size >= 2, 'hits span at least two lesson blocks')
})

test('an all-correct physics learner is never named, through the chapter checks', () => {
  const found = diagnose(evidence(everyAnswer(correct)), { index, registry })
  assert.deepEqual(found.filter(row => row.status !== 'none'), [])
})

test('a learner who gets only the first answer wrong on one belief is suspected, not named', () => {
  const entry = Object.values(physicsDiagnostics).flat().find(item => registry[item.misconception]?.items >= 3)
  const saved = everyAnswer(correct)
  saved[entry.id].pre.choice = wrong(entry.pre)
  const found = diagnose(evidence(saved), { index, registry })
  assert.ok(found.every(row => row.status !== 'named'))
  assert.ok(found.some(row => row.status === 'suspected'))
})
