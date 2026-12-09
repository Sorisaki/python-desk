// Cross-course capstones: projects whose milestones are Practice tasks in more than one course.
// Each milestone stays an ordinary task in its own track, so grades, drafts and review timing use the
// existing learner record. This module only joins them up: it lists the milestones, checks that every
// prerequisite lesson is live, and reads each track's log to show progress. It never writes records.
// Plan and the other four capstones: research/roadmap-plan/cross-course-capstones.md.
import { tracks } from './tracks.mjs'
import { taskKey } from './bank.mjs'
import { contentKey } from './course.mjs'
import { courseArt } from './course-art.mjs'
import { crcCapstone } from './capstone-crc.mjs'
import { circuitCapstone } from './capstone-circuit.mjs'

export const capstones = [crcCapstone, circuitCapstone]

// Where each track lives and where its Practice log is kept.
export const trackPlaces = {
  python: { path: '/', prefix: 'python-desk.v1.', label: 'Python' },
  c: { path: '/c', prefix: 'python-desk.c.v1.', label: 'C' },
  math: { path: '/math', prefix: 'python-desk.math.v1.', label: 'Maths' },
  physics: { path: '/physics', prefix: 'python-desk.physics.v1.', label: 'Physics' },
  cpp: { path: '/cpp', prefix: 'python-desk.cpp.v1.', label: 'C++' }
}
// Journey course IDs that show a capstone. Maths strands share one track.
const journeyCourses = { crc32: ['discrete', 'number-theory', 'c'], circuit: ['physics', 'linear', 'calculus'] }
const shelfTracks = { crc32: ['math', 'c'], circuit: ['physics', 'math'] }

export const capstoneURL = (id, path = '') => path + '#capstone/' + id
export const findCapstone = id => capstones.find(capstone => capstone.id === id)
export const milestoneURL = milestone => trackPlaces[milestone.track].path + '#practice/' + taskKey(milestone.task)

// The capstone and milestone number that a Practice task belongs to, if any.
export function milestoneOf(task) {
  for (const capstone of capstones) {
    const index = capstone.milestones.findIndex(milestone => milestone.task.id === task?.id && milestone.task.skill === task?.skill)
    if (index >= 0) return { capstone, index, milestone: capstone.milestones[index] }
  }
}

// A prerequisite lesson, found in whichever track teaches it.
export function lessonFor(blockId) {
  for (const [trackId, place] of Object.entries(trackPlaces)) {
    const found = tracks[trackId]?.course.objectiveFor(blockId)
    if (found) return { ...found, trackId, href: place.path + '#learn/' + contentKey(found.chapter) + '/' + blockId }
  }
}

// Every need must name live lessons. Returns the IDs that do not resolve.
export function missingLessons(capstone) {
  return capstone.needs.flatMap(need => need.lessons).filter(id => !lessonFor(id))
}

// Read-only: the latest grade outcome of each milestone from its own track's log.
export function milestoneProgress(capstone, storage) {
  const logs = new Map()
  const log = trackId => {
    if (!logs.has(trackId)) {
      let rows
      try { rows = JSON.parse(storage.getItem(trackPlaces[trackId].prefix + 'events') ?? '[]') } catch { rows = [] }
      logs.set(trackId, Array.isArray(rows) ? rows : [])
    }
    return logs.get(trackId)
  }
  return capstone.milestones.map(milestone => {
    const mine = log(milestone.track).filter(event => event.exercise === milestone.task.id && event.variant === milestone.task.variant)
    const grades = mine.filter(event => event.type === 'grade')
    const state = grades.some(event => event.outcome === 'pass') ? 'passed' :
      grades.length ? 'tried' : mine.some(event => event.type === 'example') && milestone.task.kind === 'worked' ? 'read' : 'open'
    return { milestone, state }
  })
}

export function capstoneShelf({ course, track, path = '', escape = String }) {
  const shown = capstones.filter(capstone => (course && journeyCourses[capstone.id]?.includes(course)) ||
    (track && shelfTracks[capstone.id]?.includes(track)))
  if (!shown.length) return ''
  return '<section class="field-shelf capstone-shelf" aria-label="Capstone projects"><h2>Capstone projects</h2><div>' +
    shown.map(capstone => '<a href="' + escape(capstoneURL(capstone.id, path)) + '">' + courseArt('capstone-' + capstone.id) +
      '<span><strong>' + escape(capstone.title) + '</strong><small>' + escape(capstone.subjects) + ' · ' +
      capstone.milestones.length + ' milestones</small></span><b aria-hidden="true">→</b></a>').join('') + '</div></section>'
}

const stateText = { passed: 'Passed', tried: 'Tried, not passed yet', read: 'Read', open: 'Not started' }

export function capstonePage(capstone, { storage, escape, heading, breadcrumbs }) {
  const progress = milestoneProgress(capstone, storage)
  const done = progress.filter(row => row.state === 'passed' || row.state === 'read').length
  const next = progress.find(row => row.state !== 'passed' && row.state !== 'read')
  const paragraphs = list => list.map(text => '<p>' + escape(text) + '</p>').join('')
  const needs = capstone.needs.map(need => '<li><span>' + escape(need.need) + '</span> ' + need.lessons.map(id => {
    const lesson = lessonFor(id)
    return lesson ? '<a href="' + escape(lesson.href) + '">' + escape(lesson.block.objective ?? id) + '</a>' : escape(id)
  }).join(' · ') + '</li>').join('')
  const milestones = progress.map(({ milestone, state }, index) =>
    '<li class="capstone-milestone" data-state="' + state + '"><div><small>' + (index + 1) + ' · ' + escape(milestone.step) + '</small>' +
    '<a href="' + escape(milestoneURL(milestone)) + '"><strong>' + escape(milestone.task.title) + '</strong></a>' +
    '<p>Checked against: ' + escape(milestone.oracle) + '</p></div><span class="capstone-state">' + stateText[state] + '</span></li>').join('')
  return heading(capstone.title, capstone.question, breadcrumbs([['Learn', '#learn'], ['Capstone']])) +
    '<article class="capstone-page">' +
    '<p class="capstone-subjects">' + escape(capstone.subjects) + ' · ' + done + ' of ' + capstone.milestones.length + ' milestones done</p>' +
    (next ? '<p class="actions"><a class="button primary" href="' + escape(milestoneURL(next.milestone)) + '">' +
      (done ? 'Continue: ' : 'Start: ') + escape(next.milestone.task.title) + '</a></p>' : '<p><strong>Every milestone is done.</strong> Finish with the reflection below.</p>') +
    '<section><h2>Why this matters</h2>' + paragraphs(capstone.why) + '</section>' +
    '<section class="capstone-idea"><h2>' + escape(capstone.idea.title) + '</h2>' + paragraphs(capstone.idea.prose) +
      '<p><em>' + escape(capstone.idea.check) + '</em></p></section>' +
    '<section><h2>Milestones</h2><p>Each milestone opens in ' + [...new Set(capstone.milestones.map(milestone => trackPlaces[milestone.track].label))].join(' or ') + ' Practice. Grades are saved in each course as usual.</p>' +
      '<ol class="capstone-milestones" role="list">' + milestones + '</ol></section>' +
    '<section><h2>Where it breaks</h2><p>Each of these is a planned failure. Predict it, make it happen, then explain it.</p><ul>' +
      capstone.breaks.map(text => '<li>' + escape(text) + '</li>').join('') + '</ul></section>' +
    '<section><h2>Before you start</h2><p>Each line is a lesson this project assumes. Revisit any that feel shaky.</p><ul class="capstone-needs">' + needs + '</ul></section>' +
    '<section><h2>Reflection</h2><p>' + escape(capstone.reflection.prompt) + '</p><details class="study-disclosure"><summary>Self-check rubric</summary><ul>' +
      capstone.reflection.rubric.map(text => '<li>' + escape(text) + '</li>').join('') + '</ul></details></section>' +
    '<section><h2>Sources</h2><ul>' + capstone.sources.map(([label, url]) => '<li><a href="' + escape(url) + '" rel="noreferrer">' + escape(label) + '</a></li>').join('') + '</ul></section>' +
    '</article>'
}

// One line on a milestone's Practice page that leads back to its capstone.
export function milestoneNote(task, escape = String) {
  const found = milestoneOf(task)
  if (!found) return ''
  const { capstone, index } = found
  return '<p class="small spaced capstone-note"><strong>Capstone milestone ' + (index + 1) + ' of ' + capstone.milestones.length + '</strong> · ' +
    '<a href="' + escape(capstoneURL(capstone.id)) + '">' + escape(capstone.title) + '</a></p>'
}
