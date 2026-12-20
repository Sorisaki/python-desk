import { calcABlocks, calcAReading } from './math-physics-calc-a.mjs'
import { calcBBlocks, calcBReading } from './math-physics-calc-b.mjs'
import { calcNotes, calcGuides, calcStarts } from './math-physics-calc-support.mjs'
import { physicsCalculusFigures } from './math-figures-physics-calculus.mjs'
import { relaxationFigures } from './math-figures-relaxation.mjs'

// Mathematics for physics, tranche M1 (analytic calculus). The strand module merges this part with the linear algebra part (M2).
export const calcPart = {
  blocks: [...calcABlocks, ...calcBBlocks],
  reading: { ...calcAReading, ...calcBReading },
  notes: calcNotes,
  guides: calcGuides,
  starts: calcStarts,
  figures: { ...physicsCalculusFigures, ...relaxationFigures }
}
