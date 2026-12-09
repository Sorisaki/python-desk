// Registry of Physics stages by lesson block (part) id. A block with a stage gets the side-by-side
// lesson layout; every other block keeps the standard page. Add a chapter's stages here.
import { motionStages } from './physics-stages-motion.mjs'

export const physicsStages = { ...motionStages }
