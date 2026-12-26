import { mechanicsLinks } from './mechanics-bridges.mjs'
import { projectsForUnit, projectReturn, projectURL } from './python-projects.mjs'
import { comparisons, projects } from './python-course-book.mjs'
import { studies, studyShelf, studyReturn } from './field-studies.mjs'
import { capstoneShelf } from './capstones.mjs'
import { artImage, courseArt } from './course-art.mjs'
import { physicsTopics } from './physics-course.mjs'
import { contentsButton, lessonBar, lessonStates, lessonTurn, locateLesson, treeMarkup } from './course-contents.mjs'
import { lessonFigures } from './study-figures.mjs'
import { createGuidedLessons } from './guided-lesson.mjs'
import { lessonProse, noteBody, notePitfall, chapterSummary } from './lesson-notes.mjs'
import { taskKey, tasksFor } from './bank.mjs'
import { contentKey, lessonLink, quizLink } from './course.mjs'
import { createLearnStore, initialAnswer, hasAnswer, evaluateItem, evaluateQuiz, objectiveEvidence } from './learn-model.mjs'
import { lessonStudy, lessonTraces, studyPaths } from './python-study.mjs'
import { searchInvestigation, searchWitnessCode } from './python-algorithms.mjs'
import { sections, sectionForBlock, textbookURL, forwardReadings, deepReadingForBlock } from './python-textbook-data.mjs'

import { physicsApplicationLinks, physicsReturn } from './physics-routes.mjs'
import { cppMotionComparison } from './physics-model-notes.mjs'
import { lessonPlace, studyPlace } from './roadmap-locate.mjs'

export function unitCompletion(course, unit, checkpoints, results) {
  const triedSet = new Set(checkpoints.filter(entry => entry.action === 'response' && entry.grade).map(entry => entry.item))
  const verifiedSet = new Set(checkpoints.filter(entry => entry.action === 'response' && entry.grade?.ok === true && !entry.grade.selfReview).map(entry => entry.item))
  const submitted = new Set(results.filter(result => result.kind === 'first' || result.kind === 'practice')
    .map(result => contentKey({ id: result.quiz, version: result.version })))
  const chapters = unit.members.map(course.findChapter).filter(Boolean)
  let total = 0, tried = 0, verified = 0
  for (const chapter of chapters) {
    for (const block of chapter.blocks) {
      total++
      const key = contentKey(block.checkpoint)
      if (triedSet.has(key)) tried++
      if (verifiedSet.has(key)) verified++
    }
  }
  const chapterQuizzesPending = chapters.some(chapter => chapter.quiz && !submitted.has(contentKey(chapter.quiz)))
  const unitQuizPending = Boolean(unit.quiz && !submitted.has(contentKey(unit.quiz)))
  const quizPending = chapterQuizzesPending || unitQuizPending
  const complete = total > 0 && chapters.length === unit.members.length && tried === total && !quizPending
  return { total, tried, verified, complete, quizPending }
}

export function createLearn({ main, runner, prefix, locked, epoch, practiceBusy, rerender, escape, prose = escape, heading, status, runLabel, course, bank, language, capstone, mathUI, physicsUI, mathematics, draftForBlock, currentMathChapter, diagnosisPanel = () => '' }) {
  const { chapters, units, findChapter, findQuiz, objectiveFor, unitFor } = course
  const store = createLearnStore(localStorage, prefix)
  const guidedLessons = mathematics && createGuidedLessons({ main, store, rerender })
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
  const exampleOutput = new Map()
  const examplePredictions = new Map()
  const hiddenSubgoals = new Set()
  const sandboxDrafts = new Map()
  const sandboxOutput = new Map()
  const openSandboxes = new Set()
  let cppPhysicsOutput
  const checkpointOutput = new Map()
  const tracePositions = new Map()
  const openMathTables = new Set()
  const openExperiments = new Set()
  const experimentOutput = new Map()
  const labOutput = new Map()
  const labDraft = { id: 'py-search-investigation', version: 1 }
  const searchAnswer = field => store.checkpointDraft(labDraft)?.[field] ?? ''
  const historyKey = block => 'python-desk:open-history:' + contentKey(block)
  let current
  let job
  let notice = ''
  let noticeRoute

  const code = value => `<pre class="code"><code>${escape(value)}</code></pre>`
  const optionalBlocks = chapter => [chapter.extension, chapter.study].filter(Boolean)
  const anchor = (url, label, className = '') => `<a href="${escape(url)}"${className ? ` class="${className}"` : ''}>${escape(label)}</a>`
  const button = (action, label, { primary = false, disabled = false } = {}) =>
    `<button type="button" data-learn-action="${action}"${primary ? ' class="primary"' : ''}${disabled ? ' disabled' : ''}>${escape(label)}</button>`
  const stopButton = () => job ? button('stop', 'Stop') : ''
  const output = (value, label, region) => `<div class="learn-output"><span class="small muted">${escape(label)}</span>
    <div id="learn-${region}-output" tabindex="-1" aria-live="polite"><pre class="output">${escape(value)}</pre></div></div>`
  const sample = execution => execution?.input ?
    `<div class="learn-output"><span class="small muted">Sample input</span>${code(execution.input)}</div>` : ''
  const announcement = () => notice && noticeRoute === location.hash ?
    `<p id="learn-message" class="hint-box" tabindex="-1">${escape(notice)}</p>` : ''
  const setNotice = message => {
    notice = message
    noticeRoute = location.hash
    status(message)
  }

  const teachingFor = block => (block?.teaching || lessonStudy[block?.id])
    ? { ...(lessonStudy[block.id] ?? {}), ...(block.teaching ?? {}) }
    : undefined
  const traceKey = (trace, block) => trace.id ?? (block.id + (lessonTraces[block.id] && trace !== lessonTraces[block.id] ? '-walkthrough' : ''))
  const predictCompareMarkup = (predictionNote, example) => (example && predictionNote?.trim()) ?
    `<div class="predict-compare" aria-label="Prediction comparison">
      <p class="small muted">Compare your prediction with the observed output</p>
      <dl class="predict-compare-pair">
        <div><dt>Your prediction</dt><dd><code>${escape(predictionNote.trim())}</code></dd></div>
        <div><dt>Observed output</dt><dd><pre class="predict-observed">${escape(example.trimEnd())}</pre></dd></div>
      </dl>
      <p class="small">If they differ, find the <strong>first line</strong> where the trace or output diverged from your prediction.</p>
    </div>` : ''
  const experimentId = block => ({ id: block.id + '-input-experiment', version: block.version })
  const chosenInput = block => {
    const inputs = teachingFor(block)?.experiment?.inputs ?? []
    return inputs.find(input => input.id === store.checkpointDraft(experimentId(block))) ?? inputs[0]
  }

  function inputExperiment(block) {
    const experiment = teachingFor(block)?.experiment
    if (!experiment) return ''
    const { prompt, inputs } = experiment
    const input = chosenInput(block)
    const result = experimentOutput.get(contentKey(block) + '/' + input.id)
    return `<details class="study-disclosure math-experiment" data-math-experiment${openExperiments.has(block.id) ? ' open' : ''}>
      <summary>Try a different input</summary><p class="small muted">Break the hypothesis · try another case</p><p>${prose(prompt)}</p>
      <label class="field-label" for="math-input">Input to try</label>
      <select id="math-input"${job ? ' disabled' : ''}>${inputs.map(option =>
        `<option value="${escape(option.id)}"${option === input ? ' selected' : ''}>${escape(option.label)}</option>`).join('')}</select>
      ${code(input.code)}
      <div class="actions">${button('math-experiment', 'Run this input', { disabled: Boolean(job) })}
        ${job?.action === 'math-experiment' ? stopButton() : ''}</div>
      ${result ? output(result.text, 'Experiment output', 'math-experiment') +
        (result.ok ? `<p class="spaced">${prose(input.explanation)}</p>` : '') : ''}
    </details>`
  }

  function subgoalsMarkup(block, teaching) {
    if (!teaching?.subgoals?.length) return ''
    const key = contentKey(block)
    const show = !hiddenSubgoals.has(key)
    return `<div class="worked-subgoals">
      <div class="subgoal-bar">
        <button type="button" class="quiet subgoal-toggle" data-learn-action="toggle-subgoals" aria-expanded="${show}" aria-controls="learn-subgoals">${show ? 'Hide subgoals' : `Show subgoals (${teaching.subgoals.length})`}</button>
      </div>
      ${show ? `<ol id="learn-subgoals" class="subgoal-list" aria-label="Worked example subgoals">${teaching.subgoals.map((goal, index) => {
        const lines = Array.isArray(goal.lines) ? goal.lines : [goal.lines]
        const start = lines[0], end = lines[1] ?? start
        const range = start != null ? (start === end ? `Line ${start}` : `Lines ${start}–${end}`) : ''
        return `<li><span class="subgoal-num">${index + 1}</span><div class="subgoal-copy">${range ? `<span class="subgoal-lines">${escape(range)}</span> ` : ''}<strong>${escape(goal.label)}</strong>${goal.note ? `<p class="small muted">${prose(goal.note)}</p>` : ''}</div></li>`
      }).join('')}</ol>` : ''}
    </div>`
  }

  function exampleSandbox(block) {
    const key = contentKey(block)
    const draft = sandboxDrafts.get(key) ?? block.example.code
    const result = sandboxOutput.get(key)
    const open = openSandboxes.has(key)
    const codeLang = mathematics ? 'Python' : language
    return `<details class="study-disclosure example-sandbox" data-example-sandbox${open ? ' open' : ''}>
      <summary>Edit and test your own tweak · unscored</summary>
      <div class="editor spaced">
        <label for="learn-sandbox-code">Editable ${escape(codeLang)} copy (unscored)</label>
        <textarea id="learn-sandbox-code" data-sandbox-code spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" maxlength="16000"${job ? ' disabled' : ''}>${escape(draft)}</textarea>
        ${block.example.execution?.driver ? '<p class="small muted spaced">Keep the function signature. The runner supplies main.</p>' : ''}
        ${sample(block.example.execution)}
      </div>
      <div class="actions spaced">
        ${button('sandbox-run', 'Run tweak', { disabled: Boolean(job) })}
        ${button('sandbox-reset', 'Reset code', { disabled: Boolean(job) })}
        ${job?.action === 'sandbox-run' ? stopButton() : ''}
      </div>
      ${result ? output(result, 'Tweak output', 'sandbox') : ''}
    </details>`
  }

  function traceState(trace, step, position, total, key) {
    const { values, partition, limit } = trace
    const candidates = values ? `<ol class="trace-candidates" aria-label="Sorted list by index">${values.map((value, index) => {
      const state = index === step.probe ? (step.match ? 'Match' : 'Probe') :
        index >= step.bounds[0] && index < step.bounds[1] ? (partition ? 'Undecided' : 'Candidate') :
          partition ? (index < step.bounds[0] ? 'Below target' : 'Qualifies') : 'Ruled out'
      return `<li data-candidate="${state}"><span class="small muted">Index ${index}</span><code>${value}</code><span>${state}</span></li>`
    }).join('')}</ol>` : ''
    const priorReason = position > 0 && searchAnswer(key + '-' + (position - 1))
    const fields = step.fields ?? (step.bounds ? [
      ['Proved below ' + limit, 'Valid indexes < ' + step.bounds[0]],
      ['Undecided indexes', `[${step.bounds.join(', ')})`],
      ['Proved at least ' + limit, 'Valid indexes ≥ ' + step.bounds[1]],
      ['Possible insertion positions', `[${step.bounds.join(', ')}]`]
    ] : [])
    const fieldsMarkup = fields.length ? `<dl class="trace-state">${fields.map(([label, value]) =>
      `<div><dt>${escape(label)}</dt><dd><code>${escape(value)}</code></dd></div>`).join('')}</dl>` : ''
    const memoryMarkup = step.memory?.length ? `<ul class="trace-memory" aria-label="Memory and bindings">${step.memory.map(entry =>
      `<li class="trace-chip"${entry.tag ? ` data-memory-tag="${escape(entry.tag)}"` : ''}><span class="trace-chip-label">${escape(entry.label)}</span> <code>${escape(entry.value)}</code>${entry.tag ? ` <span class="tag">${escape(entry.tag)}</span>` : ''}</li>`).join('')}</ul>` : ''
    const codeMarkup = trace.code?.length ? `<pre class="code trace-code" aria-label="Walkthrough code"><code>${trace.code.map((lineText, index) => {
      const lineNumber = index + 1
      const num = String(lineNumber).padStart(String(trace.code.length).length, ' ')
      const content = `<span class="trace-line-num" aria-hidden="true">${num}</span>${escape(lineText)}`
      return step.line === lineNumber ? `<mark class="trace-active-line">${content}<span class="visually-hidden"> (current line)</span></mark>` : content
    }).join('\n')}</code></pre>` : ''
    const stateArea = `${candidates}${fieldsMarkup}${memoryMarkup}`
    const visual = codeMarkup ? `<div class="trace-split">${codeMarkup}<div class="trace-detail">${stateArea}</div></div>` : stateArea
    const field = key + '-' + position
    return `<p class="small muted">Step ${position + 1} of ${total}${step.line ? ` · Line ${step.line}` : ''}</p><h4>${escape(step.title)}</h4>${visual}
      ${priorReason ? `<p><strong>Your reason.</strong> ${escape(priorReason)}</p>` : ''}
      ${step.note ? `<p>${escape(step.note)}</p>` : ''}
      ${step.predict ? `<p class="trace-prediction"><strong>Predict.</strong> ${escape(step.predict)}</p>` : ''}
      ${step.ask ? `<label class="field-label spaced" for="${escape(field)}">${escape(step.ask)}</label>
        <textarea id="${escape(field)}" class="why-answer" rows="2" maxlength="500" data-search-answer="${escape(field)}" data-trace-why>${escape(searchAnswer(field))}</textarea>` : ''}`
  }

  function renderTrace(trace, block) {
    const key = traceKey(trace, block)
    const position = Math.max(0, Math.min(trace.steps.length - 1, tracePositions.get(key) ?? 0))
    const titleId = trace.id ?? (key === block.id ? 'trace-title' : key + '-title')
    return `<section class="lesson-trace" aria-labelledby="${escape(titleId)}" data-trace-key="${escape(key)}">
      <span class="small muted">Unscored walkthrough</span><h3 id="${escape(titleId)}">${escape(trace.title)}</h3>
      <p>${escape(trace.purpose)}</p>
      <div class="trace-frame" aria-live="polite" aria-atomic="true">${traceState(trace, trace.steps[position], position, trace.steps.length, key)}</div>
      <div class="actions">
        <button type="button" data-trace-action="-1" aria-disabled="${position === 0}">Previous step</button>
        <button type="button" data-trace-action="1" aria-disabled="${position === trace.steps.length - 1}">Reveal next step</button>
        <button type="button" class="quiet" data-trace-action="0" aria-disabled="${position === 0}">Reset trace</button>
      </div>
    </section>`
  }

  function searchLab(block) {
    const { trace, comparison, textbook, practice } = searchInvestigation
    const practiceTask = bank.find(task => task.id === practice)
    const field = (key, label, multiline = false) => `<label for="search-${key}" class="field-label spaced">${label}</label>${
      multiline ? `<textarea id="search-${key}" class="why-answer" rows="2" maxlength="500" data-search-answer="${key}">${escape(searchAnswer(key))}</textarea>` :
        `<input id="search-${key}" type="text" maxlength="100" data-search-answer="${key}" value="${escape(searchAnswer(key))}">`}`
    const choices = labOutput.get('search-compare')
    const witness = labOutput.get('search-witness')
    return `${renderTrace(trace, block)}
      <section class="lesson-trace" aria-labelledby="search-counterexample">
        <h3 id="search-counterexample">Find a counterexample</h3>
        <p>Invent a sorted list and threshold where returning the first qualifying midpoint skips an earlier qualifying setting. Use up to twelve small integers separated by commas. Ties are allowed.</p>
        ${field('values', 'Ascending settings')}${field('limit', 'Minimum setting')}
        <div class="actions spaced">${button('search-witness', 'Test my counterexample', { disabled: Boolean(job) })}${job?.action === 'search-witness' ? stopButton() : ''}</div>
        ${witness ? output(witness.text, witness.ok ? 'Counterexample result' : 'Runner message', 'search-witness') : ''}
      </section>
      <section class="lesson-trace" aria-labelledby="search-strategy">
        <h3 id="search-strategy">Choose a search strategy</h3>
        ${field('arrival', 'Unordered arrival log. You need the first qualifying arrival once. Which search would you use and why?', true)}
        ${field('catalog', 'An already-sorted catalog gets repeated threshold lookups. Which search would you use and why?', true)}
        <p class="spaced">A probe is one visit to a candidate position. It can include more than one comparison. The counts below come from Python runs and measure visits, separate from elapsed time or sorting work.</p>
        <div class="actions spaced">${button('search-compare', 'Run probe comparison', { disabled: Boolean(job) })}${job?.action === 'search-compare' ? stopButton() : ''}</div>
        ${choices ? output(choices.text, choices.ok ? 'Measured probe counts' : 'Runner message', 'search-compare') : ''}
        ${choices?.ok ? `<p class="spaced">A scan preserves arrival positions. Sorting the log changes what “first arrival” means. For repeated lookups on a catalog already sorted by the searched value, narrowing skips whole stretches.</p>
          <p>Each probe leaves at most half as many undecided indexes, rounded down. That gives logarithmic worst-case search work when indexing and comparison each take constant time. If the catalog needs sorting first, compare one sort plus all the later searches against scanning for each lookup.</p>` : ''}
        <details class="study-disclosure"><summary>Read the comparison code</summary>${code(comparison)}</details>
        <p class="spaced">${anchor(textbookURL(textbook.section, block.id, textbook.heading), 'Read the first-qualifying textbook example')} ·
          ${anchor('#practice/' + taskKey(practiceTask), 'Practice the sensor-setting boundary when scheduled')}</p>
      </section>`
  }

  // Maths strands are one long chapter, so count within the topic a learner sees in Contents.
  function lessonPosition(chapter, block) {
    const place = mathematics && locateLesson(course, block)
    return place ? `${place.chapter.title} · Lesson ${place.index + 1} of ${place.chapter.lessons.length}` :
      `Lesson ${chapter.blocks.indexOf(block) + 1} of ${chapter.blocks.length}`
  }

  function resumeLesson() {
    const progress = store.progress()
    const preferred = mathematics ? findChapter(currentMathChapter()) : null
    const saved = preferred ?? findChapter(progress.last)
    if (saved) {
      const blockId = progress.chapters[contentKey(saved)]
      if (!blockId && preferred) return { chapterId: preferred.id, url: lessonLink(preferred), title: preferred.title, label: 'Start lesson' }
      const index = saved.blocks.findIndex(item => item.id === blockId)
      const optional = optionalBlocks(saved).find(block => block.id === blockId)
      const currentBlock = optional ?? saved.blocks[Math.max(0, index)]
      const finished = saved.blocks.every(block => store.checkpointActivity(block.checkpoint).length > 0) &&
        (!saved.quiz || store.quizResults(saved.quiz).some(result => result.version === saved.quiz.version)) &&
        (!optional || store.checkpointActivity(currentBlock.checkpoint).length > 0)
      return { chapterId: saved.id, url: lessonLink(saved, currentBlock), title: saved.title, label: finished ? 'Revisit lesson' : 'Resume lesson',
        position: optional ? (optional === saved.study ? 'Debugging study' : 'Optional extension') : lessonPosition(saved, currentBlock) }
    }
    return { chapterId: chapters[0].id, url: lessonLink(chapters[0]), title: chapters[0].title, label: 'Start lesson' }
  }

  function resumeQuiz() {
    const forms = mathematics ? course.quizzes.filter(quiz => quiz.chapter === currentMathChapter()) : course.quizzes
    const saved = store.resumableQuiz(forms)
    if (!saved) return null
    const { quiz, draft } = saved
    return { url: quizLink(quiz), title: quiz.title, position: `Question ${draft.position + 1} of ${quiz.items.length}` }
  }

  const unitLink = unit => '#learn/' + contentKey(unit)
  const trail = (...links) => `<nav class="breadcrumbs" aria-label="Course path"><ol><li>${anchor('#learn', language + ' Learn')}</li>
    ${links.filter(Boolean).map(([url, label]) => `<li>${anchor(url, label)}</li>`).join('')}</ol></nav>`

  function projectBrief(unit) {
    const project = language === 'Python' && projects[unit.id]
    if (!project) return ''
    const [title, input, goal, steps, test] = project
    const chapter = findChapter(unit.members.at(-1))
    const firstTask = bank.find(task => task.id === chapter.guided)
    return `<section class="card unit-project" aria-labelledby="unit-project-title">
      ${courseArt('project-' + unit.id)}<div><span class="kicker">Independent project</span>
      <h2 id="unit-project-title" tabindex="-1">${escape(title)}</h2>
      <p>Start with ${escape(input.replace(/^given /, ''))}. Build a program to ${escape(goal)}</p>
      <dl><dt>First steps</dt><dd>${escape(steps)}</dd><dt>Test it</dt><dd>${escape(test)}</dd></dl>
      <div class="actions">${anchor(projectURL(unit.id), 'Open project workspace', 'button primary')}
      ${firstTask ? anchor('#practice/' + taskKey(firstTask), 'Warm up with ' + firstTask.title, 'button') : ''}</div>
      ${projectsForUnit(unit.id).filter(([id]) => id !== unit.id).map(([id, plan]) =>
        `<p class="spaced">${anchor(projectURL(id), 'Cumulative project · ' + plan.title)}</p>`).join('')}
      </div></section>`
  }

  function compareCases(block, escape) {
    const comparison = language === 'Python' && comparisons[block.id]
    if (!comparison) return ''
    const [question, setup, left, right, a, b, why] = comparison
    const title = 'compare-' + block.id
    return `<section class="book-comparison" aria-labelledby="${title}">
      <h3 id="${title}">${escape(question)}</h3><p>${escape(setup)}</p>
      <div class="book-case-pair">${[[left, a], [right, b]].map(([caseText, result]) =>
        '<section><p>' + escape(caseText) + '</p><details><summary>Reveal result</summary><p>' + escape(result) + '</p></details></section>').join('')}</div>
      <details class="study-disclosure"><summary>Why the results differ</summary><p>${escape(why)}</p></details>
    </section>`
  }

  function renderIndex(selected) {
    const saved = resumeLesson()
    const relevantStudies = studies.filter(s => s.lessons.some(l => (selected ? selected.members : chapters.map(c => c.id)).includes(l[2])))
    const bookLinks = language === 'Python' ? anchor('#textbook', 'Search the book') :
      physicsUI?.learnLinks(selected) ?? (mathematics ? mathUI.bookEntry(selected?.members[0] ?? currentMathChapter()) : '')
    const responses = store.checkpoints()
    const results = store.results()
    const hasQuizSubmission = form => Boolean(form && results.some(row => row.quiz === form.id && row.version === form.version && (row.kind === 'first' || row.kind === 'practice')))
    const triedSet = new Set(responses.filter(entry => entry.action === 'response' && entry.grade).map(entry => entry.item))
    const verifiedSet = new Set(responses.filter(entry => entry.action === 'response' && entry.grade?.ok === true && !entry.grade.selfReview).map(entry => entry.item))
    const blockState = block => {
      const key = contentKey(block.checkpoint)
      return verifiedSet.has(key) ? 'verified' : triedSet.has(key) ? 'tried' : 'open'
    }
    const chapterStats = chapter => {
      let tried = 0, verified = 0
      for (const block of chapter.blocks) {
        const s = blockState(block)
        if (s !== 'open') tried++
        if (s === 'verified') verified++
      }
      return { total: chapter.blocks.length, tried, verified }
    }
    const unitStats = unit => unitCompletion(course, unit, responses, results)

    const coverCard = ({ href, artId, index, labelPrefix = 'Unit', title, description, stats, badge = '' }) => {
      const max = Math.max(1, stats.total)
      return `<a class="unit-cover toc-card" href="${escape(href)}">
        <span class="toc-card-art">
          ${courseArt(artId)}
          <span class="toc-card-num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
          ${badge ? `<span class="toc-card-pill" data-kind="${badge === 'Complete' ? 'complete' : 'draft'}">${escape(badge)}</span>` : ''}
        </span>
        <span class="cover-copy toc-card-body">
          <small class="toc-card-kicker">${escape(labelPrefix)} ${index + 1}</small>
          <strong>${escape(title)}</strong>
          <span class="toc-card-sub">${escape(description)}</span>
          <span class="toc-card-foot">
            <progress class="toc-progress" value="${stats.tried}" max="${max}" aria-label="${escape(title)}: ${stats.tried} of ${stats.total} checkpoints tried"></progress>
            <small>${stats.tried}/${stats.total}</small>
            <span class="cover-arrow" aria-hidden="true">→</span>
          </span>
        </span>
      </a>`
    }

    if (!selected) {
      const currentChapter = findChapter(saved.chapterId) ?? chapters[0]
      const currentUnit = unitFor(currentChapter) ?? units[0]
      const courseStats = units.reduce((acc, unit) => {
        const s = unitStats(unit)
        return { total: acc.total + s.total, tried: acc.tried + s.tried, verified: acc.verified + s.verified }
      }, { total: 0, tried: 0, verified: 0 })
      const headingSub = `${units.length} ${units.length === 1 ? 'unit' : 'units'} · ${chapters.length} ${chapters.length === 1 ? 'chapter' : 'chapters'} · ${courseStats.tried}/${courseStats.total} checkpoints tried`
      const heroMarkup = `<section class="toc-hero" aria-labelledby="learn-hero-title">
        ${artImage(language === 'C' ? 'learn-' + currentChapter.id : currentChapter.id, 'toc-hero-img')}
        <div class="toc-hero-copy">
          <p class="toc-hero-eyebrow">${saved.position ? 'Continue learning' : 'Start here'} · ${escape(currentUnit.title)}</p>
          <h2 id="learn-hero-title">${escape(saved.title)}</h2>
          <p>${escape(saved.position ?? currentChapter.blocks[0].objective)}</p>
          <div class="toc-hero-actions">
            <a class="button primary" href="${escape(saved.url)}">${escape(saved.label)} <span aria-hidden="true">→</span></a>
            <a class="toc-hero-secondary" href="#practice">Open Practice library</a>
          </div>
        </div>
      </section>`

      let galleryMarkup = ''
      if (language === 'Physics') {
        const domainButtons = `<div class="toc-domain-row"><div class="ptoc-filters toc-domain-bar" role="group" aria-label="Filter physics topics">
          <button type="button" class="ptoc-chip" data-learn-domain="all" aria-pressed="true">All (${units.length})</button>
          ${physicsTopics.map((topic, i) =>
            `<button type="button" class="ptoc-chip" data-learn-domain="domain-${i}" aria-pressed="false">${escape(topic.title)} (${topic.units.length})</button>`
          ).join('')}
        </div><span class="small muted toc-domain-status" role="status"></span></div>`
        let chapterNumber = 0
        const domainSections = physicsTopics.map((topic, i) => {
          const cards = topic.units.map(pUnit => {
            const unit = units.find(u => u.members.includes(pUnit.id))
            if (!unit) return ''
            const stats = unitStats(unit)
            const badge = stats.complete ? 'Complete' : stats.total && stats.tried === stats.total ? 'Quiz left' : stats.tried ? 'In progress' : ''
            return coverCard({
              href: unitLink(unit),
              artId: unit.id,
              index: chapterNumber++,
              labelPrefix: 'Chapter',
              title: unit.title,
              description: pUnit.intro || pUnit.parts.map(p => p.title).join(' · '),
              stats,
              badge
            })
          }).join('')
          return `<section class="toc-group" data-learn-group="domain-${i}" aria-labelledby="learn-domain-${i}">
            <div class="toc-group-head">
              <span class="toc-card-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
              <h3 id="learn-domain-${i}">${escape(topic.title)}</h3>
              <span class="small muted">${topic.units.length} chapters</span>
            </div>
            <nav class="unit-map" aria-label="${escape(topic.title)} chapters">${cards}</nav>
          </section>`
        }).join('')
        galleryMarkup = domainButtons + domainSections
      } else if (units.length === 1 && !mathematics) {
        const [onlyUnit] = units
        const members = onlyUnit.members.map(findChapter).filter(Boolean)
        const cards = members.map((chapter, index) => {
          const stats = chapterStats(chapter)
          const last = index === members.length - 1
          const complete = stats.total > 0 && stats.tried === stats.total && (!chapter.quiz || hasQuizSubmission(chapter.quiz)) && (!last || !onlyUnit.quiz || hasQuizSubmission(onlyUnit.quiz))
          const badge = complete ? 'Complete' : stats.total && stats.tried === stats.total ? 'Quiz left' : stats.tried ? 'In progress' : ''
          return coverCard({
            href: lessonLink(chapter),
            artId: chapter.id,
            index,
            labelPrefix: 'Chapter',
            title: chapter.title,
            description: chapter.blocks.map(b => b.objective).slice(0, 2).join(' · '),
            stats,
            badge
          })
        }).join('')
        galleryMarkup = `<nav class="unit-map" aria-label="Course chapters">${cards}</nav>`
      } else {
        const cards = units.map((unit, index) => {
          const members = unit.members.map(findChapter).filter(Boolean)
          const description = members.length === 1 ? members[0].blocks.map(b => b.objective).slice(0, 2).join(' · ') : members.map(chapter => chapter.title).join(' · ')
          const stats = unitStats(unit)
          const badge = stats.complete ? 'Complete' : stats.total && stats.tried === stats.total ? 'Quiz left' : unit === currentUnit && stats.tried ? 'Current' : stats.tried ? 'In progress' : ''
          return coverCard({
            href: unitLink(unit),
            artId: unit.id,
            index,
            labelPrefix: mathematics ? 'Strand' : 'Unit',
            title: unit.title,
            description,
            stats,
            badge
          })
        }).join('')
        galleryMarkup = `<nav class="unit-map" aria-label="Course units">${cards}</nav>`
      }

      const sectionNav = `<div class="toc-section-head">
        <h2>${language === 'Python' ? 'Contents' : 'Course contents'}</h2>
        <div class="actions">${contentsButton('Find a lesson')}${bookLinks}${units.length === 1 && !mathematics ? anchor(unitLink(units[0]), 'All chapters & quizzes') : ''}${anchor('#roadmap', 'View roadmap')}</div>
      </div>`

      main.innerHTML = heading(language === 'Python' ? 'Python course book' : language + ' course', headingSub) +
        heroMarkup + sectionNav + galleryMarkup +
        studyShelf(relevantStudies) +
        capstoneShelf({ track: ({ '/c': 'c', '/math': 'math', '/physics': 'physics' })[location.pathname], escape })
      return
    }

    const unit = selected
    const directory = mathematics ? mathUI.topicIndex(unit.members[0], blockState) : ''
    const stats = unitStats(unit)
    const unitChapters = unit.members.map(findChapter).filter(Boolean)
    let firstPending
    let nextBlock
    for (const ch of unitChapters) {
      const pending = ch.blocks.find(b => blockState(b) === 'open')
      if (pending) { nextBlock = pending; firstPending = lessonLink(ch, pending); break }
    }
    const pendingQuiz = !nextBlock
      ? (unitChapters.find(ch => ch.quiz && !hasQuizSubmission(ch.quiz))?.quiz ??
        (unit.quiz && !hasQuizSubmission(unit.quiz) ? unit.quiz : null))
      : null
    const primaryHref = firstPending ?? (pendingQuiz ? quizLink(pendingQuiz) : (unitChapters[0] ? lessonLink(unitChapters[0]) : '#learn'))
    const primaryLabel = firstPending
      ? (stats.tried ? 'Continue unit' : 'Start unit')
      : pendingQuiz
        ? (store.quizDraft(pendingQuiz) ? 'Resume quiz' : pendingQuiz === unit.quiz ? 'Take unit quiz' : 'Take chapter quiz')
        : stats.total ? 'Review unit' : 'Start unit'
    const practiceTarget = mathematics
      ? '#practice/section/strand:' + unit.id.replace(/^math-unit-/, '')
      : language === 'Physics'
        ? '#practice/section/' + (['physics-mechanics', 'physics-waves', 'physics-em'][physicsTopics.findIndex(t => t.units.some(u => unit.members.includes(u.id)))] ?? 'physics-mechanics')
        : language === 'C'
          ? '#practice/section/' + (unitChapters[0]?.id ?? 'c-values-arrays')
          : '#practice/section/' + unit.id
    const eyebrowParts = [
      language,
      directory ? `${stats.total} lessons` : `${unitChapters.length} ${unitChapters.length === 1 ? 'chapter' : 'chapters'}`,
      `${stats.tried}/${stats.total} checkpoints tried`
    ].join(' · ')
    const heroHeadline = nextBlock
      ? `Next: ${nextBlock.objective}`
      : pendingQuiz
        ? `Next: ${pendingQuiz.title}`
        : (stats.total ? `All ${stats.total} checkpoints tried` : unit.title)

    const unitHero = `<section class="toc-hero toc-hero-compact" aria-labelledby="unit-hero-title">
      ${artImage(unit.id, 'toc-hero-img')}
      <div class="toc-hero-copy">
        <p class="toc-hero-eyebrow">${escape(eyebrowParts)}</p>
        <h2 id="unit-hero-title">${escape(heroHeadline)}</h2>
        <div class="toc-hero-actions">
          <a class="button primary" href="${escape(primaryHref)}">${escape(primaryLabel)} <span aria-hidden="true">→</span></a>
          <a class="toc-hero-secondary" href="${escape(practiceTarget)}">Practice exercises</a>
        </div>
      </div>
    </section>`

    let unitBody = ''
    if (directory) {
      const ch = unitChapters[0]
      const quizResult = ch?.quiz && store.quizResults(ch.quiz).find(row => row.kind === 'first')
      const quizBtn = ch?.quiz ? anchor(quizLink(ch.quiz), store.quizDraft(ch.quiz) ? 'Resume chapter quiz' :
        quizResult ? `Quiz result · ${quizResult.score}/${quizResult.total}` : 'Math readiness check', 'button') : ''
      unitBody = `<div class="toc-unit-actions">${contentsButton('Browse all courses')}${bookLinks}${quizBtn}</div>${directory}`
    } else {
      const chapterCards = unitChapters.map((chapter, idx) => {
        const visited = store.progress().chapters[contentKey(chapter)]
        const cStats = chapterStats(chapter)
        const result = chapter.quiz && store.quizResults(chapter.quiz).find(row => row.kind === 'first')
        const quizBtn = chapter.quiz ? anchor(quizLink(chapter.quiz), store.quizDraft(chapter.quiz) ? 'Resume chapter quiz' :
          result ? `Quiz result · ${result.score}/${result.total}` : 'Chapter quiz', 'button') : ''
        return `<section class="card learn-unit toc-chapter-card" aria-label="${escape(chapter.title)}">
          <div class="toc-chapter-head">
            <a class="toc-chapter-link" href="${escape(lessonLink(chapter))}" aria-labelledby="chapter-title-${idx}">
              ${courseArt(chapter.id)}
              <div>
                <span class="toc-card-kicker">Chapter ${locateLesson(course, chapter.blocks[0])?.chapter.number ?? idx + 1}</span>
                <h3 id="chapter-title-${idx}">${escape(chapter.title)}</h3>
                <p class="small muted">${visited ? `${cStats.tried} of ${cStats.total} checkpoints tried` : `${cStats.total} lessons`}${chapter.extension ? ' · Extension available' : ''}</p>
              </div>
            </a>
            <div class="actions">${quizBtn}</div>
          </div>
          <ol class="toc-block-list">${chapter.blocks.map((block, bIdx) => {
            const s = blockState(block)
            const label = s === 'verified' ? 'Verified' : s === 'tried' ? 'Tried' : 'Open'
            return `<li data-state="${s}">
              <span class="ptoc-dot" aria-hidden="true"></span>
              <span class="toc-block-num">${String(bIdx + 1).padStart(2, '0')}</span>
              <span class="toc-block-main">${anchor(lessonLink(chapter, block), block.objective)}</span>
              ${s === 'open' ? '' : `<span class="ptoc-badge ptoc-badge-${s === 'verified' ? 'passed' : s}">${label}</span>`}
            </li>`
          }).join('')}${optionalBlocks(chapter).map(entry =>
            `<li data-state="optional"><span class="ptoc-dot" aria-hidden="true"></span><span class="toc-block-num">+</span><span class="toc-block-main">${anchor(lessonLink(chapter, entry), entry === chapter.study ? 'Debugging study: ' + entry.objective : 'Optional extension: ' + entry.objective)}</span></li>`
          ).join('')}</ol>
        </section>`
      }).join('')
      const unitQuiz = unit.quiz ? `<div class="toc-unit-footer card">
        <div><strong>Unit quiz · ${escape(unit.quiz.title)}</strong><p class="small muted">Check your mastery across every chapter in this unit.</p></div>
        ${anchor(quizLink(unit.quiz), store.quizDraft(unit.quiz) ? 'Resume unit quiz' : 'Unit quiz', 'button primary')}
      </div>` : ''
      const capPanel = unit.id === capstone?.afterUnit ? `<aside class="card unit-project" aria-label="Optional capstone">
        ${courseArt(capstone.skill.id)}<div>
          <span class="kicker">Optional capstone</span><h3>${escape(capstone.skill.title)}</h3>
          <p>${escape(capstone.description)}</p>
          <div class="actions spaced">${anchor('#practice/' + taskKey(capstone.bank[0]), 'Open capstone', 'button')}</div>
        </div>
      </aside>` : ''
      unitBody = `<div class="learn-units toc-chapter-grid">${chapterCards}</div>${unitQuiz}${capPanel}`
    }

    const unitToolbar = directory ? '' :
      `<div class="toc-section-head"><h2>Chapters</h2><div class="actions">${contentsButton('Find a lesson')}${bookLinks}</div></div>`

    main.innerHTML = heading(unit.title, '', trail()) +
      unitHero +
      unitToolbar +
      unitBody +
      projectBrief(unit) +
      studyShelf(relevantStudies, location.pathname + unitLink(unit))
    if (directory) mathUI.bindDirectory(main)
  }

  function editor(item, answer, disabled) {
    if (item.kind === 'choice') return `<fieldset class="learn-options" ${disabled ? 'disabled' : ''}>
      <legend class="visually-hidden">Choose one answer</legend>
      ${item.options.map((option, index) => `<label><input type="radio" name="learn-choice" data-learn-answer value="${index}"
        ${String(index) === answer ? 'checked' : ''}> <span>${prose(option)}</span></label>`).join('')}</fieldset>`
    if (item.kind === 'code') return `<div class="editor"><label for="learn-answer">${language} editor</label>
      <textarea id="learn-answer" data-learn-answer spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off"
        maxlength="16000" ${disabled ? 'disabled' : ''}>${escape(answer)}</textarea>
      ${item.execution?.driver ? '<p class="small muted spaced">Keep the function signature. The runner supplies main.</p>' : ''}
      ${sample(item.execution)}</div>`
    if (item.kind === 'explain') return `<label class="field-label" for="learn-answer">Your explanation</label>
      <textarea class="why-answer" id="learn-answer" data-learn-answer maxlength="3000" ${disabled ? 'disabled' : ''}>${escape(answer)}</textarea>`
    return `<label class="field-label" for="learn-answer">Your answer</label>
      <input type="text" id="learn-answer" data-learn-answer autocomplete="off" maxlength="500" value="${escape(answer)}" ${disabled ? 'disabled' : ''}>`
  }

  // The margin lists the unit's chapters, or a Maths strand's topics, with this one open. A Physics bench has
  // no margin, so it keeps one row of this chapter's lessons above the experiment.
  function lessonOutline(place, chapter, block, bench) {
    if (place && !bench) {
      const parts = mathematics ? place.course.parts : [{ chapters: place.part.chapters }]
      const label = mathematics ? 'Topics and lessons' : place.part.title || 'In this course'
      return `<summary>${escape(label)}</summary><nav class="contents-tree" data-lesson="${escape(block.id)}" aria-label="Lesson blocks">${treeMarkup(place.course, parts,
        { escape, stateOf: lessonStates(localStorage, prefix), openChapter: place.chapter, current: block.id, samePage: true })}</nav>`
    }
    return `<summary>In this chapter</summary><nav aria-label="Lesson blocks"><ol>${chapter.blocks.map((entry, i) =>
      `<li><a href="${lessonLink(chapter, entry)}"${entry === block ? ' aria-current="step"' : ''}><span class="block-number">${i + 1}.</span> ${escape(entry.objective)}</a></li>`
    ).join('')}${optionalBlocks(chapter).map(entry =>
      `<li><a href="${lessonLink(chapter, entry)}"${entry === block ? ' aria-current="step"' : ''}>${entry === chapter.study ? 'Debugging study' : 'Optional extension'}</a></li>`).join('')}</ol></nav>`
  }

  // Checking an answer draws the lesson again. Put back the chapters the reader had opened in the margin.
  function marginState(block) {
    const find = () => main.querySelector('.lesson-layout .contents-tree')
    const tree = find()
    if (tree?.dataset.lesson !== block.id) return
    const state = node => [node.closest('details').open, node.closest('details').scrollTop, [...node.querySelectorAll('details')].map(entry => entry.open)]
    const [shown, scrolled, chapters] = state(tree)
    return () => {
      const next = find()
      if (!next) return
      next.closest('details').open = shown
      next.querySelectorAll('details').forEach((entry, i) => { entry.open = chapters[i] })
      next.closest('details').scrollTop = scrolled
    }
  }

  function renderLesson(chapter, blockId, mathReturn) {
    const resume = store.progress().chapters[contentKey(chapter)]
    const index = chapter.blocks.findIndex(block => block.id === (blockId || resume))
    const position = Math.max(0, index)
    const extension = optionalBlocks(chapter).find(entry => entry.id === (blockId || resume))
    const block = extension ?? chapter.blocks[position]
    const unit = unitFor(chapter)
    const item = block.checkpoint
    current = { chapter, block, item }
    store.visit(chapter, block)
    const last = store.checkpointActivity(item).at(-1)
    const answer = store.checkpointDraft(item) ?? initialAnswer(item)
    const feedback = last?.answer === answer ? last.grade : undefined
    const renderedFeedback = feedback ? `<div class="feedback ${feedback.ok === false ? 'miss' : ''}" id="checkpoint-feedback" tabindex="-1">
      <strong>${feedback.selfReview ? 'Compare your reasoning' : feedback.ok ? 'Correct' : 'Try again'}</strong>
      ${feedback.detail ? `<p>${item.kind === 'code' ? escape(feedback.detail) : prose(feedback.detail)}</p>` : ''}
      ${feedback.ok === false ? `${feedback.detail ? '' : `<p>${item.kind === 'choice' ? 'Reread the question and rule out one option at a time' : 'Work through it once more, one step at a time'}, then try again.</p>`}
        <details><summary>Show the explanation</summary><p>${prose(item.explanation)}</p>
        ${item.kind === 'code' ? '<p>Reference edit</p>' + code(item.solution) : ''}</details>` : `<p>${prose(item.explanation)}</p>`}</div>` : ''
    const practice = bank.find(task => task.id === chapter.practice)
    const guided = bank.find(task => task.id === chapter.guided)
    const teaching = teachingFor(block)
    const trace = language === 'Python' && lessonTraces[block.id]
    const studyPath = studyPaths[block.id]?.map(id => bank.find(task => task.id === id))
    const objectiveSkills = language === 'Python' ? new Set(bank.filter(task => task.objective === block.id).map(task => task.skill)) : []
    const objectivePractice = [...objectiveSkills].flatMap(skill => tasksFor(skill, undefined, bank)).filter(task =>
      task.objective === block.id && task.tests?.length && ['extra', 'guided', 'independent', 'transfer'].includes(task.kind) &&
      !studyPath?.some(link => link?.id === task.id))
    const reading = language === 'Python' && sectionForBlock(chapter.id, block.relatedObjective ?? block.id)
    const deeper = reading && deepReadingForBlock(block.id)
    const forward = reading && sections.find(section => section.id === forwardReadings[block.id])
    const projectURL = language === 'Python' && projects[unit.id] ? unitLink(unit) + '/project' : ''
    const relatedReading = reading ? sections.filter(section => section.chapter === chapter.id && section !== reading) : []
    const example = exampleOutput.get(contentKey(block))
    const predictionNote = examplePredictions.get(contentKey(block)) ?? ''
    const checkpointRun = checkpointOutput.get(contentKey(item))
    const savedWork = draftForBlock?.(block.id)
    const stage = mathematics ? (savedWork ? 'resume' : mathUI.lessonStage(chapter, block, example, last)) : null
    const nextStyle = (mathematics && stage !== 'continue') || savedWork ? 'button' : 'button primary'
    const programming = language === 'Python' ? 'python' : language === 'C++' ? 'cpp' : null
    const physicsBack = programming && physicsReturn(mathReturn, programming, block.id)
    const physicsLinks = programming ? physicsApplicationLinks(programming + '-lesson', chapter.id, block.id) : []
    const showCppComparison = language === 'C++' && block.id === cppMotionComparison.objective
    const fieldBack = studyReturn(mathReturn, block.id)
    const projectBack = projectReturn(mathReturn, location.pathname, block.id, lessonLink(chapter, block))
    const labStudies = studies.filter(s => s.lessons.some(l => l[3] === block.id))
    const fieldOrigin = location.pathname + lessonLink(chapter,block) + (mathReturn ? '/' + mathReturn : '')
    const intro = ['expressions-values', 'cpp-values-input'].includes(block.id)
    const topics = mathematics ? mathUI.topics(chapter.id) : []
    const place = locateLesson(course, block)
    // A guided lesson teaches in the place of the block prose, and puts its own figures beside the ideas they show.
    const guide = mathematics && !extension ? guidedLessons.view(block) : null
    const openingFigures = lessonFigures(block.id, figure => figure.afterProse)
    const laterFigures = lessonFigures(block.id, figure => !figure.afterProse && !figure.guided)
    const physicsStage = !extension && physicsUI?.stage ? physicsUI.stage(chapter, block) : ''
    const margin = marginState(block)
    main.innerHTML = heading(chapter.title, mathematics || physicsUI ? '' : place ? `Chapter ${place.chapter.number} of ${place.course.chapters.length}` : '',
      studyPlace(trail([unitLink(unit), unit.title]), lessonPlace({ course, chapter, block, storage: localStorage }), escape)) + `
      ${lessonBar(place, escape)}
      ${!extension && physicsUI?.opener ? physicsUI.opener(chapter, block) : ''}
      <div class="lesson-layout${topics.length ? ' methods-lesson' : ''}${physicsStage ? ' physics-bench' : ''}${guide ? ' guided' : ''}">${guide ? '<div class="gl-rail">' + guide.map : ''}<details class="learn-blocks card"${guide ? ' data-folded' : ''} ${!topics.length && matchMedia('(min-width: 65rem)').matches ? 'open' : ''}>
      ${lessonOutline(place, chapter, block, physicsStage)}
      ${relatedReading.length ? `<nav class="book-outline" aria-label="Related textbook sections">
        <p class="book-lesson-label">More textbook reading</p><ul>${relatedReading.map(section =>
          '<li>' + anchor(textbookURL(section.id, block.id), section.title) + '</li>').join('')}</ul>
      </nav>` : ''}</details>${guide ? '</div>' : ''}
      ${physicsStage}
      <div class="lesson-content stack">
        <article class="card lesson-sheet"><section aria-labelledby="lesson-block">
          <div class="lesson-running-head"><span class="kicker">${extension ? (extension === chapter.study ? 'Optional debugging study' : 'Optional extension') : `Lesson ${(place?.index ?? position) + 1} of ${place?.chapter.lessons.length ?? chapter.blocks.length}`}</span>
            <button type="button" data-jump-checkpoint>Checkpoint <span aria-hidden="true">↓</span></button>
          </div>
          <h2 id="lesson-block" tabindex="-1">${escape(block.objective)}</h2>
          ${projectBack ? '<p class="return-link">' + anchor(projectBack, 'Back to your project draft') + '</p>' : ''}
          ${fieldBack ? '<p class="return-link">' + anchor(fieldBack, 'Back to the visual field study') + '</p>' : ''}
          ${physicsBack ? '<p class="return-link">' + anchor(...physicsBack) + '</p>' : language === 'Python' ? mathUI.backFromPython(block, mathReturn) : ''}
          ${savedWork ? `<p class="saved-work">${anchor('#practice/' + taskKey(savedWork), 'Resume ' + savedWork.title, 'button primary')}</p>` : ''}
          ${mathematics ? mathUI.lessonStart(chapter, block, stage) : intro ?
            '<p class="study-start">Start here. No programming experience required.</p>' : ''}
          ${!extension && physicsUI?.story ? physicsUI.story(chapter, block) : ''}
          ${physicsUI?.beforeLesson ? physicsUI.beforeLesson(chapter, block) : ''}
          ${diagnosisPanel(block.id)}
          ${mathematics && !guide ? mechanicsLinks(block.id) : ''}
          ${guide ? guide.opening : lessonProse(block.prose, physicsUI?.illustration?.(block.id), prose)}
          ${openingFigures}
          ${guide ? '' : noteBody(block.id)}
          ${physicsUI ? physicsUI.lesson(chapter, block) : ''}
          ${teaching?.predict && block.example.code ? `<div class="predict-commit">
            <p class="study-prediction">${prose(teaching.predict)}</p>
            <label class="field-label" for="predict-note-input">Your prediction (optional, unscored)</label>
            <input id="predict-note-input" type="text" class="predict-input" data-predict-note autocomplete="off" maxlength="240" value="${escape(predictionNote)}" placeholder="Jot your prediction before running (unscored)…">
          </div>` : teaching?.predict ? `<p class="study-prediction">${prose(teaching.predict)}</p>` : ''}
          ${block.example.code ? `<figure class="worked-example"><figcaption>Worked example</figcaption>${mathematics ? mathUI.workedCode(block, block.example.code) : code(block.example.code)}</figure>${subgoalsMarkup(block, teaching)}${sample(block.example.execution)}
            ${mathematics ? mathUI.codeNote(block.id) : ''}
            <div class="actions spaced">${button('example', 'Run example', { primary: stage === 'example', disabled: Boolean(job) })}${job?.action === 'example' ? stopButton() : ''}</div>
            ${example ? output(example, 'Example output', 'example') : ''}
            ${teaching?.predict ? `<div id="learn-predict-compare">${predictCompareMarkup(predictionNote, example)}</div>` : ''}
            ${exampleSandbox(block)}` : block.example.text ? `<p>${prose(block.example.text)}</p>` : ''}
          ${physicsStage && laterFigures ? '<details class="study-disclosure physics-explore"><summary>Explore further with another figure</summary>' + laterFigures + '</details>' : laterFigures}
          ${trace ? renderTrace(trace, block) : ''}
          ${teaching?.walkthrough ? renderTrace(teaching.walkthrough, block) : ''}
          ${language === 'Python' && block.id === searchInvestigation.lesson ? searchLab(block) : ''}
          ${teaching?.rows ? `<details class="study-disclosure" data-math-table${teaching.caption || openMathTables.has(block.id) ? ' open' : ''}><summary>${trace ? 'Read the full trace' : 'Trace what changes'}</summary><div class="table-scroll" role="region" aria-label="Example trace" tabindex="0"><table>
            ${teaching.caption ? `<caption>${escape(teaching.caption)}</caption>` : ''}
            <thead><tr>${teaching.columns.map(label => `<th scope="col">${prose(label)}</th>`).join('')}</tr></thead>
            <tbody>${teaching.rows.map(row => `<tr>${row.map((value, i) => i === 0 ?
              `<th scope="row">${escape(value)}</th>` : `<td>${escape(value)}</td>`).join('')}</tr>`).join('')}</tbody>
          </table></div></details>` : ''}
          ${teaching?.experiment ? inputExperiment(block) : ''}
          ${teaching?.reflection && !guide ? `<details class="study-disclosure"><summary>${prose(teaching.reflection.question)}</summary>
            <p>${prose(teaching.reflection.answer)}</p></details>` : ''}
          ${guide ? noteBody(block.id) + '<details class="study-disclosure"><summary>The whole lesson in four paragraphs</summary>' + lessonProse(block.prose, undefined, prose) + '</details>' + mechanicsLinks(block.id) + guide.closing : ''}
          ${teaching?.history ? `<details id="lesson-history" class="study-disclosure history-note"${sessionStorage.getItem(historyKey(block)) ? ' open' : ''}><summary>Why Python works this way</summary>
            ${teaching.history.title ? `<p><strong>${escape(teaching.history.title)}</strong></p>` : ''}
            <p>${escape(teaching.history.text)}</p>
            ${teaching.history.prediction ? `<p>${escape(teaching.history.prediction.question)}</p>
              <details class="study-disclosure"><summary>Show explanation</summary><p>${escape(teaching.history.prediction.answer)}</p></details>` : ''}
            <p><a href="${escape(teaching.history.url)}" target="_blank" rel="noopener noreferrer">${escape(teaching.history.source)} (online)</a></p>
          </details>` : ''}
          ${compareCases(block, escape)}
          ${reading ? `<details class="study-disclosure inline-book"><summary>Read deeper · ${escape(deeper?.title ?? reading.title)}</summary>
            <div>${(deeper?.paragraphs ?? reading.reading).map(text => '<p>' + prose(text) + '</p>').join('')}
            ${deeper?.trace ? `<div class="table-scroll" role="region" aria-label="${escape(deeper.trace.caption)}" tabindex="0">
              <table><caption>${escape(deeper.trace.caption)}</caption><thead><tr>${deeper.trace.columns.map(text => '<th scope="col">' + escape(text) + '</th>').join('')}</tr></thead>
              <tbody>${deeper.trace.rows.map(row => '<tr>' + row.map((cell, i) => i ? '<td>' + escape(cell) + '</td>' : '<th scope="row">' + escape(cell) + '</th>').join('') + '</tr>').join('')}</tbody></table></div>` : ''}
            <p>${anchor(textbookURL(deeper?.section ?? reading.id, block.id, deeper?.id), 'Open the full reading and examples')}</p>
            </div></details>` : ''}
          ${forward ? `<p class="spaced">${anchor(textbookURL(forward.id, block.id), 'Build on this idea · ' + forward.title)}</p>` : ''}
          ${!extension && position === chapter.blocks.length - 1 ? chapterSummary(chapter, entry => lessonLink(chapter, entry)) : ''}
        </section>
        <section class="lesson-checkpoint answer-sheet" aria-labelledby="checkpoint-title">
          <h2 id="checkpoint-title" tabindex="-1">Checkpoint</h2><p class="task-copy">${prose(item.prompt)}</p>
          ${item.snippet ? code(item.snippet) : ''}
          <div class="spaced">${editor(item, answer, Boolean(job))}</div>
          <div class="actions spaced">
            ${item.kind === 'code' ? button('checkpoint-run', 'Run sample', { disabled: Boolean(job) }) : ''}
            ${button('check', item.kind === 'explain' ? 'Compare explanation' : 'Check answer', { primary: !savedWork && (!mathematics || stage === 'check'), disabled: Boolean(job) })}
            ${button('skip', 'Skip checkpoint', { disabled: Boolean(job) })}${job?.action !== 'example' &&
              job?.action !== 'sandbox-run' && job?.action !== 'math-experiment' && job?.action !== 'cpp-physics-example' && !job?.action.startsWith('search-') ? stopButton() : ''}
          </div>
          ${checkpointRun ? output(checkpointRun, 'Checkpoint output', 'checkpoint') : ''}
          ${last?.action === 'skip' ? '<p class="muted spaced">Checkpoint skipped. You can come back to it anytime.</p>' : renderedFeedback}
          ${announcement()}
        </section>
        ${notePitfall(block.id, Boolean(last))}
        ${studyPath?.every(Boolean) ? `<section class="lesson-checkpoint" aria-label="Study sequence">
          <h2>Practice this idea</h2><div class="actions spaced">
            ${anchor('#practice/' + taskKey(studyPath[0]), 'Guided · ' + studyPath[0].title, 'button')}
            ${anchor('#practice/' + taskKey(studyPath[1]), 'Independent · ' + studyPath[1].title, 'button')}
          </div>
        </section>` : ''}
        ${mathematics ? mathUI.handSection(block.id) : ''}
        ${mathematics ? mathUI.mathConnections(chapter, block) : language === 'Python' ? mathUI?.pythonConnections(block) ?? '' : ''}
        ${physicsLinks.length ? `<nav class="lesson-checkpoint physics-applications" aria-label="Physics applications">
          <h2>Apply this in Physics</h2><ul class="library">${physicsLinks.map(([url, label]) =>
            '<li>' + anchor(url, label) + '</li>').join('')}</ul></nav>` : ''}
        ${showCppComparison ? `<details class="lesson-checkpoint"${job?.action === 'cpp-physics-example' || cppPhysicsOutput ? ' open' : ''}>
          <summary>Compare velocities in C++</summary><p>${escape(cppMotionComparison.prediction)}</p>
          ${code(cppMotionComparison.code)}
          ${button('cpp-physics-example', 'Compile and run the velocity comparison', { disabled: Boolean(job) })}
          ${job?.action === 'cpp-physics-example' ? stopButton() : ''}
          ${cppPhysicsOutput ? output(cppPhysicsOutput.text, 'Velocity comparison output', 'cpp-physics') +
            (cppPhysicsOutput.ok ? '<p>' + escape(cppMotionComparison.explanation) + '</p>' : '') : ''}
        </details>` : ''}
        ${objectivePractice.length ? `<details class="lesson-checkpoint"><summary>More practice for this block</summary>
          <ul class="library spaced">${objectivePractice.map(task => `<li>${anchor('#practice/' + taskKey(task), task.title)} ·
            ${escape({ extra: 'Extra practice · ' + task.mode, guided: 'Coached practice', independent: 'Independent check', transfer: 'Transfer check' }[task.kind])}</li>`).join('')}</ul>
        </details>` : ''}
        </article>
        ${!fieldBack ? studyShelf(labStudies,fieldOrigin) : ''}
        ${lessonTurn(place, escape, { primary: nextStyle.includes('primary') && (extension || position < chapter.blocks.length - 1) })}
        <div class="actions lesson-footer">
          ${extension || chapter.blocks[position + 1] ? '' :
            chapter.quiz ? anchor(quizLink(chapter.quiz), mathematics ? 'Take math readiness check' : 'Take chapter quiz', nextStyle) :
            practice ? anchor('#practice/' + taskKey(practice), 'Take fresh assessment', nextStyle) : ''}
          ${anchor('#today', 'Pause lesson')}
          ${projectURL && !extension && position === chapter.blocks.length - 1 ? anchor(projectURL, 'Try the unit project') : ''}
        </div>
        <details class="card lesson-related"><summary>Related practice and course activities</summary><div class="actions spaced">
            ${guided && !studyPath?.includes(guided) ? anchor('#practice/' + taskKey(guided), 'Try guided practice', 'button') : ''}
            ${practice && !studyPath?.includes(practice) && (extension || chapter.quiz || position < chapter.blocks.length - 1) ? anchor(physicsUI ? physicsUI.practiceLink(practice, chapter, block) : '#practice/' + taskKey(practice), practice.title, 'button') : ''}
            ${position === chapter.blocks.length - 1 && unit.members.at(-1) === chapter.id && unit.quiz ?
              anchor(quizLink(unit.quiz), 'Take unit quiz', 'button') : ''}
          </div></details>
      </div></div>`
    if (topics.length) mathUI.bindOutline(main.querySelector('.methods-lesson'))
    if (guide) guidedLessons.bind()
    if (mathematics) mathUI.bindHandPractice()
    if (margin) return margin()
    // Keep the selected entry visible inside long outlines, without scrolling the lesson.
    const outline = main.querySelector('.lesson-layout:not(.physics-bench) > .learn-blocks[open]')
    if (outline && outline.scrollHeight > outline.clientHeight) {
      const active = outline.querySelector('[aria-current]')
      if (active && active.getBoundingClientRect().bottom > outline.getBoundingClientRect().bottom) {
        outline.scrollTop = active.getBoundingClientRect().top - outline.getBoundingClientRect().top - outline.clientHeight / 3
      }
    }
  }

  function quizTrail(quiz) {
    const chapter = quiz.chapter && findChapter(quiz.chapter)
    const unit = chapter ? unitFor(chapter) : units.find(entry => entry.quiz?.id === quiz.id)
    return trail(unit && [unitLink(unit), unit.title], chapter && [lessonLink(chapter), chapter.title])
  }

  function renderQuiz(quiz, attemptId) {
    const results = store.quizResults(quiz)
    const draft = store.quizDraft(quiz)
    const completed = attemptId ? results.find(item => item.id === attemptId) ?? results.at(-1) : !draft ? results.at(-1) : undefined
    if (completed) return renderResult(quiz, completed, results)
    const open = draft ?? store.start(quiz)
    const position = Math.min(open.position, quiz.items.length - 1)
    const item = quiz.items[position]
    const answer = open.answers[item.id] ?? initialAnswer(item)
    const answered = quiz.items.filter(question => hasAnswer(question, open.answers[question.id])).length
    current = { quiz, draft: open, item }
    main.innerHTML = heading(quiz.title, results.length ? 'Practice retake' : 'First attempt', quizTrail(quiz)) + `
      <div class="lesson-content stack">
        <section class="card quiz-sheet" aria-labelledby="quiz-question">
          <div class="quiz-position"><strong>Question ${position + 1} of ${quiz.items.length}</strong>
            <span class="quiz-answered"><span id="answered">${answered} of ${quiz.items.length} answered</span>
              <progress id="quiz-answered-meter" aria-label="Questions answered" max="${quiz.items.length}" value="${answered}"></progress></span></div>
          <h2 id="quiz-question" tabindex="-1">${prose(item.prompt)}</h2>
          ${item.snippet ? `<div class="spaced">${code(item.snippet)}</div>` : ''}
          <div class="spaced">${editor(item, answer, Boolean(job))}</div>
          ${item.kind === 'code' ? `<div class="actions spaced">${button('quiz-run', 'Run sample', { disabled: Boolean(job) })}</div>
            ${open.outputs[item.id] ? output(open.outputs[item.id], language + ' output', 'quiz') : ''}` : ''}
          ${job ? `<p class="muted spaced">${job.action === 'submit' ? 'Checking the full quiz…' : 'Running ' + language + '…'}</p>` : ''}
          ${announcement()}
          <div class="actions quiz-footer">
            ${button('previous', 'Back', { disabled: !position || Boolean(job) })}
            ${position < quiz.items.length - 1 ? button('next', 'Next', { primary: true, disabled: Boolean(job) }) :
              button('submit', 'Submit quiz', { primary: true, disabled: Boolean(job) })}
            ${stopButton()}
            ${button('quiz-pause', 'Pause quiz', { disabled: Boolean(job) })}
          </div>
          <p class="small muted quiz-save-note">Answers stay saved here. Feedback appears after you submit the full quiz.</p>
        </section>
      </div>`
  }

  function savedAnswer(item, answer) {
    if (item.kind === 'choice') return item.options[Number(answer)]
    return answer
  }

  function renderResult(quiz, result, history) {
    current = { quiz, result }
    const first = history.find(item => item.kind === 'first')
    const evidence = objectiveEvidence(result.items)
    const missed = result.items.find(item => !item.ok)
    const review = missed && objectiveFor(quiz.items.find(item => item.id === missed.id)?.objective)
    const chapter = quiz.chapter && findChapter(quiz.chapter)
    const practice = chapter && bank.find(task => task.id === chapter.practice)
    const next = review ? anchor(lessonLink(review.chapter, review.block), 'Review the first missed objective', 'button primary') :
      mathematics ? mathUI.quizAction(quiz) :
      practice ? anchor('#practice/' + taskKey(practice), 'Apply it in Practice', 'button primary') :
        anchor('#learn', 'Continue in Learn', 'button primary')
    main.innerHTML = heading(quiz.title, result.kind === 'first' ? 'First result' : 'Practice retake', quizTrail(quiz)) + `
      <div class="lesson-content stack">
        <section class="card learn-resume"><div><h2 id="quiz-score" tabindex="-1">${result.score} of ${result.total} correct</h2>
          ${result.kind === 'practice' && first ? `<p class="muted">First result · ${first.score} of ${first.total} on ${escape(date.format(new Date(first.at)))}</p>` : ''}</div>
          <div class="actions">${next}${mathematics && review ? mathUI.quizAction(quiz, true) : ''}${button('retake', store.quizDraft(quiz) ? 'Resume retake' : 'Start practice retake')}</div></section>
        <section class="card"><h2>Evidence by objective</h2><ul class="quiz-evidence">${evidence.map(row => {
          const entry = objectiveFor(row.objective)
          return `<li>${escape(entry?.block.objective ?? row.objective)} <strong>${row.correct} of ${row.total}</strong></li>`
        }).join('')}</ul></section>
        <section class="card"><h2>Answer review</h2><ol class="quiz-review">${result.items.map(itemResult => {
          const item = quiz.items.find(item => item.id === itemResult.id && item.version === itemResult.version)
          if (!item) return `<li>${escape(itemResult.id)} · ${itemResult.ok ? 'Correct' : 'Missed'}</li>`
          const entry = objectiveFor(item.objective)
          const solution = item.kind === 'choice' ? item.options[item.correct] : item.solution
          return `<li><h3>${itemResult.ok ? 'Correct' : 'Missed'} · ${prose(item.prompt)}</h3>
            ${itemResult.detail ? `<p>${item.kind === 'code' ? escape(itemResult.detail) : prose(itemResult.detail)}</p>` : ''}${!itemResult.ok ? `<p>${prose(item.explanation)}</p>
              <p>${entry ? anchor(lessonLink(entry.chapter, entry.block), 'Review · ' + entry.block.objective) : ''}</p>` : ''}
            <details><summary>Answer and reasoning</summary>${item.snippet ? code(item.snippet) : ''}
              <p>Your answer</p>${item.kind === 'code' ? code(result.answers[item.id]) : `<p>${(item.kind === 'choice' ? prose : escape)(savedAnswer(item, result.answers[item.id]))}</p>`}
              <p>Reference answer</p>${item.kind === 'code' ? code(solution) : `<p>${prose(solution)}</p>`}
              ${itemResult.ok ? `<p>${prose(item.explanation)}</p>` : ''}</details></li>`
        }).join('')}</ol></section></div>`
  }

  function render(section, key, detail, subsection) {
    current = undefined
    if (section === 'learn') {
      const chapter = findChapter(key)
      return chapter ? renderLesson(chapter, detail, subsection) : renderIndex(units.find(unit => contentKey(unit) === key))
    }
    const quiz = findQuiz(key)
    if (quiz) return renderQuiz(quiz, detail)
    renderIndex()
  }

  function progressMarkup() {
    const results = store.results()
    const entry = result => {
      const quiz = findQuiz(result.quiz + '@' + result.version)
      const label = (quiz?.title ?? result.quiz) + ' · ' + result.score + ' of ' + result.total
      return `<li>${quiz ? anchor(quizLink(quiz, result.id), label) : escape(label)} ·
        <time datetime="${escape(result.at)}">${escape(date.format(new Date(result.at)))}</time></li>`
    }
    const list = (kind, empty) => {
      const attempts = results.filter(result => result.kind === kind)
      return attempts.length ? `<ul class="evidence">${attempts.map(entry).join('')}</ul>` : `<p class="muted small">${empty}</p>`
    }
    return `<details class="card settings"><summary>Learn results</summary>
      <div class="learn-results-grid"><div><h3>First quiz results</h3>${list('first', 'No first results yet.')}</div>
        <div><h3>Practice retakes</h3>${list('practice', 'No retakes yet.')}</div></div></details>`
  }

  function cancel() {
    if (!job) return
    job.cancelled = true
    job = undefined
    runner.cancel()
  }

  async function work(action, operation, finish) {
    if (job) return
    if (mathUI.busy() || physicsUI?.busy()) return status('The runner is finishing a worked example. Try again after its output appears.')
    if (practiceBusy()) {
      setNotice(language + ' is finishing a Practice request. Try again in a moment.')
      return rerender('#learn-message')
    }
    const request = { action, epoch: epoch(), cancelled: false }
    job = request
    setNotice('')
    rerender('[data-learn-action="stop"]')
    let result
    try {
      result = await operation(request)
    } catch {
      result = { infrastructure: 'The ' + language + ' runner could not complete the request. Try again.' }
    }
    if (job !== request || epoch() !== request.epoch) return
    let focus
    try {
      focus = await locked(() => {
        if (job === request && epoch() === request.epoch) return finish(result)
      })
    } finally {
      if (job === request) {
        job = undefined
        rerender(focus || 'h1')
      }
    }
  }

  function changePosition(quiz, draft, position, message = '') {
    store.save(quiz, draft.id, { position })
    setNotice(message)
    rerender(message ? '#learn-message' : '#quiz-question')
  }

  main.addEventListener('input', ({ target }) => {
    if (target.id === 'math-input' && current?.block && !job) {
      store.saveCheckpoint(experimentId(current.block), target.value)
      openExperiments.add(current.block.id)
      return rerender('#math-input')
    }
    if (target.hasAttribute('data-predict-note') && current?.block) {
      const key = contentKey(current.block)
      examplePredictions.set(key, target.value)
      const compare = main.querySelector('#learn-predict-compare')
      if (compare) compare.innerHTML = predictCompareMarkup(target.value, exampleOutput.get(key))
      return
    }
    if (target.hasAttribute('data-sandbox-code') && current?.block && !job) {
      sandboxDrafts.set(contentKey(current.block), target.value)
      return
    }
    if (target.hasAttribute('data-search-answer')) {
      const key = target.dataset.searchAnswer
      store.saveCheckpoint(labDraft, { ...store.checkpointDraft(labDraft), [key]: target.value })
      target.setCustomValidity('')
      if (key === 'values' || key === 'limit') {
        labOutput.delete('search-witness')
        main.querySelector('#learn-search-witness-output')?.parentElement.remove()
      }
      return
    }
    if (!current || job || !target.hasAttribute('data-learn-answer')) return
    const { quiz, item, draft } = current
    if (!item) return
    if (!quiz) {
      store.saveCheckpoint(item, target.value)
      main.querySelector('#checkpoint-feedback')?.setAttribute('hidden', '')
    } else {
      const saved = store.quizDraft(quiz)
      if (saved?.id !== draft.id) return
      const answers = { ...saved.answers, [item.id]: target.value }
      store.save(quiz, draft.id, { answers })
      const count = quiz.items.filter(item => hasAnswer(item, answers[item.id])).length
      main.querySelector('#answered').textContent = `${count} of ${quiz.items.length} answered`
      main.querySelector('#quiz-answered-meter').value = count
    }
  })

  main.addEventListener('toggle', ({ target }) => {
    if (current?.block && target.hasAttribute?.('data-example-sandbox') && main.contains(target)) {
      const key = contentKey(current.block)
      if (target.open) openSandboxes.add(key)
      else openSandboxes.delete(key)
    }
    if (current?.block && target.hasAttribute?.('data-math-experiment') && main.contains(target)) {
      if (target.open) openExperiments.add(current.block.id)
      else openExperiments.delete(current.block.id)
    }
    if (current?.block && target.hasAttribute?.('data-math-table') && main.contains(target)) {
      if (target.open) openMathTables.add(current.block.id)
      else openMathTables.delete(current.block.id)
    }
    if (target.id !== 'lesson-history' || !main.contains(target) || !current?.block) return
    const key = historyKey(current.block)
    if (target.open) sessionStorage.setItem(key, 'open')
    else sessionStorage.removeItem(key)
  }, true)

  main.addEventListener('click', async event => {
    if (event.target.closest('[data-jump-checkpoint]')) {
      const title = main.querySelector('#checkpoint-title')
      title.focus({ preventScroll: true })
      title.closest('section').scrollIntoView({ block: 'start' })
      return
    }
    const traceButton = event.target.closest('[data-trace-action]')
    if (traceButton) {
      if (traceButton.getAttribute('aria-disabled') === 'true') return
      const panel = traceButton.closest('.lesson-trace')
      const id = panel.dataset.traceKey
      const walkthrough = current?.block && teachingFor(current.block)?.walkthrough
      const trace = id === searchInvestigation.trace.id ? searchInvestigation.trace :
        lessonTraces[id] && traceKey(lessonTraces[id], current?.block ?? { id }) === id ? lessonTraces[id] :
        walkthrough && traceKey(walkthrough, current.block) === id ? walkthrough : undefined
      if (!trace) return
      const { steps } = trace
      const direction = Number(traceButton.dataset.traceAction)
      const reason = panel.querySelector('[data-trace-why]')
      if (direction === 1 && reason && !reason.value.trim()) {
        reason.setCustomValidity('Write a short reason before revealing this update.')
        reason.reportValidity()
        reason.focus()
        return
      }
      const position = Math.max(0, Math.min(steps.length - 1, direction ? (tracePositions.get(id) ?? 0) + direction : 0))
      tracePositions.set(id, position)
      panel.querySelector('.trace-frame').innerHTML = traceState(trace, steps[position], position, steps.length, id)
      for (const [action, disabled] of [[-1, position === 0], [1, position === steps.length - 1], [0, position === 0]]) {
        panel.querySelector(`[data-trace-action="${action}"]`).setAttribute('aria-disabled', disabled)
      }
      return
    }
    const domainBtn = event.target.closest('[data-learn-domain]')
    if (domainBtn) {
      const target = domainBtn.dataset.learnDomain
      for (const btn of main.querySelectorAll('[data-learn-domain]')) {
        btn.setAttribute('aria-pressed', String(btn === domainBtn))
      }
      for (const group of main.querySelectorAll('[data-learn-group]')) {
        group.hidden = target !== 'all' && group.dataset.learnGroup !== target
      }
      const shownCount = [...main.querySelectorAll('[data-learn-group]')]
        .filter(g => !g.hidden)
        .reduce((sum, g) => sum + g.querySelectorAll('.toc-card').length, 0)
      const statusEl = main.querySelector('.toc-domain-status')
      if (statusEl) {
        const domainName = domainBtn.textContent.replace(/\s*\(\d+\)$/, '').trim()
        statusEl.textContent = target === 'all' ? `Showing all ${shownCount} chapters` : `Showing ${shownCount} ${domainName} chapters`
      }
      return
    }
    const action = event.target.closest('[data-learn-action]')?.dataset.learnAction
    if (!action || !current) return
    if (action === 'stop' && job) {
      job.cancelled = true
      runner.cancel()
      return
    }
    if (job) return
    const { quiz, block, item } = current
    if (action === 'toggle-subgoals') {
      const key = contentKey(block)
      if (hiddenSubgoals.has(key)) hiddenSubgoals.delete(key)
      else hiddenSubgoals.add(key)
      return rerender('[data-learn-action="toggle-subgoals"]')
    }
    if (action === 'sandbox-reset') {
      const key = contentKey(block)
      openSandboxes.add(key)
      sandboxDrafts.delete(key)
      sandboxOutput.delete(key)
      return rerender('[data-sandbox-code]')
    }
    if (action === 'sandbox-run') {
      const key = contentKey(block)
      openSandboxes.add(key)
      const source = sandboxDrafts.get(key) ?? block.example.code
      return work(action, () => runner.execute(source, null, block.example.execution), result => {
        sandboxOutput.set(key, runLabel(result))
        return '#learn-sandbox-output'
      })
    }
    if (action === 'math-experiment') {
      const input = chosenInput(block)
      if (!input) return
      openExperiments.add(block.id)
      return work(action, () => runner.execute(input.code, null, input.execution ?? block.example.execution), result => {
        experimentOutput.set(contentKey(block) + '/' + input.id, { text: runLabel(result), ok: !result.error && !result.infrastructure })
        return '#learn-math-experiment-output'
      })
    }
    if (action === 'search-witness' || action === 'search-compare') {
      let source = searchInvestigation.comparison
      const values = searchAnswer('values')
      const limit = searchAnswer('limit')
      if (action === 'search-witness') source = searchWitnessCode(values, limit)
      const blank = action === 'search-compare' && ['arrival', 'catalog'].find(key => !searchAnswer(key).trim())
      if (!source || blank) {
        const field = main.querySelector('#search-' + (blank || 'values'))
        field.setCustomValidity(blank ? 'Choose a search and give a short reason before running.' :
          'Enter ascending comma-separated whole numbers and a whole-number threshold.')
        field.reportValidity()
        field.focus()
        return
      }
      return work(action, () => runner.execute(source), result => {
        if (action === 'search-witness' && (values !== searchAnswer('values') || limit !== searchAnswer('limit'))) return '#search-values'
        labOutput.set(action, { text: runLabel(result), ok: !result.infrastructure && !result.error })
        return '#learn-' + action + '-output'
      })
    }
    if (action === 'retake') {
      await locked(() => store.start(quiz))
      if (location.hash === quizLink(quiz)) rerender('h1')
      else location.hash = quizLink(quiz)
      return
    }
    if (quiz) {
      const draft = store.quizDraft(quiz)
      if (!draft) return rerender('h1')
      if (action === 'quiz-pause') {
        store.save(quiz, draft.id, { paused: true })
        location.hash = 'today'
        return
      }
      if (action === 'previous' || action === 'next') {
        return changePosition(quiz, draft, draft.position + (action === 'next' ? 1 : -1))
      }
      if (action === 'quiz-run') {
        const answer = draft.answers[item.id] ?? item.starter
        return work(action, () => runner.execute(answer, null, item.execution), result => {
          const latest = store.quizDraft(quiz)
          if (latest?.id === draft.id) store.save(quiz, draft.id, { outputs: { ...latest.outputs, [item.id]: runLabel(result) } })
          return '#learn-quiz-output'
        })
      }
      if (action === 'submit') {
        const missing = quiz.items.findIndex(question => !hasAnswer(question, draft.answers[question.id]))
        if (missing >= 0) return changePosition(quiz, draft, missing, 'Answer this question before submitting.')
        return work(action, request => evaluateQuiz(quiz, draft, runner.execute, () => request.cancelled), graded => {
          if (graded.infrastructure) {
            setNotice(graded.infrastructure + ' Your quiz draft is saved. No result was recorded.')
            return '#learn-message'
          }
          const result = store.complete(quiz, draft, graded)
          if (result) {
            status(result.score + ' of ' + result.total + ' correct.' +
              (mathematics ? ' ' + mathUI.readinessMessage(quiz) : ''))
            return '#quiz-score'
          }
          setNotice('Your saved answers changed while grading. Submit again to check the current draft.')
          return '#learn-message'
        })
      }
    }
    if (action === 'cpp-physics-example' && language === 'C++' && block.id === cppMotionComparison.objective)
      return work(action, () => runner.execute(cppMotionComparison.code), result => {
        cppPhysicsOutput = { text: runLabel(result), ok: !result.infrastructure && !result.error }
        return '#learn-cpp-physics-output'
      })
    if (action === 'example') return work(action, () => runner.execute(block.example.code, null, block.example.execution), result => {
      exampleOutput.set(contentKey(block), runLabel(result))
      return '#learn-example-output'
    })
    const answer = store.checkpointDraft(item) ?? initialAnswer(item)
    if (action === 'checkpoint-run') return work(action, () => runner.execute(answer, null, item.execution), result => {
      checkpointOutput.set(contentKey(item), runLabel(result))
      return '#learn-checkpoint-output'
    })
    if (action === 'skip') {
      await locked(() => store.checkpoint(item, 'skip'))
      setNotice('')
      return rerender('[data-learn-action="check"]')
    }
    if (action === 'check') {
      if (!hasAnswer(item, answer)) {
        setNotice(item.kind === 'code' ? 'Edit the code before checking.' : 'Enter your response before checking.')
        return rerender('#learn-message')
      }
      if (item.kind !== 'code') {
        await locked(async () => store.checkpoint(item, 'response', await evaluateItem(item, answer, runner.execute)))
        setNotice('')
        return rerender('#checkpoint-feedback')
      }
      return work(action, () => evaluateItem(item, answer, runner.execute), grade => {
        if (grade.infrastructure) {
          setNotice(grade.infrastructure + ' Your edit is saved.')
          return '#learn-message'
        }
        store.checkpoint(item, 'response', grade)
        return '#checkpoint-feedback'
      })
    }
  })

  function reset() {
    cancel()
    cppPhysicsOutput = undefined
    notice = ''
    exampleOutput.clear()
    examplePredictions.clear()
    hiddenSubgoals.clear()
    sandboxDrafts.clear()
    sandboxOutput.clear()
    openSandboxes.clear()
    checkpointOutput.clear()
    labOutput.clear()
    tracePositions.clear()
    experimentOutput.clear()
    openExperiments.clear()
    openMathTables.clear()
  }

  return { render, currentBlock: () => current?.chapter && current.block, resumeLesson, resumeQuiz, progressMarkup, exportData: store.exportData, cancel, reset, busy: () => Boolean(job) }
}

