// Both entry points follow the book's numbering, even when a search hides rows.
import { contentsButton, normalise } from './course-contents.mjs'
import { courseArt } from './course-art.mjs'

// A lesson page passes `lesson`, so its titles open lessons and the reading comes second. The textbook leaves
// it out, and its titles open chapters.
export function directory(groups, { escape, reading, lesson, sectionLink, artFor, stateOf }) {
  const title = lesson ? 'Study by topic' : 'Contents'
  const parts = []
  for (const group of groups) {
    if (!parts.length || parts.at(-1).title !== group.part) parts.push({ title: group.part, groups: [] })
    parts.at(-1).groups.push(group)
  }
  const tag = parts.some(part => part.title) ? 'h4' : 'h3'
  let number = 0, topic = 0

  function row(chapter) {
    const index = String(++number).padStart(2, '0')
    const state = stateOf?.(chapter) ?? 'open'
    return '<li value="' + number + '" data-state="' + state + '">' +
      '<span class="chapter-number" aria-hidden="true">' + index + '</span><div>' + (lesson ? lesson(chapter) : reading(chapter)) +
      (state === 'open' ? '' : '<span class="visually-hidden">, ' + state + '</span>') +
      (lesson ? '<span class="directory-reading">' + reading(chapter) + '</span>' : '') + '<p>' + escape(chapter.intro) + '</p>' +
      '<template>' + chapter.parts.map(part =>
        '<span data-terms="' + escape(part.searchTerms ?? '') + '">' + sectionLink(chapter, part) + '</span>').join('') +
      '</template><div class="section-hits"></div></div>' + (stateOf ? '<span class="contents-dot" aria-hidden="true"></span>' : '') + '</li>'
  }

  function card(group) {
    const tried = stateOf && group.chapters.filter(chapter => stateOf(chapter) !== 'open').length
    topic++
    return '<section class="book-contents-group' + (artFor ? ' has-art' : '') + '" id="dir-group-' + topic + '">' +
      '<div class="topic-head">' + (artFor ? courseArt(artFor(group.title)) : '') +
      '<' + tag + ' class="topic-title" tabindex="-1">' + escape(group.title) + '</' + tag + '>' +
      (stateOf ? '<small>' + tried + '/' + group.chapters.length + '<span class="visually-hidden"> tried</span></small>' : '') +
      '</div><ol>' + group.chapters.map(row).join('') + '</ol></section>'
  }

  const sections = parts.map((part, index) => '<div class="directory-part" id="dir-part-' + (index + 1) + '">' +
    (part.title ? '<h3 tabindex="-1">' + escape(part.title) + '</h3>' : '') +
    '<div class="topic-grid">' + part.groups.map(card).join('') + '</div></div>').join('')
  const jumps = tag === 'h4'
    ? '<div class="directory-jumps" role="navigation" aria-label="Jump to a part">' + parts.map((part, index) => part.title ?
        '<button type="button" class="ptoc-chip" data-dir-jump="dir-part-' + (index + 1) + '">' + escape(part.title) + '</button>' : ''
      ).join('') + '</div>'
    : ''
  const noun = lesson ? ' lessons' : ' chapters'
  return '<nav class="methods-index' + (lesson ? ' lesson-index' : '') + '" aria-label="' + title + '">' +
    '<div class="directory-tools"><h2>' + title + '</h2>' +
    '<span role="status" class="muted">' + number + noun + '</span>' +
    '<label><input type="checkbox"> ' + (lesson ? 'Show summaries and readings' : 'Show summaries') + '</label>' +
    '<input type="search" aria-label="Find a topic, chapter or section" placeholder="Find a topic, chapter or section"></div>' +
    jumps + sections + '<p class="directory-more" hidden>' + contentsButton('Search every lesson') + '</p></nav>'
}

export function bindDirectory(main) {
  const nav = main.querySelector('.methods-index')
  if (!nav) return
  const search = nav.querySelector('input[type=search]')
  const status = nav.querySelector('[role=status]')
  const jumps = nav.querySelector('.directory-jumps')
  const noun = nav.classList.contains('lesson-index') ? ' lesson' : ' chapter'
  const more = nav.querySelector('.directory-more')
  const groups = [...nav.querySelectorAll('section')].map(section => ({
    section,
    rows: [...section.querySelectorAll('li')].map(row => {
      const topic = normalise((section.closest('.directory-part').querySelector('h3:not(.topic-title)')?.textContent ?? '') + ' ' + section.querySelector('.topic-title').textContent)
      const title = normalise(row.querySelector('a').textContent + ' ' + (row.querySelector('.topic-note')?.textContent ?? ''))
      const parts = [...row.querySelector('template').content.children].map(entry =>
        ({ link: entry.firstElementChild, terms: normalise(entry.textContent + ' ' + entry.dataset.terms) }))
      return { row, title, topic, parts, hits: row.querySelector('.section-hits') }
    })
  }))
  nav.addEventListener('click', event => {
    const jump = event.target.closest('[data-dir-jump]')
    if (!jump) return
    const target = nav.querySelector('#' + CSS.escape(jump.dataset.dirJump))
    const heading = target?.querySelector('h3, .topic-title') ?? target
    heading?.focus({ preventScroll: true })
    target?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  })
  search.oninput = () => {
    const query = normalise(search.value)
    if (jumps) jumps.hidden = Boolean(query)
    const words = query.split(' ')
    const numeric = /^\d+$/.test(query)
    let total = 0
    for (const { section, rows } of groups) {
      const before = total
      for (const { row, title, topic, parts, hits } of rows) {
        hits.replaceChildren()
        const keywords = words.filter(word => !topic.includes(word))
        const matchesChapter = keywords.every(word => title.includes(word))
        if (!numeric && keywords.length) {
          for (const { link, terms } of parts) {
            if (keywords.every(word => terms.includes(word) || title.includes(word)) &&
                keywords.some(word => terms.includes(word))) hits.append(link)
          }
        }
        row.hidden = numeric ? row.value !== Number(query) : !matchesChapter && !hits.childElementCount
        if (!row.hidden) total++
      }
      section.hidden = before === total
    }
    for (const part of nav.querySelectorAll('.directory-part')) part.hidden = !part.querySelector('section:not([hidden])')
    more.hidden = total > 0
    more.firstElementChild.dataset.query = search.value.trim()
    status.textContent = total ? total + noun + (total === 1 ? '' : 's') : 'No matches. Try a section title or chapter number.'
  }
}

// Change the default only when moving between the top and side layouts.
// Keep the reader's own open/closed choices through ordinary content reflows.
export function bindOutline(layout) {
  const panels = layout.querySelectorAll('.methods-rail > details, .learn-blocks:not([data-folded])')
  let expanded
  function sync() {
    if (!layout.isConnected) return observer.disconnect()
    const side = getComputedStyle(layout).getPropertyValue('--side-outline').trim() === '1'
    if (side === expanded) return
    expanded = side
    for (const panel of panels) panel.open = side
  }
  const observer = new ResizeObserver(sync)
  observer.observe(layout)
  sync()
}
