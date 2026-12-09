import { projectsForUnit, projectURL } from './python-projects.mjs'
import { createLearnStore } from './learn-model.mjs'
import { contentKey, lessonLink, quizLink } from './course.mjs'
import { studies, studyShelf } from './field-studies.mjs'
import { capstoneShelf } from './capstones.mjs'
import { applicationReadiness, mathPracticeURL, MATH_PREFIX, PYTHON_PREFIX, strands } from './math-model.mjs'
import { createAtlas } from './roadmap-atlas.mjs'
import { atlasGraph, atlasProgress, roadmapCourses } from './roadmap-graph.mjs'
import { courseStars } from './roadmap-stars.mjs'
import { DEFAULTS, isFresh, schedule } from './model.mjs'
import { reviewState } from './review-model.mjs'
import { REVIEW_KEY, reviewPlan } from './review-session.mjs'
import { loadEvidence } from './evidence.mjs'
import { bindCourseSky, courseSkyPage } from './roadmap-course-sky.mjs'
import { tracks } from './tracks.mjs'
import { blockState, courseGlyph, courseRing, currentStation, firstMoments, journeyStations, logbookEntries, nearestGoal, routeMap, routeStops,
  skyPreview, stateMark, stateName, stationLabel, weekDays, weekTally } from './journey.mjs'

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

// Where the rail's course switcher sends each course, and the tallies it shows beside it.
export const courseEntry = id => ({ python: '/#learn', cpp: '/cpp#learn', c: '/c#learn', physics: '/physics#learn' })[id] ??
  '/math#learn/math-unit-' + id + '@1'

export function courseTallies(storage) {
  return roadmapCourses().map(descriptor => {
    const { evidence } = readCourseView(descriptor, storage)
    const sum = key => evidence.reduce((total, row) => total + row[key], 0)
    return { id: descriptor.id, title: descriptor.title, path: descriptor.path, href: courseEntry(descriptor.id),
      tried: sum('tried'), total: sum('total'), correct: sum('correct') }
  })
}

export function createRoadmap({ main, heading, escape, storage }) {
  const atlas = createAtlas({ main, escape })
  const courses = roadmapCourses()
  const openStation = new Map()
  const link = (href, text, css = '') => '<a class="' + css + '" href="' + escape(href) + '">' + escape(text) + '</a>'
  // Spaced review across every course: one line per course that has lessons in the schedule. Maths
  // strands share one store, so Maths is one line.
  function reviewCard(now = Date.now()) {
    const seen = new Set()
    const rows = []
    for (const descriptor of courses) {
      if (seen.has(descriptor.prefix)) continue
      seen.add(descriptor.prefix)
      const track = tracks[descriptor.id] ?? tracks.math
      if (!track?.course) continue
      let reviews = []
      try { reviews = JSON.parse(storage.getItem(descriptor.prefix + REVIEW_KEY) ?? '[]') } catch {}
      const plan = reviewPlan({ course: track.course, evidence: loadEvidence(storage, tracks[descriptor.id] ? descriptor.id : 'math', track, descriptor.prefix), reviews, now })
      if (!plan.due && !plan.next) continue
      const name = descriptor.prefix === MATH_PREFIX ? 'Maths' : descriptor.title
      rows.push('<li><strong>' + escape(name) + '</strong> ' + (plan.due ?
        link(descriptor.path + '#review', plan.due + (plan.due === 1 ? ' lesson due' : ' lessons due'), 'button') :
        '<span>Next review ' + escape(new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(plan.next.due)) + '</span>') + '</li>')
    }
    if (!rows.length) return ''
    return '<section class="journey-card journey-review" aria-labelledby="journey-review-title"><p class="journey-kicker">Spaced review</p>' +
      '<h2 id="journey-review-title">Keep what you have learned</h2><p class="journey-empty">Each lesson comes back for a short recall check ' +
      'when you are predicted to remember it nine times in ten.</p><ul role="list">' + rows.join('') + '</ul></section>'
  }
  // The three cross-course applications, once, in compact form: two readiness pips each.
  function bridges() {
    const mathResults = createLearnStore(storage, MATH_PREFIX).results()
    const events = prefix => JSON.parse(storage.getItem(prefix + 'events') ?? '[]')
    return strands.map(strand => {
      const proof = applicationReadiness(strand, mathResults, events(MATH_PREFIX), events(PYTHON_PREFIX))
      const count = Number(Boolean(proof.math)) + Number(Boolean(proof.python))
      const pip = (label, done) => '<span class="bridge-pip"' + (done ? ' data-done' : '') + '><i aria-hidden="true"></i>' + escape(label) +
        '<span class="visually-hidden">' + (done ? ' verified' : ' check needed') + '</span></span>'
      return '<li class="journey-bridge"' + (proof.ready ? ' data-ready' : '') + '><div><strong>' + escape(strand.application.title) + '</strong>' +
        '<p class="bridge-gates">' + pip('Python', proof.python) + pip(strand.title, proof.math) +
        '<span class="bridge-count">' + (proof.ready ? 'Ready' : count + ' of 2') + '</span></p></div>' +
        link(mathPracticeURL(strand.application), proof.ready ? 'Open application' : 'See readiness', proof.ready ? 'button primary' : '') + '</li>'
    }).join('')
  }
  function journey(view, courseView) {
    const { id, title, path, prefix, evidence, units, destination, next, nextHref, draftAtNext } = view
    const stations = journeyStations(evidence)
    const unitWord = evidence.length === 1 ? 'chapter' : 'unit'
    const current = currentStation(stations, next)
    const selected = stations.find(station => station.id === openStation.get(id)) ?? current
    const store = createLearnStore(storage, prefix)
    const checkpoints = store.checkpoints()
    const total = evidence.reduce((sum, row) => sum + row.total, 0)
    const tried = evidence.reduce((sum, row) => sum + row.tried, 0)
    const correct = evidence.reduce((sum, row) => sum + row.correct, 0)
    const completed = stations.filter(station => station.complete).length
    const now = Date.now()
    // Study days and this week's firsts come from every course, since a week of study can span several.
    const prefixes = [...new Set(courses.map(course => course.prefix))]
    const stores = prefixes.map(key => createLearnStore(storage, key))
    const stamps = stores.flatMap(other => [...other.checkpoints(), ...other.results()].map(event => event.at))
      .concat(prefixes.flatMap(key => JSON.parse(storage.getItem(key + 'events') ?? '[]').map(event => event.at)))
    const days = weekDays(stamps, now)
    // Only checkpoints in the current curriculum count, so an answer to a retired version never inflates the week.
    const currentItems = new Set(courses.flatMap(course => readCourseView(course, storage).evidence.flatMap(row =>
      row.chapters.flatMap(chapter => chapter.blocks.map(({ block }) => contentKey(block.checkpoint))))))
    const week = weekTally(stores.map(other => firstMoments(other.checkpoints().filter(event => currentItems.has(event.item)))), now)
    const studied = days.filter(Boolean).length
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    const goal = nearestGoal(current, unitWord)
    const sameBlock = destination && next?.href === destination
    const plural = (count, word) => count + ' ' + word + (count === 1 ? '' : 's')
    const summary = !total ? 'Lessons for this course will appear here as they are added.' :
      !tried ? 'Begin with ' + (current?.title ?? title) + '. Every checkpoint you try lights part of its ring.' :
        completed === stations.length ? 'Every ' + unitWord + ' is complete. Revisit any result below.' :
          (stations.length > 1 ? completed + ' of ' + plural(stations.length, unitWord) + ' complete. ' : plural(total - tried, 'checkpoint') + ' left to try. ') +
          (current && stations.length > 1 ? 'You are working on ' + current.title + '.' : '')
    const pips = current ? current.blocks.map(block => {
      const state = blockState(block)
      const nextOne = next?.checkpoint && block.block.checkpoint === next.checkpoint
      return '<i data-state="' + state + '"' + (nextOne ? ' data-next' : '') + '></i>'
    }).join('') : ''
    const nextCard = next ? '<p class="journey-kicker">Next step</p><h2 id="journey-next-title">' + escape(next.title) + '</h2>' +
      '<p class="journey-next-where">' + escape(next.reason) + '</p>' +
      (current?.total ? '<div class="journey-pips" role="img" aria-label="' + escape(current.title + ': ' + current.tried + ' of ' + current.total + ' checkpoints tried') + '">' + pips + '</div>' : '') +
      (goal ? '<p class="journey-goal">' + (goal.count ? '<b>' + escape(goal.text.split(' to ')[0]) + '</b> to ' + escape(goal.text.split(' to ').slice(1).join(' to ')) : escape(goal.text)) + '</p>' : '') +
      '<div class="actions">' + link(nextHref, draftAtNext ? 'Resume checkpoint' : next.label, 'button primary') +
      (destination && !sameBlock ? link(path + destination, 'Resume lesson', 'button') : '') + '</div>' :
      '<p class="journey-kicker">Next step</p><h2 id="journey-next-title">' + (total ? 'Every checkpoint and quiz tried' : 'Nothing to study yet') + '</h2>' +
      '<p class="journey-next-where">' + (total ? 'Revisit a result, or choose a project, application or field study below.' : 'Course units will appear here as lessons are added.') + '</p>' +
      '<div class="actions">' + link(path + '#progress', 'Review results', 'button primary') + (destination ? link(path + destination, 'Resume lesson', 'button') : '') + '</div>'
    const hero = '<header class="page-head journey-hero"><div class="journey-hero-main"><div class="journey-ring-wrap">' +
      courseRing(stations, escape, title + ': ' + tried + ' of ' + total + ' checkpoints tried, ' + correct + ' verified correct') +
      '<p class="journey-ring-count" aria-hidden="true"><b>' + tried + '</b><span>of ' + total + ' tried</span></p></div>' +
      '<div class="journey-intro"><p class="journey-kicker">Journey · ' + escape(title) + '</p><h1 id="roadmap-course-title" tabindex="-1">Journey</h1>' +
      '<p class="journey-summary">' + escape(summary) + '</p>' +
      '<div class="journey-week"><span class="journey-days" role="img" aria-label="' + escape('Studied on ' + plural(studied, 'day') + ' this week' +
        (studied ? ': ' + dayNames.filter((_, index) => days[index]).join(', ') : '')) + '">' +
        days.map((on, index) => '<i' + (on ? ' data-on' : '') + (index === (new Date(now).getDay() + 6) % 7 ? ' data-today' : '') + '></i>').join('') + '</span>' +
        '<span>This week: <strong>' + plural(week.tried, 'checkpoint') + ' tried</strong> · <strong>' + week.correct + ' verified</strong></span></div></div></div>' +
      '<section class="journey-next" aria-labelledby="journey-next-title">' + nextCard + '</section></header>'
    const views = courses.map(course => courseView(course.id))
    const constellations = '<section class="journey-courses" aria-labelledby="journey-courses-title"><div class="journey-row-head"><div>' +
      '<p class="journey-kicker">Your constellations</p><h2 id="journey-courses-title">Choose a course</h2></div>' +
      link('#roadmap/sky/' + id, 'See your constellation tree ↗', 'journey-map-link') + '</div><ul role="list">' + views.map(other => {
        const otherStations = journeyStations(other.evidence)
        const count = other.evidence.reduce((sum, row) => sum + row.tried, 0)
        const all = other.evidence.reduce((sum, row) => sum + row.total, 0)
        const verified = other.evidence.reduce((sum, row) => sum + row.correct, 0)
        return '<li><a href="#roadmap/' + escape(other.id) + '"' + (other.id === id ? ' aria-current="page"' : '') + ' data-course-card="' + escape(other.id) + '">' +
          courseGlyph(other.id, routeStops(otherStations).slice(0, 12)) + '<strong>' + escape(other.title) + '</strong><span>' + count + ' of ' + all + ' tried' +
          (verified ? ' · ' + verified + ' verified' : '') + '</span></a></li>'
      }).join('') + '</ul></section>'
    const stationHref = station => '#roadmap/' + id + '/' + station.id
    // A one-stop course draws its checkpoints along the route; each opens its lesson.
    const stops = routeStops(stations)
    const stopWord = stops === stations ? unitWord : 'checkpoint'
    const stopHere = stops === stations ? current : stops.find(stop => next?.checkpoint && stop.block.block.checkpoint === next.checkpoint)
    const stopHref = stop => stop.block ? path + lessonLink(stop.chapters[0].chapter, stop.block.block) : stationHref(stop)
    const quiz = (form, result, label) => form ? '<li class="journey-quiz">' + link(path + quizLink(form, result ? encodeURIComponent(result.id) : undefined),
      label + ': ' + form.title) + '<em>' + (result?.kind === 'first' ? 'First score ' + result.score + ' of ' + result.total : result ? 'Submitted' : 'Not taken') + '</em></li>' : ''
    const detail = selected ? '<div class="journey-unit" id="journey-unit" data-station="' + escape(selected.id) + '"><div class="journey-unit-head">' +
      '<h3 id="journey-unit-title" tabindex="-1">' + escape(selected.title) + '</h3><span>' + escape(stationLabel(selected)) + ' · ' + selected.correct + ' verified</span></div>' +
      '<div class="journey-chapters">' + selected.chapters.map(({ chapter, blocks, submission }) => '<section>' + (chapter.title === selected.title ? '' : '<h4>' + escape(chapter.title) +
        '<small>' + blocks.filter(block => block.tried).length + ' of ' + blocks.length + '</small></h4>') + '<ul role="list">' +
        blocks.map(block => {
          const state = blockState(block)
          const nextOne = next?.checkpoint && block.block.checkpoint === next.checkpoint
          return '<li data-state="' + state + '"' + (nextOne ? ' data-next' : '') + '><span class="journey-mark" aria-hidden="true">' + stateMark[state] + '</span>' +
            link(path + lessonLink(chapter, block.block), block.block.objective) + '<em>' + (nextOne ? 'Next · ' : '') + stateName[state] + '</em></li>'
        }).join('') + quiz(chapter.quiz, submission, 'Chapter quiz') + '</ul></section>').join('') + '</div>' +
      (selected.row.unit.quiz && (unitWord === 'unit' || selected === stations.at(-1)) ? '<ul class="journey-unit-extra" role="list">' + quiz(selected.row.unit.quiz, selected.row.submission, 'Unit quiz') + '</ul>' : '') +
      (id === 'python' && unitWord === 'unit' ? projectsForUnit(selected.id).map(([key, plan]) => '<p class="journey-project">Project · ' +
        link(path + projectURL(key), plan.title) + '</p>').join('') : '') + '</div>' : ''
    const route = '<section class="journey-route-card" aria-labelledby="roadmap-units"><div class="journey-row-head"><div><p class="journey-kicker">' +
      escape(title) + ' route</p><h2 id="roadmap-units">' + (stops.length === 1 ? 'One ' + stopWord : stops.length + ' ' + stopWord + 's, in order') + '</h2></div>' +
      '<p class="journey-legend"><span data-state="open">Not tried</span><span data-state="tried">Tried</span><span data-state="correct">Verified correct</span><span data-state="here">Next step</span></p></div>' +
      (stops.length ? routeMap(stops, { current: stopHere, selected: stops === stations ? selected : null, href: stopHref, escape, unitWord: stopWord }) +
        routeMap(stops, { current: stopHere, selected: stops === stations ? selected : null, href: stopHref, escape, unitWord: stopWord, vertical: true }) : '') + detail + '</section>'
    const log = logbookEntries(view, checkpoints, store.results())
    // Maths strands share one store, so count only first scores on this course's own quizzes.
    const quizKeys = new Set(view.evidence.flatMap(row => [row.unit.quiz, ...row.chapters.map(({ chapter }) => chapter.quiz)]).filter(Boolean).map(contentKey))
    const firstScores = store.results().filter(result => result.kind === 'first' && quizKeys.has(contentKey({ id: result.quiz, version: result.version }))).length
    const logbook = '<section class="journey-card journey-logbook" aria-labelledby="journey-log-title"><p class="journey-kicker">Logbook</p>' +
      '<h2 id="journey-log-title">What you’ve shown</h2><dl class="journey-tally">' +
      [[correct, 'verified correct'], [tried, 'checkpoints tried'], [completed, unitWord + 's complete'], [firstScores, 'first quiz scores']]
        .map(([value, label]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>' +
      (log.length ? '<ol class="journey-log" role="list">' + log.map(entry => '<li data-kind="' + entry.kind + '"><span class="journey-mark" aria-hidden="true">' +
        (entry.kind === 'correct' ? '★' : entry.kind === 'quiz' ? '✦' : '◆') + '</span><span>' + link(entry.href, entry.title) + '<small>' + escape(entry.detail) +
        '</small></span><time datetime="' + escape(entry.at) + '">' + escape(when(entry.at, now)) + '</time></li>').join('') + '</ol>' :
        '<p class="journey-empty">Your first checkpoint answer will appear here.</p>') +
      '<p class="journey-more">' + link(path + '#progress', 'All results, skill evidence and settings →') + '</p></section>'
    const bridgeCard = '<section class="journey-card journey-bridges" aria-labelledby="roadmap-unlocks"><p class="journey-kicker">Bridges</p>' +
      '<h2 id="roadmap-unlocks" tabindex="-1">Put two subjects to work</h2><p class="journey-empty">Each application opens once one Maths check and one Python check are verified.</p>' +
      '<ul role="list">' + bridges() + '</ul></section>'
    const graph = atlasGraph(courses)
    const nodeProgress = new Map(graph.nodes.map(node => [node.id, atlasProgress(courseView(node.courseId ?? node.id)?.evidence ?? [], node)]))
    const sky = '<section class="journey-sky" aria-labelledby="journey-sky-title">' + skyPreview(graph, nodeProgress, id) +
      '<div><p class="journey-kicker">The whole sky</p><h2 id="journey-sky-title">See how every course connects</h2>' +
      '<p>The Knowledge constellation shows every course, its featured units and the planned areas ahead. Courses you have started glow.</p>' +
      '<div class="actions">' + link('#roadmap/map/' + id, 'Open the map', 'button') + link('#roadmap/index/' + id, 'Index', 'button') + '</div></div></section>'
    const shelf = studyShelf(studies.filter(study => study.lessons.some(lesson => units.some(unit => unit.members.includes(lesson[2])))), '', path)
    main.innerHTML = '<div class="journey" data-course="' + escape(id) + '">' + hero + constellations + route +
      '<div class="journey-lower">' + logbook + reviewCard() + bridgeCard + '</div>' + shelf + capstoneShelf({ course: id, path, escape }) + sky + '</div>'
  }
  // A course's own constellation at #roadmap/sky/<course>[/<lesson>]. It only reads records.
  function courseSky(view, selectedId, courseView) {
    const track = tracks[view.id] ?? tracks.math
    const bank = track?.bank ?? []
    const events = JSON.parse(storage.getItem(view.prefix + 'events') ?? '[]')
    // Only a task the learner has not seen counts as independent evidence, so a refresh always offers one.
    const fresh = task => Boolean(task) && isFresh(events, task)
    // The same spaced-review schedule as Review and Practice times when a star rests.
    const states = reviewState(loadEvidence(storage, tracks[view.id] ? view.id : 'math', track, view.prefix), Date.now())
    const stars = courseStars(view.evidence, events, bank, Date.now(), fresh, states)
    // A fresh delayed check opens only when the review schedule has picked it, as Practice itself requires.
    const config = { ...DEFAULTS, ...JSON.parse(storage.getItem(view.prefix + 'settings') ?? '{}') }
    const openable = task => {
      if (!fresh(task)) return false
      if (task.kind !== 'delayed') return true
      const review = schedule(events, task.skill, Date.now(), config, bank, states)
      return Boolean(review?.ready && review.task?.id === task.id && review.task.variant === task.variant)
    }
    const practiceHref = star => {
      const task = bank.find(item => item.objective === star.id && openable(item))
      return task && view.path + '#practice/' + [task.id, task.version, task.variant].join('@')
    }
    const courseSummaries = new Map(courses.map(course => {
      const data = courseView ? courseView(course.id) : readCourseView(course, storage)
      const lit = data.evidence.reduce((sum, row) => sum + row.correct, 0)
      const total = data.evidence.reduce((sum, row) => sum + row.total, 0)
      return [course.id, { lit, total }]
    }))
    main.innerHTML = '<div class="csky" data-course="' + escape(view.id) + '">' +
      courseSkyPage({ view, stars, courses, courseSummaries, selectedId, practiceHref, escape }) + '</div>'
    bindCourseSky(main)
  }
  function when(at, now) {
    const time = Date.parse(at)
    if (!Number.isFinite(time)) return ''
    const start = new Date(now).setHours(0, 0, 0, 0)
    if (time >= start) return 'Today'
    if (time >= start - 864e5) return 'Yesterday'
    if (time >= start - 6 * 864e5) return new Date(time).toLocaleDateString(undefined, { weekday: 'short' })
    return new Date(time).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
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
    // A bare #roadmap opens the Journey for the course being studied; #roadmap/<course>[/<unit>] opens that course's Journey.
    // The atlas once held application readiness at #roadmap/map/unlocks and #roadmap/index/unlocks; those now open Bridges on Journey.
    if (key === 'sky') {
      const view = courseView(detail) ?? courseView(fallback) ?? courseView(courses[0].id)
      return courseSky(view, located, courseView)
    }
    const legacyUnlocks = (key === 'map' || key === 'index') && detail === 'unlocks'
    const current = courseView(legacyUnlocks || !key ? fallback : key) ?? (!key || legacyUnlocks ? courseView(courses[0].id) : undefined)
    if (!current) return atlas.render({ mode: key === 'index' || (key === 'system' && detail === 'algorithms') ? key : 'map', key: detail,
      fallback, located, courses, courseView })
    const stations = journeyStations(current.evidence)
    // An address naming a unit (or a chapter, for one-unit courses) opens it. A unit address on a one-unit course opens its first chapter.
    if (detail && stations.some(station => station.id === detail)) openStation.set(current.id, detail)
    else if (detail && detail !== 'unlocks' && current.units.some(unit => unit.id === detail)) openStation.delete(current.id)
    else if (!detail) openStation.delete(current.id)
    journey(current, courseView)
  }
  return { render, dispose: atlas.dispose }
}
