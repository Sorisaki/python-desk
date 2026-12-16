import { transferFigures } from './math-figures-physics-transfer.mjs'
import { appliedFigures } from './math-figures-physics-applied.mjs'
import { dynamicsPart } from './math-physics-dynamics.mjs'
import { fieldPart } from './math-physics-fields.mjs'
import { calcPart } from './math-physics-calculus.mjs'
import { systemsPart } from './math-physics-systems.mjs'
import { linearPart } from './math-physics-linear.mjs'
import { fourierPart } from './math-physics-fourier.mjs'
import { de1Part } from './math-physics-de1.mjs'
import { de2Part } from './math-physics-de2.mjs'

// One place that merges the calculus (M1), linear algebra (M2), fields, dynamics and Fourier (D4) parts of Mathematics for physics.
// math-guides, lesson-notes-math, math-figures and the strand module all read from here.
export const parts = [calcPart, linearPart, fieldPart, dynamicsPart, de1Part, de2Part, systemsPart, fourierPart]
export const physicsBlocks = parts.flatMap(part => part.blocks)
export const physicsReading = Object.assign({}, ...parts.map(part => part.reading))
export const physicsNotes = Object.assign({}, ...parts.map(part => part.notes))
export const physicsGuides = Object.assign({}, ...parts.map(part => part.guides))
export const physicsStarts = parts.flatMap(part => part.starts)
export const physicsFigures = Object.assign({}, appliedFigures, transferFigures, ...parts.map(part => part.figures))
