// Registry of Physics stages by lesson block (part) id. A block with a stage gets the side-by-side
// lesson layout; every other block keeps the standard page. Add a chapter's stages here.
import { motionStages } from './physics-stages-motion.mjs'
import { forcesStages } from './physics-stages-forces.mjs'
import { energyStages } from './physics-stages-energy.mjs'
import { oscillationStages } from './physics-stages-oscillations.mjs'
import { interferenceStages } from './physics-stages-interference.mjs'
import { emStages } from './physics-stages-em.mjs'

export const physicsStages = { ...motionStages, ...forcesStages, ...energyStages, ...oscillationStages, ...interferenceStages, ...emStages }
