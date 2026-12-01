import { projectsForUnit, projectURL } from './python-projects.mjs'
import { tracks } from './tracks.mjs'
import { createLearnStore } from './learn-model.mjs'
import { contentKey, lessonLink, quizLink } from './course.mjs'
import { keyOfEvent } from './model.mjs'
import { studies, studyShelf } from './field-studies.mjs'
import { applicationReadiness, mathPracticeURL, MATH_PREFIX, PYTHON_PREFIX, strands } from './math-model.mjs'
import { courseArt } from './course-art.mjs'

const courses = [
  ['python', 'Python', '/', PYTHON_PREFIX],
  ['cpp', 'C++', '/cpp', 'python-desk.cpp.v1.'],
  ...strands.map(strand => [strand.id, strand.title, '/math', MATH_PREFIX]),
  ['physics', 'Physics', '/physics', 'python-desk.physics.v1.']
]

export function roadmapEvidence(course, units, events, results) {
  const tried = new Set(events.filter(event => event.action === 'response' && event.grade).map(event => event.item))
  const correct = new Set(events.filter(event => event.action === 'response' && event.grade?.ok === true &&
    !event.grade.selfReview).map(event => event.item))
  const firstResults = new Map(results.filter(result => result.kind === 'first').map(result => [
    contentKey({ id: result.quiz, version: result.version }), result
  ]))
  return units.map(unit => {
    const chapters = unit.members.map(id => {
      const chapter = course.findChapter(id)
      const blocks = chapter.blocks.map(block => ({
        block, tried: tried.has(contentKey(block.checkpoint)), correct: correct.has(contentKey(block.checkpoint))
      }))
      return { chapter, blocks, quiz: chapter.quiz && firstResults.get(contentKey(chapter.quiz)) }
    })
    const blocks = chapters.flatMap(chapter => chapter.blocks)
    return {
      unit, chapters, total: blocks.length, tried: blocks.filter(block => block.tried).length,
      correct: blocks.filter(block => block.correct).length, quiz: unit.quiz && firstResults.get(contentKey(unit.quiz))
    }
  })
}

export function nextRoadmapStep(evidence) {
  for (const row of evidence) {
    for (const { chapter, blocks, quiz } of row.chapters) {
      const pending = blocks.find(block => !block.tried)
      if (pending) return {
        unit: row.unit, title: pending.block.objective,
        href: lessonLink(chapter, pending.block), checkpoint: pending.block.checkpoint, label: 'Study this block', reason: chapter.title + ' · Next checkpoint to try'
      }
      if (chapter.quiz && !quiz) return {
        unit: row.unit, title: chapter.quiz.title, href: quizLink(chapter.quiz), label: 'Open quiz',
        reason: 'You’ve tried each checkpoint in this chapter.'
      }
    }
    if (row.unit.quiz && !row.quiz) return {
      unit: row.unit, title: row.unit.quiz.title, href: quizLink(row.unit.quiz), label: 'Open unit quiz',
      reason: 'You’ve tried the checkpoints and submitted the chapter quizzes in this unit.'
    }
  }
}

export function createRoadmap({ main, heading, escape, storage }) {
  const link = (href, text, css = '') => '<a class="' + css + '" href="' + escape(href) + '">' + escape(text) + '</a>'
  const bar = (value, total, label) =>
    '<progress value="' + value + '" max="' + Math.max(1, total) + '" aria-label="' + escape(label) + '"></progress>'
  function connections() {
    const mathResults = createLearnStore(storage, MATH_PREFIX).results()
    const events = prefix => JSON.parse(storage.getItem(prefix + 'events') ?? '[]')
    return strands.map(strand => {
      const proof = applicationReadiness(strand, mathResults, events(MATH_PREFIX), events(PYTHON_PREFIX))
      const count = Number(Boolean(proof.math)) + Number(Boolean(proof.python))
      const gate = (label, need, evidence, href, lesson) => '<li><span>' + (evidence ? '✓ Verified' : '○ Check needed') +
        '</span><strong>' + label + '</strong><p>' + escape(need) + '</p>' +
        '<div class="actions">' + link(lesson, 'Study the lesson') +
        (href ? link(href, evidence ? 'View result' : 'Open check') : '') + '</div></li>'
      const mathLink = proof.math ? '/math' + quizLink({ id: proof.math.quiz, version: proof.math.version }, encodeURIComponent(proof.math.id)) :
        proof.nextMath && '/math' + quizLink(proof.nextMath)
      const pythonLink = proof.python ? (proof.pythonSource === 'python' ? '/' : '/math') + '#practice/' +
        keyOfEvent(proof.python) + '/' + encodeURIComponent(proof.python.id) :
        proof.nextPython && mathPracticeURL(proof.nextPython)
      const math = tracks.math.course.objectiveFor(strand.mathObjective)
      const python = tracks.python.course.objectiveFor(strand.pythonObjectives[0])
      return '<section class="card roadmap-bridge"><h3>' + escape(strand.application.title) + '</h3><p><strong>' +
        (proof.ready ? 'Ready to start' : count + ' of 2 prerequisites verified') + '</strong></p>' +
        bar(count, 2, 'Verified prerequisites for ' + strand.application.title) + '<ul>' +
        gate(strand.title, strand.mathNeeds, proof.math, mathLink, '/math' + lessonLink(math.chapter, math.block)) +
        gate('Python', strand.pythonNeeds, proof.python, pythonLink, '/' + lessonLink(python.chapter, python.block)) + '</ul>' +
        link(mathPracticeURL(strand.application), proof.ready ? 'Open fresh application' : 'See readiness and guided practice', proof.ready ? 'button primary' : 'button') + '</section>'
    }).join('')
  }
  function render(key, fallback) {
    const current = courses.find(course => course[0] === key) ?? courses.find(course => course[0] === fallback) ?? courses[0]
    const [id, title, path, prefix] = current
    const course = tracks[path.slice(1) || 'python'].course
    const units = id === 'linear' || id === 'calculus' ? course.units.filter(unit => unit.id === 'math-unit-' + id) : course.units
    const store = createLearnStore(storage, prefix)
    const evidence = roadmapEvidence(course, units, store.checkpoints(), store.results())
    const total = evidence.reduce((sum, row) => sum + row.total, 0)
    const tried = evidence.reduce((sum, row) => sum + row.tried, 0)
    const correct = evidence.reduce((sum, row) => sum + row.correct, 0)
    const position = store.progress()
    const saved = course.findChapter(position.last)
    const relevant = saved && units.some(unit => unit.members.includes(saved.id))
    const destination = relevant ? lessonLink(saved) : ''
    const resumeBlock = relevant && saved.blocks.find(block => block.id === position.chapters[contentKey(saved)])
    const next = nextRoadmapStep(evidence)
    const sameBlock = resumeBlock && next?.href === lessonLink(saved, resumeBlock)
    const draftAtNext = next?.checkpoint && store.checkpointDraft(next.checkpoint) !== null
    const pythonProjects = id === 'python'
    const verified = correct === 1 ? '1 verified correct answer' : correct + ' checkpoints with verified correct answers'
    const quiz = (form, result, label) => form ? link(path + quizLink(form, result ? encodeURIComponent(result.id) : undefined),
      result ? label + ' · ' + result.score + '/' + result.total : label) : ''
    main.innerHTML = heading('Roadmap', 'Explore the course sequence and see where your work leads.') +
      '<nav class="roadmap-courses" aria-label="Roadmap course">' + courses.map(([key, name]) =>
        '<a href="#roadmap/' + key + '"' + (id === key ? ' aria-current="page"' : '') + '>' + escape(name) + '</a>').join('') + '</nav>' +
      '<div class="roadmap-map" data-course="' + id + '"><div class="roadmap-masthead">' +
      '<section class="roadmap-overview" aria-labelledby="roadmap-course-title"><div><h2 id="roadmap-course-title" tabindex="-1">' + escape(title) + '</h2>' +
        '<p class="roadmap-evidence"><strong>' + tried + ' of ' + total + ' checkpoints tried</strong></p>' + bar(tried, total, title + ' checkpoints tried') +
        '<p class="small muted">' + verified + '</p>' + link('#roadmap/' + id + '/unlocks', 'View cross-course unlocks') +
        '</div>' + courseArt(next?.unit.id ?? units[0].id) + '</section>' +
      '<section class="roadmap-next" aria-label="Roadmap next step">' +
      (next ? '<p class="kicker">Next step in course order</p><h2>' + escape(next.title) + '</h2><p>' + escape(next.reason) + '</p>' +
        '<div class="actions">' + link(path + next.href + (draftAtNext ? '/checkpoint' : ''), draftAtNext ? 'Resume checkpoint' : next.label, 'button primary') +
        (destination && !sameBlock ? link(path + destination, 'Resume lesson') : '') + '</div>' :
        '<h2>Course checkpoints and quizzes attempted</h2><p>Revisit a result or choose a project, application, or visual investigation.</p>' +
        '<div class="actions">' + link(path + '#progress', 'Review results', 'button primary') +
        (destination ? link(path + destination, 'Resume lesson') : '') + '</div>') + '</section></div>' +
      '<div class="roadmap-layout"><section aria-labelledby="roadmap-units"><h2 id="roadmap-units">Course units</h2><ol class="roadmap-trail" role="list">' +
      evidence.map(({ unit, chapters, total, tried, correct, quiz: result }, index) =>
        '<li><details class="roadmap-unit"' + (unit === next?.unit ? ' data-next' : '') + '><summary>' +
        '<span class="roadmap-unit-position" aria-label="Unit ' + (index + 1) + '">' + (index + 1) + '</span>' +
        courseArt(unit.id) + '<span class="roadmap-unit-copy"><strong>' + escape(unit.title) + '</strong>' +
        '<span class="roadmap-unit-chapters">' + escape(chapters.map(({ chapter }) => chapter.title).filter(name => name !== unit.title).join(' · ')) + '</span>' +
        '<small>' + tried + '/' + total + ' tried · ' + correct + ' correct' +
        (unit === next?.unit ? ' <span class="roadmap-marker">Next step</span>' : '') + '</small></span>' +
        '<span class="roadmap-chevron" aria-hidden="true"></span></summary><div class="roadmap-unit-detail">' +
        bar(tried, total, unit.title + ' checkpoints tried') +
        chapters.map(({ chapter, blocks, quiz: result }) => '<section><h3>' + escape(chapter.title) + '</h3><ul>' +
          blocks.map(({ block, tried, correct }) => '<li>' + link(path + lessonLink(chapter, block), block.objective) +
            '<span>' + (correct ? 'Verified correct' : tried ? 'Tried' : 'Available') + '</span></li>').join('') +
          '</ul>' + quiz(chapter.quiz, result, 'Chapter quiz') + '</section>').join('') +
        quiz(unit.quiz, result, 'Unit quiz') +
        (pythonProjects ? projectsForUnit(unit.id).map(([key, plan]) => '<div class="roadmap-project-link">' +
          link(path + projectURL(key), plan.title) + '</div>').join('') : '') + '</div></details></li>').join('') +
      '</ol><p class="small muted">Progress counts distinct checkpoints tried. Verified answers and first quiz results appear separately.</p></section>' +
      '<section class="roadmap-connections"><h2 id="roadmap-unlocks" tabindex="-1">Cross-course unlocks</h2><p>Fresh applications use a Maths result and independent Python evidence.</p>' +
      connections() + '</section></div></div>' +
      studyShelf(studies.filter(study => study.lessons.some(lesson => units.some(unit => unit.members.includes(lesson[2])))), '', path)
    main.querySelector('.roadmap-courses').setAttribute('data-selected', id)
  }
  return { render }
}

