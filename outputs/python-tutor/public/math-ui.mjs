import { bindDirectory, bindOutline, directory } from './math-directory.mjs'
import { topicsFor } from './course-contents.mjs'
import { studyText } from './math-typeset.mjs'
import { taskKey } from './bank.mjs'
import { lessonLink, quizLink } from './course.mjs'
import { isUnfinishedDraft, keyOfEvent } from './model.mjs'
import { mathCodeNotes, mathGuides, mathNavigation } from './math-guides.mjs'
import { createMathTextbook } from './math-textbook.mjs'
import { guidedLessons } from './guided-lesson.mjs'
import { createHandPractice, handSection } from './math-hand.mjs'
import { physicsApplicationLinks } from './physics-routes.mjs'
import { mathTrack, strands, strandFor, applicationReadiness, mathPracticeURL,
  mathBooks, mathBookURL, mathReadingURL, bookChapter, bookOrigin, bookPracticeOrigin, mathReturn, pythonLessonURL, validMathOrigin, validMathReadingOrigin,
  mathCodeDestination, mathCodeReturn } from './math-model.mjs'

export function createMathUI({ main, escape, heading, breadcrumbs, pythonCourse, pythonBank, loadEvidence, draftFor, originFor, runner, status, busy }) {
  const link = (url, label, css = '') =>
    '<a href="' + escape(url) + '"' + (css ? ' class="' + css + '"' : '') + '>' + escape(label) + '</a>'
  const lesson = (strand, objective) => {
    const { chapter, block } = mathTrack.course.objectiveFor(objective ?? strand.blocks[0].id)
    return '/math' + lessonLink(chapter, block)
  }
  const readingLink = (strand, objective, origin, label) => link(mathReadingURL(strand, objective, origin), label)
  const appLink = (strand, origin, label, css) => link(mathPracticeURL(strand.application, origin), label, css)
  const evidence = strand => applicationReadiness(strand, ...loadEvidence())
  const applicationLabel = (strand, readiness = evidence(strand)) =>
    (readiness.ready ? 'Open ' : 'See what unlocks ') + mathNavigation[strand.id].applicationName
  const exerciseOrigin = (task, origin) => taskKey(task) + (origin ? '~' + origin : '')
  const ret = (strand, origin) => mathReturn(strand, origin, pythonCourse, pythonBank)
  const guideKey = (strand, id) => 'python-desk.math-guide.' + strand.id + '.' + id
  const visited = (strand, id) => sessionStorage.getItem(guideKey(strand, id)) === 'seen'
  const guideLabel = (strand, id) => mathGuides[strand.id][id].label
  const guideLink = (strand, id, origin, css) => link(mathReadingURL(strand, id, origin), guideLabel(strand, id), css)
  const mathLink = (strand, origin, css) => link(mathReadingURL(strand, strand.mathObjective, origin), mathNavigation[strand.id].explanationLabel, css)
  const path = (strand, section, href, current) => breadcrumbs([
    [strand.title, '/math#learn/math-unit-' + strand.id + '@1'], [section, href], [current]
  ])
  let readingJob
  const handPractice = createHandPractice()
  const openCodeNotes = new Set()
  const physicsLinks = (surface, chapter, part, context) => {
    const links = physicsApplicationLinks(surface, chapter, part, context)
    if (!links.length) return ''
    const list = '<ul class="library">' + links.map(([url, label]) => '<li>' + link(url, label) + '</li>').join('') + '</ul>'
    return '<nav class="lesson-reading-links physics-applications" aria-label="Physics applications">' +
      (links.length > 3 ? '<details class="study-disclosure"><summary>Apply this in Physics (' + links.length + ')</summary>' + list + '</details>'
        : '<p class="book-lesson-label">Apply this in Physics</p>' + list) + '</nav>'
  }
  const textbook = createMathTextbook({
    main, escape, heading, breadcrumbs, relatedLesson: lesson, guided: chapter => Object.hasOwn(guidedLessons, chapter.id),
    partConnections: (_, chapter, part, context) => physicsLinks('math-book', chapter.id, part.id, context),
    findPractice: id => mathTrack.bank.find(task => task.id === id),
    run: async (button, source) => {
      if (readingJob || busy()) return status('The runner is busy. Try again after the current result.')
      const label = button.textContent
      readingJob = button
      button.setAttribute('aria-disabled', 'true')
      button.textContent = 'Running example…'
      status('Running the worked example.')
      const result = await runner.execute(source)
      if (readingJob !== button) return
      readingJob = undefined
      button.removeAttribute('aria-disabled')
      button.textContent = label
      status(result.error || result.infrastructure ? 'The worked example could not run.' : 'Worked example output is ready.')
      return result
    }
  })
  const savedAttempt = (event, path) => path + '#practice/' + keyOfEvent(event) + '/' + encodeURIComponent(event.id)
  const eventLabel = event => event.evidence + ' ' + event.outcome

  function prereqs(strand, readiness) {
    const { math, python, pythonSource } = readiness
    const supported = detail => '<span class="tag check">Verified</span> ' + detail
    return '<ul class="library math-evidence">' +
      '<li><strong>Mathematics</strong> · ' + (math ? supported(link('/math#quiz/' + math.quiz + '@' + math.version + '/' + encodeURIComponent(math.id), 'Targeted math check')) : escape(strand.mathNeeds)) + '</li>' +
      '<li><strong>Python</strong> · ' + (python ? supported(link(savedAttempt(python, pythonSource === 'python' ? '/' : '/math'), pythonSource === 'python' ? 'Prior independent Python pass' : 'Independent Python diagnostic')) : escape(strand.pythonNeeds)) + '</li></ul>'
  }

  function nextAction(strand, readiness, origin, from, css) {
    const navigation = mathNavigation[strand.id]
    if (readiness.ready) {
      const task = strand.application
      const draft = draftFor(task)
      const edited = isUnfinishedDraft(loadEvidence()[1], task, draft)
      return appLink(strand, origin, edited ? 'Resume ' + task.title : draft?.lastSubmission ? 'Review application' : applicationLabel(strand, readiness), css)
    }
    if (!readiness.math && readiness.nextMath)
      return mathLink(strand, from, css)
    if (!readiness.python && readiness.nextPython)
      return guideLink(strand, navigation.readinessGuide, from, css)
    return link(mathPracticeURL(strand.lab, origin), 'Practise ' + strand.lab.title, css)
  }

  function applicationCard(strand, origin, { locked = false, rows = false, featured = false } = {}) {
    const readiness = evidence(strand)
    const navigation = mathNavigation[strand.id]
    const from = locked ? exerciseOrigin(strand.application, origin) : origin
    const [returnURL, returnLabel] = ret(strand, origin)
    const { nextMath, nextPython } = readiness
    const noMath = !readiness.math && nextMath
    const noPython = !readiness.python && nextPython
    const exhausted = (!readiness.math && !nextMath) || (!readiness.python && !nextPython)
    const primary = locked || featured
    return '<section class="card math-path">' +
      (locked ? '<h2>Before you start</h2>' : '<span class="kicker">' + escape(strand.title) + ' · Fresh application</span><h2>' +
        escape(strand.application.title) + '</h2><p>' + escape(navigation.applicationGoal) + '</p>') +
      '<p data-readiness="' + strand.id + '"><strong>' +
      (readiness.ready ? 'Ready' : 'Readiness checks needed') + '</strong> · ' +
      (readiness.ready ? 'Your saved results cover both skills.' :
        noMath ? 'Start with the maths below. A first pass on the check verifies this skill.' :
        noPython ? 'Start with the Python example. An independent Python pass verifies this skill.' : 'The fresh check requires both verified skills.') +
      '</p>' + prereqs(strand, readiness) +
      (exhausted ? '<p class="small">The available fresh forms for one prerequisite have been used. You can build in the guided lab and revisit the lesson.</p>' : '') +
      '<div class="actions spaced">' + nextAction(strand, readiness, origin, from, primary ? 'button primary' : 'button') +
      (locked ? link(returnURL, returnLabel) : '') + '</div>' +
      '<details class="study-disclosure"><summary>Checks and guided practice</summary><ul class="library">' +
      (noMath ? '<li>' + link('/math' + quizLink(nextMath), navigation.checkLabel) + '</li>' : '') +
      (noPython ? '<li>' + link(mathPracticeURL(nextPython, origin), navigation.diagnosticLabel) + '</li>' : '') +
      (!noMath && noPython ? '<li>' + mathLink(strand, from) + '</li>' : '') +
      (noMath && noPython ? '<li>' + guideLink(strand, navigation.readinessGuide, from) + '</li>' : '') +
      (!exhausted || noMath || noPython ? '<li>' + link(mathPracticeURL(strand.lab, origin), 'Practise ' + strand.lab.title) + '</li>' : '') +
      '<li>' + link(lesson(strand), 'Study ' + strand.title + ' foundations') + '</li></ul></details>' +
      (rows ? resultRows(strand) : '') + '</section>'
  }

  function resultRows(strand) {
    const [, events] = loadEvidence()
    const group = (task, caption) => {
      const results = events.filter(event => event.type === 'grade' && keyOfEvent(event) === taskKey(task))
      return '<li><strong>' + caption + '</strong> · ' + (results.length ?
        results.map(event => link(savedAttempt(event, '/math'), eventLabel(event))).join(' · ') : 'No result yet') + '</li>'
    }
    const bookTasks = mathTrack.bank.filter(task => task.skill === strand.skill && task.kind === 'independent')
    return '<ul class="library math-evidence">' + group(strand.openingLab, 'Opening practice') +
      group(strand.lab, 'Guided lab') + group(strand.application, 'Fresh application and retries') +
      bookTasks.map(task => group(task, 'Textbook practice')).join('') + '</ul>'
  }

  function renderApplications(activeStrand) {
    const [, events] = loadEvidence()
    const ready = strands.filter(strand => evidence(strand).ready)
    const pending = ready.map(strand => ({ strand, draft: draftFor(strand.application) }))
      .filter(({ strand, draft }) => isUnfinishedDraft(events, strand.application, draft))
      .sort((a, b) => (b.draft.editedAt ?? 0) - (a.draft.editedAt ?? 0))[0]?.strand
    const featured = pending ?? (ready.includes(activeStrand) ? activeStrand : ready[0]) ?? activeStrand ?? strands[0]
    main.innerHTML = heading('Math applications', 'Use Python to test an idea from ' + new Intl.ListFormat('en', { type: 'disjunction' }).format(strands.map(strand => strand.title)) + '.') +
      '<div class="learn-units">' + strands.map(strand => applicationCard(strand, undefined, { featured: strand === featured })).join('') + '</div>'
  }

  function renderLocked(task, origin) {
    const strand = strandFor(task)
    main.innerHTML = heading(task.title, mathNavigation[strand.id].applicationGoal,
      path(strand, 'Math applications', '/math#applications', 'Readiness')) + applicationCard(strand, origin, { locked: true })
  }

  function renderReading(id, blockId, origin, partId) {
    const strand = strands.find(strand => strand.id === id)
    const chapter = bookChapter(strand, blockId)
    if (chapter) {
      const ready = evidence(strand)
      const readinessLink = blockId === strand.mathObjective && !ready.math && ready.nextMath ?
        link('/math' + quizLink(ready.nextMath), mathNavigation[id].checkLabel, 'button') : ''
      return textbook.section(strand, chapter, { origin, returnLink: ret(strand, origin), readinessLink,
        practiceOrigin: bookPracticeOrigin(strand, chapter, origin, pythonBank),
        partContext: validMathReadingOrigin(strand, origin, pythonBank) ? origin : undefined,
        returnPart: origin?.startsWith('physics:') ? partId : undefined })
    }
    const guide = mathGuides[id]?.[blockId]
    const python = blockId === 'python-bridge' || Boolean(guide)
    const entry = guide ?? (python ? strand?.pythonBridge : strand?.reading[blockId])
    if (!entry) return renderApplications()
    if (guide) sessionStorage.setItem(guideKey(strand, blockId), 'seen')
    const [url, label] = ret(strand, origin)
    const ready = evidence(strand)
    const block = strand.blocks.find(block => block.id === (guide?.objective ?? blockId))
    const example = python ? entry.example : block.example
    const pythonObjective = guide?.lesson ?? strand.pythonObjectives.at(-1)
    const original = python ? pythonLessonURL(pythonCourse, pythonObjective) : lesson(strand, blockId)
    const originalLabel = python ? pythonCourse.objectiveFor(pythonObjective).block.objective : block.objective
    const navigation = mathNavigation[strand.id]
    const [, ...nestedOrigin] = (origin ?? '').split('~')
    const context = nestedOrigin.length ? nestedOrigin.join('~') : origin
    const practiceOrigin = validMathOrigin(strand, context, pythonBank) ? context : block?.id
    const fromApplication = origin?.split('~')[0] === taskKey(strand.application)
    const practice = guide?.practice && mathTrack.bank.find(task => task.id === guide.practice)
    const onward = fromApplication && python && !ready.python && ready.nextPython ?
      link(mathPracticeURL(ready.nextPython, practiceOrigin), navigation.diagnosticLabel, 'button') :
      guide && practice && !origin?.includes('@') ?
        link(mathPracticeURL(practice, practiceOrigin), 'Practise ' + practice.title, 'button') :
        origin?.includes('@') ? link(url, label, 'button') : ''
    const check = blockId === strand.mathObjective && !ready.math && ready.nextMath ?
      link('/math' + quizLink(ready.nextMath), navigation.checkLabel, 'button primary') : ''
    const methods = mathBooks[strand.id]?.groups
    main.innerHTML = heading(entry.heading, guide?.goal ?? '',
      path(strand, 'Learn', '/math#learn', python ? 'Python explainer' : 'Maths reading')) +
      '<article class="card lesson-sheet lesson-content' + (methods ? ' methods-guide' : '') + '">' +
      (methods ? '<div>' : '') + '<p class="return-link">' + link(url, label) + '</p>' +
      entry.prose.map(text => '<p>' + studyText(text) + '</p>').join('') + (methods ? '</div>' : '') +
      '<section class="lesson-checkpoint"><h2>' + (guide ? 'Predict before you run' : 'Try it on paper') + '</h2><p>' + studyText(entry.prompt) + '</p>' +
      (guide ? '' : '<details class="study-disclosure"><summary>Compare your explanation</summary><p>' + studyText(entry.answer) + '</p></details>') +
      (guide ? '<pre class="code"><code>' : '<details class="study-disclosure"><summary>Inspect the worked Python example</summary><pre class="code"><code>') +
      escape(example.code) + '</code></pre><button class="' + (guide ? 'primary' : '') + '" type="button" data-math-run>Run worked example</button>' +
      '<pre class="output" data-math-output tabindex="-1" aria-label="Worked example output" hidden></pre>' +
      (guide ? '<details class="study-disclosure"><summary>See the trace and explanation</summary>' + guideTrace(guide.trace) +
        '<p>' + studyText(entry.answer) + '</p></details>' : '</details>') +
      '<div class="actions spaced" data-reading-next>' + (check || onward) + '</div></section>' +
      '<details class="study-disclosure"><summary>Related lessons and reading</summary><ul class="library">' +
      '<li>' + link(original, originalLabel) + '</li>' +
      (guide ? '<li>' + readingLink(strand, guide.objective, origin, strand.reading[guide.objective].heading) + '</li>' : '') +
      (blockId === 'python-bridge' ? '<li>' + appLink(strand, practiceOrigin, applicationLabel(strand, ready)) + '</li>' : '') +
      (entry.source ? '<li>' + link(entry.source[1], entry.source[0] + ' (online)') + '</li>' : '') +
      '</ul></details>' +
      '</article>'
    main.querySelector('[data-math-run]').onclick = async event => {
      if (readingJob || busy()) return
      const button = event.currentTarget
      readingJob = button
      button.disabled = true
      status('Running the worked example.')
      const result = await runner.execute(example.code)
      if (readingJob !== button) return
      readingJob = undefined
      button.disabled = false
      const output = main.querySelector('[data-math-output]')
      if (!output) return
      output.textContent = result.infrastructure ?? result.error ?? (result.output || 'No output.')
      output.hidden = false
      if (guide && onward && !result.error && !result.infrastructure) {
        button.classList.remove('primary')
        main.querySelector('[data-reading-next] .button')?.classList.add('primary')
      }
      status(result.error || result.infrastructure ? 'The worked example needs attention.' : 'Worked example output is ready.')
      output.focus()
    }
  }

  function guideTrace({ columns, rows, selected }) {
    return '<div class="table-scroll" role="region" aria-label="Code trace" tabindex="0"><table><thead><tr>' +
      columns.map(column => '<th scope="col">' + escape(column) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map((row, r) => '<tr>' + row.map((cell, c) =>
        c === 0 ? '<th scope="row">' + escape(cell) + '</th>' :
          '<td' + (selected?.[0] === r && selected[1] === c ? ' class="trace-selected"' : '') + '>' + escape(cell) + '</td>'
      ).join('') + '</tr>').join('') + '</tbody></table></div>'
  }

  const stepKey = 'python-desk.math-code.interval'
  const code = source => '<pre class="code"><code>' + escape(source) + '</code></pre>'
  const codeRun = (example, type) =>
    '<div class="math-code-run">' + (example.caption ? '<p>' + escape(example.caption) + '</p>' : '') +
    code(example.code) +
    '<button type="button" data-code-run="' + type + '">' + escape(example.label) + '</button>' +
    '<pre class="output" data-code-result aria-label="Example output" tabindex="-1" hidden></pre>' +
    (example.explanation ? '<p data-code-explanation hidden>' + escape(example.explanation) + '</p>' : '') + '</div>'

  function intervalStep(steps, index) {
    if (!index) return '<p>Ready to trace ' + steps.length + ' intervals. Predict the first contribution before revealing it.</p>'
    const step = steps[index - 1]
    return '<p><strong>Interval ' + index + ' of ' + steps.length + '</strong> · ' + escape(step.pair) + '</p>' +
      '<dl class="math-code-values">' + step.rows.map(([name, value]) =>
        '<div><dt>' + escape(name) + '</dt><dd>' + escape(value) + '</dd></div>').join('') + '</dl>'
  }

  function codeNote(source, origin) {
    const destination = mathCodeDestination(source, origin, pythonBank)
    if (!destination) return ''
    const { note, strand, block, token } = destination
    const { trace, run, loop, steps } = note
    const savedStep = Number.parseInt(sessionStorage.getItem(stepKey), 10) || 0
    const index = steps ? Math.max(0, Math.min(steps.length, savedStep)) : 0
    const links = [
      note.python && link(pythonLessonURL(pythonCourse, note.python[0]) + '/' + token, note.python[1]),
      note.reading && readingLink(strand, note.reading[0], source === block.id ? block.id : source + (origin ? '~' + origin : ''), note.reading[1])
    ].filter(Boolean)
    return '<aside class="math-code-note" aria-label="Python beside the code"><p><code>' + escape(note.cue[0]) +
      '</code> ' + escape(note.cue[1]) + '</p>' +
      '<details class="study-disclosure" data-code-note="' + escape(source) + '"' + (openCodeNotes.has(source) ? ' open' : '') +
      '><summary id="math-code-help">' + escape(note.label) + '</summary>' +
      (note.prompt ? '<p>' + escape(note.prompt) + '</p>' : '') +
      (trace ? guideTrace(trace) : '') +
      (steps ? '<section aria-label="Running displacement">' + code(note.excerpt) +
        '<div data-code-step="' + index + '" aria-live="polite">' + intervalStep(steps, index) + '</div>' +
        '<div class="actions"><button type="button" data-code-direction="-1" aria-disabled="' + (index === 0) + '">Previous interval</button>' +
        '<button type="button" data-code-direction="1" aria-disabled="' + (index === steps.length) + '">Reveal next interval</button></div></section>' : '') +
      (note.explanation ? '<p>' + escape(note.explanation) + '</p>' : '') +
      (run ? (steps ? '<details class="study-disclosure"><summary>Read and run the interval code</summary>' + codeRun(run, 'run') + '</details>' :
        codeRun(run, 'run')) : '') +
      (loop ? '<details class="study-disclosure"><summary>See the same calculation as plain loops</summary>' + codeRun(loop, 'loop') + '</details>' : '') +
      (links.length ? '<ul class="library">' + links.map(item => '<li>' + item + '</li>').join('') + '</ul>' : '') +
      (source === block.id ? '' : '<button type="button" class="quiet" data-action="edit">Return to the editor</button>') +
      '</details></aside>'
  }

  function focusCodeNote() {
    const summary = main.querySelector('#math-code-help')
    if (!summary) return false
    summary.parentElement.open = true
    summary.focus()
    return true
  }

  main.addEventListener('toggle', event => {
    const { target } = event
    if (!target.matches?.('[data-code-note]') || !main.contains(target)) return
    if (target.open) openCodeNotes.add(target.dataset.codeNote)
    else openCodeNotes.delete(target.dataset.codeNote)
  }, true)

  main.addEventListener('click', async event => {
    const control = event.target.closest('[data-code-run], [data-code-direction]')
    if (!control || control.getAttribute('aria-disabled') === 'true') return
    const panel = control.closest('[data-code-note]')
    const { note } = mathCodeDestination(panel.dataset.codeNote, undefined, pythonBank)
    if (control.hasAttribute('data-code-direction')) {
      const step = panel.querySelector('[data-code-step]')
      const index = Number(step.dataset.codeStep) + Number(control.dataset.codeDirection)
      step.dataset.codeStep = index
      step.innerHTML = intervalStep(note.steps, index)
      sessionStorage.setItem(stepKey, index)
      panel.querySelector('[data-code-direction="-1"]').setAttribute('aria-disabled', index === 0)
      panel.querySelector('[data-code-direction="1"]').setAttribute('aria-disabled', index === note.steps.length)
      return
    }
    if (readingJob || busy()) return status('The runner is busy. Try again after the current result.')
    readingJob = control
    const caption = control.textContent
    control.setAttribute('aria-disabled', 'true')
    control.textContent = 'Running example…'
    status('Running the worked example.')
    const result = await runner.execute(note[control.dataset.codeRun].code)
    if (readingJob !== control) return
    readingJob = undefined
    if (!control.isConnected) return
    control.removeAttribute('aria-disabled')
    control.textContent = caption
    const example = control.closest('.math-code-run')
    const output = example.querySelector('[data-code-result]')
    const error = result.infrastructure ?? result.error
    output.hidden = false
    output.textContent = error ?? (result.output || 'No output.')
    const explanation = example.querySelector('[data-code-explanation]')
    if (explanation) explanation.hidden = Boolean(error)
    status(error ? 'The worked example could not run.' : 'Worked example output is ready.')
    if (document.activeElement === control) output.focus()
  })

  function pythonConnections(block) {
    const applicable = strands.filter(strand => strand.pythonObjectives.includes(block.id))
    return applicable.map(strand => {
      return '<details class="study-disclosure cross-course"><summary>Use this in ' + escape(strand.title) + '</summary><p>' +
        escape(mathNavigation[strand.id].applicationGoal) + '</p><div class="actions spaced">' +
        appLink(strand, block.id, applicationLabel(strand), 'button') +
        mathLink(strand, block.id) + '</div></details>'
    }).join('')
  }

  function pythonPracticeConnections(task) {
    const strand = strands.find(entry => entry.pythonObjectives.includes(task.objective))
    if (!strand) return ''
    const origin = 'python:' + taskKey(task)
    return '<details class="study-disclosure"><summary>Use this in ' + escape(strand.title) + '</summary><div class="actions spaced">' +
      mathLink(strand, origin) + appLink(strand, origin, applicationLabel(strand)) + '</div></details>'
  }

  // The book and Learn share a topic order. Keep versioned checkpoints on
  // their original lesson blocks, including saved links from the Physics course.
  function topics(skill) {
    const strand = strands.find(entry => entry.skill === skill)
    const book = mathBooks[strand?.id]
    if (!book?.groups) return []
    return book.groups.map(group => ({
      title: group.title,
      chapters: group.chapters.map(id => bookChapter(strand, id)).filter(chapter => chapter.topic)
    })).filter(group => group.chapters.length)
  }

  function topicIndex(skill, blockState) {
    const strand = strands.find(entry => entry.skill === skill)
    const illustrated = topics(skill).length > 0
    const groups = topicsFor(strand).map(topic => ({ ...topic, chapters: topic.lessons.map(id => bookChapter(strand, id)) }))
    const block = chapter => strand.blocks.find(entry => entry.id === chapter.id)
    return directory(groups, {
      escape,
      reading: chapter => '<a href="' + escape(mathReadingURL(strand, chapter.id)) + '">Textbook reading<span class="visually-hidden"> for ' + escape(block(chapter).objective) + '</span></a>',
      sectionLink: (chapter, part) => link(mathReadingURL(strand, chapter.id, undefined, part.id), part.title),
      lesson: chapter => {
        const { objective } = block(chapter)
        const note = [Object.hasOwn(guidedLessons, chapter.id) && 'Guided lesson', chapter.topic !== objective && chapter.topic].filter(Boolean).join(' · ')
        return link(lesson(strand, chapter.id), objective) + (note ? '<small class="topic-note">' + escape(note) + '</small>' : '')
      },
      artFor: illustrated && (title => title),
      stateOf: chapter => blockState(block(chapter))
    })
  }

  function lessonStart(chapter, block, stage) {
    const strand = strands.find(strand => strand.skill === chapter.id)
    const reading = bookChapter(strand, block.id)
    const [prerequisite, guide] = mathNavigation[strand.id].starts[chapter.blocks.indexOf(block)]
    const opening = reading?.topic
      ? '<h3>' + readingLink(strand, block.id, block.id, 'Read the chapter · ' + reading.topic) + '</h3><p>' + escape(reading.intro) + '</p>'
      : '<h3>Before you start</h3>'
    return '<section class="study-start" aria-label="Before you start">' + opening + '<p>' +
      studyText(prerequisite) + '</p><div class="actions spaced">' +
      guideLink(strand, guide, block.id, stage === 'guide' ? 'button primary' : '') + '</div></section>'
  }

  function lessonStage(chapter, block, example, last) {
    const strand = strands.find(strand => strand.skill === chapter.id)
    if (last?.action === 'skip' || last?.grade?.ok) return 'continue'
    const guide = mathNavigation[strand.id].starts[chapter.blocks.indexOf(block)][1]
    return example || last ? 'check' : Object.hasOwn(mathCodeNotes, block.id) || visited(strand, guide) ? 'example' : 'guide'
  }

  function mathConnections(chapter, block) {
    const strand = strands.find(strand => strand.skill === chapter.id)
    const guided = [strand.openingLab, strand.lab].filter(task => task.objective === block.id)
    const book = mathTrack.bank.filter(task => task.objective === block.id && task.kind === 'independent' && task.optional &&
      mathBooks[strand.id].chapters.some(chapter => chapter.id === block.id && chapter.practice === task.id))
    const nextReading = mathBooks[strand.id].chapters.find(entry => entry.lesson === block.id && entry.id !== block.id)
    return '<nav class="lesson-reading-links" aria-label="Companion reading and practice"><p class="book-lesson">' +
      readingLink(strand, block.id, block.id, bookChapter(strand, block.id)?.topic ?? strand.reading[block.id].heading) + '</p>' +
      (nextReading ? '<p class="book-lesson">' + readingLink(strand, nextReading.id, block.id, nextReading.title) + '</p>' : '') +
      '<div class="actions">' +
      [...guided, ...book].map(task => link(mathPracticeURL(task, block.id), 'Practise ' + task.title, 'button')).join('') +
      (strand.mathObjective === block.id ? appLink(strand, block.id, applicationLabel(strand)) : '') +
      '</div></nav>' + physicsLinks('math-lesson', chapter.id, block.id)
  }

  function practiceLinks(task, origin, { unfinished, grade, gated }) {
    const strand = strandFor(task)
    if (task.kind === 'independent') {
      const book = mathBooks[strand.id].chapters.find(chapter => chapter.practice === task.id)
      const [url, label] = ret(strand, origin ?? (book && bookOrigin(book)))
      return '<div class="actions spaced">' + link(url, label) + '</div>'
    }
    const [url, label] = ret(strand, origin ?? task.objective)
    const block = task.kind === 'lab' ? task.objective : strand.mathObjective
    const [context, guide] = mathNavigation[strand.id].starts[strand.blocks.findIndex(entry => entry.id === block)]
    const first = task === strand.openingLab
    const startWithGuide = first && !unfinished && !grade && !visited(strand, guide)
    return '<section class="study-start" aria-label="Before you start"><h2>Before you start</h2><p>' +
      escape(first ? mathGuides[strand.id][guide].goal : gated ? strand.mathNeeds + ' ' + strand.pythonNeeds : context) + '</p>' +
      '<div class="actions spaced">' +
      (unfinished ? '<button class="primary" type="button" data-action="resume-edit">Resume editing</button>' :
        startWithGuide ? (Object.hasOwn(mathCodeNotes, task.id) ?
          '<button class="primary" type="button" data-action="code-help">Read the coordinate indexes</button>' :
          guideLink(strand, guide, exerciseOrigin(task, origin), 'button primary')) : '') +
      link(url, label) + '</div><details class="study-disclosure"><summary>Read the maths and Python behind this task</summary><ul class="library">' +
      '<li>' + (block === strand.mathObjective ? mathLink(strand, exerciseOrigin(task, origin)) :
        readingLink(strand, block, exerciseOrigin(task, origin), strand.reading[block].heading)) + '</li>' +
      (!startWithGuide || Object.hasOwn(mathCodeNotes, task.id) ? '<li>' + guideLink(strand, guide, exerciseOrigin(task, origin)) + '</li>' : '') +
      '</ul></details></section>'
  }

  function quizAction(quiz, secondary = false) {
    const strand = strands.find(strand => strand.checks.includes(quiz))
    if (!strand) return ''
    return appLink(strand, originFor(strand.application), applicationLabel(strand), secondary ? '' : 'button primary')
  }

  return {
    renderApplications, renderLocked, renderReading, pythonConnections, pythonPracticeConnections,
    mathConnections, lessonStart, lessonStage, practiceLinks, quizAction, topics, topicIndex, bindDirectory, bindOutline,
    codeNote, focusCodeNote, handSection, bindHandPractice: () => handPractice.bind(main),
    bookContents: textbook.contents,
    focusBook: textbook.focus,
    bookEntry: skill => {
      const strand = strands.find(entry => entry.skill === skill)
      return strand ? link(mathBookURL(strand), strand.title + ' Textbook', 'button') : ''
    },
    workedCode: (block, source) => {
      const expression = mathCodeNotes[block.id]?.highlight
      return '<pre class="code"><code>' + (expression ?
        escape(source).replace(escape(expression), '<mark>' + escape(expression) + '</mark>') : escape(source)) + '</code></pre>'
    },
    backFromPython: (block, token) => {
      const destination = mathCodeReturn(token, block.id, pythonBank)
      return destination ? '<p class="study-start">' + link(destination.url, 'Back to ' + destination.title) + '</p>' : ''
    },
    busy: () => Boolean(readingJob),
    practiceTrail: task => {
      const strand = strandFor(task)
      return path(strand, task.kind === 'application' ? 'Math applications' : 'Practice',
        task.kind === 'application' ? '/math#applications' : '/math#practice/section/strand:' + strand.id,
        task.kind === 'application' ? 'Fresh application' : task.kind === 'diagnostic' ? 'Python readiness check' : 'Guided practice')
    },
    readiness: strand => evidence(strand),
    readinessMessage: activity => {
      const strand = strands.find(entry => entry.checks.includes(activity) || entry.diagnostics.includes(activity))
      if (!strand) return ''
      const state = evidence(strand)
      return state.ready ? strand.application.title + ' is ready.' :
        !state.math ? 'The application still needs a verified maths result.' :
          'The application still needs an independent Python pass.'
    },
    resetGuides: () => {
      openCodeNotes.clear()
      sessionStorage.removeItem(stepKey)
      for (const strand of strands)
        for (const guide of Object.keys(mathGuides[strand.id])) sessionStorage.removeItem(guideKey(strand, guide))
    },
    progress: () => '<div class="learn-units">' + strands.map(strand => applicationCard(strand, undefined, { rows: true })).join('') + '</div>',
    exportReadiness: () => strands.map(strand => {
      const state = evidence(strand)
      return { application: taskKey(strand.application), ready: state.ready,
        mathResult: state.math?.id ?? null, python: state.python ?
          { subject: state.pythonSource, event: state.python.id, task: keyOfEvent(state.python) } : null }
    }),
    cancel: () => {
      if (!readingJob) return
      readingJob = undefined
      runner.cancel()
    },
    ready: task => task?.kind !== 'application' || evidence(strandFor(task)).ready,
    afterPractice: task => {
      const strand = strandFor(task)
      if (task === strand.openingLab) return link(lesson(strand, task.objective), 'Continue the lesson', 'button')
      return task.kind === 'application' ? link('/math#progress', 'See application evidence', 'button') :
        appLink(strand, originFor(task), applicationLabel(strand), 'button')
    }
  }
}
