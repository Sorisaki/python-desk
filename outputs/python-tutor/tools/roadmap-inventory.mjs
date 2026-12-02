// Authoring CLI. Emit the assembled curriculum for design tools without reading a learner profile.
import { pathToFileURL } from 'node:url'
import { taskKey } from '../public/bank.mjs'
import { contentKey, lessonLink, quizLink } from '../public/course.mjs'
import { fieldStudyURL, lessonAddress, studies } from '../public/field-studies.mjs'
import { mathBooks, mathReadingURL } from '../public/math-model.mjs'
import { physicsBook } from '../public/physics-course.mjs'
import { physicsBookURL } from '../public/physics-routes.mjs'
import { projectsForUnit, projectURL } from '../public/python-projects.mjs'
import { sectionForBlock, textbookURL } from '../public/python-textbook-data.mjs'
import { atlasGraph, roadmapCourses, unitLocation } from '../public/roadmap-graph.mjs'
import { roadmapEvidence } from '../public/roadmap.mjs'
import { systemLayout } from '../public/roadmap-solar.mjs'
import { tracks } from '../public/tracks.mjs'

function companionReadings(scope, descriptor, chapter, block) {
  if (scope === 'python') {
    const section = sectionForBlock(chapter.id, block.id)
    return section ? [descriptor.path + textbookURL(section.id, block.id)] : []
  }
  if (scope === 'math') return (mathBooks[descriptor.id]?.chapters ?? [])
    .filter(reading => reading.lesson === block.id).map(reading => mathReadingURL(descriptor, reading.id))
  if (scope === 'physics' && physicsBook.chapters.find(reading => reading.id === chapter.id)?.parts.some(part => part.id === block.id))
    return [physicsBookURL(chapter.id, block.id)]
  return []
}

export function roadmapInventory(courses = roadmapCourses(), scopes = tracks) {
  const graph = atlasGraph(courses)
  const units = []
  const practice = []
  for (const [scope, track] of Object.entries(scopes)) {
    const course = track.course
    const descriptors = courses.filter(entry => entry.course === course)
    if (!descriptors.length) throw Error('Missing atlas course for ' + scope)
    const chapterIds = new Set()
    const objectives = new Map()
    for (const descriptor of descriptors) {
      const { id, path } = descriptor
      for (const row of roadmapEvidence(course, descriptor.units, [], [])) {
        const unit = row.unit
        const location = unitLocation(descriptors, course, unit.id)
        if (!location) throw Error('Ambiguous unit in ' + scope + ': ' + unit.id)
        if (row.chapters.length !== unit.members.length) throw Error('Missing chapter in ' + unit.id)
        const topic = graph.nodes.find(node => node.courseId === id && node.unitId === unit.id)
        const layout = topic && systemLayout(topic, row, descriptor)
        const lessons = []
        for (const { chapter, blocks } of row.chapters) {
          if (chapterIds.has(chapter.id)) throw Error('Repeated chapter in ' + scope + ': ' + chapter.id)
          chapterIds.add(chapter.id)
          for (const { block } of blocks) {
            if (objectives.has(block.id)) throw Error('Ambiguous objective in ' + scope + ': ' + block.id)
            const href = path + lessonLink(chapter, block)
            objectives.set(block.id, href)
            const fieldStudies = studies.filter(study => study.lessons.some(entry => lessonAddress(entry) === href))
              .map(study => fieldStudyURL(study.id, href, path))
            lessons.push({ id: block.id, title: block.objective, href, chapter: contentKey(chapter),
              checkpoint: contentKey(block.checkpoint), readings: companionReadings(scope, descriptor, chapter, block), fieldStudies })
          }
        }
        units.push({ scope, courseId: id, unitId: unit.id, title: unit.title, href: path + location.href,
          topic: topic?.id ?? id, presentation: layout ? 'planets' : topic ? 'lesson-list' : 'course-detail',
          projects: scope === 'python' ? projectsForUnit(unit.id).map(([key]) => path + projectURL(key)) : [],
          chapters: unit.members, lessons, quizzes: [...row.chapters.map(entry => entry.chapter.quiz), unit.quiz]
            .filter(Boolean).map(form => path + quizLink(form)) })
      }
    }
    for (const chapter of course.chapters) {
      if (!chapterIds.has(chapter.id)) throw Error('Unplaced chapter in ' + scope + ': ' + chapter.id)
    }
    for (const task of track.bank) {
      const key = taskKey(task)
      practice.push({ scope, key, kind: task.kind, href: descriptors[0].path + '#practice/' + key,
        lesson: objectives.get(task.objective) ?? null })
    }
  }
  return { version: 1, viewport: { width: graph.width, height: graph.height }, topics: graph.nodes, connections: graph.edges, units, practice }
}

function run(args) {
  const data = roadmapInventory()
  if (args.length === 1 && args[0] === '--json') return console.log(JSON.stringify(data, null, 2))
  if (args.length === 2 && args[0] === '--lesson') {
    const matches = data.units.flatMap(unit => unit.lessons.filter(lesson => lesson.id === args[1]).map(lesson => ({
      lesson, unit: unit.href, topic: unit.topic, presentation: unit.presentation,
      unitProjects: unit.projects,
      practice: data.practice.filter(task => task.lesson === lesson.href)
    })))
    if (!matches.length) throw Error('No main lesson with ID ' + args[1])
    return console.log(JSON.stringify(matches, null, 2))
  }
  if (args.length) throw Error('Usage: node tools/roadmap-inventory.mjs [--json | --lesson BLOCK_ID]')
  for (const [scope, track] of Object.entries(tracks)) {
    const units = data.units.filter(unit => unit.scope === scope)
    const lessons = units.flatMap(unit => unit.lessons)
    const mapped = data.practice.filter(task => task.scope === scope && task.lesson)
    console.log(scope + ': ' + units.length + ' units, ' + lessons.length + ' main blocks, ' +
      mapped.length + '/' + track.bank.length + ' Practice entries with an exact lesson')
  }
  console.log(data.topics.length + ' topics, ' + data.connections.length + ' connections')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    run(process.argv.slice(2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
