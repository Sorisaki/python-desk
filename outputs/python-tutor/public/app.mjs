import { taskArt } from './course-art.mjs'
import { programText } from './lesson-notes.mjs'
import { studyText } from './math-typeset.mjs'
import { createProjectUI } from './project-ui.mjs'
import { courseTallies, createRoadmap } from './roadmap.mjs'
import { dashboard } from './dashboard.mjs'
import { createFieldUI } from './field-ui.mjs'
import { bindStudyFigures } from './study-figures.mjs'
import { labels, errorNames as pythonErrors,
  taskKey, tasksFor as bankTasksFor, findTask as bankFindTask, gradeAnswer } from './bank.mjs'
import { DEFAULTS, record, recordGrade, isGradeResult, itemExposure, isFresh, keyOfEvent, summarize,
  comparison, isUnfinishedDraft, schedule as modelSchedule, recommend as modelRecommend } from './model.mjs'
import { createRunner } from './runner-client.mjs'
import { createLearn } from './learn.mjs'
import { createTextbook } from './python-textbook.mjs'
import { lessonLink } from './course.mjs'
import { cppProgram } from './cpp-bank.mjs'
import { cProgram } from './c-course.mjs'
import { tracks } from './tracks.mjs'
import { capstoneFollowup, checkAttendanceWitness } from './python-capstone.mjs'
import { pythonLiteral, studySample } from './python-study.mjs'
import { deepReadingForBlock, sectionForBlock, textbookURL } from './python-textbook-data.mjs'
import { createLearnStore } from './learn-model.mjs'
import { createExamUI } from './exam-ui.mjs'
import { createDiagnosisUI } from './diagnosis-ui.mjs'
import { MATH_PREFIX, PYTHON_PREFIX, strands, strandFor, validMathOrigin, mathBooks, mathBookURL, bookChapter } from './math-model.mjs'
import { createMathUI } from './math-ui.mjs'
import { createPhysicsUI } from './physics-ui.mjs'
import { practicePlace, studyPlace } from './roadmap-locate.mjs'
import { createReviewUI } from './review-ui.mjs'
import { capstonePage, findCapstone, milestoneNote } from './capstones.mjs'
import { buildPracticeModel, renderPracticeTOC, bindPracticeTOC } from './practice-toc.mjs'
import { physicsTopics } from './physics-course.mjs'
import { createContentsPanel, locateLesson } from './course-contents.mjs'
import { rungs } from './physics-problems-mechanics.mjs'

const subject = ({ '/cpp': 'cpp', '/c': 'c', '/math': 'math', '/physics': 'physics' })[location.pathname] ?? 'python'
const cpp = subject === 'cpp'
// C and C++ both compile with the bundled Clang before they run.
const compiled = cpp || subject === 'c'
const mathematics = subject === 'math'
const physics = subject === 'physics'
const { bank, skills, course, language, capstone, notes: solutionNotes = {} } = tracks[subject]
const errorNames = { ...pythonErrors, compile: 'Compilation error', runtime: 'Runtime error', 'output-limit': 'Output limit', output: 'Printed result' }
const findTask = key => bankFindTask(key, bank)
const tasksFor = (skill, kind) => bankTasksFor(skill, kind, bank)
// Practice times its delayed checks by the same spaced-review schedule as Review and the constellation.
const schedule = (events, skill, now, config) => modelSchedule(events, skill, now, config, bank, reviewUI.states(now))
const recommend = (events, now, config) => modelRecommend(events, now, config, bank, skills, reviewUI.states(now))
const PREFIX = subject === 'python' ? 'python-desk.v1.' : 'python-desk.' + subject + '.v1.'
const LOG = PREFIX + 'events'
const UI = PREFIX + 'ui'
const CONFIG = PREFIX + 'settings'
const EPOCH = PREFIX + 'generation'
const DRAFTS = PREFIX + 'draft.'
const main = document.querySelector('main')
const dialog = document.querySelector('dialog')
const live = document.querySelector('#announcement')
const runner = createRunner(subject)
const codeLanguage = mathematics || physics ? 'Python' : language
const courseButton = document.querySelector('#course-button')
const courseMenu = document.querySelector('#course-menu')
const navToggle = document.querySelector('.nav-toggle')
const nav = document.querySelector('#study-menu')
const studyLinks = document.querySelectorAll('[data-nav]')
const textbookNav = document.querySelector('[data-nav="textbook"]')
textbookNav.hidden = !mathematics && !physics
if (subject === 'python') document.querySelector('[data-nav="learn"]').textContent = 'Course book'
// The legacy textbook routes are still part of the Python course book.

const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
let active
let running
let page
let exportUrl
let expandedHelp

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character])
const read = (key, fallback) => JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))
const history = () => read(LOG, [])
const settings = () => ({ ...DEFAULTS, ...read(CONFIG, {}) })
const ui = () => read(UI, {})
const updateUI = value => write(UI, { ...ui(), ...value })
const draftFor = task => read(DRAFTS + taskKey(task), null)
const draftKeys = () => Object.keys(localStorage).filter(key => key.startsWith(DRAFTS))
const saveDraft = (task, changes) => {
  const previous = draftFor(task) ?? {
    code: task.starter, answer: '', why: '', output: '', session: crypto.randomUUID()
  }
  const draft = { ...previous, ...changes }
  write(DRAFTS + taskKey(task), draft)
  return draft
}
const status = message => { live.textContent = message }
const activity = task => labels[task.kind] + (task.optional ? ' · optional' : '')
const rate = summary => `${summary.passes} of ${summary.attempts} (${Math.round(100 * summary.passes / summary.attempts)}%)`
const nameOf = id => skills.find(skill => skill.id === id)?.title ?? id
const linkTo = (task, caption, style = '') => `<a ${style ? `class="${style}"` : ''} href="#practice/${escape(taskKey(task))}">${escape(caption)}</a>`
const heading = (title, sub = '', trail = '') => `<header class="page-head">${trail}<h1 tabindex="-1">${escape(title)}</h1>${sub ? `<p>${escape(sub)}</p>` : ''}</header>`
const breadcrumbs = items => `<nav class="breadcrumbs" aria-label="Study location"><ol>${items.map(([label, url]) =>
  `<li>${url ? `<a href="${escape(url)}">${escape(label)}</a>` : `<span aria-current="page">${escape(label)}</span>`}</li>`).join('')}</ol></nav>`
const attemptLink = (task, event, label) => `<a href="#practice/${escape(taskKey(task))}/${encodeURIComponent(event.id)}">${escape(label)}</a>`
const mathStore = createLearnStore(localStorage, MATH_PREFIX)
let mathStrand = mathematics ? strands.find(strand => strand.id === ui().mathCourse) ??
  strands.find(strand => course.findChapter(mathStore.progress().last)?.id === strand.skill) ?? strands[0] : null
const mathDraftFor = task => read(MATH_PREFIX + 'draft.' + taskKey(task), null)
const projectUI = subject === 'python' ? createProjectUI({
  main, heading, breadcrumbs, escape, runner: createRunner('python'), runLabel, storage: localStorage, prefix: PREFIX, course
}) : null
const roadmap = createRoadmap({ main, escape, storage: localStorage })
const fieldRunners = new Map()
const fieldUI = createFieldUI({ main, heading, breadcrumbs, escape, runnerFor(lang) {
  if (!fieldRunners.has(lang)) fieldRunners.set(lang, createRunner(lang))
  return fieldRunners.get(lang)
} })
const mathUI = createMathUI({
  main, heading, breadcrumbs, escape, runner, status, busy: () => Boolean(running) || learn.busy(),
  pythonCourse: tracks.python.course, pythonBank: tracks.python.bank, draftFor: mathDraftFor,
  originFor: task => mathDraftFor(task)?.mathOrigin,
  loadEvidence: () => [mathStore.results(), read(MATH_PREFIX + 'events', []), read(PYTHON_PREFIX + 'events', [])]
})
const physicsUI = physics ? createPhysicsUI({ main, escape, heading, breadcrumbs, findPractice: id => bank.find(task => task.id === id),
  pythonCourse: tracks.python.course, runner, status, busy: () => Boolean(running) || learn.busy() }) : null
const prose = mathematics || physics ? studyText : programText
const learn = createLearn({
  main, runner, prefix: PREFIX, locked, epoch: () => read(EPOCH, ''), practiceBusy: () => Boolean(running),
  rerender, escape, prose, heading, status, runLabel, course, bank, language, capstone, mathUI, physicsUI, mathematics,
  draftForBlock: objective => resumePractice(history(), Date.now(), settings(), objective),
  currentMathChapter: () => mathStrand?.skill,
  // diagnosisUI is created below; this runs only when a lesson renders.
  diagnosisPanel: blockId => diagnosisUI?.lessonPanel(blockId) ?? ''
})
const reviewUI = createReviewUI({
  main, escape, prose, heading, status, storage: localStorage, prefix: PREFIX, course, track: tracks[subject], courseId: subject,
  events: () => history(), locked, rerender,
  courseName: () => mathematics ? 'Maths' : physics ? 'Physics' : language
})
const examUI = createExamUI({
  main, heading, escape, prose, status, runner, track: tracks[subject], course: subject, language, codeLanguage,
  locked, history, writeLog: events => write(LOG, events), epoch: () => read(EPOCH, ''),
  learnStore: createLearnStore(localStorage, PREFIX), review: () => reviewUI.states(Date.now()),
  eligible: task => !isCapstone(task) && !isFollowup(task) && (!mathematics || mathUI.ready(task)),
  explain: misses => diagnosisUI.explain(misses)
})
const diagnosisUI = createDiagnosisUI({
  main, escape, tracks, course: subject, learnStore: createLearnStore(localStorage, PREFIX), storage: localStorage, prefix: PREFIX,
  locked, history, rerender, status
})
const textbook = subject === 'python' ? createTextbook({ main, heading, escape, runner, course, bank, capstone, practiceBusy: () => Boolean(running) }) : null

function locked(operation) {
  return navigator.locks.request(PREFIX + 'write', operation)
}

function log(task, session, details) {
  return locked(() => write(LOG, record(history(), task, session, details)))
}

function rerender(selector) {
  render()
  if (selector) (main.querySelector(selector) ?? main.querySelector('h1'))?.focus()
}

function route() {
  const bookAddress = location.pathname === '/textbook' || location.pathname === '/textbook/'
  const destination = location.hash.slice(1) || (bookAddress ? 'textbook' : 'today')
  const [section, key, detail, subsection, focus] = destination.split('/')
  return ['today', 'learn', 'quiz', 'practice', 'progress', 'textbook', 'applications', 'math-reading', 'math-book', 'field-study', 'roadmap', 'project', 'review', 'capstone', 'exam'].includes(section) ?
    { section, key, detail, subsection, focus } : { section: 'today' }
}

function resumePractice(events, now, config, objective) {
  const candidates = []
  for (const storageKey of draftKeys()) {
    const key = storageKey.slice(DRAFTS.length)
    const task = findTask(key)
    const draft = read(storageKey, null)
    if (!task || (objective && task.objective !== objective) || !isUnfinishedDraft(events, task, draft) || (isFollowup(task) && !capstoneFollowup(events, now).ready) ||
        (mathematics && (task.skill !== mathStrand.skill || !mathUI.ready(task)))) continue
    if (task.kind === 'delayed' && isFresh(events, task)) {
      const review = schedule(events, task.skill, now, config)
      if (!review?.ready || !review.task || taskKey(review.task) !== key) continue
    }
    candidates.push({ task, key, editedAt: draft.editedAt ?? 0 })
  }
  const previous = ui().resume
  candidates.sort((a, b) => b.editedAt - a.editedAt || Number(b.key === previous) - Number(a.key === previous))
  return candidates[0]?.task
}

function render() {
  const next = route()
  if (page === 'roadmap') roadmap.dispose()
  if (page === 'review' && next.section !== 'review') reviewUI.leave()
  page = next.section
  main.dataset.view = page
  if (mathematics) {
    const key = next.key?.split('@')[0]
    const detail = next.detail ?? ''
    const strandFromSection = detail.startsWith('strand:') ? detail.slice(7)
      : detail.startsWith('mp-pillar-') ? 'physics-maths'
      : strands.find(s => detail.startsWith(s.id + '-'))?.id
    const skill = page === 'practice'
      ? (next.key === 'section' ? strandFromSection : findTask(next.key)?.skill)
      : page === 'quiz' ? course.findQuiz(next.key)?.chapter : key
    mathStrand = strands.find(strand => [strand.id, strand.skill, 'math-unit-' + strand.id].includes(skill)) ?? mathStrand
  }
  const textbookPage = page === 'math-book' || (page === 'math-reading' && bookChapter(mathStrand, next.detail))
  const section = {
    quiz: 'learn', 'math-reading': 'learn', 'field-study': 'learn', project: 'learn', capstone: 'learn',
    textbook: subject === 'python' ? 'learn' : 'textbook', progress: 'roadmap', applications: 'roadmap', exam: 'practice'
  }
  const view = textbookPage ? 'textbook' : section[page] ?? page
  studyLinks.forEach(link => {
    if (link.dataset.nav === view) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })
  active = undefined
  const tallies = courseTallies(localStorage)
  renderView(next, tallies)
  physicsUI?.bind()
  bindStudyFigures(main)
  const courseName = mathematics ? mathStrand.title : language
  if (mathematics && ui().mathCourse !== mathStrand.id) updateUI({ mathCourse: mathStrand.id })
  if (mathematics) textbookNav.href = mathBookURL(mathStrand)
  renderCourseSwitch(mathematics ? mathStrand.id : subject, tallies)
  document.querySelector('#active-course').textContent = 'Studying ' + courseName
  document.querySelector('#study-label').textContent = courseName + ' study'
  const title = main.querySelector('.page-head h1')?.textContent
  const block = main.querySelector('#lesson-block')?.textContent
  document.title = [...new Set([block || title, courseName, 'Python Desk'].filter(Boolean))].join(' · ')
}

function renderView(next, tallies) {
  if (page === 'project' && projectUI) return projectUI.render(next.key)
  if (page === 'review') return reviewUI.render()
  if (page === 'roadmap') return roadmap.render(next.key, mathematics ? mathStrand.id : subject, next.detail, next.subsection)
  if (page === 'field-study') return fieldUI.render(next.key, next.detail)
  if (page === 'capstone') return renderCapstone(next.key)
  if (page === 'applications' && (mathematics || subject === 'python')) return mathUI.renderApplications(mathStrand)
  if (page === 'math-book' && mathematics) return mathUI.bookContents(mathStrand)
  if (page === 'math-reading' && mathematics) return mathUI.renderReading(next.key, next.detail, next.subsection, next.focus)
  if (page === 'textbook') {
    if (physics) return physicsUI.render(next.key, next.detail, next.subsection)
    if (textbook) return textbook.render(next.key, next.detail, next.subsection)
    location.replace('/' + location.hash)
    return
  }
  if (page === 'learn' || page === 'quiz') return learn.render(page, next.key, next.detail, next.subsection)
  if (page === 'progress') return renderProgress()
  if (page === 'exam') return examUI.render(next.key)
  if (page === 'practice') {
    if (physics && next.key === 'generator') return physicsUI.fieldwork.render(next.detail, next.subsection)
    const events = history()
    const now = Date.now()
    const config = settings()
    const isIndexRoute = !next.key || next.key === 'index' || next.key === 'section'
    const task = isIndexRoute ? null : findTask(next.key)
    if (task) {
      if (mathematics) mathStrand = strandFor(task)
      return renderPractice(task, events, next.detail, next.subsection)
    }
    const drafts = new Map(draftKeys().map(storageKey => [storageKey.slice(DRAFTS.length), read(storageKey, null)]))
    const selectedId = next.key === 'section' && next.detail && !next.detail.startsWith('strand:') ? next.detail : undefined
    const model = buildPracticeModel({
      subject, track: tracks[subject], events, drafts, now, config,
      schedule, recommend: () => recommend(events, now, config),
      resumeTask: resumePractice(events, now, config),
      mathStrand, mathReadiness: strand => mathUI.readiness(strand),
      capstoneFollowupState: capstone?.transfer ? capstoneFollowup(events, now) : undefined,
      mathBooks, physicsTopics, strands, labels, rungs
    })
    main.innerHTML = renderPracticeTOC(model, { selectedId, escape })
    bindPracticeTOC(main, model, { selectedId })
    return
  }
  renderDashboard(tallies.find(entry => entry.id === (mathematics ? mathStrand.id : subject)))
}

function todayPlan(events, now, config) {
  const next = recommend(events, now, config)
  const resume = resumePractice(events, now, config)
  const savedLesson = learn.resumeLesson()
  if (mathematics && resume?.kind === 'application') return {
    next: { ...next, task: resume, reason: 'Your application draft is ready to continue.' },
    resume, savedLesson, lesson: savedLesson, teach: false,
    url: '#practice/' + taskKey(resume), title: resume.title, label: 'Resume application draft'
  }
  if (physics && resume && !next.due) return {
    next: { ...next, task: resume, reason: 'Your Physics draft is saved here.' },
    resume, savedLesson, lesson: savedLesson, teach: false,
    url: '#practice/' + taskKey(resume), title: resume.title, label: 'Resume activity'
  }
  if ((mathematics || physics) && !next.due) return {
    next, resume, savedLesson, lesson: savedLesson, teach: true,
    url: savedLesson.url, title: savedLesson.title, label: savedLesson.label
  }
  const intended = next.task?.kind === 'worked' ? course.findChapter(next.task.skill) : null
  const lesson = intended && intended.title !== savedLesson.title ?
    { chapterId: intended.id, title: intended.title, label: 'Start lesson', url: lessonLink(intended) } : savedLesson
  const teach = !next.due && (!next.task || next.task.kind === 'worked')
  return { next, resume, savedLesson, lesson, teach,
    url: teach ? lesson.url : '#practice/' + taskKey(next.task), title: teach ? lesson.title : next.task.title,
    label: teach ? lesson.label : next.due ? 'Start due review' : resume && taskKey(resume) === taskKey(next.task) ? 'Resume activity' : 'Start activity' }
}

function renderDashboard(current) {
  const events = history()
  const now = Date.now()
  const config = settings()
  const { next, resume, savedLesson, lesson, teach, url, title, label } = todayPlan(events, now, config)
  const reviews = skills.map(skill => ({ skill, review: schedule(events, skill.id, now, config) })).filter(entry => entry.review?.task)
  const due = reviews.filter(entry => entry.review.ready).length
  const upcoming = reviews.filter(entry => !entry.review.ready).sort((a, b) => a.review.due - b.review.due)[0]
  const quiz = learn.resumeQuiz()
  const project = projectUI?.resume()
  const returnLinks = [
    project ? `<a href="${project.url}"><strong>Resume project</strong><span>${escape(project.title)}</span></a>` : '',
    resume && '#practice/' + taskKey(resume) !== url ? `<a href="#practice/${escape(taskKey(resume))}"><strong>Resume last draft</strong><span>${escape(resume.title)}</span></a>` : '',
    quiz ? `<a href="${escape(quiz.url)}"><strong>Resume quiz</strong><span>${escape(quiz.title)} · ${escape(quiz.position)}</span></a>` : '',
    savedLesson.label === 'Resume lesson' && savedLesson.url !== url ? `<a href="${escape(savedLesson.url)}"><strong>Resume lesson</strong><span>${escape(savedLesson.title)}${savedLesson.position ? ' · ' + escape(savedLesson.position) : ''}</span></a>` : ''
  ].filter(Boolean)
  const startingCheck = !mathematics && !physics && !ui().starting
  const spaced = reviewUI.summary(now)
  const lessonDescriptions = {
    'Resume lesson': 'Pick up at your saved lesson block.',
    'Revisit lesson': 'Return to a block you’ve already studied.'
  }
  const description = teach ? lessonDescriptions[lesson.label] ?? 'Start with a worked example and a short checkpoint.' : next.reason
  main.innerHTML = dashboard({
    artId: teach ? lesson.chapterId : taskArt(course, next.task),
    current, subject, now, escape, title, description, url, label, returnLinks, startingCheck, due,
    position: teach && lesson.position, activity: teach ? 'Lesson' : activity(next.task),
    spacedDue: spaced.due, upcoming, dateTime, units: course.units.length, chapters: course.chapters.length
  }) + diagnosisUI.panel('today')
}

const isCapstone = task => Boolean(capstone && task?.skill === capstone.skill.id)
const isFollowup = task => Boolean(capstone && task?.id === capstone.transfer.id)
const mechanismId = 'capstone-reasoning/attendance'

function followupStatus(events, now = Date.now()) {
  const { due, ready } = capstoneFollowup(events, now)
  if (due === null) return '<p>Submit the independent attendance build once to start the seven-day wait.</p>'
  const date = `<time datetime="${new Date(due).toISOString()}">${escape(dateTime.format(due))}</time>`
  return ready ? `<p>Available since ${date}.</p><p>${linkTo(capstone.transfer, 'Open maintenance follow-up', 'button')}</p>` :
    `<p>Available ${date}, seven elapsed days after your first submission.</p>`
}

function mechanismCheck(task, grade, archived, events) {
  const { prompt, answer, rubric } = task.study.reflection
  const saved = events.find(event => event.id === mechanismId)
  if (archived && saved?.gradeId !== grade.id) return ''
  const values = saved?.response ?? draftFor(task)?.mechanism ?? {}
  const field = (name, label, multiline = false) => `<label class="inline-field" for="mechanism-${name}">${label}</label>${
    multiline ? `<textarea rows="3" id="mechanism-${name}" name="${name}" maxlength="700" required>${escape(values[name])}</textarea>` :
      `<input id="mechanism-${name}" name="${name}" type="text" inputmode="numeric" pattern="[0-9]+" maxlength="2" value="${escape(values[name])}" required>`}`
  return `<section class="spaced" aria-label="Attendance reasoning check">
    <h4 id="mechanism-heading" tabindex="-1">Reasoning check · optional</h4>
    <p>${escape(prompt)}</p>
    ${saved ? `<p><strong>Saved separately from your code grade.</strong>
      ${saved.result.distinguishes ? 'Your example distinguishes the two counts.' : 'Your counts are equal. A counterexample needs a person who appears in more than one session.'}
      ${saved.result.countsMatch ? 'Your predictions match your rows.' : 'Compare your predictions with the counts from your rows below.'}</p>
      <pre class="code"><code>${escape(values.rows)}</code></pre>
      <p>Your predictions · summed session counts ${escape(values.bookings)} · distinct attendees ${escape(values.attendees)}.</p>
      <p>From your example · raw rows ${saved.result.raw} · distinct session–attendee pairs ${saved.result.pairCount} · distinct attendees ${saved.result.peopleCount}.</p>
      <p><strong>Your explanation</strong></p><p>${escape(values.why)}</p>
      <details class="study-disclosure"><summary>Reveal explanation and self-check rubric</summary>
        <p>${escape(answer)}</p><ul>${rubric.map(line => '<li>' + escape(line) + '</li>').join('')}</ul>
      </details>` : `<form id="capstone-mechanism" class="stack">
      <p>Use one confirmed registration per line in the form <code>session, ID</code>. Use up to eight rows and IDs made of letters A–Z, digits, or hyphens. Spaces around fields are removed and ID case is ignored.</p>
      ${field('rows', 'Your registration rows', true)}
      ${field('bookings', 'Predicted sum of session counts')}${field('attendees', 'Predicted distinct event attendees')}
      ${field('why', 'Why would the two numbers differ?', true)}
      <p id="mechanism-error" role="alert" hidden></p>
      <div><button type="submit">Save answer and check counts</button></div>
    </form>`}
  </section>`
}

function capstoneBrief(task) {
  return `<section class="capstone-contract" aria-label="Report contract"><h2>Report contract</h2>
    <ul>${(task.rules ?? capstone.rules).map(rule => '<li>' + escape(rule) + '</li>').join('')}</ul>
    ${task.kind === 'guided' ? '<p>Use <code>set()</code> for an empty set. Each <code>add()</code> keeps a value only once. Use <code>len()</code> to count the distinct values.</p>' : ''}
    <details class="study-disclosure"><summary>Textbook references</summary><ul>${capstone.reading.map(({ label, section, heading }) =>
      `<li><a href="${escape(textbookURL(section, taskKey(task), heading))}">${escape(label)}</a></li>`).join('')}</ul></details>
  </section>`
}

function taskPrompt(task) {
  const instruction = task.prompt.search(/(?<=\. )(?:Enter|Return|Write|Print|Implement) /)
  if (instruction < 0) return prose(task.prompt)
  return prose(task.prompt.slice(0, instruction)) +
    '<span class="task-instruction">' + prose(task.prompt.slice(instruction)) + '</span>'
}

function renderWorked(task, draft) {
  const show = draft.reasoning
  const trace = task.example.trace
  main.innerHTML = heading(task.title, nameOf(task.skill) + ' · Worked example', studyPlace('', practicePlace({ course, task, storage: localStorage }), escape)) + `
    <div class="stack">
      <section class="card">
        <p class="task-copy">${taskPrompt(task)}</p>
        ${milestoneNote(task, escape)}
        ${isCapstone(task) ? capstoneBrief(task) : ''}
        <pre class="code"><code>${escape(task.example.code)}</code></pre>
      </section>
      <section class="card">
        <label class="field-label" for="why">${escape(task.example.why)}</label>
        <textarea id="why" class="why-answer" maxlength="3000">${escape(draft.why)}</textarea>
        ${show ? `<div tabindex="-1" id="reasoning" class="hint-box"><p>${escape(task.example.reasoning)}</p>
          ${trace ? `<div class="table-scroll" tabindex="0" role="region" aria-label="Registration trace"><table>
            <caption>Counts after each registration</caption><thead><tr>${trace.columns.map(column =>
              `<th scope="col">${escape(column)}</th>`).join('')}</tr></thead>
            <tbody>${trace.rows.map(([label, ...values]) => `<tr><th scope="row">${escape(label)}</th>
              ${values.map(value => '<td>' + escape(value) + '</td>').join('')}</tr>`).join('')}</tbody>
          </table></div><p class="spaced">Returned report</p><pre class="code"><code>${escape(pythonLiteral(trace.result))}</code></pre>` : ''}</div>` :
          `<button class="spaced" data-action="reasoning">${trace ? 'Reveal trace and report' : 'Compare reasoning'}</button>`}
      </section>
    </div>
    <div class="actions workspace-actions">
      ${linkTo(tasksFor(task.skill, 'guided')[0], isCapstone(task) ? 'Build with guidance' : 'Try coached practice', 'button primary')}
      ${isCapstone(task) ? linkTo(capstone.bank[2], 'Open the independent brief') : ''}
      <button data-action="pause">Pause</button><button class="quiet" data-action="skip">Skip</button>
    </div>
    ${isCapstone(task) ? `<section class="card spaced" aria-label="Optional maintenance follow-up"><h2>Optional maintenance follow-up</h2>${followupStatus(history())}</section>` : ''}
  `
}

function feedbackCase(task, grade) {
  const index = grade?.feedback?.caseDetail?.index
  if (!Number.isInteger(index) || !task.tests?.[index] || grade.feedback.results[index]?.ok !== false) return null
  return task.tests[index]
}

function renderCapstone(id) {
  const capstone = findCapstone(id)
  main.innerHTML = capstone ? capstonePage(capstone, { storage: localStorage, escape, heading, breadcrumbs }) :
    heading('Capstone') + '<p>This capstone could not be found. <a href="#learn">Browse the course map</a></p>'
}

function renderPractice(task, events, attempt, mathOrigin) {
  const key = taskKey(task)
  if (isFollowup(task) && !capstoneFollowup(events).ready) {
    main.innerHTML = heading('Optional maintenance follow-up', nameOf(task.skill)) +
      `<section class="card"><h2>Waiting for the follow-up</h2>${followupStatus(events)}
        <p>${linkTo(capstone.bank[0], 'Back to the capstone')}</p></section>`
    return
  }
  const review = task.kind === 'delayed' && isFresh(events, task) ? schedule(events, task.skill, Date.now(), settings()) : null
  if (task.kind === 'delayed' && isFresh(events, task) && (!review?.ready || !review.task || taskKey(review.task) !== key)) {
    main.innerHTML = heading('Delayed check', nameOf(task.skill)) + `<section class="card"><h2>Scheduled for later</h2><p>${
      review ? 'Your next fresh review is due ' + escape(dateTime.format(review.due)) + '.' :
        'Pass an independent check to schedule a fresh review.'
    }</p><div class="actions spaced"><a class="button" href="#today">Back to dashboard</a></div></section>`
    return
  }
  const grades = itemExposure(events, task).grades
  const archived = attempt && grades.find(grade => encodeURIComponent(grade.id) === attempt)
  if (archived) {
    main.innerHTML = heading(task.title, language + ' · Saved attempt') +
      `<section class="card evidence-attempt" aria-label="Dated evidence">
        ${gradeFeedback(archived, true)}
        <div class="actions spaced">${linkTo(task, 'Open current draft', 'button')} <a href="#progress">Back to results</a></div>
      </section>`
    return
  }
  if (mathematics) {
    const strand = strandFor(task)
    if (validMathOrigin(strand, mathOrigin, tracks.python.bank) && draftFor(task)?.mathOrigin !== mathOrigin)
      saveDraft(task, { mathOrigin })
    mathOrigin = draftFor(task)?.mathOrigin
    if (!mathUI.ready(task)) return mathUI.renderLocked(task, mathOrigin)
  }
  active = task
  const draft = draftFor(task) ?? saveDraft(task, {})
  if (physicsUI?.origin(mathOrigin, task) && draft.physicsOrigin !== mathOrigin) {
    draft.physicsOrigin = mathOrigin
    saveDraft(task, { physicsOrigin: mathOrigin })
  }
  if (task.kind === 'worked') {
    if (!events.some(event => event.type === 'example' && keyOfEvent(event) === key)) {
      log(task, draft.session, { type: 'example', id: 'example/' + key })
    }
    renderWorked(task, draft)
    return
  }

  const gated = isFresh(events, task)
  const grade = grades.at(-1)
  const checkCaption = task.kind === 'extra' ? task.mode + ' · Help is available. Results count as practice.' : gated ? 'Your first grade counts as independent.' :
    grade ? 'Your first grade is saved. New submissions are retries.' :
      task.kind === 'refresher' ? 'A refresher repeats a review without adding fresh evidence.' : 'This is guided practice.'
  const written = Boolean(task.physicsWritten)
  const sample = studySample(task)
  const publicCase = isCapstone(task) && task.tests[task.study.sample]
  const sampleCall = publicCase ? publicCase.fn + '([\n' + publicCase.args[0].map(row => '    ' + pythonLiteral(row) + ',').join('\n') + '\n])' : sample?.call
  const runHint = sample ? 'Run sample prints the return value for the call above. Submit checks the function on several inputs.' : task.accepted ? 'Run executes the code. Submit grades your written answer.' :
    'Run uses the sample. Submit checks your work for a grade.'
  const chapter = course.findChapter(task.skill)
  const objective = course.objectiveFor(task.objective)
  const trail = mathematics ? mathUI.practiceTrail(task) :
    breadcrumbs([[language + ' Learn', '#learn'], ['Practice', '#practice'],
      [nameOf(task.skill), chapter ? lessonLink(chapter) : objective ? lessonLink(objective.chapter, objective.block) : undefined]])
  const origin = task.kind === 'extra' && course.objectiveFor(task.objective)
  const reading = origin && sectionForBlock(origin.chapter.id, origin.block.id)
  const deeper = reading && deepReadingForBlock(origin.block.id)
  const back = origin ? `<a href="${escape(lessonLink(origin.chapter, origin.block))}">Back to lesson</a>` : ''
  main.innerHTML = heading(task.title, '', studyPlace(trail, practicePlace({ course, task, storage: localStorage }), escape)) + `
    <section class="task-brief" aria-label="Task">
      <div class="task-meta"><span class="tag check">${escape(activity(task))}</span><span>${escape(checkCaption)}</span></div>
      <p class="task-copy">${taskPrompt(task)}</p>
      ${milestoneNote(task, escape)}
      ${mathematics ? mathUI.practiceLinks(task, mathOrigin, { unfinished: isUnfinishedDraft(events, task, draft), grade, gated }) :
        physics ? physicsUI.practiceLinks(task, draft.physicsOrigin, gated) : subject === 'python' && !gated ? mathUI.pythonPracticeConnections(task) : ''}
      ${origin ? `<p class="small spaced"><strong>Practices</strong> · ${escape(origin.block.objective)}</p>
        <div class="actions spaced">${back}${reading ? `<a href="${escape(textbookURL(deeper?.section ?? reading.id, key, deeper?.id ?? 'worked-example'))}">Open related textbook example</a>` : ''}</div>` : ''}
      ${isCapstone(task) ? capstoneBrief(task) : ''}
      ${task.source ? `<pre class="code"><code>${escape(task.source)}</code></pre>` : ''}
      ${task.practiceGraph && physicsUI ? physicsUI.graph(task.practiceGraph) : ''}
    </section>
    <div class="practice-grid">
      <div class="card workbench">
        <section class="editor workspace-editor" aria-label="Work area">
          ${written ? `<label class="field-label" for="answer">Your answer</label>
            <input type="text" id="answer" autocomplete="off" maxlength="500" value="${escape(draft.answer)}">` : `
          <div class="editor-heading">
            <label for="code">${codeLanguage} editor</label>
            <span class="small muted" aria-hidden="true">Alt+Enter to run</span></div>
          ${task.execution?.input ? `<div class="workspace-reference"><h3>Sample input</h3><pre class="code"><code>${escape(task.execution.input)}</code></pre></div>` : ''}
          ${sample ? `<details class="workspace-reference study-sample" open><summary>Sample call</summary>
            <div class="sample-contract"><pre class="code"><code>${escape(sampleCall)}</code></pre>
            <div class="sample-return"><span>Expected return</span><code>${escape(sample.want)}</code></div></div></details>` : task.study?.example ? `<p class="small editor-note">${escape(task.study.example)}</p>` : ''}
          ${task.execution?.driver ? '<p class="small muted editor-note">Keep the function signature. The runner supplies main.</p>' : ''}
          ${origin && ['expressions', 'conditionals', 'loops'].includes(task.skill) ? '<p class="small muted editor-note">Keep the supplied def line. The indented code runs when the sample calls the function. The return line hands back the result.</p>' : ''}
          <textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" maxlength="16000" aria-describedby="editor-keys">${escape(draft.code)}</textarea>
          ${mathematics && !gated ? mathUI.codeNote(key, mathOrigin) : ''}
          ${task.accepted ? `<label for="answer" class="inline-field">Your answer</label><input type="text" id="answer" maxlength="500" value="${escape(draft.answer)}">` : ''}
          <p id="editor-keys" class="small muted editor-note">${runHint}</p>`}
          ${task.reflection ? `<label class="field-label spaced" for="why">${prose(task.reflection)}</label>
            <textarea id="why" class="why-answer" maxlength="3000">${escape(draft.why)}</textarea>` : ''}
          <div class="actions workspace-toolbar">
            ${written ? '' : '<button type="button" data-action="run">Run sample</button>'}
            <button type="button" data-action="case" hidden>Run feedback case</button>
            <button type="button" data-action="submit"${mathematics ? '' : ' class="primary"'}>Submit check</button>
            <button type="button" data-action="stop" hidden>Stop</button>
            <button type="button" class="quiet" data-action="output">Go to output</button>
          </div>
        </section>
        <section class="workspace-result" aria-labelledby="output-title">
          <h2 id="output-title" tabindex="-1">${written ? 'Result' : 'Output'}</h2>
          <div id="practice-output">
            <p id="output-state" class="output-state" hidden></p>
            <pre id="output" class="output" tabindex="0" hidden></pre>
            <p id="output-empty" class="muted">${written ? 'Your check result appears here.' : 'Run a sample to see the output here.'}</p>
          </div>
          <div id="feedback-case-run"></div>
          <div id="practice-grade"></div>
        </section>
      </div>
    </div>
    <details class="help card" ${expandedHelp === key || draft.solutionOpen ? 'open' : ''}>
      <summary>Help with this task</summary><div id="practice-help"></div>
    </details>
    <div class="actions workspace-actions">
      <button data-action="pause">Pause</button><button class="quiet" data-action="skip">Skip without scoring</button>
      ${isCapstone(task) ? linkTo(capstone.bank[0], 'Capstone brief') : ''}
    </div>`
  updatePractice(task, draft, events, grade)
}

function updatePractice(task, draft, events, grade, refreshGrade = true) {
  if (!active || taskKey(active) !== taskKey(task)) return
  const busy = running?.key === taskKey(task)
  for (const action of ['run', 'case', 'submit', 'skip', 'case-edit']) {
    const button = main.querySelector('[data-action="' + action + '"]')
    if (button) button.setAttribute('aria-disabled', String(busy))
  }
  if (mathematics) {
    const studyAction = main.querySelector('.study-start .primary')
    const checkedSample = draft.sampleEdit === (draft.editedAt ?? 0) && !draft.runState
    main.querySelector('[data-action="run"]').classList.toggle('primary', !studyAction && !checkedSample)
    main.querySelector('[data-action="submit"]').classList.toggle('primary', !studyAction && checkedSample)
  }
  const stop = main.querySelector('[data-action="stop"]')
  stop.hidden = !busy || Boolean(task.accepted && running.mode === 'submit')
  const resultText = busy ? running.message : draft.notice || draft.output
  const state = !busy && { error: 'Sample needs attention', interrupted: 'Run interrupted', cancelled: 'Stopped' }[draft.runState]
  const output = main.querySelector('#output')
  const banner = main.querySelector('#output-state')
  output.hidden = !resultText
  output.textContent = output.hidden ? '' : resultText
  banner.hidden = !state
  banner.textContent = state || ''
  banner.classList.toggle('error', state === 'Sample needs attention')
  main.querySelector('#output-empty').hidden = !output.hidden || Boolean(grade)
  if (grade || refreshGrade) updateCaseControls(task, draft, grade)
  if (!refreshGrade) return
  main.querySelector('#practice-grade').innerHTML = grade ? gradeFeedback(grade) : ''
  main.querySelector('#practice-help').innerHTML = practiceHelp(task, draft, events)
}

function caseComparison(detail) {
  return `<div class="case-comparison">
    ${detail.summary ? `<p>${escape(detail.summary)}</p>` : ''}
    <dl>
      ${detail.input !== undefined ? `<div><dt>Input</dt><dd><pre>${escape(detail.input || '(empty input)')}</pre></dd></div>` : ''}
      ${detail.expected !== undefined ? `<div><dt>Expected</dt><dd><pre>${escape(detail.expected || '(empty output)')}</pre></dd></div>` : ''}
      ${detail.actual !== undefined ? `<div><dt>Actual</dt><dd><pre>${escape(detail.actual || '(empty output)')}</pre></dd></div>` : ''}
    </dl></div>`
}

function updateCaseControls(task, draft, grade) {
  const control = main.querySelector('[data-action="case"]')
  if (!control) return
  const example = feedbackCase(task, grade)
  const selected = example && draft.feedbackGrade === grade.id
  control.hidden = !selected
  if (selected) control.title = example.label
  const rerun = grade && draft.feedbackRun?.gradeId === grade.id ? draft.feedbackRun : null
  main.querySelector('#feedback-case-run').innerHTML = rerun ? `<section class="feedback case-rerun ${rerun.ok ? '' : 'miss'}" aria-label="Feedback case rerun">
    <h3>${rerun.ok ? 'Feedback case passed' : rerun.error ? 'Could not run the feedback case' : 'Feedback case still differs'}</h3>
    <p>No grade recorded. ${rerun.error ? escape(rerun.error) : rerun.ok ? 'Submit check when you’re ready to check the full exercise.' : 'Use this comparison to revise your answer.'}</p>
    ${rerun.detail ? caseComparison(rerun.detail) : ''}
  </section>` : ''
}

function practiceHelp(task, draft, events) {
  if (isFresh(events, task)) return `<p>Hints and grading details unlock after your first grade.</p><div class="actions">
    <button data-action="coach">Switch to coached practice</button></div>`
  const exposure = itemExposure(events, task)
  const key = taskKey(task)
  const hintCount = Math.max(0, ...events.filter(event => event.type === 'hint' && keyOfEvent(event) === key).map(event => event.level))
  const related = events.some(event => event.type === 'related-example' && keyOfEvent(event) === key)
  const destination = course.objectiveFor(task.objective)
  const lesson = destination?.block
  const example = tasksFor(task.skill, 'worked')[0]?.example ??
    (subject === 'python' && lesson?.example.code ? { code: lesson.example.code, reasoning: lesson.prose[0] } : null)
  const shown = exposure.revealed && draft.solutionOpen
  const takeaway = task.study?.takeaway ?? task.explanation ?? solutionNotes[task.id]
  const solution = shown && (task.study?.walkthrough ? `<section tabindex="-1" id="solution-result" class="hint-box" aria-label="Solution review">
      <h3>Solution takeaway</h3><p>${prose(takeaway)}</p>
      <details class="study-disclosure"><summary>Walk through the solution</summary>
        ${task.study.walkthrough.map(text => `<p>${prose(text)}</p>`).join('')}
        <pre class="code"><code>${escape(task.solution)}</code></pre>
      </details>
      ${destination ? `<p><a href="${lessonLink(destination.chapter, destination.block)}">Revisit ${escape(destination.block.objective)}</a></p>` : ''}
    </section>` : `<div tabindex="-1" id="solution-result" class="hint-box"><strong>Reference solution</strong><pre class="code"><code>${escape(task.solution)}</code></pre><p>${prose(takeaway)}</p><p>Try a fresh task to check what you can do from memory.</p></div>`)
  return `
    ${!related && hintCount && task.hints.length ? `<p tabindex="-1" id="hint-result" class="hint-box">${prose(task.hints[Math.min(hintCount, task.hints.length) - 1])}</p>` : ''}
    ${related && example ? `<div tabindex="-1" id="hint-result" class="hint-box"><strong>Related worked example</strong><pre class="code"><code>${escape(example.code)}</code></pre><p>${prose(example.reasoning)}</p></div>` : ''}
    <div class="actions">
      ${hintCount < task.hints.length ? `<button data-action="hint">${hintCount ? 'More specific hint' : 'Get a hint'}</button>` : ''}
      ${hintCount >= task.hints.length && example && !related ? '<button data-action="related">Show related example</button>' : ''}
      ${task.solution ? `<button data-action="solution" class="quiet">${shown ? 'Hide solution' : 'Show solution'}</button>` : ''}
    </div>
    ${solution || ''}`
}

function gradeFeedback(grade, archived = false) {
  const result = grade.feedback
  const issues = result?.results?.filter(test => !test.ok) ?? []
  const passed = result?.results?.filter(test => test.ok).length ?? 0
  const verdict = grade.outcome === 'pass' ? 'Passed' : diagnosticHeading(grade)
  const task = findTask(keyOfEvent(grade))
  const destination = task && course.objectiveFor(task.objective)
  const chapter = destination?.chapter ?? (task && course.findChapter(task.skill))
  const review = task && schedule(history(), task.skill, Date.now(), settings())
  const now = Date.now()
  const next = todayPlan(history(), now, settings())
  const scheduled = grade.outcome === 'pass' && grade.evidence === 'independent' && review
  const action = mathematics ? mathUI.afterPractice(task) : physics && task ? physicsUI.afterPractice(task, grade.outcome === 'pass', grade) : task?.kind === 'extra' && destination ?
    `<a href="${escape(lessonLink(destination.chapter, destination.block))}">Return to the practice objective</a>` : grade.outcome === 'miss' && chapter ?
    `<a href="${lessonLink(chapter, destination?.block ?? chapter.blocks[0])}">Review the lesson</a>` :
    isCapstone(task) ? (task.kind === 'guided' ? linkTo(capstone.bank[2], 'Build independently', 'button') :
      '<a class="button" href="#progress">See your capstone evidence</a>') :
    scheduled && !next.due ? '<a class="button" href="#today">Continue on the dashboard</a>' :
    next.url !== '#practice/' + taskKey(task) ? `<a class="button" href="${escape(next.url)}">${escape(next.label + ' · ' + next.title)}</a>` :
      '<a class="button" href="#today">Back to dashboard</a>'
  const example = task && feedbackCase(task, grade)
  const nextMove = example && (subject === 'python' && String(result.caseDetail.actual).trim() === 'Ellipsis'
    ? 'The code still has the ... placeholder. Replace it with your own expression, then run it again.'
    : result.caseDetail.inputChanged
    ? 'Compare the input before and after the call. Trace which object each name refers to when the first edit happens, then rerun this case.'
    : result.caseDetail.hint || task.study?.feedback?.[result.caseDetail.index])
  const diagnostic = !example && issues.find(issue => issue.error)
  return `<div class="feedback ${grade.outcome === 'miss' ? 'miss' : ''}" id="grade" tabindex="-1">
    <div class="feedback-title"><h3>${verdict}</h3></div>
    <p class="small evidence-meta">${escape(labels[grade.activity])} · ${escape(grade.evidence)} · <time datetime="${escape(grade.at)}">${escape(dateTime.format(new Date(grade.at)))}</time></p>
    <p>${diagnostic ? 'Fix the diagnostic and try the sample again.' : `${passed} of ${result?.results?.length ?? 0} checks passed.`}</p>
    ${diagnostic ? `<pre class="output error-detail" tabindex="0">${escape(diagnostic.error)}</pre>
      ${archived ? '' : '<button type="button" class="quiet" data-action="edit">Return to editor</button>'}` : ''}
    ${archived || issues.length ? `<details class="result-checks" ${issues.length ? 'open' : ''}><summary>Check details</summary><ul>${(result?.results ?? []).map(test =>
      `<li><strong>${escape(test.label)}</strong><span>${test.ok ? 'Passed' : escape(test === diagnostic ? errorNames[test.category] ?? 'Check the diagnostic.' : test.error || test.detail || errorNames[test.category] || 'The result differed from the expected answer.')}</span></li>`
    ).join('')}</ul></details>` : ''}
    ${example ? `<section class="feedback-example" aria-label="One failed case"><h4>${escape(example.label)}</h4>
      ${task.study ? `<p>${example.preserveArgs ? 'This check compared the returned value and checked the input after the call.' :
        example.fn ? 'This check compared the function’s return value with the expected result.' : 'This check compared the printed output with the expected result.'}</p>` : ''}
      ${caseComparison(result.caseDetail)}
      ${nextMove ? `<p class="feedback-next"><strong>Try this.</strong> ${escape(nextMove)}</p>` : ''}
      ${archived ? '' : '<button type="button" data-action="case-edit">Edit and rerun this case</button>'}
    </section>` : ''}
    ${!archived && scheduled ? `<p>Next review ${review.ready ? 'is due' : 'opens ' + escape(dateTime.format(review.due))}.</p>` : ''}
    ${task?.study?.after ? `<div class="spaced"><h4>How the parts fit</h4><p>${escape(task.study.after)}</p></div>` : ''}
    ${task?.study?.reflection ? mechanismCheck(task, grade, archived, history()) : ''}
    ${task?.study?.reflection && !archived ? `<div class="spaced"><h4>Optional maintenance follow-up</h4>${followupStatus(history())}</div>` : ''}
    ${archived ? '' : `<p class="spaced">${action}</p>`}
  </div>`
}

function diagnosticHeading(grade) {
  const result = grade.feedback
  return result?.caseDetail ? 'One case to work through' : 'This check needs another look'
}

function stat(label, value) {
  return `<div class="stat"><span>${label}</span><b>${value.passes} of ${value.attempts} passed</b>
    ${value.attempts ? `<meter aria-label="${label} passes" value="${value.passes}" min="0" max="${value.attempts}"></meter>` : ''}</div>`
}

function eventRow(event) {
  const task = findTask(keyOfEvent(event))
  const assistance = event.assistance.length ? event.assistance.map(item => ({
    coached: 'coached switch', hint: 'hint used', reveal: 'solution seen', skip: 'check skipped', 'related-example': 'example shown'
  })[item] ?? item).join(', ') : 'no app help'
  return `<li><strong>${task ? attemptLink(task, event, task.title) : escape(event.exercise)}</strong>
    <span class="evidence-meta"><time datetime="${escape(event.at)}">${escape(dateTime.format(new Date(event.at)))}</time> ·
    ${escape(labels[event.activity] ?? event.activity)} · ${escape(event.evidence)} ${event.outcome === 'pass' ? 'pass' : 'miss'} · ${escape(assistance)}
    ${event.category ? ' · ' + escape(errorNames[event.category] ?? event.category) : ''}</span></li>`
}

const roadmapTrail = '<p class="eyebrow"><a href="#roadmap">← Roadmap</a></p>'

function renderProgress() {
  if (mathematics) {
    main.innerHTML = heading('Results and evidence', 'Mathematics readiness and practice', roadmapTrail) + examUI.readinessPanel() + (diagnosisUI?.panel('progress') ?? '') + mathUI.progress() + learn.progressMarkup() +
      `<details class="card settings"><summary>Mathematics local data</summary>
        <p class="spaced">Export or reset Mathematics lessons, checks, and coding drafts on this browser.</p>
        <div class="actions spaced"><a class="button" data-action="export" href="${exportUrl ?? '#progress'}" download="math-desk-progress.json">Export JSON</a>
        <button type="button" data-action="reset" class="warn">Reset local data</button></div>
      </details>`
    return
  }
  const events = history()
  const config = settings()
  const now = Date.now()
  const mastered = skills.flatMap(skill => {
    const latest = summarize(events, skill.id, now, config).recent.filter(event => event.evidence === 'independent').at(-1)
    const task = latest?.outcome === 'pass' && findTask(keyOfEvent(latest))
    return task ? [{ task, latest }] : []
  })
  main.innerHTML = heading('Results and evidence', `Evidence from the past ${config.windowDays} days · ${language}`, roadmapTrail) + examUI.readinessPanel() + (diagnosisUI?.panel('progress') ?? '') + `
    <section class="card capability-card" aria-labelledby="capabilities-title"><h2 id="capabilities-title">Demonstrated capabilities</h2>
      ${mastered.length ? `<ul class="evidence capability-list">${mastered.map(({ task, latest }) =>
        `<li><span class="tag check">Verified</span> <strong>${attemptLink(task, latest, task.title)}</strong><span class="evidence-meta">${escape(labels[latest.activity])} · ${escape(latest.evidence)} · ${escape(date.format(new Date(latest.at)))}</span></li>`).join('')}</ul>` :
        `<p class="muted">A fresh independent pass will add your first capability here.</p>
          <div class="actions spaced"><a href="#today">Find your next activity on the dashboard</a></div>`}
    </section>
    <section class="card skill-directory"><h2>Skills and practice</h2><div class="skill-grid">${skills.map(skill => {
      const report = summarize(events, skill.id, now, config)
      const review = schedule(events, skill.id, now, config)
      const periods = comparison(events, skill.id, now, config)
      const prerequisites = skill.requires.length ? skill.requires.map(nameOf).join(', ') : 'None'
      const practice = tasksFor(skill.id).filter(task => task.kind !== 'delayed')
      const available = review?.ready ? [review.task] : []
      const project = skill.id === capstone?.skill.id
      const stages = project ? summarize(events.filter(event => event.activity !== 'transfer'), skill.id, now, config) : report
      return `<details class="skill-card">
        <summary><span>${escape(skill.title)}</span><span class="evidence-meta">${skill.optional ? 'Optional capstone' : escape(report.status)}</span></summary>
        <p class="small muted spaced">${escape(skill.summary)}</p>
        <div class="stats">
          ${stat(project ? 'Independent build' : 'Independent', stages.independent)}${stat('Guided', stages.guided)}
          ${project ? stat('Independent follow-up', report.transfer) : stat('Delayed', report.delayed) + stat('Transfer', report.transfer)}
        </div>
        ${project ? `<p>Reasoning check · ${events.some(event => event.id === mechanismId) ? 'answer saved for self-check' : 'available after submitting the build'}. ${linkTo(capstone.bank[2], 'Open the attendance build')}</p>
          <h3 class="spaced">Optional maintenance follow-up</h3>${followupStatus(events, now)}` : ''}
        ${review ? `<p class="small">${review.exhausted ? 'Refresher' : 'Next delayed check'} ${review.ready ? 'due now' : 'due ' + escape(dateTime.format(review.due))}.</p>` : ''}
          <p class="small spaced">Prerequisites · ${escape(prerequisites)}</p>
          <p class="small">Retries · ${report.retries.passes} of ${report.retries.attempts}</p>
          <h3 class="spaced">Recent evidence</h3>
          ${report.all.length ? `<ul class="evidence small">${report.all.slice(-8).reverse().map(eventRow).join('')}</ul>` : '<p class="small muted">No graded attempts yet.</p>'}
          ${report.recurring.map(group => `<p class="small">Recurring issue · ${escape(errorNames[group.category] ?? group.category)} on ${group.tasks} distinct tasks.</p>`).join('')}
          <details class="comparison"><summary>30-day comparison</summary>
          ${periods.length ? periods.map(group => `<p class="small">Observational · ${escape(labels[group.activity])}, ${escape(group.difficulty)}.
            Latest 30 days ${rate(group.current)}. Previous 30 days ${rate(group.previous)}.</p>`).join('') :
            '<p class="small muted">Too early to tell</p>'}</details>
          <h3 class="spaced">Practice</h3>
          <ul class="library small">${[...practice, ...available].filter(task => !isFollowup(task)).map(task =>
            `<li>${linkTo(task, task.title)} · ${escape(activity(task))}${task.kind === 'extra' ? ` · ${escape(task.mode)}
              <span class="evidence-meta">${escape(course.objectiveFor(task.objective)?.block.objective)}</span>` : ''}</li>`).join('')}</ul>
      </details>`
    }).join('')}</div></section>
    ${learn.progressMarkup()}
    <details class="card settings">
      <summary>Review settings and local data</summary>
      <form id="settings">
        <div class="setting-fields">
          ${config.intervals.map((days, index) => `<label>Review gap ${index + 1} (days)<input type="number" name="gap${index}" required min=".01" max="365" step="any" value="${days}"></label>`).join('')}
          <label>Gap after miss (%)<input type="number" name="miss" required min="1" max="99" step="any" value="${config.missFactor * 100}"></label>
          <label>Evidence window (days)<input type="number" name="window" required min="1" max="365" value="${config.windowDays}"></label>
        </div>
        <p class="small muted">Delayed checks follow each lesson’s spaced-review schedule, the same one the Review page uses. These fixed gaps apply only to Practice that is not linked to a lesson.</p>
        <div class="actions"><button class="primary" type="submit">Save settings</button>
          <a class="button" data-action="export" href="${exportUrl ?? '#progress'}" download="${subject}-desk-progress.json">Export JSON</a>
          <button type="button" data-action="reset" class="warn">Reset local data</button></div>
      </form>
    </details>`
}

function promptDialog(title, body) {
  dialog.innerHTML = `<h2 id="dialog-title">${escape(title)}</h2>${body}`
  dialog.showModal()
}

function runLabel(result) {
  if (result.infrastructure) return result.infrastructure
  if (result.error) return [result.output, result.error].filter(Boolean).join('\n')
  return result.output || 'Finished with no printed output.'
}

async function execute(mode) {
  if (!active || running || learn.busy()) return
  if (mathUI.busy() || physicsUI?.busy()) return status('The runner is finishing a worked example. Try again after its output appears.')
  const task = active
  if (isFollowup(task) && !capstoneFollowup(history()).ready) return rerender('h1')
  if (mathematics && !mathUI.ready(task)) return rerender('h1')
  let draft = draftFor(task)
  const retryGrade = mode === 'case' ? itemExposure(history(), task).grades.at(-1) : null
  const retryCase = retryGrade && draft.feedbackGrade === retryGrade.id && feedbackCase(task, retryGrade)
  if (mode === 'case' && !retryCase) return
  if (mode === 'submit' && task.accepted && !draft.answer.trim()) {
    status('Enter your answer before submitting.')
    const field = document.querySelector('#answer')
    field.setCustomValidity('Enter your answer before submitting.')
    field.reportValidity()
    field.focus()
    return
  }
  if (mode === 'submit' && !task.accepted && !draft.code.trim()) {
    const field = document.querySelector('#code')
    const message = 'Write some ' + codeLanguage + ' before submitting.'
    status(message)
    field.setCustomValidity(message)
    field.reportValidity()
    field.focus()
    return
  }
  const job = { key: taskKey(task), epoch: read(EPOCH, ''), mode, focus: document.activeElement,
    message: mode === 'submit' ? 'Checking the submission…' : compiled ? 'Starting the ' + language + ' compiler…' :
      retryCase ? 'Starting the feedback case…' : 'Starting the sample…' }
  running = job
  let pending
  if (mode === 'submit') {
    await locked(() => {
      if (job.epoch !== read(EPOCH, '')) return
      draft = draftFor(task)
      const sameInput = item => item?.code === draft.code && item?.answer === draft.answer
      if (sameInput(draft.lastSubmission)) return
      pending = sameInput(draft.pending) ? draft.pending : { id: crypto.randomUUID(), code: draft.code, answer: draft.answer }
      if (history().some(event => event.id === pending.id)) {
        saveDraft(task, { lastSubmission: pending, pending: null })
        pending = undefined
      } else {
        saveDraft(task, { pending })
      }
    })
    if (job !== running) return
    if (!pending) {
      running = undefined
      status('This draft is already graded. Edit your work to submit a new practice attempt.')
      rerender('#grade')
      return
    }
  }
  const showPhase = message => {
    job.message = message
    if (active && taskKey(active) === job.key && job === running) {
      updatePractice(task, draftFor(task), null, null, false)
      status(message)
    }
  }
  showPhase(job.message)
  const slow = compiled ? setTimeout(() => showPhase('The local ' + language + ' compiler is still working. You can stop and keep your draft.'), 4000) : null
  const code = pending?.code ?? draft.code
  const sample = mode === 'run' && studySample(task)
  const runCode = sample ? code + '\nprint(' + sample.call + ')\n' : code
  const checked = pending && task.accepted ? gradeAnswer(task, pending.answer) :
    await runner.execute(runCode, pending ? task.tests : retryCase ? [retryCase] : null,
      retryCase ? { ...task.execution, feedbackRun: true } : task.execution, phase => {
      if (compiled && phase === 'ready') showPhase('Compiling ' + language + '…')
      else if (!compiled || phase === 'running') showPhase(retryCase ? 'Running the feedback case…' : mode === 'run' ? 'Running the sample…' : 'Checking the submission…')
    })
  clearTimeout(slow)
  let result = checked
  if (job !== running) return
  if (job.epoch !== read(EPOCH, '')) {
    running = undefined
    return
  }
  const feedback = result.error ? { results: [{ ok: false, label: codeLanguage + ' code', category: result.category, error: result.error }] } : result
  if (pending && !result.infrastructure && !isGradeResult(feedback)) {
    result = { infrastructure: 'The runner returned an incomplete grade. Try submitting again.' }
  }
  let message
  const reranCurrentDraft = retryCase && draftFor(task)?.code === code
  if (result.infrastructure) {
    message = result.infrastructure + ' No score was recorded.'
    await locked(() => {
      if (job.epoch === read(EPOCH, '')) write(LOG, record(history(), task, draft.session,
        { type: 'infrastructure', outcome: result.stopped ? 'stopped' : 'no-grade', category: 'runner' }))
    })
  } else if (pending) {
    let readinessChanged = false
    await locked(() => {
      if (job.epoch !== read(EPOCH, '')) return
      if (mathematics && !mathUI.ready(task)) {
        readinessChanged = true
        return
      }
      write(LOG, recordGrade(history(), task, draft.session, pending.id, feedback))
      if (draftFor(task)?.pending?.id === pending.id) saveDraft(task, { lastSubmission: pending, pending: null })
    })
    if (readinessChanged) {
      if (job !== running) return
      running = undefined
      if (active && taskKey(active) === job.key) rerender('h1')
      status('Readiness changed while checking. Your draft is saved.')
      return
    }
    message = 'Submission checked.'
  } else if (retryCase) {
    message = !reranCurrentDraft ? 'The feedback case finished on an earlier edit. Run it again to check the current draft.' :
      checked.error ? 'The feedback case could not run. Check the diagnostic. No grade recorded.' :
      checked.results?.[0]?.ok ? 'Feedback case passed. No grade recorded.' : 'Feedback case still differs. No grade recorded.'
  } else {
    message = runLabel(result)
  }
  if (job !== running) return
  running = undefined
  if (job.epoch !== read(EPOCH, '')) return
  const runState = result.infrastructure ? result.stopped ? 'cancelled' : 'interrupted' : result.error && !pending && !retryCase ? 'error' : ''
  const rerun = reranCurrentDraft && !result.infrastructure ? { gradeId: retryGrade.id, ok: result.results?.[0]?.ok === true,
    error: result.error, detail: result.caseDetail } : null
  const updated = saveDraft(task, {
    ...(result.infrastructure ? { notice: message } : pending || retryCase ? { notice: '' } : { notice: '', output: message }),
    ...(rerun ? { feedbackRun: rerun } : {}),
    ...(mathematics && mode === 'run' && draftFor(task)?.code === code ?
      { sampleEdit: !result.infrastructure && !result.error ? draftFor(task)?.editedAt ?? 0 : null } : {}),
    runState
  })
  if (page === 'practice' && active && taskKey(active) === job.key) {
    const focused = document.activeElement
    const events = history()
    const grade = itemExposure(events, task).grades.at(-1)
    updatePractice(task, updated, events, grade, Boolean(pending && !result.infrastructure))
    if (pending && !result.infrastructure && (focused === job.focus || focused === document.body || focused.dataset.action === 'stop')) main.querySelector('#grade')?.focus()
    if (focused.dataset.action === 'stop' && result.infrastructure) main.querySelector(`[data-action="${mode}"]`)?.focus()
    const announcement = result.infrastructure || retryCase ? message : pending ?
      'Submission checked. ' + (grade?.outcome === 'pass' ? 'Passed.' : 'Needs another try.') :
      result.error ? 'The sample needs attention. Check Output.' : 'Sample output is ready.'
    status(announcement + (mathematics && pending && !result.infrastructure ? ' ' + mathUI.readinessMessage(task) : ''))
  }
}

function clearExport() {
  if (exportUrl) URL.revokeObjectURL(exportUrl)
  exportUrl = undefined
}

function exportData(link) {
  const drafts = Object.fromEntries(draftKeys().map(key => [key.slice(DRAFTS.length), read(key, null)]))
  const payload = { schema: 1, ...(subject === 'python' ? {} : { language: subject }), exportedAt: new Date().toISOString(), settings: settings(), session: ui(), events: history(), drafts, learn: learn.exportData(),
    reviews: reviewUI.exportData(),
    ...(mathematics ? { readiness: mathUI.exportReadiness() } : {}),
    ...(projectUI ? { projects: projectUI.exportData() } : {}),
    ...(physicsUI ? { physicsDiagnostics: physicsUI.exportDiagnostics(), physicsFieldwork: physicsUI.fieldwork.records() } : {}),
    ...(diagnosisUI?.enabled ? { diagnosisFeedback: diagnosisUI.exportData() } : {}) }
  clearExport()
  exportUrl = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
  link.href = exportUrl
  status('Progress JSON exported.')
}

async function reset() {
  dialog.close()
  running = undefined
  learn.reset()
  if (mathematics) mathUI.resetGuides()
  clearExport()
  runner.cancel()
  await locked(() => {
    Object.keys(localStorage).filter(key => key.startsWith(PREFIX)).forEach(key => localStorage.removeItem(key))
    write(EPOCH, crypto.randomUUID())
  })
  if (location.hash === '#today') rerender('h1')
  else location.hash = 'today'
  status('Local progress and drafts reset.')
}

main.addEventListener('input', ({ target }) => {
  if (!active) return
  if (target.form?.id === 'capstone-mechanism') {
    saveDraft(active, { mechanism: { ...draftFor(active).mechanism, [target.name]: target.value } })
    return
  }
  const edit = { editedAt: Date.now(), dismissed: false, feedbackRun: null, ...(mathematics ? { sampleEdit: null } : {}) }
  const field = { code: 'code', answer: 'answer', why: 'why' }[target.id]
  if (!field) return
  if (field === 'answer' || field === 'code') target.setCustomValidity('')
  saveDraft(active, { ...edit, [field]: target.value })
  main.querySelector('#feedback-case-run')?.replaceChildren()
})

main.addEventListener('keydown', event => {
  if (event.altKey && event.key === 'Enter' && event.target.id === 'code') {
    event.preventDefault()
    execute('run')
  }
})

main.addEventListener('submit', event => {
  if (event.target.id === 'capstone-mechanism' && active?.study?.reflection) {
    event.preventDefault()
    const task = active
    const response = Object.fromEntries(new FormData(event.target))
    const result = checkAttendanceWitness(response)
    if (result.error || !response.why.trim()) {
      const error = event.target.querySelector('#mechanism-error')
      error.textContent = result.error ?? 'Explain your prediction before saving.'
      error.hidden = false
      return
    }
    const grade = itemExposure(history(), task).grades.at(-1)
    if (grade) log(task, draftFor(task).session, { id: mechanismId, type: 'reasoning-check', gradeId: grade.id, response, result })
      .then(() => { if (active === task) rerender('#mechanism-heading') })
    return
  }
  if (event.target.id !== 'settings') return
  event.preventDefault()
  const form = new FormData(event.target)
  write(CONFIG, {
    ...settings(),
    intervals: [0, 1, 2].map(index => Number(form.get('gap' + index))),
    missFactor: Number(form.get('miss')) / 100,
    windowDays: Number(form.get('window'))
  })
  rerender('.settings summary')
  status('Review settings saved.')
})

main.addEventListener('click', async event => {
  const control = event.target.closest('[data-action]')
  const action = control?.dataset.action
  if (!action) return
  if (control.getAttribute('aria-disabled') === 'true') return
  if (action === 'starting') {
    promptDialog('Starting check', `<form id="starting">
      <p>Predict the output after the assignment and update.</p><pre class="code spaced">${escape(cpp ?
        cppProgram('int cups = 4;\ncups += 2;\nstd::cout << cups;') : subject === 'c' ? cProgram('int cups = 4;\ncups += 2;\nprintf("%d", cups);') :
        'cups = 4\ncups = cups + 2\nprint(cups)')}</pre>
      <fieldset><legend>What is printed?</legend>
        ${[4, 6, 8].map(number => `<label><input type="radio" name="prediction" value="${number}" required> ${number}</label>`).join('')}
      </fieldset>
      <div class="actions"><button class="primary" type="submit">Check prediction</button><button type="button" data-dialog="close">Close</button></div>
      </form>`)
    return
  }
  if (action === 'skip-starting') {
    updateUI({ starting: 'skipped' })
    rerender('h1')
    status('Starting check skipped.')
    return
  }
  if (action === 'export') return exportData(event.target.closest('[data-action="export"]'))
  if (action === 'reset') {
    promptDialog('Reset local data?', `<p>This erases saved ${language} attempts, drafts, and settings from this browser. Export JSON first if you want a copy.</p>
      <div class="actions"><button data-dialog="close" autofocus>Cancel</button><button class="warn" data-dialog="reset">Erase local data</button></div>`)
    return
  }
  const task = active
  if (!task) return
  const draft = draftFor(task)
  if (action === 'resume-edit' || action === 'code-help') {
    control.classList.remove('primary')
    updatePractice(task, draft, null, null, false)
    if (action === 'code-help') return mathUI.focusCodeNote()
    return main.querySelector('#code')?.focus()
  }
  if (action === 'output') return main.querySelector('#output-title')?.focus()
  if (action === 'edit') return main.querySelector('#code')?.focus()
  if (action === 'case-edit' && !running) {
    const grade = itemExposure(history(), task).grades.at(-1)
    if (!feedbackCase(task, grade)) return
    updateCaseControls(task, saveDraft(task, { feedbackGrade: grade.id }), grade)
    main.querySelector('#code')?.focus()
    status('Edit your answer, then choose Run feedback case.')
    return
  }
  if (action === 'run' || action === 'case' || action === 'submit') return execute(action)
  if (action === 'stop') return runner.cancel()
  if (action === 'pause' || action === 'skip') {
    if (action === 'skip') {
      await log(task, draft.session, { type: 'skip', outcome: 'unscored' })
      saveDraft(task, { dismissed: true })
    }
    if (action === 'pause') runner.cancel()
    location.hash = 'today'
    return
  }
  if (action === 'reasoning') {
    saveDraft(task, { reasoning: true })
    rerender('#reasoning')
    return
  }
  if (action === 'coach' && !running) {
    promptDialog('Switch to coached practice?', `<p>Your draft stays here. The independent check closes without a score, and hints become available.</p>
      <div class="actions"><button data-dialog="close" autofocus>Keep checking</button><button class="primary" data-dialog="coach">Switch to coaching</button></div>`)
    return
  }
  if (running || isFresh(history(), task)) return
  if (action === 'hint') {
    const levels = history().filter(entry => entry.type === 'hint' && keyOfEvent(entry) === taskKey(task)).length
    if (levels < task.hints.length) await log(task, draft.session, { id: 'hint/' + taskKey(task) + '/' + (levels + 1), type: 'hint', level: levels + 1 })
    rerender('#hint-result')
  }
  if (action === 'related') {
    await log(task, draft.session, { id: 'related/' + taskKey(task), type: 'related-example' })
    rerender('#hint-result')
  }
  if (action === 'solution') {
    if (!draft.solutionOpen) await log(task, draft.session, { id: 'reveal/' + taskKey(task), type: 'reveal', revealed: true })
    saveDraft(task, { solutionOpen: !draft.solutionOpen })
    rerender(draft.solutionOpen ? '[data-action="solution"]' : '#solution-result')
  }
})

main.addEventListener('toggle', event => {
  if (active && event.target.matches?.('details.help') && main.contains(event.target)) {
    expandedHelp = event.target.open ? taskKey(active) : undefined
  }
}, true)

dialog.addEventListener('submit', event => {
  if (event.target.id !== 'starting') return
  event.preventDefault()
  const right = new FormData(event.target).get('prediction') === '6'
  updateUI({ starting: 'completed' })
  dialog.innerHTML = `<h2 id="dialog-title">${right ? 'Correct' : 'Follow the reassignment'}</h2>
    <p>The second line reads the current value, 4, then adds 2. The assignment stores 6 back in cups.</p>
    <button class="spaced primary" data-dialog="finish-starting">Continue</button>`
  dialog.querySelector('button').focus()
})

dialog.addEventListener('click', async event => {
  const action = event.target.closest('[data-dialog]')?.dataset.dialog
  if (action === 'close') dialog.close()
  if (action === 'finish-starting') {
    dialog.close()
    rerender('h1')
  }
  if (action === 'reset') return reset()
  if (action === 'coach' && active && !running) {
    const task = active
    await log(task, draftFor(task).session, { id: 'coach/' + taskKey(task), type: 'coached', outcome: 'unscored' })
    dialog.close()
    rerender('[data-action="hint"]')
  }
})

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault()
  main.focus()
})
function focusRoute(oldURL) {
  const comparison = main.querySelector('[data-study-arrival]')
  if (comparison) {
    comparison.removeAttribute('data-study-arrival')
    comparison.focus({ preventScroll: true })
    comparison.scrollIntoView({ block: 'start' })
    return
  }
  const { section, key, detail, subsection, focus } = route()
  // Arriving from the map, the location control briefly takes up the mark the learner chose there.
  if (oldURL && new URL(oldURL).hash.startsWith('#roadmap/')) main.querySelector('.study-locator')?.setAttribute('data-arrived', '')
  if (section === 'practice' && key === 'section' && detail && !detail.startsWith('strand:')) {
    const title = main.querySelector('#practice-section-title')
    const panel = main.querySelector('#practice-panel')
    if (title && panel) {
      title.focus({ preventScroll: true })
      panel.scrollIntoView({ block: 'start' })
      return
    }
  }
  if (section === 'textbook' && (textbook?.focusDestination() || physicsUI?.focusBook(detail))) return
  if (section === 'math-reading' && mathematics && mathUI.focusBook(focus)) return
  if (mathematics && ((section === 'learn' && subsection === 'code-help') ||
      (section === 'practice' && focus === 'code-help')) && mathUI.focusCodeNote()) return
  if (section === 'roadmap') {
    // Back to the entry a lesson was opened from restores focus to the planet or lesson-map entry the learner
    // activated. Otherwise a lesson named in the address (Locate) focuses its planet, or its entry, and a
    // return with neither falls back to the entry for the previous lesson.
    const previous = oldURL && new URL(oldURL).href
    const shown = element => element && !element.closest('[hidden]') ? element : undefined
    // SVG links expose href as an animated value, so compare resolved attributes. (This module's history() is the Practice log.)
    const opens = link => new URL(link.getAttribute('href'), location.href).href === previous
    const planets = [...main.querySelectorAll('a.orrery-planet')], entries = [...main.querySelectorAll('.atlas-lesson-blocks a[data-block]')]
    const origin = previous && window.history.state?.atlasOrigin
    const returned = origin && ((origin === 'planet' && shown(planets.find(opens))) || entries.find(opens))
    const located = shown(planets.find(link => link.hasAttribute('data-located'))) || entries.find(link => link.hasAttribute('data-located'))
    const lesson = returned || located || (previous && entries.find(opens))
    if (lesson) {
      main.querySelector('a.orrery-planet[data-block="' + CSS.escape(lesson.dataset.block) + '"]')?.setAttribute('data-arrived', '')
      // Leave the page where it is when the place is already in view; otherwise bring it to the middle. A planet
      // may still be gliding, so its whole map is what must be in view.
      const frame = lesson.closest('.atlas-chart') ?? lesson
      const box = frame.getBoundingClientRect()
      lesson.focus({ preventScroll: true })
      if (box.top < 56 || box.bottom > innerHeight - 56) frame.scrollIntoView({ block: 'center' })
      return
    }
    if (!detail && oldURL && new URL(oldURL).hash === '#roadmap/system/algorithms') {
      const star = main.querySelector('[data-node="algorithms"]:not([hidden])')
      if (star) { star.focus(); return }
    }
    const unit = main.querySelector('#outline-unit')
    if (unit && detail && detail !== 'unlocks') {
      // A unit (or chapter) address opens it under the route; bring its checkpoints into view.
      const title = unit.querySelector('#outline-unit-title')
      title.focus({ preventScroll: true })
      unit.scrollIntoView({ block: 'start' })
    }
    else if (detail === 'unlocks') main.querySelector('#roadmap-unlocks')?.focus()
    else if (detail && main.querySelector('#atlas-selected')) main.querySelector('#atlas-selected').focus()
    // Choosing a star on a course's tree (#roadmap/sky/<course>/<lesson>) moves focus to that lesson's panel,
    // as choosing a node on the whole map does, so its actions are the next Tab stop.
    else if (location.hash.split('/').length > 3 && main.querySelector('#csky-selected')) {
      const title = main.querySelector('#csky-selected')
      const box = title.getBoundingClientRect()
      title.focus({ preventScroll: true })
      if (box.top < 56 || box.bottom > innerHeight - 56) title.scrollIntoView({ block: 'center' })
    }
    else {
      main.querySelector('#roadmap-course-title')?.focus({ preventScroll: true })
      scrollTo(0, 0)
    }
    return
  }
  if (section === 'learn' && subsection === 'checkpoint' && main.querySelector('#checkpoint-title')) {
    main.querySelector('#checkpoint-title').focus()
    return
  }
  if (section === 'learn' && detail === 'project' && main.querySelector('#unit-project-title')) {
    main.querySelector('#unit-project-title').focus()
    return
  }
  if (section === 'learn' && detail) {
    const historyNote = oldURL && new URL(oldURL).hash.startsWith('#textbook/') && main.querySelector('#lesson-history[open] > summary')
    const destination = historyNote || main.querySelector('#lesson-block')
    if (destination) {
      const nearTitle = destination.getBoundingClientRect().top - main.querySelector('.page-head').getBoundingClientRect().top < innerHeight / 2
      destination.focus({ preventScroll: true })
      if (nearTitle && !historyNote) scrollTo(0, 0)
      else {
        const top = historyNote || main.querySelector('.lesson-running-head') || destination
        top.scrollIntoView({ block: 'start' })
      }
      return
    }
  }
  main.querySelector('h1')?.focus({ preventScroll: true })
  scrollTo(0, 0)
}

addEventListener('hashchange', ({ oldURL }) => {
  fieldUI.cancel()
  projectUI?.cancel()
  learn.cancel()
  textbook?.cancel()
  mathUI.cancel()
  physicsUI?.cancel()
  status('')
  render()
  focusRoute(oldURL)
})
addEventListener('storage', event => {
  if (event.key === EPOCH && event.newValue !== event.oldValue) {
    running = undefined
    learn.reset()
    projectUI?.cancel()
    textbook?.cancel()
    mathUI.cancel()
    physicsUI?.cancel()
    if (mathematics) mathUI.resetGuides()
    clearExport()
    runner.cancel()
    location.hash = 'today'
    rerender('h1')
  } else if (mathematics && active?.kind === 'application' &&
      (event.key === PYTHON_PREFIX + 'generation' || event.key === PYTHON_PREFIX + 'events') && !mathUI.ready(active)) {
    runner.cancel()
    rerender('h1')
    status('The application needs a verified Python result. Your draft is saved.')
  }
})

const courseGroups = [['Programming', ['python', 'cpp', 'c']], ['Maths', ['linear', 'calculus', 'discrete', 'number-theory', 'physics-maths']], ['Science', ['physics']]]
createContentsPanel({
  dialog: document.querySelector('#contents-panel'), escape, storage: localStorage, groups: courseGroups,
  currentCourse: () => mathematics ? mathStrand.id : subject,
  currentPlace: () => page === 'learn' && learn.currentBlock() ? locateLesson(course, learn.currentBlock()) : undefined
})

// The menu and dashboard use the same snapshot of the course records.
function renderCourseSwitch(currentId, tallies) {
  const current = tallies.find(entry => entry.id === currentId) ?? tallies[0]
  document.querySelector('#course-name').textContent = current.title
  document.querySelector('.short-course').textContent = mathematics ? 'Maths' : current.title
  courseButton.title = 'Change course · ' + current.title
  courseButton.setAttribute('aria-label', 'Change course, ' + (mathematics ? 'Maths, ' : '') + current.title)
  document.querySelector('#course-count').textContent = current.tried + ' of ' + current.total + ' tried'
  const groups = courseGroups
  const listed = new Set(groups.flatMap(([, ids]) => ids))
  const extra = tallies.filter(entry => !listed.has(entry.id)).map(entry => entry.id)
  courseMenu.innerHTML = [...groups, ...(extra.length ? [['More', extra]] : [])].map(([group, ids]) => {
    const entries = ids.map(id => tallies.find(entry => entry.id === id)).filter(Boolean)
    return entries.length ? '<p>' + group + '</p><ul role="list">' + entries.map(entry => '<li><a href="' + escape(entry.href) + '"' +
      (entry.id === current.id ? ' aria-current="true"' : '') + '>' +
      '<span>' + escape(entry.title) + '</span><small>' + entry.tried + '/' + entry.total + '<span class="visually-hidden"> checkpoints tried</span></small></a></li>').join('') + '</ul>' : ''
  }).join('')
}

function setCourseMenu(open, focus) {
  if (open) setNavigation(false)
  courseMenu.hidden = !open
  courseButton.setAttribute('aria-expanded', String(open))
  if (open && focus) (courseMenu.querySelector('[aria-current]') ?? courseMenu.querySelector('a'))?.focus()
}

courseButton.addEventListener('click', () => setCourseMenu(courseMenu.hidden, false))
courseButton.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown') { event.preventDefault(); setCourseMenu(true, true) }
  else if (event.key === 'Escape' && !courseMenu.hidden) { event.preventDefault(); setCourseMenu(false) }
})
courseMenu.addEventListener('keydown', event => {
  const links = [...courseMenu.querySelectorAll('a')]
  const index = links.indexOf(document.activeElement)
  if (event.key === 'Escape') { setCourseMenu(false); courseButton.focus() }
  else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    links[(index + (event.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length]?.focus()
  }
})
courseMenu.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link) return
  const destination = new URL(link.getAttribute('href'), location.origin)
  setCourseMenu(false)
  if (destination.href === location.href) { event.preventDefault(); main.querySelector('h1')?.focus() }
})
function setNavigation(open) {
  if (open) setCourseMenu(false)
  navToggle.setAttribute('aria-expanded', String(open))
}
// In the compact header, keep the study menu last in both the visual and keyboard order.
const compactBar = matchMedia('(max-width: 64rem)')
function placeNavigation() {
  setNavigation(false)
  const group = navToggle.parentElement
  if (compactBar.matches) document.querySelector('.desk-bar').append(group)
  else document.querySelector('.find-lesson').before(group)
}
compactBar.addEventListener('change', placeNavigation)
placeNavigation()
navToggle.addEventListener('click', () => setNavigation(navToggle.getAttribute('aria-expanded') !== 'true'))
nav.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link) return
  setNavigation(false)
  if (link.href === location.href) main.querySelector('h1')?.focus()
})
navToggle.parentElement.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    setNavigation(false)
    navToggle.focus()
  }
})
function closeOutsideMenus(event) {
  if (!courseMenu.hidden && !event.target.closest('#course-switch')) setCourseMenu(false)
  if (navToggle.getAttribute('aria-expanded') === 'true' && !event.target.closest('.nav-switch')) setNavigation(false)
}
document.addEventListener('click', closeOutsideMenus)
document.addEventListener('focusin', closeOutsideMenus)

render()
if (location.hash || route().section === 'textbook') focusRoute()


// Subtle release tag in the footer and a non-destructive reload notice when
// the local launcher updates Python Desk in the background. Uses dynamic
// import() so the app keeps its restrictive default-src 'none' CSP.
let initialBuild = null
let latestNotifiedBuild = null
let lastBuildCheckAt = 0
function showUpdateBanner(version) {
  const banner = document.getElementById('update-banner')
  if (!banner) return
  banner.textContent = ''
  const text = document.createElement('span')
  text.textContent = version
    ? 'Python Desk updated to ' + version + '.'
    : 'A newer version of Python Desk is ready.'
  const actions = document.createElement('span')
  actions.className = 'update-banner-actions'
  const reload = document.createElement('button')
  reload.type = 'button'
  reload.className = 'update-banner-reload'
  reload.textContent = 'Reload'
  reload.addEventListener('click', () => location.reload())
  const dismiss = document.createElement('button')
  dismiss.type = 'button'
  dismiss.className = 'update-banner-dismiss'
  dismiss.setAttribute('aria-label', 'Dismiss update notice')
  dismiss.textContent = 'Dismiss'
  dismiss.addEventListener('click', () => { banner.hidden = true })
  actions.append(reload, dismiss)
  banner.append(text, actions)
  banner.hidden = false
}
async function checkLocalBuild(isInitial = false) {
  const now = Date.now()
  if (!isInitial && now - lastBuildCheckAt < 10000) return
  lastBuildCheckAt = now
  try {
    const mod = await import(isInitial ? '/version.mjs' : '/version.mjs?t=' + now)
    const build = mod.APP_BUILD || null
    const version = mod.APP_VERSION || null
    if (isInitial) {
      initialBuild = build
      const tag = document.getElementById('app-version')
      if (tag && version) { tag.textContent = version; tag.hidden = false; tag.title = 'Python Desk ' + version }
      return
    }
    if (initialBuild && build && build !== initialBuild && build !== latestNotifiedBuild) {
      latestNotifiedBuild = build
      showUpdateBanner(version)
    }
  } catch {}
}
checkLocalBuild(true)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') checkLocalBuild(false)
})
setInterval(() => {
  if (document.visibilityState === 'visible') checkLocalBuild(false)
}, 60000)
