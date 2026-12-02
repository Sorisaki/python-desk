import { projectsForUnit, projectURL } from './python-projects.mjs'
import { tracks } from './tracks.mjs'
import { createLearnStore } from './learn-model.mjs'
import { contentKey, lessonLink, quizLink } from './course.mjs'
import { keyOfEvent } from './model.mjs'
import { studies, studyShelf } from './field-studies.mjs'
import { applicationReadiness, mathPracticeURL, MATH_PREFIX, PYTHON_PREFIX, strands } from './math-model.mjs'
import { courseArt } from './course-art.mjs'
import { createAtlas } from './roadmap-atlas.mjs'
import { roadmapCourses, unitProgress } from './roadmap-graph.mjs'

export function roadmapEvidence(course, units, events, results) {
  const tried = new Set(events.filter(event => event.action === 'response' && event.grade).map(event => event.item))
  const correct = new Set(events.filter(event => event.action === 'response' && event.grade?.ok === true &&
    !event.grade.selfReview).map(event => event.item))
  const firstResults = new Map(results.filter(result => result.kind === 'first').map(result => [
    contentKey({ id: result.quiz, version: result.version }), result
  ]))
  const submissions = new Map(firstResults)
  for (const result of results) {
    const key = contentKey({ id: result.quiz, version: result.version })
    if (result.kind === 'practice' && !submissions.has(key)) submissions.set(key, result)
  }
  const quizEvidence = form => form ? { quiz: firstResults.get(contentKey(form)), submission: submissions.get(contentKey(form)) } : {}
  return units.map(unit => {
    const chapters = unit.members.map(course.findChapter).filter(Boolean).map(chapter => {
      const blocks = chapter.blocks.map(block => ({
        block, tried: tried.has(contentKey(block.checkpoint)), correct: correct.has(contentKey(block.checkpoint))
      }))
      return { chapter, blocks, ...quizEvidence(chapter.quiz) }
    })
    const blocks = chapters.flatMap(chapter => chapter.blocks)
    return {
      unit, chapters, total: blocks.length, tried: blocks.filter(block => block.tried).length,
      correct: blocks.filter(block => block.correct).length, ...quizEvidence(unit.quiz)
    }
  })
}

export function nextRoadmapStep(evidence) {
  for (const row of evidence) {
    for (const { chapter, blocks, submission } of row.chapters) {
      const pending = blocks.find(block => !block.tried)
      if (pending) return {
        unit: row.unit, title: pending.block.objective,
        href: lessonLink(chapter, pending.block), checkpoint: pending.block.checkpoint, label: 'Study this block', reason: chapter.title + ' · Next checkpoint to try'
      }
      if (chapter.quiz && !submission) return {
        unit: row.unit, title: chapter.quiz.title, href: quizLink(chapter.quiz), label: 'Open quiz',
        reason: 'You’ve tried each checkpoint in this chapter.'
      }
    }
    if (row.unit.quiz && !row.submission) return {
      unit: row.unit, title: row.unit.quiz.title, href: quizLink(row.unit.quiz), label: 'Open unit quiz',
      reason: 'You’ve tried the checkpoints and submitted the chapter quizzes in this unit.'
    }
  }
}

export function readCourseView(descriptor, storage) {
  const { course, units, path, prefix } = descriptor
  const store = createLearnStore(storage, prefix)
  const evidence = roadmapEvidence(course, units, store.checkpoints(), store.results())
  const position = store.progress()
  const saved = course.findChapter(position.last)
  const activeUnit = saved && units.find(unit => unit.members.includes(saved.id))
  const resumeBlock = activeUnit && saved.blocks.find(block => block.id === position.chapters?.[contentKey(saved)])
  const destination = activeUnit && lessonLink(saved, resumeBlock)
  const next = nextRoadmapStep(evidence)
  const draftAtNext = next?.checkpoint && store.checkpointDraft(next.checkpoint) !== null
  const nextHref = next && path + next.href + (draftAtNext ? '/checkpoint' : '')
  return { ...descriptor, evidence, activeUnit, destination, next, nextHref, draftAtNext, resumeHref: destination && path + destination }
}

export function createRoadmap({ main, heading, escape, storage }) {
  const atlas = createAtlas({ main, escape })
  const courses = roadmapCourses()
  const openUnits = new Map()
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
  function render(key, fallback, detail, located) {
    const cached = new Map()
    function courseView(id) {
      if (cached.has(id)) return cached.get(id)
      const data = courses.find(course => course.id === id)
      if (!data) return
      const view = readCourseView(data, storage)
      cached.set(id, view)
      return view
    }
    const current = courseView(key)
    if (!current) return atlas.render({ mode: key === 'index' || (key === 'system' && detail === 'algorithms') ? key : 'map', key: detail,
      fallback, located, courses, courseView, readiness: connections() })
    const { id, title, path, units, evidence, activeUnit, destination, next, nextHref, draftAtNext } = current
    const open = openUnits.get(id) ?? new Set()
    if (units.some(unit => unit.id === detail)) open.add(detail)
    openUnits.set(id, open)
    const total = evidence.reduce((sum, row) => sum + row.total, 0)
    const tried = evidence.reduce((sum, row) => sum + row.tried, 0)
    const correct = evidence.reduce((sum, row) => sum + row.correct, 0)
    const sameBlock = destination && next?.href === destination
    const pythonProjects = id === 'python'
    const verified = correct === 1 ? '1 verified correct answer' : correct + ' checkpoints with verified correct answers'
    const quiz = (form, result, label) => form ? link(path + quizLink(form, result ? encodeURIComponent(result.id) : undefined),
      result?.kind === 'first' ? label + ' · ' + result.score + '/' + result.total : result ? label + ' · Current form submitted' : label) : ''
    main.innerHTML = heading('Roadmap', 'Explore the course sequence and see where your work leads.') +
      '<nav class="roadmap-courses" aria-label="Roadmap course"><a class="roadmap-back" href="#roadmap/map/' + id + '">← Constellation</a>' +
      courses.map(({ id: key, title: name }) =>
        '<a href="#roadmap/' + key + '"' + (id === key ? ' aria-current="page"' : '') + '>' + escape(name) + '</a>').join('') + '</nav>' +
      '<div class="roadmap-map" data-course="' + id + '"><div class="roadmap-masthead">' +
      '<section class="roadmap-overview" aria-labelledby="roadmap-course-title"><div><h2 id="roadmap-course-title" tabindex="-1">' + escape(title) + '</h2>' +
        '<p class="roadmap-evidence"><strong>' + tried + ' of ' + total + ' checkpoints tried</strong></p>' + bar(tried, total, title + ' checkpoints tried') +
        '<p class="small muted">' + verified + '</p>' + link('#roadmap/' + id + '/unlocks', 'View cross-course unlocks') +
        '</div>' + (units[0] ? courseArt(next?.unit.id ?? units[0].id) : '') + '</section>' +
      '<section class="roadmap-next" aria-label="Roadmap next step">' +
      (next ? '<p class="kicker">Next step in course order</p><h2>' + escape(next.title) + '</h2><p>' + escape(next.reason) + '</p>' +
        '<div class="actions">' + link(nextHref, draftAtNext ? 'Resume checkpoint' : next.label, 'button primary') +
        (destination && !sameBlock ? link(path + destination, 'Resume lesson') : '') + '</div>' :
        (total ? '<h2>Course checkpoints and quizzes attempted</h2><p>Revisit a result or choose a project, application, or visual investigation.</p>' :
          '<h2>No lesson sequence yet</h2><p>Course units will appear here as lessons are added.</p>') +
        '<div class="actions">' + link(path + '#progress', 'Review results', 'button primary') +
        (destination ? link(path + destination, 'Resume lesson') : '') + '</div>') + '</section></div>' +
      '<div class="roadmap-layout"><section aria-labelledby="roadmap-units"><h2 id="roadmap-units">Course units</h2><ol class="roadmap-trail" role="list">' +
      evidence.map((row, index) => {
        const { unit, chapters, total, tried, correct, submission } = row
        const complete = unitProgress(row) === 'complete'
        return '<li><details class="roadmap-unit" data-unit="' + escape(unit.id) + '"' + (open.has(unit.id) ? ' open' : '') +
        (unit === next?.unit ? ' data-next' : '') + (complete ? ' data-complete' : '') + '><summary>' +
        '<span class="roadmap-unit-position" aria-label="Unit ' + (index + 1) + '">' + (index + 1) + '</span>' +
        courseArt(unit.id) + '<span class="roadmap-unit-copy"><strong>' + escape(unit.title) + '</strong>' +
        '<span class="roadmap-unit-chapters">' + escape(chapters.map(({ chapter }) => chapter.title).filter(name => name !== unit.title).join(' · ')) + '</span>' +
        '<small>' + tried + '/' + total + ' tried · ' + correct + ' correct' +
        (complete ? ' <span class="roadmap-marker">✓ Sequence complete</span>' : unit === next?.unit ?
          ' <span class="roadmap-marker">Next step</span>' : unit === activeUnit ? ' <span class="roadmap-marker">Last visited</span>' : '') + '</small></span>' +
        '<span class="roadmap-chevron" aria-hidden="true"></span></summary><div class="roadmap-unit-detail">' +
        bar(tried, total, unit.title + ' checkpoints tried') +
        chapters.map(({ chapter, blocks, submission }) => '<section><h3>' + escape(chapter.title) + '</h3><ul>' +
          blocks.map(({ block, tried, correct }) => '<li>' + link(path + lessonLink(chapter, block), block.objective) +
            '<span>' + (correct ? 'Verified correct' : tried ? 'Tried' : 'Available') + '</span></li>').join('') +
        '</ul>' + quiz(chapter.quiz, submission, 'Chapter quiz') + '</section>').join('') +
        quiz(unit.quiz, submission, 'Unit quiz') +
        (pythonProjects ? projectsForUnit(unit.id).map(([key, plan]) => '<div class="roadmap-project-link">' +
          link(path + projectURL(key), plan.title) + '</div>').join('') : '') + '</div></details></li>'
      }).join('') +
      '</ol><p class="small muted">A unit sequence is complete once every checkpoint has been tried and the current form of every listed quiz has been submitted. Correct answers and first quiz scores appear separately.</p></section>' +
      '<section class="roadmap-connections"><h2 id="roadmap-unlocks" tabindex="-1">Cross-course unlocks</h2><p>Fresh applications use a Maths result and independent Python evidence.</p>' +
      connections() + '</section></div></div>' +
      studyShelf(studies.filter(study => study.lessons.some(lesson => units.some(unit => unit.members.includes(lesson[2])))), '', path)
    main.querySelector('.roadmap-courses').setAttribute('data-selected', id)
    main.querySelectorAll('.roadmap-unit').forEach(unit => unit.addEventListener('toggle', () => {
      if (unit.open) open.add(unit.dataset.unit)
      else open.delete(unit.dataset.unit)
    }))
  }
  return { render, dispose: atlas.dispose }
}

