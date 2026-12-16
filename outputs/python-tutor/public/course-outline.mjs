// The course outline only reads the records supplied by Learn.
import { contentKey, lessonLink, quizLink } from './course.mjs'
import { unitProgress } from './roadmap-graph.mjs'
import { projectsForUnit, projectURL } from './python-projects.mjs'

const DAY = 864e5

// In a single-unit course, use the chapters as sections. A single chapter needs no extra menu.
export function outlineSections(evidence) {
  if (evidence.length !== 1) return evidence.map(row => ({
    ...row, id: row.unit.id, title: row.unit.title, complete: unitProgress(row) === 'complete'
  }))
  const [row] = evidence
  return row.chapters.map((entry, index) => {
    const { chapter, blocks } = entry
    const last = index === row.chapters.length - 1
    const tried = blocks.filter(block => block.tried).length
    return {
      id: chapter.id, title: chapter.title, chapters: [entry], unit: row.unit,
      total: blocks.length, tried, correct: blocks.filter(block => block.correct).length,
      complete: tried === blocks.length && (!chapter.quiz || Boolean(entry.submission)) &&
        (!last || !row.unit.quiz || Boolean(row.submission)),
      submission: last ? row.submission : undefined
    }
  })
}

export function currentSection(sections, next) {
  // Compare the actual checkpoint or quiz route. Titles can repeat across chapters.
  if (next) {
    const found = sections.find(section => section.chapters.some(({ chapter, blocks }) => next.checkpoint ?
      blocks.some(({ block }) => block.checkpoint === next.checkpoint) : chapter.quiz && quizLink(chapter.quiz) === next.href))
    if (found) return found
    if (next.unit?.quiz && quizLink(next.unit.quiz) === next.href) return sections.findLast(section => section.unit === next.unit)
  }
  return sections.find(section => !section.complete) ?? sections.at(-1)
}

export function sectionProgress({ complete, tried, total }) {
  if (complete) return 'Complete'
  if (!total) return 'No checkpoints'
  return tried === total ? 'Quiz left' : tried + '/' + total
}

export function outlineContents(view, detail, escape) {
  const { id, path, next, evidence } = view
  const sections = outlineSections(evidence)
  if (!sections.length) return ''
  const current = currentSection(sections, next)
  const selected = sections.find(section => section.id === detail) ?? current
  const type = evidence.length === 1 ? 'Chapter' : 'Unit'
  const menu = sections.length > 1 ? `
    <details class="outline-menu"${globalThis.matchMedia?.('(max-width: 55rem)').matches ? '' : ' open'}>
      <summary>${type}s <span>${sections.length}</span></summary>
      <nav aria-label="Course ${type.toLowerCase()}s"><ol role="list">${sections.map((section, index) => {
        const label = type + ' ' + (index + 1) + ', ' + section.title + ', ' + section.tried + ' of ' + section.total +
          ' checkpoints tried, ' + section.correct + ' verified' + (section.complete ? ', complete' : '') +
          (next && section === current ? ', next step' : '')
        return `<li><a href="#roadmap/${escape(id)}/${escape(section.id)}" aria-label="${escape(label)}"${section === selected ? ' aria-current="true"' : ''}>
          <span>${String(index + 1).padStart(2, '0')}</span>${escape(section.title)}<small>${sectionProgress(section)}</small>
        </a></li>`
      }).join('')}</ol></nav>
    </details>` : ''

  const item = (href, title, status, state = '') =>
    `<li data-state="${state}"${next?.href === href ? ' data-next' : ''}><a href="${escape(path + href)}">${escape(title)}</a><small>${next?.href === href ? 'Next' : status}</small></li>`
  const quiz = (form, result, label) => !form ? '' :
    item(quizLink(form, result ? encodeURIComponent(result.id) : undefined), /\bquiz\b/i.test(form.title) ? form.title : label + ' · ' + form.title,
      result?.kind === 'first' ? 'First score ' + result.score + '/' + result.total : result ? 'Submitted' : 'Not taken', 'quiz')
  const chapters = selected.chapters.map(({ chapter, blocks, submission }) => `
    <section>
      ${chapter.title === selected.title ? '' : '<h3>' + escape(chapter.title) + '</h3>'}
      <ul role="list">${blocks.map(({ block, tried, correct }) => item(lessonLink(chapter, block), block.objective,
        correct ? 'Verified' : tried ? 'Tried' : 'Not tried', correct ? 'verified' : tried ? 'tried' : 'open')).join('')}
        ${quiz(chapter.quiz, submission, 'Chapter quiz')}</ul>
    </section>`).join('')
  const unitQuiz = evidence.length > 1 || selected === sections.at(-1) ? quiz(selected.unit.quiz, selected.submission, 'Unit quiz') : ''
  const projects = id === 'python' ? projectsForUnit(selected.unit.id).map(([key, plan]) =>
    item(projectURL(key), plan.title, 'Project', 'project')).join('') : ''
  return `<div class="outline-layout">${menu}
    <section id="outline-unit" aria-labelledby="outline-unit-title">
      <h2 id="outline-unit-title" tabindex="-1">${escape(selected.title)}</h2>
      ${chapters}${unitQuiz || projects ? '<ul role="list">' + unitQuiz + projects + '</ul>' : ''}
    </section>
  </div>`
}

// When each checkpoint was first tried and first verified correct. Self-reviewed answers count as tried only,
// matching roadmapEvidence.
export function firstMoments(checkpoints) {
  const moments = new Map()
  for (const event of checkpoints) {
    if (event.action !== 'response' || !event.grade) continue
    const entry = moments.get(event.item) ?? {}
    if (!entry.tried || event.at < entry.tried.at) entry.tried = event
    if (event.grade.ok === true && !event.grade.selfReview && (!entry.correct || event.at < entry.correct.at)) entry.correct = event
    moments.set(event.item, entry)
  }
  return moments
}

// Monday of the local week that contains `now`.
export function weekStart(now) {
  const day = new Date(now)
  day.setHours(0, 0, 0, 0)
  day.setDate(day.getDate() - (day.getDay() + 6) % 7)
  return day
}

// Days studied this week, as seven booleans from Monday. It is not a streak: it never counts across weeks and a
// missed day takes nothing away.
export function weekDays(stamps, now) {
  const start = weekStart(now).getTime()
  const days = Array(7).fill(false)
  for (const stamp of stamps) {
    const time = Date.parse(stamp)
    if (!(time >= start) || time > now) continue
    const index = Math.floor((new Date(time).setHours(12, 0, 0, 0) - start) / DAY)
    if (index >= 0 && index < 7) days[index] = true
  }
  return days
}

export function weekTally(momentsList, now) {
  const start = weekStart(now).toISOString()
  let tried = 0, correct = 0
  for (const moments of momentsList) for (const { tried: first, correct: verified } of moments.values()) {
    if (first && first.at >= start) tried++
    if (verified && verified.at >= start) correct++
  }
  return { tried, correct }
}

// The most recent results in one course: first verified answers, first tries, and first quiz scores, newest first.
export function activityEntries(view, checkpoints, results, limit = 5) {
  const blocks = new Map()
  for (const row of view.evidence) for (const { chapter, blocks: list } of row.chapters) for (const { block } of list)
    blocks.set(contentKey(block.checkpoint), { block, chapter })
  const quizzes = new Map()
  for (const row of view.evidence) {
    if (row.unit.quiz) quizzes.set(contentKey(row.unit.quiz), { quiz: row.unit.quiz, label: 'Unit quiz' })
    for (const { chapter } of row.chapters) if (chapter.quiz) quizzes.set(contentKey(chapter.quiz), { quiz: chapter.quiz, label: 'Chapter quiz' })
  }
  const entries = []
  for (const [item, { tried, correct }] of firstMoments(checkpoints)) {
    const place = blocks.get(item)
    if (!place) continue
    const href = view.path + lessonLink(place.chapter, place.block)
    if (correct) entries.push({ kind: 'correct', at: correct.at, title: place.block.objective, detail: 'Verified correct · ' + place.chapter.title, href })
    else entries.push({ kind: 'tried', at: tried.at, title: place.block.objective, detail: 'Tried · ' + place.chapter.title, href })
  }
  for (const result of results) {
    if (result.kind !== 'first') continue
    const found = quizzes.get(contentKey({ id: result.quiz, version: result.version }))
    if (!found) continue
    entries.push({ kind: 'quiz', at: result.at, title: found.quiz.title + ' · ' + result.score + ' of ' + result.total,
      detail: 'First score · ' + found.label, href: view.path + quizLink(found.quiz, encodeURIComponent(result.id)) })
  }
  return entries.sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, limit)
}
