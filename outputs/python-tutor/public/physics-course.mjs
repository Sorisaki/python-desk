import { makeCourse } from './course.mjs'
import { block, choice, unit, versioned } from './studio-defs.mjs'
import { motionUnit, graphTask, displacementTask, kinematicsTask } from './physics-motion.mjs'
import { forcesUnit, forceTask } from './physics-forces.mjs'
import { conservationUnit, collisionTask, elasticTask, energyDropTask } from './physics-conservation.mjs'
import { equilibriumUnit, balanceTask, torqueLab, torqueTask, supportsTask } from './physics-equilibrium.mjs'
import { rigidBodiesUnit, rodTask } from './physics-rigid-bodies.mjs'
import { oscillatorsUnit, damperTask } from './physics-oscillators.mjs'
import { coupledOscillatorsUnit, modeTask } from './physics-coupled-oscillators.mjs'
import { waveEquationUnit, junctionTask } from './physics-wave-equation.mjs'
import { waveMotionUnit, crestTask, waveArrivalLab, wavelengthTask } from './physics-wave-motion.mjs'
import { waveInterferenceUnit, harmonicTask, waveOverlapLab } from './physics-wave-interference.mjs'
import { electricFieldsUnit, fieldTask, balancePointTask } from './physics-electric-fields.mjs'
import { circuitsUnit, circuitTask, circuitLab } from './physics-circuits.mjs'
import { magneticFieldsUnit, magneticTask } from './physics-magnetic-fields.mjs'
import { inductionUnit, inductionTask, inductionLab, lightTask } from './physics-induction.mjs'
import { physicsProblems } from './physics-problems.mjs'
import { mechanicsCode, mechanicsProblems } from './physics-problems-mechanics.mjs'
import { mechanicsHard } from './physics-mechanics-hard.mjs'
import { wavesCode, wavesProblems } from './physics-problems-waves.mjs'
import { emCode, emProblems } from './physics-problems-em.mjs'
import { physicsCheckTags, physicsDiagnostics } from './misconceptions-physics.mjs'
import { circuitPhysicsBank } from './capstone-circuit.mjs'
import { physicsQuizExtras, physicsQuizExtraVersions } from './physics-quiz-extra.mjs'
import { mathsProblems } from './physics-math-practice.mjs'
import { simProblems } from './physics-problems-sims.mjs'

export const physicsTopics = [
  { title: 'Mechanics', units: [motionUnit, forcesUnit, conservationUnit, equilibriumUnit, rigidBodiesUnit] },
  { title: 'Wave mechanics', units: [waveMotionUnit, oscillatorsUnit, coupledOscillatorsUnit, waveInterferenceUnit, waveEquationUnit] },
  { title: 'Electricity and magnetism', units: [electricFieldsUnit, circuitsUnit, magneticFieldsUnit, inductionUnit] }
]
export const physicsUnits = physicsTopics.flatMap(topic => topic.units)
export const physicsBook = {
  title: 'Physics',
  introduction: 'Study motion, waves, electricity and magnetism. Use the maths in each lesson to derive a prediction and test it against a physical model.',
  groups: physicsTopics.map(topic => ({ title: topic.title, chapters: topic.units.map(unit => unit.id) })),
  start: 'Start with motion if you are new to physics. You can also begin at Wave mechanics or Electricity and magnetism. You can read the chapters, do their checkpoints, and solve the core problems without writing Python.',
  chapters: physicsUnits.map(chapter => ({ ...chapter, lesson: chapter.parts[0].id, diagnostic: physicsDiagnostics[chapter.id],
    parts: chapter.parts.map(part => {
      const [prompt, choices, correct, explain] = part.check
      return { ...part, check: { prompt, choices, correct, explain } }
    })
  }))
}

export const physicsTrack = {
  language: 'Physics',
  bank: [graphTask, displacementTask, forceTask, collisionTask, balanceTask, torqueLab, torqueTask, supportsTask, rodTask, crestTask, damperTask, modeTask, junctionTask, waveArrivalLab, harmonicTask, waveOverlapLab,
    fieldTask, circuitTask, circuitLab, magneticTask, inductionTask, inductionLab, lightTask, kinematicsTask, elasticTask, balancePointTask, wavelengthTask, energyDropTask, ...physicsProblems,
    ...mechanicsProblems, ...mechanicsCode, ...mechanicsHard, ...wavesProblems, ...wavesCode, ...emProblems, ...emCode, ...simProblems, ...circuitPhysicsBank, ...mathsProblems],
  skills: physicsUnits.map(({ id, title, intro, requires }, i) => ({
    id, title, summary: intro, requires: requires ?? (i ? [physicsUnits[i - 1].id] : [])
  })),
  course: makeCourse(physicsUnits.map(({ id, title, parts, practice, quiz }) => versioned(id, {
    title, practice, blocks: parts.map(part => ({
      ...block(
        part.id,
        part.title,
        part.lesson,
        {},
        {
          ...choice(part.id + '-check', part.id, ...part.check),
          ...(part.mistakes ? { mistakes: part.mistakes } : {}),
          ...(physicsCheckTags[part.id + '-check'] ? { misconceptions: physicsCheckTags[part.id + '-check'] } : {})
        }
      ),
      ...(part.teaching ? { teaching: part.teaching } : {})
    })),
    quiz: versioned(id + '-quiz', { title: title + ' quiz', chapter: id,
      items: quiz.map(item => physicsCheckTags[item.id] ? { ...item, misconceptions: physicsCheckTags[item.id] } : item) })
  })), physicsUnits.map(({ id, title }) => ({
    ...unit(id + '-unit', title, [id]),
    // A separate form, so a learner who already took the chapter quiz answers these as first attempts.
    ...(physicsQuizExtras[id] ? { quiz: versioned(id + '-ideas', { version: physicsQuizExtraVersions[id] ?? 1, title: title + ': ideas check', unit: id + '-unit', items: physicsQuizExtras[id] }) } : {})
  })))
}
