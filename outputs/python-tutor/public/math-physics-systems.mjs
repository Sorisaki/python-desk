import { systemsBlocksA } from './math-physics-systems-a.mjs'
import { systemsBlocksB } from './math-physics-systems-b.mjs'
import { sysReading, sysNotes, sysGuides, sysStarts } from './math-physics-systems-support.mjs'
import { systemsFigures } from './math-figures-physics-systems.mjs'

// Mathematics for physics, tranche D3: systems and the phase plane. Spec: research/roadmap-plan/physics-de-specs.md.
export const systemsPart = {
  blocks: [...systemsBlocksA, ...systemsBlocksB],
  reading: sysReading, notes: sysNotes, guides: sysGuides, starts: sysStarts, figures: systemsFigures
}
