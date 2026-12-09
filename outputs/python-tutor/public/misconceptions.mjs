// The misconception registry for every course, and the Learn item index the
// diagnosis reads. Course files own their entries (misconceptions-<course>.mjs);
// this module only joins them.
//
// Items can be tagged two ways, and both are read:
//   - in the registry's tag table, keyed by item id@version (no course file edit)
//   - on the item itself: `misconceptions: { [optionIndex or answer]: id }`
import { indexItems, chancesByMisconception, posterior, RULE } from './diagnose.mjs'
import { pythonMisconceptions, pythonTags, pythonProbes, pythonMutantTags } from './misconceptions-python.mjs'
import { cMisconceptions, cTags, cProbes } from './misconceptions-c.mjs'
import { cppMisconceptions, cppTags, cppProbes } from './misconceptions-cpp.mjs'
import { mathMisconceptions, mathTags, mathProbes } from './misconceptions-math.mjs'
import { physicsMisconceptions } from './misconceptions-physics.mjs'
import { physicsDiagnosticItems } from './diagnostic-items.mjs'

// Physics tags are not in a table here: its quiz items carry `misconceptions` already
// (physics-course.mjs merges physicsCheckTags in), and its chapter diagnostics are built as items
// by diagnostic-items.mjs, each with its own `misconceptions` map.
export const registrySets = { python: pythonMisconceptions, c: cMisconceptions, cpp: cppMisconceptions, math: mathMisconceptions, physics: physicsMisconceptions }
export const tagSets = { python: pythonTags, c: cTags, cpp: cppTags, math: mathTags }
export const probeSets = { python: pythonProbes, c: cProbes, cpp: cppProbes, math: mathProbes }

// An entry needs this many tagged items, across this many lesson blocks, and
// enough of them that picking its distractor every time reaches the naming
// threshold; below that the entry is a draft.
export const READY = Object.freeze({ items: 3, objectives: 2 })

// Every choice or short-answer Learn item of a track: checkpoints and quizzes.
export function learnItems(course) {
  const items = []
  for (const chapter of course.chapters) for (const block of chapter.blocks) {
    for (const item of [block.checkpoint, ...(block.checkpoints ?? [])]) if (item) items.push(item)
  }
  for (const quiz of course.quizzes) items.push(...quiz.items)
  return items.filter(item => ['choice', 'short'].includes(item.kind))
}

// Practice tasks whose wrong code output names a belief, as short-answer items keyed like Practice
// evidence (id@version@variant). Evidence rows carry the first failing case as the response.
export function mutantItems(tracks) {
  return (tracks.python?.bank ?? []).flatMap(task => {
    const tags = mutantTagSets[taskKeyOf(task)]
    return tags ? [{ id: task.id, version: task.version + '@' + task.variant, kind: 'short', mutant: true, objective: task.objective, misconceptions: tags }] : []
  })
}
const taskKeyOf = task => [task.id, task.version, task.variant].join('@')
const mutantTagSets = pythonMutantTags

// Every Learn item the diagnosis can read: checkpoints and quizzes, Physics chapter diagnostics, probes, and code mutants.
export function diagnosticItems(tracks) {
  return [...mutantItems(tracks), ...Object.values(tracks).flatMap(track => track.course ? learnItems(track.course) : []),
    ...physicsDiagnosticItems(tracks.physics?.course), ...Object.values(probeSets).flat()]
}

export function buildIndex(tracks) {
  const items = diagnosticItems(tracks)
  return indexItems(items, Object.assign({}, ...Object.values(tagSets)))
}

// The joined registry, with `draft` set on entries that have too few chances.
export function buildRegistry(index) {
  const offered = chancesByMisconception(index)
  const registry = {}
  for (const entries of Object.values(registrySets)) for (const [id, entry] of Object.entries(entries)) {
    const items = offered.get(id) ?? []
    const objectives = new Set(items.map(item => item.objective))
    const ceiling = posterior(items.map(item => ({ hit: true, offered: [...item.tags.values()].filter(tag => tag === id).length })))
    registry[id] = { kind: 'belief', ...entry, id, items: items.length, objectives: objectives.size, ceiling,
      draft: items.length < READY.items || objectives.size < READY.objectives || ceiling < RULE.name }
  }
  return registry
}
