// One contents model for every course: part → chapter → lessons. The Contents panel, the lesson margin,
// the bar above a lesson and Previous/Next all read it, so they agree on titles, numbers and order.
// Browsing or searching never writes learning evidence.
import { contentKey, lessonLink, quizLink } from './course.mjs'
import { guidedLessons } from './guided-lesson.mjs'
import { createLearnStore } from './learn-model.mjs'
import { partOf, strandTopics } from './lesson-topics.mjs'
import { bookChapter, mathBooks, strands } from './math-model.mjs'
import { physicsTopics } from './physics-course.mjs'
import { roadmapCourses } from './roadmap-graph.mjs'

const slug = title => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const normalise = text => String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim()

export function topicsFor(strand) {
  const groups = mathBooks[strand.id]?.groups
  if (!groups) return strandTopics[strand.id]
  const taught = new Set(strand.blocks.map(block => block.id))
  return groups.map(({ title, chapters }) => ({ title, part: partOf(title), lessons: chapters.filter(id => taught.has(id)) }))
    .filter(topic => topic.lessons.length)
}

function lessonEntry(path, chapter, block, extra) {
  return { id: block.id, title: block.objective, href: path + lessonLink(chapter, block), item: contentKey(block.checkpoint), block, ...extra }
}

const quizEntry = (path, quiz, title) => ({ title, href: path + quizLink(quiz), id: quiz.id })

function chapterEntry(path, chapter) {
  const optional = [[chapter.extension, 'Optional extension'], [chapter.study, 'Debugging study']].filter(([block]) => block)
    .map(([block, label]) => lessonEntry(path, chapter, block, { optional: true, note: label }))
  return {
    id: chapter.id, title: chapter.title, optional,
    lessons: chapter.blocks.map(block => lessonEntry(path, chapter, block)),
    quizzes: chapter.quiz ? [quizEntry(path, chapter.quiz, 'Chapter quiz')] : []
  }
}

function partsFor({ id, path, course, units }) {
  const strand = strands.find(entry => entry.id === id)
  if (strand) {
    const chapter = course.findChapter(strand.skill)
    const parts = []
    for (const topic of topicsFor(strand)) {
      const title = topic.part ?? ''
      if (parts.at(-1)?.title !== title) parts.push({ title, chapters: [] })
      parts.at(-1).chapters.push({ id: slug(topic.title), title: topic.title, optional: [], quizzes: [], lessons: topic.lessons.map(lesson => {
        const block = chapter.blocks.find(entry => entry.id === lesson)
        const topicName = bookChapter(strand, lesson)?.topic
        return lessonEntry(path, chapter, block, { note: topicName === block.objective ? undefined : topicName })
      }) })
    }
    if (chapter.quiz) parts.at(-1).quiz = quizEntry(path, chapter.quiz, 'Math readiness check')
    return parts
  }
  const chaptersOf = unit => unit.members.map(course.findChapter).filter(Boolean).map(chapter => chapterEntry(path, chapter))
  // Each Physics unit is one chapter, so its second quiz sits beside the first.
  if (id === 'physics') return physicsTopics.map(topic => ({
    title: topic.title, chapters: topic.units.flatMap(({ id: member }) => {
      const unit = units.find(entry => entry.members.includes(member))
      const found = chaptersOf(unit)
      if (unit.quiz) found.at(-1).quizzes.push(quizEntry(path, unit.quiz, 'Ideas check'))
      return found
    })
  }))
  return units.map(unit => ({
    title: units.length > 1 ? unit.title : '', href: path + '#learn/' + contentKey(unit), chapters: chaptersOf(unit),
    quiz: unit.quiz && quizEntry(path, unit.quiz, 'Unit quiz')
  }))
}

let catalogue
export function courseContents() {
  if (catalogue) return catalogue
  catalogue = roadmapCourses().map(source => {
    const parts = partsFor(source)
    const chapters = parts.flatMap(part => part.chapters)
    chapters.forEach((chapter, index) => { chapter.number = index + 1 })
    return { id: source.id, title: source.title, path: source.path, prefix: source.prefix, course: source.course, parts, chapters,
      lessons: chapters.flatMap(chapter => chapter.lessons) }
  })
  return catalogue
}

// Where a lesson sits. An extension or debugging study belongs beside the main lesson it builds on.
export function locateLesson(course, block) {
  for (const entry of courseContents()) {
    if (entry.course !== course) continue
    for (const part of entry.parts) for (const chapter of part.chapters) {
      const optional = chapter.optional.find(lesson => lesson.id === block.id)
      const index = chapter.lessons.findIndex(lesson => lesson.id === (optional ? block.relatedObjective : block.id))
      if (index < 0) continue
      const lesson = chapter.lessons[index]
      const order = entry.lessons.indexOf(lesson)
      return { course: entry, part, chapter, lesson: optional ?? lesson, optional: Boolean(optional), index,
        previous: optional ? lesson : entry.lessons[order - 1], next: entry.lessons[order + 1] }
    }
  }
}
export const chapterOf = (course, lesson) => course.chapters.find(chapter => chapter.lessons.includes(lesson) || chapter.optional.includes(lesson))

// Self-reviewed answers count as tried only, as they do on the Roadmap.
export function lessonStates(storage, prefix) {
  const store = createLearnStore(storage, prefix)
  const states = new Map()
  for (const event of store.checkpoints()) {
    if (event.action !== 'response' || !event.grade) continue
    if (event.grade.ok === true && !event.grade.selfReview) states.set(event.item, 'verified')
    else if (!states.has(event.item)) states.set(event.item, 'tried')
  }
  const taken = new Set(store.results().map(result => result.quiz))
  return entry => entry.item ? states.get(entry.item) ?? 'open' : taken.has(entry.id) ? 'taken' : 'open'
}

// ---- Search -------------------------------------------------------------------------------------------

const searchText = new WeakMap()
// A guided lesson teaches in place of the block prose, so its own words are what a learner remembers.
const words = value => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(words) : []
function textOf(lesson) {
  if (!searchText.has(lesson)) {
    const { block } = lesson
    searchText.set(lesson, ' ' + normalise([block.prose, block.checkpoint?.prompt,
      Object.hasOwn(guidedLessons, block.id) && words([guidedLessons[block.id].opening, guidedLessons[block.id].closing])].flat().filter(Boolean).join(' ')))
  }
  return searchText.get(lesson)
}

// Every word must begin a word in the text. Titles come first, then topic names, then lessons that only
// mention the words. The current course comes before the others within each step.
export function searchLessons(query, currentId, { limit = 40, mentions = 12 } = {}) {
  const wanted = normalise(query).split(' ').filter(Boolean)
  if (!wanted.length) return []
  const has = text => wanted.every(word => text.includes(' ' + word))
  const found = [[], [], []]
  for (const course of [...courseContents()].sort((a, b) => (b.id === currentId) - (a.id === currentId))) {
    for (const part of course.parts) for (const chapter of part.chapters) for (const lesson of [...chapter.lessons, ...chapter.optional]) {
      const title = ' ' + normalise(lesson.title)
      const names = title + ' ' + normalise([lesson.note, chapter.title, part.title, course.title].filter(Boolean).join(' '))
      const rank = has(title) ? 0 : has(names) ? 1 : has(names + textOf(lesson)) ? 2 : -1
      if (rank >= 0) found[rank].push({ course, part, chapter, lesson, rank })
    }
  }
  return [...found[0], ...found[1], ...found[2].slice(0, mentions)].slice(0, limit)
}

// ---- Markup -------------------------------------------------------------------------------------------

const icons = {
  contents: '<path d="M8 5h13M8 12h13M8 19h13M3.5 5h.01M3.5 12h.01M3.5 19h.01"/>',
  previous: '<path d="m14.5 5-7 7 7 7"/>',
  next: '<path d="m9.5 5 7 7-7 7"/>'
}
const icon = name => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>'
export const contentsButton = (label = 'Contents') =>
  '<button type="button" class="contents-button" data-open-contents aria-haspopup="dialog" title="Find any lesson (Ctrl+K)">' + icon('contents') + '<span>' + label + '</span></button>'

const local = (course, href, samePage) => samePage ? href.slice(course.path.length) : href

function lessonRow(lesson, { course, escape, state, current, samePage }) {
  return '<li data-state="' + state + '"><a href="' + escape(local(course, lesson.href, samePage)) + '"' + (lesson.id === current ? ' aria-current="step"' : '') + '>' +
    '<span class="contents-dot" aria-hidden="true"></span><span class="contents-name">' + escape(lesson.title) +
    (lesson.note ? '<small>' + escape(lesson.note) + '</small>' : '') + '</span>' +
    said(state) + '</a></li>'
}
const said = state => state === 'open' ? '' : '<span class="visually-hidden">, ' + state + '</span>'

export function chapterMarkup(chapter, options) {
  const { escape, stateOf, course, openChapter, samePage } = options
  const tried = chapter.lessons.filter(lesson => stateOf(lesson) !== 'open').length
  const rows = [...chapter.lessons, ...chapter.optional].map(lesson => lessonRow(lesson, { ...options, state: stateOf(lesson) })).join('')
  const quizzes = chapter.quizzes.map(quiz => '<li class="contents-quiz" data-state="' + stateOf(quiz) + '"><a href="' + escape(local(course, quiz.href, samePage)) +
    '"><span class="contents-dot" aria-hidden="true"></span><span class="contents-name">' + quiz.title + '</span>' + said(stateOf(quiz)) + '</a></li>').join('')
  return '<details class="contents-chapter"' + (chapter === openChapter ? ' open data-here' : '') + '><summary><span class="contents-number" aria-hidden="true">' +
    String(chapter.number).padStart(2, '0') + '</span><span class="contents-title">' + escape(chapter.title) + '</span><small' +
    (tried === chapter.lessons.length ? ' data-done' : '') + '>' + tried + '/' + chapter.lessons.length + '<span class="visually-hidden"> tried</span></small></summary><ol role="list">' + rows + quizzes + '</ol></details>'
}

export function treeMarkup(course, parts, options) {
  const { escape, level = 3, samePage, stateOf } = options
  return parts.map(part => '<section class="contents-part">' +
    (part.title ? '<h' + level + '>' + (part.href ? '<a href="' + escape(local(course, part.href, samePage)) + '">' + escape(part.title) + '</a>' : escape(part.title)) + '</h' + level + '>' : '') +
    part.chapters.map(chapter => chapterMarkup(chapter, { ...options, course })).join('') +
    (part.quiz ? '<p class="contents-unit-quiz"><a href="' + escape(local(course, part.quiz.href, samePage)) + '">' + part.quiz.title + '</a>' + (stateOf(part.quiz) === 'taken' ? ' <small>Taken</small>' : '') + '</p>' : '') + '</section>').join('')
}

// The bar stays at the top of a long lesson.
export function lessonBar(place, escape) {
  if (!place) return ''
  const { course, chapter, index, optional, previous, next } = place
  const step = (lesson, direction) => lesson ? '<a class="lesson-step" rel="' + (direction === 'previous' ? 'prev' : 'next') + '" href="' + escape(local(course, lesson.href, true)) +
    '" aria-label="' + (direction === 'previous' ? 'Previous' : 'Next') + ' lesson: ' + escape(lesson.title) + '" title="' + escape(lesson.title) + '">' +
    (direction === 'previous' ? icon(direction) + '<span>Previous</span>' : '<span>Next</span>' + icon(direction)) + '</a>' :
    '<span class="lesson-step" aria-hidden="true" data-end>' + (direction === 'previous' ? icon(direction) + '<span>Previous</span>' : '<span>Next</span>' + icon(direction)) + '</span>'
  return '<div class="lesson-bar">' + contentsButton() +
    '<p><strong>' + escape(chapter.title) + '</strong><span>' + (optional ? 'Optional' : (index + 1) + ' of ' + chapter.lessons.length) + '</span></p>' +
    '<nav aria-label="Lesson order">' + step(previous, 'previous') + step(next, 'next') + '</nav></div>'
}

// Previous and Next at the foot of a lesson name where they lead, including into the next chapter.
export function lessonTurn(place, escape, { primary = false } = {}) {
  if (!place || (!place.previous && !place.next)) return ''
  const card = (lesson, direction) => {
    if (!lesson) return ''
    const chapter = chapterOf(place.course, lesson)
    const crossing = chapter !== place.chapter
    const label = place.optional && direction === 'previous' ? 'Back to the main lesson' :
      (direction === 'previous' ? 'Previous' : 'Next') + (crossing ? ' chapter · ' + chapter.title : ' lesson')
    return '<a class="turn-card turn-' + direction + (direction === 'next' && primary ? ' turn-primary' : '') + '" href="' + escape(local(place.course, lesson.href, true)) + '">' +
      '<small>' + escape(label) + '</small><strong>' + escape(lesson.title) + '</strong></a>'
  }
  return '<nav class="lesson-turn" aria-label="Continue">' + card(place.previous, 'previous') + card(place.next, 'next') + '</nav>'
}

// ---- Panel -------------------------------------------------------------------------------------------

export function createContentsPanel({ dialog, escape, storage, currentCourse, currentPlace, groups }) {
  let courseId
  dialog.innerHTML = '<div class="contents-head"><h2 id="contents-heading" tabindex="-1">Contents</h2>' +
    '<button type="button" class="quiet contents-close" aria-label="Close contents">Close</button>' +
    '<input type="search" id="contents-search" aria-label="Find a lesson in any course" placeholder="Find a lesson in any course" autocomplete="off">' +
    '<label for="contents-course" class="visually-hidden">Course to browse</label><select id="contents-course">' +
    groups.map(([label, ids]) => '<optgroup label="' + escape(label) + '">' + ids.map(id => courseContents().find(course => course.id === id)).filter(Boolean)
      .map(course => '<option value="' + escape(course.id) + '">' + escape(course.title) + '</option>').join('') + '</optgroup>').join('') + '</select>' +
    '<p role="status" class="visually-hidden"></p></div><div class="contents-body"></div>'
  const [search, select, body, status] = ['#contents-search', '#contents-course', '.contents-body', '[role=status]'].map(part => dialog.querySelector(part))
  const samePage = course => course.path === location.pathname

  function browse() {
    const course = courseContents().find(entry => entry.id === courseId)
    const place = currentPlace()
    const here = place?.course === course ? place : undefined
    const stateOf = lessonStates(storage, course.prefix)
    const resume = here?.chapter ?? course.chapters.find(chapter => chapter.lessons.some(lesson => stateOf(lesson) === 'open')) ?? course.chapters[0]
    body.innerHTML = '<nav class="contents-tree" aria-label="' + escape(course.title) + ' contents">' +
      treeMarkup(course, course.parts, { escape, stateOf, openChapter: resume, current: here?.lesson.id, samePage: samePage(course) }) + '</nav>'
    status.textContent = ''
  }

  function find() {
    const results = searchLessons(search.value, courseId)
    const states = new Map()
    const rows = results.map(({ course, chapter, lesson, rank }, index) => {
      if (!states.has(course)) states.set(course, lessonStates(storage, course.prefix))
      const state = states.get(course)(lesson)
      return (rank === 2 && results[index - 1]?.rank !== 2 ? '<li class="contents-divider">Mentioned in the lesson text</li>' : '') +
        lessonRow({ ...lesson, note: course.title + ' › ' + chapter.title }, { course, escape, state, samePage: samePage(course) })
    }).join('')
    body.innerHTML = results.length ? '<ol role="list" class="contents-results" aria-label="Matching lessons">' + rows + '</ol>' :
      '<p class="contents-empty">No lesson matches “' + escape(search.value.trim()) + '”. Try one word, such as a topic or method.</p>'
    status.textContent = results.length ? results.length + (results.length === 1 ? ' lesson' : ' lessons') + ' found' : 'No matches'
    body.scrollTop = 0
  }

  const show = () => search.value.trim() ? find() : browse()

  // Bring the open chapter into view inside the panel only.
  function reveal() {
    const target = body.querySelector('[aria-current]') ?? body.querySelector('[data-here]')
    if (target) body.scrollTop += target.getBoundingClientRect().top - body.getBoundingClientRect().top - body.clientHeight / 3
  }

  function open(query = '') {
    if (dialog.open) return search.focus()
    courseId = currentCourse()
    select.value = courseId
    search.value = query
    dialog.showModal()
    show()
    if (!query) reveal()
    // A focused search box would cover the list with the on-screen keyboard.
    ;(matchMedia('(pointer: coarse)').matches ? dialog.querySelector('h2') : search).focus({ preventScroll: true })
  }

  search.addEventListener('input', show)
  select.addEventListener('change', () => { courseId = select.value; show(); if (!search.value.trim()) reveal() })
  dialog.querySelector('.contents-close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target === dialog) return dialog.close()
    const link = event.target.closest('a')
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return
    dialog.close()
  })
  dialog.addEventListener('keydown', event => {
    if (event.target === search && event.key === 'Enter' && search.value.trim()) {
      event.preventDefault()
      body.querySelector('a')?.click()
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    if (event.target === select) return
    const stops = [search, ...body.querySelectorAll('summary, a')].filter(stop => stop === search || stop.checkVisibility())
    const at = stops.indexOf(document.activeElement)
    const next = stops[at + (event.key === 'ArrowDown' ? 1 : -1)]
    if (at < 0 || !next) return
    event.preventDefault()
    next.focus()
  })
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-open-contents]')
    if (button) open(button.dataset.query)
  })
  document.addEventListener('keydown', event => {
    if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return
    if (document.querySelector('dialog[open]:not(#contents-panel)')) return
    event.preventDefault()
    open()
  })
  return { open }
}
