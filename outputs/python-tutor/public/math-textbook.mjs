import { partOf } from './lesson-topics.mjs'
import { bindDirectory, bindOutline, directory } from './math-directory.mjs'
import { bindReview, reviewPanel } from './math-methods-review.mjs'
import { equationLine, studyText } from './math-typeset.mjs'
import { partFigures } from './study-figures.mjs'
import { mathBooks, mathBookURL, mathReadingURL, mathPracticeURL, strands } from './math-model.mjs'

export function createMathTextbook({ main, escape, heading, breadcrumbs, findPractice, relatedLesson, guided, run, publication, partConnections }) {
  const link = (url, label, css = '') =>
    `<a href="${escape(url)}"${css ? ' class="' + css + '"' : ''}>${escape(label)}</a>`
  const bookFor = publication?.book ?? (strand => mathBooks[strand.id])
  const contentsURL = publication?.contents ?? mathBookURL
  const readingURL = publication?.reading ?? mathReadingURL
  const practiceURL = publication?.practice ?? mathPracticeURL
  const studyURL = publication?.study ?? (strand => '/math#learn/math-unit-' + strand.id + '@1')
  const prose = lines => lines.map(line => '<p>' + studyText(line) + '</p>').join('')
  const source = ([label, url]) => link(url, label + ' (online)')
  const textbooks = current => publication ? '' : '<nav class="book-navigation actions" aria-label="Maths textbooks">' +
    strands.map(strand => '<a href="' + escape(mathBookURL(strand)) + '"' +
      (strand === current ? ' aria-current="true"' : '') + '>' + escape(strand.title) + '</a>').join('') + '</nav>'

  const titleOf = chapter => chapter.topic ?? chapter.title
  function contents(strand) {
    const book = bookFor(strand)
    const chapters = new Map(book.chapters.map(c => [c.id, c]))
    const groups = book.groups?.map(g => ({ title: g.title, part: partOf(g.title), chapters: g.chapters.map(id => chapters.get(id)) }))
    const reading = chapter => link(readingURL(strand, chapter.id), titleOf(chapter))
    const sectionLink = (chapter, part) => link(readingURL(strand, chapter.id, undefined, part.id), part.title)
    const list = groups ? directory(groups, { escape, reading, sectionLink }) :
      '<h2>Contents</h2><p>' + escape(book.start) + '</p><ol class="chapter-list">' + book.chapters.map(chapter =>
        '<li><div>' + reading(chapter) + '<p>' + escape(chapter.intro) + '</p></div></li>'
      ).join('') + '</ol>'
    const references = book.companions ? '<details class="study-disclosure"><summary>Read alongside a methods textbook</summary>' +
      book.companions.map(([title, url, guide]) => '<p>' + source([title, url]) + '</p><p>' + escape(guide) + '</p>').join('') +
      '</details>' : ''
    main.innerHTML = heading(book.title + ' Textbook', groups ? '' : book.introduction,
      breadcrumbs([[strand.title, studyURL(strand)], ['Textbook']])) +
      (groups ? '' : textbooks(strand)) + '<article class="card lesson-sheet math-book-contents">' + list +
      (groups ? '<details class="study-disclosure"><summary>How to use this book</summary><p>' +
        escape(book.introduction) + '</p><p>' + escape(book.start) + '</p></details>' : '') +
      (book.mixedReview ? reviewPanel() : '') + references + '</article>' + (groups ? textbooks(strand) : '')
    if (groups) bindDirectory(main)
    if (book.mixedReview) bindReview(main, book.groups, id => {
      if (chapters.has(id)) return reading(chapters.get(id))
      const chapter = book.chapters.find(c => c.parts.some(p => p.id === id))
      return sectionLink(chapter, chapter.parts.find(p => p.id === id))
    })
  }

  function pageOutline(strand, chapter, origin) {
    return '<details class="reading-map"><summary>On this page</summary><nav aria-label="On this page"><ul class="library">' +
      chapter.parts.map(entry => '<li>' + link(readingURL(strand, chapter.id, origin, entry.id), entry.title) + '</li>').join('') +
      '<li>' + link(readingURL(strand, chapter.id, origin, 'practice'), 'Practice and next reading') + '</li></ul></nav></details>'
  }

  function chapterOutline(strand, book, chapter, origin) {
    const chapters = new Map(book.chapters.map((c, i) => [c.id, { title: titleOf(c), number: i + 1 }]))
    return '<details class="chapter-map"><summary>Browse chapters</summary><nav aria-label="Textbook chapters">' +
      link(contentsURL(strand), 'All chapters', 'contents-link') +
      book.groups.map(group => '<details' + (group.chapters.includes(chapter.id) ? ' open' : '') +
        '><summary>' + escape(group.title) + '</summary><ol>' + group.chapters.map(id => {
          const { title, number } = chapters.get(id)
          return '<li value="' + number + '"><a href="' + escape(readingURL(strand, id, origin)) + '"' +
            (id === chapter.id ? ' aria-current="page"' : '') + '><span class="chapter-number" aria-hidden="true">' +
            String(number).padStart(2, '0') + '</span>' + escape(title) + '</a></li>'
        }).join('') + '</ol></details>').join('') + '</nav></details>'
  }

  function table({ caption, columns, rows }) {
    return '<div class="table-scroll" role="region" aria-label="' + escape(caption) + '" tabindex="0"><table><caption>' +
      escape(caption) + '</caption><thead><tr>' + columns.map(name => '<th scope="col">' + escape(name) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(([name, ...cells]) => '<tr><th scope="row">' + escape(name) + '</th>' +
        cells.map(cell => '<td>' + escape(cell) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'
  }

  function graph({ caption, description, xLabel, yLabel, x, y, curves, dots = [], referenceY, guides = [], markers, separateSegments = false }) {
    const px = value => Math.round(47 + (value - x[0]) * 327 / (x.at(-1) - x[0]))
    const plotTop = guides.length ? 62 : 36
    const py = value => Math.round(189 - (value - y[0]) * (189 - plotTop) / (y.at(-1) - y[0]))
    const xTicks = x.map(value => `<path d="M${px(value)},189v5"/><text x="${px(value)}" y="211" text-anchor="middle">${value}</text>`).join('')
    const yTicks = y.map(value => `<path d="M42,${py(value)}h5"/><text x="35" y="${py(value) + 4}" text-anchor="end">${value}</text>`).join('')
    return `<figure class="math-book-graph"><figcaption>${escape(caption)}</figcaption>
      <svg viewBox="0 0 400 245" role="img" aria-label="${escape(description)}">
        <g class="math-axes"><path d="M47,${plotTop}V189h327"/>${xTicks}${yTicks}
          <text x="48" y="21">${escape(yLabel)}</text><text x="218" y="236" text-anchor="middle">${escape(xLabel)}</text>
        </g>
        ${referenceY === undefined ? '' : `<path class="math-reference-line" d="M47,${py(referenceY)}h327"/>`}
        ${guides.map(guide => `<path class="math-reference-line" d="M${px(guide.x)},${plotTop}V189"/>${guide.label ? `<text class="math-guide-label" x="${px(guide.x)}" y="${plotTop - 8}" text-anchor="${guide.x === x[0] ? 'start' : guide.x === x.at(-1) ? 'end' : 'middle'}">${escape(guide.label)}</text>` : ''}`).join('')}
        ${curves.map(({ points }, i) => `<polyline class="math-curve curve-${separateSegments ? 0 : i}" points="${points.map(([a, b]) => px(a) + ',' + py(b)).join(' ')}"/>`).join('')}
        ${dots.map(([a, b]) => `<circle class="math-graph-dot" cx="${px(a)}" cy="${py(b)}" r="4"/>`).join('')}
      </svg>
      <ul class="math-graph-legend">${(separateSegments ? curves.slice(0, 1) : curves).map(({ label }, i) => '<li>' + (i === 0 ? 'Solid' : 'Dashed') + ' · ' + escape(label) + '</li>').join('')}${markers ? '<li>Dots · ' + escape(markers) + '</li>' : ''}</ul>
    </figure>`
  }

  const question = ([prompt, answer]) => '<details class="study-disclosure math-book-question"><summary>' +
    studyText(prompt) + '</summary><p>' + studyText(answer) + '</p></details>'
  const checkpoint = (check, id) => '<form class="math-book-check" data-math-book-check="' + escape(id) + '">' +
    '<fieldset class="learn-options"><legend>' + studyText(check.prompt) + '</legend>' +
    check.choices.map((label, i) => '<label><input type="radio" name="answer" value="' + i + '" required> ' +
      '<span>' + studyText(label) + '</span></label>').join('') + '</fieldset>' +
    '<button type="submit">Check my answer</button><p role="status" data-math-book-check-result></p></form>'
  const note = margin => '<aside class="math-book-margin"><details><summary>' + escape(margin.title) +
    '</summary><p>' + studyText(margin.text) + '</p><p class="small">' + source(margin.source) + '</p></details></aside>'

  function partMarkup(part, strand, chapter, context, returnLink) {
    return '<section class="math-book-part" aria-labelledby="math-book-' + escape(part.id) + '"><div class="math-book-copy"><h2 id="math-book-' +
      escape(part.id) + '" tabindex="-1">' + escape(part.title) + '</h2>' +
      (returnLink ? '<p class="return-link">' + link(...returnLink) + '</p>' : '') + prose(part.prose) +
      (part.math ? '<div class="math-book-equations">' + part.math.map(equationLine).join('') + '</div>' : '') +
      (part.prediction ? '<p class="study-prediction">' + studyText(part.prediction) + '</p>' : '') +
      (publication?.partGraph?.(part) ?? ((part.graph ? (part.prediction ? '<details class="study-disclosure"><summary>Reveal the graph and trace</summary>' + graph(part.graph) + (part.table ? table(part.table) : '') + '</details>' : graph(part.graph)) : '') +
      (part.table && !(part.graph && part.prediction) ? table(part.table) : ''))) +
      partFigures(part.id) +
      (part.worked ? '<p class="study-prediction"><strong>Predict first.</strong> ' + studyText(part.worked[0]) + '</p>' +
        question(['Show worked reasoning', part.worked[1]]) : '') +
      (part.check ? checkpoint(part.check, part.id) : '') +
      (part.example ? '<details class="study-disclosure math-book-example"><summary>Explore with Python</summary>' +
        (part.example.prediction ? '<p>' + studyText(part.example.prediction) + '</p>' : '') +
        '<pre class="code"><code>' + escape(part.example.code) + '</code></pre>' +
        '<button type="button" data-math-book-run="' + escape(part.id) + '">' + escape(part.example.label) + '</button>' +
        '<pre class="output" data-math-book-output tabindex="-1" aria-label="Example output" hidden></pre></details>' : '') +
      (part.questions?.map(question).join('') ?? '') + (publication?.extraPart?.(part, chapter, context) ?? '') + (partConnections?.(strand, chapter, part, context) ?? '') +
      (part.related ?? []).map(([id, anchor, title]) => '<p class="small">' +
        link(readingURL(strand, id, context, anchor), 'Related reading · ' + title) + '</p>').join('') +
      (part.source ? '<p class="small math-book-credit">Further reading · ' + source(part.source) + '</p>' : '') +
      '</div>' + (part.margin ? note(part.margin) : '') + '</section>'
  }

  function section(strand, chapter, { origin, returnLink, readinessLink, practiceOrigin, partContext, lessonPart, returnPart }) {
    const book = bookFor(strand)
    const grouped = Boolean(book.groups)
    const outline = pageOutline(strand, chapter, origin)
    const localReturn = returnLink && chapter.parts.some(part => part.id === returnPart)
    const index = book.chapters.indexOf(chapter)
    const chapterLink = (other, label) => link(readingURL(strand, other.id, origin), label + ' ' + titleOf(other))
    const task = findPractice(chapter.practice)
    const taskLink = task && link(practiceURL(task, practiceOrigin), task.title, 'button primary')
    main.innerHTML = heading(titleOf(chapter), chapter.intro,
      breadcrumbs([[strand.title, studyURL(strand)], ['Textbook', contentsURL(strand)], ['Chapter ' + (index + 1) + ' of ' + book.chapters.length]])) +
      (grouped ? '' : textbooks(strand)) + (origin && returnLink && !localReturn ? '<p class="return-link">' + link(...returnLink) + '</p>' : '') +
      (grouped ? '<div class="methods-reading"><div class="methods-rail">' + outline +
        chapterOutline(strand, book, chapter, origin) + '</div>' : '') +
      '<article class="card lesson-sheet math-book-section"><p class="study-start"><strong>Before you start.</strong> ' + studyText(chapter.before) + '</p>' +
      (guided?.(chapter) ? '<p class="guided-entry">This chapter also has a guided lesson, with questions, hints and worked examples as you go. ' +
        link(relatedLesson(strand, chapter.lesson, chapter), 'Open the guided lesson') + '</p>' : '') +
      (grouped ? '' : outline) +
      chapter.parts.map(part => partMarkup(part, strand, chapter, partContext, localReturn && part.id === returnPart ? returnLink : undefined)).join('') +
      '<section class="math-book-part" aria-labelledby="math-book-practice"><div class="math-book-copy"><h2 id="math-book-practice" tabindex="-1">Put it to work</h2>' +
      (chapter.practiceNote ? '<p>' + studyText(chapter.practiceNote) + '</p>' : '') +
      '<div class="actions spaced">' + (taskLink || '') + readinessLink + link(relatedLesson(strand, lessonPart ?? chapter.lesson, chapter), 'Open the related lesson') +
      '</div></div></section>' +
      '</article>' + (grouped ? '</div>' : '') + '<nav class="book-neighbors" aria-label="Chapter navigation">' +
      (index > 0 ? chapterLink(book.chapters[index - 1], 'Previous ·') : link(contentsURL(strand), 'Back to contents')) +
      (index < book.chapters.length - 1 ? chapterLink(book.chapters[index + 1], 'Next ·') : link(contentsURL(strand), 'All chapters')) +
      '</nav>' + (grouped ? textbooks(strand) : '')

    if (grouped) followReading(main.querySelector('.methods-reading'))
    for (const button of main.querySelectorAll('[data-math-book-run]')) {
      button.onclick = async () => {
        const { example } = chapter.parts.find(entry => entry.id === button.dataset.mathBookRun)
        const result = await run(button, example.code)
        if (!result || !button.isConnected) return
        const output = button.parentElement.querySelector('[data-math-book-output]')
        output.textContent = result.infrastructure ?? result.error ?? (result.output || 'No output.')
        output.hidden = false
        if (document.activeElement === button) output.focus()
      }
    }
    for (const form of main.querySelectorAll('[data-math-book-check]')) {
      form.onsubmit = event => {
        event.preventDefault()
        const { check } = chapter.parts.find(entry => entry.id === form.dataset.mathBookCheck)
        const answer = new FormData(form).get('answer')
        if (answer === null) return
        const result = form.querySelector('[data-math-book-check-result]')
        result.innerHTML = Number(answer) === check.correct ? 'Correct. ' + studyText(check.explain)
          : 'Try again. ' + studyText(check.mistakes?.[answer] || check.explain)
      }
    }
  }

  function focus(part) {
    const title = part && main.querySelector('#math-book-' + CSS.escape(part))
    if (!title) return false
    title.focus({ preventScroll: true })
    title.scrollIntoView({ block: 'start' })
    return true
  }

  return { contents, section, focus, graph, table }
}

// Track the first section still in view, including direct links from Physics.
// A route replacement removes the article and ends observation.
function followReading(layout) {
  bindOutline(layout)
  const links = layout.querySelectorAll('.reading-map a')
  const parts = [...layout.querySelectorAll('.math-book-part')]
  let active
  const observer = new IntersectionObserver(() => {
    if (!layout.isConnected) return observer.disconnect()
    const atEnd = parts.at(-1).getBoundingClientRect().bottom <= window.innerHeight
    const current = atEnd ? parts.length - 1 : parts.findIndex(part => part.getBoundingClientRect().bottom > 80)
    const next = links[current < 0 ? links.length - 1 : current]
    if (active === next) return
    active?.removeAttribute('aria-current')
    next.setAttribute('aria-current', 'location')
    active = next
  }, { rootMargin: '-80px 0px 0px', threshold: [0, 1] })
  for (const part of parts) observer.observe(part)
}
