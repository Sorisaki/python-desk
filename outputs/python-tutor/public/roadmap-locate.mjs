import { lessonLink } from './course.mjs'
import { createLearnStore } from './learn-model.mjs'
import { roadmapEvidence } from './roadmap.mjs'
import { atlasGraph, roadmapCourses, unitLocation } from './roadmap-graph.mjs'
import { planetMark, systemLayout, systemNumbers } from './roadmap-solar.mjs'

// Answers "where does this fit?" for a lesson or Practice page with one link into the Knowledge
// constellation. It reads the assembled curriculum and the current checkpoint records only, so
// rendering a place never creates learning evidence. Removing this module and its two call sites
// restores the plain study trail.

const states = { untried: 'Not tried', tried: 'Tried', correct: 'Verified correct' }
let defaultCourses
const allCourses = () => defaultCourses ??= roadmapCourses()

// A main block, or the main block an optional extension or study names as its related objective.
function mainBlock(chapter, block) {
  return chapter.blocks.includes(block) ? block : chapter.blocks.find(entry => entry.id === block?.relatedObjective)
}

// The course star, used when an activity names no exact lesson. Maths strands share one course
// object, so a strand is chosen only when the chapter belongs to exactly one of them.
export function coursePlace({ course, chapter, courses = allCourses() }) {
  const candidates = courses.filter(entry => entry.course === course)
  const owners = candidates.length === 1 ? candidates :
    chapter ? candidates.filter(entry => entry.units.some(unit => unit.members.includes(chapter.id))) : []
  if (owners.length !== 1) return
  const [owner] = owners
  return { kind: 'course', title: owner.title, family: atlasGraph(courses).byId.get(owner.id)?.family ?? 'code',
    href: owner.path + '#roadmap/map/' + owner.id }
}

// A proven block → chapter → unit chain. A featured unit opens its star with the lesson named in the
// address; a drawn lesson system adds the planet and its number. Any other unit opens its course entry.
export function lessonPlace({ course, chapter, block, storage, courses = allCourses() }) {
  const unit = chapter && course.unitFor(chapter)
  const location = unit && unitLocation(courses, course, unit.id)
  if (!location) return coursePlace({ course, chapter, courses })
  const descriptor = courses.find(entry => entry.id === location.courseId)
  const graph = atlasGraph(courses)
  const node = graph.nodes.find(entry => entry.kind === 'unit' && entry.courseId === descriptor.id && entry.unitId === unit.id)
  const store = createLearnStore(storage, descriptor.prefix)
  const [row] = roadmapEvidence(course, [unit], store.checkpoints(), store.results())
  const target = mainBlock(chapter, block)
  const entry = target && row.chapters.flatMap(item => item.blocks).find(item => item.block === target)
  const state = entry && (entry.correct ? 'correct' : entry.tried ? 'tried' : 'untried')
  const family = node?.family ?? graph.byId.get(descriptor.id)?.family ?? 'code'
  if (!node) return { kind: 'unit', title: unit.title, family, state, href: descriptor.path + location.href }
  const lessonHref = entry && descriptor.path + lessonLink(chapter, target)
  const layout = systemLayout(node, row, { path: descriptor.path })
  const planet = layout?.planets.find(item => item.href === lessonHref)
  return {
    kind: planet ? 'planet' : 'unit', title: node.title, family, state, planet,
    number: planet && systemNumbers(layout).get(lessonHref),
    href: descriptor.path + '#roadmap/map/' + node.id + (entry ? '/' + target.id : '')
  }
}

// Practice with an authored objective locates its lesson; an unmapped activity keeps its course.
export function practicePlace({ course, task, storage, courses = allCourses() }) {
  const objective = task?.objective && course.objectiveFor(task.objective)
  if (objective) return lessonPlace({ course, ...objective, storage, courses })
  return task && coursePlace({ course, chapter: course.findChapter(task.skill), courses })
}

// Course and unit marks reuse the map's star shapes; a lesson uses its own planet.
const glyphs = {
  course: '<polygon class="place-core" points="0,-10 3,-3 10,0 3,3 0,10 -3,3 -10,0 -3,-3"/>',
  unit: '<rect class="place-core" x="-5" y="-5" width="10" height="10" rx="1" transform="rotate(45)"/>'
}
function placeMark(place) {
  if (place.planet) return planetMark(place.planet)
  return '<svg class="place-glyph" viewBox="-20 -20 40 40" focusable="false" aria-hidden="true"><circle class="place-outer" r="17"/>' +
    '<circle class="place-inner" r="12.5"/>' + glyphs[place.kind] + '</svg>'
}

// The name says what the link does and contains the visible words, so speech users can say what they see.
export function placeName(place) {
  return 'Locate in ' + place.title + (place.number ? ', lesson ' + place.number : '') + (place.state ? ', ' + states[place.state] : '')
}

export function placeLink(place, escape) {
  if (!place) return ''
  return '<a class="study-locator" href="' + escape(place.href) + '" aria-label="' + escape(placeName(place)) + '" data-kind="' + place.kind +
    '" data-family="' + escape(place.family) + '"' + (place.state ? ' data-state="' + place.state + '"' : '') + '>' +
    '<span class="study-locator-mark">' + placeMark(place) + '</span><span class="study-locator-text"><span class="study-locator-name">' + escape(place.title) + '</span>' +
    (place.number ? ' <span class="study-locator-number">' + place.number + '</span>' : '') + '</span></a>'
}

// The location control sits beside the existing study trail, joined to it by a fine connecting line.
export function studyPlace(trail, place, escape) {
  if (!place) return trail
  return '<div class="study-place">' + trail + '<span class="study-place-line" aria-hidden="true"></span>' + placeLink(place, escape) + '</div>'
}
