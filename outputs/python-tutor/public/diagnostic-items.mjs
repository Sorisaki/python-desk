// Physics chapter diagnostics, shaped as Learn choice items so the diagnosing tutor can index them.
//
// physicsDiagnostics (misconceptions-physics.mjs) holds a `pre` and a `post` question per misconception,
// answered in physics-diagnostic-ui.mjs and saved under python-desk.physics.v1.diagnostics. Each stage
// becomes one item here, keyed id '<diagId>#pre' / '<diagId>#post' at version 1, so the index key
// '<diagId>#pre@1' is exactly the item key evidence.mjs writes for that answer.
// The pre check opens a chapter, so it belongs to the chapter's first lesson block; the post check closes
// it, so it belongs to the last. That is where physics-diagnostic-ui.mjs renders them.
import { physicsDiagnostics } from './misconceptions-physics.mjs'

export const DIAGNOSTIC_VERSION = 1
export const STAGES = ['pre', 'post']
export const diagnosticItemId = (id, stage) => id + '#' + stage
export const diagnosticItemKey = (id, stage) => diagnosticItemId(id, stage) + '@' + DIAGNOSTIC_VERSION

// course: the Physics Learn course (chapters with blocks). Chapters it lacks are skipped.
export function physicsDiagnosticItems(course) {
  const items = []
  for (const chapter of course?.chapters ?? []) {
    const blocks = chapter.blocks ?? []
    const diagnostics = physicsDiagnostics[chapter.id]
    if (!diagnostics || !blocks.length) continue
    const objective = { pre: blocks[0].id, post: blocks.at(-1).id }
    for (const entry of diagnostics) for (const stage of STAGES) {
      const question = entry[stage]
      items.push({
        id: diagnosticItemId(entry.id, stage), version: DIAGNOSTIC_VERSION, kind: 'choice', objective: objective[stage],
        chapter: chapter.id, diagnostic: stage, prompt: question.prompt, options: question.choices,
        correct: question.correct, explanation: question.why, misconceptions: question.misconceptions
      })
    }
  }
  return items
}
