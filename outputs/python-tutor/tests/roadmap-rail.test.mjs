import assert from 'node:assert/strict'
import test from 'node:test'
import { arcLength, atlasCourseRail, checkpointsLabel, progressArcs } from '../public/roadmap-atlas.mjs'
import { atlasGraph, atlasProgress, roadmapCourses } from '../public/roadmap-graph.mjs'
import { roadmapEvidence } from '../public/roadmap.mjs'

const escape = value => String(value).replace(/[&<>"']/g, char => '&#' + char.charCodeAt(0) + ';')

test('progress arcs are proportional, show a sliver once started and never exceed a full ring', () => {
  assert.equal(arcLength(0, 51), 0)
  assert.equal(arcLength(3, 0), 0)
  assert.equal(arcLength(1, 51), 3, 'one of 51 still shows a visible sliver')
  assert.equal(arcLength(17, 51), 33.3)
  assert.equal(arcLength(51, 51), 100)
  assert.equal(arcLength(60, 51), 100)
})

test('a taught star ring draws a track, a tried arc and a verified arc; planned areas draw none', () => {
  assert.equal(progressArcs({ status: 'planned' }), '')
  const fresh = progressArcs({ total: 10, tried: 0, correct: 0 })
  assert.match(fresh, /atlas-progress-track/)
  assert.doesNotMatch(fresh, /atlas-progress-tried|atlas-progress-correct/)
  const started = progressArcs({ total: 10, tried: 4, correct: 1 })
  assert.match(started, /class="atlas-progress-tried"[^>]*stroke-dasharray="40 100"/)
  assert.match(started, /class="atlas-progress-correct"[^>]*stroke-dasharray="10 100"/)
  assert.match(started, /aria-hidden="true"/)
  assert.equal(checkpointsLabel({ total: 10, tried: 4 }), '4 of 10 checkpoints tried')
  assert.equal(checkpointsLabel({ status: 'planned' }), '')
})

function railFor(views, selected = 'python', mode = 'map') {
  const courses = roadmapCourses()
  const graph = atlasGraph(courses)
  const evidence = new Map(courses.map(course => {
    const view = views(course)
    return [course.id, atlasProgress(view.evidence, graph.byId.get(course.id))]
  }))
  return { courses, html: atlasCourseRail(courses, evidence, id => views(courses.find(course => course.id === id)), selected, escape, mode) }
}

test('the course rail lists every assembled course once, with its count and one continue link', () => {
  const { courses, html } = railFor(course => {
    const evidence = roadmapEvidence(course.course, course.units, [], [])
    return { evidence, next: { unit: course.units[0] }, nextHref: course.path + '#learn/first', family: 'code' }
  })
  assert.equal(courses.length, 7)
  for (const course of courses) {
    const card = html.match(new RegExp('<li[^>]*data-rail="' + course.id + '"[\\s\\S]*?</li>'))
    assert.ok(card, 'card for ' + course.id)
    assert.equal((html.match(new RegExp('data-rail="' + course.id + '"', 'g')) ?? []).length, 1)
    assert.match(card[0], new RegExp('href="#roadmap/map/' + course.id + '"'))
    assert.match(card[0], /0\/\d+ tried/)
    assert.match(card[0], /class="atlas-rail-go" href="[^"]*#learn\/first" aria-label="Start /)
    assert.doesNotMatch(card[0], /verified/, 'no verified count before any correct answer')
    assert.equal((card[0].match(/<a /g) ?? []).length, 2)
  }
  assert.match(html, /^<nav class="atlas-rail" aria-label="Your courses">/)
  assert.equal((html.match(/aria-current="location"/g) ?? []).length, 1)
  assert.match(html, /data-rail="python"[^>]*><a class="atlas-rail-name" href="#roadmap\/map\/python" aria-current="location"/)
  assert.doesNotMatch(html, /style=/, 'the app CSP forbids inline styles')
})

test('the rail prefers a saved lesson, then a checkpoint draft, and offers review once a course has no next step', () => {
  const python = roadmapCourses().find(course => course.id === 'python')
  const evidence = roadmapEvidence(python.course, python.units, [], [])
  const pick = view => railFor(course => course.id === 'python' ? { evidence, ...view } : { evidence: [], next: null })
    .html.match(/data-rail="python"[\s\S]*?<\/li>/)[0]
  assert.match(pick({ resumeHref: '/#learn/a', next: {}, nextHref: '/#learn/b' }), /href="\/#learn\/a" aria-label="Resume Python">Resume</)
  assert.match(pick({ next: {}, nextHref: '/#learn/b/checkpoint', draftAtNext: true }), /aria-label="Resume checkpoint Python"/)
  assert.match(pick({ next: null }), /href="#roadmap\/python" aria-label="Review course Python"/)
  assert.match(railFor(() => ({ evidence: [], next: null }), 'cpp', 'index').html, /href="#roadmap\/index\/cpp" aria-current="location"/)
})
