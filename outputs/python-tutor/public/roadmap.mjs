import { createLearnStore } from './learn-model.mjs'
import { contentKey, lessonLink, quizLink } from './course.mjs'
import { studies, studyShelf } from './field-studies.mjs'
import { capstoneShelf } from './capstones.mjs'
import { applicationReadiness, mathPracticeURL, MATH_PREFIX, PYTHON_PREFIX, strands } from './math-model.mjs'
import { createAtlas } from './roadmap-atlas.mjs'
import { roadmapCourses } from './roadmap-graph.mjs'
import { courseStars } from './roadmap-stars.mjs'
import { DEFAULTS, isFresh, schedule } from './model.mjs'
import { reviewState } from './review-model.mjs'
import { REVIEW_KEY, reviewPlan } from './review-session.mjs'
import { loadEvidence } from './evidence.mjs'
import { bindCourseSky, courseSkyPage } from './roadmap-course-sky.mjs'
import { tracks } from './tracks.mjs'
import { activityEntries, firstMoments, outlineContents, weekDays, weekTally } from './course-outline.mjs'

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
        href: lessonLink(chapter, pending.block), checkpoint: pending.block.checkpoint, label: 'Open lesson', reason: chapter.title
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

// Course destinations and checkpoint counts for the dashboard and course switcher.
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

export function createRoadmap({ main, escape, storage }) {
  const atlas = createAtlas({ main, escape })
  const courses = roadmapCourses()
  const link = (href, text, css = '') => `<a${css ? ' class="' + css + '"' : ''} href="${escape(href)}">${escape(text)}</a>`
  // Spaced review across every course: one line per course that has lessons in the schedule. Maths
  // strands share one store, so Maths is one line.
  function reviewSchedule(now) {
    let due = 0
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
      due += plan.due
      const name = descriptor.prefix === MATH_PREFIX ? 'Maths' : descriptor.title
      rows.push('<li><strong>' + escape(name) + '</strong> ' + (plan.due ?
        link(descriptor.path + '#review', plan.due + (plan.due === 1 ? ' lesson due' : ' lessons due')) :
        '<span>Next review ' + escape(new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(plan.next.due)) + '</span>') + '</li>')
    }
    if (!rows.length) return ''
    return `<details${due ? ' open' : ''}><summary>Spaced review${due ? ' · ' + due + ' due' : ''}</summary>
      <ul role="list">${rows.join('')}</ul></details>`
  }

  function applications(open) {
    const mathResults = createLearnStore(storage, MATH_PREFIX).results()
    const events = prefix => JSON.parse(storage.getItem(prefix + 'events') ?? '[]')
    const maths = events(MATH_PREFIX), python = events(PYTHON_PREFIX)
    const rows = strands.map(strand => {
      const proof = applicationReadiness(strand, mathResults, maths, python)
      const required = [!proof.python && 'Python', !proof.math && strand.title].filter(Boolean)
      return `<li><span>${escape(strand.application.title)}
        <small>${proof.ready ? 'Ready' : 'Checks needed · ' + escape(required.join(' and '))}</small></span>
        ${link(mathPracticeURL(strand.application), proof.ready ? 'Open application' : 'See readiness')}</li>`
    }).join('')
    return `<details${open ? ' open' : ''}><summary id="roadmap-unlocks">Cross-course applications</summary>
      <ul role="list">${rows}</ul></details>`
  }

  function recentActivity(view, now) {
    const store = createLearnStore(storage, view.prefix)
    const results = store.results()
    const activity = activityEntries(view, store.checkpoints(), results)
    // Maths strands share one store. Only include first scores on this strand's own quizzes.
    const quizKeys = new Set(view.evidence.flatMap(row => [row.unit.quiz, ...row.chapters.map(({ chapter }) => chapter.quiz)]).filter(Boolean).map(contentKey))
    const firstScores = results.filter(result => result.kind === 'first' && quizKeys.has(contentKey({ id: result.quiz, version: result.version }))).length
    // Weekly study spans every course. Do not count responses to retired versions as new checkpoints.
    const prefixes = [...new Set(courses.map(course => course.prefix))]
    const stores = prefixes.map(key => createLearnStore(storage, key))
    const stamps = stores.flatMap(other => [...other.checkpoints(), ...other.results()].map(event => event.at))
      .concat(prefixes.flatMap(key => JSON.parse(storage.getItem(key + 'events') ?? '[]').map(event => event.at)))
    const studied = weekDays(stamps, now).filter(Boolean).length
    const currentItems = new Set(courses.flatMap(({ course, units }) => units.flatMap(unit =>
      unit.members.flatMap(id => course.findChapter(id)?.blocks.map(block => contentKey(block.checkpoint)) ?? []))))
    const week = weekTally(stores.map(other => firstMoments(other.checkpoints().filter(event => currentItems.has(event.item)))), now)
    return `<details class="outline-activity"><summary>Recent activity</summary>
      <p>This week across all courses · ${studied} ${studied === 1 ? 'day' : 'days'} studied ·
        ${week.tried} ${week.tried === 1 ? 'checkpoint' : 'checkpoints'} tried · ${week.correct} verified</p>
      <p>${escape(view.title)} · <span class="outline-scores">${firstScores} first quiz ${firstScores === 1 ? 'score' : 'scores'}</span></p>
      <ol role="list">${activity.map(entry => `<li><span>${link(entry.href, entry.title)}<small>${escape(entry.detail)}</small></span>
        <time datetime="${escape(entry.at)}">${escape(when(entry.at, now))}</time></li>`).join('')}</ol>
    </details>`
  }

  function outline(view, detail) {
    const { id, title, path, evidence, units, destination, next, nextHref, draftAtNext } = view
    const now = Date.now()
    const sum = key => evidence.reduce((total, row) => total + row[key], 0)
    const total = sum('total')
    const resume = destination && destination !== next?.href ? link(view.resumeHref, 'Resume lesson') : ''
    const action = next ? link(nextHref, draftAtNext ? 'Resume checkpoint' : next.label, 'button primary') :
      link(path + '#progress', 'Review results', 'button primary')
    const shelf = studyShelf(studies.filter(study => study.lessons.some(lesson => units.some(unit => unit.members.includes(lesson[2])))), '', path)
    main.innerHTML = `<div class="course-outline" data-course="${escape(id)}">
      <header class="page-head outline-head">
        <div><h1 id="roadmap-course-title" tabindex="-1">Roadmap</h1>
          <p><strong>${escape(title)}</strong> · ${sum('tried')} of ${total} checkpoints tried · ${sum('correct')} verified
            ${next ? link(path + '#progress', 'View results', 'outline-results') : ''}</p></div>
        <nav aria-label="Curriculum views">
          ${link('#roadmap/map/' + id, 'Course map')}${link('#roadmap/index/' + id, 'Index')}${link('#roadmap/sky/' + id, 'Lesson tree')}
        </nav>
      </header>
      <section class="outline-next" aria-labelledby="outline-next-title">
        <div><span class="kicker">${next ? 'Up next' + (next.checkpoint ? ' · ' + escape(next.reason) : '') : escape(title)}</span>
          <h2 id="outline-next-title">${next ? escape(next.title) : total ? 'Every checkpoint and quiz tried' : 'No lessons yet'}</h2>
          ${next && !next.checkpoint ? '<p>' + escape(next.reason) + '</p>' : ''}</div>
        <div class="actions">${action}${resume}</div>
      </section>
      ${outlineContents(view, detail, escape)}
      <div class="outline-extras">
        ${recentActivity(view, now)}${reviewSchedule(now)}${applications(detail === 'unlocks')}
      </div>
      ${shelf}${capstoneShelf({ course: id, path, escape })}
    </div>`
    // A deep link can land below the fold in the scrollable list of topics.
    const topics = main.querySelector?.('.outline-topics[open]')
    const active = topics?.querySelector('[aria-current]')
    if (active) topics.scrollTop = active.offsetTop + active.offsetHeight - topics.clientHeight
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
    // Existing bookmarks can name a course, a unit, a chapter, or the application checks.
    if (key === 'sky') {
      const view = courseView(detail) ?? courseView(fallback) ?? courseView(courses[0].id)
      return courseSky(view, located, courseView)
    }
    const legacyUnlocks = (key === 'map' || key === 'index') && detail === 'unlocks'
    const current = courseView(legacyUnlocks || !key ? fallback : key) ?? (!key || legacyUnlocks ? courseView(courses[0].id) : undefined)
    if (!current) return atlas.render({ mode: key === 'index' || (key === 'system' && detail === 'algorithms') ? key : 'map', key: detail,
      fallback, located, courses, courseView })
    outline(current, detail)
  }
  return { render, dispose: atlas.dispose }
}
