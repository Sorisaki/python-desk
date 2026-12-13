// Both entry points follow the book's numbering, even when a search hides rows.
export function directory(groups, { escape, reading, lesson }) {
  const title = lesson ? 'Study by topic' : 'Contents'
  let number = 0
  const sections = groups.map(group =>
    '<section class="book-contents-group"><h3>' + escape(group.title) + '</h3><ol>' +
    group.chapters.map(chapter => {
      const index = String(++number).padStart(2, '0')
      return '<li value="' + number + '"><span class="chapter-number" aria-hidden="true">' + index + '</span><div>' +
        reading(chapter) + '<p>' + escape(chapter.intro) + '</p>' + (lesson ? lesson(chapter) : '') + '</div></li>'
    }).join('') + '</ol></section>').join('')
  return '<nav class="methods-index" aria-label="' + title + '">' +
    '<div class="directory-tools"><h2>' + title + '</h2>' +
    '<span role="status" class="muted">' + number + ' chapters</span>' +
    '<label><input type="checkbox"> Show summaries</label>' +
    '<input type="search" aria-label="Find a topic or chapter" placeholder="Find a topic or chapter"></div>' +
    '<div class="topic-grid">' + sections + '</div></nav>'
}

export function bindDirectory(main) {
  const nav = main.querySelector('.methods-index')
  if (!nav) return
  const search = nav.querySelector('input[type=search]')
  const status = nav.querySelector('[role=status]')
  const normalise = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  const groups = [...nav.querySelectorAll('section')].map(section => ({
    section,
    rows: [...section.querySelectorAll('li')].map(row => ({
      row,
      terms: normalise(section.querySelector('h3').textContent + ' ' + row.querySelector('a').textContent)
    }))
  }))
  search.oninput = () => {
    const query = normalise(search.value)
    let total = 0
    for (const { section, rows } of groups) {
      const before = total
      for (const { row, terms } of rows) {
        row.hidden = /^\d+$/.test(query) ? row.value !== Number(query) :
          !query.split(' ').every(word => terms.includes(word))
        if (!row.hidden) total++
      }
      section.hidden = before === total
    }
    status.textContent = total ? total + (total === 1 ? ' chapter' : ' chapters') : 'No matches. Try another topic or chapter number.'
  }
}

// Change the default only when moving between the top and side layouts.
// Keep the reader's own open/closed choices through ordinary content reflows.
export function bindOutline(layout) {
  const panels = layout.querySelectorAll('.methods-rail > details, .learn-blocks')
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
