// Both entry points follow the book's numbering, even when a search hides rows.
import { courseArt } from './course-art.mjs'

export function directory(groups, { escape, reading, lesson, sectionLink, artFor }) {
  const title = lesson ? 'Study by topic' : 'Contents'
  let number = 0
  const sections = groups.map((group, groupIndex) => {
    const groupId = 'dir-group-' + (groupIndex + 1)
    const art = artFor
      ? '<div class="toc-card-art">' + courseArt(artFor(group.title)) +
        '<span class="toc-card-num" aria-hidden="true">' + String(groupIndex + 1).padStart(2, '0') + '</span></div>'
      : ''
    return '<section class="book-contents-group' + (artFor ? ' has-art' : '') + '" id="' + groupId + '">' + art + '<h3 tabindex="-1">' + escape(group.title) + '</h3><ol>' +
      group.chapters.map(chapter => {
        const index = String(++number).padStart(2, '0')
        return '<li value="' + number + '"><span class="chapter-number" aria-hidden="true">' + index + '</span><div>' +
          reading(chapter) + '<p>' + escape(chapter.intro) + '</p>' + (lesson ? lesson(chapter) : '') +
          '<template>' + chapter.parts.map(part =>
            '<span data-terms="' + escape(part.searchTerms ?? '') + '">' + sectionLink(chapter, part) + '</span>').join('') +
          '</template><div class="section-hits"></div></div></li>'
      }).join('') + '</ol></section>'
  }).join('')
  const jumps = artFor && groups.length > 3
    ? '<div class="directory-jumps" role="navigation" aria-label="Jump to topic">' + groups.map((group, index) =>
        '<button type="button" class="ptoc-chip" data-dir-jump="dir-group-' + (index + 1) + '">' +
        String(index + 1).padStart(2, '0') + ' · ' + escape(group.title) + '</button>'
      ).join('') + '</div>'
    : ''
  return '<nav class="methods-index" aria-label="' + title + '">' +
    '<div class="directory-tools"><h2>' + title + '</h2>' +
    '<span role="status" class="muted">' + number + ' chapters</span>' +
    '<label><input type="checkbox"> Show summaries</label>' +
    '<input type="search" aria-label="Find a topic, chapter or section" placeholder="Find a topic, chapter or section"></div>' +
    jumps +
    '<div class="topic-grid' + (artFor ? ' unit-map' : '') + '">' + sections + '</div></nav>'
}

export function bindDirectory(main) {
  const nav = main.querySelector('.methods-index')
  if (!nav) return
  const search = nav.querySelector('input[type=search]')
  const status = nav.querySelector('[role=status]')
  const jumps = nav.querySelector('.directory-jumps')
  const normalise = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  const groups = [...nav.querySelectorAll('section')].map(section => ({
    section,
    rows: [...section.querySelectorAll('li')].map(row => {
      const topic = normalise(section.querySelector('h3').textContent)
      const title = normalise(row.querySelector('a').textContent)
      const parts = [...row.querySelector('template').content.children].map(entry =>
        ({ link: entry.firstElementChild, terms: normalise(entry.textContent + ' ' + entry.dataset.terms) }))
      return { row, title, topic, parts, hits: row.querySelector('.section-hits') }
    })
  }))
  nav.addEventListener('click', event => {
    const jump = event.target.closest('[data-dir-jump]')
    if (!jump) return
    const target = nav.querySelector('#' + CSS.escape(jump.dataset.dirJump))
    const heading = target?.querySelector('h3') ?? target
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
    status.textContent = total ? total + (total === 1 ? ' chapter' : ' chapters') : 'No matches. Try a section title or chapter number.'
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
