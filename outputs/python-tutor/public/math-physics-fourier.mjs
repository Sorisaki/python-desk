import { blocksA, readingA } from './math-physics-fourier-a.mjs'
import { blocksB, readingB } from './math-physics-fourier-b.mjs'
import { fourierNotes, fourierGuides, fourierStarts } from './math-physics-fourier-support.mjs'
import { fourierFigures } from './math-figures-physics-fourier.mjs'

// Mathematics for physics, tranche D4 (Fourier series and first PDEs). The strand module merges this part with the
// calculus (M1), linear algebra (M2) and the other differential-equation parts in math-physics-parts.mjs.
export const fourierPart = {
  blocks: [...blocksA, ...blocksB],
  reading: { ...readingA, ...readingB },
  notes: fourierNotes,
  guides: fourierGuides,
  starts: fourierStarts,
  figures: fourierFigures
}
