import { skills as pythonSkills, bank as pythonBank, solutionNotes as pythonNotes } from './bank.mjs'
import { cppBank, cppSkills, cppNotes } from './cpp-bank.mjs'
import { pythonCourse } from './curriculum.mjs'
import { cppCourse } from './cpp-curriculum.mjs'
import { makeCourse } from './course.mjs'
import { debuggingStudies, extensions } from './extensions.mjs'
import { pythonBridge, pythonBridgeSkill, pythonBridgeBank, pythonBridgeUnit,
  cppBridge, cppBridgeSkill, cppBridgeBank, cppBridgeUnit } from './bridges.mjs'
import { pythonPractical } from './python-practical.mjs'
import { cppPractical } from './cpp-practical.mjs'
import { cppTallyChapter, cppTallySkill, cppTallyBank } from './cpp-bridge-tallies.mjs'
import { pythonCombine } from './python-combine.mjs'
import { pythonAlgorithms } from './python-algorithms.mjs'
import { pythonStructures } from './python-structures.mjs'
import { pythonStreams } from './python-streams.mjs'
import { listStateBank, listStateSkill } from './python-list-state.mjs'
import { pythonCapstone } from './python-capstone.mjs'
import { smallFunctionPractice } from './python-practice-pilot.mjs'
import { foundationsPractice } from './python-practice-foundations.mjs'
import { recordsPractice } from './python-practice-records.mjs'
import { algorithmPractice } from './python-practice-algorithms.mjs'
import { objectiveHints, taskStudy } from './python-study.mjs'
import { pythonTaskObjectives, cppTaskObjectives, withObjective } from './practice-objectives.mjs'
import { mathTrack } from './math-model.mjs'
import { physicsTrack } from './physics-course.mjs'
import { cTrack } from './c-course.mjs'

function programmingCourse(base, bridge, ...additions) {
  const core = base.chapters.map(chapter => ({ ...chapter, extension: extensions[chapter.id], study: debuggingStudies[chapter.id] }))
  return makeCourse([...core, ...bridge.chapters, ...additions.flatMap(unit => unit.chapters)],
    [...base.units, bridge.unit, ...additions.map(unit => unit.unit)])
}

export const tracks = {
  python: {
    language: 'Python', notes: pythonNotes, capstone: pythonCapstone,
    bank: [...pythonBank, ...pythonBridgeBank, ...pythonPractical.bank, ...pythonCombine.bank,
      ...pythonAlgorithms.bank, ...pythonStructures.bank, ...pythonStreams.bank, ...listStateBank, ...pythonCapstone.bank].map(withObjective(pythonTaskObjectives)).map(task => {
      const study = taskStudy[task.id]
      const hints = study?.hints ?? (task.hints.length === 1 ? objectiveHints[task.objective] ?? task.hints : task.hints)
      return study ? { ...task, objective: study.objective ?? task.objective, hints, study } :
        hints !== task.hints ? { ...task, hints } : task
    }).concat(foundationsPractice, recordsPractice, smallFunctionPractice, algorithmPractice),
    skills: [...pythonSkills, listStateSkill, pythonBridgeSkill, ...pythonPractical.skills, ...pythonCombine.skills,
      ...pythonAlgorithms.skills, ...pythonStructures.skills, ...pythonStreams.skills, pythonCapstone.skill],
    course: programmingCourse(pythonCourse, { chapters: [pythonBridge], unit: pythonBridgeUnit },
      pythonPractical, pythonCombine, pythonAlgorithms, pythonStructures, pythonStreams)
  },
  cpp: {
    language: 'C++', notes: cppNotes,
    bank: [...cppBank, ...cppBridgeBank, ...cppTallyBank, ...cppPractical.bank].map(withObjective(cppTaskObjectives)),
    skills: [...cppSkills, cppBridgeSkill, cppTallySkill, ...cppPractical.skills],
    course: programmingCourse(cppCourse, { chapters: [cppBridge, cppTallyChapter], unit: cppBridgeUnit }, cppPractical)
  },
  c: cTrack,
  math: mathTrack,
  physics: physicsTrack
}
