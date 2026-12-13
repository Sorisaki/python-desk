import { programText } from './lesson-notes.mjs'
import { courseArt } from './course-art.mjs'
import { partFigures } from './study-figures.mjs'
import { lessonLink } from './course.mjs'
import { taskKey } from './bank.mjs'
import { sections, sources, terms, textbookURL, bookOutline, sectionHeadings, bookExamples, searchBook } from './python-textbook-data.mjs'

export function createTextbook({ main, heading, escape, runner, course, bank, capstone, practiceBusy }) {
  let current
  let running
  let indexOrigin
  let indexChapter
  let focusTarget
  const positionKey = 'python-desk:textbook-position'
  const queryKey = 'python-desk:textbook-query'
  let lastSection = sessionStorage.getItem(positionKey)
  let query = sessionStorage.getItem(queryKey) ?? ''
  const openChapters = new Set()
  const outline = bookOutline(course)
  const orderedSections = outline.flatMap(unit => unit.chapters.flatMap(chapter => chapter.sections))
  const lessonOrigins = new Map(course.chapters.flatMap(chapter =>
    [...chapter.blocks, chapter.extension, chapter.study].filter(Boolean).map(block => [block.id, { chapter, block }])))
  const capstoneOrigins = new Set(capstone?.bank.map(taskKey))
  const practiceOrigins = new Set(bank.filter(task => task.kind === 'extra').map(taskKey))
  const validOrigin = id => lessonOrigins.has(id) || capstoneOrigins.has(id) || practiceOrigins.has(id) ? id : undefined
  const anchor = (href, label, extra = '') => `<a href="${escape(href)}"${extra}>${escape(label)}</a>`
  const online = (href, label) => anchor(href, label + ' (online)', ' target="_blank" rel="noopener noreferrer"')
  const paragraphs = items => items.map(text => `<p>${programText(text)}</p>`).join('')
  const list = items => items.map(text => `<li>${escape(text)}</li>`).join('')
  const sectionById = id => sections.find(section => section.id === id)
  const termById = id => terms.find(term => term.id === id)
  const sourceById = id => sources.find(source => source.id === id)
  const sectionAnchor = (id, origin, extra) => anchor(textbookURL(id, origin), sectionById(id).title, extra)
  const termAnchor = id => anchor(textbookURL('glossary', id), termById(id).name)
  const sourceAnchor = id => {
    const source = sourceById(id)
    return online(source.url, source.title + ' · ' + source.section)
  }
  const sourceList = ids => `<ul>${ids.map(id => '<li>' + sourceAnchor(id) + '</li>').join('')}</ul>`
  const attribution = entry => `<p><strong>${escape(entry.material === 'code' ? 'Adapted code' : 'Adapted prose')}</strong>
    by ${escape(entry.author)}, ${online(entry.url, entry.title + ' · ' + entry.section)} (${escape(entry.edition)}).
    ${online(entry.licenseUrl, entry.license)}. Changes: ${escape(entry.changes)}</p>`
  const contentsURL = (chapter, origin) => chapter ? textbookURL('contents', chapter, origin) : '#textbook'
  const navigation = (page, chapter, origin) => `<nav class="book-navigation actions" aria-label="Textbook navigation">
    ${[[contentsURL(chapter, origin), 'Contents', 'contents'], [textbookURL('glossary'), 'Glossary', 'glossary'],
      [textbookURL('sources'), 'Sources', 'sources'], ['#learn', 'Course contents', 'learn']]
      .map(([url, label, key]) => anchor(url, label, key === page ? ' aria-current="page"' : '')).join('')}
  </nav>`

  function contents() {
    const searching = Boolean(query.trim())
    const results = searching ? searchBook(query, course) : []
    main.querySelector('#book-clear').hidden = !query
    main.querySelector('#book-count').textContent = searching
      ? results.length + (results.length === 1 ? ' matching section' : ' matching sections')
      : orderedSections.length + ' sections in ' + course.chapters.length + ' chapters'
    main.querySelector('#book-contents').innerHTML = searching
      ? (results.length ? `<ul class="card book-results">${results.map(({ unit, chapter, section, topic }) => `
        <li>${anchor(textbookURL(section.id, indexOrigin, topic?.id), topic?.title ?? section.title)}
          <p class="small muted">${escape([unit.title, chapter.title, ...(topic ? [section.title] : [])].join(' › '))}</p></li>`).join('')}</ul>`
        : '<p>No sections match. Try “loop”, “aliasing”, or a glossary term.</p>')
      : outline.map(unit => `<section class="card book-unit"><header class="unit-heading">${courseArt(unit.id)}<h2>${escape(unit.title)}</h2></header>
        ${unit.chapters.map(chapter => `<details class="book-chapter" data-book-chapter="${chapter.id}"${openChapters.has(chapter.id) ? ' open' : ''}>
          <summary id="book-chapter-${chapter.id}">
            <span class="book-chapter-title">${escape(chapter.title)}</span>
          </summary>
          ${chapter.summary ? `<p class="book-chapter-summary">${escape(chapter.summary)}</p>` : ''}
          <ol>${chapter.sections.map(section =>
            '<li>' + sectionAnchor(section.id, indexOrigin, section.id === lastSection ? ' aria-current="location"' : '') + '</li>').join('')}</ol>
        </details>`).join('')}</section>`).join('')
  }

  function renderIndex(chapterId, origin) {
    indexOrigin = validOrigin(origin)
    indexChapter = course.findChapter(chapterId)?.id ?? sectionById(lastSection)?.chapter ?? orderedSections[0]?.chapter
    if (indexChapter) openChapters.add(indexChapter)
    main.innerHTML = heading('Python book index', 'Find a concept, worked example, or glossary term.') + navigation('contents', chapterId, indexOrigin) +
      `<div class="book-reading">
        <label class="field-label" for="book-search">Search topics, headings, and glossary terms</label>
        <div class="book-search">
          <input id="book-search" type="search" maxlength="120" autocomplete="off" value="${escape(query)}">
          <button type="button" id="book-clear">Clear search</button>
        </div>
        <p id="book-count" class="small muted" role="status"></p>
        <div class="stack" id="book-contents"></div>
      </div>`
    contents()
    if (chapterId) focusTarget = query.trim() ? 'book-search' : 'book-chapter-' + indexChapter
  }

  function renderGlossary(id) {
    const selected = termById(id)
    const entries = selected ? [selected] : [...terms].sort((a, b) => a.name.localeCompare(b.name, 'en'))
    main.innerHTML = heading(selected ? selected.name : 'Glossary') + navigation('glossary') +
      `<div class="card book-reading"><dl class="book-glossary">${entries.map(term =>
        `<dt>${escape(term.name)}</dt><dd><p>${escape(term.meaning)}</p><p>
          ${anchor(textbookURL(term.section, undefined, term.subsection), sectionById(term.section).title)}</p></dd>`).join('')}
      </dl>${selected ? '<p>' + anchor(textbookURL('glossary'), 'Browse the full A–Z glossary') + '</p>' : ''}</div>`
  }

  function renderSources() {
    const adapted = sections.flatMap(section => (section.adaptations ?? []).map(entry =>
      `<li>${sectionAnchor(section.id)}${attribution(entry)}</li>`))
    const group = kind => sources.filter(source => Boolean(source.external) === kind).map(source =>
      `<li>${sourceAnchor(source.id)}<p>${escape(source.author)} · ${escape(source.edition)}</p></li>`).join('')
    main.innerHTML = heading('Sources') + navigation('sources') + `<article class="card book-reading book-section">
      <p>The bundled explanations, examples, and questions are original except where an adaptation is credited. Online links provide references and optional reading.</p>
      <h2>Python references</h2><ul>${group(false)}</ul>
      <h2>Optional external reading</h2><ul>${group(true)}</ul>
      <h2>Reuse and attribution</h2>
      <p>The ${online('https://docs.python.org/3.14/license.html', 'Python license page')} distinguishes documentation prose from the separate license option for documentation code examples.</p>
      <p>Open Data Structures links to the ${online('https://creativecommons.org/licenses/by/2.5/ca/', 'Attribution 2.5 Canada license')}.
      The OpenStax book is linked for external reading under its ${online('https://openstax.org/books/introduction-python-programming/pages/preface', 'reuse and AI terms')}.</p>
      ${adapted.length ? '<h3>Adapted material in this textbook</h3><ul>' + adapted.join('') + '</ul>' : ''}
    </article>`
  }

  function practiceLinks(ids) {
    return `<ul>${ids.map(id => {
      const task = bank.find(item => item.id === id)
      return '<li>' + anchor('#practice/' + taskKey(task), task.title) + '</li>'
    }).join('')}</ul>`
  }

  function examplePanel(example, id, label) {
    return `<div data-book-example="${id}">
      <figure class="worked-example"><figcaption>${label}</figcaption>
        <pre class="code" tabindex="0" aria-label="Python code for ${label.toLowerCase()}"><code>${escape(example.code)}</code></pre>
      </figure>
      <div class="actions spaced">
        <button type="button" data-book-action="run" aria-controls="book-output-${id}">${id === 'worked-example' ? 'Run example' : 'Run variation'}</button>
        <button type="button" data-book-action="stop" hidden>Stop example</button>
      </div>
      <p class="small muted book-example-status" role="status"></p>
      <pre id="book-output-${id}" class="output" tabindex="0" aria-label="Output for ${label.toLowerCase()}" hidden></pre>
    </div>`
  }

  function traceTable({ caption, columns, rows }) {
    return `<div class="book-trace" role="region" aria-label="${escape(caption)}" tabindex="0">
      <table><caption>${escape(caption)}</caption><thead><tr>${columns.map(label => `<th scope="col">${escape(label)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(row => `<tr>${row.map((value, i) => i === 0 ? `<th scope="row">${escape(value)}</th>` : `<td>${escape(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    </div>`
  }

  function renderSection(section, returnId, subsection) {
    const chapter = course.findChapter(section.chapter)
    const unit = course.unitFor(chapter)
    const outlineChapter = outline.find(entry => entry.id === unit.id).chapters.find(entry => entry.id === chapter.id)
    const origin = validOrigin(returnId)
    const lessonOrigin = lessonOrigins.get(origin)
    const lesson = lessonOrigin ?? { chapter, block: chapter.blocks.find(block => block.id === section.blocks[0]) }
    const returnLink = capstoneOrigins.has(origin) ? anchor('#practice/' + origin, 'Back to capstone') :
      practiceOrigins.has(origin) ? anchor('#practice/' + origin, 'Back to practice') :
      anchor(lessonLink(lesson.chapter, lesson.block), lessonOrigin ? 'Back to lesson' : 'Open lesson')
    const index = orderedSections.indexOf(section)
    const neighbors = [orderedSections[index - 1], orderedSections[index + 1]]
    const headings = sectionHeadings(section)
    if (headings.some(heading => heading.id === subsection)) focusTarget = 'book-topic-' + subsection
    lastSection = section.id
    sessionStorage.setItem(positionKey, section.id)
    main.innerHTML = heading(section.title, unit.title + ' › ' + chapter.title) +
      `<div class="book-context book-reading">
        <nav class="book-context-links actions" aria-label="Reading controls">
          ${returnLink}
          ${anchor(contentsURL(chapter.id, origin), 'Contents')}
        </nav><span class="small muted">Section ${index + 1} of ${orderedSections.length}</span>
      </div>
      <nav class="book-reference-links actions" aria-label="Textbook references">
        ${anchor(textbookURL('glossary'), 'Glossary')}${anchor(textbookURL('sources'), 'Sources')}
      </nav>
      <article class="card book-reading book-section">
        ${outlineChapter.summary && outlineChapter.sections[0] === section ? `<aside class="book-orientation" aria-label="Chapter orientation">
          <p><strong>Start here.</strong> ${escape(outlineChapter.summary)}</p>
          <p>Then read ${sectionAnchor(outlineChapter.sections[1].id, origin)}.</p></aside>` : ''}
        <details class="reading-map"><summary>In this section</summary><nav aria-label="In this section"><ul>
          ${headings.map(({ id, title }) => '<li>' + anchor(textbookURL(section.id, origin, id), title,
            subsection === id ? ' aria-current="location"' : '') + '</li>').join('')}
        </ul></nav></details>
        ${paragraphs(section.reading)}
        ${(section.adaptations ?? []).filter(entry => entry.material === 'prose').map(attribution).join('')}
        <h2 id="book-topic-worked-example" tabindex="-1">Worked example</h2>
        ${examplePanel(section.example, 'worked-example', 'Python example')}
        ${(section.adaptations ?? []).filter(entry => entry.material === 'code').map(attribution).join('')}
        <ol>${list(section.example.trace)}</ol>
        ${partFigures(section.id)}
        <p><strong>Watch for.</strong> ${programText(section.boundary)}</p>
        <p><strong>When to use it.</strong> ${programText(section.use)}</p>
        <details class="study-disclosure"><summary>Predict what changes</summary>
          <p>${programText(section.prediction.question)}</p>
          <details class="study-disclosure"><summary>Show prediction answer</summary><p>${programText(section.prediction.answer)}</p></details>
        </details>
        ${(section.topics ?? []).map(topic => `
          <h2 id="book-topic-${topic.id}" tabindex="-1">${escape(topic.title)}</h2>
          ${paragraphs(topic.paragraphs)}
          ${topic.prediction ? `<details class="study-disclosure"><summary>Try another input</summary>
            <p>${escape(topic.prediction.question)}</p>
            <details class="study-disclosure"><summary>Show explanation</summary><p>${escape(topic.prediction.answer)}</p></details>
          </details>` : ''}
          ${topic.comparison ? examplePanel(topic.comparison, topic.id, 'Worked variation') : ''}
          ${topic.trace ? traceTable(topic.trace) : ''}
          ${topic.sources?.length ? sourceList(topic.sources) : ''}
        `).join('')}
        ${section.depth ? `<details class="study-disclosure"><summary>Go deeper · ${escape(section.depth.title)}</summary>
          <p>${programText(section.depth.text)}</p>${section.depth.sources?.length ? sourceList(section.depth.sources) : ''}</details>` : ''}
        ${outlineChapter.transfer && outlineChapter.sections.at(-1) === section ? `
          <details class="study-disclosure"><summary>Try it in a new situation · unscored</summary>
            <p>${escape(outlineChapter.transfer.question)}</p>
            <details class="study-disclosure"><summary>Show transfer explanation</summary><p>${escape(outlineChapter.transfer.answer)}</p></details>
          </details>
          <h2>Put the chapter together</h2><p>${escape(outlineChapter.synthesis)}</p>
          <p>Read next by topic · ${outlineChapter.related.map(id => sectionAnchor(id, origin)).join(' · ')}</p>` : ''}
        <h2 id="book-topic-key-takeaways" tabindex="-1">Key takeaways</h2><ul>${list(section.takeaways)}</ul>
        <h2>Practice this idea</h2>${practiceLinks(section.practice)}
        ${section.terms.length ? `<p class="book-terms">In the glossary · ${section.terms.map(termAnchor).join(' · ')}</p>` : ''}
        ${section.related?.length ? `<h2>Related reading</h2><ul>${section.related.map(id => '<li>' + sectionAnchor(id, origin) + '</li>').join('')}</ul>` : ''}
        ${section.sources.length ? `<details class="study-disclosure"><summary>References and external reading</summary>${sourceList(section.sources)}</details>` : ''}
      </article>
      <nav class="book-reading book-neighbors" aria-label="Adjacent textbook sections">${neighbors.map((entry, i) =>
        entry ? `<a href="${escape(textbookURL(entry.id, origin))}"><span class="small muted">${i === 0 ? 'Previous section' : 'Next section'}</span>
          <strong>${escape(entry.title)}</strong></a>` : '').join('')}</nav>`
  }

  function render(id, detail, subsection) {
    focusTarget = undefined
    current = sectionById(id)
    if (current) return renderSection(current, detail, subsection)
    if (id === 'glossary') return renderGlossary(detail)
    if (id === 'sources') return renderSources()
    renderIndex(detail, subsection)
  }

  function focusDestination() {
    const target = document.getElementById(focusTarget ?? '')
    if (!target || !main.contains(target)) return false
    const controls = main.querySelector('.book-context')
    target.scrollIntoView({ block: controls ? 'start' : focusTarget === 'book-search' ? 'nearest' : 'start' })
    if (controls) {
      const clearance = controls.getBoundingClientRect().bottom + 12 - target.getBoundingClientRect().top
      if (clearance > 0) window.scrollBy(0, -clearance)
    }
    target.focus({ preventScroll: true })
    return true
  }

  function cancel() {
    if (!running) return
    running = undefined
    runner.cancel('Example stopped.')
  }

  function updateQuery(value) {
    query = value
    sessionStorage.setItem(queryKey, query)
    contents()
  }

  main.addEventListener('input', ({ target }) => {
    if (target.id === 'book-search') updateQuery(target.value)
  })

  main.addEventListener('toggle', ({ target }) => {
    const chapter = target.dataset?.bookChapter
    if (!chapter || !main.contains(target)) return
    if (target.open) openChapters.add(chapter)
    else openChapters.delete(chapter)
  }, true)

  main.addEventListener('click', async event => {
    if (event.target.closest('#book-clear')) {
      const search = main.querySelector('#book-search')
      search.value = ''
      updateQuery('')
      search.focus()
      return
    }
    const button = event.target.closest('[data-book-action]')
    if (!button || !current) return
    if (button.dataset.bookAction === 'stop' && running) return runner.cancel('Example stopped.')
    if (running) return
    const panel = button.closest('[data-book-example]')
    const status = panel.querySelector('.book-example-status')
    if (practiceBusy()) {
      status.textContent = 'Python is finishing a Practice run. Try again in a moment.'
      return
    }
    const output = panel.querySelector('.output')
    const stop = panel.querySelector('[data-book-action="stop"]')
    const id = panel.dataset.bookExample
    const example = bookExamples(current).find(entry => entry.id === id)
    const runButtons = main.querySelectorAll('[data-book-action="run"]')
    const request = { hash: location.hash }
    running = request
    runButtons.forEach(control => control.setAttribute('aria-disabled', 'true'))
    stop.hidden = false
    output.hidden = true
    status.textContent = 'Running the example…'
    const result = await runner.execute(example.code, null)
    if (running !== request || request.hash !== location.hash) return
    running = undefined
    runButtons.forEach(control => control.removeAttribute('aria-disabled'))
    if (document.activeElement === stop) button.focus()
    stop.hidden = true
    const raw = [result.output, result.error].filter(Boolean).join('\n')
    output.hidden = Boolean(result.infrastructure)
    output.textContent = raw || 'No printed output.'
    status.textContent = result.infrastructure || (result.error ? 'The example reported an error.' : 'Example output is ready.')
  })

  return { render, cancel, focusDestination }
}
